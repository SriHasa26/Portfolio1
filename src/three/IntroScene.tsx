import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { loadCutout, type Cutout } from './meImage'
import { Portrait } from './Portrait'
import { viewAxisX } from './viewAxis'
import { particleFragment, particleVertex } from './particleShader'
import { sampleTexts } from './textPoints'
import { scaleCount } from '../lib/perf'
import { isPreloadDone } from '../store/preload'

// fewer particles on phones
const COUNT = scaleCount(12000, 0.45)
const PHRASES = ['PORTFOLIO', 'SRI HASA'] as const

// Timeline (seconds)
const T_ASSEMBLE = 0.3 // scattered -> "PORTFOLIO"
const D_ASSEMBLE = 2.8
const T_MORPH = 4.8 // hold, then -> "SRI HASA"
const D_MORPH = 2.4
const T_PHOTO = 7.4 // the portrait materialises out of the smoke
const D_PHOTO = 2.6
const T_SMOKE = 5.6 // smoke starts building before the reveal

const PARTICLE_Z = -10

const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const smooth = (x: number) => x * x * (3 - 2 * x)

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Particle name ("PORTFOLIO" -> "SRI HASA") + photo, driven by one shared timeline. */
export function IntroScene() {
  const [targets, setTargets] = useState<Float32Array[] | null>(null)
  const [me, setMe] = useState<Cutout | null>(null)
  const gl = useThree((s) => s.gl)

  useEffect(() => {
    let cancelled = false
    sampleTexts([...PHRASES], COUNT).then((t) => !cancelled && setTargets(t))
    loadCutout(gl).then((m) => !cancelled && setMe(m))
    return () => {
      cancelled = true
    }
  }, [gl])

  // shared timeline, advanced by ParticleName (starts once the glyphs are sampled)
  const clock = useRef({ t: prefersReducedMotion() ? 100 : 0, photo: 0, smoke: 0 })

  return (
    <>
      {targets && <ParticleName targets={targets} clock={clock} />}
      {me && <Portrait cutout={me} fade={clock} />}
    </>
  )
}

type Clock = React.RefObject<{ t: number; photo: number; smoke: number }>

function ParticleName({ targets, clock }: { targets: Float32Array[]; clock: Clock }) {
  const group = useRef<THREE.Group>(null)
  const mouse = useRef(new THREE.Vector2(9, 9))
  const moved = useRef(false)

  const { geometry, material } = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    const scatter = new Float32Array(COUNT * 3)
    const rand = new Float32Array(COUNT * 2)
    for (let i = 0; i < COUNT; i++) {
      scatter[i * 3] = (Math.random() - 0.5) * 2.4
      scatter[i * 3 + 1] = (Math.random() - 0.5) * 1.4
      scatter[i * 3 + 2] = (Math.random() - 0.5) * 0.6
      rand[i * 2] = Math.random()
      rand[i * 2 + 1] = Math.random()
    }
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3))
    geo.setAttribute('aScatter', new THREE.BufferAttribute(scatter, 3))
    geo.setAttribute('aA', new THREE.BufferAttribute(targets[0], 3))
    geo.setAttribute('aB', new THREE.BufferAttribute(targets[1], 3))
    geo.setAttribute('aRand', new THREE.BufferAttribute(rand, 2))

    const mat = new THREE.ShaderMaterial({
      vertexShader: particleVertex,
      fragmentShader: particleFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uAssemble: { value: 0 },
        uMorph: { value: 0 },
        uTime: { value: 0 },
        uSize: { value: 0.04 },
        uViewH: { value: 800 },
        uMouse: { value: new THREE.Vector2(9, 9) },
        uRadius: { value: 0.09 },
        uStrength: { value: 0.05 },
        uColor: { value: new THREE.Color('#E8D9A8') },
      },
    })
    return { geometry: geo, material: mat }
  }, [targets])

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  const tmp = useMemo(() => ({ v: new THREE.Vector3(), o: new THREE.Vector3(), d: new THREE.Vector3() }), [])

  useFrame((state, delta) => {
    const g = group.current
    if (!g) return
    const c = clock.current
    if (isPreloadDone()) c.t += Math.min(delta, 0.05) // the sequence starts once the loader is gone
    c.photo = smooth(clamp01((c.t - T_PHOTO) / D_PHOTO))
    // smoke: builds up, peaks as the hero appears, then thins to lingering wisps (never fully gone)
    c.smoke = smooth(clamp01((c.t - T_SMOKE) / 2.4)) * (1 - 0.72 * smooth(clamp01((c.t - (T_PHOTO + 1.5)) / 5)))

    const u = material.uniforms
    u.uTime.value = state.clock.elapsedTime
    u.uAssemble.value = clamp01((c.t - T_ASSEMBLE) / D_ASSEMBLE)
    u.uMorph.value = clamp01((c.t - T_MORPH) / D_MORPH)

    // fit the 1-unit-wide text to ~84% of the viewport width at its depth
    const cam = state.camera as THREE.PerspectiveCamera
    g.getWorldPosition(tmp.o)
    const dist = Math.abs(tmp.o.z - cam.position.z)
    const vh = 2 * dist * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2))
    const vw = vh * (state.size.width / state.size.height)
    const s = Math.min(vw * 0.84, vh * 2.4)
    g.scale.setScalar(s)
    u.uSize.value = 0.0032 * s
    u.uViewH.value = state.size.height * state.gl.getPixelRatio()

    // pointer -> text plane (local units), smoothed
    if (state.pointer.x !== 0 || state.pointer.y !== 0) moved.current = true
    if (moved.current) {
      tmp.v.set(state.pointer.x, state.pointer.y, 0.5).unproject(cam)
      tmp.d.copy(tmp.v).sub(cam.position).normalize()
      const k = (tmp.o.z - cam.position.z) / tmp.d.z
      tmp.v.copy(cam.position).addScaledVector(tmp.d, k)
      g.worldToLocal(tmp.v)
      mouse.current.lerp(new THREE.Vector2(tmp.v.x, tmp.v.y), 1 - Math.exp(-delta * 12))
      u.uMouse.value.copy(mouse.current)
    }

    // parallax: the particle text moves a little more than the portrait (same direction)
    g.position.x = THREE.MathUtils.damp(g.position.x, viewAxisX(cam, dist) + state.pointer.x * 0.3, 3, delta)
    g.position.y = THREE.MathUtils.damp(g.position.y, 0.5 + state.pointer.y * 0.1, 3, delta)
  })

  return (
    <group ref={group} position={[0, 0.5, PARTICLE_Z]}>
      <points geometry={geometry} material={material} frustumCulled={false} renderOrder={0} />
    </group>
  )
}
