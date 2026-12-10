import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { chapters, type ChapterId } from '../data/content'

interface Props {
  id: ChapterId
  /** Tiny mono label, rendered as "[02] LABEL". */
  eyebrow: string
  /** Headline: mix sans text with <i className="accent"> serif words. */
  title?: ReactNode
  children: ReactNode
  /** Extra layout classes for the content column. */
  className?: string
}

/** Shared chapter shell: full-height section the scroll system tracks via data-chapter. */
export function Chapter({ id, eyebrow, title, children, className = '' }: Props) {
  const n = String(chapters.findIndex((c) => c.id === id) + 1).padStart(2, '0')
  return (
    <section
      id={id}
      data-chapter={id}
      className="relative flex min-h-screen items-center px-6 py-28 md:px-16"
    >
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ amount: 0.2, once: false }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className={`w-full max-w-xl ${className}`}
      >
        <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.25em] text-champagne/80">
          [{n}] {eyebrow}
        </p>
        {title && (
          <h2 className="mb-8 text-4xl font-light leading-[1.05] tracking-tight md:text-6xl">
            {title}
          </h2>
        )}
        {children}
      </motion.div>
    </section>
  )
}
