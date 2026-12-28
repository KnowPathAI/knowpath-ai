let cancelScroll: (() => void) | null = null

// Eased scroll that centres an element in its scroll container. `scrollIntoView({ behavior: 'smooth' })` is not
// reliable inside the Studio frame, so this animates scrollTop itself. It also runs with reduced motion on: the person
// just asked to travel to a slide, and a jump loses the sense of where they are.
export function glideTo(el: HTMLElement) {
  cancelScroll?.()
  let found: HTMLElement | null = el.parentElement
  while (found && !/(auto|scroll)/.test(getComputedStyle(found).overflowY)) found = found.parentElement
  if (!found) return
  const box = found
  const from = box.scrollTop
  const target =
    from + (el.getBoundingClientRect().top - box.getBoundingClientRect().top) - (box.clientHeight - el.offsetHeight) / 2
  const dist = target - from
  if (Math.abs(dist) < 2) return

  const duration = Math.min(380, 180 + Math.abs(dist) * 0.04)
  const startedAt = performance.now()
  let frame = 0
  const stop = () => {
    cancelAnimationFrame(frame)
    box.removeEventListener('wheel', stop)
    box.removeEventListener('touchstart', stop)
    cancelScroll = null
  }
  // The person grabbing the scroll wins over the animation.
  box.addEventListener('wheel', stop, { passive: true })
  box.addEventListener('touchstart', stop, { passive: true })
  cancelScroll = stop

  const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
  const tick = (now: number) => {
    const k = Math.min(1, (now - startedAt) / duration)
    box.scrollTop = from + dist * ease(k)
    if (k < 1) frame = requestAnimationFrame(tick)
    else stop()
  }
  frame = requestAnimationFrame(tick)
}
