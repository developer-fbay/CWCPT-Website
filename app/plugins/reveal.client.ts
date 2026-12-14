// Scroll reveal, as the design system specifies: content is visible by default. A tiny inline script in the
// head (app.vue, `revealBoot`) arms it before first paint with <html class="rv-ready">, reveals what is already
// on screen straight away, and reveals everything after 4s whatever happens. This plugin then gives each
// [data-rv] block data-in (plays once) as soon as its top is 10% up the screen; also anything in view after 700ms.
// Reduced motion or no IntersectionObserver: never armed, so everything is simply there.
//
// Keeping up with fast scrolling (Jesse, 2026-12-14): the page itself always scrolls at the visitor's own speed.
// Instead, a block that comes into view while the page is moving faster than about a screen a second gets
// data-in="quick", the same reveal in about half the time (system.css), so sections are already filled in by the
// time they settle on screen. Blocks the page jumped past without ever showing (the End key, dragging the
// scrollbar, coming back to a page further down) get data-in="skip": simply there, no animation.
export default defineNuxtPlugin((nuxtApp) => {
  const root = document.documentElement
  if (!root.classList.contains('rv-ready')) return

  const FAST = 0.9 // screens a second: faster than this, reveals play quick
  const pending = new Set<Element>()
  const reveal = (el: Element, how = '') => {
    if (el.hasAttribute('data-in')) return
    el.setAttribute('data-in', how)
    pending.delete(el)
    io.unobserve(el)
  }

  // How fast the page is moving, in pixels a millisecond, smoothed over the last few scroll events
  let lastY = scrollY
  let lastT = performance.now()
  let speed = 0
  const fast = () => performance.now() - lastT < 150 && speed > (innerHeight * FAST) / 1000

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) if (e.isIntersecting) reveal(e.target, fast() ? 'quick' : '')
    },
    { threshold: 0, rootMargin: '0px 0px -10% 0px' },
  )

  // Anything above the screen that never got its turn is shown as it is
  let queued = false
  const skipPassed = () => {
    queued = false
    for (const el of pending) {
      if (!el.isConnected) pending.delete(el)
      else if (el.getBoundingClientRect().bottom < 0) reveal(el, 'skip')
    }
  }

  addEventListener('scroll', () => {
    const t = performance.now()
    const dt = t - lastT
    // After a pause, start again from still: a single jump (a new page opening at its top) is not fast scrolling
    if (dt > 150) speed = 0
    else if (dt > 0) speed = speed * 0.6 + (Math.abs(scrollY - lastY) / dt) * 0.4
    lastY = scrollY
    lastT = t
    if (pending.size && !queued) {
      queued = true
      requestAnimationFrame(skipPassed)
    }
  }, { passive: true })

  const inView = (el: Element) => {
    const r = el.getBoundingClientRect()
    return r.top < innerHeight && r.bottom > 0
  }

  const scan = () => {
    const blocks = document.querySelectorAll('[data-rv]:not([data-in])')
    blocks.forEach((el) => {
      if (pending.has(el)) return
      pending.add(el)
      io.observe(el)
    })
    skipPassed()
    setTimeout(() => blocks.forEach((el) => inView(el) && reveal(el)), 700)
    setTimeout(() => document.querySelectorAll('[data-rv]:not([data-in])').forEach((el) => reveal(el)), 4000)
  }

  nuxtApp.hook('app:mounted', () => requestAnimationFrame(scan))
  nuxtApp.hook('page:finish', () => requestAnimationFrame(scan))
})
