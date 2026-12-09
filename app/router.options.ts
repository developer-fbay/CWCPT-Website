import type { RouterConfig } from '@nuxt/schema'

// Scrolling on page changes (2026-12-09). The page itself no longer scrolls smoothly (base.css): with smooth
// scrolling set on the whole page, every new page opened where the old one had been scrolled to and then glided to
// the top, which on phones showed as a jump under the closing menu. Now a new page, and the back button, land in
// place at once, and only a link to a spot on a page (#reviews, #the-offices) glides there. Not for visitors who
// turn animations off.
export default <RouterConfig>{
  scrollBehaviorType: import.meta.client && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
}
