import { Suspense, useMemo, useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, Sparkles } from '@react-three/drei'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import { CameraRig } from './CameraRig'
import { IntroScene } from './IntroScene'
import { DoorsScene } from './DoorsScene'
import { SkillsScene } from './SkillsScene'
import { NumbersScene } from './NumbersScene'
import { JourneyScene } from './JourneyScene'
import { CertsScene } from './CertsScene'
import { ContactScene } from './ContactScene'
import { AmbientDust } from './AmbientDust'
import { ZoomBlurEffect } from './ZoomBlurEffect'
import { GrainEffect } from './GrainEffect'
import { motion } from './motion'
import { FogFloor } from './FogFloor'
import { waypoints } from './path'
import { scrollState } from '../store/scroll'
import { markSceneReady } from '../store/preload'
import { isMobile, maxDpr, reducedMotion, scaleCount } from '../lib/perf'

const ACCENT = '#E8D9A8'

/** Places a chapter's scenery relative to that chapter's camera waypoint. */
function Stage({
  index,
  leave = 0.55,
  lead = 1,
  children,
}: {
  index: number
  leave?: number
  /** how many chapters ahead the scenery starts to grow in */
  lead?: number
  children: ReactNode
}) {
  const ref = useRef<THREE.Group>(null)
  // a chapter's scenery grows in as the camera approaches and is hidden when far away,
  // so other chapters never clutter the current one
  useFrame(() => {
    const g = ref.current
    if (!g) return
    // d < 0: camera still approaching; d > 0: camera has moved past this chapter
    const d = scrollState.progress * (waypoints.length - 1) - index
    const x = Math.min(1, Math.max(0, d < 0 ? (lead + d) / (lead * 0.45) : (leave - d) / 0.25))
    const s = x * x * (3 - 2 * x)
    g.visible = s > 0.01
    g.scale.setScalar(Math.max(s, 0.001))
  })
  return (
    <group ref={ref} position={waypoints[index]}>
      {children}
    </group>
  )
}

/** A light that travels with the camera so every chapter is lit. */
const LIGHT_OFFSET = new THREE.Vector3(3, 3, -2)

function FollowLight() {
  const ref = useRef<THREE.PointLight>(null)
  useFrame((state) => {
    ref.current?.position.copy(state.camera.position).add(LIGHT_OFFSET)
  })
  return <pointLight ref={ref} intensity={60} color="#fff1d0" />
}

function Scenery() {
  return (
    <>
      {/* 0 Intro: face portrait (cropped from the photo) */}
      <Stage index={0}>
        <IntroScene />
        <Sparkles count={scaleCount(60, 0.4)} scale={[12, 6, 10]} position={[0, 0, -6]} size={1.2} color={ACCENT} />
      </Stage>

      {/* 1 About */}
      <Stage index={1}>
        <Sparkles count={scaleCount(40, 0.4)} scale={[12, 6, 10]} position={[0, 0, -6]} size={1.2} color={ACCENT} />
      </Stage>

      {/* 2 Doors */}
      <Stage index={2} leave={0.35}>
        <DoorsScene />
      </Stage>

      {/* 3 Skills: one orbiting body per skill group */}
      <Stage index={3}>
        <SkillsScene />
      </Stage>

      {/* 4 Numbers */}
      <Stage index={4}>
        <NumbersScene />
      </Stage>

      {/* 5 Journey: a tunnel of portals along the camera path (not tied to a single Stage) */}
      <JourneyScene />

      {/* 6 Certifications: floating cards in an arc before a glowing moon */}
      <Stage index={6} lead={0.5}>
        <CertsScene />
      </Stage>

      {/* 7 Contact: a dark glass monolith the camera swoops to */}
      <Stage index={7}>
        <ContactScene />
      </Stage>
    </>
  )
}

/** Film grain. */
function Grain() {
  const effect = useMemo(() => new GrainEffect(0.32), [])
  return <primitive object={effect} dispose={null} />
}

/** Slight radial blur that follows camera speed. */
function MotionBlur() {
  const effect = useMemo(() => new ZoomBlurEffect(), [])
  useFrame(() => {
    if (reducedMotion()) {
      effect.strength = 0
      return
    }
    effect.strength = Math.min(0.045, motion.speed * 0.16) + Math.min(0.06, motion.dolly * 0.09)
  })
  return <primitive object={effect} dispose={null} />
}

/** Tells the preloader the scene has rendered its first frame. */
function ReadySignal() {
  const sent = useRef(false)
  useFrame(() => {
    if (sent.current) return
    sent.current = true
    markSceneReady()
  })
  return null
}

/** The fixed full-screen "world". HTML chapters scroll over the top of it. */
export function World() {
  // phones skip multisampling and the two costliest post effects (blur + grain)
  const lite = useState(() => isMobile())[0]
  // native resolution up to 2x, never lowered: the portrait must stay sharp
  const [dpr] = useState(() => maxDpr())
  return (
    <div className="fixed inset-0 z-0">
      <Canvas
        camera={{ fov: 50, near: 0.1, far: 200, position: [0, 0, 0] }}
        dpr={dpr}
        gl={{ antialias: !lite, powerPreference: 'high-performance' }}
        // the HTML chapters sit on top of the canvas, so listen on the page root instead
        eventSource={document.getElementById('root')!}
        eventPrefix="client"
      >
        <color attach="background" args={['#050506']} />
        <fogExp2 attach="fog" args={['#050506', 0.04]} />
        <ambientLight intensity={0.5} color="#EDE6D6" />
        <Environment resolution={lite ? 64 : 128} environmentIntensity={0.55}>
          <Lightformer form="rect" intensity={3} color="#ffe2b0" position={[0, 5, -4]} scale={[10, 2, 1]} />
          <Lightformer form="rect" intensity={2} color="#a8b8ff" position={[-6, 1, 3]} rotation-y={Math.PI / 2} scale={[2, 6, 1]} />
          <Lightformer form="rect" intensity={2.5} color="#ffd9a0" position={[6, 1, 3]} rotation-y={-Math.PI / 2} scale={[2, 6, 1]} />
        </Environment>
        <ReadySignal />
        <FollowLight />
        <CameraRig />
        <AmbientDust />
        <FogFloor color={ACCENT} />
        <Suspense fallback={null}>
          <Scenery />
        </Suspense>
        <EffectComposer multisampling={0}>
          {!lite && <MotionBlur />}
          <Bloom intensity={0.7} luminanceThreshold={0.35} luminanceSmoothing={0.4} mipmapBlur />
          {!lite && <Grain />}
          <Vignette eskil={false} offset={0.15} darkness={0.85} />
        </EffectComposer>
      </Canvas>
    </div>
  )
}
