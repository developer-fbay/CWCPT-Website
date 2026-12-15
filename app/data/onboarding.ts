// New client onboarding (/new-client-onboarding-form, 2026-12-14): clients who have signed up send their plan, people,
// company and billing details, which go to n8n (server/api/onboarding.post.ts). The field wording is the old
// WordPress form's, word for word (Jesse: everything from that form "in terms of copy", except its five-person limit),
// in the site's sentence case. The steps, layout and step titles are Codi's design
// (_context/designs/canvas/Onboarding.dc.html). Lines still in [brackets] are the design's placeholders for wording
// the team has to confirm: the page leaves them out until they are filled in. Kept out of Google (noindex, no sitemap).
import { site } from './site'

export const onboardingSeo = {
  title: 'New Client Onboarding Form',
  description: 'New client onboarding for Co Work Cape Town: your plan, your people, and your company and billing details.',
}

export const onboardingIntro = {
  label: 'New client onboarding',
  title: 'Welcome aboard',
  text: '[A short welcome to confirm: you are in, and we need a few details to set up your tags, contract and invoices.]',
  help: 'Need help?',
  need: {
    label: 'What you\'ll need',
    items: [
      'Each person\'s name, email and mobile number',
      'An emergency contact for each person',
      'Your company registration and VAT numbers, if you have them',
      'A billing email and phone number for invoices',
    ],
  },
}

/** The five steps: the names in the list beside the form, and each step's heading and line */
export const onboardingSteps = [
  { title: 'Your plan', sub: 'Pick what you signed up for, and how many people it covers.' },
  { title: 'Your people', sub: 'One entry for each person who will work here. We use this to set up their tags, and the emergency contact only in an emergency.' },
  { title: 'Your company', sub: 'The details that go on your contract and invoices.' },
  { title: 'Billing', sub: 'Where invoices go, and the currency you pay in.' },
  { title: 'Check and send', sub: 'Look it over. Edit takes you back to that step; nothing is lost.' },
] as const

// The old form's choices, except its "Membership plan", now "Hot desk" and "Dedicated desk" (Jesse, 2026-12-14 and
// 15). Meeting room hours are asked only for the meeting rooms plan.
export const onboardingPlans = ['Hot desk', 'Dedicated desk', 'Private offices', 'Meeting rooms'] as const
export const roomsPlan: (typeof onboardingPlans)[number] = 'Meeting rooms'
export const roomHours = ['1hr', '2hr', '3hr', '4hr', '5hr'] as const
export const billingCurrencies = ['GBP', 'USD', 'ZAR', 'EURO'] as const

export interface OnboardingPerson { name: string; email: string; mobile: string; ecName: string; ecRelationship: string; ecContact: string }

/** The old form stopped at five people; this one stops at 50 (Jesse, 2026-12-14). More than that: email us. */
export const maxPeople = 50

/** Labels and examples, as on the old form. `opt` marks the fields that may be left empty. */
export const onboardingFields = {
  plan: { label: 'Select plan' },
  hours: { label: 'Meeting room hours' },
  people: { label: 'Number of people', hint: `Up to ${maxPeople} people on one form. Each person gets their own tag and fills in a block on the next step.`, less: 'One person fewer', more: 'One person more' },
  person: {
    title: 'Person',
    name: { label: 'Full name', placeholder: 'John Doe' },
    email: { label: 'Email', placeholder: 'johndoe@gmail.com' },
    mobile: { label: 'Mobile number', placeholder: '+27 123-456-7890' },
    emergency: 'Emergency contact',
    ecName: { label: 'Emergency contact name', placeholder: 'John Doe' },
    ecRelationship: { label: 'Relationship', placeholder: 'Wife, Mother, Brother, etc' },
    ecContact: { label: 'Contact details', placeholder: '+27 123-456-7890' },
  },
  views: { blocks: 'Blocks', table: 'Table', add: 'Add', close: 'Close', addPerson: 'Add person' },
  company: {
    name: { label: 'Company registered name' },
    tradingAs: { label: 'Trading as' },
    registration: { label: 'Company registration number', opt: true },
    vat: { label: 'Company VAT number', opt: true },
    address: 'Company address',
    street: { label: 'Street address' },
    line2: { label: 'Address line 2', opt: true },
    city: { label: 'City' },
    region: { label: 'State / province / region' },
    postcode: { label: 'ZIP / postal code' },
    country: { label: 'Country', choose: 'Choose a country' },
  },
  billing: {
    phone: { label: 'Billing contact number', placeholder: '+27 123-456-7890' },
    email: { label: 'Billing email address (where invoice needs to be sent)', placeholder: 'johndoe@gmail.com' },
    currency: { label: 'Which currency would you like to be billed in?' },
  },
  optional: '(optional)',
}

