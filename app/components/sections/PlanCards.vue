<script setup lang="ts">
import type { Plan } from '~/data/plans'

/**
 * The three plans as cards: white cards on black, the featured one reversed (black with a white outline),
 * never pink. No badges since 2026-12-01; the points are bulleted. `detailed` shows the approved Pricing copy
 * instead of the short points. Prices in pounds, excluding VAT (Michael's feedback, 2026-12-01). `vat` can still
 * show a second price as fine print (`.cap`) under the note; no plan uses it now. A [brief] badge, point or
 * paragraph (not confirmed yet) is hidden, never shown. `compact` (Home): tighter padding and spacing.
 */
defineProps<{ plans: Plan[]; detailed?: boolean; compact?: boolean }>()
</script>

<template>
  <div class="plans" :class="{ 'plans--compact': compact }">
    <div class="plans__grid">
      <article
        v-for="(p, i) in plans"
        :id="p.id"
        :key="p.id"
        class="lift r-item plan"
        :class="p.featured ? 'card-b' : 'card-w'"
        :style="{ '--i': i }"
      >
        <h3 class="label">{{ p.name }}</h3>
        <p class="mono plan__price">{{ p.price }}</p>
        <p class="plan__note" :class="p.featured ? 'muted' : 'muted-dark'">{{ p.note }}</p>
        <!-- The price without VAT: fine print under the headline price -->
        <p v-if="p.vat" class="cap plan__vat">{{ p.vat }}</p>
        <div v-if="detailed" class="plan__text">
          <p v-for="t in p.text.slice(1).filter(filled)" :key="t">{{ t }}</p>
        </div>
        <ul v-else-if="p.list.some(filled)" class="plan__list">
          <li v-for="item in p.list.filter(filled)" :key="item">{{ item }}</li>
        </ul>
        <!-- The text link first, so the button is always the last thing on the card -->
        <div class="plan__actions">
          <TextLink v-if="p.link" :to="p.link.to" :light="p.featured">{{ p.link.label }}</TextLink>
          <Btn :to="p.action.to" :variant="p.featured ? 'white' : 'black'" :cta="p.action.cta">{{ p.action.label }}</Btn>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.plans { display: flex; flex-direction: column; gap: 24px; }
.plans__grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 16px; align-items: stretch; }
.plan { padding: 32px; display: flex; flex-direction: column; gap: 14px; scroll-margin-top: calc(var(--header-h) + 24px); }
.plan__price { font-size: var(--fs-figure); }
.plan__note { margin-top: -6px; font-size: 14px; }
.plan__vat { margin-top: -12px; font-weight: 400; letter-spacing: 0.01em; }
.plan__list { margin: 8px 0 0; display: flex; flex-direction: column; gap: 8px; font-size: 15px; list-style: none; padding: 0; opacity: 0.85; }
/* Bullet points: a small square, like the logo's block */
.plan__list li { position: relative; padding-left: 16px; }
.plan__list li::before { content: ''; position: absolute; left: 0; top: 0.62em; width: 6px; height: 6px; background: currentColor; }
.plan__text { display: flex; flex-direction: column; gap: 10px; font-size: 15px; line-height: 1.55; opacity: 0.88; }
.plan__actions { margin-top: auto; padding-top: 8px; display: flex; flex-direction: column; align-items: flex-start; gap: 14px; }
/* Compact (Home, 2026-12-01): smaller cards, same type sizes */
.plans--compact .plans__grid { gap: 14px; }
.plans--compact .plan { padding: 24px 22px; gap: 10px; }
.plans--compact .plan__vat { margin-top: -8px; }
.plans--compact .plan__list { margin-top: 4px; gap: 6px; font-size: 14px; }
.plans--compact .plan__actions { padding-top: 6px; }
/* The plan name stays on one line; if a card is too narrow, the badge drops under it instead */
.plans--compact .plan__top { flex-wrap: wrap; row-gap: 8px; }
.plans--compact .plan__top .label { white-space: nowrap; }
</style>
