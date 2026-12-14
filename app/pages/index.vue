<script setup lang="ts">
import { tourHref } from '~/data/tour'
import { features, homeFacts, homeFaqs, homeRooms, homeSeo, homeSteps, intlCallout, locationTeaser, officesLead, roomsLayout, whoLayout, whoWorks, whyLayout, whyLead, whyShowHeading } from '~/data/home'
import { offices } from '~/data/offices'
import { rooms } from '~/data/meetingRooms'
import { included, plans, plansHomeLead } from '~/data/plans'
import { reviewPhotos, reviews } from '~/data/reviews'
import { site } from '~/data/site'
import { photo, type BlogCard } from '~/data/types'
import { maps } from '~/data/location'

// Structure and look: the HomeBW board as of 2026-12-01 (section list in _context/03-pages.md), in the section order
// and backgrounds of Codi's homepage task (Notion, 1 Dec): hero, reasons, who works here, the international band
// (white), plans, offices (white), three steps, meeting rooms (white), reviews, then the map before the FAQs (white;
// Jesse swapped those two back, 2026-12-02), closing band.
// Facts: approved copy.
const { siteUrl } = useRuntimeConfig().public
usePageSeo({
  title: homeSeo.title,
  description: homeSeo.description,
  path: '/',
  faqs: homeFaqs,
  schema: [
    { '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: siteUrl },
    { '@context': 'https://schema.org', '@type': 'Organization', name: site.name, url: siteUrl, logo: siteUrl + site.logo.dark.src, email: site.email },
  ],
})

const { data: posts } = await useFetch('/api/blog', { key: 'blog-latest', transform: (p: BlogCard[]) => p.slice(0, 3) })
const isHidden = useHiddenPages()

const officePhotos = [
  // The tall photo (Jesse, 2026-12-14): desks by the windows, in place of the Aweh corridor, which was mostly carpet
  photo('photos', 'office-for-sale-6532', 'Desks by the windows in a private office at Co Work Cape Town'),
  photo('photos', 'office-for-sale-6536', 'A private office at Co Work Cape Town'),
  photo('photos', 'office-for-sale-6542', 'A private office with desks at Co Work Cape Town'),
]
</script>

<template>
  <div>
    <HomeHero />

    <!-- More than just desks, WhyBlack A or B: the heading, then the reasons (B = a still ruled grid, four across;
         A = one strip drifting past). No fact strip above it since 2026-12-01. -->
    <section v-if="whyLayout !== 'C'" class="why-a" :class="{ 'why-a--bare': !whyShowHeading }" data-rv aria-labelledby="why-h">
      <div v-if="whyShowHeading" class="wrap">
        <SectionHeading id="why-h" label="Why members stay" :lines="['More than just desks']">
          <p v-if="filled(whyLead)" class="lead muted r-body why-a__lead">{{ whyLead }}</p>
        </SectionHeading>
      </div>
      <!-- Heading hidden on screen (whyShowHeading): kept for screen readers and search engines -->
      <h2 v-else id="why-h" class="sr-only">More than just desks</h2>
      <ReasonsBand v-if="whyLayout === 'A'" :items="features" class="why-a__band r-body" />
      <div v-else class="wrap why-a__grid"><FeatureList :items="features" grid /></div>
    </section>

    <!-- WhyBlack C: big facts left, the eight reasons as a ruled list right -->
    <section v-else class="sec why" data-rv aria-labelledby="why-h">
      <div class="wrap why__grid">
        <div class="why__lead">
          <SectionHeading id="why-h" label="Why members stay" :lines="['More than', 'just desks']">
            <p v-if="filled(whyLead)" class="lead muted r-body">{{ whyLead }}</p>
          </SectionHeading>
          <Facts :items="homeFacts" variant="big" />
        </div>
        <FeatureList :items="features" />
      </div>
    </section>

    <!-- Who works here, WhoWorksOptions F: one slim outlined strip split in two, each half a link. The heading is
         for screen readers only. -->
    <section v-if="whoLayout === 'F'" class="who-f" data-rv aria-labelledby="who-h">
      <div class="wrap">
        <h2 id="who-h" class="sr-only">{{ whoWorks.heading.join(' ') }}</h2>
        <div class="who-f__strip r-item">
          <NuxtLink
            v-for="(r, i) in whoWorks.rows"
            :key="r.to"
            :to="r.to"
            class="who-f__half"
            :data-cta="`home_who_${i + 1}`"
          >
            <div class="who-f__th zoom">
              <img :src="r.img.src" :srcset="r.img.srcset" sizes="96px" :alt="r.img.alt" width="800" height="600" loading="lazy" decoding="async">
            </div>
            <div class="who-f__words">
              <span class="label who__label">{{ r.label }}</span>
              <h3 class="mono who-f__ttl">{{ r.title }}<span class="dot">.</span></h3>
            </div>
            <span class="who__go" aria-hidden="true"><svg viewBox="0 0 16 12"><path d="M1 6h13M9 1.5 13.5 6 9 10.5" /></svg></span>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Who works here, WhoWorksOptions C: two big ruled rows, each a link -->
    <section v-else class="who" data-rv aria-labelledby="who-h">
      <div class="wrap who__in">
        <SectionHeading id="who-h" :label="whoWorks.label" :lines="whoWorks.heading" />
        <div class="who__rows">
          <NuxtLink
            v-for="(r, i) in whoWorks.rows"
            :key="r.to"
            :to="r.to"
            class="who__row r-item"
            :style="{ '--i': i }"
            :data-cta="`home_who_${i + 1}`"
          >
            <div class="who__th zoom">
              <img :src="r.img.src" :srcset="r.img.srcset" sizes="200px" :alt="r.img.alt" width="800" height="600" loading="lazy" decoding="async">
            </div>
            <div>
              <span class="label who__label">{{ r.label }}</span>
              <h3 class="mono who__ttl">{{ r.title }}<span class="dot">.</span></h3>
              <p v-if="filled(r.text)" class="who__txt">{{ r.text }}</p>
            </div>
            <span class="who__go" aria-hidden="true"><svg viewBox="0 0 16 12"><path d="M1 6h13M9 1.5 13.5 6 9 10.5" /></svg></span>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- For companies hiring from abroad: a full-width white band, square corners, the strip light straight under it -->
    <section class="intl on-white" data-rv aria-labelledby="intl-h">
      <div class="wrap intl__grid">
        <div class="intl__text">
          <h2 id="intl-h" class="mono h3 r-body">{{ intlCallout.heading }}</h2>
          <p class="intl__p r-body">{{ intlCallout.text }}</p>
        </div>
        <div class="intl__acts r-btns">
          <Btn :to="intlCallout.action.to" variant="black" :cta="intlCallout.action.cta">{{ intlCallout.action.label }}</Btn>
          <TextLink :to="intlCallout.link.to" cta="intl_hub">{{ intlCallout.link.label }}</TextLink>
        </div>
      </div>
    </section>

    <!-- Plans (no strip light above them since 2026-12-01) -->
    <section class="plans-sec" data-rv aria-labelledby="plans-h">
      <div class="wrap">
        <!-- The cards fill the container width again (Jesse, 2026-12-02; narrowed to 1080px on 2026-12-01); the
             heading row keeps "Full pricing" on the cards' right edge -->
        <div class="stack">
          <div class="sec-top">
            <SectionHeading id="plans-h" label="Pricing" :lines="['Pick your', 'plan']" />
            <div class="r-body plans-more">
              <TextLink to="/pricing" light cta="home_pricing">Full pricing and what's included</TextLink>
            </div>
          </div>
          <PlanCards :plans="plans" :ask="included.ask" compact />
          <p class="muted r-body plans-note">{{ plansHomeLead }}</p>
        </div>
      </div>
    </section>

    <!-- The offices, on white, under the mountain bracket (trial). No count and no let status (SW-14, SW-15) -->
    <section class="sec on-white" data-rv aria-labelledby="offices-h">
      <div class="wrap offices__grid">
        <div class="stack">
          <div class="sh">
            <p class="label r-label">Private offices</p>
            <h2 id="offices-h" class="mono h2 bracket">
              <span class="bracket__sl" aria-hidden="true"><StripLight shape="bracket" white /></span>
              <span class="mask"><span style="--l: 0">The</span></span>
              <span class="mask"><span style="--l: 1">offices<span class="dot">.</span></span></span>
            </h2>
          </div>
          <p class="lead r-body">{{ officesLead }}</p>
          <div class="chips">
            <NuxtLink
              v-for="(o, i) in offices"
              :key="o.anchor"
              :to="`/offices#${o.anchor}`"
              class="chip r-item"
              :style="{ '--i': i }"
            >{{ o.name }} <small>{{ o.chip }}</small></NuxtLink>
          </div>
          <!-- Shows once the cost guide is written (hiddenPages) -->
          <div v-if="!isHidden('/office-cost-cape-town')" class="r-body">
            <TextLink to="/office-cost-cape-town" cta="home_offices_cost">What an office in Cape Town really costs</TextLink>
          </div>
          <div class="row r-btns">
            <Btn to="/contact-us?for=office" variant="black" cta="offices_check_availability">Check availability</Btn>
            <TextLink to="/offices" cta="home_offices">See the offices</TextLink>
          </div>
        </div>
        <div class="offices__photos r-media">
          <div v-for="(p, i) in officePhotos" :key="p.src" class="zoom" :class="{ tall: i === 0 }">
            <img :src="p.src" :srcset="p.srcset" sizes="(max-width: 960px) 50vw, 360px" :alt="p.alt" width="800" height="600" loading="lazy" decoding="async">
          </div>
        </div>
      </div>
    </section>

    <!-- How moving in works: three steps, the approved Offices copy word for word -->
    <section class="moving" data-rv aria-labelledby="moving-h">
      <div class="wrap stack-lg">
        <div class="sec-top moving__top">
          <SectionHeading id="moving-h" :label="homeSteps.label" :lines="homeSteps.heading" />
          <div class="row r-btns moving__btns">
            <Btn :to="tourHref" cta="moving_book_tour">Book a tour</Btn>
            <Btn to="/contact-us?for=office" variant="ghost" cta="moving_check_availability">Check availability</Btn>
          </div>
        </div>
        <StepsList :steps="homeSteps.steps" cards />
      </div>
    </section>

    <!-- Meeting rooms, MeetingRoomsOptions E: like the offices section, and on white like it (Codi, 1 Dec). Words, the
         room names (links to each room) and buttons on the left, the photo on the right; the approved line (HOME-26)
         in the box under the names. -->
    <section v-if="roomsLayout === 'E'" class="sec rooms-e on-white" data-rv aria-labelledby="rooms-h">
      <div class="wrap rooms-e__grid">
        <div class="stack">
          <SectionHeading id="rooms-h" :label="homeRooms.label" :lines="homeRooms.heading" />
          <nav class="chips r-body" aria-label="The meeting rooms">
            <NuxtLink
              v-for="(r, i) in rooms"
              :key="r.anchor"
              :to="`/meeting-rooms#${r.anchor}`"
              class="chip r-item"
              :style="{ '--i': i }"
            >{{ r.name }}</NuxtLink>
          </nav>
          <p class="rooms-e__tip r-body">{{ homeRooms.note }}</p>
          <div class="row r-btns rooms__btns">
            <Btn :to="homeRooms.action.to" variant="black" :cta="homeRooms.action.cta">{{ homeRooms.action.label }}</Btn>
            <TextLink :to="homeRooms.link.to" cta="home_rooms">{{ homeRooms.link.label }}</TextLink>
          </div>
        </div>
        <div class="rooms-e__ph zoom r-media">
          <img :src="homeRooms.img.src" :srcset="homeRooms.img.srcset" sizes="(max-width: 960px) 100vw, 600px" :alt="homeRooms.img.alt" width="800" height="600" loading="lazy" decoding="async">
        </div>
      </div>
    </section>

    <!-- The six meeting rooms, MeetingRoomsOptions D: what is in every room, the room names as pills over the photo -->
    <section v-else class="sec rooms" data-rv aria-labelledby="rooms-h">
      <div class="wrap rooms__grid">
        <div class="rooms__text">
          <SectionHeading id="rooms-h" :label="homeRooms.label" :lines="homeRooms.heading" />
          <div class="r-body">
            <p class="label rooms__kit-h">{{ homeRooms.kitLabel }}</p>
            <ul class="rooms__kit">
              <li v-for="k in homeRooms.kit" :key="k.label" class="usp">
                <img class="ic" :src="`/icons/${k.icon}.svg`" alt="" width="30" height="30">
                <span>{{ k.label }}</span>
              </li>
            </ul>
          </div>
          <div class="row r-btns rooms__btns">
            <Btn :to="homeRooms.action.to" :cta="homeRooms.action.cta">{{ homeRooms.action.label }}</Btn>
            <TextLink :to="homeRooms.link.to" light cta="home_rooms">{{ homeRooms.link.label }}</TextLink>
          </div>
        </div>
        <div class="rooms__ph zoom r-media">
          <img :src="homeRooms.img.src" :srcset="homeRooms.img.srcset" sizes="(max-width: 960px) 100vw, 640px" :alt="homeRooms.img.alt" width="800" height="600" loading="lazy" decoding="async">
          <span class="rooms__fade" aria-hidden="true" />
          <div class="rooms__names">
            <NuxtLink v-for="r in rooms" :key="r.anchor" :to="`/meeting-rooms#${r.anchor}`" class="chip">{{ r.name }}</NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- Reviews drifting past -->
    <section class="sec reviews" data-rv aria-labelledby="reviews-h">
      <div class="wrap">
        <div class="sec-top">
          <SectionHeading id="reviews-h" label="Reviews" :lines="['Members', 'say']" />
          <div class="row r-body reviews__meta">
            <Rating />
            <TextLink to="/about#reviews" light cta="home_reviews">Read all reviews</TextLink>
          </div>
        </div>
      </div>
      <ReviewsMarquee :reviews="reviews" :photos="reviewPhotos" class="reviews__marq" />
    </section>

    <!-- The three newest blog posts (wireframe HomeB); hidden until there are posts -->
    <section v-if="posts?.length" class="sec" data-rv aria-labelledby="blog-h">
      <div class="wrap stack">
        <div class="sec-top">
          <SectionHeading id="blog-h" label="Blog" :lines="['From the', 'blog']" />
          <div class="r-body sec-top__end"><TextLink to="/blog" light cta="home_blog">All posts</TextLink></div>
        </div>
        <div class="post-grid">
          <PostCard v-for="(p, i) in posts" :key="p.slug" :post="p" class="r-item" :style="{ '--i': i }" />
        </div>
      </div>
    </section>

    <!-- Trial: the reasons grid's thin rule as a divider, since Reviews and Location are both on black -->
    <div class="wrap"><hr class="divider"></div>

    <!-- Location: the Google map, shown straight away; before the questions (Jesse, 2026-12-02, swapping back
         Codi's map-after-FAQs) -->
    <section class="loc" data-rv aria-labelledby="loc-h">
      <div class="wrap loc__grid">
        <div class="stack">
          <SectionHeading id="loc-h" label="Location" :lines="['Find us at', 'Wembley Square']" />
          <p class="lead r-body"><b>{{ locationTeaser.address }}</b></p>
          <p v-if="filled(locationTeaser.text)" class="lead muted r-body">{{ locationTeaser.text }}</p>
          <div class="row r-btns">
            <Btn :to="tourHref" cta="home_location_tour">Book a tour</Btn>
            <TextLink to="/location" light cta="home_directions">Directions and parking</TextLink>
          </div>
        </div>
        <MapEmbed :src="maps.embed" class="r-media loc__map" />
      </div>
    </section>

    <!-- Questions, on white -->
    <section class="sec on-white" data-rv aria-labelledby="faq-h">
      <div class="wrap faq__grid">
        <div class="stack">
          <SectionHeading id="faq-h" label="Questions" :lines="['Good to', 'know']" />
          <div class="r-btns"><TextLink to="/faq" cta="faq_all">All questions</TextLink></div>
        </div>
        <FaqList :items="homeFaqs" class="r-body" />
      </div>
    </section>

    <ClosingBand />
  </div>
</template>

<style scoped>
.stack { display: flex; flex-direction: column; gap: 26px; }
.stack-lg { display: flex; flex-direction: column; gap: 40px; }

.why-a { padding-bottom: var(--sec-y); }
.why-a__lead { max-width: 720px; }
.why-a__band, .why-a__grid { margin-top: 40px; }
/* Without the heading, the grid's top rule follows the hero directly */
.why-a--bare .why-a__band, .why-a--bare .why-a__grid { margin-top: 0; }

.why { padding-top: clamp(40px, 6vw, 72px); }
.why__grid { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(40px, 6vw, 80px); align-items: start; }
.why__lead { display: flex; flex-direction: column; gap: 48px; }

/* Who works here: big ruled rows; the round arrow steps right and lights on hover, the photo zooms */
.who { padding-bottom: var(--sec-y); }
.who__in { display: flex; flex-direction: column; gap: 36px; }
.who__rows { border-top: 1px solid var(--line-mid); }
.who__row {
  display: grid; grid-template-columns: 200px 1fr auto; gap: 40px; align-items: center; padding: 30px 0;
  border-bottom: 1px solid var(--line-mid); color: var(--white); text-decoration: none;
}
.who__th { width: 200px; height: 130px; border-radius: var(--radius); }
.who__label { color: var(--muted); }
.who__ttl { margin-top: 8px; font-size: var(--fs-h2); line-height: 0.95; }
.who__txt { margin-top: 10px; max-width: 620px; font-size: 15px; line-height: 1.55; color: var(--muted); }
.who__go {
  display: inline-flex; align-items: center; justify-content: center; width: 64px; height: 64px;
  border: 2px solid var(--white); border-radius: var(--r-circle);
  transition: translate var(--dur-grow) var(--ease-snap), box-shadow var(--dur-glow) var(--ease-out) var(--delay-glow);
}
.who__go svg { width: 22px; height: 16px; fill: none; stroke: var(--white); stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
.who__row:hover .who__go, .who__row:focus-visible .who__go { translate: 3px 0; box-shadow: var(--tube); }
.who__row:hover .who__th img { transform: scale(1.07); }

/* Who works here, F: one slim strip with a white outline, split in two by a white rule */
.who-f { padding-bottom: var(--sec-y); }
.who-f__strip {
  display: grid; grid-template-columns: 1fr 1fr;
  border: 1.5px solid var(--white); border-radius: var(--radius); overflow: hidden;
}
.who-f__half { display: flex; align-items: center; gap: 22px; padding: 22px 28px; color: var(--white); text-decoration: none; }
.who-f__half + .who-f__half { border-left: 1.5px solid var(--white); }
.who-f__th { flex: none; width: 96px; height: 72px; border-radius: var(--radius); }
.who-f__words { flex: 1; min-width: 0; }
.who-f__words .label { display: block; line-height: 1.4; }
.who-f__ttl { margin-top: 6px; font-size: var(--fs-card); line-height: 1; }
.who-f__half:hover .who__go, .who-f__half:focus-visible .who__go { translate: 3px 0; box-shadow: var(--tube); }
.who-f__half:hover .who-f__th img { transform: scale(1.07); }

/* The international band: white, full width, square corners */
.intl { padding: 64px 0; }
.intl__grid { display: grid; grid-template-columns: 1.5fr 1fr; gap: 40px; align-items: center; }
.intl__text { display: flex; flex-direction: column; align-items: flex-start; gap: 14px; }
.intl__p { max-width: 640px; color: var(--ink-2); line-height: 1.6; }
.intl__acts { display: flex; flex-direction: column; align-items: flex-end; gap: 14px; }

/* No strip light over the plans since 2026-12-01 (Jesse): plain section spacing under the white band */
.plans-sec { padding: var(--sec-y) 0; }
/* "Full pricing" ends on the cards' right edge; the billing note sits centred under the cards */
.plans-more { justify-self: end; }
.plans-note { font-size: 14px; text-align: center; }

.offices__grid { display: grid; grid-template-columns: 1fr 1.05fr; gap: 64px; align-items: start; }
.chips { display: flex; flex-wrap: wrap; gap: 10px; }
.offices__photos { display: grid; grid-template-columns: 1.3fr 1fr; grid-template-rows: repeat(2, clamp(150px, 26vh, 210px)); gap: 14px; }
.offices__photos .zoom { border-radius: var(--radius); }
.offices__photos .tall { grid-row: span 2; }
/* The mountain bracket over "The nine offices." (trial) */
.bracket { position: relative; display: inline-block; margin: 0 0 18px; isolation: isolate; white-space: nowrap; }
/* Sized in em so it follows the heading: drawn round a 76px heading at -130, -116, 610 x 277px, then moved up and
   left (2026-11-19) so the line clears the "Private offices" label and the heading's first letters */
.bracket__sl { position: absolute; left: -1.9em; top: -1.78em; width: 8.03em; height: 3.64em; z-index: -1; pointer-events: none; }

.moving { padding-block: var(--sec-y); }
/* The heading takes the width it needs to stay on one line and the buttons sit after it; when both don't fit the
   buttons drop under it, and on phones the heading wraps like normal text (Jesse, 2026-12-09) */
.moving__top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; }
.moving__btns { justify-content: flex-end; }

/* Meeting rooms: the kit as a ruled list with glowing icons; the photo darkens at its foot for the room names */
.rooms__grid { display: grid; grid-template-columns: 1fr 1.2fr; gap: 64px; align-items: stretch; }
.rooms__text { display: flex; flex-direction: column; gap: 30px; }
.rooms__kit-h { margin-bottom: 14px; color: var(--muted); }
.rooms__kit { display: flex; flex-direction: column; border-top: 1px solid var(--line-mid); }
.rooms__kit li { display: flex; align-items: center; gap: 20px; padding: 16px 0; border-bottom: 1px solid var(--line-mid); font-weight: 800; font-size: 17px; }
.rooms__ph { position: relative; min-height: clamp(360px, 58vh, 520px); border-radius: var(--radius); }
.rooms__ph img { position: absolute; inset: 0; }
.rooms__fade { position: absolute; inset: 0; background: linear-gradient(180deg, transparent 45%, color-mix(in srgb, var(--black) 90%, transparent)); pointer-events: none; }
.rooms__names { position: absolute; left: 28px; right: 28px; bottom: 26px; display: flex; flex-wrap: wrap; gap: 10px; }

/* Meeting rooms, E: the offices section's shape, on white like it; the approved line sits in a thin outlined box */
.rooms-e__grid { display: grid; grid-template-columns: 1fr 1.05fr; gap: 64px; align-items: center; }
.rooms-e__tip { padding: 18px 22px; border: 1px solid var(--line-light); border-radius: var(--radius); font-size: 15px; }
.rooms-e__ph { height: clamp(300px, 52vh, 460px); border-radius: var(--radius); }

.loc { padding-block: var(--sec-y); }
/* Map on the left, words on the right (Jesse, 2026-12-01). The words stay first in the page, so phones and
   screen readers get the heading before the map. */
.loc__grid { display: grid; grid-template-columns: 1.25fr 1fr; gap: 72px; align-items: center; }
.loc__map { order: -1; aspect-ratio: 16 / 10; }

.reviews { overflow: hidden; }
.reviews__meta { justify-content: flex-end; gap: 18px; }
.reviews__marq { margin-top: 44px; }

.post-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 16px; }

.faq__grid { display: grid; grid-template-columns: 1fr 1.6fr; gap: 64px; }

@media (max-width: 960px) {
  .why__grid, .offices__grid, .loc__grid, .faq__grid, .intl__grid, .rooms__grid, .rooms-e__grid { grid-template-columns: 1fr; }
  .bracket { white-space: normal; margin: 0; }
  .bracket__sl { display: none; }
  .reviews__meta, .moving__btns { justify-content: flex-start; }
  .plans-more { justify-self: start; }
  .offices__photos { grid-template-rows: 180px 180px; }
  .intl__acts { align-items: flex-start; }
  .loc__map { order: 0; }
  .who__row { grid-template-columns: 120px 1fr; gap: 20px; }
  .who__th { width: 120px; height: 90px; }
  .who__row .who__go { display: none; }
}
@media (max-width: 960px) {
  /* F: the two halves stack, the rule between them turns horizontal */
  .who-f__strip { grid-template-columns: 1fr; }
  .who-f__half + .who-f__half { border-left: 0; border-top: 1.5px solid var(--white); }
}
@media (max-width: 560px) {
  .who__row { grid-template-columns: 1fr; }
  .who__th { width: 100%; height: 160px; }
  .who-f__half { gap: 16px; padding: 18px 20px; }
  .who-f__th { width: 72px; height: 56px; }
  .who-f__half .who__go { width: 44px; height: 44px; }
}
</style>
