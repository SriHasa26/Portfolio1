import { siGithub } from 'simple-icons'
import { profile } from '../data/content'

// simple-icons no longer ships the LinkedIn mark, so its path is inlined here
const LINKEDIN =
  'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z'

const paths: Record<string, string> = { GitHub: siGithub.path, LinkedIn: LINKEDIN }

/** GitHub and LinkedIn icon links, always shown in the top-right of the fixed header. */
export function SocialIcons() {
  return (
    <ul className="flex items-center gap-2">
      {profile.links
        .filter((l) => paths[l.label])
        .map((l) => (
          <li key={l.label}>
            <a
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${l.label} (opens in a new tab)`}
              className="grid h-9 w-9 place-items-center rounded-full border border-cream/20 bg-ink/50 text-cream/80 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-champagne hover:text-champagne"
            >
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-current" aria-hidden>
                <path d={paths[l.label]} />
              </svg>
            </a>
          </li>
        ))}
    </ul>
  )
}
