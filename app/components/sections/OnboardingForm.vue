<script setup lang="ts">
import { site } from '~/data/site'
import {
  billingCurrencies, maxPeople, onboardingButtons as B, onboardingCountries, onboardingErrors as E, onboardingFields as F,
  onboardingIntro as intro, onboardingPlans, onboardingReview as R, onboardingSteps, onboardingThanks as T, roomHours,
  roomsPlan, type OnboardingPerson,
} from '~/data/onboarding'

/**
 * New client onboarding (Codi's design, 2026-12-14; the old WordPress form's wording, data/onboarding.ts): five steps
 * on one white card, with the steps listed on the left. Each Continue checks its step; once a step has shown its
 * problems they clear as they are fixed. Earlier steps can be opened from the list, and nothing typed is lost moving
 * between them (fewer people hides the extra entries rather than deleting them). Step 5 checks everything again,
 * then posts to /api/onboarding, which checks it once more and sends it to n8n. Up to 50 people (data `maxPeople`;
 * the + button stops there and a bigger typed number is brought down with a note). Spam: the contact form's signed token and hidden field (ContactForm.vue).
 */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE = /^[0-9+()\-./\s]{6,40}$/
const LAST = onboardingSteps.length

const blank = (): OnboardingPerson => ({ name: '', email: '', mobile: '', ecName: '', ecRelationship: '', ecContact: '' })
const form = reactive({
  plan: '', hours: '', count: 1, consent: false,
  company: { name: '', tradingAs: '', registration: '', vat: '', street: '', line2: '', city: '', region: '', postcode: '', country: '' },
  billing: { phone: '', email: '', currency: '' },
  cw_hp: '', // honeypot: people leave it empty
})
const all = reactive<OnboardingPerson[]>([blank()])
const people = computed(() => all.slice(0, form.count))
watch(() => form.count, (n) => { while (all.length < n) all.push(blank()) })

const step = ref(1) // 1 to 5; 6 once sent
const furthest = ref(1)
const askConsent = filled(R.consent)

// ---------- People count: the stepper and its box ----------
const errors = reactive<Record<string, string>>({})
function setCount(n: number) {
  delete errors.count
  if (n > maxPeople) errors.count = E.tooMany
  form.count = Math.min(maxPeople, Math.max(1, Math.round(n) || 1))
}
const countBox = (e: Event) => {
  const box = e.target as HTMLInputElement
  setCount(Number(box.value))
  box.value = String(form.count)
}

// ---------- Checking ----------
/** The problems on one step, in the order they appear on it (so the first one gets the focus) */
function check(s: number) {
  const e: Record<string, string> = {}
  const empty = (v: string) => !v.trim()
  if (s === 1) {
    if (!form.plan) e.plan = E.plan
    if (form.plan === roomsPlan && !form.hours) e.hours = E.hours
  }
  if (s === 2) {
    people.value.forEach((p, i) => {
      if (empty(p.name) || /https?:|www\.|[<>]/i.test(p.name)) e[`p${i}.name`] = E.name
      if (!EMAIL.test(p.email.trim())) e[`p${i}.email`] = E.email
      if (!PHONE.test(p.mobile.trim())) e[`p${i}.mobile`] = E.mobile
      if (empty(p.ecName)) e[`p${i}.ecName`] = E.ecName
      if (empty(p.ecRelationship)) e[`p${i}.ecRelationship`] = E.ecRelationship
      if (!PHONE.test(p.ecContact.trim())) e[`p${i}.ecContact`] = E.ecContact
    })
  }
  if (s === 3) {
    const c = form.company
    if (empty(c.name)) e['company.name'] = E.companyName
    if (empty(c.tradingAs)) e['company.tradingAs'] = E.tradingAs
    if (empty(c.street)) e['company.street'] = E.street
    if (empty(c.city)) e['company.city'] = E.city
    if (empty(c.region)) e['company.region'] = E.region
    if (empty(c.postcode)) e['company.postcode'] = E.postcode
    if (!c.country) e['company.country'] = E.country
  }
  if (s === 4) {
    if (!PHONE.test(form.billing.phone.trim())) e['billing.phone'] = E.billingPhone
    if (!EMAIL.test(form.billing.email.trim())) e['billing.email'] = E.billingEmail
    if (!form.billing.currency) e['billing.currency'] = E.currency
  }
  if (s === 5 && askConsent && !form.consent) e.consent = E.consent
  return e
}

