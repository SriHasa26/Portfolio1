import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const W = 3.3
const H = 6.2
const D = 0.5
const GOLD = '#E8D9A8'

/** Soft pool of light on the floor around the monolith's base. */
function poolTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  grad.addColorStop(0, 'rgba(232,217,168,0.55)')
  grad.addColorStop(0.5, 'rgba(232,217,168,0.12)')
  grad.addColorStop(1, 'rgba(232,217,168,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 256, 256)
  return new THREE.CanvasTexture(c)
}

/**
 * A tall slab of dark glass standing in the fog. The camera swoops in to it (see CameraRig), and
 * the contact details sit on its face (HTML). It tilts a touch toward the pointer.
 */
export function ContactScene() {
  const slab = useRef<THREE.Group>(null)
  const pool = useMemo(() => poolTexture(), [])
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(W, H, D)), [])
  const edgeMat = useMemo(
    () => new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.55, toneMapped: false }),
    [],
  )
  useEffect(
    () => () => {
      pool.dispose()
      edges.dispose()
      edgeMat.dispose()
    },
    [pool, edges, edgeMat],
  )

  useFrame((state, dt) => {
    const g = slab.current
    if (!g) return
    const k = 1 - Math.exp(-dt * 3)
    g.rotation.y += (state.pointer.x * 0.12 - g.rotation.y) * k
    g.rotation.x += (-state.pointer.y * 0.05 - g.rotation.x) * k
  })

  return (
    <group position={[0, -2.4, -9]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 1.2]} renderOrder={1}>
        <planeGeometry args={[11, 11]} />
        <meshBasicMaterial map={pool} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>

      <group ref={slab} position={[0, H / 2, 0]}>
        <mesh>
          <boxGeometry args={[W, H, D]} />
          <meshPhysicalMaterial
            color="#060608"
            metalness={0.35}
            roughness={0.06}
            clearcoat={1}
            clearcoatRoughness={0.04}
            envMapIntensity={2.2}
          />
        </mesh>
        <lineSegments geometry={edges} material={edgeMat} />
      </group>
      <pointLight position={[0, 3, 3]} color="#ffe3b0" intensity={10} distance={12} />
    </group>
  )
}
