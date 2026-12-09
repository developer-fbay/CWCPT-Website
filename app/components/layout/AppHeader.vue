<script setup lang="ts">
import { tourHref } from '~/data/tour'
import { mainNav, site } from '~/data/site'

/**
 * White logo, white links whose underline draws in, one white button. On phones the menu is a full black
 * screen of heavy links: it wipes down from the header (420ms snap), the links rise 70ms apart, the button
 * comes last, and the current page carries the lit full stop. Closing is one 280ms wipe up.
 * Keyboard: opening moves focus to the first link, Tab stays inside the open menu, Escape closes it and returns
 * focus to the burger. A page picked in the menu opens under it, at its top, and the menu wipes away once it is in,
 * so the old page never shows again and nothing jumps; the page already open just closes the menu (2026-12-09).
 * The page behind is inert while the menu is open, so screen readers stay in the menu: set once
 * the wipe has finished and cleared once the closing wipe has, because making the whole page inert costs a phone
 * 100 to 200ms and froze the wipes halfway (2026-12-09).
 */
const open = ref(false)
const route = useRoute()
const burger = ref<HTMLButtonElement | null>(null)
const menu = ref<HTMLElement | null>(null)
const nuxtApp = useNuxtApp()
let fallback: ReturnType<typeof setTimeout> | undefined
watch(() => route.fullPath, () => {
  if (!open.value) return
  // To the top under the menu, while it still covers the screen; the menu goes once the new page is in
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  clearTimeout(fallback)
  fallback = setTimeout(() => { open.value = false }, 2000) // in case the page never says it has finished
})
const offFinish = nuxtApp.hook('page:finish', () => {
  if (!open.value) return
  clearTimeout(fallback)
  requestAnimationFrame(() => { open.value = false })
})
watch(open, (v) => {
  if (!import.meta.client) return
  document.documentElement.style.overflow = v ? 'hidden' : ''
  // preventScroll: the link is still below its mask, rising, and focus scrolled the mask to it. Safari kept that
  // scroll, so Offices rose out of sight and came back at the end (2026-12-09)
  if (v) nextTick(() => menu.value?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true }))
})
function setInert(v: boolean) {
  for (const el of [document.getElementById('main'), document.querySelector('footer')]) if (el) el.inert = v
}
const isCurrent = (to: string) => route.path === to.split('#')[0]!.split('?')[0]

function close() {
  open.value = false
  nextTick(() => burger.value?.focus())
}
function onKey(e: KeyboardEvent) {
  if (!open.value) return
  if (e.key === 'Escape') return close()
  if (e.key !== 'Tab' || !menu.value || !burger.value) return
  // Keep Tab inside the burger and the menu
  const items = [burger.value, ...menu.value.querySelectorAll<HTMLElement>('a, button')]
  const i = items.indexOf(document.activeElement as HTMLElement)
  if (e.shiftKey && i <= 0) { e.preventDefault(); items[items.length - 1]!.focus() }
  else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); items[0]!.focus() }
}
onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKey)
  offFinish()
  clearTimeout(fallback)
})
</script>

<template>
  <header class="hdr">
    <div class="wrap hdr__inner">
      <NuxtLink to="/" class="logo" aria-label="Co Work Cape Town home">
        <img :src="site.logo.light.src" :width="site.logo.light.width" :height="site.logo.light.height" :alt="site.name" fetchpriority="high">
      </NuxtLink>

      <nav class="nav nav-desk" aria-label="Main">
        <NuxtLink v-for="item in mainNav" :key="item.label" :to="item.to">{{ item.label }}</NuxtLink>
      </nav>
      <Btn :to="tourHref" class="hdr__btn" cta="header_book_tour">Book a tour</Btn>

      <button ref="burger" class="burger" type="button" :aria-expanded="open" aria-controls="mobile-menu" :aria-label="open ? 'Close menu' : 'Open menu'" @click="open = !open">
        <span /><span />
      </button>
    </div>

    <!-- The opening lasts until the last link has risen (120ms + 5 x 70ms + 760ms), so the page turns inert only when
         nothing is moving; the closing wipe is 280ms -->
    <Transition name="menu" :duration="{ enter: 1250, leave: 300 }" @after-enter="setInert(true)" @after-leave="setInert(false)">
      <div v-if="open" id="mobile-menu" ref="menu" class="menu">
        <nav class="menu__nav" aria-label="Main">
          <span v-for="(item, i) in mainNav" :key="item.label" class="mask">
            <NuxtLink :to="item.to" class="mono menu__link" :style="{ '--i': i }" @click="isCurrent(item.to) && (open = false)">
              {{ item.label }}<span v-if="isCurrent(item.to)" class="dot">.</span>
            </NuxtLink>
          </span>
        </nav>
        <div class="menu__foot" :style="{ '--i': mainNav.length }">
          <Btn :to="tourHref" cta="menu_book_tour">Book a tour</Btn>
          <a :href="`mailto:${site.email}`" class="menu__mail">{{ site.email }}</a>
        </div>
      </div>
    </Transition>
  </header>
