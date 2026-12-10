import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { doors } from '../data/content'
import { anim, enterDoor, isDoorsActive, sampleAnim } from '../store/transition'
import { clearHoverSoon, getDoors, setHovered } from '../store/doors'
import { doorRefs } from './doorRefs'

const W = 1.8 // door width
const RECT = 3.4 // straight part height (the arch adds W/2 on top)
const FRAME = 0.12 // frame thickness around the door
const SPACING = 2.75
const FLOOR_Y = -2.4
const WARM = '#ffb36b'
const BRASS = '#b8913f'
const SWING = 1.75 // radians the door swings open (inward)
const SPILL_HALF = 3.4 // half-width of the floor spill plane
const SPILL_LEN = 7

/** Arch-topped outline: rectangle with a semicircle on top. `grow` inflates it evenly. */
function archShape(halfW: number, rectH: number, grow = 0) {
  const r = halfW + grow
  const s = new THREE.Shape()
  s.moveTo(-r, -grow)
  s.lineTo(r, -grow)
  s.lineTo(r, rectH)
  s.absarc(0, rectH, r, 0, Math.PI, false)
  s.closePath()
  return s
}

/** Frame: an arch with a real opening cut out (so the door can swing open). */
function frameShape(halfW: number, rectH: number) {
  const R = halfW + FRAME
  const s = new THREE.Shape()
  s.moveTo(-R, -0.1)
  s.lineTo(R, -0.1)
  s.lineTo(R, rectH)
  s.absarc(0, rectH, R, 0, Math.PI, false)
  s.closePath()
  const hole = new THREE.Path()
  hole.moveTo(-halfW, 0)
  hole.lineTo(halfW, 0)
  hole.lineTo(halfW, rectH)
  hole.absarc(0, rectH, halfW, 0, Math.PI, false)
  hole.closePath()
  s.holes.push(hole)
  return s
}

/** Normalises UVs of a geometry built from an arch to 0..1 over the door's bounding box. */
function normaliseUV(geo: THREE.BufferGeometry, halfW: number, totalH: number) {
  const pos = geo.attributes.position
  const uv = geo.attributes.uv
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + halfW) / (halfW * 2), pos.getY(i) / totalH)
  }
  uv.needsUpdate = true
}

function shade(hex: string, k: number) {
  const c = new THREE.Color(hex)
  c.multiplyScalar(k)
  return `#${c.getHexString()}`
}

/** Painted vertical-groove planks. Returns a colour map and a matching bump map. */
function plankTextures(color: string) {
  const w = 512
  const h = 1024
  const planks = 5
  const pw = w / planks
  const map = document.createElement('canvas')
  const bump = document.createElement('canvas')
  map.width = bump.width = w
  map.height = bump.height = h
  const g = map.getContext('2d')!
  const b = bump.getContext('2d')!

  b.fillStyle = '#9a9a9a'
  b.fillRect(0, 0, w, h)

  for (let i = 0; i < planks; i++) {
    const x = i * pw
    const grad = g.createLinearGradient(x, 0, x + pw, 0)
    grad.addColorStop(0, shade(color, 0.86))
    grad.addColorStop(0.5, shade(color, 1.08))
    grad.addColorStop(1, shade(color, 0.9))
    g.fillStyle = grad
    g.fillRect(x, 0, pw, h)
    for (let n = 0; n < 40; n++) {
      const gx = x + 8 + Math.random() * (pw - 16)
      g.fillStyle = `rgba(0,0,0,${0.02 + Math.random() * 0.05})`
      g.fillRect(gx, 0, 1 + Math.random() * 1.5, h)
    }
    g.fillStyle = 'rgba(0,0,0,0.6)'
    g.fillRect(x - 4, 0, 8, h)
    g.fillStyle = 'rgba(255,255,255,0.14)'
    g.fillRect(x + 4, 0, 2, h)
    b.fillStyle = '#000'
    b.fillRect(x - 5, 0, 10, h)
  }
  const mk = (c: HTMLCanvasElement, srgb: boolean) => {
    const t = new THREE.CanvasTexture(c)
    if (srgb) t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 4
    return t
  }
  return { map: mk(map, true), bump: mk(bump, false) }
}

