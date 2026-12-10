import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import { achCards, ease, Icon, label, type AchCard } from './cards'

const N = achCards.length
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}

interface Geo {
  cx: number
  cy: number
  rx: number
  ry: number
  w: number
  h: number
  mr: number
}

function useSize(ref: React.RefObject<HTMLElement | null>) {
  const [size, setSize] = useState({ w: 0, h: 0 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }))
    ro.observe(el)
    setSize({ w: el.clientWidth, h: el.clientHeight })
    return () => ro.disconnect()
  }, [ref])
  return size
}

/** Information streams out of the moon: blocks start toward it and settle into place. */
const container = {
  hidden: { transition: { staggerChildren: 0.03, staggerDirection: -1 } },
  show: { transition: { staggerChildren: 0.13, delayChildren: 0.2 } },
}
const flowIn = (fromX: number, fromY: number) => ({
  hidden: { opacity: 0, x: -fromX, y: fromY, scale: 0.7, filter: 'blur(10px)', transition: { duration: 0.25 } },
  show: { opacity: 1, x: 0, y: 0, scale: 1, filter: 'blur(0px)', transition: { duration: 0.85, ease } },
})

function CardBody({ card, still, fromX, fromY }: { card: AchCard; still: boolean; fromX: number; fromY: number }) {
  const v = flowIn(fromX, fromY)
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      exit="hidden"
      className="flex h-full flex-col gap-3 overflow-y-auto p-5 [scrollbar-width:none]"
    >
      <motion.div variants={v} className="flex items-center gap-3">
        <Icon name={card.icon} still={still} />
        <div>
          <p className={label}>{card.eyebrow}</p>
          <h3 className="font-serif text-[26px] leading-[1.05] text-white">{card.title}</h3>
        </div>
      </motion.div>
      {card.blocks(still).map((b, i) => (
        <motion.div key={i} variants={v}>
          {b}
        </motion.div>
      ))}
    </motion.div>
  )
}

function Compact({ card, still }: { card: AchCard; still: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="flex h-full flex-col items-center justify-center gap-4 p-5 text-center"
    >
      <Icon name={card.icon} still={still} size="lg" />
      <p className={label}>{card.eyebrow}</p>
      <h3 className="font-serif text-[40px] leading-[1.05] text-white">{card.title}</h3>
    </motion.div>
  )
}

const shell =
  'absolute left-0 top-0 overflow-hidden rounded-[1.75rem] border border-white/15 shadow-[0_24px_70px_rgba(0,0,0,0.55)] backdrop-blur-xl'
const shellBg = { background: 'linear-gradient(160deg, rgba(36,33,26,0.93), rgba(9,9,11,0.95))' }

function OrbitCard({
  card,
  i,
  rot,
  geo,
  w,
  h,
  active,
  still,
  onHover,
  onPick,
}: {
  card: AchCard
  i: number
  rot: MotionValue<number>
  geo: MotionValue<Geo>
  w: number
  h: number
  active: boolean
  still: boolean
  onHover: (v: boolean) => void
  onPick: () => void
}) {
  const place = (r: number, g: Geo) => {
    const a = i * (Math.PI / 2) - r
    const c = Math.cos(a)
    const s = Math.sin(a)
    const f = smooth(0.55, 1, c)
    return {
      x: g.cx + c * g.rx - g.w / 2,
      y: g.cy + s * g.ry - g.h / 2,
      scale: 0.42 + 0.58 * f,
      opacity: (0.38 + 0.62 * Math.pow((c + 1) / 2, 1.4)) * (s < -0.2 ? 0.55 : 1),
      z: Math.round(10 + c * 5 + s * 3),
    }
  }
  const x = useTransform([rot, geo as unknown as MotionValue<number>], ([r, g]: number[]) => place(r, g as unknown as Geo).x)
  const y = useTransform([rot, geo as unknown as MotionValue<number>], ([r, g]: number[]) => place(r, g as unknown as Geo).y)
  const scale = useTransform([rot, geo as unknown as MotionValue<number>], ([r, g]: number[]) => place(r, g as unknown as Geo).scale)
  const opacity = useTransform([rot, geo as unknown as MotionValue<number>], ([r, g]: number[]) => place(r, g as unknown as Geo).opacity)
  const zIndex = useTransform([rot, geo as unknown as MotionValue<number>], ([r, g]: number[]) => place(r, g as unknown as Geo).z)

  return (
    <motion.article
      style={{ x, y, scale, opacity, zIndex, width: w, height: h, ...shellBg }}
      className={`${shell} ${active ? '' : 'cursor-pointer'}`}
      onPointerEnter={() => active && onHover(true)}
      onPointerLeave={() => onHover(false)}
      onFocus={() => active && onHover(true)}
      onBlur={() => onHover(false)}
      onClick={() => !active && onPick()}
      aria-label={`${card.eyebrow}`}
    >
      {/* light band travelling along the top edge */}
      {!still && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 z-10 h-px w-1/2 bg-gradient-to-r from-transparent via-champagne to-transparent"
          animate={{ x: ['-60%', '220%'] }}
          transition={{ duration: 4.5 + i, repeat: Infinity, ease: 'linear' }}
        />
      )}
      <AnimatePresence mode="wait">
        {active ? (
          <CardBody key="full" card={card} still={still} fromX={w * 0.9} fromY={0} />
        ) : (
          <Compact key="compact" card={card} still={still} />
        )}
      </AnimatePresence>
    </motion.article>
  )
}

