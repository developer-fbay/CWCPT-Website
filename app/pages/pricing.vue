<script setup lang="ts">
import { included, plans, pricingClose, pricingFaqs, pricingHero, pricingSeo } from '~/data/plans'

const crumbs = [{ label: 'Home', to: '/' }, { label: 'Pricing' }]
usePageSeo({ ...pricingSeo, path: '/pricing', breadcrumbs: crumbs, faqs: pricingFaqs })
</script>

<template>
  <div>
    <PageHero :title="pricingHero.title" :crumbs="crumbs" :image="pricingHero.image">
      <p v-for="p in pricingHero.paragraphs" :key="p">{{ p }}</p>
    </PageHero>

    <!-- The three plans in one table, under the sagging strip light: prices in pounds, what's included, buttons -->
    <section class="plans-sec" data-rv aria-labelledby="inc-h">
      <div class="plans-sl"><StripLight shape="sag" /></div>
      <!-- #plans: where "Pricing" in the menu lands, past the strip light -->
      <div id="plans" class="wrap stack-lg plans-at">
        <SectionHeading id="inc-h" :lines="included.heading" />
        <IncludedTable :plans="plans" :rows="included.rows" :ask="included.ask" :caption="included.caption" />
        <p class="muted r-body note">{{ included.note }}</p>
      </div>
    </section>

    <section class="sec on-white" data-rv aria-labelledby="pq-h">
      <div class="wrap faq-grid">
        <div class="stack">
          <SectionHeading id="pq-h" :lines="['Pricing', 'questions']" />
          <div class="row r-btns links">
            <TextLink to="/faq">All questions</TextLink>
            <TextLink to="/office-cost-cape-town">How this compares with a lease</TextLink>
          </div>
        </div>
        <FaqList :items="pricingFaqs" class="r-body" />
      </div>
    </section>

    <ClosingBand :lines="pricingClose.lines" :text="pricingClose.text" :actions="pricingClose.actions" />
  </div>
</template>

<style scoped>
.stack { display: flex; flex-direction: column; gap: 26px; }
.stack-lg { display: flex; flex-direction: column; gap: 40px; }
.plans-sec { padding: 0 0 var(--sec-y); }
.plans-sl { max-width: var(--sl-max); margin: 0 auto; }
.plans-at { scroll-margin-top: calc(var(--header-h) + 24px); }
.note { font-size: 15px; }
.links { gap: 10px 28px; }
.faq-grid { display: grid; grid-template-columns: 1fr 1.6fr; gap: 64px; }
@media (max-width: 960px) { .faq-grid { grid-template-columns: 1fr; } }
</style>
