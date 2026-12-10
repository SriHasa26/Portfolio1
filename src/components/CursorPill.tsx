import { useEffect, useRef } from 'react'
import { useDoors } from '../store/doors'
import { useTransition } from '../store/transition'

/** "Click to enter" pill that follows the cursor while a 3D door is hovered. */
export function CursorPill() {
  const { hovered, source } = useDoors()
  const { phase } = useTransition()
  const ref = useRef<HTMLDivElement>(null)
  const show = hovered >= 0 && source === 'door' && phase === 'idle'

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let x = 0
    let y = 0
    let raf = 0
    const move = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        el.style.transform = `translate3d(${x + 18}px, ${y + 18}px, 0)`
      })
    }
    window.addEventListener('pointermove', move)
    return () => {
      window.removeEventListener('pointermove', move)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-40"
      style={{ transform: 'translate3d(-200px,-200px,0)' }}
    >
      <div
        className={`flex items-center gap-2 rounded-full bg-champagne px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] text-ink shadow-[0_0_30px_rgba(232,217,168,0.35)] transition-all duration-300 ${
          show ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
        }`}
      >
        Click to enter <span aria-hidden>→</span>
      </div>
    </div>
  )
}
