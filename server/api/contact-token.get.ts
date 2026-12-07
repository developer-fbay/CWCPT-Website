// The contact form's signed timestamp (see server/utils/contactGuard.ts)
export default defineEventHandler((event) => {
  const secret = formSecret(useRuntimeConfig(event))
  if (!secret) {
    setResponseStatus(event, 503)
    return { ok: false }
  }
  return { ok: true, token: makeFormToken(secret) }
})
