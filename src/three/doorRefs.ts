import type { Object3D } from 'three'

/** The 3D group of each door, so the camera can find the chosen one. */
export const doorRefs: (Object3D | null)[] = []
