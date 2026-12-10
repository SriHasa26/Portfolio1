import { useSyncExternalStore } from 'react'

export interface DoorsSnapshot {
  /** index of the hovered door, or -1 */
  hovered: number
  /** where the hover came from: the 3D door itself or the HTML (tabs / side list) */
  source: 'door' | 'ui'
}

let snapshot: DoorsSnapshot = { hovered: -1, source: 'door' }
const listeners = new Set<() => void>()
let clearTimer: ReturnType<typeof setTimeout> | undefined

function set(next: DoorsSnapshot) {
  if (next.hovered === snapshot.hovered && next.source === snapshot.source) return
  snapshot = next
  listeners.forEach((l) => l())
}

export const getDoors = () => snapshot

export function setHovered(hovered: number, source: DoorsSnapshot['source'] = 'door') {
  clearTimeout(clearTimer)
  set({ hovered, source })
}

/** Clears the hover after a short grace period so the pointer can travel from a door to the side list. */
export function clearHoverSoon(delay = 280) {
  clearTimeout(clearTimer)
  clearTimer = setTimeout(() => set({ hovered: -1, source: snapshot.source }), delay)
}

export function useDoors() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => {
        listeners.delete(l)
      }
    },
    getDoors,
    getDoors,
  )
}
