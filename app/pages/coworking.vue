<script setup lang="ts">
import { area, compare, coworkingClose, coworkingHero, coworkingSeo, deskFaqs, deskIncludes, deskReview, desks, deskSteps, whoSits } from '~/data/coworking'
import { site } from '~/data/site'

const crumbs = [{ label: 'Home', to: '/' }, { label: 'Coworking' }]

// Anything still a [brief] in app/data stays out until it is written (PLAN.md)
const faqs = deskFaqs.filter((f) => filled(f.a))
const includes = deskIncludes.items.filter((i) => filled(i.text))
const rows = compare.rows.filter((r) => r.cells.every((c) => filled(c.text)))

// Each desk as a product with its monthly price, excluding VAT (wireframe)
const { siteUrl } = useRuntimeConfig().public
const products = desks.plans.map((p) => ({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: `${p.name} at ${site.name}`,
  description: `A ${p.name.toLowerCase()} in a shared workspace at Wembley Square, Gardens, Cape Town.`,
  image: siteUrl + coworkingHero.image.src.replace('-800', '-1600'),
  brand: { '@type': 'Brand', name: site.name },
  offers: {
    '@type': 'Offer',
    url: `${siteUrl}/coworking#${p.id}`,
    price: p.price.replace('£', ''),
    priceCurrency: 'GBP',
    priceSpecification: { '@type': 'UnitPriceSpecification', price: p.price.replace('£', ''), priceCurrency: 'GBP', unitCode: 'MON', valueAddedTaxIncluded: false },
  },
}))

usePageSeo({ ...coworkingSeo, path: '/coworking', breadcrumbs: crumbs, faqs, schema: products })
</script>

<template>
  <div>
    <PageHero :title="coworkingHero.title" :crumbs="crumbs" :image="coworkingHero.image" framed :corner="false" rating>
      <p v-for="p in coworkingHero.paragraphs" :key="p">{{ p }}</p>
      <template #actions>
        <Btn :to="coworkingHero.action.to" :cta="coworkingHero.action.cta">{{ coworkingHero.action.label }}</Btn>
      </template>
    </PageHero>

    <!-- The two desks, with their prices -->
    <section class="sec sec-on desks" data-rv aria-labelledby="desks-h">
      <div class="wrap stack-lg">
        <div class="sec-top">
          <SectionHeading id="desks-h" :lines="desks.heading" />
          <div class="r-body sec-top__end"><TextLink :to="desks.link.to" light :cta="desks.link.cta">{{ desks.link.label }}</TextLink></div>
        </div>
        <PlanCards :plans="desks.plans" :ask="desks.ask" compact />
      </div>
    </section>

    <section class="sec sec-on" data-rv aria-labelledby="who-h">
      <div class="wrap stack-lg">
        <SectionHeading id="who-h" :lines="whoSits.heading" />
        <ul class="who">
          <li v-for="(w, i) in whoSits.items" :key="w.title" class="who__card r-item" :style="{ '--i': i }">
            <div class="zoom who__img">
              <img :src="w.image.src" :srcset="w.image.srcset" sizes="(max-width: 720px) 92vw, 400px" :alt="w.image.alt" width="800" height="600" loading="lazy" decoding="async">
            </div>
            <h3 class="mono who__t">{{ w.title }}<span class="dot">.</span></h3>
            <p class="muted who__p">{{ w.text }}</p>
            <TextLink :to="w.link.to" light :cta="w.link.cta">{{ w.link.label }}</TextLink>
          </li>
        </ul>
      </div>
    </section>

    <!-- The coworking area, under the sagging strip light -->
    <section class="area" data-rv aria-labelledby="area-h">
      <div class="area__sl"><StripLight shape="sag" /></div>
      <div class="wrap area__grid">
        <div class="stack">
          <SectionHeading id="area-h" :lines="area.heading" />
          <p v-for="p in area.paragraphs" :key="p" class="lead muted r-body">{{ p }}</p>
          <div class="r-btns"><TextLink :to="area.link.to" light :cta="area.link.cta">{{ area.link.label }}</TextLink></div>
        </div>
        <div class="area__photos r-media">
          <div v-for="(p, i) in area.photos" :key="p.src" class="zoom area__ph">
            <img :src="p.src" :srcset="p.srcset" :sizes="i ? '(max-width: 960px) 46vw, 270px' : '(max-width: 960px) 92vw, 550px'" :alt="p.alt" width="800" height="600" loading="lazy" decoding="async">
          </div>
        </div>
      </div>
    </section>

    <section class="sec sec-on" data-rv aria-labelledby="inc-h">
      <div class="wrap stack-lg">
        <SectionHeading id="inc-h" :lines="deskIncludes.heading" />
        <IconGrid :items="includes" />
        <p class="muted r-body note">{{ deskIncludes.note }}</p>
      </div>
    </section>

    <!-- Three steps, then the way on to an office -->
    <section class="sec sec-on works-sec" data-rv aria-labelledby="works-h">
      <div class="wrap stack-lg">
        <SectionHeading id="works-h" :lines="deskSteps.heading" />
        <div class="works">
          <StepsList :steps="deskSteps.steps" cards />
          <div class="card-w grow r-item" style="--i: 3">
            <h3 class="mono grow__t">{{ deskSteps.grow.title }}<span class="dot">.</span></h3>
            <p class="grow__p">{{ deskSteps.grow.text }}</p>
            <TextLink :to="deskSteps.grow.link.to" :cta="deskSteps.grow.link.cta">{{ deskSteps.grow.link.label }}</TextLink>
          </div>
        </div>
      </div>
    </section>

    <section class="sec on-white" data-rv aria-labelledby="cmp-h">
      <div class="wrap stack-lg">
        <SectionHeading id="cmp-h" :lines="compare.heading">
          <p v-if="filled(compare.intro)" class="lead r-body">{{ compare.intro }}</p>
        </SectionHeading>
        <CompareTable :columns="compare.columns" :rows="rows" :caption="compare.caption" :action="compare.action" />
      </div>
    </section>

    <!-- One review, word for word -->
    <section class="sec" data-rv aria-label="A member's review">
      <div class="wrap rv">
        <figure class="rv__fig r-body">
          <blockquote class="rv__q">{{ deskReview.quote }}</blockquote>
          <figcaption class="muted">{{ deskReview.name }}</figcaption>
        </figure>
        <div class="r-btns"><TextLink :to="deskReview.link.to" light :cta="deskReview.link.cta">{{ deskReview.link.label }}</TextLink></div>
      </div>
    </section>

    <section class="sec on-white" data-rv aria-labelledby="dq-h">
      <div class="wrap faq-grid">
        <div class="stack">
          <SectionHeading id="dq-h" :lines="['Desk', 'questions']" />
          <div class="r-btns"><TextLink to="/faq#desks" cta="coworking_all_questions">All questions</TextLink></div>
        </div>
        <FaqList :items="faqs" class="r-body" />
      </div>
    </section>

    <ClosingBand :lines="coworkingClose.lines" :actions="coworkingClose.actions" />
  </div>
