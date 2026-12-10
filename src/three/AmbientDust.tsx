import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { reducedMotion, scaleCount } from '../lib/perf'

const BOX = new THREE.Vector3(26, 12, 40)

const vertex = /* glsl */ `
  attribute vec3 aOffset;
  attribute vec2 aRand;
  uniform float uTime;
  uniform vec3 uCam;
  uniform vec3 uBox;
  uniform float uSize;
  varying float vAlpha;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    // drift, then wrap into a box that follows the camera so dust fills the view everywhere
    vec3 p = aOffset + vec3(sin(uTime * 0.12 + aRand.x * 20.0) * 0.6, uTime * 0.05 * (0.4 + aRand.y), cos(uTime * 0.1 + aRand.y * 20.0) * 0.6);
    vec3 rel = mod(p - uCam + uBox * 0.5, uBox) - uBox * 0.5;
    vec3 world = uCam + rel;
    vec4 mv = viewMatrix * vec4(world, 1.0);
    // billboard: offset the quad corner in view space
    mv.xy += position.xy * uSize * (0.5 + aRand.y);
    gl_Position = projectionMatrix * mv;
    float dist = length(rel);
    // fade with distance, and also when very close to the camera (no big blurry blobs over text)
    vAlpha = (1.0 - smoothstep(10.0, 22.0, dist)) * smoothstep(1.5, 5.0, dist) * (0.25 + 0.5 * aRand.x);
  }
`

const fragment = /* glsl */ `
  varying float vAlpha;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(0.91, 0.85, 0.66, smoothstep(0.5, 0.0, d) * vAlpha);
  }
`

/**
 * Ambient dust as ONE instanced draw call: every mote is an instance of a single quad, animated
 * entirely on the GPU. Count is reduced on mobile and the dust is skipped for reduced motion.
 */
export function AmbientDust({ count = 700 }: { count?: number }) {
  const n = scaleCount(count, 0.3)
  const off = reducedMotion()

  const { geometry, material } = useMemo(() => {
    const base = new THREE.PlaneGeometry(1, 1)
    const geo = new THREE.InstancedBufferGeometry()
    geo.index = base.index
    geo.setAttribute('position', base.getAttribute('position'))
    geo.setAttribute('uv', base.getAttribute('uv'))
    const offset = new Float32Array(n * 3)
    const rand = new Float32Array(n * 2)
    for (let i = 0; i < n; i++) {
      offset.set(
        [(Math.random() - 0.5) * BOX.x, (Math.random() - 0.5) * BOX.y, (Math.random() - 0.5) * BOX.z],
        i * 3,
      )
      rand.set([Math.random(), Math.random()], i * 2)
    }
    geo.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offset, 3))
    geo.setAttribute('aRand', new THREE.InstancedBufferAttribute(rand, 2))
    geo.instanceCount = n
    const mat = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uCam: { value: new THREE.Vector3() },
        uBox: { value: BOX.clone() },
        uSize: { value: 0.06 },
      },
    })
    return { geometry: geo, material: mat }
  }, [n])

  useEffect(
    () => () => {
      geometry.dispose()
      material.dispose()
    },
    [geometry, material],
  )

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime
    material.uniforms.uCam.value.copy(state.camera.position)
  })

  if (off) return null
  return <mesh geometry={geometry} material={material} frustumCulled={false} renderOrder={2} />
}
