import { useEffect, useMemo, useRef } from 'react'
import { createPortal, useFrame } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { reducedMotion, scaleCount } from '../lib/perf'
import { SmokeLayer } from './Smoke'
import type { Cutout } from './meImage'
import { viewAxisX } from './viewAxis'

export const PORTRAIT_Z = -5.5 // in front of the particle name (z = -10)
const FLOOR_Y = -2.45 // the fog floor the portrait stands on

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

/**
 * Colour grade + edge light, in the shader:
 *  - saturation ~58% (skin stays natural), slightly lowered exposure
 *  - faint champagne in the highlights, cool dark tone in the shadows
 *  - a thin soft champagne rim where the alpha falls off
 *  - the bottom third dissolves into the haze (smooth vertical alpha gradient)
 */
const fragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uReveal;
  uniform float uTime;
  uniform vec2 uTexel;
  uniform vec3 uChamp;
  varying vec2 vUv;

  float alphaAt(vec2 o) { return texture2D(uMap, vUv + o).a; }

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 3.7) * 0.3 + noise(p * 4.3 + 9.1) * 0.15; }

  void main() {
    vec4 t = texture2D(uMap, vUv);
    float a = t.a;
    vec3 c = t.rgb / max(a, 0.001); // the texture is premultiplied

    float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c = mix(vec3(lum), c, 0.58);
    c *= 0.9;
    float l2 = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c += uChamp * 0.14 * smoothstep(0.12, 0.6, l2);
    float shadow = 1.0 - smoothstep(0.0, 0.3, l2);
    c = mix(c, c * vec3(0.82, 0.92, 1.1) + vec3(0.0, 0.003, 0.01), shadow);

    vec2 r = uTexel * 2.0;
    float nb = (alphaAt(vec2(r.x, 0.0)) + alphaAt(vec2(-r.x, 0.0)) + alphaAt(vec2(0.0, r.y)) + alphaAt(vec2(0.0, -r.y))
             + alphaAt(r) + alphaAt(-r) + alphaAt(vec2(r.x, -r.y)) + alphaAt(vec2(-r.x, r.y))) / 8.0;
    float rim = clamp(a - nb, 0.0, 1.0);
    c += uChamp * smoothstep(0.0, 0.7, rim) * 0.05; // thin, soft: a hint of light, not an outline

    float fade = smoothstep(0.0, 0.38, vUv.y);

    // materialise out of the smoke: drifting noise decides which parts appear first (the lower
    // body emerges slightly earlier), with a cool smoky edge on the reveal front
    float n = fbm(vUv * vec2(3.0, 4.2) + vec2(uTime * 0.03, -uTime * 0.05));
    n = clamp(n + (vUv.y - 0.5) * 0.25, 0.0, 1.0);
    float vis = smoothstep(n, n + 0.28, uReveal * 1.3);
    float front = vis * (1.0 - vis) * 4.0;
    c = mix(c, vec3(0.34, 0.33, 0.32), front * 0.35);

    gl_FragColor = vec4(c, a * fade * vis);
    #include <colorspace_fragment> // linear -> sRGB: this pass draws straight to the screen
  }
