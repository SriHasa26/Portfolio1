import { createRef, useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { allProjects, doors, profile, type DoorDef, type Project } from '../data/content'
import { setCover } from '../store/transition'
import { DeviceMockup } from '../components/DeviceMockup'
import { GitHubButton } from '../components/GitHubButton'
import DoorShowcase from '../components/fullstack/DoorShowcase'
import { themes } from '../components/fullstack/themes'
import { SocialIcons } from '../components/SocialIcons'

/** "Full-Stack" -> "Full-" + italic "Stack": the last word gets the serif accent. */
function AccentTitle({ title }: { title: string }) {
  const cut = Math.max(title.lastIndexOf(' '), title.lastIndexOf('-')) + 1
  return (
    <>
      {title.slice(0, cut)}
      <i className="accent">{title.slice(cut)}</i>
    </>
  )
}

function LocalTime() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 20_000)
    return () => clearInterval(id)
  }, [])
  const time = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Kolkata',
  }).format(now)
  const city = profile.location.split(',')[0]
  return (
    <div className="flex items-center gap-2 rounded-full border border-cream/15 bg-ink/60 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-cream/70 backdrop-blur-md">
      <span aria-hidden className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-champagne opacity-60" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-champagne" />
      </span>
      {city} · {time} IST
    </div>
  )
}

