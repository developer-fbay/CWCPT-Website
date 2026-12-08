// Booking a tour (2026-12-01): no page of its own. Every "Book a tour" opens a Calendly popup over the page
// (components/sections/TourBooking.vue) while `calendlyUrl` is set. Without it, and for anyone without JavaScript,
// the same links open the contact form set up as a tour request (/contact-us?for=tour, with a day-and-time field).

export const tour = {
  /**
   * The Calendly booking's address: Co Work Cape Town's own "CWCPT Office Tour" event (Jesse, 2026-12-08). Empty = the
   * form instead. Use the event's own link (…/event-name), not the profile, so visitors land on the calendar, not a
   * list of events. The tour's length, times, place and questions are set in Calendly. hide_gdpr_banner hides
   * Calendly's cookie banner; text_color=0b0b0b keeps Calendly's text near-black. primary_color is the accent: Calendly
   * colours the free days, the time buttons and its links with it, so it has to read on white. ff0062 is the site's
   * pink (--pink); the pale tube core (ffe3ef) left the days and times almost invisible.
   */
  calendlyUrl: 'https://calendly.com/cwcpt/30min?hide_gdpr_banner=1&text_color=0b0b0b&primary_color=ff0062',
}

/**
 * Where every "Book a tour" link points. It stays the contact form's tour request: with the Calendly link set, a
 * click on it opens the popup instead (plugins/tour-popup.client.ts), and the link is the fallback.
 */
export const tourHref = '/contact-us?for=tour'
/** The same, naming an office or room (`ref`) */
export const tourLink = (ref?: string) => (ref ? `${tourHref}&ref=${ref}` : tourHref)
