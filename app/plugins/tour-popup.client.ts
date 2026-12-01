import { tour } from '~/data/tour'

// "Book a tour" opens the Calendly popup (components/sections/TourBooking.vue) once the Calendly link is set, or the
// popup with a dummy calendar when previewing it (utils/folds.ts tourPreviewWanted: on the dev server, or ?tourpreview).
// Every tour link points at the contact form's tour request (/contact-us?for=tour); a plain click on one opens the
// popup instead, with the button's data-cta and the office or room (&ref=). Ctrl or Cmd clicks, and visitors without
// JavaScript, still get the form.
export default defineNuxtPlugin(() => {
  if (!tour.calendlyUrl && !tourPreviewWanted()) return
  const { open } = useTourBooking()
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
    if (!a) return
    const url = new URL(a.href, location.href)
    if (url.origin !== location.origin || url.pathname !== '/contact-us' || url.searchParams.get('for') !== 'tour') return
    e.preventDefault() // capture phase: runs before the link's own navigation, which then stands down
    open({ cta: a.dataset.cta, ref: url.searchParams.get('ref') ?? undefined })
  }, true)
})