// The step whose problems are showing (0: none). Once shown, they update as the fields change.
const shownFor = ref(0)
function show(s: number, e: Record<string, string>) {
  for (const k of Object.keys(errors)) if (k !== 'count') delete errors[k]
  Object.assign(errors, e)
  shownFor.value = Object.keys(e).length ? s : 0
}
watch([() => form, () => all], () => { if (shownFor.value === step.value) show(step.value, check(step.value)) }, { deep: true })
const stepProblem = computed(() => shownFor.value === step.value && Object.keys(errors).some((k) => k !== 'count'))

// The first field with a problem gets the focus (its message is read out with it)
const firstId: Record<string, string> = { plan: 'ob-plan-0', hours: 'ob-hours-0', 'billing.currency': 'ob-cur-0', consent: 'ob-consent' }
const idFor = (key: string) => firstId[key] ?? `ob-${key.replace(/\./g, '-')}`
function focusFirst(e: Record<string, string>) {
  const first = Object.keys(e)[0]
  if (first) nextTick(() => document.getElementById(idFor(first))?.focus())
}

// ---------- Moving between steps ----------
const card = ref<HTMLElement | null>(null)
function go(n: number) {
  step.value = n
  furthest.value = Math.max(furthest.value, Math.min(n, LAST))
  show(n, {})
}
/** Once the new step is in: its heading takes the focus, and the page scrolls back up to the card if needed */
function entered(el: Element) {
  const h = el.querySelector<HTMLElement>('[data-step-heading]')
  h?.focus({ preventScroll: true })
  const top = card.value?.getBoundingClientRect().top ?? 0
  if (top < 0) window.scrollTo({ top: window.scrollY + top - 16 })
}
function next() {
  if (state.value === 'sending') return
  const e = check(step.value)
  if (Object.keys(e).length) {
    show(step.value, e)
    return focusFirst(e)
  }
  if (step.value === LAST) return send()
  go(step.value + 1)
}
// The step list: back to any step; forward only past a step that checks out
function jump(n: number) {
  if (n === step.value || n > furthest.value || step.value > LAST) return
  if (n > step.value) {
    const e = check(step.value)
    if (Object.keys(e).length) {
      show(step.value, e)
      return focusFirst(e)
    }
  }
  go(n)
}
const railState = (n: number) => (step.value > LAST || n < step.value ? 'is-done' : n === step.value ? 'is-on' : '')
const rowTo = (n: number) => () => go(n)

// ---------- Step 5: the summary ----------
const summary = computed(() => {
  const c = form.company
  const b = form.billing
  const labelled = (label: string, v: string) => (v.trim() ? [`${label}: ${v.trim()}`] : [])
  return [
    { key: 'plan', label: R.rows.plan, edit: rowTo(1),
      lines: [[form.plan, form.plan === roomsPlan ? form.hours : '', `${form.count} ${R.person(form.count)}`].filter(Boolean).join(', ')] },
    { key: 'people', label: R.rows.people, edit: rowTo(2),
      lines: people.value.map((p, i) => `${i + 1}. ${[p.name, p.email, p.mobile].map((v) => v.trim()).filter(Boolean).join(', ')}`) },
    { key: 'company', label: R.rows.company, edit: rowTo(3),
      lines: [c.name.trim(), ...labelled(F.company.tradingAs.label, c.tradingAs), ...labelled(F.company.registration.label, c.registration),
        ...labelled(F.company.vat.label, c.vat), [c.street, c.line2, c.city, c.region, c.postcode, c.country].map((v) => v.trim()).filter(Boolean).join(', ')] },
    { key: 'billing', label: R.rows.billing, edit: rowTo(4),
      lines: [b.email.trim(), b.phone.trim(), `${R.billedIn} ${b.currency}`] },
  ]
})

// ---------- Sending ----------
// The form's token, as on the contact form (ContactForm.vue): fetched when someone first touches the form, and the
// server drops anything sent within 3 seconds of it being made
let token = ''
let tokenAt = 0
let tokenLoading: Promise<void> | null = null
function getToken() {
  if (token && Date.now() - tokenAt < 23 * 60 * 60 * 1000) return
  tokenLoading ??= $fetch<{ token?: string }>('/api/contact-token', { timeout: 8000 })
    .then((r) => { token = r.token ?? ''; tokenAt = Date.now() })
    .catch(() => {})
    .finally(() => { tokenLoading = null })
  return tokenLoading
}
async function readyToken() {
  await getToken()
  const wait = token ? tokenAt + 3300 - Date.now() : 0
  if (wait > 0) await new Promise((r) => setTimeout(r, wait))
  return token
}

