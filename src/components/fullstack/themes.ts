import type { NodeKind } from './diagrams'

export interface DoorTheme {
  /** "r,g,b" triplets so any alpha can be applied */
  accent: string
  accent2: string
  /** hex for small caption text */
  tag: string
  /** panel + card backgrounds */
  panel: string
  cardFrom: string
  cardTo: string
  /** third aurora blob (rgb) */
  blob: string
  /** page backdrop wash (hex) */
  wash: string
  kinds: Record<NodeKind, { color: string; glow: string }>
}

export const rgba = (rgb: string, a: number) => `rgba(${rgb},${a})`

/** Dark everywhere, with one accent family per door. Full-Stack keeps its warm copper. */
export const themes: Record<string, DoorTheme> = {
  'full-stack': {
    accent: '217,139,95',
    accent2: '232,217,168',
    tag: '#e8b48f',
    panel: '#0b0807',
    cardFrom: '#1d1511',
    cardTo: '#0a0707',
    blob: '184,97,58',
    wash: '#d98b5f',
    kinds: {
      input: { color: '#e8d9a8', glow: 'rgba(232,217,168,0.5)' },
      core: { color: '#ffc47a', glow: 'rgba(255,196,122,0.55)' },
      store: { color: '#c58b7e', glow: 'rgba(197,139,126,0.5)' },
      output: { color: '#e0875a', glow: 'rgba(224,135,90,0.55)' },
    },
  },
  // violet
  'ai-rag': {
    accent: '167,139,250',
    accent2: '221,205,255',
    tag: '#c4b5fd',
    panel: '#09070f',
    cardFrom: '#171024',
    cardTo: '#08060d',
    blob: '124,58,237',
    wash: '#a78bfa',
    kinds: {
      input: { color: '#d8cdff', glow: 'rgba(216,205,255,0.5)' },
      core: { color: '#f5d0fe', glow: 'rgba(245,208,254,0.55)' },
      store: { color: '#8b7bd8', glow: 'rgba(139,123,216,0.5)' },
      output: { color: '#c084fc', glow: 'rgba(192,132,252,0.55)' },
    },
  },
  // emerald
  'data-ml': {
    accent: '52,211,153',
    accent2: '167,243,208',
    tag: '#86efac',
    panel: '#050c09',
    cardFrom: '#0f1d17',
    cardTo: '#050a08',
    blob: '16,185,129',
    wash: '#34d399',
    kinds: {
      input: { color: '#a7f3d0', glow: 'rgba(167,243,208,0.5)' },
      core: { color: '#fde68a', glow: 'rgba(253,230,138,0.55)' },
      store: { color: '#5eead4', glow: 'rgba(94,234,212,0.5)' },
      output: { color: '#4ade80', glow: 'rgba(74,222,128,0.55)' },
    },
  },
  // rose
  'ui-frontend': {
    accent: '251,113,133',
    accent2: '254,205,211',
    tag: '#fda4af',
    panel: '#0d0709',
    cardFrom: '#1f0f14',
    cardTo: '#0a0506',
    blob: '190,24,93',
    wash: '#fb7185',
    kinds: {
      input: { color: '#fecdd3', glow: 'rgba(254,205,211,0.5)' },
      core: { color: '#fda4af', glow: 'rgba(253,164,175,0.55)' },
      store: { color: '#e879f9', glow: 'rgba(232,121,249,0.5)' },
      output: { color: '#fb7185', glow: 'rgba(251,113,133,0.55)' },
    },
  },
}
