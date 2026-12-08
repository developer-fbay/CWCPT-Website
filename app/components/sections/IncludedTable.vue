<script setup lang="ts">
import type { Plan } from '~/data/plans'

/**
 * Pricing's table of plans: the price, what's included and the button for each one (PRI-23 to PRI-25: the plan cards
 * came off that page). Each plan is a panel in the same colours as its card on Home (white, or black with a white
 * outline for the featured plan), with a tick beside what comes with it and a plus beside what costs extra. A plan
 * whose answers are all [briefs] shows the line `ask` in place of its rows. `rows`: the row's name, then one answer per
 * plan, in the plans' order. On smaller screens each plan becomes its own card, with the row's name beside (tablets) or
 * above (phones) every answer. One real table throughout: the grid only moves its cells, and the roles keep it a table
 * for screen readers. Each plan's id is on its column, so /pricing#dedicated-desks lands there.
 */
const props = defineProps<{ plans: Plan[]; rows: string[][]; ask: string; caption: string }>()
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
    <table role="table" :aria-label="caption" :style="{ '--cols': plans.length, '--rows': rows.length }">
      <thead role="rowgroup">
        <tr role="row" style="--r: 0">
          <td role="cell" class="inc__hid" />
          <th v-for="c in columns" :id="c.plan.id" :key="c.plan.id" role="columnheader" scope="col" class="inc__box inc__plan" :class="c.dark" :style="c.style">
            <span class="mono inc__name">{{ c.plan.name }}<span class="dot">.</span></span>
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        <tr role="row" style="--r: 1">
          <th role="rowheader" scope="row" class="inc__hid">Price</th>
          <td v-for="c in columns" :key="c.plan.id" role="cell" class="inc__box inc__price" :class="c.dark" :style="c.style">
            <span class="mono inc__figure">{{ c.plan.price }}</span>
            <span class="inc__note">{{ c.plan.note }}</span>
          </td>
        </tr>
        <tr v-for="(r, ri) in rows" :key="r[0]" role="row" :style="{ '--r': ri + 2 }">
          <th role="rowheader" scope="row" class="inc__row">{{ r[0] }}</th>
          <template v-for="c in columns" :key="c.plan.id">
            <td v-if="c.known" role="cell" class="inc__box inc__cell" :class="c.dark" :style="c.style" :data-row="r[0]">
              <span v-if="filled(r[c.cell])" class="inc__val">
                <svg class="inc__mark" :class="{ 'is-extra': r[c.cell]!.startsWith('Extra') }" viewBox="0 0 22 22" aria-hidden="true">
                  <circle cx="11" cy="11" r="10" />
                  <path :d="r[c.cell]!.startsWith('Extra') ? 'M11 6.5v9M6.5 11h9' : 'M6.5 11.4l3.1 3.1 5.9-6.4'" />
                </svg>
                <span>{{ r[c.cell] }}</span>
              </span>
            </td>
            <!-- Nothing confirmed yet: one line, the height of all the rows -->
            <td v-else-if="ri === 0" role="cell" :rowspan="rows.length" :aria-rowspan="rows.length" class="inc__box inc__cell inc__ask" :class="c.dark" :style="c.style">{{ ask }}</td>
          </template>
        </tr>
        <tr role="row" :style="{ '--r': rows.length + 2 }">
          <th role="rowheader" scope="row" class="inc__hid">Availability</th>
          <!-- The text link first, so the button is always the last thing in the column, as on the cards -->
          <td v-for="c in columns" :key="c.plan.id" role="cell" class="inc__box inc__cell inc__actions" :class="c.dark" :style="c.style">
            <TextLink v-if="c.plan.link" :to="c.plan.link.to" :light="c.plan.featured" :cta="c.plan.link.cta">{{ c.plan.link.label }}</TextLink>
            <Btn :to="c.plan.action.to" :variant="c.plan.featured ? 'white' : 'black'" :cta="c.plan.action.cta">{{ c.plan.action.label }}</Btn>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
/* The table is one grid; its sections and rows step aside (display: contents), so every cell is a grid item, placed by
   its row (--r, from the table row) and its plan (--c) */
