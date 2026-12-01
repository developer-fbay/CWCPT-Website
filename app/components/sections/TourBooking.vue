<script setup lang="ts">
import { tour } from '~/data/tour'

/**
 * The Calendly tour booking in a popup over the page (2026-12-01): our own dialog with Calendly's booking page in an
 * iframe, so no Calendly script runs on the site. Opened by any "Book a tour" (plugins/tour-popup.client.ts).
 *
 * Tracking: the iframe can't be read from the page, but Calendly tells the page what happens inside it (window
 * messages from https://calendly.com), and each one goes to the data layer: `tour_view` (the booking loaded),
 * `tour_time_selected` (a time picked), `tour_booked` (the booking confirmed: the conversion). Each carries the button
 * that opened it (`cta`) and the office or room (`ref`). The visit's campaign tags go to Calendly as utm_ parameters,
 * so every booking in Calendly shows its source; utm_content is the button and utm_term the office or room.
 * Before the Calendly link is set, a preview shows a dummy calendar instead (CalendlyPreview; ?tourpreview).
 */
const { state, close } = useTourBooking()
const dialog = ref<HTMLDialogElement>()
const { siteUrl } = useRuntimeConfig().public

const src = ref('')
function buildSrc() {
  const u = new URL(tour.calendlyUrl)
  u.searchParams.set('embed_domain', new URL(siteUrl).host)
  u.searchParams.set('embed_type', 'PopupWidget')
  u.searchParams.set('hide_gdpr_banner', '1')
  const a = getAttribution()
  for (const t of ['utm_source', 'utm_medium', 'utm_campaign'] as const) if (a[t]) u.searchParams.set(t, a[t]!)
  if (!a.utm_source) u.searchParams.set('utm_source', 'website')
  if (state.value.cta) u.searchParams.set('utm_content', state.value.cta)
  if (state.value.ref) u.searchParams.set('utm_term', state.value.ref)
  return u.toString()
}

// Opening: the dimmed backdrop fades in and the box rises into place (CSS below); the booking fades in once it has
// loaded, with a small loading ring until then. Closing: a quicker fade out, and the booking is cleared only after it
// (a fresh booking next time).
const CLOSE_MS = 260
const loaded = ref(false)
let clearTimer: ReturnType<typeof setTimeout> | undefined
let showTimer: ReturnType<typeof setTimeout> | undefined
watch(() => state.value.open, (isOpen) => {
  clearTimeout(clearTimer)
  clearTimeout(showTimer)
  if (isOpen) {
    loaded.value = !tour.calendlyUrl // the preview has nothing to load
    // Shown when Calendly says its page is up (below), when the frame has loaded, or after 2.5s at the latest
    if (tour.calendlyUrl) showTimer = setTimeout(() => { loaded.value = true }, 2500)
    src.value = tour.calendlyUrl ? buildSrc() : ''
    dialog.value?.showModal()
    document.documentElement.style.overflow = 'hidden'
  } else {
    dialog.value?.close()
    document.documentElement.style.overflow = ''
    clearTimer = setTimeout(() => { src.value = ''; loaded.value = false }, CLOSE_MS + 60)
  }
})

// What Calendly reports from inside the iframe
const EVENTS: Record<string, string> = {
  'calendly.event_type_viewed': 'tour_view',
  'calendly.date_and_time_selected': 'tour_time_selected',
  'calendly.event_scheduled': 'tour_booked',
}
function onMessage(e: MessageEvent) {
  if (e.origin !== 'https://calendly.com' || !state.value.open) return
  const event = (e.data as { event?: string })?.event ?? ''
  if (event.startsWith('calendly.')) loaded.value = true // Calendly's page is up: fade it in
  const name = EVENTS[event]
  if (name) track(name, { cta: state.value.cta, ref: state.value.ref })
}
onMounted(() => addEventListener('message', onMessage))
onBeforeUnmount(() => removeEventListener('message', onMessage))

// A click on the dimmed backdrop (outside the box) closes it, as Escape does
function onDialogClick(e: MouseEvent) {
  if (e.target === dialog.value) close()
}
</script>

