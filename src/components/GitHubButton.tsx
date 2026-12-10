interface Props {
  /** Repository URL; the button is shown disabled until one is provided in content.ts. */
  url: string
  /** Project name, for the accessible label. */
  name: string
  size?: 'sm' | 'md'
}

function ArrowIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6" />
    </svg>
  )
}

/** "View on GitHub" pill: opens the repo in a new tab and glows on hover. */
export function GitHubButton({ url, name, size = 'md' }: Props) {
  const sizing = size === 'sm' ? 'gap-1 px-2.5 py-1 text-[9px]' : 'gap-2 px-5 py-2.5 text-[11px]'
  const base = `inline-flex w-fit items-center rounded-full border font-mono uppercase tracking-[0.16em] transition-all duration-300 ${sizing}`

  if (!url) {
    return (
      <span
        aria-disabled="true"
        title="Add this project's githubUrl in src/data/content.ts"
        className={`${base} cursor-not-allowed border-cream/15 text-cream/65`}
      >
        View on GitHub
        <ArrowIcon />
      </span>
    )
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`View on GitHub: ${name} (opens in a new tab)`}
      className={`group ${base} border-champagne/60 text-champagne hover:border-champagne hover:bg-champagne hover:text-ink hover:shadow-[0_0_28px_rgba(232,217,168,0.5)] focus-visible:border-champagne focus-visible:shadow-[0_0_28px_rgba(232,217,168,0.5)]`}
    >
      View on GitHub
      <ArrowIcon className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </a>
  )
}
