// Coworking: hot desks and dedicated desks. Structure from the Coworking wireframe and board (Jesse asked for the page on
// 2026-12-08). There is no approved Coworking copy yet: the words here are approved copy from the other pages, or the
// wireframe's draft brought in line with later decisions: hot desks are sold too, no counts (OQ-10), no billing
// currencies (SW-05), no tour hours (SW-12), no "pay as you grow" (SW-18), no parking price. What a hot desk includes
// is not confirmed (OQ-01), so nothing here says. [Bracketed] text is a brief and stays hidden.
import { homeFaqs } from './home'
import { included, plans, pricingFaqs } from './plans'
import { reviews } from './reviews'
import { tourHref } from './tour'
import { photo, type Answer, type Faq } from './types'

export const coworkingSeo = {
  // The wireframe's target: "shared workspace cape town" ("coworking space cape town" stays with Home)
  title: 'Shared Workspace in Gardens, Cape Town',
  description:
    'Hot desks and dedicated desks in a shared workspace at Wembley Square, Gardens, Cape Town, with backup power and internet. Check availability or book a tour.',
}

export const coworkingHero = {
  title: 'Shared workspace and desks in Gardens, Cape Town', // "Cape Town" stays on one line
  image: photo('photos', 'hot-desking-space-192005', 'The open-plan coworking area at Co Work Cape Town, with desks and screens'),
  paragraphs: [
    'Work from a shared workspace at Wembley Square, with backup power, backup internet and versatile spaces for teamwork and solo focus.',
    'A dedicated desk is yours alone, with a screen, for £200 a month. A hot desk is £150 a month. Prices exclude VAT.',
  ],
  action: { label: 'Check availability', to: '/contact-us', cta: 'coworking_hero_check_availability' },
}

export const desks = {
  heading: ['Hot desk or', 'dedicated desk'],
  plans: plans.filter((p) => p.id === 'hot-desks' || p.id === 'dedicated-desks'),
  ask: included.ask, // in place of the hot desk's points, as in the Pricing table
  link: { label: "Full pricing and what's included", to: '/pricing', cta: 'coworking_pricing' },
}

export const whoSits = {
  heading: ['Who sits', 'here'],
  items: [
    {
      title: 'Employed abroad, based in Cape Town',
      text: 'Your company is in the UK, US or Europe. You get a real office, not your kitchen table.',
      link: { label: 'How that works for your employer', to: '/international-teams', cta: 'coworking_who_international' },
      image: photo('photos', 'hot-desking-space-192019', 'A dedicated desk with two screens at Co Work Cape Town'),
    },
    {
      title: 'Freelancers, consultants and founders',
      text: "A desk that's yours, rooms for client meetings, and a floor of people who also work for a living.",
      link: { label: 'See the meeting rooms', to: '/meeting-rooms', cta: 'coworking_who_rooms' },
      image: photo('photos', 'booths-5532', 'Meeting booths by the window at Co Work Cape Town'),
    },
    {
      // The wireframe's "a month or more" waits for the minimum term
      title: 'In Cape Town for a while',
      text: 'Visiting founders and remote workers who need a proper desk for the stay, not a café.',
      link: { label: 'Check availability', to: '/contact-us', cta: 'coworking_who_check_availability' },
      image: photo('photos', 'seating-area-5526', 'Two purple armchairs in a breakout corner at Co Work Cape Town'),
    },
  ],
}

// The wireframe calls this floor "Jol"; the name is unconfirmed, so it isn't used (as on Home and Location)
export const area = {
  heading: ['The open-plan', 'coworking area'],
  paragraphs: [
    'Every coworking desk is here, with meeting booths, breakout spots and collaboration areas around it.',
    'The booths are open and café-style. They have power outlets and high-speed internet, and they are first come, first served with no booking.',
  ],
  link: { label: 'More photos on the Location page', to: '/location', cta: 'coworking_area_location' },
  // The first is the big one
  photos: [
    photo('photos', 'seating-area-5522', 'The open-plan area at Co Work Cape Town, with black sofas and chairs'),
    photo('photos', 'meeting-booth-8854', 'An open meeting booth at Co Work Cape Town'),
    photo('photos', 'kitchen-5567', 'The kitchen and coffee station at Co Work Cape Town, lit by a pink neon strip'),
  ],
}

