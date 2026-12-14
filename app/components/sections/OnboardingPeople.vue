<script setup lang="ts">
import { onboardingFields, type OnboardingPerson } from '~/data/onboarding'

/**
 * Step 2 of the onboarding form: one entry per person, as blocks (every field laid out) or as a table (name, email
 * and mobile in the row; the emergency contact opens under it). Both show the same people, so switching loses
 * nothing. Phones always get the blocks: a five-column table doesn't fit. Field ids are the same in both views, so
 * OnboardingForm can move focus to the first problem whichever is showing. Errors are keyed `p0.name`, `p0.email`...
 */
const props = defineProps<{ people: OnboardingPerson[]; errors: Record<string, string>; narrow: boolean }>()
const emit = defineEmits<{ add: [] }>()
const F = onboardingFields.person
const V = onboardingFields.views

const view = ref<'blocks' | 'table'>('blocks')
const table = computed(() => view.value === 'table' && !props.narrow)

// Table rows whose emergency contact is open. A row with a problem in its emergency contact opens by itself.
const open = ref(new Set<number>())
const ecKeys = ['ecName', 'ecRelationship', 'ecContact'] as const
const ecProblem = (i: number) => ecKeys.some((k) => props.errors[`p${i}.${k}`])
const isOpen = (i: number) => open.value.has(i) || ecProblem(i)
function toggle(i: number) {
  const next = new Set(open.value)
  if (next.has(i)) next.delete(i)
  else next.add(i)
  open.value = next
}
const ecSummary = (p: OnboardingPerson) => (p.ecName.trim() ? [p.ecName, p.ecRelationship].filter((v) => v.trim()).join(', ') : V.add)
// In the table, the row's own problems sit on one line under it
const rowError = (i: number) => [...new Set((['name', 'email', 'mobile'] as const).map((k) => props.errors[`p${i}.${k}`]).filter(Boolean))].join(' · ')
const err = (i: number, k: keyof OnboardingPerson) => props.errors[`p${i}.${k}`]
const id = (i: number, k: keyof OnboardingPerson) => `ob-p${i}-${k}`
</script>

