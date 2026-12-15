# Co Work Cape Town website

The from-scratch rebuild of coworkcapetown.com in Nuxt 4 (Vue 3). Read `PLAN.md` for the decisions and the build order.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (a Node server), prerenders every page
npm start          # serve the build exactly as DigitalOcean runs it (PORT=3001 npm start for another port)
npm run images     # make web images (WebP) in public/images from the originals in _media-source/
npm run og         # make the share images (Open Graph) in public/images/og from app/data/og.json (needs Chrome)
npm run seo:check  # after a build: titles, descriptions, canonicals, H1s, alt text, images, sitemap, robots.txt
```

Run `npm run build` then `npm run seo:check` before every deploy. Errors fail it; read the warnings too.
`public/robots.txt` follows Codi's format (every search engine and AI crawler welcome, `/admin` and `/api/` closed).
`sitemap.xml` is written at build time from the prerendered pages, one `<loc>` per page; blog posts get a
`<lastmod>` from their `updated` or `date`.

Caching (set in `nuxt.config.ts`, explained at the top of it): pages are prerendered HTML that browsers check on
every visit, so a deploy shows at once; `/_nuxt` files are hashed and kept a year; images and icons are kept 30
days, so give a replaced photo a new file name; `/api` is never cached. Pages, scripts and styles are stored
compressed (Brotli and gzip) at build time. Addresses ending in a slash get a 301 to the one without
(`server/plugins/trailing-slash.ts`). Every blog post is prerendered, even ones only reachable through "Load more".
On any host but coworkcapetown.com (the DigitalOcean preview, localhost) every response says
`X-Robots-Tag: noindex, nofollow` (`server/plugins/preview-noindex.ts`), so the preview never gets indexed.

Needs Node 22 or newer. Copy `.env.example` to `.env` (never commit `.env`).

Original photos and brand files live in `_media-source/` (git-ignored, too big for the repo). `npm run images`
writes small WebP versions to `public/images/` and their sizes and alt text to `app/data/media.generated.json`;
add `-- --force` to remake them all.

## Deploy

DigitalOcean App Platform, from this repo's `main` (decided with Codi, 2026-11-20). Create the app as a
**Web Service**, not a Static Site: the contact and onboarding forms need the server part.

| Setting | Value |
|---|---|
| Build command | `npm run build` (App Platform runs `npm ci` first) |
| Run command | `npm start` |
| HTTP port | `8080` (App Platform passes it as `PORT`, which the server reads) |
| Node | 22 or newer, from `engines` in `package.json` (builds tested on Node 24) |
| Env, run time (encrypted) | `NUXT_N8N_CONTACT_WEBHOOK`: the **Production URL** (`/webhook/`, not `/webhook-test/`) of the n8n workflow "CWCPT Website Contact Form"; `NUXT_N8N_ONBOARDING_WEBHOOK`: the Production URL of "CWCPT Website Onboarding Form" (`/webhook/cwcpt-website-onboarding`); `NUXT_N8N_WEBHOOK_SECRET`: the value of the `x-cwcpt-secret` Header Auth credential both workflows use (and the Supabase ones if used). Optional: `NUXT_CONTACT_FALLBACK_SLACK_URL` (a Slack incoming webhook, used when n8n doesn't take an enquiry) and `NUXT_CONTACT_FORM_SECRET` (signs the form's anti-spam token; else the n8n secret does) |

The form (`ContactForm`, one form, no tabs) posts to `/api/contact`, which sends n8n a JSON body (`tab`, `tabLabel`,
`name`, `company`, `email`, `phone`, `country`, `looking`, `slot`, `message`, `ref`, `page`, `receivedAt`, and
where the visit came from: `utmSource`, `utmMedium`, `utmCampaign`, `clickId` (Google, Meta or LinkedIn ad click),
`landing`, `referrer`, plus `site` (the address it was sent from), `live` and `id`) with
the header `x-cwcpt-secret`. `tab` is `quote` for "Check availability" and `tour` for a tour request (`?for=tour`,
with `slot`). Name, email and phone are required; everything else may be empty.

- **Any address.** The same code and settings work on the `*.ondigitalocean.app` preview and on coworkcapetown.com.
  `live` is true only on the real address (`NUXT_PUBLIC_SITE_URL`, with or without www.), so n8n can mark anything
  else as a test. Locally too, so `npm run dev` with the real webhook in `.env` sends real (test-marked) enquiries.
- **n8n must answer `{ "ok": true }`**, once the enquiry is safely in Slack. Any other answer counts as a failure, so
  nobody sees "Thanks" for an enquiry that went nowhere. The site tries three times, then posts to Slack itself if
  `NUXT_CONTACT_FALLBACK_SLACK_URL` is set; if that fails too, the visitor is asked to try again or email. The reason
  goes to the runtime log (403: the secrets differ; 404: the workflow isn't published).
- **Spam** (the Effer Ventures pattern, `server/utils/contactGuard.ts`): only our own pages may post; a hidden field
  only bots fill in; a signed token that must be 3 seconds old; at most 3 links; the same enquiry twice is sent once;
  5 enquiries per IP address every 10 minutes (DigitalOcean's `do-connecting-ip` header). At launch keep
  coworkcapetown.com **DNS only** in Cloudflare: proxied, many visitors could seem to share one address.

**New client onboarding** (`/new-client-onboarding-form`, the old WordPress address and its wording): five steps
(plan, people, company, billing, check and send) in `OnboardingForm` and `OnboardingPeople`, with its own slim
layout (`app/layouts/onboarding.vue`: logo and help email, no menu or footer). It isn't linked from the menu, so it
is listed in `nitro.prerender.routes`. It must never be indexed: a `noindex` tag, an `X-Robots-Tag: noindex` header
(`routeRules`), no sitemap entry and no links from other pages. Don't also block it in robots.txt, or search engines
can't see the noindex. People can be typed in as
blocks or as a table (wide screens only), up to 50 (the old form stopped at five). All copy is in
`app/data/onboarding.ts`.

It posts to `/api/onboarding` (own pages only, the hidden field, the signed token, the same details twice sent once,
5 per IP address every 10 minutes, as above), which sends n8n `plan`, `hours`,
`peopleCount`, `people` (name, email, mobile and an emergency contact each), `company`, `billing` (phone, email,
currency), `consent`, `summary` (the same details as plain text), `site`, `live`, `page`, `receivedAt` and `id`,
with the header `x-cwcpt-secret`. The n8n workflow checks the shape, puts the people in an Excel sheet and posts it to
Slack #cwcpt-web-inbounds with the company, plan, head count and billing as the message (the contact form's channel
and bot; marked `[TEST from the dev site]` unless sent from coworkcapetown.com), then answers `{ "ok": true }`. If
the sheet can't be uploaded (the bot needs Slack's `files:write`), the names go in the message instead. Any other answer counts as a failure, and there is no Slack fallback on the site: after
three tries the visitor is asked to try again or email. Without `NUXT_N8N_ONBOARDING_WEBHOOK` the form says it isn't
connected yet. Every submission is also kept in the workflow's Executions.

## Tracking

Every conversion step goes to `window.dataLayer` (`app/utils/track.ts`), ready for Google Tag Manager. Each event
carries `page_path`.

**Consent first.** The CookieYes banner and GTM are switched on by pasting their IDs into `app/data/tracking.ts`;
while an ID is empty, nothing of it loads. In `<head>`, in this order (CookieYes's order for Google Consent Mode):
Google's consent defaults with everything denied, the CookieYes banner, then a small loader that adds GTM only once
the visitor accepts analytics cookies (`app/utils/consentBoot.ts`). Until then nothing goes to Google; events wait in
the data layer and GTM reads them when it loads. No ads are planned, so the ad signals stay denied and there is no
advertisement category. The footer gets a "Cookie settings" link that reopens the banner.

- **In CookieYes:** keep "Support GCM" on (Advanced Settings), turn off the floating "revisit consent" button (the
  footer link does that job), and after the first scan put any uncategorised cookies in a category. CookieYes also
  blocks known third-party scripts until consent: check that "Book a tour" (Calendly) and the map on Location still
  work after rejecting everything.
- **In GTM:** the GA4 Google tag on "Initialization - All Pages"; the site changes pages without reloading, so
  leave GA4's enhanced measurement "Page changes based on browser history events" on. GTM's `<noscript>` iframe is
  left out on purpose: without JavaScript there is no banner, so no consent.

| Event | When | Parameters | In GA4 |
|---|---|---|---|
| `tour_open` | "Book a tour" clicked, Calendly popup opens | `cta`, `ref` | Funnel step |
| `tour_view` | The Calendly booking has loaded in the popup | `cta`, `ref` | Funnel step |
| `tour_time_selected` | A day and time picked in Calendly | `cta`, `ref` | Funnel step |
| `tour_booked` | Booking confirmed in Calendly | `cta`, `ref` | **Key event** |
| `contact_form_start` | First field of the contact form touched | `form_type`, `ref` | Funnel step |
| `contact_form_submitted` | Form sent (n8n said yes) | `form_type` (`availability` or `tour_request`), `looking`, `ref` | **Key event** |
| `contact_form_error` | Form could not be sent | `form_type`, `error` | Diagnostics |

`cta` is the button's `data-cta` name (every `Btn` and `TextLink` has one: `header_book_tour`, `office_yebo_book_tour`,
`band_book_tour`...), `ref` the office or room. GTM setup: one Custom Event trigger per event name, a GA4 event tag
passing the parameters, and `tour_booked` and `contact_form_submitted` marked as key events in GA4. Clicks on any button can also be counted in GTM by `data-cta`.

The Calendly booking runs in an iframe, so the page can't see into it. Calendly reports from inside it (window
messages from `https://calendly.com`), and `TourBooking.vue` turns those into the `tour_` events. The visit's
campaign tags go to Calendly as `utm_` parameters (`utm_content` = the button, `utm_term` = the office or room), so
every booking in Calendly shows its source. For a record that doesn't depend on the browser (ad blockers, people
who close the tab early), Calendly's webhook (`invitee.created`, paid plans) can post each booking to n8n, which
writes it to Close and Slack the same way as the contact form.

