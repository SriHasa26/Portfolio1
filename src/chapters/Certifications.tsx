import { useEffect, useRef } from 'react'
import { motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { leadership } from '../data/content'
import { setCardsFade } from '../store/certsFx'
import { Lightning } from '../components/achievements/Lightning'
import { Orbit } from '../components/achievements/Orbit'

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/**
 * One chapter, three screens. The camera stays parked on the moon (`data-hold`) for all of them:
 *  1. Leadership & responsibilities: five cards floating in 3D (three/CertsScene).
 *  2. A scroll-driven burst of lightning: bolts leap from the cards into the moon, which draws
 *     them in. The achievements do not simply open; you scroll through the flash.
 *  3. The achievements: four cards revolving around the moon (components/achievements/Orbit).
 */
export function Certifications() {
  const bridge = useRef<HTMLDivElement>(null)
  const { scrollYProgress: p } = useScroll({ target: bridge, offset: ['start start', 'end end'] })
  // the 3D scene reads this to pull the leadership cards into the moon
  useMotionValueEvent(p, 'change', (v) => setCardsFade(smooth(0.42, 0.8, v)))
  useEffect(() => () => setCardsFade(0), [])

  return (
    <section id="certifications" data-chapter="certifications" data-hold className="relative">
      {/* 1: leadership (the cards themselves are drawn in 3D) */}
      <div className="flex min-h-screen flex-col px-6 pb-12 pt-28 md:px-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ amount: 0.3 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.25em] text-champagne/80">
            [07] Extracurriculars &amp; achievements
          </p>
          <h2 className="text-4xl font-light leading-[1.05] tracking-tight md:text-6xl">
            Leadership &amp; <i className="accent">responsibilities</i>
          </h2>
        </motion.div>

        {/* text equivalent of the 3D cards, for screen readers and no-WebGL visitors */}
        <ul className="sr-only">
          {leadership.map((l) => (
            <li key={l.org}>
              {l.org}: {l.role} ({l.period}). {l.blurb}
            </li>
          ))}
        </ul>
      </div>

      {/* 2: the lightning bridge */}
      <div ref={bridge} className="relative h-[230vh]">
        <div className="sticky top-0 h-screen">
          <Lightning p={p} />
        </div>
      </div>

      {/* 3: achievements revolving around the moon */}
      <div className="relative h-[170vh]">
        <div className="sticky top-0 h-screen">
          <Orbit />
        </div>
      </div>
    </section>
  )
}
