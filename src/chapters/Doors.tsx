import { AnimatePresence, motion } from 'framer-motion'
import { allProjects, doors } from '../data/content'
import { clearHoverSoon, setHovered, useDoors } from '../store/doors'
import { enterDoor, useTransition } from '../store/transition'
import { CursorPill } from '../components/CursorPill'
import { GitHubButton } from '../components/GitHubButton'

/** Heading + hover checklist. The doors themselves live in the 3D world (three/DoorsScene). */
export function Doors() {
  const { hovered } = useDoors()
  const { phase } = useTransition()
  const door = hovered >= 0 ? doors[hovered] : null
  const busy = phase !== 'idle'

  return (
    <section
      id="doors"
      data-chapter="doors"
      className="relative flex min-h-screen flex-col px-6 pb-12 pt-28 transition-opacity duration-500 md:px-16"
      style={{ opacity: busy ? 0 : 1, pointerEvents: busy ? 'none' : undefined }}
    >
      <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.25em] text-champagne/80">
        [03] Selected work
      </p>
      <h2 className="max-w-md text-4xl font-light leading-[1.05] tracking-tight md:text-6xl">
        Magic happens behind the <i className="accent">doors</i>
      </h2>

      {/* side list: what is behind the hovered door (stays open while the pointer is on it) */}
      <div className="mt-10 min-h-[17rem] w-full max-w-sm" aria-live="polite">
        <AnimatePresence mode="wait">
          {door ? (
            <motion.div
              key={door.id}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.3 }}
              onPointerEnter={() => setHovered(hovered, 'ui')}
              onPointerLeave={() => clearHoverSoon()}
              className="rounded-xl border border-cream/10 bg-ink/60 p-5 backdrop-blur-md"
            >
              <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-champagne">
                Behind this door · <span className="text-cream/70">{door.title}</span>
              </p>
              <ul className="space-y-3.5">
                {door.checklist.map((item, i) => {
                  const project = item.projectId !== undefined ? allProjects[item.projectId] : null
                  return (
                    <motion.li
                      key={item.label}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.06 * i, duration: 0.3 }}
                      className="flex gap-3"
                    >
                      <span
                        aria-hidden
                        className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border border-champagne/60 text-[9px] text-champagne"
                      >
                        ✓
                      </span>
                      <span className="flex min-w-0 flex-col items-start">
                        <span className="block text-sm leading-snug text-cream">{item.label}</span>
                        <span className="block font-mono text-[10px] tracking-wide text-cream/50">
                          {item.detail}
                        </span>
                        {project && (
                          <span className="mt-1.5">
                            <GitHubButton url={project.githubUrl} name={project.title} size="sm" />
                          </span>
                        )}
                      </span>
                    </motion.li>
                  )
                })}
              </ul>
            </motion.div>
          ) : (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="font-mono text-[11px] uppercase tracking-[0.2em] text-cream/65"
            >
              [ Hover a door to look inside ]
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* keyboard / touch access to the same doors: focus previews, Enter opens */}
      <ul className="mt-auto flex flex-wrap gap-2 pt-8">
        {doors.map((d, i) => (
          <li key={d.id}>
            <button
              aria-label={`Enter the ${d.title} door`}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(i, 'ui')}
              onPointerLeave={() => clearHoverSoon()}
              onFocus={() => setHovered(i, 'ui')}
              onBlur={() => clearHoverSoon()}
              onClick={() => enterDoor(i)}
              className="flex items-center gap-2 rounded-full border border-cream/15 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-cream/70 transition-colors hover:border-champagne hover:text-champagne focus-visible:border-champagne focus-visible:text-champagne focus-visible:outline-none"
            >
              <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
              {d.title}
            </button>
          </li>
        ))}
      </ul>

      <CursorPill />
    </section>
  )
}
