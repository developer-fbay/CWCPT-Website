<script setup lang="ts">
/**
 * The Google map, loaded only when someone asks for it: until then nothing is fetched from Google (faster, and
 * no Google cookies before consent). Shown in black and white to sit in the design. Always offers the link out.
 * With `place`, the waiting state is the drawn map from the HomeBW board (2026-12-01): dark streets, a lit pin and
 * a small card with the place and "Show the map". Without it, a darkened photo of the entrance.
 */
defineProps<{ src: string; link: string; title?: string; place?: { name: string; line: string } }>()
const shown = ref(false)
</script>

<template>
  <div class="map" :class="{ 'map--drawn': place }">
    <iframe
      v-if="shown"
      class="map__frame"
      :src="src"
      :title="title ?? 'Map of Wembley Square, Gardens, Cape Town'"
      loading="lazy"
      referrerpolicy="no-referrer-when-downgrade"
      allowfullscreen
    />
    <div v-else-if="place" class="map__facade">
      <svg class="map__lines" viewBox="0 0 640 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
        <path d="M-20 300 L240 190 L660 230" />
        <path d="M120 -20 L210 440" />
        <path d="M380 -20 L330 440" />
        <path d="M-20 90 L660 140" />
        <path d="M520 -20 L600 440" />
        <path class="major" d="M-20 360 C180 300 360 330 660 280" />
      </svg>
      <span class="map__pin" aria-hidden="true" />
      <div class="map__card">
        <b>{{ place.name }}</b>
        <span class="map__line">{{ place.line }}</span>
        <button type="button" class="btn btn-white map__show" @click="shown = true">Show the map</button>
        <a :href="link" class="tlink tlink-light map__out" target="_blank" rel="noopener">Open in Google Maps
          <span class="arr" aria-hidden="true"><svg viewBox="0 0 16 12"><path d="M1 6h13M9 1l5 5-5 5" /></svg></span>
        </a>
      </div>
    </div>
    <div v-else class="map__facade">
      <img src="/images/photos/entrance-2-5563-800.webp" alt="" width="800" height="600" loading="lazy" decoding="async">
      <div class="map__cta">
        <button type="button" class="btn btn-white" @click="shown = true">Show the map</button>
        <a :href="link" class="tlink tlink-light" target="_blank" rel="noopener">Open in Google Maps
          <span class="arr" aria-hidden="true"><svg viewBox="0 0 16 12"><path d="M1 6h13M9 1l5 5-5 5" /></svg></span>
        </a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.map { position: relative; aspect-ratio: 3 / 2; border-radius: var(--radius); overflow: hidden; background: var(--line-dark); }
.map__frame { width: 100%; height: 100%; border: 0; filter: grayscale(1) invert(0.92) contrast(0.9); }
.map__facade { position: absolute; inset: 0; }
.map__facade img { width: 100%; height: 100%; object-fit: cover; filter: grayscale(1) brightness(0.45); }
.map__cta { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; color: var(--white); }

/* The drawn map: dark streets, one lit pin (a light, so pink only as glow), the place on a small card */
.map--drawn { aspect-ratio: 16 / 10; background: color-mix(in srgb, var(--white) 5%, var(--black)); border: 1px solid var(--line-mid); }
.map__lines { position: absolute; inset: 0; width: 100%; height: 100%; }
.map__lines path { fill: none; stroke: var(--line-dark); stroke-width: 10; stroke-linecap: round; }
.map__lines path.major { stroke: var(--line-strong); stroke-width: 16; }
.map__pin {
  position: absolute; left: 52%; top: 44%; width: 18px; height: 18px; border-radius: var(--r-circle);
  background: var(--white); box-shadow: var(--tube); translate: -50% -50%;
}
.map__card {
  position: absolute; left: 24px; bottom: 24px; display: flex; flex-direction: column; align-items: flex-start; gap: 2px;
  padding: 18px 20px; border-radius: var(--radius); border: 1px solid var(--line-mid);
  background: color-mix(in srgb, var(--black) 75%, transparent); color: var(--white);
}
.map__line { font-size: 13px; color: var(--grey); }
.map__show { margin-top: 10px; }
.map__out { margin-top: 10px; font-size: 14px; }
@media (max-width: 560px) { .map__card { left: 14px; right: 14px; bottom: 14px; } }
</style>
