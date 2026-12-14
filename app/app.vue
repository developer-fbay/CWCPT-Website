<script setup lang="ts">
import { site } from '~/data/site'
import { tracking } from '~/data/tracking'
import { revealArm, revealVisible } from '~/utils/revealBoot'
import { consentDefaults, gtmLoader } from '~/utils/consentBoot'

const { siteUrl } = useRuntimeConfig().public

// Cookie consent, then Google Tag Manager (data/tracking.ts): nothing at all while the IDs are empty. CookieYes asks
// for its script at the top of <head>, before any other script, without async; GTM needs the banner, so it only
// loads with it. The order is the one CookieYes gives for Google Consent Mode: defaults, banner, then GTM.
const cookieYes = tracking.cookieYesId.replace(/[^A-Za-z0-9]/g, '')
const gtm = cookieYes && tracking.gtmId.trim()
const consentScripts = cookieYes
  ? [
      { key: 'consent-defaults', innerHTML: consentDefaults, tagPriority: 'critical' as const },
      { key: 'cookieyes', id: 'cookieyes', src: `https://cdn-cookieyes.com/client_data/${cookieYes}/script.js`, tagPriority: 'critical' as const },
      ...(gtm ? [{ key: 'gtm-loader', innerHTML: gtmLoader(gtm), tagPriority: 'critical' as const }] : []),
    ]
  : []

useHead({
  script: [
    ...consentScripts,
    // Scroll reveal: armed before first paint (see plugins/reveal.client.ts)
    { innerHTML: revealArm, tagPosition: 'head' },
    { innerHTML: revealVisible, tagPosition: 'bodyClose' },
    // The business itself, on every page: a coworking space (a kind of LocalBusiness)
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'CoworkingSpace',
        '@id': `${siteUrl}/#business`,
        name: site.name,
        url: siteUrl,
        logo: siteUrl + site.logo.dark.src,
        image: siteUrl + site.logo.dark.src,
        email: site.email,
        telephone: site.phoneHref.replace('tel:', ''),
        priceRange: '£150 to £15,000 a month, excl. VAT', // SW-10
        address: {
          '@type': 'PostalAddress',
          streetAddress: site.address.street,
          addressLocality: site.address.locality,
          addressRegion: 'Western Cape',
          postalCode: site.address.postalCode,
          addressCountry: site.address.country,
        },
        // Members get in 24/7 (approved Location copy)
        openingHoursSpecification: [{
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
          opens: '00:00',
          closes: '23:59',
        }],
      }),
    },
  ],
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
