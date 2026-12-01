// Contact page and tour requests (2026-12-01): "Check availability" opens /contact-us, one normal form with no
// tabs; "Book a tour" opens a Calendly popup (tour.ts), or this form as a tour request until then. Fields from the
// wireframe (Contact.dc.html).
// No approved Contact copy yet: [bracketed] lines are briefs and stay hidden. Facts (email, phone, address, hours)
// are approved.
import { photo } from './types'

export const contactSeo = {
  title: 'Check availability',
  description: 'Ask about a hot desk, a dedicated desk, a private office or a meeting room at Co Work Cape Town, Wembley Square, Gardens.',
}

export const contactHero = {
  title: 'Check availability', // the button that brings people here
  image: photo('photos', 'entrance-2-5563', 'The reception wall at Co Work Cape Town, with clocks and a world map above a black sofa'),
  intro: '[Intro from the Contact copy.]',
}

export const lookingAt = ['Hot desk', 'Dedicated desk', 'Private office', 'Meeting room', 'Not sure yet'] as const
export const countries = ['South Africa', 'United Kingdom', 'United States', 'Netherlands', 'Other'] as const

/**
 * The form, in its two uses. `tab` and `tabLabel` go to n8n as before, so the workflow (Close lead, Slack) keeps
 * working: "Check availability" sends "quote"; a tour request (?for=tour, while there is no Calendly popup) sends
 * "tour" with a time slot. `formType` names it in the tracking events (README, "Tracking").
 */
export const formModes = {
  availability: { tab: 'quote', tabLabel: 'Check availability', submit: 'Check availability', formType: 'availability' },
  tour: { tab: 'tour', tabLabel: 'Book a tour', submit: 'Book a tour', formType: 'tour_request', slot: 'A day and time that suits you', slotHint: 'For example: Tuesday morning' },
} as const

/**
 * What a ?for= link fills in on the contact page (?for=desk | office | room | quote, &ref=<office or room>).
 * ?for=tour (old links) goes on to the tour page.
 */
export const forMap: Record<string, (typeof lookingAt)[number] | undefined> = {
  desk: 'Dedicated desk',
  office: 'Private office',
  room: 'Meeting room',
  quote: 'Not sure yet',
  question: undefined,
}

// Written 2026-11-20 from the live privacy policy ("automatic consent is given to use this information internally
// to provide the best possible service"): to approve or replace with the Contact copy's own line.
export const consent = {
  text: 'I agree to Co Work Cape Town using these details to reply to my enquiry, as set out in the',
  link: { label: 'privacy and cookie policy', to: '/privacy-policy' },
}
// The thank-you: "Thanks, Name." plus the confirmation line once it is written
export const thanks = { line: (name: string) => (name ? `Thanks, ${name}.` : 'Thanks.'), text: '[Confirmation text from the Contact copy.]' }