table { --pad: clamp(18px, 2.2vw, 32px); position: relative; display: grid; grid-template-columns: minmax(150px, 0.6fr) repeat(var(--cols), minmax(0, 1fr)); column-gap: 16px; width: 100%; }
thead, tbody, tr { display: contents; }
th, td { text-align: left; font-weight: inherit; padding: 0; }
.inc__row { grid-column: 1; grid-row: calc(var(--r) + 1); display: flex; align-items: center; padding: 17px 0; font-size: 16px; font-weight: 800; line-height: 1.35; }

.inc__box { position: relative; grid-column: calc(var(--c) + 2); grid-row: calc(var(--r) + 1); padding-inline: var(--pad); background: var(--white); color: var(--black); border: 0 solid var(--white); }
.is-dark { background: var(--black); color: var(--white); border-inline-width: 2px; }
.inc__plan { padding-block: 28px 14px; border-radius: var(--radius) var(--radius) 0 0; scroll-margin-top: calc(var(--header-h) + 24px); }
.inc__plan.is-dark { border-top-width: 2px; padding-top: 26px; }
.inc__price { display: flex; flex-direction: column; gap: 8px; padding-bottom: 24px; }
.inc__cell { display: flex; align-items: center; padding-block: 17px; font-size: 15px; line-height: 1.45; }
/* Halfway down the empty column, so it speaks for every row and not just the first */
.inc__ask { grid-row-end: span var(--rows); justify-content: center; text-align: center; text-wrap: balance; font-weight: 800; font-size: var(--fs-lead); }
.inc__actions { flex-direction: column; align-items: flex-start; justify-content: flex-end; gap: 12px; padding-block: 22px 28px; border-radius: 0 0 var(--radius) var(--radius); }
.inc__actions.is-dark { border-bottom-width: 2px; padding-bottom: 26px; }
/* One hairline between answers, held inside the panel */
.inc__cell::after { content: ''; position: absolute; inset: 0 var(--pad) auto; height: 1px; background: var(--line-light); }
.inc__cell.is-dark::after { background: var(--line-mid); }

/* Each name on one line, so the prices sit at the same height under them */
.inc__name { font-size: clamp(17px, 1.5vw, 22px); }
.inc__plan:not(.is-dark) .dot { color: var(--black); text-shadow: none; }
.inc__figure { font-size: var(--fs-figure); }
.inc__note { font-size: 14px; color: var(--muted-dark); }
.is-dark .inc__note { color: var(--muted); }
.inc__val { display: flex; align-items: flex-start; gap: 12px; }
.inc__mark { flex: none; width: 22px; height: 22px; fill: currentColor; }
.inc__mark path { fill: none; stroke: var(--white); stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
.is-dark .inc__mark path { stroke: var(--black); }
.inc__mark.is-extra { fill: none; }
.inc__mark.is-extra circle { stroke: currentColor; stroke-width: 2; }
.inc__mark.is-extra path, .is-dark .inc__mark.is-extra path { stroke: currentColor; stroke-width: 2; }

/* Hidden from sight only: screen readers still need the corner and the row names to line the columns up */
.inc__hid { position: absolute; width: 1px; height: 1px; padding: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

@media (max-width: 1000px) {
  /* One card per plan: each column's cells follow on from each other, down a single column */
  table { grid-template-columns: minmax(0, 1fr); --pad: clamp(20px, 4vw, 32px); }
  .inc__row { position: absolute; width: 1px; height: 1px; padding: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  .inc__box { grid-column: 1; grid-row: calc(var(--c) * (var(--rows) + 3) + var(--r) + 1); }
  .inc__plan ~ .inc__plan { margin-top: 16px; }
  .inc__name { font-size: var(--fs-card); }
  .inc__ask { grid-row-end: span 1; justify-content: flex-start; text-align: left; }
  /* The row's name, beside each answer. Screen readers have the row header already, so it is silent where supported */
  .inc__cell[data-row] { display: grid; grid-template-columns: minmax(0, 0.7fr) minmax(0, 1fr); gap: 6px 20px; }
  .inc__cell[data-row]::before { content: attr(data-row); font-weight: 800; font-size: 15px; }
  @supports (content: 'x' / '') { .inc__cell[data-row]::before { content: attr(data-row) / ''; } }
}
@media (max-width: 560px) {
  /* Phones: the row's name above the answer */
  .inc__cell[data-row] { grid-template-columns: minmax(0, 1fr); padding-block: 14px; }
}
</style>