const state = ref<'idle' | 'sending' | 'error'>('idle')
const sendError = ref('')
async function send() {
  // Everything again: a step opened from the list may have changed since it was checked
  for (let s = 1; s < LAST; s++) {
    const e = check(s)
    if (Object.keys(e).length) {
      go(s)
      // After the step has swapped in (the transition), so the problems show on the right fields
      setTimeout(() => { show(s, e); focusFirst(e) }, 260)
      return
    }
  }
  state.value = 'sending'
  try {
    const trim = <T extends Record<string, string>>(o: T) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.trim()])) as T
    await $fetch('/api/onboarding', {
      method: 'POST',
      timeout: 30_000, // the server tries n8n for up to 22 seconds
      body: {
        plan: form.plan, hours: form.plan === roomsPlan ? form.hours : '',
        people: people.value.map(trim), company: trim(form.company), billing: trim(form.billing),
        consent: form.consent, cw_hp: form.cw_hp, cw_t: await readyToken(),
      },
    })
    state.value = 'idle'
    step.value = LAST + 1
  }
  catch (e: unknown) {
    state.value = 'error'
    const { statusCode: code, data } = e as { statusCode?: number; data?: { message?: string } }
    if (code === 400) token = '' // perhaps the token went stale: the next try gets a new one
    sendError.value = data?.message || E.failed
  }
}
const nextLabel = computed(() => (step.value === LAST ? (state.value === 'sending' ? B.sending : B.send) : step.value === LAST - 1 ? B.review : B.next))

// ---------- Leaving part way ----------
const started = computed(() => step.value <= LAST && (furthest.value > 1 || !!form.plan))
function warn(e: BeforeUnloadEvent) {
  if (!started.value) return
  e.preventDefault()
  e.returnValue = ''
}
onBeforeRouteLeave(() => (started.value ? window.confirm(B.leave) : true))

// Phones get the people as blocks: the table needs the width
const narrow = ref(false)
let mq: MediaQueryList | null = null
const setNarrow = () => { narrow.value = !!mq?.matches }
onMounted(() => {
  addEventListener('beforeunload', warn)
  mq = matchMedia('(max-width: 760px)')
  setNarrow()
  mq.addEventListener('change', setNarrow)
})
onBeforeUnmount(() => {
  removeEventListener('beforeunload', warn)
  mq?.removeEventListener('change', setNarrow)
})
</script>

