import { useSyncExternalStore } from 'react'

/** Preloader state: the intro timeline waits until the loader has finished. */
let done = false
const listeners = new Set<() => void>()

export const isPreloadDone = () => done
export const sceneReady = { current: false }

export function finishPreload() {
  if (done) return
  done = true
  listeners.forEach((l) => l())
}

/** Called by the 3D world on its first rendered frame. */
export function markSceneReady() {
  sceneReady.current = true
}

export function usePreloadDone() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => {
        listeners.delete(l)
      }
    },
    () => done,
    () => true,
  )
}
