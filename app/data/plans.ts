// Pricing: the approved copy, draft v4 (Google Doc 1psOYHgNE076KA2LJsZFf1u_OWizh5iOtTPaQq8TOKOM, approved
// 13 Nov 2026), word for word, EXCEPT the plans and their prices, which changed on 2026-12-01 (Alex Fenton, Slack,
// 25 Nov: "Hot 175 (150 + VAT)", "Dedicated 230 (200+VAT)", "Office - Custom"). Three plans now: hot desk, dedicated
// desk, office space. Since Michael's feedback (Web-developer-feedback, SW-05 to SW-07, HOME-09 to HOME-14; Jesse
// asked to match it, 2026-12-01): every price in pounds, excluding VAT; no rand, no billing currencies, no office
// prices (offices are quoted per office). What a hot desk includes is not confirmed (OQ-01): its badge and points
// stay as [briefs], which the cards hide. The hero's first sentence now opens on "Shared office space in Cape Town"
// (Jesse, 2026-12-02), so it doesn't repeat "Coworking Cape Town prices" from the title and the price heading.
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
  /** The approved Pricing copy, for the Pricing page */
  text: string[]
  action: { label: string; to: string; cta: string }
  link?: { label: string; to: string }
  featured?: boolean
}

export const pricingSeo = {
  title: 'Coworking Cape Town Prices',
  description:
    "Coworking Cape Town prices at Wembley Square, Gardens: hot desks, dedicated desks and private offices, with what's included and the terms in plain words.",
}

export const pricingHero = {
  image: photo('photos', 'hot-desking-space-192019', 'A dedicated desk with two screens at Co Work Cape Town'),
  title: 'Coworking and office pricing in Gardens, Cape Town',
  paragraphs: [
    'Shared office space in Cape Town starts at £150 a month for a hot desk, excluding VAT. A dedicated desk is £200 a month, and office space is priced for your team.',
    'Three things, three prices. Parking and additional access tags cost extra. Prices are shown in pounds (£).',
  ],
}

export const pricesHeading = ['Coworking Cape Town prices', 'at Wembley Square']

export const plans: Plan[] = [
  {
    id: 'hot-desks',
    name: 'Hot desk',
    price: '£150',
    note: 'a month, excl. VAT',
    list: ['[What a hot desk includes: to confirm with Alex]'],
    text: [
      '£150 a month, excluding VAT.',
      '[What a hot desk includes, in the approved words: to confirm with Alex.]',
    ],
    action: { label: 'Check availability', to: '/contact-us?for=desk', cta: 'plans_hot_check_availability' },
  },
  {
    id: 'dedicated-desks',
    name: 'Dedicated desk',
    price: '£200',
    note: 'a month, excl. VAT',
    list: ['Never shared', 'Screen included', 'Meeting room credits each month'],
    text: [
      '£200 a month, excluding VAT.',
      'Your own dedicated desk in the coworking area, with a screen. Desks are never shared. You also get high-speed internet, backup power, 24/7/365 security, all the coffee you can drink, and access to the shared spaces. Meeting room credits are included each month.',
    ],
    action: { label: 'Check availability', to: '/contact-us?for=desk', cta: 'plans_desk_check_availability' },
  },
  {
    id: 'private-offices',
    name: 'Private office', // HOME-28
    price: 'Quoted',
    note: 'per office',
    list: ['6 to 42 desks', 'Move in 48 hours if the office is free', 'Pay as you grow'],
    text: [
      'Quoted, per office.',
      'Sealed-off private offices, each with a door you can close. A screen is included. Backup power, backup internet, all the coffee you can drink, 24/7/365 security and meeting room credits are included. Ask us what is available.',
    ],
    action: { label: 'Check availability', to: '/contact-us?for=office', cta: 'plans_office_check_availability' },
    link: { label: 'See the offices', to: '/offices#the-offices' },
    featured: true,
  },
]

export const plansHomeLead = 'Prices exclude VAT.' // HOME-14

export const included = {
  heading: ["What's", 'included'],
  columns: ['Hot desk', 'Dedicated desk', 'Private office', 'Room hire'],
  rows: [
    ['Backup power', '[to confirm]', 'Yes', 'Yes', 'Yes'],
    ['Internet', '[to confirm]', 'High-speed, with backup internet', 'High-speed, with backup internet', 'High-speed'],
    ['24/7 access and security', '[to confirm]', 'Yes', 'Yes', 'Ask us'],
    ['Screen', '[to confirm]', 'Yes, one with every desk', 'Yes, included', 'Not applicable'],
    ['Meeting room credits', '[to confirm]', 'Monthly allowance included', 'Included', 'Quoted'],
    ['Coffee, cereals and fruit', '[to confirm]', 'All the coffee you can drink, plus breakfast cereals and fruit', 'All the coffee you can drink', 'We can handle meeting room catering'],
    ['Secure parking', '[to confirm]', 'Extra, £96.74 a month', 'Extra, £96.74 a month', 'Visitor parking is sold at its own rate by Wembley Square'],
    ['Access tags', '[to confirm]', 'First tag for each desk free, extra tags £9.00 each', 'First tag for each desk free, extra tags £9.00 each', 'Not applicable'],
    ['Invoicing', '[to confirm]', 'Monthly', 'Monthly', 'On quote'],
  ],
  note: 'A lost access tag costs £44.99 to replace. The number of meeting room credits is confirmed when you enquire.',
}

export const terms = {
  heading: ['Terms, in', 'plain words'],
  items: [
    { title: 'VAT', text: 'Prices exclude VAT.' },
    { title: 'Minimum term, notice and deposit', text: 'Our team will confirm these when you enquire.', link: { label: 'Ask us about terms', to: '/contact-us?for=question' } },
    { title: 'Pay as you grow', text: 'Pay as you grow terms on a private office last for a 3 month cycle. Month 4 is charged at full price.' },
    { title: 'Moving from a desk to an office', text: 'Yes, if you want to pay the standard pricing for it.' },
  ],
}

export const pricingFaqs: Faq[] = [
  { q: 'Is parking included?', a: 'No. Secure on-site parking is an extra £96.74 a month for one bay, excluding VAT. Tell us if you need it when you enquire.' },
  { q: 'Do you offer day passes or hot desks?', a: 'Yes, hot desks: £150 a month excluding VAT. A dedicated desk, yours alone, is £200 a month excluding VAT. Ask us about day passes.', link: { label: 'Enquire', to: '/contact-us?for=desk' } },
  { q: 'What does a boardroom cost for a day?', a: 'Meeting room hire is quoted. Our team will give you a price when you ask for a room quote.', link: { label: 'Check availability', to: '/contact-us?for=room' } },
]

export const pricingClose = {
  lines: ['Want it priced', 'for your team?'],
  text: 'Ask our team for a quote and tell us what you need.',
  actions: [
    { label: 'Check availability', to: '/contact-us?for=quote', cta: 'pricing_band_check_availability' },
    { label: 'Book a tour', to: tourHref, cta: 'pricing_band_tour', variant: 'ghost' as const },
  ],
}
