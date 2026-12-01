<script setup lang="ts">
/**
 * A dummy Calendly booking for previewing the tour popup before its link is set (tour.ts, ?tourpreview): Calendly's
 * inline layout (the event details on the left, a month of days, then the times for the picked day) drawn as grey
 * shapes, with a small label so nobody mistakes it for the real thing. No real dates, times or wording. Pick a day
 * to see the times column appear, as it does in Calendly.
 */
const days = Array.from({ length: 35 }, (_, i) => i)
const open = new Set([9, 10, 11, 12, 16, 17, 18, 19, 23, 24, 25, 26, 30, 31])
const picked = ref<number | null>(null)
</script>

<template>
  <div class="cpv" :class="{ 'cpv--picked': picked !== null }" role="img" aria-label="Preview of the Calendly booking">
    <div class="cpv__side">
      <span class="cpv__avatar" />
      <span class="cpv__bar cpv__bar--s" />
      <span class="cpv__bar cpv__bar--l" />
      <span class="cpv__row"><span class="cpv__dot" /><span class="cpv__bar cpv__bar--m" /></span>
      <span class="cpv__row"><span class="cpv__dot" /><span class="cpv__bar cpv__bar--m" /></span>
    </div>
    <div class="cpv__cal">
      <span class="cpv__bar cpv__bar--title" />
      <div class="cpv__month"><span class="cpv__bar cpv__bar--s" /><span class="cpv__arrows"><span /><span /></span></div>
      <div class="cpv__days">
        <button
          v-for="d in days"
          :key="d"
          type="button"
          class="cpv__day"
          :class="{ 'is-open': open.has(d), 'is-picked': picked === d }"
          :disabled="!open.has(d)"
          :aria-label="open.has(d) ? 'A day with free times' : undefined"
          tabindex="-1"
          @click="picked = d"
        />
      </div>
    </div>
    <div class="cpv__times">
      <span class="cpv__bar cpv__bar--m" />
      <span v-for="t in 6" :key="t" class="cpv__time" />
    </div>
    <span class="cpv__tag">Preview: the Calendly booking goes here</span>
  </div>
</template>

<style scoped>
/* Calendly's colours are its own (white, with a blue for free days); the preview keeps to the site's greys */
.cpv { position: relative; display: grid; grid-template-columns: 0.9fr 1.4fr; height: 100%; background: var(--white); color: var(--black); }
.cpv--picked { grid-template-columns: 0.9fr 1.4fr 0.7fr; }
.cpv__side, .cpv__cal, .cpv__times { display: flex; flex-direction: column; gap: 14px; padding: 36px 32px; }
.cpv__side { border-right: 1px solid var(--line-light); }
.cpv__avatar { width: 64px; height: 64px; border-radius: var(--r-circle); background: var(--line-light); }
.cpv__bar { display: block; height: 14px; border-radius: var(--r-pill); background: var(--line-light); }
.cpv__bar--s { width: 40%; }
.cpv__bar--m { width: 70%; }
.cpv__bar--l { width: 85%; height: 28px; }
.cpv__bar--title { width: 55%; height: 20px; }
.cpv__row { display: flex; align-items: center; gap: 10px; }
.cpv__dot { flex: none; width: 18px; height: 18px; border-radius: var(--r-circle); background: var(--line-light); }
.cpv__month { display: flex; justify-content: space-between; align-items: center; margin-top: 10px; }
.cpv__month .cpv__bar { width: 30%; }
.cpv__arrows { display: flex; gap: 10px; }
.cpv__arrows span { width: 28px; height: 28px; border-radius: var(--r-circle); background: var(--line-light); }
.cpv__days { display: grid; grid-template-columns: repeat(7, 1fr); gap: 8px; }
.cpv__day { aspect-ratio: 1 / 1; max-width: 46px; padding: 0; border: 0; border-radius: var(--r-circle); background: color-mix(in srgb, var(--line-light) 40%, var(--white)); }
.cpv__day.is-open { background: var(--line-light); cursor: pointer; }
.cpv__day.is-open:hover { background: color-mix(in srgb, var(--black) 18%, var(--white)); }
.cpv__day.is-picked { background: var(--black); }
.cpv__times { display: none; border-left: 1px solid var(--line-light); }
.cpv--picked .cpv__times { display: flex; }
.cpv__time { display: block; height: 46px; border: 1px solid var(--line-light); border-radius: var(--radius); }
.cpv__tag {
  position: absolute; right: 16px; bottom: 16px; padding: 6px 12px; border: 1px solid var(--line-light); border-radius: var(--r-pill);
  background: var(--white); color: var(--muted-dark); font-size: 11px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase;
}
@media (max-width: 760px) {
  .cpv, .cpv--picked { grid-template-columns: 1fr; height: auto; min-height: 100%; }
  .cpv__side { border-right: 0; border-bottom: 1px solid var(--line-light); padding-bottom: 20px; }
  .cpv__times { border-left: 0; padding-bottom: 64px; }
}
</style>
