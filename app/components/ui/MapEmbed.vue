<script setup lang="ts">
/**
 * The Google map of Wembley Square, embedded and showing straight away (Jesse, 2026-12-01: no "Show the map" or
 * "Open in Google Maps" buttons first). It loads as it comes near the screen (loading="lazy"), and is shown in black
 * and white to sit in the design. Google may set its cookies once it loads: the cookie notice should cover it.
 */
defineProps<{ src: string; title?: string }>()
</script>

<template>
  <div class="map">
    <iframe
      class="map__frame"
      :src="src"
      :title="title ?? 'Map of Wembley Square, Gardens, Cape Town'"
      loading="lazy"
      referrerpolicy="no-referrer-when-downgrade"
      allowfullscreen
    />
  </div>
</template>

<style scoped>
.map { position: relative; aspect-ratio: 3 / 2; border-radius: var(--radius); overflow: hidden; background: var(--line-dark); }
.map__frame { display: block; width: 100%; height: 100%; border: 0; filter: grayscale(1) invert(0.92) contrast(0.9); }
</style>
