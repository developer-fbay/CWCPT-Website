// Inline scripts for cookie consent (2026-12-14), used by app.vue only while the IDs in data/tracking.ts are set.
// Kept tiny and dependency-free: they run in <head>, before the app loads.
// Sources: CookieYes, "Implementing Google Consent Mode using CookieYes" (the defaults and the order) and "Events on
// cookie banner interactions" / "Retrieving consent data using API: getCkyConsent" (when analytics is accepted).

/**
 * Before the CookieYes banner: Google's consent defaults, everything denied until the visitor chooses (security
 * cookies are always allowed). CookieYes sends the update when they choose; Google waits up to 2s for it. The ad
 * signals stay denied whatever they pick (no ads planned) and ad data is redacted.
 */
export const consentDefaults = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',functionality_storage:'denied',personalization_storage:'denied',security_storage:'granted',wait_for_update:2000});gtag('set','ads_data_redaction',true)`

/**
 * After the CookieYes banner: load Google Tag Manager once analytics cookies are accepted, on this visit (the
 * banner's consent event) or an earlier one (CookieYes's saved choice, checked as soon as the banner loads). Until
 * then nothing is sent to Google; events from track() wait in the data layer and GTM reads them when it loads.
 * Only GTM IDs (letters, digits, dashes) are let through. Loads once per page, however often this is called.
 */
export function gtmLoader(gtmId: string) {
  const id = gtmId.replace(/[^A-Za-z0-9-]/g, '')
  return `(function(w,d){function load(){if(w.__cwGtm)return;w.__cwGtm=1;w.dataLayer=w.dataLayer||[];w.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});var s=d.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id=${id}';d.head.appendChild(s)}function saved(){var c=w.getCkyConsent&&w.getCkyConsent();if(c&&c.categories&&c.categories.analytics)load()}d.addEventListener('cookieyes_banner_load',saved);d.addEventListener('cookieyes_consent_update',function(e){var a=e.detail&&e.detail.accepted;if(a&&a.indexOf('analytics')>-1)load()});saved()})(window,document)`
}
