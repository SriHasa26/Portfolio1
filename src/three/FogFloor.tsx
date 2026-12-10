import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { reducedMotion } from '../lib/perf'

const vertex = /* glsl */ `
  varying vec2 vUv;
  varying vec2 vWorldXZ;
  void main() {
    vUv = uv;
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorldXZ = w.xz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`

const fragment = /* glsl */ `
  uniform float uTime;
  uniform float uScale;
  uniform float uSpeed;
  uniform float uOpacity;
  uniform vec3 uColor;
  varying vec2 vUv;
  varying vec2 vWorldXZ;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
               mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.02 + 7.3; a *= 0.5; }
    return v;
  }

  void main() {
    // noise sampled in world space so the fog stays put as the camera glides over it
    vec2 p = vWorldXZ * uScale + vec2(uTime * uSpeed, uTime * uSpeed * 0.6);
    float n = fbm(p + fbm(p * 0.7 - uTime * 0.02));
    float cloud = smoothstep(0.35, 0.8, n);
    // fade out toward the plane edges
    float edge = 1.0 - smoothstep(0.35, 0.5, distance(vUv, vec2(0.5)));
    gl_FragColor = vec4(uColor, cloud * edge * uOpacity);
  }
`

const LAYERS = [
  { y: -2.6, scale: 0.09, speed: 0.05, opacity: 0.14 },
  { y: -2.3, scale: 0.14, speed: -0.035, opacity: 0.1 },
  { y: -1.9, scale: 0.2, speed: 0.025, opacity: 0.07 },
] as const

/**
 * Soft volumetric fog floor: stacked, additive noise planes drifting at different speeds.
 * The stack follows the camera so every chapter sits in the same mist.
 */
export function FogFloor({ color = '#E8D9A8' }: { color?: string }) {
  const group = useRef<THREE.Group>(null)
  const materials = useMemo(
    () =>
      LAYERS.map(
        (l) =>
          new THREE.ShaderMaterial({
            vertexShader: vertex,
            fragmentShader: fragment,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
            uniforms: {
              uTime: { value: 0 },
              uScale: { value: l.scale },
              uSpeed: { value: l.speed },
              uOpacity: { value: l.opacity },
              uColor: { value: new THREE.Color(color) },
            },
          }),
      ),
    [color],
  )

  useFrame((state) => {
    const g = group.current
    if (!g) return
    g.position.set(state.camera.position.x, state.camera.position.y, state.camera.position.z - 20)
    for (const m of materials) m.uniforms.uTime.value = reducedMotion() ? 0 : state.clock.elapsedTime
  })

  return (
    <group ref={group} renderOrder={5}>
      {LAYERS.map((l, i) => (
        <mesh key={i} renderOrder={5} position={[0, l.y, 0]} rotation={[-Math.PI / 2, 0, 0]} material={materials[i]}>
          <planeGeometry args={[90, 90]} />
        </mesh>
      ))}
    </group>
  )
}
