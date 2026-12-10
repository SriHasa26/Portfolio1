import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { aboutCopy, aboutStats, resume } from '../data/content'
import { ParticleRing } from '../components/ParticleRing'
import { useCountUp } from '../hooks/useCountUp'

/** Frosted-glass surface used for the stat cards and the résumé button. */
const glass =
  'border border-cream/15 bg-gradient-to-b from-white/[0.08] to-white/[0.02] backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_18px_40px_-24px_rgba(0,0,0,0.9)]'

function Stat({
  stat,
  active,
  index,
}: {
  stat: (typeof aboutStats)[number]
  active: boolean
  index: number
}) {
  const v = useCountUp(stat.value, active, 1.8, 0.6 + index * 0.12)
  return (
    <li
      className={`${glass} rounded-2xl px-4 py-5 text-center transition-all duration-300 hover:-translate-y-1 hover:border-champagne/50 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_22px_44px_-22px_rgba(232,217,168,0.25)]`}
    >
      <p className="font-serif text-4xl italic leading-none text-champagne tabular-nums md:text-5xl">
        {v.toFixed(stat.decimals)}
        {stat.suffix}
      </p>
      <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-cream/65">{stat.label}</p>
    </li>
  )
}

/**
 * About: a particle ring draws itself around a frosted-glass disc that holds the introduction.
 * Below it, glass stat cards count up and a résumé download button sits underneath.
 */
export function About() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.45 })

  return (
    <section
      id="about"
      data-chapter="about"
      className="relative flex min-h-screen flex-col items-center justify-center px-5 py-24"
    >
      <div ref={ref} className="flex w-full flex-col items-center">
        <motion.p
          animate={{ opacity: inView ? 1 : 0 }}
          transition={{ duration: 0.8 }}
          className="mb-5 font-mono text-[11px] uppercase tracking-[0.25em] text-champagne/80"
        >
          [02] About
        </motion.p>

        {/* ring + glass disc + text: all text sizes scale with the ring (container query units) */}
        <div
          className="relative aspect-square w-[min(94vw,70vh,620px)]"
          style={{ containerType: 'inline-size' }}
        >
          <ParticleRing active={inView} className="absolute inset-0 h-full w-full" />

          {/* frosted glass disc */}
          <motion.div
            aria-hidden="true"
            animate={{ opacity: inView ? 1 : 0, scale: inView ? 1 : 0.96 }}
            transition={{ duration: 1.2, delay: inView ? 0.5 : 0 }}
            className="absolute inset-[4.5%] rounded-full border border-champagne/20 bg-gradient-to-b from-white/[0.09] via-white/[0.03] to-black/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),inset_0_-30px_60px_rgba(0,0,0,0.35),0_40px_90px_-30px_rgba(0,0,0,0.9)] backdrop-blur-md"
          />

          <motion.div
            animate={{ opacity: inView ? 1 : 0, y: inView ? 0 : 12 }}
            transition={{ duration: 1.1, delay: inView ? 0.9 : 0 }}
            className="absolute inset-0 m-auto flex h-fit w-[68%] flex-col items-center text-center"
          >
            <h2
              className="font-light leading-[1.08] tracking-tight text-cream"
              style={{ fontSize: 'clamp(19px, 5.9cqw, 38px)' }}
            >
              {aboutCopy.headline[0]}
              <br />
              <i className="accent">{aboutCopy.headline[1]}</i>
            </h2>
            <div
              className="mt-[3.2cqw] space-y-[2.6cqw] font-light leading-[1.5] text-cream/80"
              style={{ fontSize: 'clamp(11.5px, 2.8cqw, 17px)' }}
            >
              {aboutCopy.paragraphs.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
          </motion.div>
        </div>

        <motion.ul
          animate={{ opacity: inView ? 1 : 0, y: inView ? 0 : 20 }}
          transition={{ duration: 0.9, delay: inView ? 0.5 : 0 }}
          className="mt-10 grid w-full max-w-3xl grid-cols-2 gap-4 md:grid-cols-4"
        >
          {aboutStats.map((s, i) => (
            <Stat key={s.label} stat={s} active={inView} index={i} />
          ))}
        </motion.ul>

        <motion.a
          href={resume.href}
          download={resume.filename}
          animate={{ opacity: inView ? 1 : 0 }}
          transition={{ duration: 0.9, delay: inView ? 1.2 : 0 }}
          className={`${glass} group mt-8 inline-flex items-center gap-3 rounded-full px-6 py-3 font-mono text-[11px] uppercase tracking-[0.2em] text-cream transition-all duration-300 hover:border-champagne/60 hover:text-champagne hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_0_30px_rgba(232,217,168,0.25)]`}
        >
          Download résumé
          <span aria-hidden className="transition-transform duration-300 group-hover:translate-y-0.5">
            ↓
          </span>
        </motion.a>
      </div>
    </section>
  )
}
