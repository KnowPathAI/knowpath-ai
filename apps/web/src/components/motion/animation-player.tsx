import { lazy } from 'react'
import { Suspense, useEffect, useRef, useState } from 'react'
import type { LottieHandle } from 'lottie-react'
import { useT } from '@/i18n'
import { Pipeline } from './pipeline'
const Lottie = lazy(() => import('./lottie-player'))
export function AnimationPlayer() {
  const t = useT()
  const ref = useRef<HTMLDivElement>(null),
    player = useRef<LottieHandle | null>(null)
  const [visible, setVisible] = useState(false),
    [data, setData] = useState<object | null>(null)
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      rootMargin: '100px',
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!visible || reduced || data) return
    const controller = new AbortController()
    fetch('/animations/pipeline.json', { signal: controller.signal })
      .then((r) => r.json())
      .then((value: object) => setData(value))
      .catch(() => {})
    return () => controller.abort()
  }, [visible, reduced, data])
  useEffect(() => {
    if (visible && !reduced) player.current?.play()
    else player.current?.pause()
  }, [visible, reduced, data])
  return (
    <div
      ref={ref}
      className="relative flex h-56 items-center justify-center rounded-xl border bg-card"
      role="img"
      aria-label={t('ingestTitle')}
    >
      {data && !reduced ? (
        <Suspense fallback={<Pipeline />}>
          <Lottie
            src={data}
            lottieRef={player}
            autoplay={false}
            loop={false}
            subscriptions={{
              ready: () => {
                if (visible && !reduced) player.current?.play()
              },
            }}
            className="h-full w-full"
          />
        </Suspense>
      ) : (
        <Pipeline />
      )}
    </div>
  )
}