export const deskIncludes = {
  heading: ['What a dedicated', 'desk includes'],
  items: [
    { icon: 'screen', title: 'Your own desk', text: 'Yours alone, never shared, with a screen.' },
    { icon: 'wifi', title: 'Internet', text: 'High-speed, with backup internet.' },
    { icon: 'power', title: 'Backup power', text: "The lights, Wi-Fi and coffee machines keep going even when the grid doesn't." },
    { icon: 'security', title: '24/7 access and security', text: 'Come in whenever you need. The first access tag for each desk is free.' },
    { icon: 'spaces', title: 'Meeting room credits', text: 'A monthly allowance. The number is confirmed when you enquire.' },
    { icon: 'coffee', title: 'Coffee, cereals and fruit', text: 'All the coffee you can drink, plus breakfast cereals and fruit.' },
    { icon: 'office', title: 'Lockable drawer', text: '[To confirm: does every dedicated desk have one?]' },
  ],
  note: 'A dedicated parking bay can be added for a fixed monthly cost.',
}

// Headings only, as on Home and Offices (HOME-25, OFF-15)
export const deskSteps = {
  heading: ['How a desk', 'works'],
  steps: [{ title: 'Take a tour.' }, { title: 'Pick your desk.' }, { title: 'Move in.' }],
  grow: {
    title: 'From a desk to an office',
    text: 'Growing? Our offices run from 6 to 42 desks.',
    link: { label: 'See the offices', to: '/offices', cta: 'coworking_grow_offices' },
  },
}

// The comparison table (CompareTable), in the style of the Pricing table. The marks beside the answers: `yes` a tick, `no`
// a cross, `extra` a plus (you can, but you arrange it yourself), `plain` none. A row shows once every answer in it is
// filled in. No "café" in the heading: the capital É's accent gets cut off.
const yes = (text: string): Answer => ({ text, mark: 'yes' })
const no = (text: string): Answer => ({ text, mark: 'no' })
const extra = (text: string): Answer => ({ text, mark: 'extra' })
const plain = (text: string): Answer => ({ text })

export const compare = {
  heading: ['A desk here,', 'the kitchen table', 'or a lease'],
  caption: 'A dedicated desk at Co Work Cape Town compared with working from home, cafés and a small office lease',
  intro: '[A sentence or two: is coworking worth it in Cape Town?]',
  columns: ['Dedicated desk', 'Working from home', 'Cafés', 'Small office lease'], // ours first
  rows: [
    { name: 'Cost a month', cells: [plain('£200, excl. VAT'), plain('Rent you already pay, plus power and internet'), plain('[Coffee and lunches: a figure in pounds, with a source]'), plain('[Rent, deposit, fit-out and backup power: a figure in pounds, with a source]')] },
    { name: 'Load shedding', cells: [yes("Backup power, you won't notice"), no('Inverter or nothing'), no('Depends on the café'), no('Your problem')] },
    { name: 'Internet', cells: [yes('High-speed, with backup internet'), no('One line'), no('Shared Wi-Fi'), extra('You install it')] },
    { name: 'Calls and meetings', cells: [yes('Booths and meeting rooms'), no('Your bedroom'), no('Noisy'), extra('If you build a room')] },
    { name: 'Where you meet clients', cells: [yes('Wembley Square, Gardens'), no('At home'), no('Wherever there is a table'), yes('Your office')] },
    { name: 'Commitment', cells: [plain('[Minimum term: to confirm]'), plain('None'), plain('None'), plain('[Lease length, with a source]')] },
  ],
  action: { label: 'Check availability', to: '/contact-us?for=desk', cta: 'coworking_compare_check_availability' },
}

export const deskReview = {
  ...reviews.find((r) => r.name === 'Mbali Sibisi')!,
  link: { label: 'All reviews', to: '/about#reviews', cta: 'coworking_reviews' },
}

const pick = (list: Faq[], q: string) => list.find((f) => f.q === q)!
export const deskFaqs: Faq[] = [
  { q: 'Is it the same desk every day?', a: 'Yes, with a dedicated desk. It is yours alone and never shared.' },
  {
    q: "What does a dedicated desk cost, and what's included?",
    a: "£200 a month, excluding VAT. That includes your own desk with a screen, high-speed internet with backup internet, backup power, 24/7 access, meeting room credits each month, all the coffee you can drink, and breakfast cereals and fruit.",
    link: { label: 'See pricing', to: '/pricing' },
  },
  pick(pricingFaqs, 'Do you offer hot desks?'),
  { q: 'Can I take calls at my desk, or should I use a booth?', a: '[Answer to come]' },
  pick(homeFaqs, 'Do you have backup power?'),
  pick(pricingFaqs, 'Is parking included?'),
  { q: 'Can my overseas employer pay for the desk?', a: '[Answer to come: how the employer is invoiced]' },
]

export const coworkingClose = {
  lines: ['Pick', 'your desk'],
  actions: [
    { label: 'Book a tour', to: tourHref, cta: 'coworking_band_tour' },
    { label: 'Check availability', to: '/contact-us', cta: 'coworking_band_check_availability', variant: 'ghost' as const },
  ],
}
