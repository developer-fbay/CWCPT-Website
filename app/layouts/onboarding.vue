<script setup lang="ts">
import { site } from '~/data/site'
import { onboardingIntro } from '~/data/onboarding'

// The new client onboarding page's own frame (Codi's design, 2026-12-14): the logo and a "Need help?" email, with no
// menu and no footer, so a client filling it in isn't pulled away. Used by pages/new-client-onboarding-form.vue.
</script>

<template>
  <div class="obl">
    <a class="skip" href="#main">Skip to content</a>
    <header class="obl__hdr">
      <div class="wrap obl__bar">
        <NuxtLink to="/" class="obl__logo" aria-label="Co Work Cape Town home">
          <img :src="site.logo.light.src" :width="site.logo.light.width" :height="site.logo.light.height" :alt="site.name">
        </NuxtLink>
        <p class="obl__help">{{ onboardingIntro.help }} <a :href="`mailto:${site.email}`">{{ site.email }}</a></p>
      </div>
    </header>
    <main id="main">
      <slot />
    </main>
  </div>
</template>

<style scoped>
.obl { min-height: 100vh; min-height: 100dvh; background: var(--black); color: var(--white); }
.obl__hdr { border-bottom: 1px solid var(--line-dark); }
.obl__bar { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding-block: 16px; }
.obl__logo { display: block; flex: none; line-height: 0; }
.obl__logo img { height: 52px; width: auto; }
.obl__help { margin: 0; font-size: 14px; color: var(--muted); text-align: right; }
.obl__help a { color: var(--white); font-weight: 800; text-underline-offset: 3px; }
.skip {
  position: absolute; left: 16px; top: -60px; z-index: 100; padding: 10px 16px; background: var(--white);
  color: var(--black); border-radius: var(--radius-sm); font-weight: 800; text-decoration: none;
}
.skip:focus { top: 16px; }
@media (max-width: 560px) {
  .obl__logo img { height: 40px; }
  /* On a phone the email goes under "Need help?" */
  .obl__help a { display: block; }
}
</style>
