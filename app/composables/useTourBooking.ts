import { tour } from '~/data/tour'

// The Calendly tour popup (2026-12-01): every "Book a tour" opens it once the Calendly link is set (data/tour.ts).
// A preview (dummy calendar, no Calendly link yet) is never tracked, so test clicks don't count as tours.
// `cta` is the button's data-cta name (which button), `ref` the office or room it was for.
export interface TourContext { cta?: string; ref?: string }

export function useTourBooking() {
  const state = useState('tour-booking', () => ({ open: false, cta: '', ref: '' }))
  const open = (ctx: TourContext = {}) => {
    state.value = { open: true, cta: ctx.cta ?? '', ref: ctx.ref ?? '' }
    if (tour.calendlyUrl) track('tour_open', { cta: ctx.cta, ref: ctx.ref })
  }
  const close = () => { state.value = { ...state.value, open: false } }
  return { state, open, close }
}
