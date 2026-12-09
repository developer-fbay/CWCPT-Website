// Home page content. There is no approved Home copy yet: text here is the live site's (word for word), the
// approved facts from the other pages, or a visible [placeholder] from the wireframe. Replace it when the
// approved Home task arrives.
import { photo, type Faq } from './types'

export const homeSeo = {
  // The wireframe's target: "coworking space cape town". To replace with the approved Home copy's SEO table.
  title: 'Coworking Space in Gardens, Cape Town | Co Work Cape Town',
  description:
    'Dedicated desks, private offices and meeting rooms at Wembley Square, Gardens, Cape Town, with backup power, backup internet and 24/7 access.',
}

export const hero = {
  // The H1 is the keyword line (Jesse, 2026-11-18); the big name is decoration. Wording from wireframe HomeB.
  h1: 'Coworking space in Gardens, Cape Town',
  // Two lines, "Town" beside "Cape" (Jesse, 2026-12-09, trial). Was ['Co Work', 'Cape', 'Town'].
  nameLines: ['Co Work', 'Cape Town'],
  // The rotating line, word for word from the live site: "is the Bomb", "is Bangin'"...
  // The intro is the live site's, cut short after "a buzzing community" (Jesse, 2026-12-01)
  rotatingPrefix: 'is',
  rotatingWords: ['the Bomb', "Bangin'", 'Lekker', 'Boss', 'Kiff', 'Mint', 'Vibes', 'Ace', 'Kwaai', 'Sick'],
  // HOME-03 (Michael, 2026-12-01): no paragraph in the hero; the line above the name says what the site is
  intro: '',
  // Buttons say only "Book a tour" or "Check availability" (Jesse, 2026-12-01). Both go to the contact page until
  // the tour page with Calendly exists.
  // HOME-02 (Michael, 2026-12-01): one button; "Book a tour" is already in the header
  actions: [
    { label: 'Check availability', to: '/contact-us?for=quote', cta: 'hero_check_availability', variant: 'white' as const },
  ],
  // The live site's Vimeo video, for now, playing in the logo's block. The still is its old fallback image.
  video: {
    vimeoId: '1123499521',
    label: "Aerial view of Lion's Head and Table Mountain",
    poster: {
      src: '/images/hero/home-hero-poster-960.webp',
      srcset: '/images/hero/home-hero-poster-960.webp 960w, /images/hero/home-hero-poster-1920.webp 1920w',
    },
    // Parts of the video to skip, in seconds: at `at` the player jumps to `to`. Hides the YouTube subscribe badge
    // in the licensed footage (Jesse, 2026-11-20). Find the seconds with ?video-time in the address; start `at`
    // half a second before the badge appears. To cut the end off instead, jump back to 0.
    // The badge shows from 42s to 49s (Jesse, 2026-11-20): jump half a second early, land half a second after.
    jumps: [{ at: 41.5, to: 49.5 }] as { at: number; to: number }[],
  },
  card: { label: 'Access', value: '24/7', note: 'Tap your tag' },
}

// "More than just desks" layout, from the WhyBlack board. All three keep the fact strip or big facts and the
// heading; the reasons are: 'A' one strip drifting past (the carousel in Codi's homepage task, 1 Dec); 'B' a still
// ruled grid, four across (chosen 2026-11-19, until then); 'C' a ruled list beside big facts.
export const whyLayout: 'A' | 'B' | 'C' = 'A'
// Trial (Jesse, 2026-12-01): "More than just desks" without its label and heading on screen, so the reasons grid
// follows the hero straight away. The heading stays for screen readers and search engines. true brings it back.
export const whyShowHeading = false

// Four big facts, from approved copy (Offices v8, Location v9) and the 2026-12-01 desk prices. Home no longer shows
// them above "More than just desks" (2026-12-01); only WhyBlack layout C still uses them.
export const homeFacts = [
  { value: '24/7', label: 'Access and security' },
  { value: '£150', label: 'Hot desk a month, excl. VAT' },
  { value: '46', label: 'Coworking desks' },
]

// The eight reasons, word for word from the live site, with the original glowing icons
export const features = [
  { icon: 'support', label: '24/7/365 expert global business support' },
  { icon: 'power', label: 'Uninterrupted power, no load shedding issues' },
  { icon: 'wifi', label: 'High-speed Wi-Fi with backup internet' }, // HOME-07
  { icon: 'location', label: 'Prime location in Central Gardens, Cape Town' },
  { icon: 'spaces', label: 'Versatile spaces for teamwork and solo focus' },
  { icon: 'office', label: 'Private offices for your dedicated workspace' },
  { icon: 'coffee', label: 'Bold, quality coffee to fuel any meeting' },
  { icon: 'security', label: 'CCTV, building security and tag-only entry' }, // HOME-07
]

export const whyLead =
  '[SEO copy, about 150 words, from the approved Home copy: backup power and backup internet, 24/7 access and security, coffee, meeting booths and breakout spots.]'

// "Who works here" layout, from the WhoWorksOptions board: 'F' one slim outlined strip split in two (thumbnail,
// name, arrow; no heading on screen, no text line), trial from 2026-12-01; 'C' two big ruled rows with the heading
// and a line each (chosen 2026-11-25).
export const whoLayout: 'C' | 'F' = 'F'

