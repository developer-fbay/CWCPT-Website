import type { Ref } from 'vue'

/**
 * The sliding strips (each `.marq` inside `root`) can be grabbed and dragged sideways to look through them, and
 * carry on a little when let go before they drift again (Jesse, 2026-12-14). Each strip moves on its own.
 *
 * The CSS animation draws the strips before the page wakes up; then this takes over from wherever the animation had
 * got to, at the same speed and in the same direction (read from the strip's own animation), so nothing jumps. A
 * strip holds `data-copies` copies of its cards and loops over one copy, as the CSS did. Vertical swipes on phones
 * still scroll the page. Strips only move while on screen. Visitors who turn animations off are left alone: their
 * strips stay still, as before.
 */
export function useDragMarquee(root: Ref<HTMLElement | null>) {
  if (import.meta.server) return
  const stops: (() => void)[] = []
  let mq: MediaQueryList | undefined

  const start = () => {
    if (!root.value || mq?.matches) return
    root.value.querySelectorAll<HTMLElement>('.marq').forEach((el) => stops.push(drive(el)))
  }
  const stop = () => stops.splice(0).forEach((s) => s())
  const restart = () => { stop(); start() }

  onMounted(() => {
    mq = matchMedia('(prefers-reduced-motion: reduce)')
    mq.addEventListener('change', restart)
    start()
  })
  onBeforeUnmount(() => {
    stop()
    mq?.removeEventListener('change', restart)
  })
}

const THROW_EASE = 0.35 // seconds for a throw to fade to about a third
const THROW_MAX = 3000 // px a second

function drive(el: HTMLElement) {
  const cs = getComputedStyle(el)
  const seconds = parseFloat(cs.animationDuration) || 60 // per copy
  const dir = cs.animationDirection.startsWith('reverse') ? 1 : -1
  const copies = Number(el.dataset.copies) || 2
  let x = cs.transform && cs.transform !== 'none' ? new DOMMatrixReadOnly(cs.transform).m41 : 0
  let copyW = el.offsetWidth / copies

  el.style.animation = 'none'
  el.classList.add('marq--drag')

  // Keep x inside one copy's width, (-copyW, 0], as the CSS loop did
  const wrap = (v: number) => (copyW ? ((v % copyW) - copyW) % copyW : v)
  const paint = () => { el.style.transform = `translate3d(${x}px, 0, 0)` }
  x = wrap(x)
  paint()

  let raf = 0
  let last = 0
  let throwV = 0
  let dragging = false
  let startX = 0
  let startTx = 0
  let moveX = 0
  let moveT = 0

  const frame = (t: number) => {
    const dt = last ? Math.min((t - last) / 1000, 0.05) : 0
    last = t
    if (!dragging) {
      x = wrap(x + (dir * copyW / seconds + throwV) * dt)
      throwV *= Math.exp(-dt / THROW_EASE)
      if (Math.abs(throwV) < 4) throwV = 0
      paint()
    }
    raf = requestAnimationFrame(frame)
  }
  const run = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame) } }
  const halt = () => { cancelAnimationFrame(raf); raf = 0 }

  const down = (e: PointerEvent) => {
    if (e.button !== 0) return
    dragging = true
    throwV = 0
    startX = moveX = e.clientX
    startTx = x
    moveT = e.timeStamp
    el.setPointerCapture(e.pointerId)
    el.classList.add('is-dragging')
  }
  const move = (e: PointerEvent) => {
    if (!dragging) return
    const dt = (e.timeStamp - moveT) / 1000
    if (dt > 0) throwV = 0.8 * ((e.clientX - moveX) / dt) + 0.2 * throwV
    moveX = e.clientX
    moveT = e.timeStamp
    x = wrap(startTx + e.clientX - startX)
    paint()
  }
  const up = (e: PointerEvent) => {
    if (!dragging) return
    dragging = false
    el.classList.remove('is-dragging')
    // Held still before letting go, or the swipe was taken over by a page scroll: no throw
    if (e.type === 'pointercancel' || e.timeStamp - moveT > 80) throwV = 0
    throwV = Math.max(-THROW_MAX, Math.min(THROW_MAX, throwV))
  }
  const noDrag = (e: Event) => e.preventDefault()

  el.addEventListener('pointerdown', down)
  el.addEventListener('pointermove', move)
  el.addEventListener('pointerup', up)
  el.addEventListener('pointercancel', up)
  el.addEventListener('dragstart', noDrag)

  const ro = new ResizeObserver(() => { copyW = el.offsetWidth / copies; x = wrap(x); paint() })
  ro.observe(el)
  const io = new IntersectionObserver(([entry]) => (entry?.isIntersecting ? run() : halt()))
  io.observe(el)

  return () => {
    halt()
    ro.disconnect()
    io.disconnect()
    el.removeEventListener('pointerdown', down)
    el.removeEventListener('pointermove', move)
    el.removeEventListener('pointerup', up)
    el.removeEventListener('pointercancel', up)
    el.removeEventListener('dragstart', noDrag)
    el.classList.remove('marq--drag', 'is-dragging')
    el.style.animation = ''
    el.style.transform = ''
  }
}
