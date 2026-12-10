import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { monolithStats } from '../data/content'
import { useCountUp } from '../hooks/useCountUp'

function Counter({
  stat,
  active,
  index,
}: {
  stat: (typeof monolithStats)[number]
  active: boolean
  index: number
}) {
  const v = useCountUp(stat.value, active, 2, 0.5 + index * 0.2)
  return (
    <li className="text-center">
      <p className="font-serif text-6xl italic leading-none text-champagne tabular-nums md:text-8xl">
        {v.toFixed(stat.decimals)}
        {stat.suffix && (
          <span className="ml-1 align-baseline font-mono text-sm not-italic text-cream/50 md:text-lg">
            {stat.suffix}
          </span>
        )}
      </p>
      <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.2em] text-cream">{stat.label}</p>
      <p className="mx-auto mt-1 max-w-[16rem] text-[11px] leading-snug text-cream/50">{stat.caption}</p>
    </li>
  )
}

/**
 * The four monoliths are drawn in the 3D world (three/NumbersScene) and centred on the four
 * columns of this grid; the grid padding must match the `pad` value used there.
 */
export function Numbers() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.5 })

  return (
    <section
      id="numbers"
      data-chapter="numbers"
      className="relative flex min-h-screen flex-col px-6 pb-[17vh] pt-28 md:px-16"
    >
      <div ref={ref} className="flex flex-1 flex-col">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: inView ? 1 : 0, y: inView ? 0 : 30 }}
          transition={{ duration: 0.8 }}
        >
          <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.25em] text-champagne/80">
            [05] By the numbers
          </p>
          <h2 className="text-4xl font-light leading-[1.05] tracking-tight md:text-6xl">
            In <i className="accent">numbers</i>
          </h2>
        </motion.div>

        <motion.ul
          animate={{ opacity: inView ? 1 : 0 }}
          transition={{ duration: 0.9, delay: inView ? 0.4 : 0 }}
          className="mt-auto grid grid-cols-5"
        >
          {monolithStats.map((s, i) => (
            <Counter key={s.label} stat={s} active={inView} index={i} />
          ))}
        </motion.ul>
      </div>
    </section>
  )
}
