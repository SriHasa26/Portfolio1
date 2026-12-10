import { useEffect, useState } from 'react'

/** Counts 0 -> target while `active`; resets to 0 when inactive so it replays on re-entry. */
export function useCountUp(target: number, active: boolean, duration = 1.8, delay = 0) {
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (!active) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setValue(0)
      return
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target)
      return
    }
    let raf = 0
    const start = performance.now() + delay * 1000
    const tick = (now: number) => {
      const k = Math.min(1, Math.max(0, (now - start) / (duration * 1000)))
      setValue(target * (1 - Math.pow(1 - k, 3)))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, active, duration, delay])

  return value
}
