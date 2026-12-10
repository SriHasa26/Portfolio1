import { motion } from 'framer-motion'
import { profile } from '../data/content'
import { useActiveChapter } from '../store/scroll'
import { usePreloadDone } from '../store/preload'

const reduced =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * The visible name is the particle cloud in the 3D world; this HTML layer adds the
 * accessible heading, a caption, and the scroll hint.
 */
export function Intro() {
  const active = useActiveChapter()
  const loaded = usePreloadDone()
  const delay = reduced ? 0 : 7.6 // after the particles have morphed to "SRI HASA"

  return (
    <section
      id="intro"
      data-chapter="intro"
      className="relative flex min-h-screen flex-col justify-end px-6 pb-10 md:px-16"
    >
      <h1 className="sr-only">{profile.name}</h1>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: loaded ? 1 : 0, y: loaded ? 0 : 16 }}
        transition={{ delay: loaded ? delay : 0, duration: 1 }}
        className="max-w-sm"
      >
        <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.25em] text-champagne/80">
          [01] {profile.name} · {profile.location}
        </p>
        <p className="text-sm font-light leading-relaxed text-cream/70">{profile.tagline}</p>
      </motion.div>

      <motion.a
        href="#about"
        aria-label="Scroll to About"
        initial={{ opacity: 0 }}
        animate={{ opacity: loaded && active === 0 ? 1 : 0 }}
        transition={{ delay: loaded && active === 0 ? delay + 0.4 : 0, duration: 0.8 }}
        className="absolute bottom-10 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3 font-mono text-[10px] uppercase tracking-[0.35em] text-cream/60"
      >
        Scroll
        <span className="relative block h-12 w-px overflow-hidden bg-cream/15">
          <motion.span
            className="absolute inset-x-0 top-0 h-1/2 bg-champagne"
            animate={{ y: ['-100%', '200%'] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        </span>
      </motion.a>
    </section>
  )
}