`NUXT_PUBLIC_SITE_URL` defaults to `https://coworkcapetown.com`. Leave it, even on the preview: canonicals and
the sitemap must name the real address, never the `*.ondigitalocean.app` one. Pushing to `main` deploys, so run
`npm run build` and `npm run seo:check` first. Old addresses that changed get a 301 in `routeRules`
(`nuxt.config.ts`).

## Where things are

| Folder | What lives there |
|---|---|
| `app/assets/styles/tokens.css` | Colours, glows (`--tube`, `--lit-text`, `--glow-icon`), motion, radius, fonts, the type scale (`--fs-display`, `--fs-h1`, `--fs-h2`...), spacing. Change a value here and it changes everywhere |
| `app/assets/styles/base.css` | Reset and type: `.wrap`, `.sec`, `.on-white`, `.mono` (headings), `.label`, `.lead`, `.muted`, `.dot` (the lit full stop), `.script`, `.prose`, `.crumbs` |
| `app/assets/styles/system.css` | The design system's shared classes: buttons, text link, tags with the light bar, chips, cards, facts, FAQ, form fields, tabs, tables, steps, the strip light and the scroll reveal |
| `app/components/ui` | Small reusable parts: Btn, TextLink, Tag, Rating, SectionHeading, Facts, FaqList, FeatureList, ReasonsBand, IconGrid, DataTable, TableMark, StepsList, MapEmbed, PostCard, LogoStrip, RotatingWords, BackgroundVideo, StripLight, StripDefs |
| `app/components/sections` | Whole page sections: HomeHero, PageHero, PlanCards (Home and Coworking), IncludedTable (the Pricing table), CompareTable (Coworking's comparison, in the same style), OfficeCard, OfficeRow (the Offices list view), ReviewsMarquee, ClosingBand |
| `app/components/layout` | AppHeader (with the phone menu), AppFooter |
| `app/data` | All page content as typed data. Approved copy goes here, word for word |
| `app/composables/usePageSeo.ts` | One call per page for title, description, canonical, Open Graph, breadcrumbs, FAQPage and other JSON-LD |
| `app/pages` | One file per address |
| `content/blog` | Blog posts, one markdown file each (see `content/blog/README.md`) |
| `server/api` | `/api/contact` (form to n8n), `/api/onboarding` (new client onboarding to n8n), `/api/contact-token` (the forms' anti-spam token) and `/api/blog` (read at build time) |
| `public/images` | Web images: `brand/`, `photos/`, `stock/`, `hero/`, `blog/` |

## Add a blog post

Copy `content/blog/_template.md` to `content/blog/your-post-address.md`, fill in the frontmatter, write the post
in markdown, commit and push. The file name is the address (`/blog/your-post-address`). Full guide:
`content/blog/README.md`.

## Rules

- Components are used by file name: `<Btn>`, `<PageHero>`.
- Never type a colour or glow into a component: use a token. Pink is light, never paint: it only appears as glow
  (the lit full stop, the strip light, icon and text glows).
- Content never lives in a component: it comes from `app/data` through props.
- Anything in `[brackets]` in `app/data` is a brief still waiting for copy: never guess a price, size, term or hour.
  Briefs never reach the site: a page renders a block only when `filled(text)` is true (`app/utils/content.ts`).
  A whole page built ahead of its content goes in `hiddenPages` (`app/data/site.ts`): it answers 404, links to it
  disappear and it stays out of the sitemap. PLAN.md lists what each hidden part needs.
- Every main page has its own share image: add the page to `app/data/og.json` and run `npm run og`.
- The Home hero video can skip parts of the clip: `jumps` in `app/data/home.ts` ("at X seconds, jump to Y"). Open
  the Home page with `?video-time` in the address to see the playing time and find the seconds.
- Window sizes: add `?folds` to any address to see each section's height in screens (one screen = the window's
  height minus the header) and a dashed line where each screen ends. It stays on in that tab, across pages and
  reloads, until `?folds=off`. Check at 1920 x 940 (a 1080p screen at 100%), 1536 x 730 (the same at 125%) and
  1366 x 650 (a small laptop). Local dev server only (`npm run dev`): the live site ignores `?folds`.
- Section settling (still being tuned): never on the live site, and on the local dev server only when you add
  `?settle` to the address (it stays on in that tab until `?settle=off`). On laptops and desktops, stop near a
  section's top and the page glides it in under the header (`app/plugins/section-settle.client.ts`; `REACH` and
  `SLACK` set how strongly). It never pulls a slow scroll back, and it is off on phones and for visitors who turn
  animations off. To turn it on for everyone, remove its two `return` lines at the top.
