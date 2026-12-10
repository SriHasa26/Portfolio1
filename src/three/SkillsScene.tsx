import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { skills } from '../data/content'
import { getSkillHover } from '../store/skills'
import { skillIcon } from '../data/skillIcons'

const GOLD = '#E8D9A8'
// how far the icons roam from the core (1 = original tight cluster)
const SPREAD = 1.4

// one direction per skill group, spread around the core
const GROUP_DIRS: [number, number, number][] = [
  [0, 1, 0.2],
  [0.95, 0.31, 0.1],
  [0.59, -0.81, 0.15],
  [-0.59, -0.81, 0.15],
  [-0.95, 0.31, 0.1],
]

/** Small seeded RNG so the constellation is the same on every load. */
function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface Node {
  base: THREE.Vector3
  group: number
  /** index of the item inside its group */
  k: number
  name: string
}

/** Round badge texture for one skill: brand mark when we have one, short text otherwise. */
function makeIconTexture(name: string) {
  const size = 128
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(64, 56, 8, 64, 64, 62)
  g.addColorStop(0, 'rgba(46,41,30,0.96)')
  g.addColorStop(1, 'rgba(10,10,9,0.96)')
  ctx.beginPath()
  ctx.arc(64, 64, 60, 0, Math.PI * 2)
  ctx.fillStyle = g
  ctx.fill()
  ctx.lineWidth = 3.5
  ctx.strokeStyle = 'rgba(232,217,168,0.95)'
  ctx.stroke()

  const icon = skillIcon(name)
  ctx.fillStyle = '#F4EAC8'
  if (icon.path) {
    ctx.save()
    ctx.translate(30, 30)
    ctx.scale(68 / 24, 68 / 24)
    ctx.fill(new Path2D(icon.path))
    ctx.restore()
  } else {
    const n = icon.text.length
    const px = n <= 2 ? 54 : n === 3 ? 42 : 31
    ctx.font = `600 ${px}px 'JetBrains Mono', ui-monospace, monospace`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(icon.text, 64, 67)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

function buildConstellation() {
  const rnd = mulberry32(11)
  const nodes: Node[] = []
  const dirs = skills.map((_, gi) => new THREE.Vector3(...GROUP_DIRS[gi]).normalize())
  skills.forEach((s, gi) => {
    const dir = dirs[gi]
    const up = Math.abs(dir.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)
    const t1 = new THREE.Vector3().crossVectors(dir, up).normalize()
    const t2 = new THREE.Vector3().crossVectors(dir, t1).normalize()
    s.items.forEach((name, k) => {
      const a = (k / s.items.length) * Math.PI * 2 + rnd() * 0.7
      const r = 0.45 + rnd() * 0.75
      const p = dir
        .clone()
        .multiplyScalar(2.1 + rnd() * 0.8)
        .addScaledVector(t1, Math.cos(a) * r)
        .addScaledVector(t2, Math.sin(a) * r)
      nodes.push({ base: p, group: gi, k, name })
    })
  })

  // thin lines inside each group: every node to its two nearest neighbours (as node indices)
  const groupPairs: [number, number][][] = skills.map((_, gi) => {
    const mine = nodes.map((n, i) => ({ n, i })).filter((x) => x.n.group === gi)
    const seen = new Set<string>()
    const pairs: [number, number][] = []
    mine.forEach((a) => {
      mine
        .filter((b) => b.i !== a.i)
        .map((b) => ({ b, d: a.n.base.distanceTo(b.n.base) }))
        .sort((x, y) => x.d - y.d)
        .slice(0, 2)
        .forEach(({ b }) => {
          const key = a.i < b.i ? `${a.i}-${b.i}` : `${b.i}-${a.i}`
          if (!seen.has(key)) {
            seen.add(key)
            pairs.push([a.i, b.i])
          }
        })
    })
    return pairs
  })

  // links between neighbouring groups + faint spokes to the core
  const bridgePairs: [number, number][] = []
  const spokeNodes: number[] = []
  skills.forEach((_, gi) => {
    const mine = nodes.map((n, i) => ({ n, i })).filter((x) => x.n.group === gi)
    const other = nodes.map((n, i) => ({ n, i })).filter((x) => x.n.group === (gi + 1) % skills.length)
    let best: [number, number] = [mine[0].i, other[0].i]
    let bestD = Infinity
    mine.forEach((a) =>
      other.forEach((b) => {
        const d = a.n.base.distanceTo(b.n.base)
        if (d < bestD) {
          bestD = d
          best = [a.i, b.i]
        }
      }),
    )
    bridgePairs.push(best)
    spokeNodes.push(mine.reduce((p, c) => (c.n.base.length() < p.n.base.length() ? c : p)).i)
  })

  const dyn = (segments: number) => {
    const g = new THREE.BufferGeometry()
    const attr = new THREE.BufferAttribute(new Float32Array(segments * 6), 3)
    attr.setUsage(THREE.DynamicDrawUsage)
    g.setAttribute('position', attr)
    return g
  }

  return {
    nodes,
    dirs,
    groupPairs,
    bridgePairs,
    spokeNodes,
    groupLines: groupPairs.map((p) => dyn(p.length)),
    bridges: dyn(bridgePairs.length),
    spokes: dyn(spokeNodes.length),
  }
}

const tmpQ = new THREE.Quaternion()
const tmpA = new THREE.Vector3()
const tmpB = new THREE.Vector3()

/** Constellation of skill icons around a rotating wireframe icosahedron. */
export function SkillsScene() {
  const root = useRef<THREE.Group>(null)
  const spin = useRef<THREE.Group>(null)
  const core = useRef<THREE.Mesh>(null)
  const last = useRef(0)
  const gMix = useRef<number[]>(skills.map(() => 0))
  const gFade = useRef<number[]>(skills.map(() => 1))

  const built = useMemo(() => buildConstellation(), [])
  const positions = useMemo(() => built.nodes.map(() => new THREE.Vector3()), [built])

  const { sprites, groupMats, linkMat } = useMemo(() => {
    const lineMat = (opacity: number) =>
      new THREE.LineBasicMaterial({
        color: GOLD,
        transparent: true,
        opacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    const sprites = built.nodes.map((n) => {
      const mat = new THREE.SpriteMaterial({
        map: makeIconTexture(n.name),
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      })
      const sp = new THREE.Sprite(mat)
      sp.frustumCulled = false
      return sp
    })
    return {
      sprites,
      groupMats: skills.map(() => lineMat(0.2)),
      linkMat: lineMat(0.1),
    }
  }, [built])

  useEffect(
    () => () => {
      built.groupLines.forEach((g) => g.dispose())
      built.bridges.dispose()
      built.spokes.dispose()
      sprites.forEach((s) => {
        s.material.map?.dispose()
        s.material.dispose()
      })
      groupMats.forEach((m) => m.dispose())
      linkMat.dispose()
    },
    [built, sprites, groupMats, linkMat],
  )

  useFrame((state, dt) => {
    const hover = getSkillHover()
    if (hover >= 0) last.current = hover
    const t = state.clock.elapsedTime
    const ease = 1 - Math.exp(-dt * 4.5)

    skills.forEach((_, g) => {
      gMix.current[g] += ((hover === g ? 1 : 0) - gMix.current[g]) * ease
      gFade.current[g] += ((hover < 0 || hover === g ? 1 : 0.22) - gFade.current[g]) * ease
    })

    // where every icon is this frame
    built.nodes.forEach((n, i) => {
      const g = n.group
      const m = gMix.current[g]
      // idle: the whole group slowly revolves around its own axis
      tmpQ.setFromAxisAngle(built.dirs[g], t * (0.32 + g * 0.05) * (g % 2 ? -1 : 1))
      const p = positions[i].copy(n.base).multiplyScalar(SPREAD).applyQuaternion(tmpQ)
      if (m > 0.001) {
        // selected: icons leave their cluster and circle one another around the core
        const count = skills[g].items.length
        const a = t * (0.9 + (n.k % 3) * 0.18) + (n.k / count) * Math.PI * 2
        const R = (1.55 + (n.k % 3) * 0.32) * SPREAD
        const tilt = n.k * 0.95 + t * 0.25
        tmpA.set(Math.cos(a) * R, Math.sin(a) * R * Math.cos(tilt), Math.sin(a) * R * Math.sin(tilt) + 0.6)
        p.lerp(tmpA, m)
      }
      const sp = sprites[i]
      sp.position.copy(p)
      const size = 0.6 * (1 + 0.5 * m)
      sp.scale.set(size, size, 1)
      sp.material.opacity = gFade.current[g]
    })

    const writeLines = (geo: THREE.BufferGeometry, pairs: [number, number][]) => {
      const attr = geo.getAttribute('position') as THREE.BufferAttribute
      pairs.forEach(([a, b], k) => {
        attr.setXYZ(k * 2, positions[a].x, positions[a].y, positions[a].z)
        attr.setXYZ(k * 2 + 1, positions[b].x, positions[b].y, positions[b].z)
      })
      attr.needsUpdate = true
    }
    built.groupLines.forEach((geo, g) => writeLines(geo, built.groupPairs[g]))
    writeLines(built.bridges, built.bridgePairs)
    const spokeAttr = built.spokes.getAttribute('position') as THREE.BufferAttribute
    built.spokeNodes.forEach((idx, k) => {
      const p = positions[idx]
      tmpB.copy(p).normalize().multiplyScalar(1.05)
      spokeAttr.setXYZ(k * 2, p.x, p.y, p.z)
      spokeAttr.setXYZ(k * 2 + 1, tmpB.x, tmpB.y, tmpB.z)
    })
    spokeAttr.needsUpdate = true

    groupMats.forEach((m, i) => {
      const target = hover < 0 ? 0.2 : i === hover ? 0.95 : 0.04
      m.opacity += (target - m.opacity) * (1 - Math.exp(-dt * 8))
    })
    linkMat.opacity += ((hover < 0 ? 0.12 : 0.04) - linkMat.opacity) * (1 - Math.exp(-dt * 8))

    if (spin.current) {
      spin.current.rotation.y += dt * 0.12
      spin.current.rotation.x = Math.sin(t * 0.2) * 0.12
    }
    if (core.current) {
      core.current.rotation.y -= dt * 0.35
      core.current.rotation.x += dt * 0.2
    }
    if (root.current) {
      const aspect = state.size.width / state.size.height
      const s = THREE.MathUtils.clamp(aspect / 1.75, 0.5, 1) * 0.66
      root.current.scale.setScalar(s)
      root.current.position.x = 2.1
    }
  })

  return (
    <group ref={root} position={[2.1, 0, -7]}>
      <group ref={spin}>
        <mesh ref={core}>
          <icosahedronGeometry args={[1.05, 1]} />
          <meshBasicMaterial color={GOLD} wireframe transparent opacity={0.42} toneMapped={false} />
        </mesh>
        <mesh scale={0.55}>
          <icosahedronGeometry args={[1.05, 0]} />
          <meshBasicMaterial color="#EDE6D6" wireframe transparent opacity={0.18} toneMapped={false} />
        </mesh>

        {built.groupLines.map((g, i) => (
          <lineSegments key={i} geometry={g} material={groupMats[i]} frustumCulled={false} />
        ))}
        <lineSegments geometry={built.bridges} material={linkMat} frustumCulled={false} />
        <lineSegments geometry={built.spokes} material={linkMat} frustumCulled={false} />
        {sprites.map((sp, i) => (
          <primitive key={i} object={sp} />
        ))}
      </group>
    </group>
  )
}
