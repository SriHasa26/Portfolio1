/** Device / preference helpers used to scale the 3D work down where it matters. */

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const isMobile = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia('(max-width: 768px)').matches || window.matchMedia('(pointer: coarse)').matches)

/** Device-pixel-ratio for the canvas: native up to 2x, never lowered (keeps the portrait sharp). */
export const maxDpr = () => Math.min(window.devicePixelRatio || 1, 2)

/** Scales a particle count down on mobile. */
export const scaleCount = (n: number, mobileFactor = 0.4) =>
  isMobile() ? Math.max(1, Math.round(n * mobileFactor)) : n
