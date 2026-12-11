// Offices page: the approved copy, draft v8 (Google Doc 1k4eSqr7tnKyJnZzMg7RP27eVN8ws5o-8TwD2TSJ2h1M, approved
// 13 Nov 2026), word for word. Office sizes in m² and floors are NOT published. Open QA points (Yebo price,
// Gatsby in place of Bruh; its anchor is #gatsby since 2026-11-20) are listed for Codi in _context/07.
import { tourHref } from './tour'
import { photo, type Faq, type Img } from './types'

export interface Office {
  name: string
  anchor: string
  sizeLabel: 'Desks' | 'People'
  size: string
  /** Kept for the team's reference, never shown: offices are quoted per office (Michael's SW-07, 2026-12-01) */
  price: string
  priceZar: string
  line: string
  status: 'available' | 'let'
  quoteLabel: string
  tourLink?: boolean
  chip: string
  image: Img
}

// Which photo shows which office is still to confirm (most library photos are labelled "office for sale").
const officePhoto = (name: string) => photo('photos', name, 'A private office at Co Work Cape Town, Wembley Square, Gardens')

export const officesSeo = {
  title: 'Office Space to Rent in Gardens',
  description:
    'Private offices to rent at Wembley Square, Gardens, from 6 to 42 desks, with backup power and internet. Check availability or book a tour.',
}

export const officesHero = {
  title: 'Private offices to rent in Gardens, Cape Town',
  paragraphs: [
    'Looking for office space to rent in Gardens? We have private offices at Wembley Square, from 6 desks to 42 desks, each sealed off with its own door.',
    'Think of it as a serviced office with the extras already in: backup power, backup internet, 24/7/365 security and all the coffee you can drink. It suits international companies with staff in Cape Town and growing teams that want an office of their own.',
  ],
  image: photo('photos', 'aweh-office-5519', 'Aweh, a private office at Co Work Cape Town'),
}

export const officesIntro = {
  heading: 'Office space to rent in Gardens, from 6 to 42 desks',
  text: 'Need some team privacy? Our sealed-off private offices give you full control over the setup. Close the door and make it yours.',
}

export const offices: Office[] = [
  { name: 'Yebo', anchor: 'yebo', sizeLabel: 'Desks', size: '6', price: '£1,444.75', priceZar: 'R23,220.00', line: 'Our lowest-priced office, tucked under the stairs. It has its own door, backup power and backup internet.', status: 'available', quoteLabel: 'Check availability', tourLink: true, chip: '6 desks', image: officePhoto('office-for-sale-6532') },
  { name: 'Biltong', anchor: 'biltong', sizeLabel: 'Desks', size: '8', price: '£1,532.25', priceZar: 'R34,054.95', line: '8 desks behind a door you can close. Desks, chairs and a screen are included.', status: 'available', quoteLabel: 'Check availability', tourLink: true, chip: '8 desks', image: officePhoto('office-for-sale-6536') },
  { name: 'Bunny Chow', anchor: 'bunny', sizeLabel: 'Desks', size: '8', price: '£1,532.25', priceZar: 'R34,054.95', line: 'Also 8 desks, at the same price as Biltong. Contact us to ask what is available.', status: 'let', quoteLabel: 'Check availability', chip: '8 desks', image: officePhoto('office-for-sale-6539') },
  { name: 'Sorted', anchor: 'sorted', sizeLabel: 'Desks', size: '16', price: '£2,785.99', priceZar: 'R61,920.00', line: '16 desks in a sealed-off office of your own. Backup power, backup internet and all the coffee you can drink are included.', status: 'available', quoteLabel: 'Check availability', chip: '16 desks', image: officePhoto('office-for-sale-6542') },
  { name: 'Aweh', anchor: 'aweh', sizeLabel: 'Desks', size: '16', price: '£2,785.99', priceZar: 'R61,920.00', line: 'Also 16 desks, at the same price as Sorted. Close the door and make it yours.', status: 'available', quoteLabel: 'Check availability', chip: '16 desks', image: photo('photos', 'aweh-office-5519', 'Aweh, a private office at Co Work Cape Town') },
  { name: 'Howzit', anchor: 'howzit', sizeLabel: 'Desks', size: '21', price: '£4,085.99', priceZar: 'R90,813.20', line: '21 desks with a door that closes. Cleaning and 24/7/365 security are included.', status: 'available', quoteLabel: 'Check availability', chip: '21 desks', image: officePhoto('office-for-sale-6555') },
  { name: 'Lekker', anchor: 'lekker', sizeLabel: 'People', size: 'Up to 28', price: '£5,618.24', priceZar: 'R124,868.15', line: 'Room for up to 28 people in a sealed-off office. Desks, chairs and a screen are included.', status: 'available', quoteLabel: 'Check availability', chip: 'up to 28 people', image: officePhoto('office-for-sale-6562') },
  { name: 'Slap Chips', anchor: 'slap', sizeLabel: 'Desks', size: '38, with its own 18 seater office or training room', price: '£7,313.22', priceZar: 'R162,540.00', line: '38 desks plus its own 18 seater office or training room. Backup power and backup internet are included.', status: 'available', quoteLabel: 'Check availability', chip: '38 desks', image: officePhoto('fb-tla-ev-space-6596') },
  { name: 'Gatsby', anchor: 'gatsby', sizeLabel: 'Desks', size: '42, with its own 6 seater office or meeting room', price: '£7,313.22', priceZar: 'R162,540.00', line: 'Our largest office by desk count, at 42 desks, with its own 6 seater office or meeting room. A door to close, and all the coffee you can drink.', status: 'available', quoteLabel: 'Check availability', chip: '42 desks', image: officePhoto('img-5148') },
]

