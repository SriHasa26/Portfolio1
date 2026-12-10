import {
  siC,
  siOpenjdk,
  siPandas,
  siNumpy,
  siHtml5,
  siCss,
  siJavascript,
  siReact,
  siNodedotjs,
  siGit,
  siGithub,
  siVercel,
  siSupabase,
  siMysql,
} from 'simple-icons'

export interface SkillIcon {
  /** SVG path (24x24 viewBox) for brand marks. */
  path?: string
  /** Short badge text for skills that have no brand mark. */
  text: string
}

const brand = (i: { path: string }, text: string): SkillIcon => ({ path: i.path, text })

const icons: Record<string, SkillIcon> = {
  C: brand(siC, 'C'),
  Java: brand(siOpenjdk, 'Jv'),
  SQL: { text: 'SQL' },
  DSA: { text: 'DSA' },
  'Competitive Programming': { text: 'CP' },
  Pandas: brand(siPandas, 'Pd'),
  NumPy: brand(siNumpy, 'Np'),
  Matplotlib: { text: 'Plt' },
  Seaborn: { text: 'Sns' },
  HTML: brand(siHtml5, 'H5'),
  CSS: brand(siCss, 'CSS'),
  JavaScript: brand(siJavascript, 'JS'),
  'React.js': brand(siReact, 'Re'),
  'Node.js': brand(siNodedotjs, 'No'),
  'Database Management': { text: 'DB' },
  Git: brand(siGit, 'Git'),
  GitHub: brand(siGithub, 'GH'),
  'VS Code': { text: '</>' },
  Vercel: brand(siVercel, 'Vc'),
  Supabase: brand(siSupabase, 'Sb'),
  MySQL: brand(siMysql, 'My'),
  'UI-Focused Design': { text: 'UI' },
  'Prompt Engineering': { text: 'PE' },
  'Generative AI': { text: 'AI' },
  SDLC: { text: 'SDLC' },
  OOPs: { text: 'OOP' },
}

export function skillIcon(name: string): SkillIcon {
  return icons[name] ?? { text: name.slice(0, 2) }
}
