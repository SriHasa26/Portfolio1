import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { MathUtils } from 'three'
import { scrollState } from '../store/scroll'
import {
  T_CLOSE_END,
  T_COVER,
  T_NAVIGATE,
  anim,
  finishAnim,
  sampleAnim,
  setCover,
} from '../store/transition'
import { doors } from '../data/content'
import { cameraPath, waypoints } from './path'
import { doorRefs } from './doorRefs'
import { motion } from './motion'
import { reducedMotion } from '../lib/perf'

const pos = new THREE.Vector3()
const tangent = new THREE.Vector3()
const target = new THREE.Vector3()
const doorPos = new THREE.Vector3()
const through = new THREE.Vector3()
const lookThrough = new THREE.Vector3()
const monolith = new THREE.Vector3()
/** The glass monolith's centre, relative to the Contact waypoint (see ContactScene). */
const CONTACT_FOCUS = new THREE.Vector3(0, 0.7, -9)

/** Moves the camera along the scroll path, and dollies it through the chosen door. */
export function CameraRig() {
  const smoothed = useRef(0)
  const started = useRef(false)
  const prevDolly = useRef(0)

  useFrame((state, delta) => {
    // snap to the current scroll position on the first frame (e.g. when returning from a door)
    if (!started.current) {
      smoothed.current = scrollState.progress
      started.current = true
    }

    // ---- door transition timeline ------------------------------------------------------------
    if (anim.phase !== 'idle') {
      anim.t += Math.min(delta, 0.05)
      if (anim.phase === 'opening') {
        if (!anim.coverSet && anim.t >= T_COVER) {
          anim.coverSet = true
          setCover(true)
        }
        if (!anim.navigated && anim.t >= T_NAVIGATE) {
          anim.navigated = true
          anim.navigate?.(`/work/${doors[anim.door].id}`)
        }
      } else if (anim.phase === 'closing') {
        if (!anim.coverSet && anim.t >= 0.15) {
          anim.coverSet = true
          setCover(false)
        }
        if (anim.t >= T_CLOSE_END) finishAnim()
      }
    }
    const { dolly } = sampleAnim()
    motion.dolly = Math.abs(dolly - prevDolly.current) / Math.max(delta, 1e-3)
    prevDolly.current = dolly

    // ---- scroll path -------------------------------------------------------------------------
    const before = smoothed.current
    smoothed.current = MathUtils.damp(smoothed.current, scrollState.progress, reducedMotion() ? 40 : 4, delta)
    motion.speed = Math.abs(smoothed.current - before) / Math.max(delta, 1e-3)
    const t = MathUtils.clamp(smoothed.current, 0, 1)
    motion.t = t

    cameraPath.getPoint(t, pos)
    cameraPath.getTangent(t, tangent)
    target.copy(pos).addScaledVector(tangent, 8)

    // gentle sideways drift while pushing in toward the doors (chapter 1 -> 2), neutral at both ends
    const c = t * (waypoints.length - 1)
    pos.x += Math.sin(MathUtils.clamp(c - 1, 0, 1) * Math.PI) * 0.7

    // final swoop (chapter 6 -> 7): arc sideways and down, then push in toward the glass monolith
    const kc = MathUtils.clamp(c - 6, 0, 1)
    if (kc > 0) {
      const e = kc * kc * (3 - 2 * kc)
      const arc = Math.sin(kc * Math.PI)
      pos.x -= arc * 1.7
      pos.y += arc * 0.7
      pos.addScaledVector(tangent, e * 3.6)
      monolith.copy(waypoints[7]).add(CONTACT_FOCUS)
      target.lerp(monolith, e)
    }

    // subtle pointer parallax
    pos.x += state.pointer.x * 0.35
    pos.y += state.pointer.y * 0.2

    // ---- dolly through the chosen door ---------------------------------------------------------
    const door = anim.door >= 0 ? doorRefs[anim.door] : null
    if (door && dolly > 0) {
      door.getWorldPosition(doorPos)
      through.set(doorPos.x, doorPos.y + 1.9, doorPos.z - 2.8) // just beyond the doorway
      lookThrough.set(doorPos.x, doorPos.y + 1.9, doorPos.z - 9)
      pos.lerp(through, dolly)
      target.lerp(lookThrough, dolly)
    }

    state.camera.position.copy(pos)
    state.camera.lookAt(target)
  })

  return null
}
