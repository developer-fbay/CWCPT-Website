// Conversion tracking (2026-12-01). Every event goes to `window.dataLayer`, the queue Google Tag Manager reads. GTM
// loads only once the visitor accepts analytics cookies (data/tracking.ts, utils/consentBoot.ts); events wait in the
// queue until then, so nothing is lost and nothing is sent anywhere before consent. Event names and parameters:
// README, "Tracking".

type Params = Record<string, string | number | boolean | undefined | null>

/** Push one event to the data layer, with the page it happened on. Empty values are left out. */
export function track(event: string, params: Params = {}) {
  if (import.meta.server) return
  const w = window as unknown as { dataLayer?: Record<string, unknown>[] }
  w.dataLayer = w.dataLayer || []
  const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''))
  w.dataLayer.push({ event, page_path: location.pathname, ...clean })
}

// Where the visitor came from, kept for the visit (sessionStorage): the campaign tags and ad click ids on the first
// address they landed on, the landing page and the referring site. Sent with the form to n8n (so Close shows the
// source of each lead) and passed to Calendly (so each booking shows it too).
const KEY = 'cwcpt-attribution'
const TAGS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid', 'li_fat_id'] as const
export type Attribution = Partial<Record<(typeof TAGS)[number] | 'landing' | 'referrer', string>>

/** Called once when the site starts in the browser (plugins/attribution.client.ts). The first page of a visit wins. */
export function captureAttribution() {
  try {
    if (sessionStorage.getItem(KEY)) return
    const q = new URLSearchParams(location.search)
    const a: Attribution = { landing: location.pathname }
    for (const t of TAGS) { const v = q.get(t); if (v) a[t] = v.slice(0, 200) }
    if (document.referrer && !document.referrer.startsWith(location.origin)) a.referrer = document.referrer.slice(0, 300)
    sessionStorage.setItem(KEY, JSON.stringify(a))
  } catch { /* private mode: no attribution, the rest still works */ }
}

export function getAttribution(): Attribution {
  try { return JSON.parse(sessionStorage.getItem(KEY) ?? '{}') as Attribution } catch { return {} }
}