/** Gold light streaming from the moon to the card that has just arrived. */
function FlowStream({ g }: { g: Geo }) {
  const sx = g.cx + g.mr * 0.6
  const sy = g.cy
  const ex = g.cx + g.rx - g.w / 2 + 4
  const ey = g.cy
  const mx = (sx + ex) / 2
  const particles = useMemo(() => {
    let seed = 5
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    return Array.from({ length: 22 }, () => ({
      dy: (rnd() - 0.5) * g.h * 0.75,
      arc: (rnd() - 0.5) * 140,
      delay: rnd() * 0.8,
      dur: 0.9 + rnd() * 0.7,
    }))
  }, [g.h])
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-[5]">
      <svg className="absolute inset-0 h-full w-full overflow-visible">
        <motion.path
          d={`M${sx} ${sy} C ${sx + (ex - sx) * 0.35} ${sy - 110}, ${sx + (ex - sx) * 0.7} ${sy + 110}, ${ex} ${ey}`}
          fill="none"
          stroke="#E8D9A8"
          strokeWidth={2}
          strokeLinecap="round"
          style={{ filter: 'drop-shadow(0 0 6px rgba(232,217,168,0.9))' }}
          initial={{ pathLength: 0, opacity: 0.9 }}
          animate={{ pathLength: 1, opacity: [0.9, 0.9, 0] }}
          transition={{ duration: 1.4, ease: 'easeOut' }}
        />
      </svg>
      <motion.span
        className="absolute rounded-full border border-champagne"
        style={{ left: g.cx - g.mr, top: g.cy - g.mr, width: g.mr * 2, height: g.mr * 2 }}
        initial={{ scale: 0.9, opacity: 0.8 }}
        animate={{ scale: 1.6, opacity: 0 }}
        transition={{ duration: 1.4, ease: 'easeOut' }}
      />
      {particles.map((p, k) => (
        <motion.span
          key={k}
          className="absolute left-0 top-0 h-1.5 w-1.5 rounded-full bg-[#fff1c9] shadow-[0_0_10px_3px_rgba(232,217,168,0.8)]"
          initial={{ x: sx, y: sy, opacity: 0 }}
          animate={{
            x: [sx, mx + p.arc, ex],
            y: [sy, sy + p.dy * 0.5 + p.arc * 0.3, ey + p.dy],
            opacity: [0, 1, 0],
            scale: [0.6, 1.4, 0.5],
          }}
          transition={{ duration: p.dur, delay: p.delay, ease: 'easeInOut' }}
        />
      ))}
    </div>
  )
}

/** Narrow screens: no orbit, just the four cards one under the other, each streaming in on view. */
function StackCard({ card, still }: { card: AchCard; still: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.25 })
  return (
    <div ref={ref} className="relative overflow-hidden rounded-[1.75rem] border border-white/15 backdrop-blur-xl" style={shellBg}>
      <AnimatePresence>{seen && <CardBody key="b" card={card} still={still} fromX={0} fromY={-70} />}</AnimatePresence>
      {!seen && <div className="h-64" />}
    </div>
  )
}

/**
 * The achievements stage: four cards revolve around the moon. Only the card that has arrived on
 * the right is open; its text streams out of the moon. Hovering it (or focusing inside it)
 * stops the revolution so it can be read in peace.
 */