<template>
  <div class="wrap ob">
    <aside class="ob__side">
      <div class="ob__intro">
        <p class="label">{{ intro.label }}</p>
        <h1 class="mono ob__h1">{{ intro.title }}<span class="dot">.</span></h1>
        <p v-if="filled(intro.text)" class="ob__lead">{{ intro.text }}</p>
      </div>

      <nav class="ob__rail" :aria-label="B.steps">
        <ol class="ob-steps">
          <li v-for="(s, i) in onboardingSteps" :key="s.title" :class="railState(i + 1)">
            <button type="button" :disabled="i + 1 > furthest || step > LAST" :aria-current="step === i + 1 ? 'step' : undefined" @click="jump(i + 1)">
              <span class="ob-num">{{ i + 1 }}</span><span class="ob-st">{{ s.title }}</span>
            </button>
          </li>
        </ol>
      </nav>

      <div class="ob__need">
        <p class="label">{{ intro.need.label }}</p>
        <ul class="ob-need">
          <li v-for="item in intro.need.items" :key="item">{{ item }}</li>
        </ul>
      </div>
    </aside>

    <form ref="card" class="ob-card on-white" novalidate @submit.prevent="next" @focusin="getToken">
      <Transition name="ob-step" mode="out-in" @enter="entered">
        <div v-if="step <= LAST" :key="step" class="ob-pane">
          <div class="ob-head">
            <div class="ob-bar" aria-hidden="true">
              <i v-for="n in LAST" :key="n" :class="n < step ? 'is-done' : n === step ? 'is-on' : ''" />
            </div>
            <p class="ob-kick">{{ B.kicker(step, LAST) }}</p>
            <h2 class="mono ob-h" tabindex="-1" data-step-heading>{{ onboardingSteps[step - 1]?.title }}<span class="dot">.</span></h2>
            <p class="ob-sub">{{ onboardingSteps[step - 1]?.sub }}</p>
          </div>

          <!-- 1 · Your plan -->
          <template v-if="step === 1">
            <fieldset class="ob-set" :aria-describedby="errors.plan ? 'ob-plan-err' : undefined">
              <legend class="ob-lab">{{ F.plan.label }}</legend>
              <div class="ob-plans">
                <label v-for="(p, i) in onboardingPlans" :key="p" class="ob-plan" :class="{ 'is-on': form.plan === p }">
                  <input :id="`ob-plan-${i}`" v-model="form.plan" class="ob-hide" type="radio" name="ob-plan" :value="p">
                  <span class="ob-radio" aria-hidden="true" />
                  <b>{{ p }}</b>
                </label>
              </div>
              <span v-if="errors.plan" id="ob-plan-err" class="err">✕ {{ errors.plan }}</span>
            </fieldset>

            <fieldset v-if="form.plan === roomsPlan" class="ob-set" :aria-describedby="errors.hours ? 'ob-hours-err' : undefined">
              <legend class="ob-lab">{{ F.hours.label }}</legend>
              <div class="ob-seg">
                <label v-for="(h, i) in roomHours" :key="h" class="ob-pill" :class="{ 'is-on': form.hours === h }">
                  <input :id="`ob-hours-${i}`" v-model="form.hours" class="ob-hide" type="radio" name="ob-hours" :value="h">{{ h }}
                </label>
              </div>
              <span v-if="errors.hours" id="ob-hours-err" class="err">✕ {{ errors.hours }}</span>
            </fieldset>

            <FormField v-slot="f" id="ob-count" :label="F.people.label" :hint="F.people.hint" :error="errors.count">
              <div class="ob-stepper">
                <button type="button" class="ob-sb" :aria-label="F.people.less" :disabled="form.count <= 1" @click="setCount(form.count - 1)">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" /></svg>
                </button>
                <input :id="f.id" class="input ob-sn" type="number" inputmode="numeric" min="1" :max="maxPeople" :value="form.count" :aria-invalid="f.invalid" :aria-describedby="f.describedby" @change="countBox">
                <button type="button" class="ob-sb" :aria-label="F.people.more" :disabled="form.count >= maxPeople" @click="setCount(form.count + 1)">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                </button>
              </div>
            </FormField>
          </template>

          <!-- 2 · Your people -->
          <OnboardingPeople v-else-if="step === 2" :people="people" :errors="errors" :narrow="narrow" @add="setCount(form.count + 1)" />

          <!-- 3 · Your company -->
          <template v-else-if="step === 3">
            <div class="ob-2">
              <FormField v-slot="f" id="ob-company-name" :label="F.company.name.label" :error="errors['company.name']">
                <input :id="f.id" v-model="form.company.name" class="input" maxlength="150" autocomplete="organization" :aria-invalid="f.invalid" :aria-describedby="f.describedby">
              </FormField>
              <FormField v-slot="f" id="ob-company-tradingAs" :label="F.company.tradingAs.label" :error="errors['company.tradingAs']">
                <input :id="f.id" v-model="form.company.tradingAs" class="input" maxlength="150" autocomplete="off" :aria-invalid="f.invalid" :aria-describedby="f.describedby">
              </FormField>
              <FormField v-slot="f" id="ob-company-registration" :label="F.company.registration.label" :optional="F.optional">
                <input :id="f.id" v-model="form.company.registration" class="input" maxlength="60" autocomplete="off" :aria-describedby="f.describedby">
              </FormField>
              <FormField v-slot="f" id="ob-company-vat" :label="F.company.vat.label" :optional="F.optional">
                <input :id="f.id" v-model="form.company.vat" class="input" maxlength="60" autocomplete="off" :aria-describedby="f.describedby">
              </FormField>
            </div>
            <p class="ob-sub2">{{ F.company.address }}</p>
            <FormField v-slot="f" id="ob-company-street" :label="F.company.street.label" :error="errors['company.street']">
              <input :id="f.id" v-model="form.company.street" class="input" maxlength="200" autocomplete="address-line1" :aria-invalid="f.invalid" :aria-describedby="f.describedby">
            </FormField>
            <FormField v-slot="f" id="ob-company-line2" :label="F.company.line2.label" :optional="F.optional">
              <input :id="f.id" v-model="form.company.line2" class="input" maxlength="200" autocomplete="address-line2" :aria-describedby="f.describedby">
            </FormField>
            <div class="ob-2">
              <FormField v-slot="f" id="ob-company-city" :label="F.company.city.label" :error="errors['company.city']">
                <input :id="f.id" v-model="form.company.city" class="input" maxlength="100" autocomplete="address-level2" :aria-invalid="f.invalid" :aria-describedby="f.describedby">
              </FormField>
              <FormField v-slot="f" id="ob-company-region" :label="F.company.region.label" :error="errors['company.region']">
                <input :id="f.id" v-model="form.company.region" class="input" maxlength="100" autocomplete="address-level1" :aria-invalid="f.invalid" :aria-describedby="f.describedby">
              </FormField>
              <FormField v-slot="f" id="ob-company-postcode" :label="F.company.postcode.label" :error="errors['company.postcode']">
                <input :id="f.id" v-model="form.company.postcode" class="input" maxlength="20" autocomplete="postal-code" :aria-invalid="f.invalid" :aria-describedby="f.describedby">
              </FormField>
              <FormField v-slot="f" id="ob-company-country" :label="F.company.country.label" :error="errors['company.country']">
                <select :id="f.id" v-model="form.company.country" class="input" autocomplete="country-name" :aria-invalid="f.invalid" :aria-describedby="f.describedby">
                  <option value="" disabled>{{ F.company.country.choose }}</option>
                  <option v-for="c in onboardingCountries" :key="c">{{ c }}</option>
                </select>
              </FormField>
            </div>
          </template>

          <!-- 4 · Billing -->
          <template v-else-if="step === 4">
            <div class="ob-2">
              <FormField v-slot="f" id="ob-billing-phone" :label="F.billing.phone.label" :error="errors['billing.phone']">
                <input :id="f.id" v-model="form.billing.phone" type="tel" class="input" maxlength="40" autocomplete="tel" :placeholder="F.billing.phone.placeholder" :aria-invalid="f.invalid" :aria-describedby="f.describedby">
              </FormField>
              <FormField v-slot="f" id="ob-billing-email" :label="F.billing.email.label" :error="errors['billing.email']">
                <input :id="f.id" v-model="form.billing.email" type="email" class="input" maxlength="200" autocomplete="email" :placeholder="F.billing.email.placeholder" :aria-invalid="f.invalid" :aria-describedby="f.describedby">
              </FormField>
            </div>
            <fieldset class="ob-set" :aria-describedby="errors['billing.currency'] ? 'ob-cur-err' : undefined">
              <legend class="ob-lab">{{ F.billing.currency.label }}</legend>
              <div class="ob-seg">
                <label v-for="(c, i) in billingCurrencies" :key="c" class="ob-pill" :class="{ 'is-on': form.billing.currency === c }">
                  <input :id="`ob-cur-${i}`" v-model="form.billing.currency" class="ob-hide" type="radio" name="ob-cur" :value="c">{{ c }}
                </label>
              </div>
              <span v-if="errors['billing.currency']" id="ob-cur-err" class="err">✕ {{ errors['billing.currency'] }}</span>
            </fieldset>
          </template>

          <!-- 5 · Check and send -->
          <template v-else>
            <dl class="ob-sum">
              <div v-for="row in summary" :key="row.key" class="ob-sum-r">
                <dt>{{ row.label }}</dt>
                <dd><span v-for="(l, i) in row.lines" :key="i">{{ l }}</span></dd>
                <dd class="ob-sum-e"><button type="button" @click="row.edit">{{ R.edit }}<span class="sr-only"> {{ row.label }}</span></button></dd>
              </div>
            </dl>
            <div v-if="askConsent" class="ob-set">
              <label class="check ob-check">
                <input id="ob-consent" v-model="form.consent" type="checkbox" :aria-invalid="!!errors.consent" :aria-describedby="errors.consent ? 'ob-consent-err' : undefined">
                <span>{{ R.consent }}</span>
              </label>
              <span v-if="errors.consent" id="ob-consent-err" class="err">✕ {{ errors.consent }}</span>
            </div>
            <p v-else class="ob-privacy">{{ R.privacy.text }} <NuxtLink :to="R.privacy.link.to" target="_blank">{{ R.privacy.link.label }}</NuxtLink>.</p>
          </template>

          <p v-if="stepProblem" class="err" role="alert">{{ E.step }}</p>
          <p v-if="step === LAST && state === 'error'" class="err" role="alert">{{ sendError }}</p>

          <div class="ob-actions">
            <button v-if="step > 1" type="button" class="tlink ob-back" @click="go(step - 1)">
              <span class="arr" aria-hidden="true"><svg viewBox="0 0 16 12"><path d="M1 6h13M9 1l5 5-5 5" /></svg></span>{{ B.back }}
            </button>
            <span v-else />
            <Btn type="submit" variant="black" :disabled="state === 'sending'">
              {{ nextLabel }}<span class="ob-arr" aria-hidden="true"><svg viewBox="0 0 16 12"><path d="M1 6h13M9 1l5 5-5 5" /></svg></span>
            </Btn>
          </div>
        </div>

        <!-- Sent -->
        <div v-else key="sent" class="ob-done" role="status">
          <span class="ob-tick" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
          <h2 class="mono ob-h" tabindex="-1" data-step-heading>{{ T.title }}<span class="dot">.</span></h2>
          <p v-if="filled(T.text)" class="ob-sub">{{ T.text }}</p>
          <ol v-if="T.next.some(filled)" class="ob-next">
            <li v-for="(n, i) in T.next.filter(filled)" :key="n"><b class="mono">{{ String(i + 1).padStart(2, '0') }}</b><span>{{ n }}</span></li>
          </ol>
          <p class="ob-hint">{{ T.help }} <a :href="`mailto:${site.email}`">{{ site.email }}</a>.</p>
        </div>
      </Transition>

      <div class="hp" aria-hidden="true">
        <label for="ob-hp">Leave this empty</label>
        <input id="ob-hp" v-model="form.cw_hp" name="cw_hp" tabindex="-1" autocomplete="off">
      </div>
    </form>
  </div>
