<script setup lang="ts">
import { consent, countries, forMap, formModes, lookingAt, thanks } from '~/data/contact'
import { site } from '~/data/site'

/**
 * The one contact form (2026-12-01: no tabs). `availability` is the contact page's form behind every "Check
 * availability"; `tour` is the stand-in on the tour page until the Calendly booking is set (it adds a time slot).
 * Fields sit three across on wide screens so the whole form fits one laptop screen. Posts to /api/contact, which
 * forwards to n8n with the same fields as before (`tab`, `tabLabel`, `slot` included), plus where the visit came from
 * (campaign tags, ad click id, landing page, referring site) so Close shows each lead's source.
 * Tracking (data layer): `contact_form_start` at the first field, `contact_form_submitted` when it is sent (the
 * conversion), `contact_form_error` when it fails; each with `form_type`, plus `looking` and `ref` when known.
 */
const props = withDefaults(defineProps<{ mode?: keyof typeof formModes }>(), { mode: 'availability' })
const m = computed(() => formModes[props.mode])
const slot = computed(() => ('slot' in m.value ? m.value : null))

const route = useRoute()
const form = reactive({
  name: '', company: '', email: '', phone: '',
  country: '', looking: '', people: '', start: '', slot: '', message: '',
  ref: '',
  website: '', // honeypot: people leave it empty
  consent: false,
})

// The link that brought the visitor fills in what they're after (?for=office&ref=lekker). Applied after mount: the
// page is prerendered without a query string.
const applyQuery = () => {
  const looking = forMap[String(route.query.for ?? '')]
  if (looking) form.looking = looking
  form.ref = String(route.query.ref ?? '')
}
onMounted(applyQuery)
watch(() => route.query, applyQuery)

// The first time someone puts the cursor in a field: they started the form
let started = false
function onStart() {
  if (started) return
  started = true
  track('contact_form_start', { form_type: m.value.formType, ref: form.ref })
}

const errors = reactive<Record<string, string>>({})
const state = ref<'idle' | 'sending' | 'sent' | 'error'>('idle')
const errorText = ref('')

function validate() {
  for (const k of Object.keys(errors)) delete errors[k]
  if (!form.name.trim()) errors.name = 'Add your name'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = 'Add an email we can reply to'
  if (!form.consent) errors.consent = 'Tick the box so we can reply'
  return Object.keys(errors).length === 0
}

// After a failed submit, move focus to the first field with a problem (its message is read out with it)
function focusFirstError() {
  const first = (['name', 'email', 'consent'] as const).find((k) => errors[k])
  if (first) nextTick(() => document.getElementById(first === 'consent' ? 'f-consent' : `f-${first}`)?.focus())
}

async function submit() {
  if (!validate()) return focusFirstError()
  state.value = 'sending'
  try {
    const a = getAttribution()
    await $fetch('/api/contact', {
      method: 'POST',
      body: {
        ...form, tab: m.value.tab, tabLabel: m.value.tabLabel,
        utmSource: a.utm_source, utmMedium: a.utm_medium, utmCampaign: a.utm_campaign,
        clickId: a.gclid ?? a.fbclid ?? a.li_fat_id, landing: a.landing, referrer: a.referrer,
      },
    })
    state.value = 'sent'
    track('contact_form_submitted', { form_type: m.value.formType, looking: form.looking, ref: form.ref })
  }
  catch (e: unknown) {
    state.value = 'error'
    const code = (e as { statusCode?: number }).statusCode
    track('contact_form_error', { form_type: m.value.formType, error: code ?? 'no_response' })
    errorText.value = code === 503
      ? `The form isn't connected yet. Please email ${site.email} or call ${site.phone}.`
      : `That didn't send. Please try again, or email ${site.email}.`
  }
}
</script>

