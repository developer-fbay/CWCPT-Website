// New client onboarding: the form at /new-client-onboarding-form posts here, and this sends it to n8n (workflow
// "CWCPT Website Onboarding Form"), which only keeps it for now: what happens to it next is still to decide.
// The same checks as the contact form (contact.post.ts): our own page, JSON and size, honeypot, form token, fields,
// duplicate, rate limit; then n8n, with retries. There is no Slack fallback: if n8n doesn't take it, the client is
// asked to try again or email. `live` is false anywhere but the real address, so test sends can be told apart.
//
// Settings (DigitalOcean environment variables, never the repo):
//   NUXT_N8N_ONBOARDING_WEBHOOK  the workflow's Production URL
//   NUXT_N8N_WEBHOOK_SECRET      its x-cwcpt-secret value (the same secret as the contact form)
//
// The log never holds personal details.
import { randomUUID } from 'node:crypto'
import {
  billingCurrencies, maxPeople, onboardingCountries, onboardingErrors, onboardingPlans, onboardingReview, roomHours, roomsPlan,
} from '../../app/data/onboarding'
import { site } from '../../app/data/site'
import { filled } from '../../app/utils/content'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE = /^[0-9+()\-./\s]{6,40}$/
// About 1.2 KB a person at the very most, so 50 people fit with room to spare
const MAX_BODY = 100_000

// What each person, the company and billing may send, with its longest length. OnboardingForm.vue has the same limits.
const PERSON = { name: 100, email: 200, mobile: 40, ecName: 100, ecRelationship: 60, ecContact: 40 } as const
const COMPANY = { name: 150, tradingAs: 150, registration: 60, vat: 60, street: 200, line2: 200, city: 100, region: 100, postcode: 20, country: 60 } as const
const BILLING = { phone: 40, email: 200, currency: 10 } as const

/** One line of text: no control characters or line breaks, trimmed, capped */
const line = (v: unknown, max: number) =>
  typeof v === 'string' ? v.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max) : ''
