<script setup lang="ts">
import { onboardingSeo } from '~/data/onboarding'

// New client onboarding (2026-12-14): the old site's address, kept so the links the team already sends keep working
// (the old /new-client-onboarding-form/ gets a 301 to this one, server/plugins/trailing-slash.ts). For clients who
// have signed up, so it stays out of Google and the sitemap, and out of the menus. Its own frame: layouts/onboarding.vue.
definePageMeta({ layout: 'onboarding' })
usePageSeo({ ...onboardingSeo, path: '/new-client-onboarding-form', noindex: true })
</script>

<template>
  <OnboardingForm />
</template>