</template>

<style scoped>
/* Two columns on wide screens: the intro, steps and checklist on the left (320px), the white card on the right */
.ob { display: grid; grid-template-columns: 320px minmax(0, 1fr); gap: 64px; align-items: start; padding-block: 64px 96px; }
.ob__side { container-type: inline-size; display: flex; flex-direction: column; gap: 36px; }
/* On screens tall enough to show all of it, the left column stays in view down a long list of people */
@media (min-width: 961px) and (min-height: 860px) { .ob__side { position: sticky; top: 32px; } }
.ob__intro { display: flex; flex-direction: column; gap: 14px; }
.ob__intro .label, .ob__need .label { margin: 0; }
/* Sized to the column as well as the screen: at the full H1 size "Welcome" is wider than 320px and would split */
.ob__h1 { margin: 0; font-size: min(var(--fs-h1), 15.5cqi); }
.ob__lead { margin: 0; font-size: 16px; line-height: 1.55; color: var(--muted); }
.ob__need { display: flex; flex-direction: column; gap: 14px; }

/* The step list: done steps solid white, the open one lit */
.ob-steps { list-style: none; margin: 0; padding: 0; border-top: 2px solid var(--white); }
.ob-steps li { border-bottom: 1px solid var(--line-mid); }
.ob-steps button {
  all: unset; box-sizing: border-box; width: 100%; display: grid; grid-template-columns: 36px 1fr; gap: 14px;
  align-items: center; padding: 16px 0; cursor: pointer;
}
.ob-steps button:disabled { cursor: default; }
.ob-steps button:focus-visible .ob-st { text-decoration: underline; text-underline-offset: 4px; }
.ob-num {
  width: 30px; height: 30px; border-radius: var(--r-circle); border: 2px solid var(--line-strong); box-sizing: border-box;
  display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 800; color: var(--grey);
  transition: background-color var(--dur-quick) var(--ease-out), border-color var(--dur-quick) var(--ease-out), box-shadow var(--dur-glow) var(--ease-out) var(--delay-glow);
}
.ob-st { font-size: 16px; font-weight: 800; color: var(--grey); transition: color var(--dur-quick) var(--ease-out); }
.is-done .ob-num { background: var(--white); border-color: var(--white); color: var(--black); }
.is-done .ob-st, .is-on .ob-st { color: var(--white); }
.is-on .ob-num { border-color: var(--tube-core); color: var(--white); box-shadow: var(--tube); }
@media (hover: hover) { .ob-steps button:not(:disabled):hover .ob-st { color: var(--white); } }

