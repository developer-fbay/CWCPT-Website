<script setup lang="ts">
import type { Answer, Link } from '~/data/types'

/**
 * A comparison in the style of the Pricing table (IncludedTable): the first column is ours, a black panel with the
 * button that stands a little taller than the rest. On smaller screens ours comes first, across the page, with the others
 * as cards under it: three across, then one below the other on phones. The panels are .ptab in system.css; the roles
 * keep it a table for screen readers whatever the layout.
 */
defineProps<{ columns: string[]; rows: { name: string; cells: Answer[] }[]; caption: string; action: Link & { cta: string } }>()
</script>

<template>
  <div class="r-body">
    <table role="table" class="ptab cmp" :aria-label="caption" :style="{ '--others': columns.length - 1, '--rows': rows.length }">
      <thead role="rowgroup">
        <tr role="row" style="--r: 0">
          <td role="cell" class="ptab__hid" />
          <th v-for="(name, i) in columns" :key="name" role="columnheader" scope="col" class="ptab__box ptab__head" :class="{ 'is-dark': i === 0 }" :style="{ '--c': i }">
            <span class="mono ptab__name cmp__name">{{ name }}<span class="dot">.</span></span>
          </th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        <tr v-for="(r, ri) in rows" :key="r.name" role="row" :style="{ '--r': ri + 1 }">
          <th role="rowheader" scope="row" class="ptab__row">{{ r.name }}</th>
          <td v-for="(c, i) in r.cells" :key="i" role="cell" class="ptab__box ptab__cell" :class="{ 'is-dark': i === 0 }" :style="{ '--c': i }" :data-row="r.name">
            <span class="ptab__val"><TableMark v-if="c.mark" :kind="c.mark" /><span>{{ c.text }}</span></span>
          </td>
        </tr>
        <tr role="row" :style="{ '--r': rows.length + 1 }">
          <th role="rowheader" scope="row" class="ptab__hid">Availability</th>
          <td v-for="(name, i) in columns" :key="name" role="cell" class="ptab__box ptab__cell ptab__foot" :class="i === 0 ? 'is-dark' : 'cmp__end'" :style="{ '--c': i }">
            <Btn v-if="i === 0" :to="action.to" variant="white" :cta="action.cta">{{ action.label }}</Btn>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.cmp { --pad: clamp(16px, 1.8vw, 26px); column-gap: 14px; grid-template-columns: minmax(130px, 0.6fr) minmax(232px, 1.15fr) repeat(var(--others), minmax(0, 1fr)); }
/* Names on one or two lines: they sit on the same line at the bottom */
.ptab__head { display: flex; align-items: flex-end; padding-bottom: 20px; }
.cmp__name { text-wrap: balance; line-height: 1.05; font-size: clamp(16px, 1.3vw, 19px); }
.is-dark .ptab__val { font-weight: 800; }
.ptab__mark.is-no { color: var(--muted-dark); }
/* Ours stands taller than the rest: a step up at the top, and the button below where the others end */
.ptab__head.is-dark { margin-top: -14px; }
.cmp__end { align-self: start; height: 14px; padding-block: 0; }
.cmp__end::after { display: none; }

@media (max-width: 1100px) {
  .cmp { grid-template-columns: repeat(3, minmax(0, 1fr)); --pad: clamp(18px, 2.4vw, 32px); }
  .ptab__row { position: absolute; width: 1px; height: 1px; padding: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  .ptab__box { grid-column: var(--c); grid-row: calc(var(--rows) + var(--r) + 3); }
  .ptab__box.is-dark { grid-column: 1 / -1; grid-row: calc(var(--r) + 1); }
  .ptab__head.is-dark { margin-top: 0; }
  .ptab__head:not(.is-dark) { margin-top: 14px; }
  .cmp__name { font-size: 18px; }
  .is-dark .cmp__name { font-size: var(--fs-card); }
  /* The row's name above each answer, or beside it in our wide card. Silent for screen readers, which have the row header */
  .ptab__cell[data-row] { display: grid; align-content: start; gap: 6px 20px; padding-block: 14px; }
  .ptab__cell[data-row].is-dark { grid-template-columns: minmax(0, 0.7fr) minmax(0, 1fr); }
  .ptab__cell[data-row]::before { content: attr(data-row); font-weight: 800; font-size: 15px; }
  @supports (content: 'x' / '') { .ptab__cell[data-row]::before { content: attr(data-row) / ''; } }
}
@media (max-width: 700px) {
  /* Phones: one card after another, the row's name beside its answer */
  .cmp { grid-template-columns: minmax(0, 1fr); --pad: 20px; }
  .ptab__box:not(.is-dark) { grid-column: 1; grid-row: calc(var(--c) * (var(--rows) + 2) + var(--r) + 1); }
  .cmp__name { font-size: var(--fs-card); }
  .ptab__head { padding-block: 22px 16px; }
  .ptab__cell[data-row], .ptab__cell[data-row].is-dark { grid-template-columns: minmax(0, 0.7fr) minmax(0, 1fr); gap: 6px 14px; }
}
</style>
