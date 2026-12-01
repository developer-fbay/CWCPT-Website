// A hidden page (see useHiddenPages) answers 404 like any address that does not exist. On the local dev server it
// still opens when you type its address, so it can be previewed (links to it stay hidden there too).
export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.dev) return
  const isHidden = useHiddenPages()
  if (isHidden(to.path)) return abortNavigation(createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true }))
})
