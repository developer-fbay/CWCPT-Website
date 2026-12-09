<script setup lang="ts">
import { hero } from '~/data/home'

/**
 * Home hero, E + I from the HeroLetters board. Left, on black: the H1 (the keyword line, styled small like the
 * location line: decided 2026-11-18), then "Co Work / Cape Town." cut out of the black so the view shows
 * through the letters (the poster still), the lit full stop, "is Lekker" straight under the name, the intro, the
 * button, and the rating beside it (Jesse, 2026-12-09; was under it, Codi's homepage task, 1 Dec).
 * Right: the hero video plays inside a big version of the logo's block, darkened, with the white mountain
 * line over it, and the 24/7 card on its corner.
 */
</script>

<template>
  <section class="hh" data-rv>
    <div class="wrap hh__grid">
      <div class="hh__text">
        <h1 class="badge r-label">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 21s-7-6.5-7-11.5a7 7 0 0 1 14 0C19 14.5 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" />
          </svg>
          {{ hero.h1 }}
        </h1>
        <p class="mono hh__name">
          <span v-for="(line, i) in hero.nameLines" :key="line" class="mask">
            <span class="see" :style="{ '--l': i, backgroundSize: `100% ${hero.nameLines.length * 100}%`, backgroundPosition: `0 ${hero.nameLines.length > 1 ? (i / (hero.nameLines.length - 1)) * 100 : 0}%` }">{{ line }}<span v-if="i === hero.nameLines.length - 1" class="dot">.</span></span>
          </span>
        </p>
        <p class="hh__rot r-body"><span class="hh__is">{{ hero.rotatingPrefix }}</span><RotatingWords :words="hero.rotatingWords" /></p>
        <p v-if="filled(hero.intro)" class="lead muted hh__intro r-body">{{ hero.intro }}</p>
        <div class="row r-btns hh__btns">
          <Btn v-for="a in hero.actions" :key="a.label" :to="a.to" :variant="a.variant" :cta="a.cta">{{ a.label }}</Btn>
          <Rating />
        </div>
      </div>

      <div class="hh__art">
        <div class="hh__block r-media" role="img" :aria-label="hero.video.label">
          <!-- The 16:9 still covers a square of up to 540px, so it is drawn 16/9 as wide as the square -->
          <BackgroundVideo :vimeo-id="hero.video.vimeoId" :poster="hero.video.poster" :jumps="hero.video.jumps" sizes="(max-width: 600px) 164vw, 960px" />
          <div class="hh__shade" />
          <div class="line-mask hh__line" aria-hidden="true" />
        </div>
        <div class="card-w lift hh__card r-item" style="--i: 2">
          <span class="label">{{ hero.card.label }}</span>
          <span class="mono hh__card-v">{{ hero.card.value }}</span>
          <span class="muted-dark hh__card-n">{{ hero.card.note }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* The whole hero fits a laptop screen at 125% scaling: sizes follow the window's height as well as its width */
.hh { padding: clamp(28px, 6vh, 64px) 0 clamp(56px, 8vw, 96px); }
.hh__grid { display: grid; grid-template-columns: 1.1fr 1fr; gap: 40px; align-items: center; }
.hh__text { --hh-gap: clamp(14px, 2.4vh, 24px); display: flex; flex-direction: column; gap: var(--hh-gap); min-width: 0; container-type: inline-size; }

/* The H1: the keyword line, set small like the location line (no dash before it: Jesse, 2026-11-20) */
.badge { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 12px 14px; font-size: 13px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase; line-height: 1.4; }

/* The name, cut out of the black so the view shows through. "CAPE TOWN." is 7.44 times the font size wide, so the
   size never passes the column's width / 7.6 (laptops get about 77px, phones about 44px) */
.hh__name { font-size: min(var(--fs-display), 100cqi / 7.6); }
.see {
  color: transparent; -webkit-text-fill-color: transparent;
  -webkit-background-clip: text; background-clip: text;
  background-image: url('/images/hero/home-hero-poster-960.webp');
  background-repeat: no-repeat; white-space: nowrap;
}
.see .dot { -webkit-text-fill-color: var(--white); color: var(--white); }

/* "is Lekker" sits straight under the name, without the column's gap (Codi, 1 Dec: higher) */
.hh__rot { display: flex; align-items: baseline; gap: 18px; margin-top: calc(-1 * var(--hh-gap)); }
.hh__is { font-size: 26px; font-weight: 800; }
.hh__intro { max-width: 620px; }
/* The rating beside the button; on a phone too narrow for both it drops under it, the column's gap apart */
.hh__btns { gap: var(--hh-gap) 20px; }

/* The logo's block with the video and the mountain line */
.hh__art { position: relative; padding: 0 24px 24px 0; }
.hh__block { position: relative; aspect-ratio: 1 / 1; max-width: min(540px, calc(100vh - var(--header-h) - 110px)); margin-left: auto; overflow: hidden; background: #111111; }
.hh__shade { position: absolute; inset: 0; background: rgba(0, 0, 0, 0.28); }
.hh__line { position: absolute; left: -1.4%; top: 1.4%; width: 102.8%; height: 102.8%; }
.hh__card {
  position: absolute; right: 0; bottom: 0; padding: 18px 22px; display: flex; flex-direction: column; gap: 4px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
}
.hh__card .label { font-size: 11px; }
.hh__card-v { font-size: var(--fs-figure); }
.hh__card-n { font-size: 13px; }

/* Short laptop screens: a 1080p laptop at 150% scaling shows about 1280 x 600 */
@media (min-width: 961px) and (max-height: 640px) {
  .hh { padding-top: 20px; }
  .hh__text { --hh-gap: 12px; }
  .hh__intro { font-size: 16px; }
}

@media (max-width: 960px) {
  .hh__grid { grid-template-columns: 1fr; }
  .hh__block { margin-left: 0; }
}

/* Phones: a smaller gap and a slightly smaller rating keep it beside the button down to 375px wide (the button
   stays the system's size); narrower phones put it under the button */
@media (max-width: 480px) {
  .hh__btns { column-gap: 14px; }
  .hh__btns :deep(.rating) { gap: 8px; font-size: 14px; }
  .hh__btns :deep(.star) { width: 24px; height: 24px; }
}
</style>