const pick = <T extends Record<string, number>>(v: unknown, shape: T) => {
  const o = v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {}
  return Object.fromEntries(Object.entries(shape).map(([k, max]) => [k, line(o[k], max)])) as Record<keyof T, string>
}
const oneOf = (v: string, list: readonly string[]) => (list.includes(v) ? v : '')
const bare = (host: string) => host.replace(/^www\./, '')
const hostOf = (url: string) => { try { return bare(new URL(url).host) } catch { return '' } }

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const fail = (status: number, message = onboardingErrors.failed) => {
    setResponseStatus(event, status)
    return { ok: false, message }
  }
  const ok = { ok: true }

  const secret = formSecret(config)
  if (!config.n8nOnboardingWebhook || !config.n8nWebhookSecret || !secret) {
    console.error('[onboarding] NUXT_N8N_ONBOARDING_WEBHOOK and NUXT_N8N_WEBHOOK_SECRET are not both set')
    return fail(503, `The form isn't connected yet. Please email ${site.email} or call ${site.phone}.`)
  }

  // Only our own pages may post (browsers send Origin on every POST)
  const host = bare(getRequestHost(event, { xForwardedHost: true }))
  const siteHost = hostOf(config.public.siteUrl)
  const origin = getRequestHeader(event, 'origin')
  if (origin && ![host, siteHost].includes(hostOf(origin))) {
    console.warn('[onboarding] post from another site refused')
    return fail(403)
  }

  if (!(getRequestHeader(event, 'content-type') ?? '').includes('application/json')) return fail(415)
  if (Number(getRequestHeader(event, 'content-length') ?? 0) > MAX_BODY) return fail(413)
  const raw = (await readRawBody(event).catch(() => '')) ?? ''
  if (raw.length > MAX_BODY) return fail(413)
  let body: Record<string, unknown>
  try { body = JSON.parse(raw) } catch { return fail(400) }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return fail(400)

  // Honeypot and form token, as on the contact form (server/utils/contactGuard.ts)
  if (line(body.cw_hp, 200)) {
    console.warn('[onboarding] honeypot filled, dropped')
    return ok
  }
  const token = checkFormToken(secret, line(body.cw_t, 100))
  if (token === 'fast') {
    console.warn('[onboarding] sent too soon after the form was opened, dropped')
    return ok
  }
  if (token === 'bad') return fail(400, `The form timed out. Please press the button again, or email ${site.email}.`)

  // The fields. The page checks all of this first; this is the safety net, so it answers with one general message.
  const plan = oneOf(line(body.plan, 40), onboardingPlans)
  const hours = plan === roomsPlan ? oneOf(line(body.hours, 10), roomHours) : ''
  const list = Array.isArray(body.people) ? body.people : []
  const people = list.slice(0, maxPeople).map((p) => pick(p, PERSON))
  const company = pick(body.company, COMPANY)
  company.country = oneOf(company.country, onboardingCountries)
  const billing = pick(body.billing, BILLING)
  billing.currency = oneOf(billing.currency, billingCurrencies)
  const consent = body.consent === true

  const missing = `Some details are missing. Please check the form, or email ${site.email}.`
  if (!plan || (plan === roomsPlan && !hours)) return fail(422, missing)
  if (!people.length || list.length > maxPeople) return fail(422, list.length > maxPeople ? onboardingErrors.tooMany : missing)
  const personOk = (p: Record<keyof typeof PERSON, string>) =>
    p.name && !/https?:|www\.|[<>]/i.test(p.name) && EMAIL.test(p.email) && PHONE.test(p.mobile)
    && p.ecName && p.ecRelationship && PHONE.test(p.ecContact)
  if (!people.every(personOk)) return fail(422, missing)
  if (!company.name || !company.tradingAs || !company.street || !company.city || !company.region || !company.postcode || !company.country) return fail(422, missing)
  if (!PHONE.test(billing.phone) || !EMAIL.test(billing.email) || !billing.currency) return fail(422, missing)
  // The tick box is asked for only once its wording is confirmed (data/onboarding.ts)
  if (filled(onboardingReview.consent) && !consent) return fail(422, missing)

  const key = ['onboarding', billing.email.toLowerCase(), company.name.toLowerCase(), ...people.map((p) => p.email.toLowerCase())].join('|')
  if (isDuplicate(key)) return ok

  // DigitalOcean puts the visitor's address in do-connecting-ip (its x-forwarded-for is DigitalOcean's own). A count of
  // its own, so onboarding and contact enquiries from the building's one address don't use up each other's.
  const ip = getRequestHeader(event, 'do-connecting-ip') || getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  if (rateLimited(`onboarding|${ip}`)) {
    console.warn('[onboarding] rate limit reached')
    return fail(429, `You've sent this a few times in a short while. Please wait a few minutes, or email ${site.email}.`)
  }

  const live = host === siteHost
  const address = [company.street, company.line2, company.city, company.region, company.postcode, company.country].filter(Boolean).join(', ')
  const details = {
    id: randomUUID(), receivedAt: new Date().toISOString(),
    site: host, live, page: getRequestHeader(event, 'referer')?.slice(0, 300) ?? '',
    plan, hours, peopleCount: people.length, people, company, billing, consent,
    // The same details as plain text, ready for an email, Slack or a note once n8n does something with them
    summary: [
      `Plan: ${[plan, hours].filter(Boolean).join(', ')}`,
      `People (${people.length}):`,
      ...people.map((p, i) => `${i + 1}. ${p.name}, ${p.email}, ${p.mobile}. Emergency contact: ${p.ecName} (${p.ecRelationship}), ${p.ecContact}`),
      `Company: ${company.name}, trading as ${company.tradingAs}`,
      ...(company.registration ? [`Registration number: ${company.registration}`] : []),
      ...(company.vat ? [`VAT number: ${company.vat}`] : []),
      `Address: ${address}`,
      `Billing: ${billing.email}, ${billing.phone}, billed in ${billing.currency}`,
    ].join('\n'),
  }

  // About 22 seconds at the very worst: OnboardingForm waits 30
  let problem = ''
  for (const { wait, timeout } of [{ wait: 0, timeout: 8000 }, { wait: 600, timeout: 6000 }, { wait: 1800, timeout: 6000 }]) {
    if (wait) await new Promise((r) => setTimeout(r, wait))
    try {
      const res = await $fetch<{ ok?: unknown } | null>(config.n8nOnboardingWebhook, {
        method: 'POST', headers: { 'x-cwcpt-secret': config.n8nWebhookSecret }, body: details, timeout, retry: 0,
      })
      if (res?.ok === true) {
        rememberSent(key)
        return ok
      }
      problem = 'answered without ok: true'
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode ?? 0
      problem = code ? String(code) : 'no response'
      // Refused outright (403: the secrets differ; 404: not published): trying again won't help
      if (code >= 400 && code < 500 && code !== 408 && code !== 429) break
    }
  }
  console.error(`[onboarding] n8n did not take the details: ${problem}`)
  return fail(502)
})