/** Gold nameplate with the engraved title, shrunk to fit. */
function nameplateTexture(title: string) {
  const w = 640
  const h = 160
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')!
  const grad = g.createLinearGradient(0, 0, 0, h)
  grad.addColorStop(0, '#f0d98f')
  grad.addColorStop(0.5, '#c9a652')
  grad.addColorStop(1, '#8f7230')
  g.fillStyle = grad
  g.fillRect(0, 0, w, h)
  g.strokeStyle = 'rgba(70,48,10,0.7)'
  g.lineWidth = 6
  g.strokeRect(14, 14, w - 28, h - 28)
  g.strokeStyle = 'rgba(255,245,200,0.55)'
  g.lineWidth = 2
  g.strokeRect(22, 22, w - 44, h - 44)

  g.textAlign = 'center'
  g.textBaseline = 'middle'
  let size = 84
  g.font = `italic ${size}px "Instrument Serif", Georgia, serif`
  const maxW = w - 90
  const m = g.measureText(title).width
  if (m > maxW) size = Math.floor((size * maxW) / m)
  g.font = `italic ${size}px "Instrument Serif", Georgia, serif`
  g.fillStyle = 'rgba(255,245,200,0.5)'
  g.fillText(title, w / 2 + 1.5, h / 2 + 3)
  g.fillStyle = '#2b1e08'
  g.fillText(title, w / 2, h / 2 + 1)

  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

/** Soft warm glow for the light behind the door (bright core, feathered edges). */
function glowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(64, 76, 4, 64, 76, 90)
  grad.addColorStop(0, 'rgba(255,238,200,1)')
  grad.addColorStop(0.45, 'rgba(255,190,110,0.85)')
  grad.addColorStop(1, 'rgba(255,150,60,0.25)')
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}

/** Light spilling across the floor in front of an open door: a soft cone, bright at the threshold. */
function spillTexture() {
  const w = 128
  const h = 256
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')!
  const img = g.createImageData(w, h)
  const startFrac = W / 2 / SPILL_HALF // cone half-width at the threshold, as a fraction of the plane
  const ss = (e0: number, e1: number, x: number) => {
    const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)))
    return t * t * (3 - 2 * t)
  }
  for (let y = 0; y < h; y++) {
    const v = 1 - y / (h - 1) // 0 at the threshold, 1 at the far end
    const reach = startFrac + (1 - startFrac) * v
    const vert = Math.pow(1 - v, 1.7)
    for (let x = 0; x < w; x++) {
      const u = Math.abs((x / (w - 1)) * 2 - 1) / reach
      const a = vert * (1 - ss(0.25, 1, u))
      const i = (y * w + x) * 4
      img.data[i] = 255
      img.data[i + 1] = 190
      img.data[i + 2] = 110
      img.data[i + 3] = a * 255
    }
  }
  g.putImageData(img, 0, 0)
  return new THREE.CanvasTexture(c)
}

const noRaycast = () => null

interface DoorProps {
  index: number
  door: (typeof doors)[number]
  x: number
  yaw: number
  fontReady: boolean
}

