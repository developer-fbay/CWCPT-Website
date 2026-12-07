<script setup lang="ts">
import { Comment } from 'vue'

/**
 * Top of every inner page, in the logo's layout: a photo square crossed by the white mountain line on the left,
 * breadcrumbs, the heavy H1 ending in a lit full stop, lead text, buttons and the Google rating on the right.
 * Slots: default (lead), `actions`, `after` (anything under the buttons). `compactMobile` drops the photo square
 * on phones and tablets, so a page whose job is below the hero (Contact) gets there sooner. `framed`: the photo in
 * a thick white frame with the logo's white square and black mountain line on its bottom-left corner (LogoSections
 * board, 02-design-system "No strip light frames on photos"). `:corner="false"` leaves the square off: just the
 * framed photo (Offices and Meeting rooms, Jesse, 2026-12-01). `small`: a smaller photo and less space, so the form
 * shows sooner (Contact, Nicayla's CONTACT-04).
 */
const slots = useSlots()
// A lead slot whose only child is switched off (v-if) renders nothing, so it leaves no gap
const hasLead = computed(() => !!slots.default?.().some((v) => v.type !== Comment))
withDefaults(
  defineProps<{
    title: string
    crumbs: { label: string; to?: string }[]
    image?: { src: string; alt: string; srcset?: string }
    rating?: boolean
    compactMobile?: boolean
    framed?: boolean
    small?: boolean
    /** With `framed`: the logo's square on the frame's corner (default) or not */
    corner?: boolean
  }>(),
  {
    corner: true,
    image: () => ({
      src: '/images/hero/home-hero-poster-960.webp',
      srcset: '/images/hero/home-hero-poster-960.webp 960w, /images/hero/home-hero-poster-1920.webp 1920w',
      alt: "Lion's Head and Table Mountain at dusk",
    }),
  },
)
</script>

<template>
  <section class="ph" :class="{ 'ph--compact': compactMobile, 'ph--small': small, 'ph--framed': framed, 'ph--cornered': framed && corner }" data-rv>
    <div class="wrap ph__grid">
      <!-- The photo rises in inside the frame; the frame and its corner square fade in whole (a clip on the frame
           would cut off the square, which sticks out past it) -->
      <div v-if="framed" class="ph__frame r-body">
        <div class="ph__photo r-media">
          <img :src="image.src" :srcset="image.srcset" sizes="(max-width: 960px) 90vw, 400px" :alt="image.alt" width="400" height="400" fetchpriority="high">
        </div>
        <span v-if="corner" class="ph__corner" aria-hidden="true"><span class="line-mask ph__corner-line" /></span>
      </div>
      <div v-else class="ph__sq r-media">
        <img :src="image.src" :srcset="image.srcset" sizes="(max-width: 960px) 90vw, 400px" :alt="image.alt" width="400" height="400" fetchpriority="high">
        <div class="line-mask ph__line" aria-hidden="true" />
      </div>
      <div class="ph__text">
        <nav class="crumbs r-label" aria-label="Breadcrumb">
          <template v-for="(c, i) in crumbs" :key="c.label">
            <NuxtLink v-if="c.to" :to="c.to">{{ c.label }}</NuxtLink>
            <span v-else aria-current="page">{{ c.label }}</span>
            <span v-if="i < crumbs.length - 1" aria-hidden="true">/</span>
          </template>
        </nav>
        <h1 class="mono h1"><span class="mask"><span>{{ title }}<span class="dot">.</span></span></span></h1>
        <div v-if="hasLead" class="lead muted ph__lead r-body"><slot /></div>
        <div v-if="$slots.actions" class="row r-btns"><slot name="actions" /></div>
        <Rating v-if="rating" class="r-btns" :link="{ label: 'Read them', to: '/about#reviews' }" />
        <slot name="after" />
      </div>
    </div>
  </section>
</template>

<style scoped>
/* The whole hero fits a laptop screen at 125% scaling: the square follows the window's height as well */
.ph { padding: clamp(28px, 6vh, 64px) 0 clamp(48px, 7vw, 88px); }
.ph__grid { display: grid; grid-template-columns: minmax(0, min(400px, calc(100vh - var(--header-h) - 110px))) 1fr; gap: clamp(32px, 5vw, 64px); align-items: center; }
.ph__sq { position: relative; aspect-ratio: 1 / 1; overflow: hidden; background: #111111; }
.ph__sq img { width: 100%; height: 100%; object-fit: cover; }
.ph__line { position: absolute; left: -0.5%; top: 0.5%; width: 101%; height: 101%; }
.ph__text { display: flex; flex-direction: column; gap: clamp(14px, 2.6vh, 20px); min-width: 0; }
.ph__lead { display: flex; flex-direction: column; gap: 14px; max-width: 640px; }
/* Framed: a thick white frame (soft outside; the photo square inside, as the frame is wider than the corner
   radius), and the logo's square on the bottom-left corner, sticking out past the frame. Never rounded: it is the
   logo's square. */
.ph__frame { position: relative; aspect-ratio: 1 / 1; padding: 14px; border-radius: var(--radius); background: var(--white); }
.ph__photo { width: 100%; height: 100%; overflow: hidden; background: var(--line-dark); }
.ph__photo img { width: 100%; height: 100%; object-fit: cover; }
.ph__corner { position: absolute; left: -6%; bottom: -6%; width: 25%; aspect-ratio: 1 / 1; overflow: hidden; background: var(--white); }
.ph__corner-line { position: absolute; left: -2%; top: 2%; width: 104%; height: 104%; background-color: var(--black); }
.ph--small { padding: clamp(20px, 4vh, 40px) 0 clamp(24px, 3vw, 40px); }
@media (min-width: 961px) { .ph--small .ph__grid { grid-template-columns: minmax(0, min(280px, calc(100vh - var(--header-h) - 110px))) 1fr; } }
@media (max-width: 960px) {
  .ph__grid { grid-template-columns: 1fr; }
  .ph__sq { max-width: 420px; }
  .ph--compact .ph__sq, .ph--compact .ph__frame { display: none; }
  /* The corner square stays inside the page margin on narrow screens */
  .ph__frame { max-width: 420px; }
  /* Room for the corner square to stick out, inside the page margin */
  .ph--cornered .ph__frame { margin: 0 0 6% 6%; }
}
</style>
