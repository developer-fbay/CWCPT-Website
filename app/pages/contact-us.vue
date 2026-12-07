<script setup lang="ts">
import { tour } from '~/data/tour'
import { contactHero, contactSeo } from '~/data/contact'
import { site } from '~/data/site'
import { maps } from '~/data/location'

// "Check availability" lands here. The original layout (Jesse, 2026-12-01: back to it): the page hero, then on black
// the details on the left and the one form (no tabs) on its own white card on the right. No tour hours (Michael's SW-12) and no office
// count (SW-14). "Book a tour" opens the Calendly popup once its link is set (data/tour.ts); until then it lands
// here too (?for=tour) and the form asks for a day and time.
const crumbs = [{ label: 'Home', to: '/' }, { label: 'Contact' }]
usePageSeo({ ...contactSeo, path: '/contact-us', breadcrumbs: crumbs })

// Arriving with ?for=tour (an emailed or old link, or the old /book-a-tour address): the form becomes a tour
// request, and once Calendly is set the popup opens over it as well. Read after mount: the page is prerendered
// without a query string.
const route = useRoute()
const { open: openTour } = useTourBooking()
const mode = ref<'availability' | 'tour'>('availability')
const applyFor = () => {
  mode.value = route.query.for === 'tour' ? 'tour' : 'availability'
  if (mode.value === 'tour' && tour.calendlyUrl) openTour({ cta: 'contact_page_link', ref: route.query.ref ? String(route.query.ref) : undefined })
}
onMounted(applyFor)
watch(() => route.query.for, applyFor)
</script>

<template>
  <div>
    <PageHero :title="contactHero.title" :crumbs="crumbs" :image="contactHero.image" rating compact-mobile small>
      <p v-if="filled(contactHero.intro)">{{ contactHero.intro }}</p>
    </PageHero>

    <section id="form" class="sec cpage" data-rv aria-label="Contact form">
      <div class="wrap grid">
        <aside class="side r-body">
          <div class="blk">
            <h2 class="mono h3">Talk to us<span class="dot">.</span></h2>
            <dl class="contact">
              <dt>Email</dt><dd><a :href="`mailto:${site.email}`">{{ site.email }}</a></dd>
              <dt>Phone</dt><dd><a :href="site.phoneHref">{{ site.phone }}</a></dd>
              <dt>Address</dt><dd>{{ site.address.street }}, {{ site.address.locality }} {{ site.address.postalCode }}</dd>
            </dl>
          </div>
          <div class="blk">
            <h3 class="label">Find us</h3>
            <p>Wembley Square, Solan Rd, Gardens, Cape Town, 8001. Secure parking is available on site.</p>
            <TextLink to="/location" light>Directions and parking</TextLink>
            <a :href="maps.link" class="tlink tlink-light" target="_blank" rel="noopener">Open in Google Maps
              <span class="arr" aria-hidden="true"><svg viewBox="0 0 16 12"><path d="M1 6h13M9 1l5 5-5 5" /></svg></span>
            </a>
          </div>
          <div class="blk">
            <h3 class="label">Not ready yet?</h3>
            <div class="links">
              <TextLink to="/pricing" light>See pricing</TextLink>
              <TextLink to="/offices" light>Browse the offices</TextLink>
              <TextLink to="/faq" light>Read the FAQ</TextLink>
            </div>
          </div>
        </aside>

        <ContactForm :mode="mode" class="formwrap on-white r-body" />
      </div>
    </section>
  </div>
</template>

<style scoped>
/* The form section fits one laptop screen: less space above it than a normal section */
.cpage { padding-top: clamp(28px, 5vh, 56px); scroll-margin-top: var(--header-h); }
.grid { display: grid; grid-template-columns: 1fr 1.4fr; gap: 56px; align-items: start; }
/* A little more room above "Find us" and "Not ready yet?" than inside each block (Jesse, 2026-12-01) */
.side { display: flex; flex-direction: column; gap: 48px; }
.blk { display: flex; flex-direction: column; gap: 12px; align-items: flex-start; }
.contact { display: grid; grid-template-columns: 90px 1fr; width: 100%; margin: 0; border-top: 2px solid var(--white); }
.contact > * { padding: 12px 0; border-bottom: 1px solid var(--line-mid); margin: 0; font-size: 15px; }
.contact a { text-underline-offset: 3px; }
/* The form alone on white, as a card */
.formwrap { padding: clamp(20px, 3vh, 32px) clamp(20px, 2.5vw, 32px); border-radius: var(--radius); }
.contact dt { font-size: 11px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; padding-top: 15px; }
.links { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; }
/* Very short laptop windows (about 650px high): less space above the section and inside the card, so the form fits */
@media (min-width: 961px) and (max-height: 700px) {
  .cpage { padding-top: 16px; }
  .formwrap { padding: 14px 20px; }
}
@media (max-width: 960px) { .grid { grid-template-columns: 1fr; } .formwrap { order: -1; } }
</style>
