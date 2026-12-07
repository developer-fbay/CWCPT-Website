<script setup lang="ts">
import { aboutFacts, aboutHero, aboutSeo, factsChecked, group, mentions, people, whyItExists } from '~/data/about'
import { reviews } from '~/data/reviews'

const crumbs = [{ label: 'Home', to: '/' }, { label: 'About' }]
usePageSeo({ ...aboutSeo, path: '/about', breadcrumbs: crumbs })

// Blocks still waiting for copy ([bracketed] briefs in app/data) stay out until written (PLAN.md)
const why = whyItExists.paragraphs.filter((p) => filled(p))
const team = people.filter((p) => filled(p.name))
</script>

<template>
  <div>
    <PageHero :title="aboutHero.title" :crumbs="crumbs" :image="aboutHero.image" rating>
      <p v-if="filled(aboutHero.intro)">{{ aboutHero.intro }}</p>
      <template #actions>
        <Btn to="/contact-us" cta="about_hero_check_availability">Check availability</Btn>
      </template>
    </PageHero>

    <!-- The facts: short, stable, dated; every other page quotes these numbers. Black tiles on white, two rows of four,
         with the glowing icons (ABOUT-08) -->
    <section class="sec on-white" data-rv aria-labelledby="facts-h">
      <div class="wrap stack-lg">
        <div class="sec-top">
          <SectionHeading id="facts-h" :lines="['The', 'facts']" />
          <p v-if="filled(factsChecked)" class="cap r-body">{{ factsChecked }}</p>
        </div>
        <dl class="tiles">
          <div v-for="(f, i) in aboutFacts" :key="f.label" class="tile usp r-item" :style="{ '--i': i % 4 }">
            <dt class="tile__l"><img class="ic" :src="`/icons/${f.icon}.svg`" alt="" width="30" height="30">{{ f.label }}</dt>
            <dd class="tile__v"><span class="mono tile__big">{{ f.big }}</span> <span v-if="f.rest" class="tile__rest">{{ f.rest }}</span></dd>
          </div>
        </dl>
      </div>
    </section>

    <section v-if="why.length" class="sec" data-rv aria-labelledby="why-h">
      <div class="wrap split">
        <SectionHeading id="why-h" :lines="whyItExists.heading" />
        <div class="prose muted r-body"><p v-for="p in why" :key="p">{{ p }}</p></div>
      </div>
    </section>

    <section v-if="team.length" class="sec" data-rv aria-labelledby="people-h">
      <div class="wrap stack-lg">
        <SectionHeading id="people-h" :lines="['The', 'people']" />
        <ul class="people">
          <li v-for="(p, i) in team" :key="p.role" class="person r-item" :style="{ '--i': i }">
            <img v-if="p.photo" class="person__img" :src="p.photo.src" :alt="p.photo.alt" width="400" height="400" loading="lazy" decoding="async">
            <p class="person__n">{{ p.name }}</p>
            <p class="muted">{{ p.role }}</p>
          </li>
        </ul>
      </div>
    </section>

    <section id="reviews" class="sec reviews" data-rv aria-labelledby="rev-h">
      <div class="wrap">
        <div class="sec-top">
          <SectionHeading id="rev-h" label="Reviews" :lines="['Members', 'say']" />
          <div class="r-body sec-top__end rev-meta"><Rating /></div>
        </div>
      </div>
      <ReviewsMarquee :reviews="reviews" class="rev-marq" />
    </section>

    <section v-if="filled(group.text)" class="sec" data-rv aria-labelledby="group-h">
      <div class="wrap split">
        <div class="stack">
          <SectionHeading id="group-h" :lines="group.heading" />
          <p class="lead muted r-body">{{ group.text }}</p>
        </div>
      </div>
    </section>

    <section v-if="filled(mentions)" class="sec" data-rv aria-labelledby="mentions-h">
      <div class="wrap split">
        <SectionHeading id="mentions-h" :lines="['Mentions']" />
        <p class="lead muted r-body">{{ mentions }}</p>
      </div>
    </section>

    <ClosingBand :lines="['See it for', 'yourself']" />
  </div>
</template>

<style scoped>
.stack { display: flex; flex-direction: column; gap: 22px; }
.stack-lg { display: flex; flex-direction: column; gap: 40px; }
.split { display: grid; grid-template-columns: 1fr 1.3fr; gap: 64px; align-items: start; }
.tiles { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); grid-auto-rows: 1fr; gap: 16px; margin: 0; }
.tile { display: flex; flex-direction: column; justify-content: space-between; gap: 32px; min-height: 232px; padding: 24px; border-radius: var(--radius); background: var(--black); color: var(--white); }
.tile__l { display: flex; flex-direction: column; gap: 16px; font-size: 12px; font-weight: 800; letter-spacing: 0.14em; line-height: 1.4; text-transform: uppercase; color: var(--muted); }
.tile__v { margin: 0; display: flex; flex-direction: column; gap: 8px; }
.tile__big { font-size: var(--fs-card); line-height: 0.98; overflow-wrap: normal; text-wrap: balance; }
.tile__rest { font-size: 15px; line-height: 1.45; color: var(--muted); }
.people { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr)); gap: 24px; }
.person { display: flex; flex-direction: column; gap: 8px; }
.person__img { display: block; width: 100%; height: auto; aspect-ratio: 1 / 1; object-fit: cover; border-radius: var(--radius); background: #111111; }
.person__n { font-weight: 800; font-size: 18px; }
.reviews { overflow: hidden; }
.rev-marq { margin-top: 44px; }
@media (max-width: 1000px) {
  .tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .tile { min-height: 200px; gap: 24px; padding: clamp(16px, 4vw, 24px); }
}
@media (max-width: 340px) { .tiles { grid-template-columns: 1fr; } .tile { min-height: 0; } }
@media (max-width: 960px) { .split { grid-template-columns: 1fr; } }
</style>
