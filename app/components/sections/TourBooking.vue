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

watch(() => state.value.open, (isOpen) => {
  if (isOpen) {
    src.value = tour.calendlyUrl ? buildSrc() : ''
    dialog.value?.showModal()
    document.documentElement.style.overflow = 'hidden'
  } else {
    dialog.value?.close()
    document.documentElement.style.overflow = ''
    src.value = '' // a fresh booking next time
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
  const name = EVENTS[(e.data as { event?: string })?.event ?? '']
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
      <iframe v-if="src" :src="src" title="Book a tour with Calendly" class="tb__frame" />
      <div v-else-if="state.open" class="tb__frame tb__preview"><CalendlyPreview /></div>
    </div>
  </dialog>
</template>

<style scoped>
.tb { width: min(1000px, 94vw); height: min(760px, 90vh); max-width: none; max-height: none; padding: 0; border: 0; border-radius: var(--radius); background: var(--white); overflow: visible; }
.tb::backdrop { background: color-mix(in srgb, var(--black) 78%, transparent); }
/* The close button sits on the box's corner, half outside, so nothing here clips; the frame rounds its own corners */
.tb__box { position: relative; width: 100%; height: 100%; }
.tb__frame { display: block; width: 100%; height: 100%; border: 0; border-radius: var(--radius); }
.tb__preview { overflow: auto; background: var(--white); }
.tb__x {
  position: absolute; top: -18px; right: -18px; z-index: 1; display: inline-flex; align-items: center; justify-content: center;
  width: 40px; height: 40px; border: 2px solid var(--white); border-radius: var(--r-circle); background: var(--black); cursor: pointer;
  transition: box-shadow var(--dur-glow) var(--ease-out) var(--delay-glow);
}
.tb__x:hover, .tb__x:focus-visible { box-shadow: var(--tube); }
.tb__x svg { width: 14px; height: 14px; fill: none; stroke: var(--white); stroke-width: 2; stroke-linecap: round; }
@media (max-width: 560px) {
  .tb { width: 100vw; height: 100dvh; border-radius: 0; }
  .tb__frame { border-radius: 0; }
  .tb__x { top: 10px; right: 10px; }
}
</style>
