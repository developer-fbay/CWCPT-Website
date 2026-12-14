<script setup lang="ts">
/**
 * The reasons as one strip drifting past (WhyBlack option A), each with the original site's glowing icon, which
 * stutters on hover. No rules above and below it, and it keeps moving under the pointer (Jesse, 2026-12-02). The
 * list runs twice so the loop is seamless; the second run is hidden from screen readers. Reduced motion: the strip
 * stands still and wraps, so every reason stays on screen. It can be dragged sideways to look through it
 * (useDragMarquee, 2026-12-14).
 */
defineProps<{ items: { icon: string; label: string }[] }>()
const root = ref<HTMLElement | null>(null)
useDragMarquee(root)
</script>

<template>
  <div ref="root" class="marq-wrap reasons">
    <ul class="marq reasons__track" data-copies="2">
      <template v-for="copy in 2" :key="copy">
        <li
          v-for="item in items"
          :key="`${copy}-${item.label}`"
          class="usp reasons__item"
          :aria-hidden="copy === 2 ? 'true' : undefined"
        >
          <img class="ic" :src="`/icons/${item.icon}.svg`" alt="" width="30" height="30">
          <p>{{ item.label }}</p>
        </li>
      </template>
    </ul>
  </div>
</template>

<style scoped>
.reasons { padding: 22px 0; }
.reasons__track { gap: 0; animation-duration: 45s; }
/* The marquees pause under the pointer (system.css); this one doesn't */
.reasons:hover .reasons__track { animation-play-state: running; }
.reasons__item { display: inline-flex; align-items: center; gap: 14px; padding: 0 40px; white-space: nowrap; }
.reasons__item p { font-size: 17px; font-weight: 800; font-stretch: 104%; line-height: 1.3; }

@media (prefers-reduced-motion: reduce) {
  .reasons__track { width: auto; flex-wrap: wrap; justify-content: center; row-gap: 18px; animation: none; }
  .reasons__item[aria-hidden='true'] { display: none; }
}
</style>
