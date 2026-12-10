import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { leadership } from '../data/content'
import { reducedMotion } from '../lib/perf'
import { getCardsFade } from '../store/certsFx'

const CARD_W = 2.0
const CARD_H = 3.1
const GOLD = '#E8D9A8'

/** Greedy word-wrap for canvas text. */
function wrap(g: CanvasRenderingContext2D, text: string, maxW: number) {
  const lines: string[] = []
  let line = ''
  text.split(' ').forEach((w) => {
    const test = line ? `${line} ${w}` : w
    if (g.measureText(test).width > maxW && line) {
      lines.push(line)
      line = w
    } else line = test
  })
  if (line) lines.push(line)
  return lines
}

type Leader = (typeof leadership)[number]

/** Dark glass card: organisation, role, period and a short description of what I do there. */
function cardTexture(index: number, l: Leader) {
  const w = 512
  const h = Math.round((w * CARD_H) / CARD_W)
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')!

  const r = 34
  g.beginPath()
  g.roundRect(6, 6, w - 12, h - 12, r)
  const bg = g.createLinearGradient(0, 0, w, h)
  bg.addColorStop(0, '#1b1a20')
  bg.addColorStop(0.55, '#0d0d10')
  bg.addColorStop(1, '#08080a')
  g.fillStyle = bg
  g.fill()
  g.lineWidth = 3
  g.strokeStyle = 'rgba(232,217,168,0.5)'
  g.stroke()
  // top sheen
  const sheen = g.createLinearGradient(0, 0, 0, h * 0.35)
  sheen.addColorStop(0, 'rgba(255,255,255,0.1)')
  sheen.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = sheen
  g.beginPath()
  g.roundRect(6, 6, w - 12, h * 0.35, r)
  g.fill()

  g.textBaseline = 'alphabetic'
  g.fillStyle = GOLD
  g.font = '500 26px "JetBrains Mono", ui-monospace, monospace'
  g.fillText(`[0${index + 1}]`, 48, 84)
  g.fillStyle = 'rgba(237,230,214,0.6)'
  g.fillText('LEADERSHIP', 48, 122)

  // organisation
  g.fillStyle = '#EDE6D6'
  g.font = '500 25px "JetBrains Mono", ui-monospace, monospace'
  const orgLines = wrap(g, l.org.toUpperCase(), w - 96)
  orgLines.forEach((t, i) => g.fillText(t, 48, 258 + i * 36))

  // role
  g.font = 'italic 60px "Instrument Serif", Georgia, serif'
  const roleLines = wrap(g, l.role, w - 96).slice(0, 2)
  const roleY = 258 + (orgLines.length - 1) * 36 + 70
  roleLines.forEach((t, i) => g.fillText(t, 48, roleY + i * 62))

  // period pill
  const pillTop = roleY + (roleLines.length - 1) * 62 + 28
  g.font = '500 22px "JetBrains Mono", ui-monospace, monospace'
  const pw = g.measureText(l.period.toUpperCase()).width + 40
  g.fillStyle = 'rgba(232,217,168,0.14)'
  g.beginPath()
  g.roundRect(48, pillTop, pw, 46, 23)
  g.fill()
  g.strokeStyle = 'rgba(232,217,168,0.65)'
  g.lineWidth = 2
  g.stroke()
  g.fillStyle = GOLD
  g.fillText(l.period.toUpperCase(), 68, pillTop + 31)

  // description
  g.fillStyle = 'rgba(237,230,214,0.82)'
  g.font = '400 23px Inter, system-ui, sans-serif'
  const blurb = wrap(g, l.blurb, w - 96).slice(0, 6)
  blurb.forEach((t, i) => g.fillText(t, 48, pillTop + 46 + 44 + i * 33))

  // status (the dot itself is animated in 3D)
  g.fillStyle = 'rgba(237,230,214,0.6)'
  g.font = '500 20px "JetBrains Mono", ui-monospace, monospace'
  g.fillText(l.role.startsWith('Role to be') ? 'COMING SOON' : 'ACTIVE', 88, h - 52)

  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

/** Round medallion: the pasted icon when there is one, otherwise the glyph. */
function medallionTexture(l: Leader) {
  const s = 256
  const c = document.createElement('canvas')
  c.width = c.height = s
  const g = c.getContext('2d')!
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  const draw = (img?: HTMLImageElement) => {
    g.clearRect(0, 0, s, s)
    g.beginPath()
    g.arc(128, 128, 120, 0, Math.PI * 2)
    if (img) {
      // the logos are pre-cropped circles: they fill the whole medallion
      g.save()
      g.clip()
      g.drawImage(img, 8, 8, 240, 240)
      g.restore()
    } else {
      const grad = g.createRadialGradient(110, 100, 10, 128, 128, 126)
      grad.addColorStop(0, '#2c2a22')
      grad.addColorStop(1, '#0b0b0a')
      g.fillStyle = grad
      g.fill()
      g.fillStyle = '#F4EAC8'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.font = `600 ${l.glyph.length > 2 ? 70 : 92}px "JetBrains Mono", ui-monospace, monospace`
      g.fillText(l.glyph, 128, 134)
    }
    g.beginPath()
    g.arc(128, 128, 120, 0, Math.PI * 2)
    g.lineWidth = 7
    g.strokeStyle = 'rgba(232,217,168,0.95)'
    g.stroke()
    tex.needsUpdate = true
  }
  draw()
  if (l.icon) {
    const img = new Image()
    img.onload = () => draw(img)
    img.src = l.icon
  }
  return tex
}

const shineVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const shineFragment = /* glsl */ `
  uniform float uPhase;
  uniform vec2 uSize;
  varying vec2 vUv;
  float sdBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }
  void main() {
    vec2 p = (vUv - 0.5) * uSize;
    if (sdBox(p, uSize * 0.5 - 0.03, 0.2) > 0.0) discard;
    float x = vUv.x + vUv.y * 0.35;
    float band = exp(-pow((x - uPhase) * 9.0, 2.0));
    gl_FragColor = vec4(vec3(1.0, 0.93, 0.75) * band * 0.6, 0.5);
  }
`

/** Soft cratered moon surface. */
function moonTexture() {
  const s = 512
  const c = document.createElement('canvas')
  c.width = c.height = s
  const g = c.getContext('2d')!
  g.fillStyle = '#efe6cf'
  g.fillRect(0, 0, s, s)
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < 90; i++) {
    const x = rnd() * s
    const y = rnd() * s
    const r = 8 + rnd() * 60
    const grad = g.createRadialGradient(x, y, 0, x, y, r)
    const dark = 0.05 + rnd() * 0.12
    grad.addColorStop(0, `rgba(120,108,80,${dark})`)
    grad.addColorStop(1, 'rgba(120,108,80,0)')
    g.fillStyle = grad
    g.fillRect(x - r, y - r, r * 2, r * 2)
  }
  return new THREE.CanvasTexture(c)
}

function haloTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(128, 128, 20, 128, 128, 128)
  grad.addColorStop(0, 'rgba(255,244,214,0.9)')
  grad.addColorStop(0.35, 'rgba(232,217,168,0.28)')
  grad.addColorStop(1, 'rgba(232,217,168,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 256, 256)
  return new THREE.CanvasTexture(c)
}

const N = leadership.length
const LINK_POINTS = 40
const PULSES = 2 // travelling lights per link
const TRAIL = 3 // sprites per light (head + fading tail)

const MED_X = CARD_W / 2 - 0.52
const MED_Y = CARD_H / 2 - 0.55

/**
 * Five floating glass cards in a loose arc in front of a soft glowing moon.
 * Each card tilts toward the pointer, bobs, catches a sweeping light and carries a live medallion
 * (spinning ring + orbiting satellites). Streams of light flow along arcs from card to card.
 */
export function CertsScene() {
  const group = useRef<THREE.Group>(null)
  const cards = useRef<(THREE.Group | null)[]>([])
  const rings = useRef<(THREE.Group | null)[]>([])
  const sats = useRef<(THREE.Group | null)[]>([])
  const meds = useRef<(THREE.Mesh | null)[]>([])
  const dots = useRef<(THREE.Mesh | null)[]>([])
  const haloRef = useRef<THREE.Mesh>(null)
  const [fontsReady, setFontsReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    Promise.race([
      Promise.all([
        document.fonts.load('italic 40px "Instrument Serif"'),
        document.fonts.load('500 20px "JetBrains Mono"'),
        document.fonts.load('400 20px Inter'),
      ]),
      new Promise((r) => setTimeout(r, 1500)),
    ])
      .catch(() => undefined)
      .then(() => !cancelled && setFontsReady(true))
    return () => {
      cancelled = true
    }
  }, [])

  const textures = useMemo(() => {
    void fontsReady // redraw the card text once the web fonts have loaded
    return leadership.map((l, i) => cardTexture(i, l))
  }, [fontsReady])
  const medallions = useMemo(() => {
    void fontsReady
    return leadership.map((l) => medallionTexture(l))
  }, [fontsReady])
  const moon = useMemo(() => moonTexture(), [])
  const halo = useMemo(() => haloTexture(), [])

  const shineMats = useMemo(
    () =>
      leadership.map(
        () =>
          new THREE.ShaderMaterial({
            vertexShader: shineVertex,
            fragmentShader: shineFragment,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            uniforms: { uPhase: { value: -1 }, uSize: { value: new THREE.Vector2(CARD_W, CARD_H) } },
          }),
      ),
    [],
  )

  // light streams between neighbouring cards
  const flows = useMemo(() => {
    const lineMat = new THREE.LineBasicMaterial({
      color: GOLD,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    })
    const links = Array.from({ length: N - 1 }, () => {
      const geo = new THREE.BufferGeometry()
      const attr = new THREE.BufferAttribute(new Float32Array(LINK_POINTS * 3), 3)
      attr.setUsage(THREE.DynamicDrawUsage)
      geo.setAttribute('position', attr)
      return new THREE.Line(geo, lineMat)
    })
    const spriteMat = (o: number) =>
      new THREE.SpriteMaterial({
        map: halo,
        color: GOLD,
        transparent: true,
        opacity: o,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      })
    const lights = links.map(() =>
      Array.from({ length: PULSES }, () =>
        Array.from({ length: TRAIL }, (_, k) => {
          const sp = new THREE.Sprite(spriteMat(0.95 - k * 0.3))
          sp.frustumCulled = false
          return sp
        }),
      ),
    )
    return { links, lights, lineMat, curve: new THREE.QuadraticBezierCurve3() }
  }, [halo])

  useEffect(
    () => () => {
      textures.forEach((t) => t.dispose())
      medallions.forEach((t) => t.dispose())
      moon.dispose()
      halo.dispose()
      shineMats.forEach((m) => m.dispose())
      flows.links.forEach((l) => l.geometry.dispose())
      flows.lineMat.dispose()
      flows.lights.flat(2).forEach((s) => s.material.dispose())
    },
    [textures, medallions, moon, halo, shineMats, flows],
  )

  const layout = useMemo(
    () =>
      leadership.map((_, i) => {
        const th = (i - (N - 1) / 2) * 0.35 // angle along the arc
        return {
          x: Math.sin(th) * 5.7,
          y: Math.cos(i * 1.7) * 0.3 - 0.45, // loose, uneven heights (kept below the heading)
          z: -9.5 + (1 - Math.cos(th)) * 7.5, // ends swing toward the viewer
          yaw: -th * 0.9,
          phase: i * 1.3,
        }
      }),
    [],
  )

  const tmpA = useMemo(() => new THREE.Vector3(), [])
  const tmpB = useMemo(() => new THREE.Vector3(), [])
  const tmpC = useMemo(() => new THREE.Vector3(), [])

  useFrame((state, dt) => {
    const still = reducedMotion()
    const t = state.clock.elapsedTime
    const k = 1 - Math.exp(-dt * 5)

    const fade = getCardsFade()
    const e = fade * fade * (3 - 2 * fade) // eased 0..1: how far the cards have been drawn into the moon
    layout.forEach((l, i) => {
      const c = cards.current[i]
      if (!c) return
      c.visible = fade < 0.995
      // pulled toward the moon (it sits at x 1.4, y 0.9, z -19 in this group)
      c.position.x = l.x + (1.4 - l.x) * e
      c.position.z = l.z + (-18.6 - l.z) * e
      const bob = still ? 0 : Math.sin(t * 0.8 + l.phase) * 0.14
      c.position.y += (l.y + (0.9 - l.y) * e + bob - c.position.y) * k
      // tilt toward the mouse (cards nearer the pointer lean in more)
      const near = 1 - Math.min(1, Math.abs(state.pointer.x - l.x / 7) * 0.8)
      const ty = l.yaw + state.pointer.x * 0.4
      const tx = -state.pointer.y * 0.28 * (0.6 + near * 0.4)
      c.rotation.y += (ty - c.rotation.y) * k
      c.rotation.x += (tx - c.rotation.x) * k
      const sc = (1 + near * 0.05) * (1 - e * 0.95)
      c.scale.x += (sc - c.scale.x) * k
      c.scale.y = c.scale.x
      c.scale.z = c.scale.x

      // medallion: spinning ring, orbiting satellites, gentle pulse
      const dir = i % 2 ? -1 : 1
      const ring = rings.current[i]
      if (ring && !still) {
        ring.rotation.z = t * 0.6 * dir
        ring.rotation.x = Math.sin(t * 0.7 + l.phase) * 0.5
        ring.rotation.y = Math.cos(t * 0.5 + l.phase) * 0.5
      }
      const sat = sats.current[i]
      if (sat && !still) sat.rotation.z = -t * 1.1 * dir
      const med = meds.current[i]
      if (med) med.scale.setScalar(1 + (still ? 0 : Math.sin(t * 2 + l.phase) * 0.04))
      const dot = dots.current[i]
      if (dot) {
        const pulse = still ? 1 : 0.6 + 0.4 * Math.sin(t * 3 + l.phase)
        dot.scale.setScalar(0.7 + pulse * 0.5)
        ;(dot.material as THREE.MeshBasicMaterial).opacity = 0.5 + pulse * 0.5
      }

      // light sweep across the card every few seconds
      const cycle = (t / 7 + i * 0.23) % 1
      shineMats[i].uniforms.uPhase.value = -0.6 + 2.3 * Math.min(1, cycle / 0.35)
    })

    // streams of light flowing from card to card
    flows.links.forEach((line, li) => {
      const a = layout[li]
      const b = layout[li + 1]
      const ca = cards.current[li]
      const cb = cards.current[li + 1]
      tmpA.set(a.x + 1.0, (ca?.position.y ?? a.y) + 0.55, a.z + 0.1)
      tmpC.set(b.x - 1.0, (cb?.position.y ?? b.y) + 0.55, b.z + 0.1)
      tmpB.set((tmpA.x + tmpC.x) / 2, Math.max(tmpA.y, tmpC.y) + 1.1, (tmpA.z + tmpC.z) / 2 + 0.8)
      flows.curve.v0.copy(tmpA)
      flows.curve.v1.copy(tmpB)
      flows.curve.v2.copy(tmpC)
      const attr = line.geometry.getAttribute('position') as THREE.BufferAttribute
      for (let p = 0; p < LINK_POINTS; p++) {
        flows.curve.getPoint(p / (LINK_POINTS - 1), tmpB)
        attr.setXYZ(p, tmpB.x, tmpB.y, tmpB.z)
      }
      attr.needsUpdate = true
      flows.lights[li].forEach((trail, pi) => {
        trail.forEach((sp, ti) => {
          const u = ((still ? 0.3 : t * 0.22) + pi / PULSES + li * 0.17 - ti * 0.035) % 1
          flows.curve.getPoint(u < 0 ? u + 1 : u, tmpB)
          sp.position.copy(tmpB)
          const edge = Math.sin(Math.PI * (u < 0 ? u + 1 : u)) // fade at both ends
          sp.scale.setScalar((0.5 - ti * 0.12) * (0.5 + edge * 0.7))
        })
      })
    })

    if (haloRef.current) haloRef.current.scale.setScalar(1 + (still ? 0 : Math.sin(t * 0.5) * 0.04))
    if (group.current) {
      group.current.position.x = 0
      // narrow screens: draw the arc smaller so all five cards stay in view
      const aspect = state.size.width / state.size.height
      group.current.scale.setScalar(THREE.MathUtils.clamp(aspect / 1.6, 0.42, 1))
    }
  })

  return (
    <group ref={group}>
      {/* the moon: soft glow behind everything */}
      <group position={[1.4, 0.9, -19]}>
        <mesh ref={haloRef} renderOrder={0}>
          <planeGeometry args={[19, 19]} />
          <meshBasicMaterial map={halo} color={GOLD} fog={false} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
        <mesh>
          <sphereGeometry args={[3.1, 64, 64]} />
          <meshStandardMaterial
            map={moon}
            emissive="#fff1cf"
            emissiveMap={moon}
            emissiveIntensity={0.95}
            roughness={1}
            metalness={0}
            fog={false}
          />
        </mesh>
      </group>

      {/* streams of light between the cards */}
      {flows.links.map((line, i) => (
        <primitive key={`l${i}`} object={line} />
      ))}
      {flows.lights.flat(2).map((sp, i) => (
        <primitive key={`s${i}`} object={sp} />
      ))}

      {layout.map((l, i) => (
        <group
          key={leadership[i].org}
          ref={(g) => void (cards.current[i] = g)}
          position={[l.x, l.y, l.z]}
          rotation={[0, l.yaw, 0]}
        >
          <mesh renderOrder={1}>
            <planeGeometry args={[CARD_W, CARD_H]} />
            <meshStandardMaterial
              map={textures[i]}
              emissive="#ffffff"
              emissiveMap={textures[i]}
              emissiveIntensity={0.7}
              transparent
              roughness={0.5}
              metalness={0.2}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* travelling highlight */}
          <mesh position={[0, 0, 0.012]} material={shineMats[i]} renderOrder={2}>
            <planeGeometry args={[CARD_W, CARD_H]} />
          </mesh>

          {/* live medallion */}
          <group position={[MED_X, MED_Y, 0.05]}>
            <mesh ref={(m) => void (meds.current[i] = m)} renderOrder={3}>
              <planeGeometry args={[0.74, 0.74]} />
              <meshBasicMaterial map={medallions[i]} transparent depthWrite={false} toneMapped={false} />
            </mesh>
            <group ref={(g) => void (rings.current[i] = g)}>
              <mesh renderOrder={3}>
                <torusGeometry args={[0.44, 0.007, 8, 80]} />
                <meshBasicMaterial color={GOLD} transparent depthWrite={false} opacity={0.85} toneMapped={false} />
              </mesh>
            </group>
            <group ref={(g) => void (sats.current[i] = g)}>
              {[0, 2.1, 4.2].map((a) => (
                <mesh key={a} renderOrder={3} position={[Math.cos(a) * 0.51, Math.sin(a) * 0.51, 0.02]}>
                  <sphereGeometry args={[0.03, 12, 12]} />
                  <meshBasicMaterial color="#fff1c9" depthWrite={false} toneMapped={false} />
                </mesh>
              ))}
            </group>
          </group>

          {/* pulsing status dot (label is in the card texture) */}
          <mesh
            ref={(m) => void (dots.current[i] = m)}
            renderOrder={3}
            position={[-CARD_W / 2 + 0.32, -CARD_H / 2 + 0.25, 0.03]}
          >
            <circleGeometry args={[0.035, 20]} />
            <meshBasicMaterial color={GOLD} transparent depthWrite={false} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
