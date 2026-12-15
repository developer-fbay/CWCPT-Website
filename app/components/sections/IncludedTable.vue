<script setup lang="ts">
import type { Plan } from '~/data/plans'

/**
 * Pricing's table of plans: the price, what's included and the button for each one (PRI-23 to PRI-25: the plan cards
 * came off that page). Each plan is a panel in the same colours as its card on Home (white, or black with a white
 * outline for the featured plan), with a tick beside what comes with it, a plus beside what costs extra and a cross beside what it lacks. A plan
 * whose answers are all [briefs] shows the line `ask` in place of its rows. `rows`: the row's name, then one answer per
 * plan, in the plans' order. On smaller screens each plan becomes its own card, with the row's name beside (tablets) or
 * above (phones) every answer. The panels are .ptab in system.css, shared with CompareTable; the roles keep it a table
 * for screen readers. Each plan's id is on its column, so /pricing#dedicated-desks lands there.
 */
const props = defineProps<{ plans: Plan[]; rows: string[][]; ask: string; caption: string }>()
// A plus beside what costs extra, a cross beside what a plan doesn't have, a tick beside the rest
const mark = (answer: string) => (answer.startsWith('Extra') ? 'extra' : answer.startsWith('Not included') ? 'no' : 'yes')
const columns = computed(() => props.plans.map((plan, i) => ({
  plan,
  cell: i + 1,
  known: props.rows.some((r) => filled(r[i + 1])),
  style: { '--c': i },
  dark: { 'is-dark': plan.featured },
})))
</script>

<template>
  <div class="inc r-body">
    <table role="table" class="ptab" :aria-label="caption" :style="{ '--cols': plans.length, '--rows': rows.length }">
      <thead role="rowgroup">
        <tr role="row" style="--r: 0">
          <td role="cell" class="ptab__hid" />
          <th v-for="c in columns" :id="c.plan.id" :key="c.plan.id" role="columnheader" scope="col" class="ptab__box ptab__head inc__plan" :class="c.dark" :style="c.style">
            <span class="mono ptab__name inc__name">{{ c.plan.name }}<span class="dot">.</span></span>
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        <tr role="row" style="--r: 1">
          <th role="rowheader" scope="row" class="ptab__hid">Price</th>
          <td v-for="c in columns" :key="c.plan.id" role="cell" class="ptab__box inc__price" :class="c.dark" :style="c.style">
            <span class="mono inc__figure">{{ c.plan.price }}</span>
            <span class="inc__note">{{ c.plan.note }}</span>
          </td>
        </tr>
        <tr v-for="(r, ri) in rows" :key="r[0]" role="row" :style="{ '--r': ri + 2 }">
          <th role="rowheader" scope="row" class="ptab__row">{{ r[0] }}</th>
          <template v-for="c in columns" :key="c.plan.id">
            <td v-if="c.known" role="cell" class="ptab__box ptab__cell" :class="c.dark" :style="c.style" :data-row="r[0]">
              <span v-if="filled(r[c.cell])" class="ptab__val">
                <TableMark :kind="mark(r[c.cell]!)" />
                <span>{{ r[c.cell] }}</span>
              </span>
            </td>
            <!-- Nothing confirmed yet: one line, the height of all the rows -->
            <td v-else-if="ri === 0" role="cell" :rowspan="rows.length" :aria-rowspan="rows.length" class="ptab__box ptab__cell inc__ask" :class="c.dark" :style="c.style">{{ ask }}</td>
          </template>
        </tr>
        <tr role="row" :style="{ '--r': rows.length + 2 }">
          <th role="rowheader" scope="row" class="ptab__hid">Availability</th>
          <!-- The text link first, so the button is always the last thing in the column, as on the cards -->
          <td v-for="c in columns" :key="c.plan.id" role="cell" class="ptab__box ptab__cell ptab__foot" :class="c.dark" :style="c.style">
            <TextLink v-if="c.plan.link" :to="c.plan.link.to" :light="c.plan.featured" :cta="c.plan.link.cta">{{ c.plan.link.label }}</TextLink>
            <Btn :to="c.plan.action.to" :variant="c.plan.featured ? 'white' : 'black'" :cta="c.plan.action.cta">{{ c.plan.action.label }}</Btn>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
/* The trial's pink marks on the white panels (PRI-27): the one place pink is a colour and not only light */
.ptab__box:not(.is-dark) .ptab__mark { color: var(--pink); filter: var(--glow-icon-soft); }
/* The plus and the cross solid like the ticks, white on pink (Jesse, 2026-12-15). :deep reaches inside TableMark */
.ptab__box:not(.is-dark) :deep(.ptab__mark:is(.is-extra, .is-no) circle) { fill: currentColor; stroke: none; }
.ptab__box:not(.is-dark) :deep(.ptab__mark:is(.is-extra, .is-no) path) { stroke: var(--white); stroke-width: 2.2; }
.inc__plan { scroll-margin-top: calc(var(--header-h) + 24px); }
.inc__price { display: flex; flex-direction: column; gap: 8px; padding-bottom: 24px; }
/* Halfway down the empty column, so it speaks for every row and not just the first */
.inc__ask { grid-row-end: span var(--rows); justify-content: center; text-align: center; text-wrap: balance; font-weight: 800; font-size: var(--fs-lead); }
.inc__figure { font-size: var(--fs-figure); }
.inc__note { font-size: 14px; color: var(--muted-dark); }
.is-dark .inc__note { color: var(--muted); }

@media (max-width: 1000px) {
  /* One card per plan: each column's cells follow on from each other, down a single column */
  .ptab { grid-template-columns: minmax(0, 1fr); --pad: clamp(20px, 4vw, 32px); }
  .ptab__row { position: absolute; width: 1px; height: 1px; padding: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  .ptab__box { grid-column: 1; grid-row: calc(var(--c) * (var(--rows) + 3) + var(--r) + 1); }
  .inc__plan ~ .inc__plan { margin-top: 16px; }
  .inc__name { font-size: var(--fs-card); }
  .inc__ask { grid-row-end: span 1; justify-content: flex-start; text-align: left; }
  /* The row's name, beside each answer. Screen readers have the row header already, so it is silent where supported */
  .ptab__cell[data-row] { display: grid; grid-template-columns: minmax(0, 0.7fr) minmax(0, 1fr); gap: 6px 20px; }
  .ptab__cell[data-row]::before { content: attr(data-row); font-weight: 800; font-size: 15px; }
  @supports (content: 'x' / '') { .ptab__cell[data-row]::before { content: attr(data-row) / ''; } }
}
@media (max-width: 560px) {
  /* Phones: the row's name above the answer */
  .ptab__cell[data-row] { grid-template-columns: minmax(0, 1fr); padding-block: 14px; }
}
</style>