export function Orbit() {
  const still = !!useReducedMotion()
  const wrap = useRef<HTMLDivElement>(null)
  const { w: W, h: H } = useSize(wrap)
  const inView = useInView(wrap, { amount: 0.55 })
  const narrow = W > 0 && (W < 900 || H < 520)

  const rot = useMotionValue(0)
  const [front, setFront] = useState(0) // card that is open; -1 while the ring is turning
  const [paused, setPaused] = useState(false)
  const anim = useRef<ReturnType<typeof animate> | null>(null)

  const w = clamp(W * 0.27, 320, 420)
  const h = Math.min(H * 0.8, 610)
  const g: Geo = useMemo(() => {
    const cx = W / 2
    const mr = W * 0.1
    const rx = Math.min(W * 0.27, W / 2 - w / 2 - 16)
    return { cx, cy: H * 0.45, rx, ry: H * 0.27, w, h, mr }
  }, [W, H, w, h])
  const geo = useMotionValue(g)
  useEffect(() => geo.set(g), [g, geo])

  const go = useCallback(
    (to: number) => {
      const cur = rot.get()
      const base = to * (Math.PI / 2)
      const target = base + Math.round((cur - base) / (2 * Math.PI)) * 2 * Math.PI
      anim.current?.stop()
      if (Math.abs(target - cur) < 1e-3) {
        setFront(to)
        return
      }
      setFront(-1)
      anim.current = animate(rot, target, {
        duration: still ? 0.01 : 1.6,
        ease: [0.65, 0, 0.35, 1],
        onComplete: () => setFront(to),
      })
    },
    [rot, still],
  )

  // revolve on its own, but never while the open card is being read
  useEffect(() => {
    if (narrow || front < 0 || paused || !inView) return
    const t = window.setTimeout(() => go((front + 1) % N), 10000)
    return () => window.clearTimeout(t)
  }, [front, paused, inView, narrow, go])

  useEffect(() => () => anim.current?.stop(), [])

  return (
    <div ref={wrap} className="relative h-screen w-full overflow-hidden">
      <div className="pointer-events-none absolute left-6 top-24 z-30 md:left-16">
        <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.25em] text-champagne/80">
          [08] Beyond the classroom
        </p>
        <h2 className="text-3xl font-light leading-[1.05] tracking-tight md:text-5xl">
          Certifications &amp; <i className="accent">hosting activities</i>
        </h2>
      </div>

      {narrow ? (
        <div className="absolute inset-0 overflow-y-auto px-6 pb-16 pt-56">
          <div className="flex flex-col gap-5">
            {achCards.map((c) => (
              <StackCard key={c.id} card={c} still={still} />
            ))}
          </div>
        </div>
      ) : (
        W > 0 && (
          <>
            {inView && front >= 0 && !still && <FlowStream key={front} g={g} />}
            {achCards.map((c, i) => (
              <OrbitCard
                key={c.id}
                card={c}
                i={i}
                rot={rot}
                geo={geo}
                w={w}
                h={h}
                active={inView && front === i}
                still={still}
                onHover={setPaused}
                onPick={() => go(i)}
              />
            ))}

            {/* controls */}
            <div className="absolute inset-x-0 bottom-6 z-30 flex items-center justify-center gap-4">
              <button
                type="button"
                aria-label="Previous"
                onClick={() => go((Math.max(front, 0) + N - 1) % N)}
                className="grid h-9 w-9 place-items-center rounded-full border border-white/25 text-white/80 transition-colors hover:border-champagne hover:text-champagne"
              >
                ←
              </button>
              <div className="flex items-center gap-2">
                {achCards.map((c, i) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-label={`Show ${c.eyebrow}`}
                    onClick={() => go(i)}
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      front === i ? 'w-9 bg-champagne' : 'w-4 bg-white/30 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                aria-label="Next"
                onClick={() => go((Math.max(front, 0) + 1) % N)}
                className="grid h-9 w-9 place-items-center rounded-full border border-white/25 text-white/80 transition-colors hover:border-champagne hover:text-champagne"
              >
                →
              </button>
              <span className="w-40 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.2em] text-champagne/80">
                {paused ? 'Paused · read on' : ''}
              </span>
            </div>
          </>
        )
      )}
    </div>
  )
}
