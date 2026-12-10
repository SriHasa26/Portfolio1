import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { profile } from '../data/content'
import { MagneticButton } from '../components/MagneticButton'

const emailIsPlaceholder = profile.email.startsWith('[')
const linkedin = profile.links.find((l) => l.label === 'LinkedIn')

/** "https://github.com/SriHasa26" -> "github.com/SriHasa26" */
const display = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

function Row({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <li className="flex items-baseline justify-between gap-6 border-b border-cream/10 py-3.5">
      <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-cream/65">{label}</span>
      <span className="min-w-0 truncate text-right text-sm text-cream">{children}</span>
    </li>
  )
}

const linkClass =
  'transition-colors hover:text-champagne focus-visible:text-champagne focus-visible:outline-none'

/** The contact details sit on the face of the glass monolith the camera swoops to. */
export function Contact() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.5 })

  return (
    <section
      id="contact"
      data-chapter="contact"
      className="relative flex min-h-screen items-center justify-center px-6 py-24"
    >
      <motion.div
        ref={ref}
        animate={{ opacity: inView ? 1 : 0, y: inView ? 0 : 24 }}
        transition={{ duration: 1, delay: inView ? 0.7 : 0, ease: 'easeOut' }}
        className="flex w-[min(92vw,25rem)] flex-col items-center text-center"
      >
        <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.25em] text-champagne/80">
          [08] Contact
        </p>
        <h2 className="mb-8 text-[clamp(2.6rem,7vw,3.6rem)] font-semibold leading-[1.02] tracking-tight">
          Let&apos;s build
          <br />
          <i className="accent font-normal">something real.</i>
        </h2>

        <ul className="w-full text-left">
          <Row label="Email">
            {emailIsPlaceholder ? (
              // placeholder until the real address is set in content.ts: plain text, not a link
              <span className="text-cream/50">{profile.email}</span>
            ) : (
              <a className={linkClass} href={`mailto:${profile.email}`}>
                {profile.email}
              </a>
            )}
          </Row>
          <Row label="Phone">
            <a className={linkClass} href={`tel:${profile.phone.replace(/-/g, '')}`}>
              {profile.phone}
            </a>
          </Row>
          {profile.links.map((l) => (
            <Row key={l.label} label={l.label}>
              <a
                className={linkClass}
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {display(l.url)} <span aria-hidden>↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </Row>
          ))}
        </ul>

        <div className="mt-6">
          {emailIsPlaceholder && linkedin ? (
            // no real email yet: the primary action opens LinkedIn instead
            <MagneticButton href={linkedin.url} external>
              Say hello
            </MagneticButton>
          ) : (
            <MagneticButton href={`mailto:${profile.email}`}>Say hello</MagneticButton>
          )}
        </div>

        <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-cream/65">
          {profile.location}
        </p>
      </motion.div>
    </section>
  )
}