export const onboardingButtons = {
  steps: 'Steps',
  kicker: (n: number, of: number) => `Step ${n} of ${of}`,
  next: 'Continue',
  back: 'Back',
  review: 'Check my details',
  send: 'Send my details',
  sending: 'Sending…',
  /** Asked before leaving the page with the form part filled in */
  leave: 'Leave this page? What you have filled in so far will be lost.',
}

/** Step 5: the summary rows, and the tick box once its wording is confirmed (until then, the privacy line) */
export const onboardingReview = {
  rows: { plan: 'Plan', people: 'People', company: 'Company', billing: 'Billing' },
  edit: 'Edit',
  person: (n: number) => (n === 1 ? 'person' : 'people'),
  billedIn: 'Billed in',
  consent: '[Consent wording to confirm, for example: I agree to the Co Work Cape Town membership terms and to my details being used as the privacy policy says.]',
  privacy: { text: 'See our', link: { label: 'privacy and cookie policy', to: '/privacy-policy' } },
}

export const onboardingThanks = {
  title: 'Thanks, we have your details',
  text: '[What happens next, to confirm with the team:]',
  next: [
    '[We send your contract and first invoice to the billing email.]',
    '[Your tags are ready at reception on your first day.]',
    '[Wifi details and house rules come by email.]',
  ],
  help: 'Something wrong? Email',
}

/** What a field says when it needs another look */
export const onboardingErrors = {
  step: 'Some details are missing or need another look. They are marked below.',
  plan: 'Choose your plan',
  hours: 'Choose how many hours',
  tooMany: `Up to ${maxPeople} people on one form. For more, email ${site.email}.`,
  name: 'Add their full name',
  email: 'Add a valid email',
  mobile: 'Add a valid mobile number',
  ecName: 'Add a name',
  ecRelationship: 'Add the relationship',
  ecContact: 'Add a valid number',
  companyName: 'Add the registered name',
  tradingAs: 'Add the trading name',
  street: 'Add the street address',
  city: 'Add the city',
  region: 'Add the state, province or region',
  postcode: 'Add the ZIP or postal code',
  country: 'Choose a country',
  billingPhone: 'Add a valid number',
  billingEmail: 'Add a valid email',
  currency: 'Choose a currency',
  consent: 'Tick the box to send your details',
  failed: `That didn't send. Please try again, or email ${site.email}.`,
}

