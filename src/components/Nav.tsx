import { SocialIcons } from './SocialIcons'

const links = [
  { label: 'Work', href: '#doors' },
  { label: 'Skills', href: '#skills' },
  { label: 'Internships', href: '#journey' },
  { label: 'Contact', href: '#contact' },
] as const

/** Fixed nav. Anchor clicks are smooth-scrolled by Lenis (`anchors: true`). */
export function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between px-6 py-5 md:px-16">
      <a href="#intro" aria-label="S. back to top" className="font-serif text-3xl italic text-cream">
        S<span className="text-champagne">.</span>
      </a>
      <nav aria-label="Primary">
        <ul className="flex gap-6 md:gap-10">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="font-mono text-[11px] uppercase tracking-[0.2em] text-cream/70 transition-colors hover:text-champagne"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="flex items-center gap-4">
        <span aria-hidden className="hidden h-6 w-px bg-cream/15 md:block" />
        <SocialIcons />
      </div>
    </header>
  )
}
