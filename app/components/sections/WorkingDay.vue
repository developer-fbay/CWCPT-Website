<script setup lang="ts">
/**
 * The working day in London and Cape Town (the UK page): two clocks, and a row per UK season that sets them (Nicayla's
 * UK-04: the table looked flat). Both rows always show their times; picking one turns the Cape Town clock, and the lit
 * arc on its rim is how far ahead it is. Opens on the season the UK is in today. The heading goes in the slot.
 */
const props = defineProps<{ rows: { season: string; london: string; capeTown: string; note: string }[] }>()
const picked = ref(0)
const hour = (time: string) => Number.parseInt(time, 10)
const clocks = computed(() => {
  const { london, capeTown } = props.rows[picked.value]!
  return [
    { place: 'London', time: london, hour: hour(london), from: hour(london) },
    { place: 'Cape Town', time: capeTown, hour: hour(capeTown), from: hour(london) },
  ]
})
onMounted(() => {
  const zone = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', timeZoneName: 'short' })
    .formatToParts(new Date()).find((p) => p.type === 'timeZoneName')?.value ?? ''
  const now = props.rows.findIndex((r) => zone && r.season.includes(zone))
  if (now >= 0) picked.value = now
})
</script>

<template>
  <div class="wd">
    <div class="wd__text">
      <slot />
      <ul class="wd__rows r-body">
        <li v-for="(r, i) in rows" :key="r.season">
          <button type="button" class="wd__row" :aria-pressed="picked === i" @click="picked = i">
            <span class="wd__season">{{ r.season }}</span>
            <span class="wd__times">
              {{ r.london }}<span class="sr-only"> in London, </span>
              <svg viewBox="0 0 16 12" aria-hidden="true"><path d="M1 6h13M9 1l5 5-5 5" /></svg>
              {{ r.capeTown }}<span class="sr-only"> in Cape Town. </span>
            </span>
            <span class="wd__note">{{ r.note }}</span>
          </button>
        </li>
      </ul>
    </div>

    <div class="wd__clocks">
      <figure v-for="(c, i) in clocks" :key="c.place" class="wd__clock r-item" :style="{ '--i': i, '--h': c.hour }">
        <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
          <circle class="wd__face" cx="100" cy="100" r="92" />
          <path v-for="n in 12" :key="n" class="wd__tick" :class="{ 'is-quarter': n % 3 === 0 }" d="M100 20v8" :transform="`rotate(${n * 30} 100 100)`" />
          <!-- The hours ahead, as light on the rim: a circle measured in 12 hours, starting at London's time -->
          <circle class="wd__ahead" :class="{ 'is-none': c.hour === c.from }" cx="100" cy="100" r="92" pathLength="12" :style="{ strokeDasharray: `${c.hour - c.from} 12` }" :transform="`rotate(${c.from * 30 - 90} 100 100)`" />
          <path class="wd__hand wd__hand--hour" d="M100 100V58" />
          <path class="wd__hand wd__hand--min" d="M100 100V36" />
          <circle class="wd__pin" cx="100" cy="100" r="6" />
        </svg>
        <figcaption>
          <span class="wd__place">{{ c.place }}</span>
          <span class="mono wd__time">{{ c.time }}</span>
        </figcaption>
      </figure>
    </div>
  </div>
</template>

<style scoped>
.wd { display: grid; grid-template-columns: 1fr 1.3fr; gap: 40px 64px; align-items: center; }
.wd__text { display: flex; flex-direction: column; gap: 32px; min-width: 0; }
.wd__rows { margin: 0; padding: 0; list-style: none; border-top: 1px solid var(--line-mid); }
.wd__rows li { border-bottom: 1px solid var(--line-mid); }

/* A season: its name and times on one line, the difference under them. The picked one has a lit tube on its edge. */
.wd__row {
  all: unset; box-sizing: border-box; position: relative; width: 100%; cursor: pointer; padding: 18px 0 18px 20px;
  display: grid; grid-template-columns: 1fr auto; gap: 4px 20px; align-items: baseline;
  color: var(--muted); transition: color var(--dur-quick) var(--ease-out);
}
.wd__row::before {
  content: ''; position: absolute; left: 2px; top: 20px; bottom: 20px; width: 3px; border-radius: var(--r-pill);
  background: var(--tube-core); box-shadow: var(--tube); opacity: 0; transition: opacity var(--dur-glow) var(--ease-out);
}
.wd__row[aria-pressed='true'], .wd__row:focus-visible { color: var(--white); }
.wd__row[aria-pressed='true']::before { opacity: 1; }
.wd__row:focus-visible { outline: 2px solid var(--white); outline-offset: 2px; border-radius: var(--radius); }
@media (hover: hover) { .wd__row:hover { color: var(--white); } }
.wd__season, .wd__times { font-weight: 800; font-size: var(--fs-lead); line-height: 1.3; }
.wd__times { display: inline-flex; align-items: center; gap: 8px; white-space: nowrap; }
.wd__times svg { width: 15px; height: 12px; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
.wd__note { grid-column: 1 / -1; font-size: 15px; line-height: 1.5; }

.wd__clocks { display: grid; grid-template-columns: repeat(2, minmax(0, 250px)); justify-content: end; gap: clamp(24px, 4vw, 56px); }
.wd__clock { margin: 0; display: flex; flex-direction: column; gap: 18px; text-align: center; }
.wd__clock svg { display: block; width: 100%; height: auto; overflow: visible; }
.wd__clock svg * { fill: none; stroke: var(--white); stroke-linecap: round; }
.wd__clock .wd__face { stroke-width: 4; }
.wd__clock .wd__tick { stroke-width: 2.5; stroke: var(--grey); }
.wd__clock .wd__tick.is-quarter { stroke-width: 4; stroke: var(--white); }
.wd__clock .wd__hand { transform-box: view-box; transform-origin: 50% 50%; }
.wd__clock .wd__hand--hour { stroke-width: 7; transform: rotate(calc(var(--h) * 30deg)); transition: transform var(--dur-reveal) var(--ease-snap); }
.wd__clock .wd__hand--min { stroke-width: 4; }
.wd__clock .wd__pin { fill: var(--white); stroke: none; }
.wd__clock .wd__ahead { stroke: var(--tube-core); stroke-width: 5; filter: var(--glow-icon); transition: stroke-dasharray var(--dur-reveal) var(--ease-snap); }
.wd__clock .wd__ahead.is-none { display: none; }
/* The hands start at 12 and turn to the hour as the section scrolls in */
.rv-ready [data-rv]:not([data-in]) .wd__hand--hour { transform: rotate(0deg); }
figcaption { display: flex; flex-direction: column; gap: 6px; }
.wd__place { font-size: 12px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted); }
.wd__time { font-size: var(--fs-figure); line-height: 1; }

@media (max-width: 960px) {
  .wd { grid-template-columns: 1fr; }
  .wd__clocks { justify-content: start; }
}
@media (prefers-reduced-motion: reduce) { .wd__clock .wd__hand--hour, .wd__clock .wd__ahead, .wd__row, .wd__row::before { transition: none; } }
</style>
