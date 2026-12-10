import * as THREE from 'three'
import { chapters } from '../data/content'

export const CHAPTER_SPACING = 18

/** One waypoint per chapter; the camera glides through them. */
export const waypoints = chapters.map(
  (_, i) =>
    new THREE.Vector3(Math.sin(i * 0.9) * 2.5, Math.cos(i * 0.7) * 0.3, -i * CHAPTER_SPACING),
)

/** Catmull-Rom passes through every control point at t = i / (n - 1). */
export const cameraPath = new THREE.CatmullRomCurve3(waypoints, false, 'catmullrom', 0.5)