- British English, no em dashes. Members use "tags", not "access cards". Review and FAQ text word for word.
- Buttons say only two things. "Book a tour" opens a Calendly popup over the page (`TourBooking.vue`); its link is
  `calendlyUrl` in `app/data/tour.ts`, and the tour's length, times and place are set in Calendly. There is no tour
  page. Every tour link points at `/contact-us?for=tour` (the contact form as a tour request, with a day-and-time
  field): the fallback for Ctrl or Cmd clicks, for visitors without JavaScript, and if `calendlyUrl` is ever emptied
  (the dev server then shows a dummy calendar, `CalendlyPreview`, never tracked; `?tourpreview` shows it on the live
  site). The old `/book-a-tour` address redirects there. "Check availability" opens `/contact-us`: the page hero, then the details on the left and one form (no
  tabs) on the right, the whole form section on one laptop screen; `?for=desk|office|room` fills in "What are you looking at?" and `&ref=` names the office or room.
- No tour hours anywhere (tour times will come from the booking), no office count ("nine"), no "Available" or
  "Let" on offices, and the closing band carries only its two buttons (Michael's SW-12 and SW-14 to SW-16).
  Anything else is a text link.
- `PageHero framed` puts the photo in a thick white frame with the logo's square on its bottom-left corner;
  `:corner="false"` leaves the square off. Offices and Meeting rooms use the frame without the square; the version
  with the square is kept for one page, so it stays special (not in use at the moment).
- Every price in pounds, excluding VAT: no rand figures, no billing-currency lines, no currency switch, and no office
  prices (offices are quoted per office; the figures stay in `app/data/offices.ts` but are never shown).
- Heading, figure and text sizes come from the `--fs-*` tokens, never a typed size (rules: one scale from the H1). Hero sizes follow the window's height too, so
  the whole hero fits a laptop at 125% or 150% scaling (checked at 1536 x 684 and 1280 x 600).
- No decorative piece is taller than the screen: strip lights stay within `--sl-max`. The closing band (the CTA) has
  its own, smaller limit, `--band-max`, so the band stays short (about 485px tall at 1440 x 900). Make it taller or
  shorter there, not in the component.
- One H1 per page. On Home the H1 is the keyword line ("Coworking space in Gardens, Cape Town"); the big name is
  decoration.
- FAQ schema comes from the same data the page shows, so the markup never says something the page does not.
- Scroll reveal: give a block `data-rv` and its parts `r-label`, `r-body`, `r-media`, `r-btns` or `r-item`.
  Content is visible without JavaScript and under reduced motion.
- No `:global(...)` inside scoped styles: Vue compiles `:global(.a) .b` to just `.a`, dropping the rest. To style
  a component's own element by a page-level class, write the plain selector (`.rv-ready .x`); scoping only marks
  the last part.
- Addresses have no slash at the end. Contact is `/contact-us`.