/** One sticky card. When the next card slides up over it, it scales down slightly and dims. */
function StackCard({
  project,
  door,
  index,
  nextRef,
  innerRef,
}: {
  project: Project
  door: DoorDef
  index: number
  nextRef: RefObject<HTMLDivElement | null> | null
  innerRef: RefObject<HTMLDivElement | null>
}) {
  const { scrollYProgress } = useScroll({
    target: nextRef ?? innerRef,
    offset: ['start end', 'start 0.3'],
  })
  const hasNext = nextRef !== null
  const scale = useTransform(scrollYProgress, [0, 1], [1, hasNext ? 0.94 : 1])
  const dim = useTransform(scrollYProgress, [0, 1], [0, hasNext ? 0.6 : 0])

  return (
    <div ref={innerRef} className="sticky" style={{ top: `calc(6.5rem + ${index * 14}px)` }}>
      <motion.article
        style={{ scale, transformOrigin: 'top center' }}
        className="relative overflow-hidden rounded-[2rem] border border-cream/10 bg-[#0b0b0d] p-7 shadow-[0_-20px_60px_rgba(0,0,0,0.6)] md:p-12"
      >
        <div className="grid items-center gap-10 md:grid-cols-[1.05fr_1fr]">
          <div className="flex flex-col items-start">
            <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.25em] text-champagne">
              {project.tag}
            </p>
            <h2 className="text-3xl font-light leading-tight tracking-tight md:text-5xl">
              {project.title}
            </h2>
            {project.subtitle && (
              <p className="mt-2 font-serif text-xl italic text-cream/60 md:text-2xl">
                {project.subtitle}
              </p>
            )}
            <p className="mt-5 max-w-md text-sm leading-relaxed text-cream/70 md:text-base">
              {project.description}
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {project.tech.map((t) => (
                <li
                  key={t}
                  className="rounded-full border border-cream/10 bg-cream/[0.05] px-3 py-1 font-mono text-[10px] tracking-wide text-cream/80"
                >
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <GitHubButton url={project.githubUrl} name={project.title} />
            </div>
          </div>
          <DeviceMockup kind={project.mock} accent={door.color} />
        </div>
        {/* dims as the next card covers this one */}
        <motion.div
          aria-hidden
          style={{ opacity: dim }}
          className="pointer-events-none absolute inset-0 rounded-[2rem] bg-ink"
        />
      </motion.article>
    </div>
  )
}

function Cards({ door }: { door: DoorDef }) {
  const list = door.projectIds.map((id) => allProjects[id])
  // one ref per card so each card can watch the next one arrive
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const refs = useMemo(() => list.map(() => createRef<HTMLDivElement>()), [door.id])
  return (
    <div className="mt-14 flex flex-col gap-[16vh] pb-[20vh]">
      {list.map((p, i) => (
        <StackCard
          key={p.title}
          project={p}
          door={door}
          index={i}
          innerRef={refs[i]}
          nextRef={i < list.length - 1 ? refs[i + 1] : null}
        />
      ))}
    </div>
  )
}

export default function CategoryPage() {
  const { doorId } = useParams()
  const navigate = useNavigate()
  const index = doors.findIndex((d) => d.id === doorId)
  const door = index >= 0 ? doors[index] : null
  const leaving = useRef(false)

  // the cross-fade overlay lifts once this page has mounted
  useEffect(() => {
    setCover(false)
  }, [])

  const back = useCallback(() => {
    if (leaving.current || index < 0) return
    leaving.current = true
    setCover(true) // cross-fade out, then the 3D scene pulls the camera back out of the door
    setTimeout(() => navigate('/', { state: { returnDoor: index } }), 750)
  }, [index, navigate])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && back()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [back])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [doorId])

  if (!door) return <Navigate to="/" replace />

  return (
    <div className="relative min-h-screen bg-ink text-cream">
      {/* door-coloured wash + soft grain */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 transition-colors duration-700"
        style={{
          background: `radial-gradient(ellipse 80% 55% at 70% -10%, ${themes[door.id]?.wash ?? door.color}55, transparent 70%)`,
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 opacity-[0.07] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
        }}
      />

      <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-4 bg-gradient-to-b from-ink via-ink/80 to-transparent px-6 py-5 md:px-16">
        <button
          onClick={back}
          aria-label="S. back to the doors"
          className="font-serif text-3xl italic text-cream"
        >
          S<span className="text-champagne">.</span>
        </button>

        <nav aria-label="Categories" className="min-w-0 overflow-x-auto">
          <ul className="flex gap-6 md:gap-9">
            {doors.map((d) => {
              const active = d.id === door.id
              return (
                <li key={d.id} className="relative shrink-0">
                  <Link
                    to={`/work/${d.id}`}
                    aria-current={active ? 'page' : undefined}
                    className={`block py-2 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors ${
                      active ? 'text-cream' : 'text-cream/50 hover:text-champagne'
                    }`}
                  >
                    {d.title}
                  </Link>
                  {active && (
                    <motion.span
                      layoutId="tab-underline"
                      className="absolute inset-x-0 -bottom-px h-px bg-champagne"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden lg:block">
            <LocalTime />
          </div>
          <SocialIcons />
        </div>
      </header>

      <main className="relative px-6 pt-36 md:px-16">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={door.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
            >
              <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.25em] text-champagne/80">
                [0{index + 1}] Behind the door
              </p>
              <h1 className="text-6xl font-light leading-[0.95] tracking-tight md:text-[8.5rem]">
                <AccentTitle title={door.title} />
              </h1>
              <p className="mt-6 max-w-xl text-lg font-light text-cream/70 md:text-xl">
                {door.subtitle}
              </p>
              {/* every door plays its projects as an auto-rotating showcase in its own colour */}
              {themes[door.id] ? <DoorShowcase door={door} /> : <Cards door={door} />}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </main>

      <button
        onClick={back}
        className="fixed bottom-6 left-6 z-30 flex items-center gap-2 rounded-full border border-cream/20 bg-ink/70 px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-cream backdrop-blur-md transition-all hover:border-champagne hover:text-champagne hover:shadow-[0_0_24px_rgba(232,217,168,0.25)] md:bottom-8 md:left-16"
      >
        <span aria-hidden>←</span> Back to the doors
        <kbd className="ml-1 hidden rounded border border-cream/20 px-1.5 text-[9px] text-cream/50 md:inline">
          Esc
        </kbd>
      </button>
    </div>
  )
}
