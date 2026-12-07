import { photo, type Img } from './types'

// About: structure from the wireframe (About.dc.html). No approved About copy yet: [bracketed] text is the
// wireframe's placeholder. "The facts" block quotes only approved facts. Nicayla's review on top
// (Web-developer-feedback, ABOUT-01 to ABOUT-11, 2026-12-07).
export const aboutSeo = {
  title: 'About Co Work Cape Town',
  description: 'Co Work Cape Town is a coworking space at Wembley Square, Gardens: dedicated desks, hot desks, private offices and meeting rooms. The facts and the reviews.',
}

export const aboutHero = {
  title: 'About Co Work Cape Town',
  image: photo('photos', 'waiting-area-5550', 'The lounge at Co Work Cape Town, with black chairs, plants and big windows'),
  intro: 'Co Work Cape Town is a coworking space at Wembley Square in Gardens, with desks, private offices and meeting rooms.', // ABOUT-03
}

// Every figure here is from the approved copy (Pricing v4, Offices v8, Meeting rooms v5, Location v9). Each fact reads
// on from `big` (the large words on its tile) to `rest`. Eight, so they sit as two rows of four (ABOUT-07, ABOUT-08).
export const aboutFacts: { icon: string; label: string; big: string; rest?: string }[] = [
  { icon: 'location', label: 'Address', big: 'Wembley Square,', rest: 'Solan Rd, Gardens, Cape Town, 8001' },
  { icon: 'spaces', label: 'Hot desks', big: '£150', rest: 'a month, excl. VAT' },
  { icon: 'screen', label: 'Dedicated desks', big: '£200', rest: 'a month, excl. VAT' },
  { icon: 'office', label: 'Private offices', big: 'From 6 to 42 desks' },
  { icon: 'whiteboard', label: 'Meeting rooms', big: 'For members,', rest: 'with day hire for events on request' },
  { icon: 'security', label: 'Access', big: 'Members 24 hours a day,', rest: 'every day, with an access tag' },
  { icon: 'support', label: 'Staff on site', big: '7am to 7pm', rest: 'on weekdays' },
  { icon: 'power', label: 'Power', big: 'Backup power', rest: 'and backup internet' },
]
export const factsChecked = '[Facts checked: month and year]'

export const whyItExists = {
  heading: ['Why it', 'exists'],
  paragraphs: [
    "[Two or three paragraphs: started to house the group's own Cape Town staff for overseas clients, opened to other companies and independents; what the place is like day to day; how the room names came about. Plain, first person plural, no mission statement.]",
  ],
}

// A person shows once their name is filled in; add `photo: photo('photos', '<file>', '<alt>')` for their picture
export const people: { name: string; role: string; photo?: Img }[] = [
  { name: '[Name]', role: 'Community manager' },
  { name: '[Name]', role: 'Operations' },
  { name: '[Name]', role: 'Founder' },
]

export const group = {
  heading: ['Part of', 'a group'],
  text: '[Short paragraph naming the sister companies that place staff here, and linking out to them: which to name is to confirm.]',
}

export const mentions = '[Press, directory listings and partner pages that mention Co Work Cape Town: to collect.]'
