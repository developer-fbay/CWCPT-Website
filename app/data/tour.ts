// Booking a tour (2026-12-01): no page of its own. Every "Book a tour" opens a Calendly popup over the page
// (components/sections/TourBooking.vue) once `calendlyUrl` is set. Until then, and for anyone without JavaScript,
// the same links open the contact form set up as a tour request (/contact-us?for=tour, with a day-and-time field).
// Open question (_context/06, Michael's OQ-03): the Calendly event to embed.

export const tour = {
  /** The Calendly event's address, for example 'https://calendly.com/coworkcapetown/tour'. Empty = the form instead. */
  calendlyUrl: '',
}

/**
 * Where every "Book a tour" link points. It stays the contact form's tour request: with the Calendly link set, a
 * click on it opens the popup instead (plugins/tour-popup.client.ts), and the link is the fallback.
 */
export const tourHref = '/contact-us?for=tour'
/** The same, naming an office or room (`ref`) */
export const tourLink = (ref?: string) => (ref ? `${tourHref}&ref=${ref}` : tourHref)
