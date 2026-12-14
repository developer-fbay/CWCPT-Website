<script setup lang="ts">
/**
 * A labelled field for the onboarding form: the label (with "(optional)" when it may be left empty), the control,
 * a hint and the error. The control goes in the slot, which hands it what to wire up:
 *   <FormField id="x" label="City" :error="errors.city" v-slot="f">
 *     <input :id="f.id" class="input" :aria-invalid="f.invalid" :aria-describedby="f.describedby">
 *   </FormField>
 */
const props = defineProps<{ id: string; label: string; optional?: string; hint?: string; error?: string }>()
const describedby = computed(() => [props.error && `${props.id}-err`, props.hint && `${props.id}-hint`].filter(Boolean).join(' ') || undefined)
</script>

<template>
  <div class="ff">
    <label :for="id" class="ff__label">{{ label }}<span v-if="optional"> {{ optional }}</span></label>
    <slot :id="id" :invalid="!!error" :describedby="describedby" />
    <p v-if="hint" :id="`${id}-hint`" class="ff__hint">{{ hint }}</p>
    <span v-if="error" :id="`${id}-err`" class="err">✕ {{ error }}</span>
  </div>
</template>

<style scoped>
.ff { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.ff__label { font-size: 13px; font-weight: 800; }
.ff__label span { font-weight: 500; color: var(--muted-dark); }
.ff__hint { margin: 0; font-size: 13px; line-height: 1.45; color: var(--muted-dark); }
</style>