.ob-need { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 10px; font-size: 14px; line-height: 1.45; color: var(--muted); }
.ob-need li { position: relative; padding-left: 18px; }
.ob-need li::before { content: ''; position: absolute; left: 0; top: 7px; width: 6px; height: 6px; border-radius: var(--r-circle); background: var(--tube-core); box-shadow: var(--tube); }

/* The card */
.ob-card { container-type: inline-size; position: relative; border-radius: var(--radius); padding: 44px 48px 40px; scroll-margin-top: 16px; }
.ob-pane, .ob-done { display: flex; flex-direction: column; gap: 30px; }
.ob-head { display: flex; flex-direction: column; gap: 16px; }
.ob-bar { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }
.ob-bar i { height: 4px; border-radius: 4px; background: var(--line-light); transition: background-color var(--dur-quick) var(--ease-out); }
.ob-bar i.is-done { background: var(--black); }
.ob-bar i.is-on { background: var(--tube-core); box-shadow: var(--tube); }
.ob-kick { margin: 0; font-size: 12px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted-dark); }
.ob-h { margin: 0; font-size: var(--fs-h3); }
.ob-h:focus { outline: none; }
.ob-sub { margin: 0; max-width: 620px; font-size: 16px; line-height: 1.55; color: var(--ink-2); }
.ob-sub2 { margin: 4px 0 -4px; font-size: 12px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted-dark); }
.ob-lab { padding: 0; margin-bottom: 12px; font-size: 13px; font-weight: 800; }
.ob-set { display: flex; flex-direction: column; gap: 10px; min-width: 0; margin: 0; padding: 0; border: 0; }
.ob-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px 20px; }
.ob-hint { margin: 0; font-size: 13px; line-height: 1.45; color: var(--muted-dark); }
.ob-hint a { font-weight: 800; color: var(--black); text-underline-offset: 3px; }
/* The real radio buttons are kept (keyboard and screen readers use them) but drawn as cards and pills */
.ob-hide { position: absolute; opacity: 0; width: 1px; height: 1px; margin: 0; pointer-events: none; }

