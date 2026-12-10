import { useSyncExternalStore } from 'react'
import { chapters } from '../data/content'

/** Chapter index of the Journey tunnel. */
export const TUNNEL_CHAPTER = chapters.findIndex((c) => c.id === 'journey')

/** Where each milestone portal sits along the tunnel (0 = start, 1 = end). */
export const STATION_U = [0.14, 0.38, 0.6] as const

let index = 0
const listeners = new Set<() => void>()

/** Called with the global scroll progress; picks the milestone whose portal we are flying through. */
export function updateJourney(progress: number) {
  const u = progress * (chapters.length - 1) - TUNNEL_CHAPTER
  // show a milestone's text a little before its portal arrives, and keep it until the next one
  let k = 0
  STATION_U.forEach((s, j) => {
    if (u >= s - 0.12) k = j
  })
  if (k !== index) {
    index = k
    listeners.forEach((l) => l())
  }
}

export function useJourneyIndex() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => {
        listeners.delete(l)
      }
    },
    () => index,
    () => 0,
  )
}
