<script setup lang="ts">
import { tourHref } from '~/data/tour'
import { faqCategories, faqHelp, faqHero, faqSeo } from '~/data/faq'

const crumbs = [{ label: 'Home', to: '/' }, { label: 'FAQ' }]
usePageSeo({ ...faqSeo, path: '/faq', breadcrumbs: crumbs, faqs: faqCategories.flatMap((c) => c.items) })
</script>

<template>
  <div>
    <PageHero :title="faqHero.title" :crumbs="crumbs" :image="faqHero.image">
      <p v-if="filled(faqHero.intro)">{{ faqHero.intro }}</p>
      <template #after>
        <nav aria-label="Question categories" class="chips r-btns">
          <a v-for="c in faqCategories" :key="c.id" :href="`#${c.id}`" class="chip">{{ c.title }}</a>
        </nav>
      </template>
    </PageHero>

    <section class="sec on-white" data-rv aria-label="Questions by category">
      <div class="wrap cats">
        <div v-for="c in faqCategories" :id="c.id" :key="c.id" class="cat">
          <h2 class="mono h3 cat__h">{{ c.title }}<span class="dot">.</span></h2>
          <FaqList :items="c.items" :first-open="false" soft />
        </div>
      </div>
    </section>

    <!-- Text links only (FAQ-15): the closing band just below holds the buttons -->
    <section class="sec" data-rv aria-label="More help">
      <div class="wrap help">
        <div class="help__item">
          <h2 class="mono h3">Still have a question<span class="dot">?</span></h2>
          <p v-if="filled(faqHelp.ask)" class="muted">{{ faqHelp.ask }}</p>
          <TextLink to="/contact-us?for=question" light cta="faq_ask">Ask a question</TextLink>
        </div>
        <div class="help__item">
          <h2 class="mono h3">Rather just see it<span class="dot">?</span></h2>
          <p v-if="filled(faqHelp.see)" class="muted">{{ faqHelp.see }}</p>
          <TextLink :to="tourHref" light cta="faq_tour">Book a tour</TextLink>
        </div>
        <div class="help__item">
          <h2 class="mono h3">Related<span class="dot">.</span></h2>
          <div class="links">
            <TextLink to="/pricing" light>Pricing</TextLink>
            <TextLink to="/coworking" light>Coworking</TextLink>
            <TextLink to="/offices" light>The offices</TextLink>
            <TextLink to="/meeting-rooms" light>Meeting rooms</TextLink>
            <TextLink to="/location" light>Location and parking</TextLink>
          </div>
        </div>
      </div>
    </section>

    <!-- The thin rule between two sections on black, as on Home and Location (Jesse, 2026-12-14) -->
    <div class="wrap"><hr class="divider"></div>

    <ClosingBand />
  </div>
</template>

<style scoped>
.chips { display: flex; flex-wrap: wrap; gap: 10px; }
.cats { display: flex; flex-direction: column; gap: 64px; }
.cat { display: grid; grid-template-columns: 1fr 1.8fr; gap: 48px; scroll-margin-top: calc(var(--header-h) + 24px); }
.cat__h { position: sticky; top: calc(var(--header-h) + 24px); align-self: start; padding-top: 22px; }
.help { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 40px; }
.help__item { display: flex; flex-direction: column; align-items: flex-start; gap: 14px; }
.help__item h2 { text-wrap: balance; }
.links { display: flex; flex-direction: column; gap: 4px; }
@media (max-width: 960px) { .cat { grid-template-columns: 1fr; gap: 20px; } .cat__h { position: static; padding-top: 0; } }
</style>
