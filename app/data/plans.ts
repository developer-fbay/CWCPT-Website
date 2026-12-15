// Pricing: the approved copy, draft v4 (Google Doc 1psOYHgNE076KA2LJsZFf1u_OWizh5iOtTPaQq8TOKOM, approved
// 13 Nov 2026), word for word, EXCEPT the plans and their prices, which changed on 2026-12-01 (Alex Fenton, Slack,
// 25 Nov: "Hot 175 (150 + VAT)", "Dedicated 230 (200+VAT)", "Office - Custom"). Three plans now: hot desk, dedicated
// desk, office space. Since Michael's feedback (Web-developer-feedback, SW-05 to SW-07, HOME-09 to HOME-14; Jesse
// asked to match it, 2026-12-01): every price in pounds, excluding VAT; no rand, no billing currencies, no office
// prices (offices are quoted per office). What a hot desk includes (OQ-01): Codi, 2026-12-14, "same as dedicated desks"
// except no screen (one can be added for an extra charge), no meeting room credits, and paid upfront. The hero's first sentence now opens on "Shared office space in Cape Town"
// (Jesse, 2026-12-02), so it doesn't repeat "Coworking Cape Town prices" from the title and the price heading.
// Nicayla's review (Web-developer-feedback, PRI-02 to PRI-23, 2026-12-07): the office range in the hero, no parking
// price, no room hire column, and no "Pay as you grow" anywhere (only account managers offer
// it). Codi, 2026-12-14: a replacement access tag is £45 (it was £9.00 on the table). PRI-24 to PRI-26 (2026-12-08): the plan cards came off the Pricing page, their prices and buttons moved into its
// table, and the "Terms, in plain words" section went. The cards stay on Home.
import { tourHref } from './tour'
import { photo, type Faq } from './types'

export interface Plan {
  id: string
  name: string
  price: string
  /** The line under the price */
  note: string
  /** The price without VAT, shown as fine print under the note */
  vat?: string
  /** Short points for the Home cards (from the approved facts) */
  list: string[]
  action: { label: string; to: string; cta: string }
  link?: { label: string; to: string; cta: string }
  featured?: boolean
}

export const pricingSeo = {
  title: 'Coworking Cape Town Prices',
  description:
    "Coworking Cape Town prices at Wembley Square, Gardens: hot desks, dedicated desks and private offices, with what's included.", // PRI-01
}

export const pricingHero = {
  image: photo('photos', 'hot-desking-space-192019', 'A dedicated desk with two screens at Co Work Cape Town'),
  title: 'Coworking and office pricing in Gardens, Cape Town',
  paragraphs: [
    'Shared office space in Cape Town starts at £150 a month for a hot desk, excluding VAT. A dedicated desk is £200 a month, and private offices range from £3,000 to £15,000 a month.',
    'Parking and extra access tags are charged separately.',
  ],
}

export const plans: Plan[] = [
  {
    id: 'hot-desks',
    name: 'Hot desk',
    price: '£150',
    note: 'a month, excl. VAT',
    list: ['Backup power and internet', '24/7 access', 'Add a screen for an extra charge'],
    action: { label: 'Check availability', to: '/contact-us?for=hot-desk', cta: 'plans_hot_check_availability' },
  },
  {
    id: 'dedicated-desks',
    name: 'Dedicated desk',
    price: '£200',
    note: 'a month, excl. VAT',
    list: ['Never shared', 'Screen included', 'Meeting room credits each month'],
    action: { label: 'Check availability', to: '/contact-us?for=desk', cta: 'plans_desk_check_availability' },
  },
  {
    id: 'private-offices',
    name: 'Private office', // HOME-28
    price: 'Quoted',
    note: 'per office',
    list: ['6 to 42 desks', 'Move in 48 hours if the office is free'],
    action: { label: 'Check availability', to: '/contact-us?for=office', cta: 'plans_office_check_availability' },
    link: { label: 'See the offices', to: '/offices#the-offices', cta: 'plans_office_see_offices' },
    featured: true,
  },
]

export const plansHomeLead = 'Prices exclude VAT.' // HOME-14

// The Pricing table (PRI-25): the plans above, in their order, with these rows. A plan whose answers are all [briefs]
// shows `ask` in place of its rows. Beside each answer: a plus if it starts "Extra", a cross if it starts "Not
// included", else a tick.
export const included = {
  heading: ['Prices and', "what's included"],
  caption: "Prices and what's included with each plan",
  ask: "Ask us what's included.",
  // The row, then the answer for a hot desk, a dedicated desk and a private office
  rows: [
    ['Backup power', 'Yes', 'Yes', 'Yes'],
    ['Internet', 'High-speed, with backup internet', 'High-speed, with backup internet', 'High-speed, with backup internet'],
    ['24/7 access and security', 'Yes', 'Yes', 'Yes'],
    ['Screen', 'Extra, charged separately', 'Yes, one with every desk', 'Yes, included'],
    ['Meeting room credits', 'Not included', 'Monthly allowance included', 'Included'],
    ['Coffee, cereals and fruit', 'All the coffee you can drink, plus breakfast cereals and fruit', 'All the coffee you can drink, plus breakfast cereals and fruit', 'All the coffee you can drink'],
    ['Secure parking', 'Extra, at a fixed monthly cost', 'Extra, at a fixed monthly cost', 'Extra, at a fixed monthly cost'],
    ['Access tags', 'First tag for each desk free, replacement tags £45 each', 'First tag for each desk free, replacement tags £45 each', 'First tag for each desk free, replacement tags £45 each'],
    ['Invoicing', 'Paid upfront', 'Monthly', 'Monthly'],
  ],
  note: 'The number of meeting room credits is confirmed when you enquire.',
}

export const pricingFaqs: Faq[] = [
  { q: 'Is parking included?', a: 'No. A dedicated parking bay can be added for a fixed monthly cost. Tell us if you need it when you enquire.' },
  { q: 'Do you offer hot desks?', a: 'Yes. A hot desk is £150 a month excluding VAT. A dedicated desk, yours alone, is £200 a month excluding VAT.', link: { label: 'Check availability', to: '/contact-us?for=hot-desk' } },
  { q: 'What does a boardroom cost for a day?', a: 'Meeting rooms are mainly for members, who book them with their monthly credits. Day hire for events is available on request, and we will give you a price when you ask.', link: { label: 'Check availability', to: '/contact-us?for=room' } },
]

export const pricingClose = {
  lines: ['Want it priced', 'for your team?'],
  text: 'Ask our team for a quote and tell us what you need.',
  actions: [
    { label: 'Check availability', to: '/contact-us?for=quote', cta: 'pricing_band_check_availability' },
    { label: 'Book a tour', to: tourHref, cta: 'pricing_band_tour', variant: 'ghost' as const },
  ],
}