/** Every country, as on the old form (Gravity Forms' list), in its order */
export const onboardingCountries = [
  'Afghanistan', 'Albania', 'Algeria', 'American Samoa', 'Andorra', 'Angola', 'Anguilla', 'Antarctica',
  'Antigua and Barbuda', 'Argentina', 'Armenia', 'Aruba', 'Australia', 'Austria', 'Azerbaijan', 'Bahamas', 'Bahrain',
  'Bangladesh', 'Barbados', 'Belarus', 'Belgium', 'Belize', 'Benin', 'Bermuda', 'Bhutan', 'Bolivia',
  'Bonaire, Sint Eustatius and Saba', 'Bosnia and Herzegovina', 'Botswana', 'Bouvet Island', 'Brazil',
  'British Indian Ocean Territory', 'Brunei Darussalam', 'Bulgaria', 'Burkina Faso', 'Burundi', 'Cabo Verde',
  'Cambodia', 'Cameroon', 'Canada', 'Cayman Islands', 'Central African Republic', 'Chad', 'Chile', 'China',
  'Christmas Island', 'Cocos Islands', 'Colombia', 'Comoros', 'Congo', 'Congo, Democratic Republic of the',
  'Cook Islands', 'Costa Rica', 'Croatia', 'Cuba', 'Curaçao', 'Cyprus', 'Czechia', "Côte d'Ivoire", 'Denmark',
  'Djibouti', 'Dominica', 'Dominican Republic', 'Ecuador', 'Egypt', 'El Salvador', 'Equatorial Guinea', 'Eritrea',
  'Estonia', 'Eswatini', 'Ethiopia', 'Falkland Islands', 'Faroe Islands', 'Fiji', 'Finland', 'France',
  'French Guiana', 'French Polynesia', 'French Southern Territories', 'Gabon', 'Gambia', 'Georgia', 'Germany',
  'Ghana', 'Gibraltar', 'Greece', 'Greenland', 'Grenada', 'Guadeloupe', 'Guam', 'Guatemala', 'Guernsey', 'Guinea',
  'Guinea-Bissau', 'Guyana', 'Haiti', 'Heard Island and McDonald Islands', 'Holy See', 'Honduras', 'Hong Kong',
  'Hungary', 'Iceland', 'India', 'Indonesia', 'Iran', 'Iraq', 'Ireland', 'Isle of Man', 'Israel', 'Italy', 'Jamaica',
  'Japan', 'Jersey', 'Jordan', 'Kazakhstan', 'Kenya', 'Kiribati', "Korea, Democratic People's Republic of",
  'Korea, Republic of', 'Kuwait', 'Kyrgyzstan', "Lao People's Democratic Republic", 'Latvia', 'Lebanon', 'Lesotho',
  'Liberia', 'Libya', 'Liechtenstein', 'Lithuania', 'Luxembourg', 'Macao', 'Madagascar', 'Malawi', 'Malaysia',
  'Maldives', 'Mali', 'Malta', 'Marshall Islands', 'Martinique', 'Mauritania', 'Mauritius', 'Mayotte', 'Mexico',
  'Micronesia', 'Moldova', 'Monaco', 'Mongolia', 'Montenegro', 'Montserrat', 'Morocco', 'Mozambique', 'Myanmar',
  'Namibia', 'Nauru', 'Nepal', 'Netherlands', 'New Caledonia', 'New Zealand', 'Nicaragua', 'Niger', 'Nigeria',
  'Niue', 'Norfolk Island', 'North Macedonia', 'Northern Mariana Islands', 'Norway', 'Oman', 'Pakistan', 'Palau',
  'Palestine, State of', 'Panama', 'Papua New Guinea', 'Paraguay', 'Peru', 'Philippines', 'Pitcairn', 'Poland',
  'Portugal', 'Puerto Rico', 'Qatar', 'Romania', 'Russian Federation', 'Rwanda', 'Réunion', 'Saint Barthélemy',
  'Saint Helena, Ascension and Tristan da Cunha', 'Saint Kitts and Nevis', 'Saint Lucia', 'Saint Martin',
  'Saint Pierre and Miquelon', 'Saint Vincent and the Grenadines', 'Samoa', 'San Marino', 'Sao Tome and Principe',
  'Saudi Arabia', 'Senegal', 'Serbia', 'Seychelles', 'Sierra Leone', 'Singapore', 'Sint Maarten', 'Slovakia',
  'Slovenia', 'Solomon Islands', 'Somalia', 'South Africa', 'South Georgia and the South Sandwich Islands',
  'South Sudan', 'Spain', 'Sri Lanka', 'Sudan', 'Suriname', 'Svalbard and Jan Mayen', 'Sweden', 'Switzerland',
  'Syria Arab Republic', 'Taiwan', 'Tajikistan', 'Tanzania, the United Republic of', 'Thailand', 'Timor-Leste',
  'Togo', 'Tokelau', 'Tonga', 'Trinidad and Tobago', 'Tunisia', 'Turkmenistan', 'Turks and Caicos Islands', 'Tuvalu',
  'Türkiye', 'US Minor Outlying Islands', 'Uganda', 'Ukraine', 'United Arab Emirates', 'United Kingdom',
  'United States', 'Uruguay', 'Uzbekistan', 'Vanuatu', 'Venezuela', 'Viet Nam', 'Virgin Islands, British',
  'Virgin Islands, U.S.', 'Wallis and Futuna', 'Western Sahara', 'Yemen', 'Zambia', 'Zimbabwe', 'Åland Islands',
] as const
