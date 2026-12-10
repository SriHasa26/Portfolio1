import { useSyncExternalStore } from 'react'
import { chapters, doors } from '../data/content'
import { reducedMotion } from '../lib/perf'
import { getLenis } from '../lib/lenis'
import { scrollState } from './scroll'
import { setHovered } from './doors'

export type Phase = 'idle' | 'opening' | 'closing'

/** Mutable timeline state, advanced once per frame by the camera rig. */
export const anim = {
  phase: 'idle' as Phase,
  door: -1,
  /** seconds since the phase started */
  t: 0,
  coverSet: false,
  navigated: false,
  /** registered by the Home page so the 3D layer can trigger the route change */
  navigate: null as null | ((to: string) => void),
}

interface Snapshot {
  phase: Phase
  door: number
  /** full-screen cross-fade overlay is covering the page */
  cover: boolean
}
let snap: Snapshot = { phase: 'idle', door: -1, cover: false }
const listeners = new Set<() => void>()
function set(patch: Partial<Snapshot>) {
  const next = { ...snap, ...patch }
  if (next.phase === snap.phase && next.door === snap.door && next.cover === snap.cover) return
  snap = next
  listeners.forEach((l) => l())
}

export function useTransition() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => {
        listeners.delete(l)
      }
    },
    () => snap,
    () => snap,
  )
}

export const setCover = (cover: boolean) => set({ cover })

/** True while the camera is parked at the doors chapter. */
export const isDoorsActive = () =>
  Math.abs(scrollState.progress * (chapters.length - 1) - 2) < 0.45

export function enterDoor(door: number) {
  if (anim.phase !== 'idle' || !isDoorsActive()) return
  document.body.style.cursor = ''
  setHovered(-1)
  if (reducedMotion()) {
    // no swing or dolly: just cross-fade to the page
    set({ cover: true })
    setTimeout(() => anim.navigate?.(`/work/${doors[door].id}`), 600)
    return
  }
  anim.phase = 'opening'
  anim.door = door
  anim.t = 0
  anim.coverSet = false
  anim.navigated = false
  getLenis()?.stop()
  set({ phase: 'opening', door })
}

/** Coming back from a category page: start inside the open door and pull out. */
export function startClosing(door: number) {
  if (reducedMotion()) {
    finishAnim()
    set({ cover: false })
    return
  }
  anim.phase = 'closing'
  anim.door = door
  anim.t = 0
  anim.coverSet = false
  getLenis()?.stop()
  set({ phase: 'closing', door })
}

export function finishAnim() {
  anim.phase = 'idle'
  anim.door = -1
  anim.t = 0
  getLenis()?.start()
  set({ phase: 'idle', door: -1 })
}

// ---- timeline -------------------------------------------------------------------------------

export const T_COVER = 2.7 // cross-fade overlay starts
export const T_NAVIGATE = 3.6 // route changes once the overlay is opaque
export const T_CLOSE_END = 3.4

const c01 = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => x * x * (3 - 2 * x)

export interface AnimSample {
  /** how dimmed the non-chosen doors are (0..1) */
  dim: number
  /** how far the chosen door is open (0..1) */
  open: number
  /** camera dolly toward and through the chosen door (0..1) */
  dolly: number
}

export function sampleAnim(): AnimSample {
  const t = anim.t
  if (anim.phase === 'opening') {
    return {
      dim: ease(c01(t / 0.8)),
      open: ease(c01((t - 0.3) / 1.5)),
      dolly: ease(c01((t - 1.1) / 2.0)),
    }
  }
  if (anim.phase === 'closing') {
    return {
      dolly: 1 - ease(c01(t / 2.0)),
      open: 1 - ease(c01((t - 1.6) / 1.2)),
      dim: 1 - ease(c01((t - 2.2) / 0.8)),
    }
  }
  return { dim: 0, open: 0, dolly: 0 }
}
