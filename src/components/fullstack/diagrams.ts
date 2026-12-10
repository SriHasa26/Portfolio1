export type NodeKind = 'input' | 'core' | 'store' | 'output'

export interface DNode {
  id: string
  label: string
  /** small mono caption under the label */
  sub?: string
  /** ground position on the 600 x 420 plane */
  x: number
  y: number
  kind: NodeKind
}

export interface DEdge {
  from: string
  to: string
  dashed?: boolean
}

export interface Diagram {
  caption: string
  nodes: DNode[]
  edges: DEdge[]
}

/**
 * One live architecture diagram per project, keyed by the project's index in `allProjects`
 * (content.ts). The flows only use what each project's README, description and tech list state.
 */
export const diagrams: Record<number, Diagram> = {
  // Intelligent Charging and Route Optimization System: React.js, Supabase, Vercel
  0: {
    caption: 'Charging availability + travel needs → schedule & route',
    nodes: [
      { id: 'travel', label: 'Travel needs', x: 85, y: 105, kind: 'input' },
      { id: 'avail', label: 'Charging availability', x: 85, y: 325, kind: 'input' },
      { id: 'opt', label: 'Optimizer', sub: 'schedule · route', x: 285, y: 215, kind: 'core' },
      { id: 'db', label: 'Supabase', sub: 'data store', x: 285, y: 385, kind: 'store' },
      { id: 'sched', label: 'Charging schedule', x: 440, y: 120, kind: 'output' },
      { id: 'route', label: 'Route plan', x: 440, y: 310, kind: 'output' },
      { id: 'ui', label: 'React app', sub: 'on Vercel', x: 545, y: 215, kind: 'output' },
    ],
    edges: [
      { from: 'travel', to: 'opt' },
      { from: 'avail', to: 'opt' },
      { from: 'db', to: 'opt', dashed: true },
      { from: 'opt', to: 'sched' },
      { from: 'opt', to: 'route' },
      { from: 'sched', to: 'ui' },
      { from: 'route', to: 'ui' },
    ],
  },

  // PF Sahayak: React.js, Vite, Node.js, Express.js, OpenAI
  1: {
    caption: 'Claim readiness before submission · rejection remarks → fix path',
    nodes: [
      { id: 'claim', label: 'PF claim', x: 85, y: 110, kind: 'input' },
      { id: 'remarks', label: 'Rejection remarks', x: 85, y: 320, kind: 'input' },
      { id: 'check', label: 'Readiness checker', sub: 'flags issues', x: 285, y: 110, kind: 'core' },
      { id: 'decoder', label: 'Rejection Decoder', sub: 'OpenAI-powered', x: 285, y: 320, kind: 'core' },
      { id: 'issues', label: 'Issues before submission', x: 450, y: 110, kind: 'output' },
      { id: 'fix', label: 'Plain-language fix path', x: 450, y: 320, kind: 'output' },
      { id: 'api', label: 'Node · Express', sub: 'API', x: 285, y: 215, kind: 'store' },
    ],
    edges: [
      { from: 'claim', to: 'check' },
      { from: 'remarks', to: 'decoder' },
      { from: 'check', to: 'issues' },
      { from: 'decoder', to: 'fix' },
      { from: 'api', to: 'check', dashed: true },
      { from: 'api', to: 'decoder', dashed: true },
    ],
  },

  // FeederFlex: React.js, TypeScript, Python, FastAPI, XGBoost, PostgreSQL/Supabase
  2: {
    caption: 'Forecast → shortfall → appliance-level demand response',
    nodes: [
      { id: 'demand', label: 'Feeder demand', x: 80, y: 105, kind: 'input' },
      { id: 'renew', label: 'Renewable availability', x: 80, y: 325, kind: 'input' },
      { id: 'forecast', label: 'Forecast', sub: 'XGBoost · scikit-learn', x: 255, y: 215, kind: 'core' },
      { id: 'gap', label: 'Shortfall detection', x: 410, y: 115, kind: 'core' },
      { id: 'dr', label: 'Demand response', sub: 'appliance-level', x: 410, y: 320, kind: 'output' },
      { id: 'dash', label: 'React dashboard', x: 548, y: 215, kind: 'output' },
      { id: 'api', label: 'FastAPI', sub: 'PostgreSQL · Supabase', x: 255, y: 385, kind: 'store' },
    ],
    edges: [
      { from: 'demand', to: 'forecast' },
      { from: 'renew', to: 'forecast' },
      { from: 'forecast', to: 'gap' },
      { from: 'gap', to: 'dr' },
      { from: 'dr', to: 'dash' },
      { from: 'gap', to: 'dash' },
      { from: 'api', to: 'forecast', dashed: true },
    ],
  },

  // Aerospace Website UI/UX Redevelopment: responsive UI/UX, navigation, showcase, workflows, QA
  4: {
    caption: 'Visitor journey through the redesigned site',
    nodes: [
      { id: 'visitor', label: 'Visitors', x: 70, y: 215, kind: 'input' },
      { id: 'nav', label: 'Improved navigation', x: 235, y: 105, kind: 'core' },
      { id: 'ui', label: 'Responsive UI/UX', sub: 'React · Tailwind · Framer Motion', x: 235, y: 335, kind: 'store' },
      { id: 'show', label: 'Product showcase', x: 400, y: 105, kind: 'core' },
      { id: 'flows', label: 'Manufacturing workflows', x: 400, y: 235, kind: 'core' },
      { id: 'qa', label: 'Quality assurance', x: 505, y: 335, kind: 'output' },
      { id: 'ent', label: 'Enterprise-focused UX', x: 515, y: 125, kind: 'output' },
    ],
    edges: [
      { from: 'visitor', to: 'nav' },
      { from: 'nav', to: 'show' },
      { from: 'show', to: 'flows' },
      { from: 'flows', to: 'qa' },
      { from: 'show', to: 'ent' },
      { from: 'ui', to: 'nav', dashed: true },
      { from: 'ui', to: 'flows', dashed: true },
    ],
  },

  // SupplyChain RAG: two PDFs → chunks → embeddings → ChromaDB → top chunks → GPT-4o → cited answer
  3: {
    caption: 'Two documents, one grounded answer with sources',
    nodes: [
      { id: 'pdfs', label: 'Company PDFs', sub: 'review + policy', x: 75, y: 105, kind: 'input' },
      { id: 'chunks', label: 'Chunk + embed', sub: 'text embeddings', x: 245, y: 105, kind: 'core' },
      { id: 'chroma', label: 'ChromaDB', sub: 'vector store', x: 415, y: 105, kind: 'store' },
      { id: 'ask', label: 'Buyer question', x: 75, y: 325, kind: 'input' },
      { id: 'find', label: 'Retrieve top chunks', sub: 'from either document', x: 245, y: 325, kind: 'core' },
      { id: 'llm', label: 'GPT-4o', sub: 'context-only answer', x: 415, y: 325, kind: 'core' },
      { id: 'ans', label: 'Answer + sources', sub: 'file · page', x: 545, y: 215, kind: 'output' },
    ],
    edges: [
      { from: 'pdfs', to: 'chunks' },
      { from: 'chunks', to: 'chroma' },
      { from: 'ask', to: 'find' },
      { from: 'chroma', to: 'find', dashed: true },
      { from: 'find', to: 'llm' },
      { from: 'llm', to: 'ans' },
    ],
  },

  // Finance RAG: quarterly PDFs → page text → chunks → embeddings → ChromaDB → top 4 → GPT-4o
  5: {
    caption: 'Quarterly reports → questions → cited, page-level answers',
    nodes: [
      { id: 'pdf', label: 'Quarterly PDFs', sub: 'uploaded in the app', x: 75, y: 105, kind: 'input' },
      { id: 'split', label: 'Extract + chunk', sub: 'page by page', x: 245, y: 105, kind: 'core' },
      { id: 'vec', label: 'ChromaDB', sub: 'persistent vectors', x: 415, y: 105, kind: 'store' },
      { id: 'q', label: 'Plain-English question', x: 75, y: 325, kind: 'input' },
      { id: 'sim', label: 'Similarity search', sub: 'top 4 chunks', x: 245, y: 325, kind: 'core' },
      { id: 'gpt', label: 'GPT-4o', sub: 'answers from context only', x: 415, y: 325, kind: 'core' },
      { id: 'cite', label: 'Answer + page cite', sub: 'or an honest refusal', x: 545, y: 215, kind: 'output' },
    ],
    edges: [
      { from: 'pdf', to: 'split' },
      { from: 'split', to: 'vec' },
      { from: 'q', to: 'sim' },
      { from: 'vec', to: 'sim', dashed: true },
      { from: 'sim', to: 'gpt' },
      { from: 'gpt', to: 'cite' },
    ],
  },

  // Collaborative Procurement Support: demand, geography, cost → constraint-aware groups
  6: {
    caption: 'Vendor data → demand · geography · cost → purchasing groups',
    nodes: [
      { id: 'vendors', label: 'Street vendors', x: 70, y: 215, kind: 'input' },
      { id: 'demand', label: 'Demand estimation', x: 245, y: 95, kind: 'core' },
      { id: 'geo', label: 'Geographic compatibility', x: 245, y: 215, kind: 'core' },
      { id: 'cost', label: 'Cost analysis', x: 245, y: 335, kind: 'core' },
      { id: 'group', label: 'Group formation', sub: 'constraint-aware', x: 410, y: 215, kind: 'core' },
      { id: 'out', label: 'Purchasing groups', sub: 'decision support', x: 545, y: 215, kind: 'output' },
      { id: 'db', label: 'Supabase', sub: 'data store', x: 410, y: 385, kind: 'store' },
    ],
    edges: [
      { from: 'vendors', to: 'demand' },
      { from: 'vendors', to: 'geo' },
      { from: 'vendors', to: 'cost' },
      { from: 'demand', to: 'group' },
      { from: 'geo', to: 'group' },
      { from: 'cost', to: 'group' },
      { from: 'group', to: 'out' },
      { from: 'db', to: 'group', dashed: true },
    ],
  },

  // Relievo: report → AI extraction → coordinator verifies → volunteer matching → live chat → resolved
  7: {
    caption: 'Report → verify → match volunteers → coordinate live',
    nodes: [
      { id: 'report', label: 'Citizen report', sub: 'text · voice · SOS', x: 70, y: 105, kind: 'input' },
      { id: 'ai', label: 'AI extraction', sub: 'category · urgency', x: 235, y: 105, kind: 'core' },
      { id: 'verify', label: 'Coordinator verifies', sub: 'human in control', x: 400, y: 105, kind: 'core' },
      { id: 'match', label: 'Volunteer matching', sub: 'explainable score', x: 400, y: 235, kind: 'core' },
      { id: 'room', label: 'Live incident chat', sub: 'Nexconn Chat SDK', x: 235, y: 335, kind: 'output' },
      { id: 'done', label: 'Resolved + timeline', x: 70, y: 335, kind: 'output' },
      { id: 'db', label: 'Supabase', sub: 'auth · data', x: 545, y: 215, kind: 'store' },
    ],
    edges: [
      { from: 'report', to: 'ai' },
      { from: 'ai', to: 'verify' },
      { from: 'verify', to: 'match' },
      { from: 'match', to: 'room' },
      { from: 'room', to: 'done' },
      { from: 'db', to: 'verify', dashed: true },
      { from: 'db', to: 'match', dashed: true },
    ],
  },

  // ReturnMesh: four evidence dimensions → expected-loss model → one of three recommendations
  8: {
    caption: 'Evidence → expected-loss model → least-friction recommendation',
    nodes: [
      { id: 'event', label: 'Razorpay event', sub: 'Test Mode data', x: 70, y: 105, kind: 'input' },
      { id: 'req', label: 'Refund request', x: 70, y: 325, kind: 'input' },
      { id: 'ev', label: 'Four evidence signals', sub: 'risk · trust · identity · proof', x: 230, y: 215, kind: 'core' },
      { id: 'model', label: 'Expected-loss model', sub: 'transparent arithmetic', x: 375, y: 215, kind: 'core' },
      { id: 'instant', label: 'Instant refund', x: 470, y: 70, kind: 'output' },
      { id: 'verify', label: 'Verify', sub: 'light checklist', x: 510, y: 215, kind: 'output' },
      { id: 'manual', label: 'Manual review', x: 470, y: 360, kind: 'output' },
    ],
    edges: [
      { from: 'event', to: 'ev' },
      { from: 'req', to: 'ev' },
      { from: 'ev', to: 'model' },
      { from: 'model', to: 'instant' },
      { from: 'model', to: 'verify' },
      { from: 'model', to: 'manual' },
    ],
  },

  // 5G QoS Resource Allocation: three slices share a limited pool; static vs QoS-aware dynamic
  9: {
    caption: 'Three slices → limited resource pool → static vs QoS-aware allocation',
    nodes: [
      { id: 'traffic', label: 'Traffic generator', sub: 'low · medium · high load', x: 60, y: 215, kind: 'input' },
      { id: 'embb', label: 'eMBB', sub: 'broadband', x: 215, y: 95, kind: 'input' },
      { id: 'urllc', label: 'URLLC', sub: 'low latency', x: 215, y: 215, kind: 'input' },
      { id: 'mmtc', label: 'mMTC', sub: 'massive IoT', x: 215, y: 335, kind: 'input' },
      { id: 'pool', label: 'Base-station pool', sub: 'limited resources', x: 375, y: 215, kind: 'core' },
      { id: 'static', label: 'Static allocation', sub: 'fixed quotas', x: 495, y: 105, kind: 'output' },
      { id: 'dynamic', label: 'QoS-aware dynamic', sub: 'priority + guarantees', x: 495, y: 335, kind: 'output' },
    ],
    edges: [
      { from: 'traffic', to: 'embb' },
      { from: 'traffic', to: 'urllc' },
      { from: 'traffic', to: 'mmtc' },
      { from: 'embb', to: 'pool' },
      { from: 'urllc', to: 'pool' },
      { from: 'mmtc', to: 'pool' },
      { from: 'pool', to: 'static' },
      { from: 'pool', to: 'dynamic' },
    ],
  },

  // SRI SAI Learning Platform: React app + Supabase; AI Doubt Buddy edge function; teacher escalation
  10: {
    caption: 'Students ask · the Doubt Buddy answers with sources · or escalates',
    nodes: [
      { id: 'students', label: 'Students', sub: 'text · voice · photo', x: 70, y: 110, kind: 'input' },
      { id: 'admins', label: 'Admins · teachers', x: 70, y: 320, kind: 'input' },
      { id: 'app', label: 'React app', sub: 'Vite · TypeScript', x: 240, y: 215, kind: 'core' },
      { id: 'buddy', label: 'AI Doubt Buddy', sub: 'Supabase Edge Function', x: 400, y: 215, kind: 'core' },
      { id: 'db', label: 'Supabase', sub: 'auth · database · storage', x: 290, y: 385, kind: 'store' },
      { id: 'ans', label: 'Answer + sources', sub: 'step by step', x: 505, y: 110, kind: 'output' },
      { id: 'teacher', label: 'Teacher queue', sub: 'escalation', x: 505, y: 320, kind: 'output' },
    ],
    edges: [
      { from: 'students', to: 'app' },
      { from: 'admins', to: 'app' },
      { from: 'app', to: 'buddy' },
      { from: 'db', to: 'buddy', dashed: true },
      { from: 'db', to: 'app', dashed: true },
      { from: 'buddy', to: 'ans' },
      { from: 'buddy', to: 'teacher' },
    ],
  },

  // OsdagBridge: one shared Python core behind desktop, web and CLI
  11: {
    caption: 'One Python core behind the desktop, web and command-line interfaces',
    nodes: [
      { id: 'inputs', label: 'Bridge inputs', sub: 'plate girder bridge', x: 65, y: 215, kind: 'input' },
      { id: 'core', label: 'Shared Python core', sub: 'analysis · design · IRC codes', x: 235, y: 215, kind: 'core' },
      { id: 'solver', label: 'Solvers', sub: 'native · OpenSeesPy', x: 235, y: 385, kind: 'store' },
      { id: 'desk', label: 'Desktop GUI', sub: 'CAD · plots · dialogs', x: 440, y: 100, kind: 'output' },
      { id: 'web', label: 'Web app', sub: 'Django + React', x: 470, y: 235, kind: 'output' },
      { id: 'cli', label: 'Command line', sub: 'analyze · report', x: 440, y: 365, kind: 'output' },
    ],
    edges: [
      { from: 'inputs', to: 'core' },
      { from: 'solver', to: 'core', dashed: true },
      { from: 'core', to: 'desk' },
      { from: 'core', to: 'web' },
      { from: 'core', to: 'cli' },
    ],
  },
}