<template>
  <div class="cf">
    <div v-if="state === 'sent'" class="cf__sent" role="status">
      <p class="mono h3">{{ thanks.line(form.name.trim().split(' ')[0] ?? '') }}</p>
      <p v-if="filled(thanks.text)" class="lead">{{ thanks.text }}</p>
      <div class="cf__links">
        <TextLink to="/location">Directions and parking</TextLink>
        <TextLink to="/">Back to the homepage</TextLink>
      </div>
    </div>

    <form v-else class="cf__form" novalidate @submit.prevent="submit" @focusin="onStart">
      <div class="cf__grid">
        <div class="field">
          <label for="f-name">Name</label>
          <input id="f-name" v-model="form.name" class="input" autocomplete="name" placeholder="Your name" :aria-invalid="!!errors.name" :aria-describedby="errors.name ? 'e-name' : undefined" required>
          <span v-if="errors.name" id="e-name" class="err">✕ {{ errors.name }}</span>
        </div>
        <div class="field">
          <label for="f-email">Email</label>
          <input id="f-email" v-model="form.email" type="email" class="input" autocomplete="email" placeholder="you@company.com" :aria-invalid="!!errors.email" :aria-describedby="errors.email ? 'e-email' : undefined" required>
          <span v-if="errors.email" id="e-email" class="err">✕ {{ errors.email }}</span>
        </div>
        <div class="field">
          <label for="f-phone">Phone</label>
          <input id="f-phone" v-model="form.phone" type="tel" class="input" autocomplete="tel" placeholder="+44 or +27">
        </div>
        <div class="field">
          <label for="f-company">Company</label>
          <input id="f-company" v-model="form.company" class="input" autocomplete="organization" placeholder="Company name">
        </div>
        <div class="field">
          <label for="f-country">Country you're based in</label>
          <select id="f-country" v-model="form.country" class="input">
            <option value="" disabled>Choose a country</option>
            <option v-for="c in countries" :key="c">{{ c }}</option>
          </select>
        </div>
        <div class="field">
          <label for="f-looking">What are you looking at?</label>
          <select id="f-looking" v-model="form.looking" class="input">
            <option value="" disabled>Choose one</option>
            <option v-for="l in lookingAt" :key="l">{{ l }}</option>
          </select>
        </div>
        <div class="field">
          <label for="f-people">How many people?</label>
          <input id="f-people" v-model="form.people" class="input" inputmode="numeric" placeholder="For example: 5">
        </div>
        <div class="field">
          <label for="f-start">When would you start?</label>
          <input id="f-start" v-model="form.start" class="input" placeholder="For example: next month">
        </div>
        <div v-if="slot" class="field">
          <label for="f-slot">{{ slot.slot }}</label>
          <input id="f-slot" v-model="form.slot" class="input" :placeholder="slot.slotHint">
        </div>
      </div>

      <div class="field">
        <label for="f-msg">Anything else?</label>
        <textarea id="f-msg" v-model="form.message" class="input cf__msg" rows="3" placeholder="Tell us a little about your team" />
      </div>

      <div class="hp" aria-hidden="true">
        <label for="f-website">Website</label>
        <input id="f-website" v-model="form.website" tabindex="-1" autocomplete="off">
      </div>

      <div class="cf__end">
        <div class="cf__consent">
          <label class="check">
            <input id="f-consent" v-model="form.consent" type="checkbox" :aria-invalid="!!errors.consent" :aria-describedby="errors.consent ? 'e-consent' : undefined">
            <span>{{ consent.text }} <NuxtLink :to="consent.link.to" target="_blank">{{ consent.link.label }}</NuxtLink>.</span>
          </label>
          <span v-if="errors.consent" id="e-consent" class="err">✕ {{ errors.consent }}</span>
        </div>
        <Btn type="submit" variant="black" :disabled="state === 'sending'" :cta="`contact_submit_${m.tab}`">
          {{ state === 'sending' ? 'Sending…' : m.submit }}
        </Btn>
      </div>
      <p v-if="state === 'error'" class="err" role="alert">{{ errorText }}</p>
    </form>
  </div>
</template>

<style scoped>
/* The form sizes its fields by its own width (it sits in a column on the contact page): three across when wide,
   two in a column, one on a phone */
.cf { container-type: inline-size; }
.cf__form { display: flex; flex-direction: column; gap: 16px; }
.cf__grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px 16px; }
.cf__msg { min-height: 84px; }
.cf__end { display: flex; align-items: center; justify-content: space-between; gap: 24px; }
.cf__consent { display: flex; flex-direction: column; gap: 6px; max-width: 460px; }
.check a { font-weight: 700; text-underline-offset: 3px; }
.hp { position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden; }
.cf__sent { display: flex; flex-direction: column; gap: 22px; padding: 32px 0; }
.cf__links { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; }
/* Short laptop windows (a 1366 x 768 screen, or 125% and 150% scaling): slimmer fields so the form still fits */
@media (min-width: 961px) and (max-height: 760px) {
  .cf__form { gap: 12px; }
  .cf__grid { gap: 10px 16px; }
  .cf .input { padding: 10px 14px; }
  .cf__msg { min-height: 64px; }
}
@container (max-width: 860px) { .cf__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@container (max-width: 520px) {
  .cf__grid { grid-template-columns: 1fr; }
  .cf__end { flex-direction: column; align-items: flex-start; }
}
</style>
