// Meeting rooms: the approved copy, draft v5 (Google Doc 1sv9hLUnEUhkodMKwG1OQ__4Ob_8eOMSkceCHe2Ot96o, approved
// 16 Nov 2026), word for word, with Nicayla's review on top (Web-developer-feedback, ROOM-01 to ROOM-22, 2026-12-07):
// rooms are mainly for members, and day hire is for events, on request. Room sizes and capacities are not published.
// Which photo shows which room is still to confirm, so room cards carry a generic photo alt.
import { photo, type Faq } from './types'

export const roomsSeo = {
  title: 'Meeting room hire in Cape Town',
  description:
    'Meeting room and boardroom hire at Wembley Square, Gardens, Cape Town. Conferencing kit, whiteboards and backup power. Day hire for events on request.',
}

export const roomsHero = {
  title: 'Meeting rooms and boardroom hire in Gardens, Cape Town',
  paragraphs: [
    'Co Work Cape Town offers meeting room hire in Cape Town at Wembley Square, Gardens. Every room has conferencing equipment, a whiteboard, high-speed internet and backup power.',
    'Members book rooms with their monthly credits. Day hire for events is available on request.',
  ],
  image: photo('photos', 'meeting-room-8846', 'A meeting room at Co Work Cape Town, Wembley Square, Gardens'),
}

export const roomsHeading = ['Meeting rooms', 'at Wembley Square']

const roomPhotos = ['meeting-room-8846', 'meeting-room-8848', 'meeting-room-8850']
export const rooms = [
  { name: 'Just Now', anchor: 'just-now', line: 'Ask us if it suits your board meeting or workshop.' },
  { name: 'Right Now', anchor: 'right-now', line: 'Ask us if it suits your client presentation.' },
  { name: 'Ag Man', anchor: 'ag-man', line: 'Ask us if it suits your team meeting.' },
  { name: 'Ja Now', anchor: 'ja-now', line: 'Ask us if it suits your interview or call.' },
  { name: 'Now Now', anchor: 'now-now', line: 'Ask us if it suits your interview or call.' },
  { name: 'Ja Nee', anchor: 'ja-nee', line: 'Ask us if it suits your one-to-one or private call.' },
].map((r, i) => ({ ...r, image: photo('photos', roomPhotos[i % roomPhotos.length]!, 'A meeting room at Co Work Cape Town') })) // stand-in photos until each room's own is confirmed (PLAN.md), so the alt does not name the room

export const booths = {
  text: 'Plus open, café-style booths in the shared area. They have power outlets and high-speed internet, and they are first come, first served with no booking.',
  photos: ['meeting-booth-8854', 'meeting-booth-8856', 'meeting-booth-8857'].map((n) => photo('photos', n, 'An open meeting booth in the shared area at Co Work Cape Town')),
}

export const members = {
  heading: ['Members'],
  paragraphs: [
    "Dedicated desks and private offices include meeting room credits each month. Members book rooms with credits through our booking system, and your company can buy more. Purchased credits never expire and are shared across your company's users. Ask us how many credits your plan includes.",
  ],
  link: { label: 'See what each plan includes on our Pricing page', to: '/pricing' },
}

export const dayHire = {
  heading: ['Day hire', 'for events'],
  paragraphs: [
    "Rooms can be hired by the day for events, such as offsites, interview days and visiting teams. You don't need to be a member. Tell us the date, your headcount and what you have planned, and we will send you a quote. For larger groups, we will confirm what we can offer.",
  ],
  link: { label: 'Check availability', to: '/contact-us?for=room' },
}

export const everyRoom = {
  heading: ["What's in", 'every room'],
  items: [
    { icon: 'office', title: 'Screen', text: 'TV screen with HDMI and wireless casting.' },
    { icon: 'support', title: 'Conferencing', text: 'Conferencing equipment for calls with your team anywhere. The camera and speaker is a Yealink SmartVision 40.' },
    { icon: 'spaces', title: 'Whiteboard', text: 'A whiteboard in every room. Markers supplied.' },
    { icon: 'power', title: 'Power and internet', text: "Backup power and high-speed internet, so your meeting keeps going when the grid doesn't." },
    { icon: 'coffee', title: 'Coffee and catering', text: 'Bold, quality coffee to fuel any meeting. Catering can be organised from nearby venues.' },
  ],
}

export const roomFaqs: Faq[] = [
  { q: "Can I hire a meeting room if I'm not a member?", a: 'Yes, for events. Tell us the date, time and headcount and we will send you a quote.', link: { label: 'Check availability', to: '/contact-us?for=room' } },
  { q: 'How much does a boardroom cost for a day?', a: 'Meeting rooms can be booked out by members using their monthly credits. Day hire for events is quoted, so tell us your date and headcount.' },
  { q: 'Is there parking for visitors?', a: 'On-site secure parking is available at Wembley Square. Visitor parking is sold at its own rate by Wembley Square.', link: { label: 'Directions and parking', to: '/location' } },
  { q: 'Can you host an interview day or an offsite?', a: 'Yes, on request. Tell us what you have planned and we will confirm which rooms and dates we can offer.' },
]

export const roomsClose = {
  lines: ['Planning an event?', 'Ask about day hire'],
  actions: [{ label: 'Check availability', to: '/contact-us?for=room', cta: 'rooms_band_check_availability' }],
}
