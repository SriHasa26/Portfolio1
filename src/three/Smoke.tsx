import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const vertex = /* glsl */ `
  attribute vec4 aSeed;     // x,y,z: random, w: life offset
  uniform float uTime;
  uniform float uSmoke;     // 0..1 overall intensity (builds, peaks at the reveal, thins to wisps)
  uniform vec2 uHalf;       // portrait half-width / height (world units)
  uniform vec2 uZ;          // z range of this layer relative to the portrait
  uniform float uSize;
  uniform float uRise;      // how high this layer climbs, as a fraction of the portrait height
  varying vec2 vUv;
  varying float vAlpha;
  varying float vLight;

  void main() {
    vUv = uv;
    // each puff loops through a life cycle: born low on the floor, rolls out and up, thins and fades
    float cyc = fract(uTime * (0.045 + aSeed.y * 0.03) + aSeed.w);
    float spread = 0.55 + 1.1 * uSmoke;            // the burst spreads wider while the smoke is thick
    float side = (aSeed.x * 2.0 - 1.0);

    vec3 p;
    p.x = side * uHalf.x * (0.55 + cyc * spread) + sin(uTime * 0.25 + aSeed.z * 20.0) * 0.25 * cyc;
    p.y = uHalf.y * (0.02 + cyc * uRise * (0.55 + 0.7 * aSeed.y)) + cyc * cyc * 0.5;
    p.z = mix(uZ.x, uZ.y, aSeed.z);

    vec4 mv = viewMatrix * modelMatrix * vec4(p, 1.0);
    // billboard: grow as it rises and thins, with a per-puff random rotation
    float ang = aSeed.z * 6.2831 + uTime * 0.05 * (aSeed.x - 0.5) * 2.0;
    vec2 q = vec2(cos(ang) * position.x - sin(ang) * position.y, sin(ang) * position.x + cos(ang) * position.y);
    float size = uSize * (0.55 + aSeed.x * 0.7) * (0.6 + cyc * 1.5) * (0.8 + 0.5 * uSmoke);
    mv.xy += q * size;
    gl_Position = projectionMatrix * mv;

    float env = smoothstep(0.0, 0.18, cyc) * (1.0 - smoothstep(0.5, 1.0, cyc));
    vAlpha = env * uSmoke * (0.3 + 0.6 * aSeed.y);
    vLight = cyc; // older (higher) puffs catch more light
  }
`

const fragment = /* glsl */ `
  uniform sampler2D uTex;
  varying vec2 vUv;
  varying float vAlpha;
  varying float vLight;

  void main() {
    float a = texture2D(uTex, vUv).a;
    // cool grey smoke with a warm champagne tint where it catches the light
    vec3 shade = vec3(0.1, 0.11, 0.14);
    vec3 lit = vec3(0.5, 0.47, 0.4);
    vec3 col = mix(shade, lit, 0.25 + 0.6 * vLight);
    gl_FragColor = vec4(col, a * vAlpha);
    #include <colorspace_fragment>
  }
`

/** Billowy cloud sprite: overlapping soft blobs, so each puff has an irregular, rolling shape. */
function cloudTexture() {
  const s = 256
  const c = document.createElement('canvas')
  c.width = c.height = s
  const g = c.getContext('2d')!
  let seed = 11
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < 34; i++) {
    const a = rnd() * Math.PI * 2
    const d = rnd() * 70
    const x = s / 2 + Math.cos(a) * d
    const y = s / 2 + Math.sin(a) * d
    const r = 28 + rnd() * 46
    const grad = g.createRadialGradient(x, y, 0, x, y, r)
    grad.addColorStop(0, 'rgba(255,255,255,0.34)')
    grad.addColorStop(0.6, 'rgba(255,255,255,0.12)')
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grad
    g.fillRect(x - r, y - r, r * 2, r * 2)
  }
  // keep the sprite edge fully transparent
  g.globalCompositeOperation = 'destination-in'
  const edge = g.createRadialGradient(s / 2, s / 2, s * 0.18, s / 2, s / 2, s / 2)
  edge.addColorStop(0, 'rgba(0,0,0,1)')
  edge.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = edge
  g.fillRect(0, 0, s, s)
  return new THREE.CanvasTexture(c)
}

interface Props {
  count: number
  /** z range of the layer (negative = behind the portrait) */
  z: [number, number]
  renderOrder: number
  /** 0..1 intensity, read every frame */
  intensity: React.RefObject<number>
  /** portrait half-width and height in world units, read every frame */
  size: React.RefObject<{ halfW: number; h: number }>
  puffSize?: number
  /** how high the layer climbs (fraction of the portrait height) */
  rise?: number
}

/**
 * One layer of smoke as a single instanced draw call: every puff is an instance of one quad,
 * animated entirely on the GPU. The effect is drawn in the portrait's own pass (no bloom/grain).
 */
export function SmokeLayer({ count, z, renderOrder, intensity, size, puffSize = 1.5, rise = 0.4 }: Props) {
  const texture = useMemo(() => cloudTexture(), [])
  const { geometry, material } = useMemo(() => {
    const base = new THREE.PlaneGeometry(1, 1)
    const geo = new THREE.InstancedBufferGeometry()
    geo.index = base.index
    geo.setAttribute('position', base.getAttribute('position'))
    geo.setAttribute('uv', base.getAttribute('uv'))
    const seed = new Float32Array(count * 4)
    let s = 5 + count
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
    for (let i = 0; i < count; i++) seed.set([rnd(), rnd(), rnd(), rnd()], i * 4)
    geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 4))
    geo.instanceCount = count
    const mat = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uTex: { value: texture },
        uTime: { value: 0 },
        uSmoke: { value: 0 },
        uHalf: { value: new THREE.Vector2(1, 3) },
        uZ: { value: new THREE.Vector2(z[0], z[1]) },
        uSize: { value: puffSize },
        uRise: { value: rise },
      },
    })
    return { geometry: geo, material: mat }
  }, [count, z, puffSize, rise, texture])

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
      texture.dispose()
    },
    [geometry, material, texture],
  )

  useFrame((state) => {
    const u = material.uniforms
    u.uTime.value = state.clock.elapsedTime
    u.uSmoke.value = intensity.current
    u.uHalf.value.set(size.current.halfW, size.current.h)
  })

  return <mesh geometry={geometry} material={material} frustumCulled={false} renderOrder={renderOrder} />
}
