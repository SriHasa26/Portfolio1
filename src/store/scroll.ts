import { useSyncExternalStore } from 'react'

// Shared scroll store. `progress` is mutated every frame and read imperatively
// (e.g. inside useFrame) so it never triggers React renders. `chapter` is
// subscribable for UI that must re-render when the active chapter changes.
export const scrollState = {
  /** 0..1 along the camera path */
  progress: 0,
  /** index of the active chapter */
  chapter: 0,
}

const listeners = new Set<() => void>()

export function setChapter(index: number) {
  if (scrollState.chapter === index) return
  scrollState.chapter = index
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useActiveChapter() {
  return useSyncExternalStore(
    subscribe,
    () => scrollState.chapter,
    () => 0,
  )
}