</template>

<style scoped>
/* Solid black, no see-through blur: phones (Safari above all) flickered a blurred sticky bar over the video, the
   moving reviews and the reveals as they scrolled under it (2026-12-09) */
.hdr { position: sticky; top: 0; z-index: 50; background: var(--black); border-bottom: 1px solid #1c1c1c; }
.hdr__inner { display: flex; align-items: center; justify-content: space-between; gap: 32px; min-height: calc(var(--header-h) - 1px); padding-block: 12px; }
.logo { display: block; flex: none; line-height: 0; }
.logo img { height: 44px; width: auto; }
.nav-desk { display: flex; gap: 28px; }
.burger { display: none; }

@media (max-width: 1080px) {
  .nav-desk, .hdr__btn { display: none; }
  .logo img { height: 42px; }
  .burger {
    all: unset; position: relative; display: block; width: 44px; height: 44px; cursor: pointer;
  }
  .burger:focus-visible { box-shadow: var(--tube); border-radius: var(--radius-sm); }
  .burger span {
    position: absolute; left: 8px; width: 28px; height: 3px; background: var(--white);
    transition: transform var(--dur-grow) var(--ease-snap), top var(--dur-grow) var(--ease-snap);
  }
  .burger span:first-child { top: 16px; }
  .burger span:last-child { top: 25px; }
  .burger[aria-expanded='true'] span:first-child { top: 21px; transform: rotate(45deg); }
  .burger[aria-expanded='true'] span:last-child { top: 21px; transform: rotate(-45deg); }
}

.menu {
  position: fixed; inset: var(--header-h) 0 0; z-index: 49; background: var(--black);
  display: flex; flex-direction: column; justify-content: space-between; gap: 32px;
  padding: 24px var(--gutter) 40px; overflow-y: auto;
}
.menu__nav { display: flex; flex-direction: column; gap: 4px; }
/* Sized to the screen so the longest word, INTERNATIONAL (about 10 times the font size), always fits on its line
   instead of breaking in the middle (2026-12-09) */
.menu__link { display: block; font-size: clamp(26px, calc((100vw - 2 * var(--gutter)) / 10.4), 48px); text-decoration: none; padding: 8px 0; }
.menu__foot { display: flex; flex-direction: column; align-items: flex-start; gap: 18px; }
.menu__mail { font-weight: 800; }

/* Wipe down 420ms; links rise 70ms apart; the button last. Close: one 280ms wipe up, its own keyframes so it moves at
   once (the opening run backwards started slowly, then snapped shut) */
.menu-enter-active { animation: wipe-down var(--dur-panel) var(--ease-snap) both; }
.menu-enter-active .menu__link { animation: rise var(--dur-reveal) var(--ease-snap) calc(120ms + var(--i) * 70ms) both; }
.menu-enter-active .menu__foot { animation: fadeup 520ms var(--ease-out) calc(120ms + var(--i) * 70ms) both; }
.menu-leave-active { animation: wipe-up var(--dur-grow) var(--ease-snap) both; }
@keyframes wipe-down { from { clip-path: inset(0 0 100% 0) } to { clip-path: inset(0 0 0 0) } }
@keyframes wipe-up { from { clip-path: inset(0 0 0 0) } to { clip-path: inset(0 0 100% 0) } }
</style>
