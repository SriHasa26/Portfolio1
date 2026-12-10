import { motion, useReducedMotion } from 'framer-motion'
import { skills } from '../data/content'
import { setSkillHover, useSkillHover } from '../store/skills'
import { skillIcon } from '../data/skillIcons'

/** Small round badge for one skill that floats, and spins while its group is selected. */
function SkillChip({ name, index, on, still }: { name: string; index: number; on: boolean; still: boolean }) {
  const icon = skillIcon(name)
  return (
    <motion.li
      className="flex items-center gap-2.5"
      animate={still ? undefined : { y: [0, -4, 0] }}
      transition={{ duration: 3.2 + (index % 3) * 0.6, repeat: Infinity, ease: 'easeInOut', delay: index * 0.25 }}
    >
      <motion.span
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border bg-ink/70 transition-colors duration-300 ${
          on ? 'border-champagne text-champagne shadow-[0_0_18px_rgba(232,217,168,0.45)]' : 'border-cream/25 text-cream/80'
        }`}
        animate={on && !still ? { rotate: 360 } : { rotate: 0 }}
        transition={on && !still ? { duration: 9, repeat: Infinity, ease: 'linear' } : { duration: 0.5 }}
      >
        {icon.path ? (
          <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-current" aria-hidden>
            <path d={icon.path} />
          </svg>
        ) : (
          <span
            className="font-mono font-semibold leading-none"
            style={{ fontSize: icon.text.length > 3 ? 8 : icon.text.length === 3 ? 10 : 12 }}
          >
            {icon.text}
          </span>
        )}
      </motion.span>
      <span className="text-[15px] font-medium tracking-wide">{name}</span>
    </motion.li>
  )
}

/** Left-hand category list. Hovering or focusing a category lights its nodes in the 3D constellation. */
export function Skills() {
  const hovered = useSkillHover()
  const still = !!useReducedMotion()

  return (
    <section
      id="skills"
      data-chapter="skills"
      className="relative flex min-h-screen items-center px-6 py-28 md:px-16"
    >
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ amount: 0.2 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="w-full max-w-xl"
      >
        <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.25em] text-champagne/80">
          [04] Skills
        </p>
        <h2 className="mb-6 text-4xl font-light leading-[1.05] tracking-tight md:text-6xl">
          The <i className="accent">toolkit</i>
        </h2>

        <ul onPointerLeave={() => setSkillHover(-1)}>
          {skills.map((s, i) => {
            const on = hovered === i
            const dim = hovered >= 0 && !on
            return (
              <li
                key={s.group}
                onPointerEnter={() => setSkillHover(i)}
                className={`border-l py-3 pl-5 transition-all duration-300 ${
                  on ? 'border-champagne' : 'border-cream/10'
                } ${dim ? 'opacity-35' : 'opacity-100'}`}
              >
                <button
                  onFocus={() => setSkillHover(i)}
                  onBlur={() => setSkillHover(-1)}
                  className="flex w-full items-baseline gap-4 text-left focus-visible:outline-none"
                >
                  <span className="font-mono text-[10px] tracking-[0.2em] text-champagne/70">
                    0{i + 1}
                  </span>
                  <span
                    className={`font-serif text-4xl tracking-tight transition-colors md:text-[2.6rem] ${
                      on ? 'text-champagne' : 'text-cream'
                    }`}
                  >
                    {s.group}
                  </span>
                  <span className="ml-auto font-mono text-[10px] text-cream/65">
                    {String(s.items.length).padStart(2, '0')}
                  </span>
                </button>
                <ul
                  className={`mt-2.5 flex flex-wrap gap-x-5 gap-y-2.5 transition-colors duration-300 ${
                    on ? 'text-cream' : 'text-cream/65'
                  }`}
                >
                  {s.items.map((item, k) => (
                    <SkillChip key={item} name={item} index={i * 6 + k} on={on} still={still} />
                  ))}
                </ul>
              </li>
            )
          })}
        </ul>
      </motion.div>
    </section>
  )
}
