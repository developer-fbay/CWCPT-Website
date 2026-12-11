<script setup lang="ts">
import { around, gettingHere, hours, inside, locationClose, locationHero, locationSeo, maps } from '~/data/location'
import { site } from '~/data/site'

const crumbs = [{ label: 'Home', to: '/' }, { label: 'Location' }]
usePageSeo({ ...locationSeo, titleWhole: true, path: '/location', breadcrumbs: crumbs })

// "Around Wembley Square": the review showing in the outlined block (the dots pick it)
const shown = ref(0)
</script>

<template>
  <div>
    <PageHero :title="locationHero.title" :crumbs="crumbs" :image="locationHero.image">
      <p><b class="addr">{{ locationHero.address }}</b></p>
      <p>{{ locationHero.text }}</p>
      <template #actions>
        <Btn :to="maps.link" cta="location_maps">Open in Google Maps</Btn>
        <Btn to="/contact-us" variant="ghost" cta="location_hero_check_availability">Check availability</Btn>
      </template>
    </PageHero>

    <section class="sec getting" data-rv aria-label="Getting here">
      <div class="wrap split">
        <MapEmbed :src="maps.embed" class="r-media" />
        <dl class="ways">
          <div v-for="(w, i) in gettingHere" :key="w.title" class="way r-item" :style="{ '--i': i }">
            <dt class="way__t">{{ w.title }}</dt>
            <dd class="way__d">{{ w.text }}</dd>
          </div>
        </dl>
      </div>
    </section>

    <!-- Design I, "B with the review block" (Jesse, trial 2026-12-11; Codi signs it off; replaces "Rings round the
         door"): the intro, the SA-Venues line and one review at a time in an outlined block on the left, the dots
         switching between them; the nearby places as a timetable on the right; the three photos in a row under it -->
    <section class="sec" data-rv aria-labelledby="around-h">
      <div class="wrap stack-lg">
        <div class="around">
          <div class="stack around__text">
            <SectionHeading id="around-h" :lines="around.heading" size="h3" />
            <p class="lead muted r-body">{{ around.intro }}</p>
            <p class="muted r-body venues">{{ around.venues.before }}<a :href="around.venues.link.to" target="_blank" rel="noopener">{{ around.venues.link.label }}</a>{{ around.venues.after }}</p>
          </div>
          <ul class="mins r-body">
            <li v-for="n in around.nearby" :key="n.place" class="min">
              <span class="mono min__t" :class="{ 'min__t--at': !n.minutes }" aria-hidden="true"><template v-if="n.minutes"><small>About</small> {{ n.minutes }} <small>min</small></template><template v-else>{{ n.where }}</template></span>
              <span class="min__p" aria-hidden="true">{{ n.place }}</span>
              <span class="sr-only">{{ n.text }}</span>
            </li>
          </ul>
          <div class="review r-body">
            <!-- One oversized opening quotation mark for both reviews, so it stays still while they swap -->
            <img class="nq" src="/icons/quote.svg" alt="" width="60" height="48">
            <!-- Both reviews sit in the same spot, so the block keeps the longer one's height and nothing below jumps -->
            <figure v-for="(q, i) in around.quotes" :key="q.name" class="review__q" :class="{ 'is-on': i === shown }">
              <blockquote>{{ q.quote }}</blockquote>
              <figcaption class="label">{{ q.name }}</figcaption>
            </figure>
            <div class="review__dots" role="group" aria-label="Reviews">
              <button v-for="(q, i) in around.quotes" :key="q.name" type="button" :aria-label="`Review by ${q.name}`" :aria-pressed="i === shown" @click="shown = i" />
            </div>
          </div>
        </div>
        <div class="photos r-media">
          <div v-for="p in around.photos" :key="p.src" class="zoom"><img :src="p.src" :srcset="p.srcset" sizes="(max-width: 600px) 92vw, 380px" :alt="p.alt" width="800" height="600" loading="lazy" decoding="async"></div>
        </div>
      </div>
    </section>

    <section class="sec on-white" data-rv aria-labelledby="inside-h">
      <div class="wrap stack-lg">
        <div class="sec-top">
          <SectionHeading id="inside-h" :lines="inside.heading" />
          <p class="lead r-body">{{ inside.intro }}</p>
        </div>
        <div class="gallery">
          <figure v-for="(z, i) in inside.zones" :key="z.caption" class="zone r-item" :style="{ '--i': i % 3 }">
            <div class="zoom zone__img"><img :src="z.img.src" :srcset="z.img.srcset" sizes="(max-width: 720px) 92vw, 380px" :alt="z.img.alt" width="800" height="600" loading="lazy" decoding="async"></div>
            <figcaption class="zone__cap"><NuxtLink v-if="z.to" :to="z.to">{{ z.caption }}</NuxtLink><template v-else>{{ z.caption }}</template></figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section class="sec" data-rv aria-label="Hours, access and contact">
      <div class="wrap split">
        <div class="stack">
          <SectionHeading :lines="hours.heading" />
          <p class="lead muted r-body">{{ hours.text }}</p>
        </div>
        <div class="stack">
          <SectionHeading :lines="['Contact']" />
          <dl class="contact r-body">
            <dt>Email</dt><dd><a :href="`mailto:${site.email}`">{{ site.email }}</a></dd>
            <dt>Phone</dt><dd><a :href="site.phoneHref">{{ site.phone }}</a></dd>
            <dt>Address</dt><dd>{{ site.address.line }}</dd>
          </dl>
        </div>
      </div>
    </section>

    <!-- The thin rule between two sections on black, as on Home (Jesse, 2026-12-11) -->
    <div class="wrap"><hr class="divider"></div>

    <ClosingBand :lines="locationClose.lines" :actions="locationClose.actions" />
  </div>
</template>

<style scoped>
.stack { display: flex; flex-direction: column; gap: 22px; }
.stack-lg { display: flex; flex-direction: column; gap: 40px; }
.addr { font-weight: 800; color: var(--white); }
.getting { padding-top: 0; }
.split { display: grid; grid-template-columns: 1fr 1fr; gap: 64px; align-items: start; }
.ways { margin: 0; border-top: 2px solid currentColor; }
.way { padding: 24px 0; border-bottom: 1px solid var(--line-mid); display: flex; flex-direction: column; gap: 8px; }
.way__t { font-size: 20px; font-weight: 800; font-stretch: 106%; }
.way__d { margin: 0; font-size: 16px; line-height: 1.6; color: var(--muted); }
/* Around Wembley Square: design I. The text and then the review block on the left, the timetable on the right.
   The left a touch wider than the design's, so "Around Wembley Square" stays on one line on wide screens */
.around { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); grid-template-areas: 'text mins' 'review mins'; grid-template-rows: auto 1fr; gap: 30px 64px; align-items: start; }
.around__text { grid-area: text; }
.venues { margin: 0; font-size: 15px; line-height: 1.6; }
/* The timetable: the minutes big, the place beside them, ruled like the getting-here blocks. One column of times
   for every row (subgrid), as wide as the widest time */