`

/** Soft dark oval used as the contact shadow on the floor. */
function shadowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, 'rgba(0,0,0,0.55)')
  grad.addColorStop(0.55, 'rgba(0,0,0,0.22)')
  grad.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}

/** Drifting haze that sits in front of the lower body: soft blobs, strongest at the bottom. */
function mistTexture() {
  const w = 512
  const h = 256
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')!
  let seed = 3
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < 46; i++) {
    const x = w * (0.12 + rnd() * 0.76)
    const y = h * (0.4 + rnd() * 0.5)
    const r = 50 + rnd() * 90
    const grad = g.createRadialGradient(x, y, 0, x, y, r)
    grad.addColorStop(0, `rgba(232,217,168,${0.1 + rnd() * 0.16})`)
    grad.addColorStop(1, 'rgba(232,217,168,0)')
    g.fillStyle = grad
    g.fillRect(x - r, y - r, r * 2, r * 2)
  }
  // feather every edge so the plane never shows a rectangle: transparent at the top and sides,
  // strongest low down, fading out again at the very bottom
  g.globalCompositeOperation = 'destination-in'
  const v = g.createLinearGradient(0, 0, 0, h)
  v.addColorStop(0, 'rgba(0,0,0,0)')
  v.addColorStop(0.45, 'rgba(0,0,0,0.55)')
  v.addColorStop(0.9, 'rgba(0,0,0,1)')
  v.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = v
  g.fillRect(0, 0, w, h)
  const hz = g.createLinearGradient(0, 0, w, 0)
  hz.addColorStop(0, 'rgba(0,0,0,0)')
  hz.addColorStop(0.3, 'rgba(0,0,0,1)')
  hz.addColorStop(0.7, 'rgba(0,0,0,1)')
  hz.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = hz
  g.fillRect(0, 0, w, h)
  const t = new THREE.CanvasTexture(c)
  return t
}

const CHAMPAGNE = new THREE.Color('#E8D9A8')

/**
 * The owner's cut-out standing on the fog floor, in front of the particle name.
 *
 * It is drawn in its own pass AFTER the post-processing chain (bloom, grain, motion blur,
 * vignette), so none of those can blur or wash out the face. The overlay group mirrors the world
 * transform of an anchor placed in the intro's Stage, so it still follows the camera and scales
 * in and out with the chapter. Mist and a few motes drift in front of the body inside the same pass.
 */
export function Portrait({ cutout, fade }: { cutout: Cutout; fade: React.RefObject<{ photo: number; smoke: number }> }) {
  const overlay = useMemo(() => new THREE.Scene(), [])
  const anchor = useRef<THREE.Object3D>(null)
  const root = useRef<THREE.Group>(null)
  const group = useRef<THREE.Group>(null)
  const body = useRef<THREE.Mesh>(null)
  const shadow = useRef<THREE.Mesh>(null)
  const mist = useRef<THREE.Mesh>(null)
  const smokeI = useRef(0)
  const smokeSize = useRef({ halfW: 1, h: 3 })
  const shadowMat = useRef<THREE.MeshBasicMaterial>(null)
  const mistMat = useRef<THREE.MeshBasicMaterial>(null)

  const shadowTex = useMemo(() => shadowTexture(), [])
  const mistTex = useMemo(() => mistTexture(), [])
  const material = useMemo(() => {
    const img = cutout.texture.image as HTMLImageElement
    return new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uMap: { value: cutout.texture },
        uReveal: { value: 0 },
        uTime: { value: 0 },
        uTexel: { value: new THREE.Vector2(1 / img.naturalWidth, 1 / img.naturalHeight) },
        uChamp: { value: CHAMPAGNE },
      },
    })
  }, [cutout])

  useEffect(
    () => () => {
      material.dispose()
      shadowTex.dispose()
      mistTex.dispose()
    },
    [material, shadowTex, mistTex],
  )

  // layout + animation (runs before the post-processing render)
  useFrame((state, delta) => {
    const a = anchor.current
    const r = root.current
    const g = group.current
    if (!a || !r || !g) return

    // mirror the anchor's world transform and visibility (Stage scale-in/out, camera-relative)
    a.updateWorldMatrix(true, false)
    r.matrix.copy(a.matrixWorld)
    r.matrixWorldNeedsUpdate = true
    let visible = true
    for (let o: THREE.Object3D | null = a; o; o = o.parent) if (!o.visible) visible = false

    const p = fade.current.photo
    material.uniforms.uReveal.value = p
    material.uniforms.uTime.value = state.clock.elapsedTime
    smokeI.current = reducedMotion() ? 0 : fade.current.smoke
    if (shadowMat.current) shadowMat.current.opacity = p
    if (mistMat.current) mistMat.current.opacity = p * 0.5
    r.visible = visible && (p > 0.001 || smokeI.current > 0.01)

    // size: ~70% of the viewport height on desktop; smaller on narrow screens so the head stays
    // clear of the nav and the tagline. Width follows the cut-out's exact aspect ratio.
    const cam = state.camera as THREE.PerspectiveCamera
    const dist = Math.abs(PORTRAIT_Z)
    const viewH = 2 * dist * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2))
    const aspect = state.size.width / state.size.height
    const frac = aspect < 0.8 ? 0.5 : aspect < 1.2 ? 0.6 : 0.7
    const h = viewH * frac
    const w = h * cutout.aspect
    smokeSize.current.halfW = w / 2
    smokeSize.current.h = h
    if (body.current) {
      body.current.scale.set(w, h, 1)
      body.current.position.y = h / 2
    }
    if (shadow.current) shadow.current.scale.set(w * 1.05, h * 0.3, 1)
    if (mist.current) {
      mist.current.scale.set(w * 2.2, h * 0.5, 1)
      mist.current.position.y = h * 0.2
    }
    if (mist.current) mist.current.position.x = Math.sin(state.clock.elapsedTime * 0.15) * w * 0.08 // slow drift

    // gentle parallax: a little less than the particle text, same direction
    g.position.x = THREE.MathUtils.damp(g.position.x, viewAxisX(cam, dist) + state.pointer.x * 0.18, 3, delta)
    g.position.y = THREE.MathUtils.damp(g.position.y, FLOOR_Y + state.pointer.y * 0.05 - (1 - p) * 0.3, 3, delta)
  })

  // draw the overlay on top of the finished (post-processed) frame; EffectComposer renders at priority 1
  useFrame(({ gl, camera }) => {
    if (!root.current?.visible) return
    const prev = gl.autoClear
    gl.autoClear = false
    gl.clearDepth()
    gl.render(overlay, camera)
    gl.autoClear = prev
  }, 2)

  return (
    <>
      <object3D ref={anchor} />
      {createPortal(
        <group ref={root} matrixAutoUpdate={false} visible={false}>
          <group ref={group} position={[0, FLOOR_Y, PORTRAIT_Z]}>
            {/* hero-entrance smoke: one layer rolling in behind the portrait, one veiling its base */}
            <SmokeLayer count={scaleCount(46, 0.5)} z={[-1.0, -0.15]} renderOrder={1.5} intensity={smokeI} size={smokeSize} puffSize={1.7} rise={0.5} />
            {/* very soft contact shadow on the floor */}
            <mesh ref={shadow} position={[0, 0.03, 0.15]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
              <planeGeometry args={[1, 1]} />
              <meshBasicMaterial ref={shadowMat} map={shadowTex} transparent opacity={0} depthWrite={false} depthTest={false} />
            </mesh>
            <mesh ref={body} renderOrder={2} material={material}>
              <planeGeometry args={[1, 1]} />
            </mesh>
            <SmokeLayer count={scaleCount(30, 0.5)} z={[0.25, 0.9]} renderOrder={3.5} intensity={smokeI} size={smokeSize} puffSize={1.3} rise={0.2} />
            {/* mist in front of the lower body */}
            <mesh ref={mist} position={[0, 0, 0.3]} renderOrder={3}>
              <planeGeometry args={[1, 1]} />
              <meshBasicMaterial ref={mistMat} map={mistTex} transparent opacity={0} depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} />
            </mesh>
            {/* a few motes drifting in front of the portrait */}
            <Sparkles
              count={scaleCount(26, 0.4)}
              scale={[5.5, 3.2, 1.2]}
              position={[0, 1.5, 1.2]}
              size={3}
              speed={0.3}
              opacity={0.85}
              color="#E8D9A8"
              renderOrder={4}
            />
          </group>
        </group>,
        overlay,
      )}
    </>
  )
}
