import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { achievementCards as data } from '../../data/content'

export const ease = [0.22, 1, 0.36, 1] as const

const ICONS = {
  award: ['M15.477 12.89 17 22l-5-3-5 3 1.523-9.11'],
  file: [
    'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z',
    'M14 2v6h6',
    'M16 13H8',
    'M16 17H8',
    'M10 9H8',
  ],
  trophy: [
    'M6 9H4.5a2.5 2.5 0 0 1 0-5H6',
    'M18 9h1.5a2.5 2.5 0 0 0 0-5H18',
    'M4 22h16',
    'M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22',
    'M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22',
    'M18 2H6v7a6 6 0 0 0 12 0V2Z',
  ],
  mic: [
    'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z',
    'M19 10v2a7 7 0 0 1-14 0v-2',
    'M12 19v3',
  ],
} as const
export type IconName = keyof typeof ICONS

export function Icon({ name, still, size = 'md' }: { name: IconName; still: boolean; size?: 'md' | 'lg' }) {
  const anim =
    name === 'award'
      ? { rotate: [-8, 8, -8] }
      : name === 'file'
        ? { y: [0, -3, 0] }
        : name === 'trophy'
          ? { y: [0, -4, 0], scale: [1, 1.06, 1] }
          : { scale: [1, 1.1, 1] }
  const box = size === 'lg' ? 'h-16 w-16 rounded-3xl' : 'h-11 w-11 rounded-2xl'
  return (
    <span className={`relative grid shrink-0 place-items-center border border-champagne/40 bg-champagne/10 text-champagne ${box}`}>
      {!still && (
        <motion.span
          aria-hidden
          className={`absolute inset-0 border border-champagne/50 ${size === 'lg' ? 'rounded-3xl' : 'rounded-2xl'}`}
          animate={{ scale: [1, 1.45], opacity: [0.6, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut' }}
        />
      )}
      <motion.svg
        viewBox="0 0 24 24"
        className={`fill-none stroke-current ${size === 'lg' ? 'h-8 w-8' : 'h-5 w-5'}`}
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
        animate={still ? undefined : anim}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden
      >
        {name === 'award' && <circle cx="12" cy="8" r="6" />}
        {ICONS[name].map((d) => (
          <path key={d} d={d} />
        ))}
      </motion.svg>
    </span>
  )
}

const label = 'font-mono text-[11px] uppercase tracking-[0.22em] text-champagne'
const small = 'text-[13.5px] leading-snug text-white/85'

function LinkButton({ href, children, primary }: { href: string; children: ReactNode; primary?: boolean }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`rounded-full border px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] transition-colors ${
        primary
          ? 'border-champagne bg-champagne/15 text-champagne hover:bg-champagne hover:text-ink'
          : 'border-white/30 text-white/85 hover:border-champagne hover:text-champagne'
      }`}
    >
      {children}
    </a>
  )
}

function Rows({ items, still }: { items: readonly { name: string; detail: string }[]; still: boolean }) {
  return (
    <ul className="space-y-2.5">
      {items.map((it, i) => (
        <li key={it.name} className="flex gap-2.5">
          <motion.span
            aria-hidden
            className="mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full bg-champagne"
            animate={still ? undefined : { opacity: [0.4, 1, 0.4], scale: [0.85, 1.2, 0.85] }}
            transition={{ duration: 2.6, repeat: Infinity, delay: i * 0.3 }}
          />
          <div>
            <p className="text-[14px] font-medium leading-snug text-white">{it.name}</p>
            <p className="text-[12.5px] leading-snug text-white/70">{it.detail}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}

export interface AchCard {
  id: string
  icon: IconName
  eyebrow: string
  title: ReactNode
  /** the blocks that stream out of the moon into the card, in order */
  blocks: (still: boolean) => ReactNode[]
}

const r = data.research
const h = data.hackathons

export const achCards: AchCard[] = [
  {
    id: 'certs',
    icon: 'award',
    eyebrow: 'Learning',
    title: data.certifications.title,
    blocks: (still) => [<Rows key="r" items={data.certifications.items} still={still} />],
  },
  {
    id: 'research',
    icon: 'file',
    eyebrow: `${r.venue} · Research`,
    title: r.title,
    blocks: () => [
      <p key="h" className="font-serif text-[17px] italic leading-snug text-champagne">
        {r.headline}
      </p>,
      <div key="p" className="rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2">
        <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/55">Paper</p>
        <p className="text-[13.5px] leading-snug text-white">“{r.paper}”</p>
        <p className="mt-1 text-[12.5px] leading-snug text-white/70">{r.intro}</p>
      </div>,
      <p key="s" className={small}>
        <span className="text-champagne">★ </span>
        {r.spotlight}
      </p>,
      <p key="a" className="text-[12.5px] leading-snug text-white/70">
        {r.also}
      </p>,
      <div key="st" className="grid grid-cols-3 gap-2">
        {r.stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-champagne/25 bg-champagne/[0.07] px-1.5 py-1.5 text-center">
            <p className="font-serif text-xl leading-none text-champagne">{s.value}</p>
            <p className="mt-0.5 text-[9.5px] leading-tight text-white/70">{s.label}</p>
          </div>
        ))}
      </div>,
      <div key="l" className="flex flex-wrap gap-2">
        <LinkButton href={r.paperHref} primary>
          Read the paper ↗
        </LinkButton>
        <LinkButton href={r.postHref}>LinkedIn post ↗</LinkButton>
      </div>,
    ],
  },
  {
    id: 'hack',
    icon: 'trophy',
    eyebrow: 'Competing',
    title: (
      <>
        {h.count}
        <span className="text-champagne">×</span> {h.title}
      </>
    ),
    blocks: () => [
      <p key="b" className={small}>
        {h.body}
      </p>,
      ...h.finals.map((f, i) => (
        <div
          key={f.name}
          className={`rounded-2xl border px-3.5 py-2.5 ${
            i === 0 ? 'border-champagne/50 bg-champagne/[0.09]' : 'border-white/15 bg-white/[0.04]'
          }`}
        >
          <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-champagne">{f.tag}</p>
          <p className="mt-0.5 text-[15px] font-medium leading-snug text-white">{f.name}</p>
          <p className="mt-0.5 text-[12.5px] leading-snug text-white/75">{f.detail}</p>
        </div>
      )),
    ],
  },
  {
    id: 'hosting',
    icon: 'mic',
    eyebrow: 'Giving back',
    title: data.hosting.title,
    blocks: (still) => [<Rows key="r" items={data.hosting.items} still={still} />],
  },
]

export { label }