<template>
  <dialog ref="dialog" class="tb" aria-label="Book a tour" @close="close" @click="onDialogClick">
    <div class="tb__box">
      <button type="button" class="tb__x" aria-label="Close" @click="close">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" /></svg>
      </button>
      <div v-if="src && !loaded" class="tb__loading" aria-hidden="true"><span /></div>
      <iframe v-if="src" :src="src" title="Book a tour with Calendly" class="tb__frame tb__content" :class="{ 'is-loaded': loaded }" @load="loaded = true" />
      <div v-else-if="state.open || loaded" class="tb__frame tb__preview tb__content is-loaded"><CalendlyPreview /></div>
    </div>
  </dialog>
</template>

<style scoped>
/* Closed (and closing): faded, a little low and a touch smaller; it leaves on an even ease, a little quicker than it came. Open: in place, arriving on the
   house curve at the panel speed. @starting-style gives the opening its start; display and overlay keep the dialog
   on screen while it fades out. Under reduced motion the site's global rule makes all of this instant. */
.tb {
  width: min(1000px, 94vw); height: min(760px, 90vh); max-width: none; max-height: none; padding: 0; border: 0;
  border-radius: var(--radius); background: var(--white); overflow: visible;
  opacity: 0; translate: 0 18px; scale: 0.97;
  transition: opacity 260ms var(--ease-swing), translate 260ms var(--ease-swing), scale 260ms var(--ease-swing),
    display 260ms allow-discrete, overlay 260ms allow-discrete;
}
.tb[open] { opacity: 1; translate: 0 0; scale: 1; transition-duration: var(--dur-panel); transition-timing-function: var(--ease-snap); }
@starting-style { .tb[open] { opacity: 0; translate: 0 18px; scale: 0.97; } }
.tb::backdrop {
  background: color-mix(in srgb, var(--black) 78%, transparent); opacity: 0;
  transition: opacity 260ms var(--ease-swing), display 260ms allow-discrete, overlay 260ms allow-discrete;
}
.tb[open]::backdrop { opacity: 1; transition-duration: var(--dur-panel); }
@starting-style { .tb[open]::backdrop { opacity: 0; } }
/* The booking fades in once loaded; a small ring turns until then */
.tb__content { opacity: 0; transition: opacity 320ms var(--ease-out); }
.tb__content.is-loaded { opacity: 1; }
.tb__loading { position: absolute; inset: 0; display: grid; place-items: center; pointer-events: none; }
.tb__loading span { width: 34px; height: 34px; border: 3px solid var(--line-light); border-top-color: var(--black); border-radius: var(--r-circle); animation: tb-spin 800ms linear infinite; }
@keyframes tb-spin { to { rotate: 360deg; } }
/* The close button sits on the box's corner, half outside, so nothing here clips; the frame rounds its own corners */
.tb__box { position: relative; width: 100%; height: 100%; }
.tb__frame { display: block; width: 100%; height: 100%; border: 0; border-radius: var(--radius); }
.tb__preview { overflow: auto; background: var(--white); }
.tb__x {
  position: absolute; top: -18px; right: -18px; z-index: 1; display: inline-flex; align-items: center; justify-content: center;
  width: 40px; height: 40px; border: 2px solid var(--white); border-radius: var(--r-circle); background: var(--black); cursor: pointer;
  opacity: 0; scale: 0.7;
  transition: opacity var(--dur-quick) var(--ease-out), scale var(--dur-grow) var(--ease-snap), box-shadow var(--dur-glow) var(--ease-out) var(--delay-glow);
}
/* The close button pops in just after the box has arrived (objects move first, then the details) */
.tb[open] .tb__x { opacity: 1; scale: 1; transition-delay: 140ms, 140ms, var(--delay-glow); }
@starting-style { .tb[open] .tb__x { opacity: 0; scale: 0.7; } }
.tb__x:hover, .tb__x:focus-visible { box-shadow: var(--tube); }
.tb__x svg { width: 14px; height: 14px; fill: none; stroke: var(--white); stroke-width: 2; stroke-linecap: round; }
@media (max-width: 560px) {
  /* On a phone it fills the screen and slides up a little further */
  .tb { width: 100vw; height: 100dvh; border-radius: 0; translate: 0 28px; scale: 1; }
  @starting-style { .tb[open] { translate: 0 28px; scale: 1; } }
  .tb__frame { border-radius: 0; }
  .tb__x { top: 10px; right: 10px; }
}
</style>