// Who works here (HomeBW nav map 3, WhoWorksOptions C or F): two links. The International line is a brief
// until the International hub copy arrives, so it stays hidden (filled()). The photo of the coworking floor
// doesn't name it "Jol": that zone name is still unconfirmed (_context/07).
export const whoWorks = {
  label: 'Who works here',
  heading: ['Two ways', 'to work here'],
  rows: [
    {
      label: 'International teams',
      title: 'Office space for your South African team',
      text: '[One line from the International hub copy: companies in the UK, US and Europe whose staff work from Cape Town.]',
      to: '/international-teams',
      img: photo('photos', 'office-for-sale-6539', 'A large team office at Co Work Cape Town'),
    },
    {
      label: 'Coworking',
      title: 'Dedicated desks',
      text: 'Your own dedicated desk, never shared, with a screen. £200 a month, excl. VAT.',
      to: '/coworking',
      img: photo('photos', 'hot-desking-space-192005', 'The coworking floor at Co Work Cape Town'),
    },
  ],
}

// The callout for companies hiring from abroad (nav map 4): a full-width white band. The line is HOME-30's, the same as
// on Offices and International Teams; no billing sentence (taken out, Jesse, 2026-12-01).
export const intlCallout = {
  heading: 'Hiring in Cape Town from the UK, US or Europe?',
  text: 'Cape Town is on UTC+2 all year, never more than two hours from the UK and most of Europe.',
  // HOME-24: a reader overseas cannot visit
  action: { label: 'Check availability', to: '/contact-us?for=office', cta: 'intl_check_availability' },
  link: { label: 'Office space for your South African team', to: '/international-teams' },
}

// Meeting rooms layout, from the MeetingRoomsOptions board: 'E' like the offices section (words, the six room
// pills and buttons left, photo right; picking a pill shows that room's line), trial from 2026-12-01; 'D' what is
// in every room, five kit lines, the names as pills over the photo (chosen earlier on 2026-12-01).
export const roomsLayout: 'D' | 'E' = 'E'

// The six meeting rooms (nav map 8, MeetingRoomsOptions D or E): what is in every room, from the approved Meeting
// rooms copy, then the room names as pills. The room lines (E) are the approved copy's. Capacities stay unpublished.
export const homeRooms = {
  label: 'Meeting rooms',
  heading: ['Meeting rooms', 'for your team'], // HOME-26
  kitLabel: 'In every room',
  kit: [
    { icon: 'screen', label: 'TV screen with HDMI and wireless casting' },
    { icon: 'camera', label: 'A Yealink SmartVision 40' },
    { icon: 'whiteboard', label: 'A whiteboard' },
    { icon: 'power', label: 'Backup power' },
    { icon: 'wifi', label: 'High-speed internet' },
  ],
  img: photo('photos', 'meeting-room-8846', 'A meeting room at Co Work Cape Town'),
  action: { label: 'Check availability', to: '/contact-us?for=room', cta: 'rooms_check_availability' },
  link: { label: 'See the meeting rooms', to: '/meeting-rooms' },
  // HOME-26: the line under the room names (rooms are not hired by the hour; mainly members, day hire on request)
  note: 'Members book rooms with their monthly credits. Day hire for events is available on request.',
}

// How moving in works on Home (HOME-25): the three step headings only, step 2 "Say yes." The Offices page keeps
// the approved steps with their paragraphs (movingIn in offices.ts).
export const homeSteps = {
  label: 'Three steps',
  // One line where it fits, wrapping like normal text on smaller screens (Jesse, 2026-12-09). Was ['How moving in', 'works'].
  heading: ['How moving in works'],
  steps: [{ title: 'See it.' }, { title: 'Say yes.' }, { title: 'Move in.' }],
}

export const officesLead = 'Office space to rent in Gardens, from 6 to 42 desks.' // approved Offices v8

export const locationTeaser = {
  // Address from the approved Location copy; the paragraph is the wireframe's placeholder
  address: 'Wembley Square, Solan Rd, Gardens, Cape Town, 8001',
  text: '[SEO copy, about 60 words, from the approved Home copy: Central Gardens, Table Mountain as the backdrop and secure parking on site.]',
}

// Four questions (wireframe HomeB), answers word for word from the live site and the approved Offices copy
export const homeFaqs: Faq[] = [
  { q: 'What hours can I access the space?', a: "Our doors are open 24/7 with 24/7 security. Whether you're on Cape Town time or working late to match a foreign team, you can come in whenever you need.", link: { label: 'Hours and access', to: '/location' } },
  { q: 'Do you have backup power?', a: 'Yes. We run on backup power, so the lights, Wi-Fi, and coffee machines keep going even when the grid doesn\'t. You can work without worrying about outages. We guarantee that your work day won\'t be impacted by the infamous "load shedding".', link: { label: 'See pricing', to: '/pricing' } },
  { q: 'Is there parking and security at Wembley Square?', a: "Yes. On-site secure parking is available, and the building has 24/7 security that you'll only be able to get through if you are registered with Co Work Cape Town. You'll feel safe arriving early, leaving late, or stepping out for a break.", link: { label: 'Directions and parking', to: '/location' } },
  { q: 'Can a UK or US company rent an office for its South African staff?', a: 'Yes. See our International Teams hub for more.', link: { label: 'Office space for your South African team', to: '/international-teams' } },
]
