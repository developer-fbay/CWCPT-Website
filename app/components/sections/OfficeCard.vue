<script setup lang="ts">
import type { Office } from '~/data/offices'

/**
 * One office: photo (zooms inside its frame), heavy name, how many desks or people, and Check availability. Every
 * card the same, nothing else (Michael's OFF-09, OFF-10, 2026-12-01: no description, no tour link). No price (offices are quoted per office, SW-07) and no "Available" or "Let" (availability changes,
 * SW-15; Michael, 2026-12-01). `featured` = reversed (black with a white outline).
 */
defineProps<{ office: Office; featured?: boolean }>()
</script>

<template>
  <article :id="office.anchor" class="lift oc" :class="featured ? 'card-b' : 'card-w'">
    <div class="zoom oc__img">
      <img
        :src="office.image.src"
        :srcset="office.image.srcset"
        sizes="(max-width: 720px) 92vw, 380px"
        :alt="office.image.alt"
        width="800"
        height="600"
        loading="lazy"
        decoding="async"
      >
    </div>
    <div class="oc__body">
      <div class="oc__top">
        <h3 class="mono oc__name">{{ office.name }}</h3>
      </div>
      <dl class="dt">
        <dt>{{ office.sizeLabel }}</dt><dd>{{ office.size }}</dd>
      </dl>
      <div class="row oc__actions">
        <Btn :to="`/contact-us?for=office&ref=${office.anchor}`" :variant="featured ? 'white' : 'black'" sm :cta="`office_${office.anchor}_check_availability`">{{ office.quoteLabel }}</Btn>
      </div>
    </div>
  </article>
</template>

<style scoped>
.oc { display: flex; flex-direction: column; scroll-margin-top: calc(var(--header-h) + 24px); }
.oc__img { height: var(--card-img); border-radius: var(--radius); }
.oc__body { padding: 22px; display: flex; flex-direction: column; gap: 14px; flex: 1; }
.oc__top { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.oc__name { font-size: var(--fs-card); }
.oc__actions { margin-top: auto; }
.nowrap { white-space: nowrap; }
</style>
