import { useSyncExternalStore } from 'react'

let hovered = -1
const listeners = new Set<() => void>()

export const getSkillHover = () => hovered

export function setSkillHover(index: number) {
  if (index === hovered) return
  hovered = index
  listeners.forEach((l) => l())
}

export function useSkillHover() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => {
        listeners.delete(l)
      }
    },
    getSkillHover,
    getSkillHover,
  )
}
