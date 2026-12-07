// International Teams hub and the UK page: structure from the wireframes (International.dc.html, UK.dc.html).
// No approved copy yet: [bracketed] text is the wireframe's placeholder; approved facts (billing currencies,
// time zone, security, power, prices) are word for word from Offices v8 and Pricing v4.
// Every page is written for Google, including these two (umbrella Notion task, 17 Nov).
// Nicayla's review (Web-developer-feedback, INTL-02 to INTL-12 and UK-02 to UK-08, 2026-12-07): readers overseas can't
// visit, so both pages ask only for "Check availability"; each has its own employer question (Home, Offices and the
// FAQ page keep theirs); the UK page shows the office price range.
import { photo, type Faq, type Img } from './types'

const ukPhoto = photo('photos', 'hot-desking-space-192005', 'People working in the open-plan coworking area at Co Work Cape Town')

// One answer for both pages (INTL-10, UK-06)
const employerAnswer = {
  a: 'Yes. Tell us how many people you have and when you want to start, and we will send you a price.',
  link: { label: 'See the offices', to: '/offices' },
}

export const intlSeo = {
  // Whole title (no " | Co Work Cape Town"): 54 characters instead of 73, so Google shows it in full
  title: 'Office space in Cape Town for your South African team',
  titleWhole: true,
  description: 'Office space in Cape Town for UK, US and European companies with staff in South Africa, with backup power and internet.',
}

export const intlHero = {
  title: 'Office space in Cape Town for your South African team',
  image: photo('photos', 'fb-tla-ev-space-6596', 'A large team office at Co Work Cape Town, with rows of desks'),
  intro: 'Hiring in Cape Town from the UK, US or Europe? Give your team a private office at Wembley Square.',
  action: { label: 'Check availability', to: '/contact-us?for=office', cta: 'intl_hero_check_availability' },
}

export const handled = {
  heading: ['Why it works', 'for your team'],
  items: [
    { icon: 'clock', title: 'Time zones', text: 'Cape Town is on UTC+2 all year, so it is 1 hour ahead of London in UK summer and 2 hours ahead in UK winter.' },
    { icon: 'power', title: 'Power and internet', text: "We run on backup power, so the lights, Wi-Fi and coffee machines keep going even when the grid doesn't. Our internet has a backup too." },
    { icon: 'security', title: 'Security', text: '24/7/365 security, with entry only for people registered with Co Work Cape Town.' },
    { icon: 'office', title: 'Onboarding your staff', text: '[We issue access tags, set up desks and screens, and are the on-site contact for your people: to confirm.]' },
    { icon: 'spaces', title: 'Growing', text: '[Start with desks and move into an office as you hire: terms to confirm.]' },
  ],
}

export const howFromAbroad = {
  heading: ['How it works', 'from abroad'],
  steps: [
    { title: 'See it.', text: '[A video walkthrough at a time that suits your time zone.]' },
    { title: 'Quote.', text: '[A quote with the monthly price and start date, billed in your currency.]' },
    { title: 'Move in.', text: '[Your team collects their access tags and plugs in.]' },
  ],
}

// One guide for now (INTL-08). A guide's photo is the hero of the page it opens.
export const guidesHeading = ['Guide for', 'employers']
export const guides: { title: string; text: string; to: string; image?: Img }[] = [
  { title: 'UK companies', text: '[GBP invoicing, VAT, the time difference, billing through an employer of record.]', to: '/international-teams/uk', image: ukPhoto },
  { title: 'What a Cape Town team costs', text: '[Salary, employer of record fee, workspace and equipment per seat, with a worked example.]', to: '/international-teams/offshore-team-cost' },
  { title: 'Office costs in Cape Town', text: '[Serviced office against a lease, and what a lease leaves out.]', to: '/office-cost-cape-town' },
]

export const whyCapeTown = {
  heading: ['Why Cape Town,', 'and why Gardens'],
  text: '[A short block an employer can forward internally: talent pool, English, time zone, cost, and a central, secure precinct their staff can get to.]',
}

export const intlFaqs: Faq[] = [
  { q: 'Can a UK or US company rent an office for its South African staff?', ...employerAnswer },
]

export const intlClose = {
  lines: ['Find an office', 'for your team'],
  actions: [{ label: 'Check availability', to: '/contact-us', cta: 'intl_band_check_availability' }],
}

// ---------- UK ----------
export const ukSeo = {
  title: 'Cape Town office space for UK companies',
  description: 'Cape Town office space for UK companies: billed in pounds, 1 or 2 hours ahead of London, with backup power and backup internet, at Wembley Square, Gardens.',
}

export const ukHero = {
  title: 'Cape Town office space for UK companies',
  image: ukPhoto,
  // No text under the heading (UK-02)
  action: { label: 'Check availability', to: '/contact-us?for=office', cta: 'uk_hero_check_availability' },
}

// From the approved Offices copy: UTC+2 all year. WorkingDay.vue reads the hours off these times for its clocks, and
// finds today's row by the (BST) or (GMT) in its season.
export const workingDay = {
  heading: ['The working day,', 'side by side'],
  rows: [
    { season: 'UK summer (BST)', london: '9am', capeTown: '10am', note: 'Cape Town is 1 hour ahead' },
    { season: 'UK winter (GMT)', london: '9am', capeTown: '11am', note: 'Cape Town is 2 hours ahead' },
  ],
}

export const seatCost = {
  heading: ['What it costs,', 'in pounds'],
  lines: [
    { label: 'Hot desk', value: '£150 a month, excluding VAT.' },
    { label: 'Dedicated desk', value: '£200 a month, excluding VAT.' },
    { label: 'Private office', value: '£3,000 to £15,000 a month, excluding VAT.' }, // UK-05, approved by Nicayla
  ],
  compare: '[Compare with a London desk at £[x] (source), and the maths is short.]',
}

export const ukClient = '[Case snapshot: a UK client here, its team size, since when, and one quote: to collect.]'
export const ukFaqs: Faq[] = [
  { q: 'Can a UK company rent an office for its South African staff?', ...employerAnswer },
]
export const ukClose = {
  lines: ['London calling?', "Cape Town's ready"],
  actions: [{ label: 'Check availability', to: '/contact-us', cta: 'uk_band_check_availability' }],
}
