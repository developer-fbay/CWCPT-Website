<script setup lang="ts">
import { closingBand } from '~/data/site'

/**
 * The closing band from the design canvas: the logo's mountain line as a strip light, and "Book your desk." with
 * the two buttons. One per page, at the bottom. Props override the text.
 * Since 2026-12-01 (Michael's OFF-20: the line ran behind longer headings and paragraphs) the line and the words sit
 * in two columns on wide screens, so the line can never cross the text; on phones the words sit under it.
 */
const props = withDefaults(
  defineProps<{
    label?: string
    lines?: string[]
    /** A short line under the heading (from a page's approved copy) */
    text?: string
    actions?: { label: string; to: string; cta?: string; variant?: 'white' | 'ghost' }[]
    /** A text link under the buttons ("Email us" by default) */
    link?: { label: string; to: string; cta?: string }
    /** Keep each heading line whole on wide screens: the line art gives way to the words */
    whole?: boolean
  }>(),
  {},
)
const label = computed(() => props.label)
const lines = computed(() => props.lines ?? closingBand.lines)
const actions = computed(() => props.actions ?? closingBand.actions)
const link = computed(() => props.link)
</script>

<template>
  <section class="band" data-rv :aria-label="actions[0]?.label">
    <div class="band__inner" :class="{ 'is-whole': whole }">
      <div class="band__art"><StripLight shape="mountain" /></div>
      <div class="band__text">
        <p v-if="label" class="label r-label">{{ label }}</p>
        <h2 class="mono band__h">
          <span v-for="(line, i) in lines" :key="line" class="mask">
            <span :style="{ '--l': i }">{{ line }}<span v-if="i === lines.length - 1" class="dot">.</span></span>
          </span>
        </h2>
        <p v-if="text" class="lead muted band__p r-body">{{ text }}</p>
        <div class="row r-btns band__btns">
          <Btn v-for="a in actions" :key="a.label" :to="a.to" :variant="a.variant ?? 'white'" :cta="a.cta">{{ a.label }}</Btn>
        </div>
        <div v-if="link" class="r-btns"><TextLink :to="link.to" light :cta="link.cta">{{ link.label }}</TextLink></div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.band { position: relative; padding: 40px 0 clamp(32px, 5vh, 56px); overflow: hidden; }
/* Two columns: the line on the left (never taller than the screen allows), the words on the right, at its foot */
.band__inner {
  display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: clamp(24px, 4vw, 56px); align-items: end;
  max-width: var(--wrap); margin: 0 auto; padding-inline: var(--gutter);
}
.band__art { width: 100%; max-width: var(--band-max); }
.band__text { display: flex; flex-direction: column; gap: 22px; align-items: flex-end; text-align: right; min-width: 0; }
.band__h { font-size: var(--fs-band); text-wrap: balance; }
@media (min-width: 961px) {
  .is-whole { grid-template-columns: minmax(0, 1fr) max-content; }
  .is-whole .mask { white-space: nowrap; }
}
.band__btns { justify-content: flex-end; }
.band__p { max-width: 460px; }
@media (max-width: 960px) {
  .band__inner { grid-template-columns: 1fr; padding-inline: 0; }
  .band__text { padding: 0 var(--gutter) 16px; align-items: flex-start; text-align: left; }
  .band__btns { justify-content: flex-start; }
}
</style>