export const officeIncludes = {
  heading: ['What every office', 'includes'],
  items: [
    { icon: 'office', title: 'Furniture', text: 'Desks, chairs and a screen are included.' },
    { icon: 'power', title: 'Backup power and backup internet', text: "We run on backup power, so the lights, Wi-Fi and coffee machines keep going even when the grid doesn't. Our internet has a backup too." }, // OFF-13
    { icon: 'spaces', title: 'Meeting room credits', text: 'Meeting room credits come with every private office. The team will confirm how many when you enquire.' },
    { icon: 'security', title: 'Security and cleaning', text: '24/7/365 security, with entry only for people registered with Co Work Cape Town. Cleaning is included.' },
    { icon: 'coffee', title: 'Coffee, breakouts and booths', text: 'All the coffee you can drink, plus breakfast cereals and fruit. Use the meeting booths, breakout spots and collaboration areas in the shared space.' },
    { icon: 'location', title: 'Parking', text: 'A dedicated parking bay can be added for a fixed monthly cost.' }, // OFF-14
  ],
  links: [
    { label: "Full pricing and what's included", to: '/pricing' },
    { label: 'What an office in Cape Town really costs (guide)', to: '/office-cost-cape-town' },
  ],
}

export const movingIn = {
  // One line where it fits, wrapping like normal text on smaller screens, as on Home (Jesse, 2026-12-11). Was ['How moving in', 'works'].
  heading: ['How moving in works'],
  // OFF-15 / HOME-25 (Michael, 2026-12-01): the three headings only, step 2 "Say yes."
  steps: [{ title: 'See it.' }, { title: 'Say yes.' }, { title: 'Move in.' }],
}

export const abroad = {
  heading: ['For companies', 'abroad'],
  text: 'Hiring in Cape Town from overseas? Cape Town is on UTC+2 all year, never more than two hours from the UK and most of Europe.',
  links: [
    { label: 'International Teams hub', to: '/international-teams' },
    { label: 'UK employers page', to: '/international-teams/uk' },
  ],
}

export const officeFaqs: Faq[] = [
  { q: 'How much does a private office in Gardens cost?', a: 'Private offices range from £3,000 to £15,000 a month, excluding VAT, depending on the size of the office. Each office is quoted individually. Tell us how many people you have and when you want to start, and we will send you a price.' },
  { q: 'What is the minimum term?', a: 'The team will confirm contract terms when you enquire.' },
  { q: 'Is parking included?', a: 'No. A dedicated parking bay can be added for a fixed monthly cost.' },
  { q: 'Can a UK or US company rent an office for its South African staff?', a: 'Yes. See our International Teams hub for more.', link: { label: 'International Teams hub', to: '/international-teams' } },
  { q: 'Can we grow into a bigger office?', a: 'Our offices run from 6 to 42 desks. Contact us and we will talk through what is available as your team grows.', link: { label: 'Contact us', to: '/contact-us?for=office' } },
]

export const officesClose = {
  lines: ['See the offices', 'this week'],
  text: 'Tell us your team size and start date. We will show you around Wembley Square.',
  actions: [
    { label: 'Book a tour', to: tourHref, cta: 'offices_band_tour' },
    { label: 'Check availability', to: '/contact-us?for=office', cta: 'offices_band_check_availability', variant: 'ghost' as const },
  ],
}
