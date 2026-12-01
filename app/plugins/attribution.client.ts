// Remember where this visit came from (campaign tags, ad click ids, landing page, referring site): utils/track.ts
export default defineNuxtPlugin(() => {
  captureAttribution()
})
