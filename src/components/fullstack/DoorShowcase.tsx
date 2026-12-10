import { useEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  useVelocity,
  type MotionValue,
} from 'framer-motion'
import { allProjects, type DoorDef, type Project } from '../../data/content'
import { GitHubButton } from '../GitHubButton'
import ArchDiagram3D from './ArchDiagram3D'
import { diagrams } from './diagrams'
import { rgba, themes, type DoorTheme } from './themes'

const DURATION = 7000 // ms each project stays in front
const TICK = 80
const SPACING = 205 // px between card centres on the carousel
const SHOWN_TECH = 8

const mod = (a: number, n: number) => ((a % n) + n) % n

/**
 * Signed distance of card `i` from the front, in (-n/2, n/2]. Animates smoothly with `rot`; the
 * next card always sits on the right, including when there are only two cards.
 */
const offset = (i: number, rot: number, n: number) => n / 2 - mod(n / 2 - (i - rot), n)

/** True on narrow screens, so the carousel can use tighter spacing. */
function useNarrow() {
  const [narrow, setNarrow] = useState(() => window.matchMedia('(max-width: 640px)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 640px)')
    const on = () => setNarrow(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return narrow
}

function Aurora({ theme }: { theme: DoorTheme }) {
  // slow-moving blurred colour blobs behind everything, in the door's accent colours
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div
        className="absolute -left-24 -top-24 h-[28rem] w-[28rem] rounded-full blur-[100px]"
        style={{ background: rgba(theme.accent, 0.2) }}
        animate={{ x: [0, 90, 20, 0], y: [0, 50, 110, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -bottom-32 right-0 h-[26rem] w-[26rem] rounded-full blur-[110px]"
        style={{ background: rgba(theme.blob, 0.2) }}
        animate={{ x: [0, -80, -20, 0], y: [0, -60, 10, 0] }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute left-1/3 top-1/2 h-72 w-72 rounded-full blur-[90px]"
        style={{ background: rgba(theme.accent2, 0.1) }}
        animate={{ scale: [1, 1.25, 1], opacity: [0.5, 0.9, 0.5] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      />
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: `radial-gradient(${rgba(theme.accent2, 0.16)} 1px, transparent 1px)`,
          backgroundSize: '26px 26px',
          maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
        }}
      />
    </div>
  )
}

/** "Live demo" link styled like the GitHub pill, in the door's accent. */
function LiveDemoLink({ url, name, theme }: { url: string; name: string; theme: DoorTheme }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Live demo: ${name} (opens in a new tab)`}
      className="inline-flex w-fit items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-ink transition-all duration-300 hover:brightness-110"
      style={{ background: `rgb(${theme.accent})`, borderColor: `rgb(${theme.accent})`, boxShadow: `0 0 24px ${rgba(theme.accent, 0.35)}` }}
    >
      Live demo <span aria-hidden>↗</span>
    </a>
  )
}

/**
 * One card on the rotating carousel. Its position, tilt, scale, fade and blur are all derived from
 * the shared rotation value, so the cards genuinely rotate past the camera (with motion blur
 * proportional to the rotation speed) instead of just swapping.
 */
function FilmCard({
  project,
  index,
  n,
  rot,
  spacing,
  blur,
  front,
  still,
  theme,
}: {
  project: Project
  index: number
  n: number
  rot: MotionValue<number>
  spacing: number
  blur: MotionValue<number>
  front: boolean
  still: boolean
  theme: DoorTheme
}) {
  const p = useTransform(rot, (r) => offset(index, r, n))
  const x = useTransform(p, (v) => v * spacing)
  const z = useTransform(p, (v) => -Math.abs(v) * 170)
  const rotateY = useTransform(p, (v) => -v * 34)
  const scale = useTransform(p, (v) => 1 - Math.min(Math.abs(v), 1.5) * 0.1)
  const opacity = useTransform(p, (v) => {
    const a = Math.abs(v)
    return a <= 1 ? 1 - a * 0.5 : Math.max(0, 1.5 - a)
  })
  const filter = useTransform([p, blur], ([v, b]) => `blur(${Math.min(5, Math.abs(v as number) * 2 + (b as number)).toFixed(2)}px)`)
  const zIndex = useTransform(p, (v) => 10 - Math.round(Math.abs(v) * 4))
  const shown = project.tech.slice(0, SHOWN_TECH)
  const extra = project.tech.length - shown.length

  return (
    <motion.article
      aria-hidden={!front}
      inert={!front} // side cards are decorative: not focusable, so keyboard focus never scrolls the clipped carousel
      className="absolute w-[22rem] max-w-[84%]"
      style={{ x, z, rotateY, scale, opacity, filter, zIndex, transformStyle: 'preserve-3d', pointerEvents: front ? 'auto' : 'none' }}
    >
      {/* rotating light border on the front card */}
      <div className="relative h-[39rem] overflow-hidden rounded-[2.4rem] p-[1.5px] sm:h-[28rem]">
        {front && !still && (
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 h-[220%] w-[220%]"
            style={{
              background: `conic-gradient(from 0deg, transparent 0 55%, rgb(${theme.accent}) 75%, rgb(${theme.accent2}) 88%, transparent 100%)`,
              animation: 'fsSpin 7s linear infinite',
            }}
          />
        )}
        <div
          className="relative flex h-full flex-col rounded-[2.3rem] border border-white/10 p-6 backdrop-blur-xl sm:p-7"
          style={{ background: `linear-gradient(to bottom, ${theme.cardFrom}f2, ${theme.cardTo}f2)` }}
        >
          <span aria-hidden="true" className="pointer-events-none absolute right-6 top-3 font-serif text-[5.5rem] italic leading-none text-white/[0.05]">
            {String(index + 1).padStart(2, '0')}
          </span>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.25em]" style={{ color: theme.tag }}>
            {project.tag}
          </p>
          <h2 className="mt-3 text-[1.65rem] font-light leading-[1.1] tracking-tight">{project.title}</h2>
          {project.subtitle && <p className="mt-1 font-serif text-[1.05rem] italic text-cream/60">{project.subtitle}</p>}
          <p className="mt-3 text-[0.82rem] leading-relaxed text-cream/75">{project.description}</p>

          <ul className="mt-4 flex flex-wrap gap-1.5">
            {shown.map((t) => (
              <li key={t} className="rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-0.5 font-mono text-[9.5px] tracking-wide text-cream/85">
                {t}
              </li>
            ))}
            {extra > 0 && <li className="rounded-full border border-white/10 px-2.5 py-0.5 font-mono text-[9.5px] text-cream/60">+{extra}</li>}
          </ul>

          <div className="mt-auto flex flex-wrap gap-2 pt-4">
            <GitHubButton url={project.githubUrl} name={project.title} size={project.liveUrl ? 'sm' : 'md'} />
            {project.liveUrl && <LiveDemoLink url={project.liveUrl} name={project.title} theme={theme} />}
          </div>
        </div>
      </div>
    </motion.article>
  )
}

/**
 * Door showcase: the door's projects play automatically on a rotating, cinematic card carousel
 * (film perforations, vignette, grain, light sweeps, motion blur), each with a live,
 * pointer-reactive architecture diagram, all in the door's own accent colour. Pauses on
 * hover/focus; prev/next/play controls and arrow keys; no autoplay or looping with reduced motion.
 * A door with a single project shows that project without the carousel controls.
 */
export default function DoorShowcase({ door }: { door: DoorDef }) {
  const theme = themes[door.id]
  const reduce = useReducedMotion() ?? false
  const narrow = useNarrow()
  const items = door.projectIds.map((id) => ({ id, project: allProjects[id] }))
  const n = items.length
  const multi = n > 1

  const [turn, setTurn] = useState(0) // unbounded step counter: the carousel rotates toward it
  const active = mod(turn, n)
  const [playing, setPlaying] = useState(!reduce)
  const [hold, setHold] = useState(false) // hovered or focused
  const [progress, setProgress] = useState(0)
  const [pointer, setPointer] = useState({ x: 0, y: 0 })
  const stage = useRef<HTMLDivElement>(null)
  const clock = useRef(0) // progress lives in a ref so the timer has no side effects inside state updaters

  // the shared rotation: eases (cinematic in-out curve) toward the current step
  const rot = useMotionValue(0)
  useEffect(() => {
    const c = animate(rot, turn, reduce ? { duration: 0 } : { duration: 1.3, ease: [0.7, 0, 0.2, 1] })
    return () => c.stop()
  }, [turn, rot, reduce])
  const vel = useVelocity(rot)
  const blur = useTransform(vel, (v) => Math.min(3, Math.abs(v) * 1.6))
  const perfX = useTransform(rot, (r) => `${(-r * SPACING * 1.2).toFixed(1)}px`)

  // jump to project i by the shortest way round
  const go = (i: number) => {
    if (!multi) return
    const delta = mod(i - active + n / 2, n) - n / 2
    if (delta === 0) return
    setTurn((t) => t + delta)
    clock.current = 0
    setProgress(0)
  }

  // autoplay clock
  useEffect(() => {
    if (!multi || !playing || hold) return
    const id = setInterval(() => {
      if (document.hidden) return
      clock.current += TICK / DURATION
      if (clock.current >= 1) {
        clock.current = 0
        setTurn((t) => t + 1)
      }
      setProgress(clock.current)
    }, TICK)
    return () => clearInterval(id)
  }, [multi, playing, hold])

  const onMove = (e: React.PointerEvent) => {
    const r = stage.current?.getBoundingClientRect()
    if (!r || reduce) return
    setPointer({
      x: ((e.clientX - r.left) / r.width) * 2 - 1,
      y: ((e.clientY - r.top) / r.height) * 2 - 1,
    })
  }

  const current = items[active]
  const diagram = diagrams[current.id]
  const btn = 'grid h-9 w-9 place-items-center rounded-full border border-white/15 text-cream/80 transition hover:border-champagne hover:text-champagne'

  return (
    <section
      aria-roledescription={multi ? 'carousel' : undefined}
      aria-label={`${door.title} projects`}
      data-showcase={door.id}
      className="relative isolate mx-auto mt-12 max-w-[72rem] overflow-clip rounded-[2.4rem] border border-white/10 p-5 md:p-9"
      style={{ background: `${theme.panel}e6`, boxShadow: `0 40px 120px -40px ${rgba(theme.accent, 0.35)}` }}
      onPointerEnter={() => setHold(true)}
      onPointerLeave={() => {
        setHold(false)
        setPointer({ x: 0, y: 0 })
      }}
      onFocus={() => setHold(true)}
      onBlur={() => setHold(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(active + 1)
        if (e.key === 'ArrowLeft') go(active - 1)
      }}
    >
      <Aurora theme={theme} />

      {/* top bar: live chip, counter, controls */}
      <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <span
            className="inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em]"
            style={{ borderColor: rgba(theme.accent, 0.45), background: rgba(theme.accent, 0.1), color: theme.tag }}
          >
            <span className="relative flex h-1.5 w-1.5">
              {!reduce && <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-70" style={{ background: `rgb(${theme.accent})` }} />}
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full" style={{ background: `rgb(${theme.accent})` }} />
            </span>
            Live
          </span>
          {multi && (
            <span className="font-mono text-[11px] tracking-[0.2em] text-cream/65">
              {String(active + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
            </span>
          )}
        </div>

        {multi && (
          <div className="flex items-center gap-2" role="group" aria-label="Carousel controls">
            <button type="button" onClick={() => go(active - 1)} aria-label="Previous project" className={btn}>
              ←
            </button>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-pressed={!playing}
              aria-label={playing ? 'Pause autoplay' : 'Start autoplay'}
              className="grid h-9 min-w-[5.2rem] place-items-center rounded-full border border-white/15 px-4 font-mono text-[10px] uppercase tracking-[0.18em] text-cream/80 transition hover:border-champagne hover:text-champagne"
            >
              {playing ? 'Pause' : 'Play'}
            </button>
            <button type="button" onClick={() => go(active + 1)} aria-label="Next project" className={btn}>
              →
            </button>
          </div>
        )}
      </div>

      {/* project tabs with progress */}
      {multi && (
        <ol className="relative z-10 mt-5 grid gap-2" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }} aria-label="Projects">
          {items.map(({ project }, i) => (
            <li key={project.title}>
              <button type="button" onClick={() => go(i)} aria-current={i === active ? 'true' : undefined} className="group w-full text-left">
                <span className="relative block h-[3px] overflow-hidden rounded-full bg-white/15">
                  <span
                    className="absolute inset-y-0 left-0 rounded-full"
                    style={{
                      width: i === active ? `${progress * 100}%` : '0%',
                      background: `linear-gradient(to right, rgb(${theme.accent}), rgb(${theme.accent2}))`,
                    }}
                  />
                </span>
                <span className={`mt-2 block truncate font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${i === active ? 'text-cream' : 'text-cream/55 group-hover:text-cream/80'}`}>
                  {String(i + 1).padStart(2, '0')} · {project.title}
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}

      <div ref={stage} onPointerMove={onMove} className={`relative z-10 grid items-center gap-8 lg:grid-cols-[1fr_1fr] ${multi ? 'mt-7' : 'mt-6'}`}>
        {/* the film window: rotating card carousel */}
        <div className="relative h-[44rem] overflow-clip rounded-[2.2rem] border border-white/10 bg-black/40 sm:h-[33.5rem]" style={{ perspective: 1500 }}>
          {/* film perforations scroll with the rotation */}
          {[0, 1].map((row) => (
            <motion.div
              key={row}
              aria-hidden="true"
              className={`absolute inset-x-0 z-20 h-[18px] ${row === 0 ? 'top-0' : 'bottom-0'}`}
              style={{
                backgroundImage: `repeating-linear-gradient(90deg, ${rgba(theme.accent2, 0.22)} 0 11px, transparent 11px 26px)`,
                backgroundSize: '26px 7px',
                backgroundRepeat: 'repeat-x',
                backgroundPositionY: 'center',
                backgroundPositionX: perfX,
                maskImage: 'linear-gradient(90deg, transparent, black 12%, black 88%, transparent)',
              }}
            />
          ))}

          <div className="absolute inset-0 grid place-items-center" style={{ transformStyle: 'preserve-3d' }}>
            {items.map(({ project }, i) => (
              <FilmCard
                key={project.title}
                project={project}
                index={i}
                n={n}
                rot={rot}
                spacing={narrow ? 120 : SPACING}
                blur={blur}
                front={i === active}
                still={reduce}
                theme={theme}
              />
            ))}
          </div>

          {/* cinematic dressing: vignette, grain, light sweep on every cut */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30" style={{ background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.65) 100%)' }} />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 opacity-[0.13] mix-blend-overlay"
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
              animation: reduce ? undefined : 'fsGrain 0.9s steps(4) infinite',
            }}
          />
          {!reduce && multi && (
            <motion.div
              key={turn}
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 z-30 w-1/2"
              style={{ background: `linear-gradient(100deg, transparent, ${rgba(theme.accent2, 0.26)}, transparent)`, mixBlendMode: 'screen' }}
              initial={{ left: '-60%', opacity: 0 }}
              animate={{ left: '120%', opacity: [0, 1, 0] }}
              transition={{ duration: 1.3, ease: 'easeInOut' }}
            />
          )}
        </div>

        {/* live architecture diagram */}
        <div className="relative">
          <div className="mb-1 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-cream/60">
            <span>Architecture · live data flow</span>
            <span className="hidden md:inline">move the cursor to tilt</span>
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, rotateY: 12, scale: 0.96 }}
              animate={{ opacity: 1, rotateY: 0, scale: 1 }}
              exit={{ opacity: 0, rotateY: -12, scale: 0.96 }}
              transition={{ duration: 0.5 }}
            >
              <ArchDiagram3D diagram={diagram} pointer={pointer} theme={theme} />
            </motion.div>
          </AnimatePresence>
          <p className="mt-1 text-center font-mono text-[10px] tracking-[0.14em] text-cream/60" aria-live={playing ? 'off' : 'polite'}>
            {diagram.caption}
          </p>
        </div>
      </div>

      <style>{`
        @keyframes fsSpin { to { transform: translate(-50%, -50%) rotate(360deg); } }
        @keyframes fsGrain { 0% { background-position: 0 0 } 25% { background-position: -40px 30px } 50% { background-position: 30px -20px } 75% { background-position: -20px -40px } 100% { background-position: 0 0 } }
      `}</style>
    </section>
  )
}
