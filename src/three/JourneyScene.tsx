import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { chapters } from '../data/content'
import { STATION_U, TUNNEL_CHAPTER } from '../store/journey'
import { CHAPTER_SPACING, cameraPath } from './path'
import { motion } from './motion'

const LAST = chapters.length - 1
const FRAME_W = 9.6
const FRAME_H = 5.6
const THICKNESS = 0.07
const GOLD = new THREE.Color('#E8D9A8')

const vertex = /* glsl */ `
  varying vec2 vP;
  void main() {
    vP = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uBright;
  uniform float uDissolve;
  varying vec2 vP;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
               mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }

  void main() {
    // the frame breaks apart into drifting specks as the camera passes through it
    float n = noise(vP * 7.0) * 0.65 + noise(vP * 23.0) * 0.35;
    if (n < uDissolve) discard;
    float edge = 1.0 - smoothstep(uDissolve, uDissolve + 0.12, n); // hot rim on the dissolve front
    float a = uBright * (1.0 - uDissolve * 0.4);
    gl_FragColor = vec4(uColor * (1.0 + edge * 1.6), a);
  }
`

function frameGeometry(scale: number) {
  const w = (FRAME_W * scale) / 2
  const h = (FRAME_H * scale) / 2
  const s = new THREE.Shape()
  s.moveTo(-w, -h)
  s.lineTo(w, -h)
  s.lineTo(w, h)
  s.lineTo(-w, h)
  s.closePath()
  const hole = new THREE.Path()
  hole.moveTo(-w + THICKNESS, -h + THICKNESS)
  hole.lineTo(-w + THICKNESS, h - THICKNESS)
  hole.lineTo(w - THICKNESS, h - THICKNESS)
  hole.lineTo(w - THICKNESS, -h + THICKNESS)
  hole.closePath()
  s.holes.push(hole)
  return new THREE.ShapeGeometry(s)
}

interface FrameDef {
  /** position along the tunnel, 0..1 */
  u: number
  scale: number
  /** brightness multiplier (milestone portals are brighter than the connecting frames) */
  base: number
}

/** Four nested portals (one per milestone) plus dim connecting frames between them. */
function buildFrames(): FrameDef[] {
  const frames: FrameDef[] = []
  const nest = [
    { scale: 1, du: 0, base: 1.3 },
    { scale: 0.8, du: 0.012, base: 1.0 },
    { scale: 0.62, du: 0.024, base: 0.75 },
  ]
  STATION_U.forEach((u) => nest.forEach((n) => frames.push({ u: u + n.du, scale: n.scale, base: n.base })))
  for (let u = 0.04; u < 0.98; u += 0.04) {
    if (STATION_U.some((s) => Math.abs(u - (s + 0.012)) < 0.045)) continue
    frames.push({ u, scale: 0.72, base: 0.26 })
  }
  return frames
}

const ss = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

const up = new THREE.Vector3(0, 0, 1)

/**
 * A tunnel of nested glowing rectangular portals along the camera's path between the Journey
 * and the next chapter. Each frame brightens as the camera approaches and dissolves as it passes.
 */
export function JourneyScene() {
  const group = useRef<THREE.Group>(null)
  const meshes = useRef<(THREE.Mesh | null)[]>([])

  const frames = useMemo(() => buildFrames(), [])
  const geos = useMemo(() => {
    const map = new Map<number, THREE.ShapeGeometry>()
    frames.forEach((f) => map.has(f.scale) || map.set(f.scale, frameGeometry(f.scale)))
    return map
  }, [frames])

  const items = useMemo(
    () =>
      frames.map((f) => {
        const t = (TUNNEL_CHAPTER + f.u) / LAST
        const position = cameraPath.getPoint(t)
        const tangent = cameraPath.getTangent(t)
        const quaternion = new THREE.Quaternion().setFromUnitVectors(up, tangent.clone().negate())
        const material = new THREE.ShaderMaterial({
          vertexShader: vertex,
          fragmentShader: fragment,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          uniforms: {
            uColor: { value: GOLD.clone() },
            uBright: { value: 0 },
            uDissolve: { value: 0 },
          },
        })
        return { ...f, t, position, quaternion, material }
      }),
    [frames],
  )

  useEffect(
    () => () => {
      geos.forEach((g) => g.dispose())
      items.forEach((i) => i.material.dispose())
    },
    [geos, items],
  )

  useFrame(() => {
    const g = group.current
    if (!g) return
    const tCam = motion.t
    const c = tCam * LAST - TUNNEL_CHAPTER // camera position in tunnel units (0..1 inside)
    g.visible = c > -0.55 && c < 1.15

    items.forEach((it, i) => {
      const m = meshes.current[i]
      if (!m) return
      // distance ahead of the camera along the tunnel (negative once we have passed it)
      const dist = (it.u - c) * CHAPTER_SPACING
      const bright = it.base * ss(17, 3, dist) * ss(-2.5, 0.5, dist)
      const dissolve = ss(4.5, -1, dist)
      it.material.uniforms.uBright.value = bright
      it.material.uniforms.uDissolve.value = dissolve
      m.visible = bright > 0.01
    })
  })

  return (
    <group ref={group} visible={false}>
      {items.map((it, i) => (
        <mesh
          key={i}
          ref={(m) => void (meshes.current[i] = m)}
          geometry={geos.get(it.scale)}
          material={it.material}
          position={it.position}
          quaternion={it.quaternion}
          frustumCulled={false}
          renderOrder={3}
        />
      ))}
    </group>
  )
}