</template>

<style scoped>
.stack { display: flex; flex-direction: column; gap: 22px; }
.stack-lg { display: flex; flex-direction: column; gap: 40px; }
/* Black on black: the section above already left the gap */
.sec-on { padding-top: 0; }
.who { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 40px 24px; }
.who__card { display: flex; flex-direction: column; align-items: flex-start; gap: 16px; }
.who__img { width: 100%; height: 240px; border-radius: var(--radius); }
.who__t { font-size: var(--fs-card); text-wrap: balance; }
.who__p { line-height: 1.6; flex: 1; }
.area { padding-bottom: var(--sec-y); }
.area__sl { max-width: var(--sl-max); margin: 0 auto; }
.area__grid { display: grid; grid-template-columns: 1fr 1fr; gap: 64px; align-items: center; }
.area__photos { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 250px 180px; gap: 14px; }
.area__ph { border-radius: var(--radius); }
.area__ph:first-child { grid-column: 1 / -1; }
.note { font-size: 15px; }
.works { display: grid; gap: 16px; }
.grow { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 28px; padding: 22px 24px; }
.grow__t { font-size: var(--fs-card); }
.grow__p { flex: 1 1 260px; line-height: 1.55; }
.rv { display: grid; grid-template-columns: 1fr auto; gap: 24px 40px; align-items: end; }
.rv__fig { margin: 0; display: flex; flex-direction: column; gap: 18px; }
.rv__q { margin: 0; max-width: 980px; font-size: var(--fs-h3); font-weight: 800; line-height: 1.35; text-wrap: pretty; }
.rv__q::before { content: open-quote; }
.rv__q::after { content: close-quote; }
.faq-grid { display: grid; grid-template-columns: 1fr 1.6fr; gap: 64px; }
@media (max-width: 960px) {
  .area__grid, .faq-grid { grid-template-columns: 1fr; }
  .area__grid { gap: 40px; }
  .rv { grid-template-columns: 1fr; }
}
@media (max-width: 720px) { .who { grid-template-columns: 1fr; } }
@media (max-width: 560px) { .area__photos { grid-template-rows: 200px 130px; gap: 10px; } .who__img { height: 210px; } }
</style>
