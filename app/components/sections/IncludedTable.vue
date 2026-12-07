<script setup lang="ts">
/**
 * Pricing's "What's included" table (PRI-23): each plan is a panel in the same colours as its card above (white, or
 * black with a white outline for the featured plan), with a tick beside what comes with it and a plus beside what
 * costs extra. A plan whose answers are all [briefs] is left out. On phones each plan becomes its own card, with the
 * row's name above every answer. One real table throughout: the grid only moves its cells, and the roles keep it a
 * table for screen readers.
 */
const props = defineProps<{ columns: string[]; rows: string[][]; caption: string; featured?: string }>()
const shown = computed(() => props.columns
  .map((name, i) => ({ name, cell: i + 1, dark: name === props.featured }))
  .filter((c) => props.rows.some((r) => filled(r[c.cell]))))
</script>

<template>
  <div class="inc r-body">
    <table role="table" :aria-label="caption" :style="{ '--cols': shown.length, '--rows': rows.length }">
      <thead role="rowgroup">
        <tr role="row">
          <td role="cell" class="inc__corner" />
          <th v-for="(c, ci) in shown" :key="c.name" role="columnheader" scope="col" class="inc__plan" :class="{ 'is-dark': c.dark }" :style="{ '--c': ci }">
            <span class="mono inc__name">{{ c.name }}<span class="dot">.</span></span>
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        <tr v-for="(r, ri) in rows" :key="r[0]" role="row" :style="{ '--r': ri }">
          <th role="rowheader" scope="row" class="inc__row">{{ r[0] }}</th>
          <td v-for="(c, ci) in shown" :key="c.name" role="cell" class="inc__cell" :class="{ 'is-dark': c.dark, 'is-last': ri === rows.length - 1 }" :style="{ '--c': ci }" :data-row="r[0]">
            <span v-if="filled(r[c.cell])" class="inc__val">
              <svg class="inc__mark" :class="{ 'is-extra': r[c.cell]!.startsWith('Extra') }" viewBox="0 0 22 22" aria-hidden="true">
                <circle cx="11" cy="11" r="10" />
                <path :d="r[c.cell]!.startsWith('Extra') ? 'M11 6.5v9M6.5 11h9' : 'M6.5 11.4l3.1 3.1 5.9-6.4'" />
              </svg>
              <span>{{ r[c.cell] }}</span>
            </span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
/* The table is one grid; its sections and rows step aside (display: contents), so every cell is a grid item */
table { display: grid; grid-template-columns: minmax(170px, 0.6fr) repeat(var(--cols), minmax(0, 1fr)); column-gap: 16px; width: 100%; }
thead, tbody, tr { display: contents; }
th, td { text-align: left; font-weight: inherit; padding: 0; }
.inc__row { display: flex; align-items: center; padding: 17px 0; font-size: 16px; font-weight: 800; line-height: 1.35; }
tr:last-child .inc__row { padding-bottom: 28px; }

.inc__plan, .inc__cell { position: relative; padding-inline: clamp(18px, 2.4vw, 32px); background: var(--white); color: var(--black); border: 0 solid var(--white); }
.is-dark { background: var(--black); color: var(--white); border-inline-width: 2px; }
.inc__plan { padding-block: 28px 18px; border-radius: var(--radius) var(--radius) 0 0; }
.inc__plan.is-dark { border-top-width: 2px; padding-top: 26px; }
.inc__cell { display: flex; align-items: center; padding-block: 17px; font-size: 15px; line-height: 1.45; }
.inc__cell.is-last { padding-bottom: 28px; border-radius: 0 0 var(--radius) var(--radius); }
.inc__cell.is-dark.is-last { border-bottom-width: 2px; }
/* One hairline between answers, held inside the panel */
.inc__cell::after { content: ''; position: absolute; inset: 0 clamp(18px, 2.4vw, 32px) auto; height: 1px; background: var(--line-light); }
.inc__cell.is-dark::after { background: var(--line-mid); }

.inc__name { font-size: var(--fs-card); }
.inc__plan:not(.is-dark) .dot { color: var(--black); text-shadow: none; }
.inc__val { display: flex; align-items: flex-start; gap: 12px; }
.inc__mark { flex: none; width: 22px; height: 22px; fill: currentColor; }
.inc__mark path { fill: none; stroke: var(--white); stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
.is-dark .inc__mark path { stroke: var(--black); }
.inc__mark.is-extra { fill: none; }
.inc__mark.is-extra circle { stroke: currentColor; stroke-width: 2; }
.inc__mark.is-extra path, .is-dark .inc__mark.is-extra path { stroke: currentColor; stroke-width: 2; }

@media (max-width: 700px) {
  /* One card per plan: each column's cells follow on from each other, down a single column */
  table { grid-template-columns: minmax(0, 1fr); }
  /* Hidden from sight only: screen readers still need the corner and row names to line the columns up */
  .inc__corner, .inc__row, tr:last-child .inc__row { position: absolute; width: 1px; height: 1px; padding: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  .inc__plan, .inc__plan.is-dark { grid-row: calc(var(--c) * (var(--rows) + 1) + 1); padding-block: 24px 14px; }
  .inc__cell { grid-row: calc(var(--c) * (var(--rows) + 1) + var(--r) + 2); flex-direction: column; align-items: flex-start; gap: 6px; padding-block: 14px; }
  .inc__cell.is-last { padding-bottom: 24px; }
  .inc__plan ~ .inc__plan { margin-top: 16px; }
  /* The row's name, above each answer. Screen readers have the row header already, so it is silent where supported */
  .inc__cell::before { content: attr(data-row); font-weight: 800; font-size: 15px; }
  @supports (content: 'x' / '') { .inc__cell::before { content: attr(data-row) / ''; } }
}
</style>