/* Plans: cards with a round marker */
.ob-plans { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.ob-plan {
  position: relative; display: flex; align-items: center; gap: 12px; padding: 20px 18px; cursor: pointer;
  border: 2px solid var(--line-soft); border-radius: var(--radius); font-size: 16px; white-space: nowrap;
  transition: border-color var(--dur-quick) var(--ease-out), transform var(--dur-grow) var(--ease-snap);
}
.ob-plan.is-on { border-color: var(--black); }
.ob-plan:has(:focus-visible) { border-color: var(--black); box-shadow: var(--tube); }
.ob-plan:active { transform: scale(0.98); transition-duration: var(--dur-press); }
@media (hover: hover) { .ob-plan:not(.is-on):hover { border-color: var(--grey); } }
.ob-radio {
  flex: none; width: 20px; height: 20px; box-sizing: border-box; border: 2px solid var(--black); border-radius: var(--r-circle);
  transition: border-width var(--dur-quick) var(--ease-snap), filter var(--dur-glow) var(--ease-out) var(--delay-glow);
}
.ob-plan.is-on .ob-radio { border-width: 6px; filter: var(--glow-icon-soft); }

/* Hours and currencies: pills */
.ob-seg { display: flex; flex-wrap: wrap; gap: 8px; }
.ob-pill {
  position: relative; display: inline-flex; align-items: center; justify-content: center; min-width: 54px; height: 46px;
  padding: 0 18px; box-sizing: border-box; border: 2px solid var(--black); border-radius: var(--r-pill);
  font-weight: 800; font-size: 15px; cursor: pointer;
  transition: background-color var(--dur-quick) var(--ease-out), color var(--dur-quick) var(--ease-out), transform var(--dur-grow) var(--ease-snap);
}
.ob-pill.is-on { background: var(--black); color: var(--white); filter: var(--glow-icon-soft); }
.ob-pill:has(:focus-visible) { box-shadow: var(--tube); }
.ob-pill:active { transform: scale(0.97); transition-duration: var(--dur-press); }

/* Number of people: minus, the number, plus */
.ob-stepper { display: inline-flex; align-items: stretch; gap: 8px; align-self: flex-start; }
.ob-sb {
  all: unset; box-sizing: border-box; width: 52px; height: 52px; display: flex; align-items: center; justify-content: center;
  border-radius: var(--radius); background: var(--black); color: var(--white); cursor: pointer;
  transition: transform var(--dur-grow) var(--ease-snap), box-shadow var(--dur-glow) var(--ease-out) var(--delay-glow);
}
.ob-sb svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 3; stroke-linecap: round; }
.ob-sb:focus-visible { box-shadow: var(--tube); }
.ob-sb:active { transform: scale(0.95); transition-duration: var(--dur-press); }
.ob-sb:disabled { background: var(--line-light); color: var(--grey); cursor: default; box-shadow: none; transform: none; }
@media (hover: hover) { .ob-sb:not(:disabled):hover { box-shadow: var(--tube); } }
.ob-sn { width: 84px; height: 52px; padding: 0 8px; text-align: center; font-size: 22px; font-weight: 900; -moz-appearance: textfield; appearance: textfield; }
.ob-sn::-webkit-outer-spin-button, .ob-sn::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }

