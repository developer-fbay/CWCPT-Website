<script setup lang="ts">
import type { Office } from '~/data/offices'

/**
 * One office as a row, for the list view on the Offices page: the name, the desks or people, and Check
 * availability. No photo and no extra line, so every office can be read one under the other. No price (SW-07) and
 * no "Available" or "Let" (SW-15; Michael, 2026-12-01).
 */
defineProps<{ office: Office }>()
</script>

<template>
  <article :id="office.anchor" class="orow">
    <div class="orow__name">
      <h3 class="mono">{{ office.name }}</h3>
    </div>
    <dl class="orow__facts">
      <div><dt>{{ office.sizeLabel }}</dt><dd>{{ office.size }}</dd></div>
    </dl>
    <div class="orow__act">
      <Btn :to="`/contact-us?for=office&ref=${office.anchor}`" variant="black" sm :cta="`office_${office.anchor}_check_availability`">{{ office.quoteLabel }}</Btn>
    </div>
  </article>
</template>

<style scoped>
.orow {
  display: grid; grid-template-columns: minmax(200px, 1fr) minmax(0, 2.4fr) auto; gap: 14px 32px; align-items: center;
  padding: 20px 0; border-bottom: 1px solid var(--line-light); scroll-margin-top: calc(var(--header-h) + 24px);
}
.orow__name { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 14px; }
.orow__name h3 { font-size: var(--fs-card); }
.orow__facts { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr); gap: 12px 32px; margin: 0; }
.orow__facts dt { font-size: 11px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; margin-bottom: 4px; }
.orow__facts dd { margin: 0; font-size: 15px; line-height: 1.45; }
.orow__act { justify-self: end; }
.nowrap { white-space: nowrap; }

@media (max-width: 860px) {
  .orow { grid-template-columns: 1fr; gap: 12px; }
  .orow__facts { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); gap: 8px 20px; }
  .orow__act { justify-self: start; }
}
</style>
