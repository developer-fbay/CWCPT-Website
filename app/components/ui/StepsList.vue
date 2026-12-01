<script setup lang="ts">
/** Numbered steps under a thick rule. `cards`: each step in a thin-outlined card, three across (HomeBW, "How moving
 * in works", 2026-12-01). */
defineProps<{ steps: { title: string; text?: string }[]; cards?: boolean }>()
</script>

<template>
  <ol class="steps" :class="{ 'steps--cards': cards }">
    <li v-for="(s, i) in steps" :key="s.title" class="step r-item" :style="{ '--i': i }">
      <span class="mono step-n" aria-hidden="true">{{ i + 1 }}</span>
      <h3 class="mono" :class="cards ? 'steps__card-h' : 'h3'">{{ s.title }}</h3>
      <p v-if="s.text" class="steps__text">{{ s.text }}</p>
    </li>
  </ol>
</template>

<style scoped>
.steps__text { font-size: 15px; line-height: 1.55; opacity: 0.8; }
.steps--cards { grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 16px; }
/* Compact (Jesse, 2026-12-01: "a bit smaller"): numerals at the H3 size, tighter padding, small card text */
.steps--cards .step { gap: 10px; padding: 22px 24px; border: 1px solid var(--line-mid); border-radius: var(--radius); }
.steps--cards .step-n { font-size: var(--fs-h3); }
.steps--cards .steps__text { font-size: 14px; }
.steps__card-h { font-size: var(--fs-card); }
</style>