/* Check and send */
.ob-sum { margin: 0; border-top: 2px solid var(--black); }
.ob-sum-r { display: grid; grid-template-columns: 170px minmax(0, 1fr) auto; gap: 20px; align-items: baseline; padding: 16px 0; border-bottom: 1px solid var(--line-light); font-size: 15px; line-height: 1.5; }
.ob-sum-r dt { font-size: 13px; font-weight: 800; }
.ob-sum-r dd { margin: 0; display: flex; flex-direction: column; overflow-wrap: anywhere; }
.ob-sum-e button { all: unset; cursor: pointer; font-weight: 800; font-size: 14px; text-decoration: underline; text-underline-offset: 3px; }
.ob-sum-e button:focus-visible { outline: 2px solid var(--black); outline-offset: 3px; border-radius: 4px; }
.ob-check { font-size: 15px; }
.ob-privacy { margin: 0; font-size: 14px; line-height: 1.5; color: var(--muted-dark); }
.ob-privacy a { font-weight: 700; color: var(--black); text-underline-offset: 3px; }

/* Back (a text link) and the button */
.ob-actions { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding-top: 26px; border-top: 1px solid var(--line-light); }
.ob-back { background-color: transparent; border: 0; cursor: pointer; font-family: inherit; color: var(--black); }
.ob-back .arr { transform: scaleX(-1); }
.ob-back:hover .arr { transform: scaleX(-1) translateX(6px); }
.ob-arr { display: inline-flex; }
.ob-arr svg { width: 15px; height: 12px; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }

/* Sent */
.ob-done { align-items: flex-start; gap: 22px; padding: 24px 0 8px; }
.ob-tick { width: 64px; height: 64px; border-radius: var(--r-circle); background: var(--black); display: flex; align-items: center; justify-content: center; box-shadow: var(--tube); }
.ob-tick svg { width: 30px; height: 30px; fill: none; stroke: var(--white); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
.ob-next { width: 100%; margin: 0; padding: 0; list-style: none; border-top: 2px solid var(--black); }
.ob-next li { display: grid; grid-template-columns: 40px 1fr; gap: 12px; padding: 16px 0; border-bottom: 1px solid var(--line-light); font-size: 15px; line-height: 1.5; }
.ob-next b { font-weight: 900; }

.hp { position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden; }

/* Moving between steps: the old step fades, the new one rises in. Quick, and none at all with reduced motion. */
.ob-step-enter-active { transition: opacity 220ms var(--ease-out), transform 220ms var(--ease-out); }
.ob-step-leave-active { transition: opacity 120ms var(--ease-out); }
.ob-step-enter-from { opacity: 0; transform: translateY(8px); }
.ob-step-leave-to { opacity: 0; }
@media (prefers-reduced-motion: reduce) {
  .ob-step-enter-active, .ob-step-leave-active { transition: none; }
}

/* Narrower cards: plans and fields stack */
@container (max-width: 640px) {
  .ob-plans, .ob-2 { grid-template-columns: 1fr; }
  .ob-sum-r { grid-template-columns: 1fr auto; }
  .ob-sum-r dt { grid-column: 1 / -1; }
}
@media (max-width: 960px) {
  .ob { grid-template-columns: 1fr; gap: 32px; padding-block: 40px 64px; }
  .ob__side { gap: 28px; }
  /* The card's own bar and "Step 1 of 5" do the step list's job here */
  .ob__rail { display: none; }
}
@media (max-width: 560px) {
  .ob { padding-block: 28px 48px; }
  .ob-card { padding: 28px 20px 24px; }
  .ob-actions { flex-wrap: wrap-reverse; }
  .ob-actions :deep(.btn) { flex: 1 1 auto; }
}
</style>
