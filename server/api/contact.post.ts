// Contact form: the browser posts here, and this sends the enquiry to n8n (workflow "CWCPT Website Contact Form").
// Nothing here names a web address, so it works the same on the DigitalOcean preview and on coworkcapetown.com. Only
// the label differs: `live` is false anywhere but the real address, so test enquiries can be told from real ones.
//
// Settings (DigitalOcean environment variables, never the repo):
//   NUXT_N8N_CONTACT_WEBHOOK         the workflow's Production URL
//   NUXT_N8N_WEBHOOK_SECRET          its x-cwcpt-secret value
//   NUXT_CONTACT_FALLBACK_SLACK_URL  optional: a Slack incoming webhook, used when n8n doesn't take the enquiry
//   NUXT_CONTACT_FORM_SECRET         optional: signs the form token (else the n8n secret does)
//
// Order of checks: our own page, JSON and size, honeypot, form token, fields, duplicate, rate limit; then n8n, with
// retries, then the Slack fallback. Bots (honeypot, too fast) get a quiet "ok", so they learn nothing. People only
// see "Thanks" when n8n answered { ok: true } or the fallback took it. The log never holds personal details.
import { randomUUID } from 'node:crypto'
import { countries, formModes, lookingAt } from '../../app/data/contact'
import { site } from '../../app/data/site'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE = /^[0-9+()\-./\s]{6,40}$/
const LINK = /https?:\/\/|www\./gi
const MAX_LINKS = 3
const MAX_BODY = 20_000

// What the form may send, with its longest length. Anything else is dropped. ContactForm.vue has the same limits.
// The last six say where the visit came from: campaign tags, ad click id, landing page and referring site.
const FIELDS = {
  name: 100, email: 200, phone: 40, company: 150, country: 60, looking: 60, slot: 100,
  message: 4000, ref: 60,
  utmSource: 200, utmMedium: 200, utmCampaign: 200, clickId: 300, landing: 300, referrer: 300,
} as const
type Field = keyof typeof FIELDS

const TRY_AGAIN = `That didn't send. Please try again, or email ${site.email}.`

/** Text only: no control characters (line breaks stay), trimmed, capped */
const text = (v: unknown, max: number) =>
  typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max) : ''

const bare = (host: string) => host.replace(/^www\./, '')
const hostOf = (url: string) => { try { return bare(new URL(url).host) } catch { return '' } }
const oneOf = (v: string, list: readonly string[]) => (list.includes(v) ? v : '')