function Door({ index, door, x, yaw, fontReady }: DoorProps) {
  const outer = useRef<THREE.Group>(null)
  const root = useRef<THREE.Group>(null)
  const body = useRef<THREE.Group>(null)
  const leaf = useRef<THREE.Group>(null)
  const rimInner = useRef<THREE.MeshBasicMaterial>(null)
  const rimOuter = useRef<THREE.MeshBasicMaterial>(null)
  const glowMat = useRef<THREE.MeshBasicMaterial>(null)
  const spillMat = useRef<THREE.MeshBasicMaterial>(null)
  const panelMat = useRef<THREE.MeshStandardMaterial>(null)
  const brass = useRef<THREE.MeshStandardMaterial>(null)
  const light = useRef<THREE.PointLight>(null)
  const inside = useRef<THREE.PointLight>(null)
  const fadeable = useRef<THREE.Material[]>([])
  const h = useRef(0)

  const geo = useMemo(() => {
    const halfW = W / 2
    const totalH = RECT + halfW
    const frame = new THREE.ExtrudeGeometry(frameShape(halfW, RECT), {
      depth: 0.3,
      bevelEnabled: true,
      bevelSize: 0.02,
      bevelThickness: 0.02,
      bevelSegments: 2,
      curveSegments: 40,
    })
    const panel = new THREE.ExtrudeGeometry(archShape(halfW, RECT, 0), {
      depth: 0.1,
      bevelEnabled: true,
      bevelSize: 0.015,
      bevelThickness: 0.015,
      bevelSegments: 2,
      curveSegments: 40,
    })
    normaliseUV(panel, halfW, totalH)
    const rimA = new THREE.ShapeGeometry(archShape(halfW + FRAME, RECT, 0.07), 40)
    const rimB = new THREE.ShapeGeometry(archShape(halfW + FRAME, RECT, 0.2), 40)
    const glow = new THREE.ShapeGeometry(archShape(halfW, RECT, 0), 40)
    normaliseUV(glow, halfW, totalH)
    // floor plane in front of the door; the texture shapes the light into a widening cone
    const spillShape = new THREE.Shape()
    spillShape.moveTo(-SPILL_HALF, 0)
    spillShape.lineTo(SPILL_HALF, 0)
    spillShape.lineTo(SPILL_HALF, SPILL_LEN)
    spillShape.lineTo(-SPILL_HALF, SPILL_LEN)
    spillShape.closePath()
    const spill = new THREE.ShapeGeometry(spillShape)
    const sp = spill.attributes.position
    const suv = spill.attributes.uv
    for (let i = 0; i < sp.count; i++) {
      suv.setXY(i, (sp.getX(i) + SPILL_HALF) / (SPILL_HALF * 2), sp.getY(i) / SPILL_LEN)
    }
    return { frame, panel, rimA, rimB, glow, spill }
  }, [])

  const tex = useMemo(() => plankTextures(door.color), [door.color])
  const glowTex = useMemo(() => glowTexture(), [])
  const spillTex = useMemo(() => spillTexture(), [])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const plate = useMemo(() => nameplateTexture(door.title), [door.title, fontReady])

  // register for the camera and collect the materials that dim/fade with the other doors
  useEffect(() => {
    doorRefs[index] = outer.current
    const mats = new Set<THREE.Material>()
    body.current?.traverse((o) => {
      const m = (o as THREE.Mesh).material
      if (m) (Array.isArray(m) ? m : [m]).forEach((mm) => mats.add(mm))
    })
    fadeable.current = [...mats]
    return () => {
      doorRefs[index] = null
    }
  }, [index])

  useEffect(
    () => () => {
      Object.values(geo).forEach((g) => g.dispose())
      tex.map.dispose()
      tex.bump.dispose()
      plate.dispose()
      glowTex.dispose()
      spillTex.dispose()
    },
    [geo, tex, plate, glowTex, spillTex],
  )

  useFrame((_, dt) => {
    const a = sampleAnim()
    const running = anim.phase !== 'idle'
    const chosen = running && anim.door === index

    // hover (disabled while a transition runs)
    const target = !running && getDoors().hovered === index ? 1 : 0
    h.current += (target - h.current) * (1 - Math.exp(-dt * 8))
    const k = h.current

    // the other doors dim and fade away
    const op = running && !chosen ? 1 - 0.9 * a.dim : 1
    for (const m of fadeable.current) {
      const t = op < 0.999
      if (m.transparent !== t) {
        m.transparent = t
        m.needsUpdate = true
      }
      m.opacity = op
    }

    const open = chosen ? a.open : 0
    if (leaf.current) leaf.current.rotation.y = open * SWING
    if (glowMat.current) glowMat.current.opacity = open * 0.95
    if (spillMat.current) spillMat.current.opacity = open * 0.55

    if (rimInner.current) rimInner.current.opacity = k * 0.55
    if (rimOuter.current) rimOuter.current.opacity = k * 0.18
    if (panelMat.current) panelMat.current.emissiveIntensity = 0.1 + k * 0.22
    if (brass.current) {
      brass.current.emissiveIntensity = 0.08 + k * 1.1 // the handle catches the light
      brass.current.roughness = 0.4 - k * 0.2
    }
    if (light.current) light.current.intensity = k * 14
    if (inside.current) inside.current.intensity = open * 12
    if (root.current) root.current.position.z = k * 0.14
  })

  const ready = () => isDoorsActive() && anim.phase === 'idle'
  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    if (!ready()) return
    setHovered(index, 'door')
    document.body.style.cursor = 'pointer'
  }
  const out = () => {
    if (getDoors().hovered === index && getDoors().source === 'door') clearHoverSoon()
    document.body.style.cursor = ''
  }
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (ready()) enterDoor(index)
  }

  const halfW = W / 2
  const front = 0.42 // z of the panel's front face

  return (
    <group ref={outer} position={[x, 0, 0]} rotation={[0, yaw, 0]}>
      <group ref={root}>
        {/* warm rim glow, behind the frame */}
        <mesh geometry={geo.rimB} position={[0, 0, -0.06]} renderOrder={1} raycast={noRaycast}>
          <meshBasicMaterial ref={rimOuter} color={WARM} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
        <mesh geometry={geo.rimA} position={[0, 0, -0.05]} renderOrder={1} raycast={noRaycast}>
          <meshBasicMaterial ref={rimInner} color={WARM} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>

        {/* light behind the doorway: appears as the door swings open */}
        <mesh geometry={geo.glow} position={[0, -0.15, -1.9]} scale={[1.1, 1.08, 1]} renderOrder={1} raycast={noRaycast}>
          <meshBasicMaterial ref={glowMat} map={glowTex} color="#fff0d0" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
        {/* ...and spills across the floor toward the viewer */}
        <mesh geometry={geo.spill} position={[0, 0.04, 0.4]} rotation={[Math.PI / 2, 0, 0]} renderOrder={1} raycast={noRaycast}>
          <meshBasicMaterial ref={spillMat} map={spillTex} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
        <pointLight ref={inside} position={[0, 2, -0.8]} color="#ffc27a" intensity={0} distance={14} />

        <group ref={body}>
          {/* frame (hit target) */}
          <mesh geometry={geo.frame} onPointerOver={over} onPointerOut={out} onClick={click}>
            <meshStandardMaterial color="#17130e" roughness={0.75} metalness={0.15} />
          </mesh>

          {/* the door leaf, hinged on its left edge */}
          <group ref={leaf} position={[-halfW, 0, 0.3]}>
            <mesh geometry={geo.panel} position={[halfW, 0, 0]} onPointerOver={over} onPointerOut={out} onClick={click}>
              <meshStandardMaterial
                ref={panelMat}
                map={tex.map}
                bumpMap={tex.bump}
                bumpScale={2}
                color="#ffffff"
                emissive={door.color}
                emissiveIntensity={0.1}
                roughness={0.62}
                metalness={0.1}
              />
            </mesh>

            {/* gold nameplate */}
            <mesh position={[halfW, 2.92, front - 0.3 + 0.012]}>
              <planeGeometry args={[1.3, 0.325]} />
              <meshStandardMaterial map={plate} metalness={0.55} roughness={0.35} />
            </mesh>

            {/* brass hardware: back plate, lever handle, keyhole */}
            <group position={[halfW + 0.58, 1.45, front - 0.3]}>
              <mesh>
                <capsuleGeometry args={[0.075, 0.5, 6, 16]} />
                <meshStandardMaterial ref={brass} color={BRASS} metalness={0.9} roughness={0.4} emissive="#ffcf86" emissiveIntensity={0.08} />
              </mesh>
              <mesh position={[-0.2, 0.17, 0.07]} rotation={[0, 0, Math.PI / 2]}>
                <capsuleGeometry args={[0.04, 0.3, 6, 16]} />
                <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.25} emissive="#ffcf86" emissiveIntensity={0.15} />
              </mesh>
              <mesh position={[0, 0.17, 0.045]}>
                <sphereGeometry args={[0.06, 16, 16]} />
                <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.25} emissive="#ffcf86" emissiveIntensity={0.15} />
              </mesh>
              <mesh position={[0, -0.12, 0.078]}>
                <circleGeometry args={[0.03, 20]} />
                <meshBasicMaterial color="#0a0704" />
              </mesh>
              <mesh position={[0, -0.17, 0.078]}>
                <planeGeometry args={[0.02, 0.07]} />
                <meshBasicMaterial color="#0a0704" />
              </mesh>
            </group>
          </group>
        </group>

        <pointLight ref={light} position={[0, 2, 2]} color={WARM} intensity={0} distance={9} />
      </group>
    </group>
  )
}

