// Cookie consent and tracking (2026-12-14). Paste each ID between the quotes; while one is empty, that part does not
// load at all. Both are public IDs (they show in every page's source), not secrets.
//
// Order on every page (app.vue): the consent defaults (everything denied), then the CookieYes banner, then Google Tag
// Manager, which loads only once the visitor has accepted analytics cookies. No ads are planned (decisions log,
// 2026-12-14), so the ad signals stay denied whatever the visitor picks and there is no advertisement category.
// What each event is: README, "Tracking".

export const tracking = {
  /**
   * The CookieYes site key: in CookieYes, Advanced Settings, Get Installation Code, the part of the script address
   * between client_data/ and /script.js. Keep "Support GCM" switched on there.
   */
  cookieYesId: '',
  /** The Google Tag Manager container ID, like GTM-ABC1234 (Tag Manager, top bar). Loads only with CookieYes set. */
  gtmId: '',
}
