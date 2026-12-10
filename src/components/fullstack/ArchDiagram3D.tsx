import { useEffect, useId, useRef, useState } from 'react'
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTime,
  useTransform,
} from 'framer-motion'
import type { DEdge, DNode, Diagram, NodeKind } from './diagrams'
import { rgba, type DoorTheme } from './themes'

const W = 600
const H = 420
const BASE_RX = 58 // plane tilt toward the viewer
const BASE_RZ = -32 // plane turn

const TAGS: Record<NodeKind, string> = { input: 'IN', core: 'CORE', store: 'DATA', output: 'OUT' }

/** Curved path between two ground points (alternate bow direction so parallel lines don't overlap). */
function edgePath(a: DNode, b: DNode, bow: number) {
  const mx = (a.x + b.x) / 2
  const my = (a.y + b.y) / 2
  const dx = b.x - a.x
  const dy = b.y - a.y
  const len = Math.hypot(dx, dy) || 1
  const cx = mx + (-dy / len) * bow
  const cy = my + (dx / len) * bow
  return `M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}`
}

function Tile({ node, index, still, theme }: { node: DNode; index: number; still: boolean; theme: DoorTheme }) {
  const k = { ...theme.kinds[node.kind], tag: TAGS[node.kind] }
  const lift = 10 + (index % 3) * 4
  return (
    <motion.div
      className="absolute"
      style={{ left: node.x, top: node.y, width: 0, height: 0, transformStyle: 'preserve-3d' }}
      initial={{ opacity: 0, z: 0, scale: 0.5 }}
      animate={
        still
          ? { opacity: 1, z: lift, scale: 1 }
          : { opacity: 1, scale: 1, z: [lift, lift + 10] }
      }
      transition={{
        opacity: { delay: 0.15 + index * 0.09, duration: 0.5 },
        scale: { delay: 0.15 + index * 0.09, type: 'spring', stiffness: 220, damping: 16 },
        z: still
          ? { duration: 0.6 }
          : { duration: 2.4 + (index % 4) * 0.4, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut', delay: index * 0.17 },
      }}
    >
      {/* the tile stands up and always faces the viewer (counter-rotates the plane) */}
      <div
        className="absolute"
        style={{
          left: 0,
          top: 0,
          transformOrigin: '50% 100%',
          transform: `translate(-50%, -100%) rotateZ(${-BASE_RZ}deg) rotateX(${-BASE_RX}deg)`,
        }}
      >
        <div
          className="w-[8.2rem] rounded-xl border bg-black/60 px-3 py-2.5 backdrop-blur-md"
          style={{
            borderColor: `${k.color}66`,
            boxShadow: `0 0 26px -4px ${k.glow}, inset 0 1px 0 rgba(255,255,255,0.14)`,
          }}
        >
          <div className="mb-1 flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: k.color, boxShadow: `0 0 8px ${k.color}` }} />
            <span className="font-mono text-[8px] tracking-[0.2em]" style={{ color: k.color }}>
              {k.tag}
            </span>
          </div>
          <p className="text-[11.5px] font-medium leading-tight text-cream">{node.label}</p>
          {node.sub && <p className="mt-1 font-mono text-[8.5px] leading-tight text-cream/60">{node.sub}</p>}
        </div>
      </div>
    </motion.div>
  )
}

/**
 * Live 3D architecture diagram: a glowing ground plane with data packets flowing along curved
 * paths, and tiles hovering above it (bobbing, casting soft shadows). The whole scene tilts toward
 * the pointer and slowly sways. Packets and bobbing are switched off for reduced motion.
 */
export default function ArchDiagram3D({ diagram, pointer, theme }: { diagram: Diagram; pointer: { x: number; y: number }; theme: DoorTheme }) {
  const reduce = useReducedMotion() ?? false
  const uid = useId().replace(/:/g, '')
  const wrap = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setScale(Math.min(1.3, e.contentRect.width / 560)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // pointer tilt (springs) + a slow idle sway
  const pxIn = useMotionValue(0)
  const pyIn = useMotionValue(0)
  const px = useSpring(pxIn, { stiffness: 80, damping: 18 })
  const py = useSpring(pyIn, { stiffness: 80, damping: 18 })
  useEffect(() => {
    pxIn.set(pointer.x)
    pyIn.set(pointer.y)
  }, [pointer.x, pointer.y, pxIn, pyIn])
  const time = useTime()
  const rotateX = useTransform(py, (v) => BASE_RX - v * 6)
  const rotateZ = useTransform([px, time], ([v, t]) => BASE_RZ + (v as number) * 9 + (reduce ? 0 : Math.sin((t as number) / 3200) * 3))

  const byId = Object.fromEntries(diagram.nodes.map((n) => [n.id, n])) as Record<string, DNode>

  return (
    <div ref={wrap} className="relative aspect-[600/500] w-full" style={{ perspective: 1200 }}>
      <style>{`
        @keyframes fsDash { to { stroke-dashoffset: -28; } }
        @keyframes fsPulse { 0%,100% { opacity: .5 } 50% { opacity: 1 } }
      `}</style>
      <motion.div
        className="absolute left-1/2 top-1/2"
        style={{
          width: W,
          height: H,
          x: '-50%',
          y: '-50%',
          scale,
          rotateX,
          rotateZ,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* ground plane: grid, glowing paths, flowing packets, node shadows */}
        <svg className="absolute inset-0" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          <defs>
            <pattern id={`grid${uid}`} width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M 30 0 L 0 0 0 30" fill="none" stroke={rgba(theme.accent2, 0.14)} strokeWidth="1" />
            </pattern>
            <radialGradient id={`fade${uid}`} cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor="#fff" stopOpacity="1" />
              <stop offset="100%" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
            <mask id={`mask${uid}`}>
              <rect width={W} height={H} fill={`url(#fade${uid})`} />
            </mask>
            <filter id={`glow${uid}`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <rect width={W} height={H} rx="18" fill={`url(#grid${uid})`} mask={`url(#mask${uid})`} />
          <rect width={W} height={H} rx="18" fill="none" stroke={rgba(theme.accent2, 0.22)} />

          {diagram.edges.map((e: DEdge, i) => {
            const a = byId[e.from]
            const b = byId[e.to]
            const d = edgePath(a, b, i % 2 ? 26 : -26)
            const color = theme.kinds[a.kind].color
            return (
              <g key={`${e.from}-${e.to}`}>
                <path d={d} fill="none" stroke={color} strokeOpacity="0.18" strokeWidth="6" strokeLinecap="round" />
                <path
                  id={`p${uid}${i}`}
                  d={d}
                  fill="none"
                  stroke={color}
                  strokeOpacity="0.8"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeDasharray={e.dashed ? '3 7' : '8 6'}
                  style={reduce ? undefined : { animation: 'fsDash 1.2s linear infinite' }}
                />
                {!reduce &&
                  [0, 1].map((n) => (
                    <circle key={n} r="3.6" fill="#fff" filter={`url(#glow${uid})`}>
                      <animateMotion dur={`${2.6 + (i % 3) * 0.5}s`} begin={`${n * 1.3 + i * 0.25}s`} repeatCount="indefinite">
                        <mpath href={`#p${uid}${i}`} />
                      </animateMotion>
                    </circle>
                  ))}
              </g>
            )
          })}

          {diagram.nodes.map((n) => {
            const c = theme.kinds[n.kind].color
            return (
              <g key={n.id}>
                <ellipse cx={n.x} cy={n.y} rx="46" ry="15" fill="rgba(0,0,0,0.55)" />
                <ellipse cx={n.x} cy={n.y} rx="26" ry="8" fill="none" stroke={c} strokeOpacity="0.7" style={reduce ? undefined : { animation: 'fsPulse 2.4s ease-in-out infinite' }} />
              </g>
            )
          })}
        </svg>

        {/* hovering tiles */}
        {diagram.nodes.map((n, i) => (
          <Tile key={n.id} node={n} index={i} still={reduce} theme={theme} />
        ))}
      </motion.div>
    </div>
  )
}