/** Row of four arched doors standing in the fog. Positions are relative to the chapter's Stage. */
export function DoorsScene() {
  const group = useRef<THREE.Group>(null)
  const [fontReady, setFontReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    Promise.race([
      document.fonts.load('italic 40px "Instrument Serif"'),
      new Promise((r) => setTimeout(r, 1500)),
    ])
      .catch(() => undefined)
      .then(() => !cancelled && setFontReady(true))
    return () => {
      cancelled = true
    }
  }, [])

  useFrame((state) => {
    const g = group.current
    if (!g) return
    const aspect = state.size.width / state.size.height
    const s = THREE.MathUtils.clamp(aspect / 1.75, 0.5, 1) * 0.8
    g.scale.setScalar(s)
    g.position.x = 2.2
    if (!isDoorsActive() && getDoors().hovered !== -1 && getDoors().source === 'door') {
      setHovered(-1)
      document.body.style.cursor = ''
    }
  })

  return (
    <group ref={group} position={[2.2, FLOOR_Y, -9]}>
      {doors.map((d, i) => (
        <Door
          key={d.id}
          index={i}
          door={d}
          x={(i - (doors.length - 1) / 2) * SPACING}
          yaw={(i - (doors.length - 1) / 2) * -0.07}
          fontReady={fontReady}
        />
      ))}
    </group>
  )
}