<template>
  <div class="obp">
    <div v-if="!narrow" class="tabs obp__tog" role="group" :aria-label="`${V.blocks} / ${V.table}`">
      <button type="button" class="tabbtn" :class="{ sel: !table }" :aria-pressed="!table" @click="view = 'blocks'">{{ V.blocks }}</button>
      <button type="button" class="tabbtn" :class="{ sel: table }" :aria-pressed="table" @click="view = 'table'">{{ V.table }}</button>
    </div>

    <!-- Blocks: one block per person -->
    <template v-if="!table">
      <div v-for="(p, i) in people" :key="i" class="obp__person">
        <h3 class="mono obp__title">{{ F.title }} {{ i + 1 }}</h3>
        <div class="obp__3">
          <FormField v-slot="f" :id="id(i, 'name')" :label="F.name.label" :error="err(i, 'name')">
            <input :id="f.id" v-model="p.name" class="input" maxlength="100" autocomplete="off" :placeholder="F.name.placeholder" :aria-invalid="f.invalid" :aria-describedby="f.describedby">
          </FormField>
          <FormField v-slot="f" :id="id(i, 'email')" :label="F.email.label" :error="err(i, 'email')">
            <input :id="f.id" v-model="p.email" type="email" class="input" maxlength="200" autocomplete="off" :placeholder="F.email.placeholder" :aria-invalid="f.invalid" :aria-describedby="f.describedby">
          </FormField>
          <FormField v-slot="f" :id="id(i, 'mobile')" :label="F.mobile.label" :error="err(i, 'mobile')">
            <input :id="f.id" v-model="p.mobile" type="tel" class="input" maxlength="40" autocomplete="off" :placeholder="F.mobile.placeholder" :aria-invalid="f.invalid" :aria-describedby="f.describedby">
          </FormField>
        </div>
        <p class="obp__sub2">{{ F.emergency }}</p>
        <div class="obp__3">
          <FormField v-slot="f" :id="id(i, 'ecName')" :label="F.ecName.label" :error="err(i, 'ecName')">
            <input :id="f.id" v-model="p.ecName" class="input" maxlength="100" autocomplete="off" :placeholder="F.ecName.placeholder" :aria-invalid="f.invalid" :aria-describedby="f.describedby">
          </FormField>
          <FormField v-slot="f" :id="id(i, 'ecRelationship')" :label="F.ecRelationship.label" :error="err(i, 'ecRelationship')">
            <input :id="f.id" v-model="p.ecRelationship" class="input" maxlength="60" autocomplete="off" :placeholder="F.ecRelationship.placeholder" :aria-invalid="f.invalid" :aria-describedby="f.describedby">
          </FormField>
          <FormField v-slot="f" :id="id(i, 'ecContact')" :label="F.ecContact.label" :error="err(i, 'ecContact')">
            <input :id="f.id" v-model="p.ecContact" type="tel" class="input" maxlength="40" autocomplete="off" :placeholder="F.ecContact.placeholder" :aria-invalid="f.invalid" :aria-describedby="f.describedby">
          </FormField>
        </div>
      </div>
    </template>

    <!-- Table: one row per person; the emergency contact opens under its row -->
    <table v-else class="obt">
      <thead>
        <tr>
          <th scope="col"><span class="sr-only">{{ F.title }}</span></th>
          <th scope="col">{{ F.name.label }}</th>
          <th scope="col">{{ F.email.label }}</th>
          <th scope="col">{{ F.mobile.label }}</th>
          <th scope="col">{{ F.emergency }}</th>
        </tr>
      </thead>
      <tbody>
        <template v-for="(p, i) in people" :key="i">
          <tr class="obt__row" :class="{ 'is-open': isOpen(i) }">
            <td class="obt__n">{{ i + 1 }}</td>
            <td>
              <input :id="id(i, 'name')" v-model="p.name" class="obt__cell" maxlength="100" autocomplete="off" :placeholder="F.name.placeholder" :aria-label="`${F.name.label}, ${F.title} ${i + 1}`" :aria-invalid="!!err(i, 'name')" :aria-describedby="rowError(i) ? `ob-row-${i}-err` : undefined">
            </td>
            <td>
              <input :id="id(i, 'email')" v-model="p.email" type="email" class="obt__cell" maxlength="200" autocomplete="off" :placeholder="F.email.placeholder" :aria-label="`${F.email.label}, ${F.title} ${i + 1}`" :aria-invalid="!!err(i, 'email')" :aria-describedby="rowError(i) ? `ob-row-${i}-err` : undefined">
            </td>
            <td>
              <input :id="id(i, 'mobile')" v-model="p.mobile" type="tel" class="obt__cell" maxlength="40" autocomplete="off" :placeholder="F.mobile.placeholder" :aria-label="`${F.mobile.label}, ${F.title} ${i + 1}`" :aria-invalid="!!err(i, 'mobile')" :aria-describedby="rowError(i) ? `ob-row-${i}-err` : undefined">
            </td>
            <td>
              <button type="button" class="obt__ec" :aria-expanded="isOpen(i)" :aria-controls="`ob-ec-${i}`" @click="toggle(i)">
                {{ isOpen(i) ? V.close : ecSummary(p) }}<span class="sr-only">, {{ F.emergency }}, {{ F.title }} {{ i + 1 }}</span>
              </button>
            </td>
          </tr>
          <tr v-if="rowError(i)" class="obt__msg">
            <td />
            <td colspan="4"><span :id="`ob-row-${i}-err`" class="err">✕ {{ rowError(i) }}</span></td>
          </tr>
          <tr v-if="isOpen(i)" :id="`ob-ec-${i}`" class="obt__open">
            <td />
            <td colspan="4">
              <div class="obp__3">
                <FormField v-slot="f" :id="id(i, 'ecName')" :label="F.ecName.label" :error="err(i, 'ecName')">
                  <input :id="f.id" v-model="p.ecName" class="input" maxlength="100" autocomplete="off" :placeholder="F.ecName.placeholder" :aria-invalid="f.invalid" :aria-describedby="f.describedby">
                </FormField>
                <FormField v-slot="f" :id="id(i, 'ecRelationship')" :label="F.ecRelationship.label" :error="err(i, 'ecRelationship')">
                  <input :id="f.id" v-model="p.ecRelationship" class="input" maxlength="60" autocomplete="off" :placeholder="F.ecRelationship.placeholder" :aria-invalid="f.invalid" :aria-describedby="f.describedby">
                </FormField>
                <FormField v-slot="f" :id="id(i, 'ecContact')" :label="F.ecContact.label" :error="err(i, 'ecContact')">
                  <input :id="f.id" v-model="p.ecContact" type="tel" class="input" maxlength="40" autocomplete="off" :placeholder="F.ecContact.placeholder" :aria-invalid="f.invalid" :aria-describedby="f.describedby">
                </FormField>
              </div>
            </td>
          </tr>
        </template>
      </tbody>
    </table>

    <button type="button" class="tlink obp__add" @click="emit('add')">
      <span class="obp__plus" aria-hidden="true">+</span> {{ V.addPerson }}
    </button>
  </div>
