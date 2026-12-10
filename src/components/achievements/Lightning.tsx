import { useEffect, useMemo, useState } from 'react'
import { motion, useReducedMotion, useTransform, type MotionValue } from 'framer-motion'

const MOON = { x: 50, y: 44 } // percent of the viewport: where the 3D moon sits
// roughly where the five leadership cards hang
const STARTS = [
  { x: 10, y: 54 },
  { x: 29, y: 56 },
  { x: 47, y: 62 },
  { x: 66, y: 56 },
  { x: 86, y: 52 },
]

/** Jagged bolt from a to b (pixel coordinates), deterministic. */
function bolt(a: { x: number; y: number }, b: { x: number; y: number }, seed: number, jitter: number) {
  let s = seed
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  const segs = 9
  const dx = b.x - a.x
  const dy = b.y - a.y
  const len = Math.hypot(dx, dy)
  const nx = -dy / len
  const ny = dx / len
  let d = `M${a.x} ${a.y}`
  for (let k = 1; k < segs; k++) {
    const t = k / segs
    const j = (rnd() - 0.5) * jitter * Math.sin(Math.PI * t)
    d += ` L${(a.x + dx * t + nx * j).toFixed(1)} ${(a.y + dy * t + ny * j).toFixed(1)}`
  }
  return d + ` L${b.x} ${b.y}`
}

function Bolt({ d, p, i }: { d: string; p: MotionValue<number>; i: number }) {
  const draw = useTransform(p, [0.1 + i * 0.04, 0.5 + i * 0.03], [0, 1])
  const op = useTransform(p, [0.08, 0.15, 0.7, 0.8], [0, 1, 1, 0])
  return (
    <motion.g style={{ opacity: op }}>
      {/* wide glow */}
      <motion.path
        d={d}
        fill="none"
        stroke="#E8D9A8"
        strokeWidth={9}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ pathLength: draw, filter: 'blur(6px)' }}
        animate={{ opacity: [0.5, 0.9, 0.4, 1, 0.6] }}
        transition={{ duration: 0.5 + i * 0.07, repeat: Infinity }}
      />
      {/* hot core */}
      <motion.path
        d={d}
        fill="none"
        stroke="#FFF6DC"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ pathLength: draw }}
        animate={{ opacity: [1, 0.6, 1, 0.8, 1] }}
        transition={{ duration: 0.35 + i * 0.05, repeat: Infinity }}
      />
    </motion.g>
  )
}

/** One falling light streak; they speed up and brighten with the scroll. */
function Streak({ left, dur, delay, h }: { left: number; dur: number; delay: number; h: number }) {
  return (
    <motion.span
      aria-hidden
      className="absolute w-px bg-gradient-to-b from-transparent via-champagne to-transparent"
      style={{ left: `${left}%`, height: h }}
      initial={{ top: '-20%' }}
      animate={{ top: '110%' }}
      transition={{ duration: dur, delay, repeat: Infinity, ease: 'easeIn' }}
    />
  )
}

/**
 * Transition between the leadership cards and the achievements: bolts leap from the cards into
 * the moon, speed streaks rush past, the moon flashes and the cards are drawn in.
 * `p` runs 0..1 over the pinned scroll distance.
 */
export function Lightning({ p }: { p: MotionValue<number> }) {
  const still = !!useReducedMotion()
  const [vp, setVp] = useState({ w: 1440, h: 900 })
  useEffect(() => {
    const on = () => setVp({ w: window.innerWidth, h: window.innerHeight })
    on()
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  const bolts = useMemo(() => {
    const px = (q: { x: number; y: number }) => ({ x: (q.x / 100) * vp.w, y: (q.y / 100) * vp.h })
    return STARTS.map((s, i) => bolt(px(s), px(MOON), 7 + i * 13, vp.h * 0.09))
  }, [vp])
  const streaks = useMemo(() => {
    let s = 3
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
    return Array.from({ length: 34 }, () => ({
      left: rnd() * 100,
      dur: 0.5 + rnd() * 0.7,
      delay: rnd() * 1.2,
      h: 60 + rnd() * 140,
    }))
  }, [])

  const streakOp = useTransform(p, [0.05, 0.3, 0.75, 0.95], [0, 0.85, 0.85, 0])
  const flash = useTransform(p, [0.55, 0.72, 0.9], [0, 0.95, 0])
  const flashScale = useTransform(p, [0.55, 0.9], [0.4, 3.2])
  const tint = useTransform(p, [0, 0.5], [0, 0.55])
  const caption = useTransform(p, [0.72, 0.9], [0, 1])
  const captionY = useTransform(p, [0.72, 0.9], [20, 0])

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div className="absolute inset-0 bg-ink" style={{ opacity: tint }} />
      {!still && (
        <motion.div className="absolute inset-0" style={{ opacity: streakOp }}>
          {streaks.map((s, i) => (
            <Streak key={i} {...s} />
          ))}
        </motion.div>
      )}
      <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${vp.w} ${vp.h}`}>
        {bolts.map((d, i) => (
          <Bolt key={i} d={d} p={p} i={i} />
        ))}
      </svg>
      {/* the moon flares as the cards arrive */}
      <motion.div
        className="absolute rounded-full"
        style={{
          left: `${MOON.x}%`,
          top: `${MOON.y}%`,
          width: '30vmin',
          height: '30vmin',
          x: '-50%',
          y: '-50%',
          opacity: flash,
          scale: flashScale,
          background: 'radial-gradient(circle, rgba(255,246,220,0.95), rgba(232,217,168,0.35) 45%, transparent 70%)',
        }}
      />
      <motion.p
        className="absolute inset-x-0 bottom-[14%] text-center font-mono text-[11px] uppercase tracking-[0.35em] text-champagne"
        style={{ opacity: caption, y: captionY }}
      >
        Now, beyond the classroom
      </motion.p>
    </div>
  )
}
