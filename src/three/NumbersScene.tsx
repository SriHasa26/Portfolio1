import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { chapters, monolithStats } from '../data/content'
import { scrollState } from '../store/scroll'

const COUNT = monolithStats.length
// stylised heights (world units): a rhythm, not a data scale
const HEIGHTS = [2.2, 3.0, 2.6, 3.6, 2.8]
const FLOOR_Y = -2.4
const DEPTH = 9
const INDEX = 4 // chapter index of "Numbers"
const GOLD = '#E8D9A8'

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const ease = (x: number) => 1 - Math.pow(1 - x, 3)

/** Soft round glow. */
function glowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, 'rgba(255,244,214,1)')
  grad.addColorStop(0.25, 'rgba(232,217,168,0.45)')
  grad.addColorStop(1, 'rgba(232,217,168,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}

/** Light shaft rising from the top: bright at the bottom, fading upward. */
function shaftTexture() {
  const c = document.createElement('canvas')
  c.width = 64
  c.height = 256
  const g = c.getContext('2d')!
  const v = g.createLinearGradient(0, 256, 0, 0)
  v.addColorStop(0, 'rgba(232,217,168,0.7)')
  v.addColorStop(1, 'rgba(232,217,168,0)')
  g.fillStyle = v
  g.fillRect(0, 0, 64, 256)
  g.globalCompositeOperation = 'destination-in'
  const h = g.createLinearGradient(0, 0, 64, 0)
  h.addColorStop(0, 'rgba(0,0,0,0)')
  h.addColorStop(0.5, 'rgba(0,0,0,1)')
  h.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = h
  g.fillRect(0, 0, 64, 256)
  return new THREE.CanvasTexture(c)
}

/**
 * Four dark monoliths with glowing tops rising out of the fog. Each is centred on one of the
 * four HTML counter columns (see chapters/Numbers.tsx), so the numbers sit on their monolith.
 */
const ray = new THREE.Vector3()
const hit = new THREE.Vector3()
const rootPos = new THREE.Vector3()

export function NumbersScene() {
  const root = useRef<THREE.Group>(null)
  const bodies = useRef<(THREE.Mesh | null)[]>([])
  const caps = useRef<(THREE.Group | null)[]>([])
  const timers = useRef<number[]>(Array(COUNT).fill(0))

  const glow = useMemo(() => glowTexture(), [])
  const shaft = useMemo(() => shaftTexture(), [])
  useEffect(
    () => () => {
      glow.dispose()
      shaft.dispose()
    },
    [glow, shaft],
  )

  useFrame((state, dt) => {
    const cam = state.camera as THREE.PerspectiveCamera
    const active = Math.abs(scrollState.progress * (chapters.length - 1) - INDEX) < 0.3
    const W = state.size.width
    const halfH = DEPTH * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2))
    const halfW = halfH * (W / state.size.height)
    const g = root.current
    if (!g) return
    cam.updateMatrixWorld()
    g.getWorldPosition(rootPos) // the monoliths' plane: z = rootPos.z
    const pad = W >= 768 ? 64 : 24 // matches the HTML grid padding
    const colW = (W - pad * 2) / COUNT
    const width = Math.min(1.5, ((colW / W) * 2 * halfW) * 0.55)

    for (let i = 0; i < COUNT; i++) {
      const t = timers.current
      t[i] = active ? t[i] + dt : Math.max(0, t[i] - dt * 2.5)
      const r = ease(clamp01((t[i] - i * 0.2) / 1.6)) // staggered rise
      const h = Math.max(HEIGHTS[i] * r, 0.001)
      // project the column's screen position through the camera onto the monolith plane
      ray.set(((pad + colW * (i + 0.5)) / W) * 2 - 1, -0.3, 0.5).unproject(cam).sub(cam.position).normalize()
      hit.copy(cam.position).addScaledVector(ray, (rootPos.z - cam.position.z) / ray.z)
      const x = g.worldToLocal(hit).x

      const body = bodies.current[i]
      if (body) {
        body.position.set(x, h / 2, 0)
        body.scale.set(width, h, width * 0.5)
      }
      const cap = caps.current[i]
      if (cap) {
        cap.position.set(x, h, 0)
        cap.scale.setScalar(Math.max((r * width) / 1.5, 0.001))
        cap.visible = r > 0.01
      }
    }
  })

  return (
    <group ref={root} position={[0, FLOOR_Y, -DEPTH]}>
      {monolithStats.map((s, i) => (
        <group key={s.label}>
          <mesh ref={(m) => void (bodies.current[i] = m)}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#0a0a0d" metalness={0.75} roughness={0.3} />
          </mesh>
          <group ref={(g) => void (caps.current[i] = g)}>
            {/* glowing top */}
            <mesh position={[0, 0.02, 0]} scale={[1.5, 0.05, 0.75]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial color="#fff1c9" toneMapped={false} />
            </mesh>
            <mesh position={[0, 0.05, 0.4]}>
              <planeGeometry args={[1.9, 1.9]} />
              <meshBasicMaterial map={glow} color={GOLD} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
            </mesh>
            <mesh position={[0, 0.9, 0.35]}>
              <planeGeometry args={[1.4, 1.8]} />
              <meshBasicMaterial map={shaft} color={GOLD} transparent opacity={0.3} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  )
}
