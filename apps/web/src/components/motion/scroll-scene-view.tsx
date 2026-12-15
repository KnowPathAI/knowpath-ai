import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useRef, type ReactNode } from 'react'
import gsap from 'gsap'
import { useDemo } from '@/stores/demo'
gsap.registerPlugin(ScrollTrigger)
export function ScrollScene({
  children,
  pin = false,
  className = '',
}: {
  children: ReactNode
  pin?: boolean
  className?: string
}) {
  const ref = useRef<HTMLElement>(null)
  const locale = useDemo((s) => s.locale)
  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const root = ref.current
      if (!root) return
      const papers = root.querySelectorAll('.source-paper')
      if (papers.length)
        gsap.fromTo(
          papers,
          { x: (i: number) => (i % 2 ? 35 : -35), rotation: (i: number) => (i % 2 ? 8 : -8) },
          {
            x: 0,
            rotation: 0,
            stagger: 0.1,
            scrollTrigger: { trigger: root, start: 'top 85%', end: 'center center', scrub: 1 },
          },
        )
      const nodes = root.querySelectorAll('.hero-visual circle')
      if (nodes.length)
        gsap.from(nodes, {
          opacity: 0.15,
          scale: 0.8,
          transformOrigin: 'center',
          stagger: 0.1,
          scrollTrigger: { trigger: root, start: 'top 80%', end: 'center center', scrub: 1 },
        })
      gsap.from(root.querySelectorAll('[data-reveal]'), {
        opacity: 0,
        y: 24,
        duration: 0.7,
        stagger: 0.08,
        scrollTrigger: { trigger: root, start: 'top 85%', once: true },
      })
    })
    if (pin)
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const root = ref.current
        if (!root) return
        gsap
          .timeline({
            scrollTrigger: { trigger: root, start: 'top 15%', end: '+=420', pin: true, scrub: 1 },
          })
          .fromTo(
            root.querySelector('[data-citation-highlight]'),
            { backgroundColor: 'transparent' },
            { backgroundColor: 'var(--accent)', duration: 1 },
          )
      })
    return () => mm.revert()
  }, [pin, locale])
  return (
    <section ref={ref} className={className}>
      {children}
    </section>
  )
}
