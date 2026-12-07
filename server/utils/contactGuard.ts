// Anti-spam helpers for the contact form (auto-imported in server/ routes). Ported from the Effer Ventures form.
//
// Form token: the page asks /api/contact-token for a signed timestamp when someone first touches the form, and sends
// it back with the enquiry. The server checks the signature and that at least MIN_FILL_MS has passed, so a script
// can't just post the fields: it has to fetch a token and wait. The page waits out the rest itself, so a quick person
// is never caught.
//
// Rate limit and duplicate check: kept in memory, so they start afresh on each deploy and are per server. The app
// runs as one DigitalOcean instance; with more than one, each would keep its own count.
import { createHmac, timingSafeEqual } from 'node:crypto'

const MIN_FILL_MS = 3000
const TOKEN_MAX_AGE_MS = 24 * 60 * 60 * 1000

const sign = (secret: string, ts: string) => createHmac('sha256', secret).update(`cwcpt-contact|${ts}`).digest('base64url')

/** What signs the token: NUXT_CONTACT_FORM_SECRET, or the n8n secret if that isn't set. */
export const formSecret = (config: { contactFormSecret?: string; n8nWebhookSecret?: string }) =>
  config.contactFormSecret || config.n8nWebhookSecret || ''

export const makeFormToken = (secret: string, now = Date.now()) => `${now}.${sign(secret, String(now))}`

/** 'ok', 'fast' (signed but sent too soon: a bot), or 'bad' (missing, forged or expired) */
export function checkFormToken(secret: string, token: string, now = Date.now()): 'ok' | 'fast' | 'bad' {
  const [, ts, given] = /^(\d{13})\.([\w-]{43})$/.exec(token) ?? []
  if (!ts || !given) return 'bad'
  if (!timingSafeEqual(Buffer.from(sign(secret, ts)), Buffer.from(given))) return 'bad'
  const age = now - Number(ts)
  if (age < 0 || age > TOKEN_MAX_AGE_MS) return 'bad'
  return age < MIN_FILL_MS ? 'fast' : 'ok'
}

// At most LIMIT enquiries per IP address in WINDOW_MS. Five, not the three on the other sites: everyone in the
// building shares one address, so a few people enquiring (or testing) there must not lock each other out.
const LIMIT = 5
const WINDOW_MS = 10 * 60 * 1000
const hits = new Map<string, number[]>()

export function rateLimited(ip: string, now = Date.now()) {
  if (hits.size > 5000) hits.clear() // never let the list grow without end
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  const over = recent.length >= LIMIT
  if (!over) recent.push(now)
  hits.set(ip, recent)
  return over
}

// The same enquiry twice in the window (a double click, a resend): say ok, but don't send it on again
const sent = new Map<string, number>()
export const isDuplicate = (key: string, now = Date.now()) => now - (sent.get(key) ?? -Infinity) < WINDOW_MS
export function rememberSent(key: string, now = Date.now()) {
  if (sent.size > 5000) sent.clear()
  sent.set(key, now)
}