</template>

<style scoped>
.obp { display: flex; flex-direction: column; gap: 26px; }
.obp__tog { align-self: flex-start; }
.obp__person { display: flex; flex-direction: column; gap: 18px; padding-top: 20px; border-top: 2px solid var(--black); }
.obp__title { margin: 0; font-size: 20px; }
.obp__3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px 20px; }
.obp__sub2 { margin: 4px 0 -4px; font-size: 12px; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted-dark); }
.obp__add { align-self: flex-start; background-color: transparent; border: 0; cursor: pointer; font-family: inherit; color: var(--black); }
.obp__plus { font-size: 18px; line-height: 1; }

/* The table: thin cells, a number column and the emergency contact button */
.obt { width: 100%; border-collapse: collapse; font-size: 14px; }
.obt th { white-space: nowrap; padding: 0 10px 10px 0; border-bottom: 2px solid var(--black); text-align: left; font-size: 12px; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted-dark); }
.obt th:first-child { width: 28px; }
/* Emails run longest, so they get the most room; mobile keeps what a number needs */
.obt th:nth-child(2) { width: 21%; }
.obt th:nth-child(3) { width: 26%; }
.obt th:last-child { width: 170px; }
.obt td { padding: 8px 10px 8px 0; vertical-align: middle; }
.obt__row td { border-bottom: 1px solid var(--line-light); }
.obt__row.is-open td, .obt__msg + .obt__open td { border-bottom: 0; }
.obt__n { color: var(--grey); font-weight: 800; }
.obt__cell {
  all: unset; box-sizing: border-box; width: 100%; height: 40px; padding: 0 12px; border: 2px solid var(--line-soft);
  border-radius: var(--radius); font-size: 14px; color: var(--black); background: var(--white);
  transition: border-color var(--dur-quick) var(--ease-out), box-shadow var(--dur-glow) var(--ease-out) var(--delay-glow);
}
.obt__cell::placeholder { color: var(--grey); }
.obt__cell:focus { border-color: var(--black); box-shadow: var(--tube); }
.obt__cell[aria-invalid='true'] { border-color: var(--black); border-style: dashed; }
.obt__ec {
  all: unset; cursor: pointer; max-width: 170px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  font-weight: 800; font-size: 13px; text-decoration: underline; text-underline-offset: 3px;
}
.obt__ec:focus-visible { outline: 2px solid var(--black); outline-offset: 3px; border-radius: 4px; }
.obt__msg td { padding: 0 0 10px; border-bottom: 1px solid var(--line-light); }
.obt__open td { padding: 0; }
.obt__open .obp__3 { padding: 14px 14px 18px; margin: 0 10px 0 0; background: var(--soft); border-radius: var(--radius); }
.obt__open + tr td, .obt__open td { border-bottom: 1px solid var(--line-light); }

@container (max-width: 640px) { .obp__3 { grid-template-columns: 1fr; } }
</style>
