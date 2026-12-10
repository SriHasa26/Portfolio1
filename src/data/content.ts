// Single source of truth for all portfolio copy. Nothing else is invented elsewhere.
// Placeholders in [BRACKETS] are intentionally left for the owner to fill in.

export const profile = {
  name: 'Yagna Sri Hasa Telu',
  location: 'B.V. Raju Institute of Technology',
  phone: '+91-6281935329',
  // TODO: PLACEHOLDER. Replace the bracketed text with the confirmed address (no brackets).
  // While it starts with "[", the site shows it as plain text and does not make it a mailto link.
  email: '[yagnasrihasa@gmail.com]',
  links: [
    { label: 'GitHub', url: 'https://github.com/SriHasa26' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/yagna-sri-hasa-telu/' },
  ],
  tagline:
    'Computer Science & Engineering student and AI engineer. Full-stack builds, retrieval-augmented generation and deliberate interfaces.',
  summary:
    'Motivated CSE student with a strong interest in technology and problem-solving. A quick learner who enjoys building practical projects and exploring new technologies.',
} as const

export const education = [
  {
    degree: 'B.Tech CSE',
    school: 'BV Raju Institute of Technology, Narsapur',
    score: 'GPA 9.7',
    period: '2024-2028',
  },
  {
    degree: 'Intermediate',
    school: 'Narayana College',
    score: '980/1000',
    period: '2022-2024',
  },
  {
    degree: 'ICSE',
    school: 'St. Francis English Medium High School',
    score: '94%',
    period: '2008-2022',
  },
] as const

export const skills = [
  { group: 'Languages', items: ['C', 'Java', 'SQL', 'DSA', 'Competitive Programming'] },
  { group: 'Libraries', items: ['Pandas', 'NumPy', 'Matplotlib', 'Seaborn'] },
  {
    group: 'Web',
    items: ['HTML', 'CSS', 'JavaScript', 'React.js', 'Node.js', 'Database Management'],
  },
  { group: 'Tools', items: ['Git', 'GitHub', 'VS Code', 'Vercel', 'Supabase', 'MySQL'] },
  {
    group: 'Dev',
    items: ['UI-Focused Design', 'Prompt Engineering', 'Generative AI', 'SDLC', 'OOPs'],
  },
] as const

export const roles = [
  { org: 'GDG BVRIT', role: 'Organiser', period: '2026-Present' },
  { org: 'HCL Tech on Campus', role: 'Campus Ambassador', period: '2025-Present' },
  { org: 'Enlightening Lives', role: 'PR', period: '2024-Present' },
  { org: 'Word Crafters Club', role: 'Event Manager', period: '2024-Present' },
] as const

export type MockKind = 'route' | 'assistant' | 'chart' | 'chat' | 'landing'

export interface Project {
  title: string
  subtitle: string | null
  /** Small mono label on the project card. */
  tag: string
  /** Which stylised device mockup the card shows (no real screenshots yet). */
  mock: MockKind
  /** Repository URL. Empty until provided. */
  githubUrl: string
  /** Optional live demo URL. */
  liveUrl?: string
  description: string
  tech: readonly string[]
}

export const projects: readonly Project[] = [
  {
    title: 'Intelligent Charging and Route Optimization System',
    subtitle: null,
    tag: 'EV OPTIMIZATION SYSTEM',
    mock: 'route',
    githubUrl: 'https://github.com/SriHasa26/ev-charging-infrastructure',
    description:
      'Full-stack system that optimizes EV charging schedules and route planning from charging availability and travel needs.',
    tech: ['HTML', 'CSS', 'React.js', 'Supabase', 'Vercel'],
  },
  {
    title: 'PF Sahayak',
    subtitle: 'AI-Powered EPFO Assistant',
    tag: 'AI ASSISTANT',
    mock: 'assistant',
    githubUrl: 'https://github.com/SriHasa26/PF-SAHAYAK',
    description:
      'AI claim-readiness checker that flags issues before PF submission, plus an OpenAI-powered Rejection Decoder that turns claim remarks into plain-language fix paths.',
    tech: [
      'React.js',
      'Vite',
      'Node.js',
      'Express.js',
      'Tailwind CSS',
      'shadcn/ui',
      'Git',
      'Vercel',
    ],
  },
  {
    title: 'FeederFlex',
    subtitle: 'Renewable-Aware Demand Flexibility System',
    tag: 'SIMULATION PLATFORM',
    mock: 'chart',
    githubUrl: 'https://github.com/SriHasa26/FeederFlex',
    description:
      'Full-stack simulation platform that forecasts feeder demand and renewable availability, detects grid shortfalls and optimizes appliance-level demand response without household batteries.',
    tech: [
      'React.js',
      'TypeScript',
      'Vite',
      'Tailwind',
      'Python',
      'FastAPI',
      'Pandas',
      'NumPy',
      'Scikit-learn',
      'XGBoost',
      'PostgreSQL/Supabase',
      'Vercel',
      'Render',
    ],
  },
  {
    title: 'SupplyChain RAG',
    subtitle: 'Procurement Assistant',
    tag: 'RAG ASSISTANT',
    mock: 'chat',
    githubUrl: 'https://github.com/SriHasa26/supply-chain--RAG',
    description:
      'RAG assistant for supply-chain and procurement documents with cross-document retrieval, grounded answers and source citations.',
    tech: ['Python', 'Streamlit', 'LangChain', 'OpenAI', 'ChromaDB'],
  },
  {
    title: 'Aerospace Website UI/UX Redevelopment',
    subtitle: null,
    tag: 'WEBSITE BUILD',
    mock: 'landing',
    githubUrl: 'https://github.com/SriHasa26/imapl-aerospace-website',
    liveUrl: 'https://imapl-aerospace-website.vercel.app',
    description:
      'Redesigned and rebuilt an aerospace manufacturing website with responsive UI/UX, better navigation, product showcase, manufacturing workflows and QA.',
    tech: ['React.js', 'TypeScript', 'Tailwind', 'Framer Motion', 'Vite'],
  },
]

/**
 * Projects shown on the door pages in addition to the five above. They live in their own array so
 * the Numbers chapter, which counts `projects`, stays as it was. Descriptions are written from each
 * repository's README.
 */
export const extraProjects: readonly Project[] = [
  {
    title: 'Finance RAG',
    subtitle: 'Ask your quarterly reports',
    tag: 'RAG ASSISTANT',
    mock: 'chat',
    githubUrl: 'https://github.com/SriHasa26/finance-rag',
    description:
      'Analysts upload quarterly financial-result PDFs and ask questions in plain English. Answers come from GPT-4o and are grounded strictly in those documents, with the source file name and page number shown for every answer. If the answer is not in the documents, it says so instead of guessing.',
    tech: ['Python', 'Streamlit', 'LangChain', 'ChromaDB', 'OpenAI', 'GPT-4o'],
  },
  {
    title: 'Collaborative Procurement Support',
    subtitle: 'Buying together, for street vendors',
    tag: 'DECISION SUPPORT',
    mock: 'chart',
    githubUrl: 'https://github.com/SriHasa26/collaborative-procurement-decision-support',
    liveUrl: 'https://collaborative-procurement-decision.vercel.app',
    description:
      'A research-driven decision-support system that helps street vendors buy in bulk together. It estimates each vendor’s demand, checks which vendors are geographically compatible, compares costs, and forms purchasing groups that respect real-world constraints.',
    tech: ['Python', 'Supabase', 'Vercel', 'Optimization'],
  },
  {
    title: 'Relievo',
    subtitle: 'Disaster response, coordinated',
    tag: 'EMERGENCY COORDINATION',
    mock: 'assistant',
    githubUrl: 'https://github.com/SriHasa26/Relievo.1',
    description:
      'Brings citizens, coordinators and volunteers into one place. Citizens report an emergency by text or voice, AI pulls out the key details, a human coordinator verifies it, and the best-suited volunteers are matched and connected in a live chat room for that incident.',
    tech: ['React', 'TypeScript', 'Node.js', 'Express.js', 'Supabase', 'Nexconn Chat SDK', 'Leaflet'],
  },
  {
    title: 'ReturnMesh',
    subtitle: 'Adaptive refund decisioning',
    tag: 'REFUND DECISIONING',
    mock: 'route',
    githubUrl: 'https://github.com/SriHasa26/returnmesh',
    liveUrl: 'https://returnmesh.vercel.app',
    description:
      'Helps a merchant decide what to do when a customer asks for a refund after paying. It weighs risk, customer trust, identity linkage and evidence, then recommends the least-friction defensible action: instant refund, a quick verification, or manual review, with a full explanation and audit trail. It only advises; no refund is executed automatically.',
    tech: ['Python', 'Razorpay Test Mode', 'Real-time dashboard'],
  },
  {
    title: '5G QoS Resource Allocation',
    subtitle: 'Network slicing simulator',
    tag: 'NETWORK SIMULATION',
    mock: 'chart',
    githubUrl: 'https://github.com/SriHasa26/5G-QoS-Resource-Allocation-Simulator',
    liveUrl: 'https://5g-qos-resource-allocation-simulator-p3cf45ppq9iv4euk5e8wzr.streamlit.app/',
    description:
      'A simulation of one 5G base station sharing limited resources between three service types (eMBB, URLLC, mMTC). It compares a fixed, static split with QoS-aware dynamic allocation under low, medium and high traffic, using metrics such as latency, blocking and fairness, in an interactive dashboard. Simulation only; no real 5G hardware.',
    tech: ['Python', 'Streamlit', 'Network slicing', 'Simulation'],
  },
  {
    title: 'SRI SAI Learning Platform',
    subtitle: 'Tuition centre management',
    tag: 'FULL-STACK PLATFORM',
    mock: 'assistant',
    githubUrl: 'https://github.com/SriHasa26/management-system',
    liveUrl: 'https://sri-saitution.vercel.app',
    description:
      'A web platform for a tuition and learning centre, with student and admin areas on a Supabase backend. Its AI Doubt Buddy lets enrolled students ask academic questions by text, voice or a photo of a textbook page, answers step by step using the centre’s own material with source citations, and can hand a question over to a teacher.',
    tech: ['React', 'TypeScript', 'Vite', 'Tailwind', 'Supabase', 'Recharts', 'Framer Motion'],
  },
  {
    title: 'OsdagBridge',
    subtitle: 'Steel bridge design software (my fork)',
    tag: 'DESKTOP & WEB APP',
    mock: 'chart',
    githubUrl: 'https://github.com/SriHasa26/OsdagBridge',
    description:
      'Open-source software for designing steel plate-girder bridges to Indian standards, with desktop, web and command-line interfaces on one shared Python core. On my fork I built interactive 2D CAD editing, validation for the Additional Inputs dialog, and plots for end diaphragms and cross bracing.',
    tech: ['Python', 'PySide6', 'Django', 'React', 'OpenSeesPy'],
  },
]

/** Every project a door page can show: `projects` first, then `extraProjects`. */
export const allProjects: readonly Project[] = [...projects, ...extraProjects]

export const achievements = [
  '30-day Full Stack Developer internship at IMA (Igniting Minds Aerospace)',
  'Research paper "Intelligent Charging and Route Optimisation System" accepted at ICEC-2026 and submitted to PEDES, ICAIET',
  'Multiple hackathons and ideathons',
  'PR Manager for induction and NGO events',
  'Infosys Pragathi 100-Day Tech Program, Cohorts 8 and 9',
] as const

export const certifications = [
  { issuer: 'NPTEL', title: 'Programming in Java', note: 'Silver Medal' },
  { issuer: 'Cisco & HackerRank', title: 'C and Java', note: null },
  { issuer: 'Google Career Launchpad', title: 'Gold-level badges', note: null },
  { issuer: 'Anthropic', title: 'Generative AI', note: null },
  { issuer: 'AWS', title: 'Cloud Computing', note: null },
] as const

// Figures derived only from the data above.
export const numbers = [
  { value: 9.7, decimals: 1, suffix: '', label: 'B.Tech GPA' },
  { value: 980, decimals: 0, suffix: '/1000', label: 'Intermediate' },
  { value: 94, decimals: 0, suffix: '%', label: 'ICSE' },
  { value: projects.length, decimals: 0, suffix: '', label: 'Projects' },
  { value: roles.length, decimals: 0, suffix: '', label: 'Roles' },
  { value: certifications.length, decimals: 0, suffix: '', label: 'Certifications' },
] as const

export const chapters = [
  { id: 'intro', label: 'Intro' },
  { id: 'about', label: 'About' },
  { id: 'doors', label: 'Doors' },
  { id: 'skills', label: 'Skills' },
  { id: 'numbers', label: 'Numbers' },
  { id: 'journey', label: 'Internships' },
  { id: 'certifications', label: 'Leadership & achievements' },
  { id: 'contact', label: 'Contact' },
] as const

export type ChapterId = (typeof chapters)[number]['id']

/** Phrases in the tagline that get the italic-serif accent treatment. */
export const taglineAccents = ['AI engineer', 'deliberate interfaces'] as const

/** Copy shown inside the About ring. */
export const aboutCopy = {
  headline: ['Engineering ideas into', 'intelligent solutions.'], // second line is the italic accent
  paragraphs: [
    'Yagna Sri Hasa Telu is a B.Tech Computer Science & Engineering student at BV Raju Institute of Technology, working as an AI engineer across retrieval systems, full-stack builds and design that respects the reader.',
    'The work below moves between grounded RAG assistants, civic-tech prototypes and interface redesigns — different problems, one habit: build something that is both structurally sound and genuinely pleasant to use.',
  ],
} as const

/** Downloadable résumé (public/). */
export const resume = {
  href: '/Yagna-Sri-Hasa-Telu-Resume.pdf',
  filename: 'Yagna-Sri-Hasa-Telu-Resume.pdf',
} as const

/**
 * About-chapter stats. "10+" projects is the figure you gave for the whole body of work (this
 * is separate from the five projects detailed in `projects`); roles and certifications come
 * from the résumé.
 */
export const aboutStats = [
  { value: 9.7, decimals: 1, suffix: '', label: 'GPA' },
  { value: 10, decimals: 0, suffix: '+', label: 'Projects' },
  { value: roles.length, decimals: 0, suffix: '', label: 'Leadership roles' },
  { value: certifications.length, decimals: 0, suffix: '', label: 'Certifications' },
] as const

/**
 * The Doors chapter groups the work into four disciplines. Everything behind a door is drawn
 * from the projects, skills and achievements above. `projectIds` index into `projects`.
 */
export interface DoorItem {
  label: string
  detail: string
  /** Set when the item is one of the projects (gets a "View on GitHub" button). */
  projectId?: number
}

export interface DoorDef {
  /** Also the route: /work/:id */
  id: string
  title: string
  subtitle: string
  color: string
  projectIds: readonly number[]
  checklist: readonly DoorItem[]
}

export const doors: readonly DoorDef[] = [
  {
    id: 'full-stack',
    title: 'Full-Stack',
    subtitle: 'End-to-end builds, from the database to the deployed interface.',
    color: '#24407a', // deep blue
    projectIds: [0, 1, 2, 10],
    checklist: [
      {
        label: 'Intelligent Charging and Route Optimization System',
        detail: 'React.js · Supabase · Vercel',
        projectId: 0,
      },
      { label: 'PF Sahayak', detail: 'React.js · Node.js · Express.js', projectId: 1 },
      { label: 'FeederFlex', detail: 'React.js · TypeScript · FastAPI', projectId: 2 },
      { label: 'SRI SAI Learning Platform', detail: 'React · TypeScript · Supabase', projectId: 10 },
      {
        label: '30-day Full Stack Developer internship',
        detail: 'IMA (Igniting Minds Aerospace)',
      },
    ],
  },
  {
    id: 'ai-rag',
    title: 'AI & RAG',
    subtitle: 'Retrieval-augmented generation, AI assistants and intelligent systems that explain themselves.',
    color: '#5b4a7d', // slate purple
    projectIds: [3, 5, 9],
    checklist: [
      { label: 'SupplyChain RAG', detail: 'LangChain · OpenAI · ChromaDB', projectId: 3 },
      { label: 'Finance RAG', detail: 'Streamlit · ChromaDB · GPT-4o', projectId: 5 },
      { label: '5G QoS Resource Allocation', detail: 'Python · Streamlit · network slicing', projectId: 9 },
      {
        label: 'Grounded answers with source citations',
        detail: 'File name and page number on every answer',
      },
      { label: 'Prompt Engineering', detail: 'Generative AI' },
    ],
  },
  {
    id: 'data-ml',
    title: 'Data & ML',
    subtitle: 'Decision support, risk scoring and real-time coordination built on data.',
    color: '#7d9275', // sage green
    projectIds: [6, 7, 8],
    checklist: [
      { label: 'Collaborative Procurement Support', detail: 'Demand estimation · group formation', projectId: 6 },
      { label: 'Relievo', detail: 'Explainable volunteer matching', projectId: 7 },
      { label: 'ReturnMesh', detail: 'Risk · trust · expected-loss model', projectId: 8 },
      { label: 'Data libraries', detail: 'Pandas · NumPy · Matplotlib · Seaborn' },
    ],
  },
  {
    id: 'ui-frontend',
    title: 'UI/UX & Frontend',
    subtitle: 'Deliberate, responsive interfaces with considered motion.',
    color: '#b5531f', // burnt orange
    projectIds: [4, 11],
    checklist: [
      {
        label: 'Aerospace Website UI/UX Redevelopment',
        detail: 'React.js · TypeScript · Tailwind · Framer Motion',
        projectId: 4,
      },
      { label: 'OsdagBridge', detail: 'PySide6 desktop GUI · Django + React web', projectId: 11 },
      { label: 'UI-Focused Design', detail: 'Responsive UI/UX, navigation, product showcase' },
      { label: 'Component styling', detail: 'Tailwind CSS · shadcn/ui' },
      { label: 'Web foundations', detail: 'HTML · CSS · JavaScript · React.js' },
    ],
  },
]

/** The four monolith figures on the Numbers chapter (all taken from the education and project data). */
export const monolithStats = [
  {
    value: 9.7,
    decimals: 1,
    suffix: '',
    label: 'B.Tech GPA',
    caption: 'B.Tech CSE · BV Raju Institute of Technology',
  },
  {
    value: 980,
    decimals: 0,
    suffix: '/1000',
    label: 'Intermediate',
    caption: 'Narayana College · 2022-2024',
  },
  {
    value: 94,
    decimals: 0,
    suffix: '%',
    label: 'ICSE',
    caption: 'St. Francis English Medium High School',
  },
  {
    value: 10,
    decimals: 0,
    suffix: '+',
    label: 'Projects',
    caption: 'Full-stack, AI & RAG, data and frontend',
  },
  {
    value: 3,
    decimals: 0,
    suffix: '',
    label: 'Internships',
    caption: 'Hands-on industry experience',
  },
] as const

/** Internships: one glowing portal each, in flight order. */
export const milestones = [
  {
    short: 'IMA',
    label: 'Internship',
    period: 'Aug – Oct 2026',
    duration: '60 days',
    status: 'Completed',
    org: 'Igniting Minds Aerospace',
    title: 'Full Stack Developer Intern',
    logo: '/logos/ima.png',
    url: 'https://imapl.co.in',
    urlLabel: 'imapl.co.in',
    summary:
      'Redesigned and redeveloped the company website into a modern, responsive and user-friendly platform.',
    did: 'Owned the website end to end: new design, responsive front end and the full-stack build behind it.',
    gained:
      'Shipping a real product for a real client, working to deadlines, and turning feedback into a cleaner interface.',
    tags: ['Full-stack', 'Redesign', 'Responsive UI'],
  },
  {
    short: 'NIC',
    label: 'Internship',
    period: 'Dec 2026 – Jan 2027',
    duration: '2 months',
    status: 'In progress',
    org: 'National Informatics Centre',
    title: 'Developer and UI/UX Designer Intern',
    logo: '/logos/nic.svg',
    url: 'https://www.nic.in',
    urlLabel: 'nic.in',
    summary:
      "NIC is the Government of India's technology partner for e-governance, building the digital platforms public services run on. I worked as a developer and as the UI/UX designer on Project Bhu Bharathi.",
    did: 'Designed the interface and user flows for Bhu Bharathi, and contributed as a developer on the project.',
    gained:
      'Real industry exposure inside a government technology team: large-scale public systems, accessibility and working with many stakeholders.',
    tags: ['Government', 'UI/UX', 'Project Bhu Bharathi'],
  },
  {
    short: 'Proceed',
    label: 'Internship',
    period: 'Feb – Apr 2027',
    duration: '3 months',
    status: 'Starting soon',
    org: 'Proceed Group',
    title: 'Data Analyst Intern',
    logo: '/logos/proceed.png',
    url: 'https://proceedgroup.com',
    urlLabel: 'proceedgroup.com',
    summary:
      'Proceed Group is well known for building SAP applications. I will join as a data analyst, a field I am still new to and want to try on purpose.',
    did: 'Not started yet. The plan is to work with real business data and learn how analysis supports decisions.',
    gained: 'Goal: step outside full-stack, build analytical skills and see how enterprise software handles data.',
    tags: ['SAP', 'Data analysis', 'New field'],
  },
] as const

/**
 * Leadership & responsibilities: the five floating cards of the last 3D chapter.
 * `icon` is an optional image in /public (e.g. '/icons/gdg.png'); until one is set the
 * medallion shows `glyph` instead.
 */
export const leadership = [
  {
    org: 'Google Developer Groups, BVRIT',
    short: 'GDG',
    role: 'Organiser',
    period: '2026 – Present',
    blurb:
      'Plan and run developer events, workshops and hackathons, leading a team that turns Google technologies into hands-on learning for the campus.',
    glyph: '</>',
    icon: '/icons/gdg.png',
  },
  {
    org: 'HCL Tech on Campus, BVRIT',
    short: 'HCL',
    role: 'Campus Ambassador',
    period: '2025 – Present',
    blurb:
      'The link between HCLTech and fellow students: sharing programmes, learning tracks and opportunities, and rallying participation on campus.',
    glyph: 'HCL',
    icon: '/icons/hcl.png',
  },
  {
    org: 'Enlightening Lives (EL)',
    short: 'EL',
    role: 'Public Relations',
    period: '2024 – Present',
    blurb:
      'The voice of the NGO: outreach, publicity and communication for service drives and events, so more volunteers and supporters show up.',
    glyph: 'EL',
    icon: '/icons/el.png',
  },
  {
    org: 'Word Crafters Club, BVRIT',
    short: 'WCC',
    role: 'Event Manager',
    period: '2024 – Present',
    blurb:
      'Run club events end to end: schedules, logistics and coordination of speakers and teams, so every event starts on time and lands well.',
    glyph: 'Aa',
    icon: '/icons/wcc.png',
  },
  {
    org: 'Coding Brigade, BVRIT',
    short: 'CB',
    role: 'Role to be announced',
    period: 'Coding club',
    blurb: 'A place in the college coding club community. The role is not confirmed yet; details will be added here.',
    glyph: '{ }',
    icon: '',
  },
] as const

/** Second half of the chapter: four cards side by side. */
export const achievementCards = {
  certifications: {
    title: 'Certifications',
    items: [
      { name: 'Infosys Pragati', detail: '100-Day Tech Program, Cohorts 8 and 9' },
      { name: 'NPTEL', detail: 'Programming in Java, Silver Medal and certificate' },
      { name: 'Google Career Launchpad', detail: 'Gold-level badges and many more earned' },
      { name: 'Cisco & HackerRank', detail: 'Programming in C and Java' },
      { name: 'Anthropic', detail: 'Generative AI and AI-related technologies' },
      { name: 'AWS', detail: 'Cloud computing and AWS technologies' },
    ],
  },
  research: {
    title: 'A research milestone to remember',
    venue: 'ICEC 2026',
    headline: 'My first research paper, presented in person at SRM University–AP',
    paper: 'Intelligent Charging and Route Optimization System',
    intro:
      'Making EV journeys smarter through intelligent charging and route planning. I presented it offline at ICEC 2026 and the room took notice.',
    spotlight:
      'Appreciated among the research presentations by Mr. M. G. P. L. Narayana, Chair, IEEE Hyderabad Section, who saw the potential to grow it further as a startup.',
    also: 'Two unforgettable days of feedback, plus a lecture by Prof. Lalit Mohan Patnaik (NIAS, IISc Campus, Bengaluru).',
    stats: [
      { value: '89%', label: 'wait-time accuracy' },
      { value: '25%', label: 'shorter trips' },
      { value: '19/20', label: 'faults caught' },
    ],
    paperHref: '/ICEC-2026-Intelligent-Charging-Route-Optimization.pdf',
    postHref: 'https://lnkd.in/p/e2i6Ezz4',
  },
  hackathons: {
    title: 'hackathon finalists',
    count: '3',
    body: 'Three hackathons, three times my team made it to the finals.',
    finals: [
      {
        name: 'Digital Built India (DBI) 2026',
        tag: 'Final round · IIT Bombay · 18 Dec 2026',
        detail:
          'Team Abhyudaya was selected for the final round of the DBI 2026 Student Competition, hosted at IIT Bombay with buildingSMART India and CDCP India. Our project NIYAM (track: AI, Automation and Digital Workflows) turns the clauses of the Indian building bye-laws into checks that run on openBIM models, every result linked back to its clause. Each AI-drafted rule is tested before it is allowed to run. Mentor: Dr. Lanke Pallavi.',
      },
      { name: 'Vyoma Hackathon', tag: 'Finalist · BVRIT', detail: 'Reached the finals with my team at the BVRIT hackathon.' },
      { name: 'Hack4Hack', tag: 'Finalist · Bengaluru', detail: 'Made it to the finals with my team at Hack4Hack in Bengaluru.' },
    ],
  },
  hosting: {
    title: 'Hosting & volunteering',
    items: [
      { name: 'TechSurge 2026', detail: 'Hosted the 24-hour hackathon' },
      { name: 'Induction Day', detail: 'Volunteered for the new-student induction' },
      { name: 'Civil department boating event', detail: 'Volunteered on the day' },
      {
        name: 'Blood donation camps & NGO events',
        detail: 'Volunteered at blood donation camps and NGO events for 2 consecutive years',
      },
      { name: 'And more', detail: 'Campus and NGO events, always up for lending a hand' },
    ],
  },
} as const