// Slack reads <...> and & as code (<!channel> pings everyone), so visitor text is escaped
const slackSafe = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Post, trying again after each wait (ms). True once `accept` likes the answer; otherwise what went wrong, for the log. */
async function deliver(url: string, body: unknown, headers: Record<string, string>, tries: { wait: number; timeout: number }[], accept: (res: unknown) => boolean) {
  let problem = ''
  for (const { wait, timeout } of tries) {
    if (wait) await new Promise((r) => setTimeout(r, wait))
    try {
      const res = await $fetch<unknown>(url, { method: 'POST', headers, body: body as Record<string, unknown>, timeout, retry: 0 })
      return accept(res) || 'answered without ok: true'
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode ?? 0
      problem = code ? String(code) : 'no response'
      // Refused outright (403: the secrets differ; 404: not published): trying again won't help
      if (code >= 400 && code < 500 && code !== 408 && code !== 429) break
    }
  }
  return problem
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const fail = (status: number, message = TRY_AGAIN) => {
    setResponseStatus(event, status)
    return { ok: false, message }
  }
  const ok = { ok: true }

  const secret = formSecret(config)
  if (!config.n8nContactWebhook || !config.n8nWebhookSecret || !secret) {
    console.error('[contact] NUXT_N8N_CONTACT_WEBHOOK and NUXT_N8N_WEBHOOK_SECRET are not both set')
    return fail(503, `The form isn't connected yet. Please email ${site.email} or call ${site.phone}.`)
  }

  // Only our own pages may post (browsers send Origin on every POST)
  const host = bare(getRequestHost(event, { xForwardedHost: true }))
  const siteHost = hostOf(config.public.siteUrl)
  const origin = getRequestHeader(event, 'origin')
  if (origin && ![host, siteHost].includes(hostOf(origin))) {
    console.warn('[contact] post from another site refused')
    return fail(403)
  }

  if (!(getRequestHeader(event, 'content-type') ?? '').includes('application/json')) return fail(415)
  const tooLong = `That message is too long. Please shorten it, or email ${site.email}.`
  if (Number(getRequestHeader(event, 'content-length') ?? 0) > MAX_BODY) return fail(413, tooLong)
  const raw = (await readRawBody(event).catch(() => '')) ?? ''
  if (raw.length > MAX_BODY) return fail(413, tooLong)
  let body: Record<string, unknown>
  try { body = JSON.parse(raw) } catch { return fail(400) }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return fail(400)

  // Honeypot: people never see this field. Its name must not look like anything autofill knows ("website",
  // "company"...), or a real visitor's browser fills it in and their enquiry is dropped.
  if (text(body.cw_hp, 200)) {
    console.warn('[contact] honeypot filled, dropped')
    return ok
  }
  const token = checkFormToken(secret, text(body.cw_t, 100))
  if (token === 'fast') {
    console.warn('[contact] sent too soon after the form was opened, dropped')
    return ok
  }
  // ContactForm throws its token away on a 400, so pressing the button again gets a fresh one
  if (token === 'bad') return fail(400, `The form timed out. Please press the button again, or email ${site.email}.`)

  const f = Object.fromEntries(Object.entries(FIELDS).map(([k, max]) => [k, text(body[k], max)])) as Record<Field, string>
  f.country = oneOf(f.country, countries)
  f.looking = oneOf(f.looking, lookingAt)
  f.ref = f.ref.replace(/[^\w-]/g, '')
  const mode = Object.values(formModes).find((m) => m.tab === body.tab) ?? formModes.availability

  if (!f.name || !EMAIL.test(f.email)) return fail(422, 'Please add your name and a valid email, then send it again.')
  if (/https?:|www\.|[<>]/i.test(f.name)) return fail(422, 'Please give your name without a web address or < > in it.')
  if (f.phone && !PHONE.test(f.phone)) return fail(422, 'Please check your phone number, or leave it empty.')
  if ((f.message.match(LINK) ?? []).length > MAX_LINKS) return fail(422, `Please keep it to ${MAX_LINKS} links at most.`)

  const key = [mode.tab, f.email.toLowerCase(), f.looking, f.slot, f.message].join('|')
  if (isDuplicate(key)) return ok

  // DigitalOcean puts the visitor's address in do-connecting-ip (its x-forwarded-for is DigitalOcean's own)
  const ip = getRequestHeader(event, 'do-connecting-ip') || getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  if (rateLimited(ip)) {
    console.warn('[contact] rate limit reached')
    return fail(429, `You've sent a few enquiries in a short time. Please wait a few minutes, or email ${site.email}.`)
  }

  const live = host === siteHost
  const lead = {
    ...f, tab: mode.tab, tabLabel: mode.tabLabel,
    page: getRequestHeader(event, 'referer')?.slice(0, 300) ?? '',
    site: host, live,
    id: randomUUID(), receivedAt: new Date().toISOString(),
  }

  // About 22 seconds at the very worst, then 11 for the fallback: ContactForm waits 40
  const n8n = await deliver(config.n8nContactWebhook, lead, { 'x-cwcpt-secret': config.n8nWebhookSecret },
    [{ wait: 0, timeout: 8000 }, { wait: 600, timeout: 6000 }, { wait: 1800, timeout: 6000 }],
    (res) => (res as { ok?: unknown } | null)?.ok === true)
  if (n8n === true) {
    rememberSent(key)
    return ok
  }
  console.error(`[contact] n8n did not take the enquiry: ${n8n}`)

  if (config.contactFallbackSlackUrl) {
    const rows: [string, string][] = [['Form', mode.tabLabel], ['Looking at', f.looking], ['Tour slot', f.slot],
      ['Country', f.country], ['Office or room', f.ref]]
    const lines = [
      `:warning: ${live ? '' : '[TEST, from the preview site] '}Co Work Cape Town enquiry sent straight to Slack because n8n did not take it`,
      `*${slackSafe(f.name)}*${f.company ? ` (${slackSafe(f.company)})` : ''} · ${slackSafe(f.email)}${f.phone ? ` · ${slackSafe(f.phone)}` : ''}`,
      ...rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${slackSafe(v)}`),
      ...(f.message ? ['', slackSafe(f.message)] : []),
    ]
    const slack = await deliver(config.contactFallbackSlackUrl, { text: lines.join('\n'), unfurl_links: false }, {},
      [{ wait: 0, timeout: 5000 }, { wait: 600, timeout: 5000 }], () => true)
    if (slack === true) {
      rememberSent(key)
      return ok
    }
    console.error(`[contact] the Slack fallback failed too: ${slack}`)
  }
  return fail(502)
})
