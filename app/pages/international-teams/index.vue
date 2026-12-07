<script setup lang="ts">
import { guides, guidesHeading, handled, howFromAbroad, intlClose, intlFaqs, intlHero, intlSeo, whyCapeTown } from '~/data/international'

const crumbs = [{ label: 'Home', to: '/' }, { label: 'International Teams' }]
usePageSeo({ ...intlSeo, path: '/international-teams', breadcrumbs: crumbs, faqs: intlFaqs })

// Blocks still waiting for copy ([bracketed] briefs in app/data) and links to hidden pages stay out (PLAN.md)
const isHidden = useHiddenPages()
const handledItems = handled.items.filter((i) => filled(i.text))
const stepsReady = howFromAbroad.steps.every((s) => filled(s.text))
const guideCards = guides.filter((g) => !isHidden(g.to))
</script>

<template>
  <div>
    <PageHero :title="intlHero.title" :crumbs="crumbs" :image="intlHero.image" rating>
      <p>{{ intlHero.intro }}</p>
      <template #actions>
        <Btn :to="intlHero.action.to" :cta="intlHero.action.cta">{{ intlHero.action.label }}</Btn>
      </template>
    </PageHero>

    <section class="sec" data-rv aria-labelledby="handled-h">
      <div class="wrap stack-lg">
        <SectionHeading id="handled-h" :lines="handled.heading" />
        <IconGrid :items="handledItems" />
      </div>
    </section>

    <section v-if="stepsReady" class="sec" data-rv aria-labelledby="how-h">
      <div class="wrap stack-lg">
        <SectionHeading id="how-h" :lines="howFromAbroad.heading" />
        <div class="on-white panel"><StepsList :steps="howFromAbroad.steps" /></div>
        <p class="muted r-body">Full detail on <NuxtLink to="/pricing">Pricing</NuxtLink>.<template v-if="!isHidden('/international-teams/offshore-team-cost')"> Seat-by-seat maths on <NuxtLink to="/international-teams/offshore-team-cost">what a Cape Town team costs</NuxtLink>.</template></p>
      </div>
    </section>

    <section v-if="guideCards.length" class="sec on-white" data-rv aria-labelledby="guides-h">
      <div class="wrap faq-grid">
        <SectionHeading id="guides-h" :lines="guidesHeading" />
        <div class="guides">
          <NuxtLink v-for="(g, i) in guideCards" :key="g.to" :to="g.to" class="lift guide r-item" :style="{ '--i': i }" data-cta="intl_guide">
            <div v-if="g.image" class="zoom guide__img">
              <img :src="g.image.src" :srcset="g.image.srcset" sizes="(max-width: 600px) 92vw, 320px" :alt="g.image.alt" width="800" height="600" loading="lazy" decoding="async">
            </div>
            <div class="guide__body">
              <h3 class="mono guide__t">{{ g.title }}</h3>
              <p v-if="filled(g.text)" class="guide__p">{{ g.text }}</p>
              <span class="tlink">Read the guide <span class="arr" aria-hidden="true"><svg viewBox="0 0 16 12"><path d="M1 6h13M9 1l5 5-5 5" /></svg></span></span>
            </div>
          </NuxtLink>
        </div>
      </div>
    </section>

    <section v-if="filled(whyCapeTown.text)" class="sec" data-rv aria-labelledby="whycpt-h">
      <div class="wrap split">
        <SectionHeading id="whycpt-h" :lines="whyCapeTown.heading" />
        <div class="stack">
          <p class="lead muted r-body">{{ whyCapeTown.text }}</p>
          <div class="r-btns"><TextLink to="/location" light>Location</TextLink></div>
        </div>
      </div>
    </section>

    <section class="sec on-white" data-rv aria-labelledby="eq-h">
      <div class="wrap faq-grid">
        <div class="stack">
          <SectionHeading id="eq-h" :lines="['Employer', 'questions']" />
          <div class="r-btns"><TextLink to="/faq#international">All questions</TextLink></div>
        </div>
        <FaqList :items="intlFaqs" class="r-body" />
      </div>
    </section>

    <ClosingBand :lines="intlClose.lines" :actions="intlClose.actions" whole />
  </div>
</template>

<style scoped>
.stack { display: flex; flex-direction: column; gap: 22px; }
.stack-lg { display: flex; flex-direction: column; gap: 40px; }
.split { display: grid; grid-template-columns: 1fr 1.3fr; gap: 64px; align-items: start; }
/* A guide: its page's photo beside the name, on soft grey (Nicayla's INTL-09: the full-width black box looked clunky) */
.guides { display: grid; gap: 16px; align-content: start; }
.guide { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); background: var(--soft); color: var(--black); border-radius: var(--radius); text-decoration: none; }
.guide__img { height: 100%; min-height: 220px; max-height: 260px; border-radius: var(--radius); }
.guide__body { padding: 28px clamp(24px, 3vw, 40px); display: flex; flex-direction: column; justify-content: center; align-items: flex-start; gap: 14px; }
.guide__t { font-size: var(--fs-card); }
.guide__p { font-size: 15px; line-height: 1.55; color: var(--muted-dark); }
@media (hover: hover) { .guide:hover .tlink { background-size: 100% 2px; } .guide:hover .arr { transform: translateX(6px); } }
@media (max-width: 600px) { .guide { grid-template-columns: 1fr; } .guide__img { height: 200px; min-height: 0; } }
.faq-grid { display: grid; grid-template-columns: 1fr 1.6fr; gap: 64px; }
@media (max-width: 960px) { .split, .faq-grid { grid-template-columns: 1fr; } }
</style>