.mins { grid-area: mins; list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: max-content minmax(0, 1fr); column-gap: 28px; border-top: 2px solid currentColor; }
.min { grid-column: 1 / -1; display: grid; grid-template-columns: subgrid; align-items: baseline; padding: 18px 0; border-bottom: 1px solid var(--line-mid); }
.min__t { font-size: var(--fs-figure); line-height: 1; white-space: nowrap; }
.min__t small { font-size: 15px; font-weight: 800; letter-spacing: 0.04em; color: var(--muted); }
.min__t--at { font-size: 22px; }
.min__p { font-size: 18px; font-weight: 800; line-height: 1.35; }/* The review block: outlined, one review at a time, the name and the dots along the bottom */
.review { grid-area: review; display: grid; grid-template-columns: minmax(0, 1fr) auto; grid-template-rows: auto 1fr; padding: 26px 28px; border: 1.5px solid var(--white); border-radius: var(--radius); }
/* The oversized opening quotation mark (Jesse, 2026-12-11, trial): a white line drawing with the icons' neon glow,
   like the glowing icons elsewhere on the site */
.nq { grid-area: 1 / 1 / 2 / 3; justify-self: start; display: block; width: 60px; height: 48px; margin-bottom: 18px; filter: var(--glow-icon); }
.review__q {
  grid-area: 2 / 1 / 3 / 3; margin: 0; display: flex; flex-direction: column; justify-content: space-between; gap: 16px;
  opacity: 0; visibility: hidden; transition: opacity var(--dur-grow) var(--ease-out), visibility 0s linear var(--dur-grow);
}
.review__q.is-on { opacity: 1; visibility: visible; transition: opacity var(--dur-grow) var(--ease-out); }
.review__q blockquote { margin: 0; font-size: 19px; line-height: 1.5; font-weight: 500; }
.review__q figcaption { padding-right: 56px; }
/* Each dot is a 24px button (big enough to tap), the 8px dot drawn in its middle; the picked one lit */
.review__dots { grid-area: 2 / 2 / 3 / 3; align-self: end; display: flex; margin: 0 -8px -4px 0; }
.review__dots button { display: grid; place-items: center; width: 24px; height: 24px; padding: 0; border: 0; border-radius: var(--r-circle); background: none; cursor: pointer; }
.review__dots button::before { content: ''; width: 8px; height: 8px; border-radius: var(--r-circle); background: var(--muted-dark); transition: background var(--dur-glow) var(--ease-out), box-shadow var(--dur-glow) var(--ease-out); }
.review__dots button:hover::before { background: var(--grey); }
.review__dots button[aria-pressed='true']::before { background: var(--tube-core); box-shadow: var(--tube); }
.photos { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.photos .zoom { aspect-ratio: 4 / 3; border-radius: var(--radius); }
.gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr)); gap: 24px 16px; }
.zone { display: flex; flex-direction: column; gap: 12px; }
.zone__img { aspect-ratio: 3 / 2; border-radius: var(--radius); }
.zone__cap { font-size: 15px; font-weight: 700; line-height: 1.45; }
.zone__cap a { text-underline-offset: 3px; }
.contact { display: grid; grid-template-columns: 110px 1fr; margin: 0; border-top: 2px solid currentColor; }
.contact > * { padding: 14px 0; border-bottom: 1px solid var(--line-mid); margin: 0; font-size: 16px; min-width: 0; }
/* The email breaks rather than push the page sideways on the narrowest phones (320px) */
.contact dd { overflow-wrap: anywhere; }
.contact dt { font-size: 12px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; padding-top: 17px; }
/* Tablets and phones: one column; in Around Wembley Square the text, then the timetable, then the review block */
@media (max-width: 960px) {
  .split { grid-template-columns: minmax(0, 1fr); }
  .around { grid-template-columns: minmax(0, 1fr); grid-template-areas: 'text' 'mins' 'review'; grid-template-rows: none; gap: 40px; }
}
/* Phones: each time over its place; the review block a little tighter; the entrance photo wide, the other two side
   by side, square */
@media (max-width: 600px) {
  .mins { grid-template-columns: minmax(0, 1fr); }
  .min { row-gap: 8px; padding: 16px 0; }
  .min__t--at { font-size: 19px; }
  .min__p { font-size: 17px; }
  .review { padding: 22px 20px; }
  .nq { width: 50px; height: 40px; margin-bottom: 14px; }
  .review__q blockquote { font-size: 17px; }
  .photos { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .photos .zoom:first-child { grid-column: span 2; }
  .photos .zoom:not(:first-child) { aspect-ratio: 1 / 1; }
}
</style>
