import { useRef, type ReactNode } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

interface Props {
  href: string
  children: ReactNode
  /** Open in a new tab (external links). */
  external?: boolean
  /** Pull radius in px around the button. */
  radius?: number
}

/**
 * Pill button that leans toward the cursor when it comes close ("magnetic"), with the label
 * moving a little further than the shell. Springs back on leave. Plain link for touch/keyboard.
 */
export function MagneticButton({ href, children, external = false, radius = 90 }: Props) {
  const ref = useRef<HTMLAnchorElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 })
  const lx = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 })
  const ly = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 })

  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const dx = e.clientX - (r.left + r.width / 2)
    const dy = e.clientY - (r.top + r.height / 2)
    x.set(dx * 0.35)
    y.set(dy * 0.35)
    lx.set(dx * 0.15)
    ly.set(dy * 0.15)
  }
  const leave = () => {
    x.set(0)
    y.set(0)
    lx.set(0)
    ly.set(0)
  }

  return (
    // the padded wrapper widens the "magnetic" field beyond the button itself
    <div
      onPointerMove={move}
      onPointerLeave={leave}
      className="inline-block"
      style={{ padding: radius / 2 }}
    >
      <motion.a
        ref={ref}
        href={href}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        style={{ x: sx, y: sy }}
        className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-champagne px-8 py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-ink shadow-[0_0_40px_rgba(232,217,168,0.25)] transition-shadow duration-300 hover:shadow-[0_0_60px_rgba(232,217,168,0.5)] focus-visible:shadow-[0_0_60px_rgba(232,217,168,0.5)]"
      >
        <motion.span style={{ x: lx, y: ly }} className="inline-flex items-center gap-3">
          {children}
          <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
            →
          </span>
        </motion.span>
      </motion.a>
    </div>
  )
}
