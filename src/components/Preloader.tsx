import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { reducedMotion } from '../lib/perf'
import { finishPreload, sceneReady, usePreloadDone } from '../store/preload'

const MIN_MS = 1400

/**
 * Full-screen loader shown once per visit. Progress reflects real work: web fonts, the page
 * load event and (on the home route) the first rendered frame of the 3D scene.
 */
export function Preloader() {
  const done = usePreloadDone()
  const { pathname } = useLocation()
  const [needsScene] = useState(() => pathname === '/')
  const [pct, setPct] = useState(0)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    const start = performance.now()
    const min = reducedMotion() ? 300 : MIN_MS
    let fonts = false
    let loaded = document.readyState === 'complete'
    document.fonts.ready.then(() => (fonts = true))
    window.addEventListener('load', () => (loaded = true), { once: true })
    // never hang on a slow font or asset
    const hardStop = setTimeout(() => finishPreload(), 8000)

    document.documentElement.style.overflow = 'hidden'
    let raf = 0
    let shown = 0
    const tick = () => {
      const real = (fonts ? 35 : 0) + (loaded ? 30 : 0) + (!needsScene || sceneReady.current ? 35 : 0)
      const timeFloor = Math.min(1, (performance.now() - start) / min) * 100
      const target = Math.min(real, timeFloor)
      shown += (target - shown) * 0.12
      setPct(Math.round(shown))
      if (real >= 100 && performance.now() - start >= min && shown > 99) {
        setPct(100)
        finishPreload()
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(hardStop)
    }
  }, [needsScene])

  useEffect(() => {
    if (!done) return
    document.documentElement.style.overflow = ''
    const t = setTimeout(() => setGone(true), 1000)
    return () => clearTimeout(t)
  }, [done])

  if (gone) return null

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={done ? 'Loaded' : `Loading ${pct} percent`}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink transition-opacity duration-1000 ease-in-out ${
        done ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <p className="font-serif text-6xl italic text-cream md:text-8xl">
        S<span className="text-champagne">.</span>
      </p>
      <div className="mt-10 h-px w-48 overflow-hidden bg-cream/15 md:w-64">
        <div
          className="h-full bg-champagne transition-[width] duration-150"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.3em] text-cream/60 tabular-nums">
        {String(pct).padStart(3, '0')}
      </p>
    </div>
  )
}
