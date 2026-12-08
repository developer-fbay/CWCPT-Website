<script setup lang="ts">
import type { Answer } from '~/data/types'

/** The mark beside an answer in a panel table: yes (solid tick), extra (plus) or no (cross). Decoration: the words say it. */
defineProps<{ kind: NonNullable<Answer['mark']> }>()
const paths = { yes: 'M6.5 11.4l3.1 3.1 5.9-6.4', extra: 'M11 6.5v9M6.5 11h9', no: 'M7.8 7.8l6.4 6.4M14.2 7.8l-6.4 6.4' }
</script>

<template>
  <svg class="ptab__mark" :class="`is-${kind}`" viewBox="0 0 22 22" aria-hidden="true">
    <circle cx="11" cy="11" r="10" />
    <path :d="paths[kind]" />
  </svg>
</template>
