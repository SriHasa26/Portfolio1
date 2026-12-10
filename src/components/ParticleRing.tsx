import { useEffect, useRef } from 'react'
import { scaleCount } from '../lib/perf'

interface Props {
  /** Draws (and replays) while true; resets when false. */
  active: boolean
  className?: string
}

const COUNT = scaleCount(1700, 0.5)
const DRAW_SECONDS = 2.8
const GOLD = '232, 217, 168'

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3)
const clamp01 = (x: number) => Math.min(1, Math.max(0, x))

/** Thin glowing ring of particles that flies in and draws itself clockwise from the top. */
export function ParticleRing({ active, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const activeRef = useRef(active)
  const startRef = useRef<number | null>(null)

  useEffect(() => {
    activeRef.current = active
    startRef.current = null
  }, [active])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!

    // pre-rendered soft glow sprite
    const sprite = document.createElement('canvas')
    sprite.width = sprite.height = 64
    const sg = sprite.getContext('2d')!
    const grad = sg.createRadialGradient(32, 32, 0, 32, 32, 32)
    grad.addColorStop(0, `rgba(${GOLD}, 1)`)
    grad.addColorStop(0.25, `rgba(${GOLD}, 0.45)`)
    grad.addColorStop(1, `rgba(${GOLD}, 0)`)
    sg.fillStyle = grad
    sg.fillRect(0, 0, 64, 64)

    // particles: fixed ring slot + random fly-in offset
    const parts = Array.from({ length: COUNT }, (_, i) => {
      const dir = Math.random() * Math.PI * 2
      return {
        a: (i / COUNT) * Math.PI * 2 - Math.PI / 2,
        jitter: (Math.random() + Math.random() + Math.random() - 1.5) * 1.6,
        size: 0.5 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2,
        fx: Math.cos(dir) * (30 + Math.random() * 70),
        fy: Math.sin(dir) * (30 + Math.random() * 70),
      }
    })

    let size = 0
    let dpr = 1
    const resize = () => {
      const r = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      size = r.width
      canvas.width = Math.round(r.width * dpr)
      canvas.height = Math.round(r.height * dpr)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    let raf = 0
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, size, size)
      if (!activeRef.current) return

      if (startRef.current === null) startRef.current = now
      const elapsed = (now - startRef.current) / 1000
      const p = reduced() ? 1 : clamp01(elapsed / DRAW_SECONDS)
      const t = now / 1000
      const cx = size / 2
      const R = size / 2 - 14

      ctx.globalCompositeOperation = 'lighter'

      // faint track that appears behind the head
      ctx.strokeStyle = `rgba(${GOLD}, 0.06)`
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(cx, cx, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * easeOut(p))
      ctx.stroke()

      const head = easeOut(p)
      for (let i = 0; i < COUNT; i++) {
        const pt = parts[i]
        const slot = i / COUNT
        const k = clamp01((head * 1.12 - slot) * 7) // 0 = not yet drawn, 1 = landed
        if (k <= 0) continue
        const e = easeOut(k)
        const breathe = Math.sin(t * 0.9 + pt.phase) * 0.7
        const r = R + pt.jitter + breathe
        const x = cx + Math.cos(pt.a) * r + pt.fx * (1 - e)
        const y = cx + Math.sin(pt.a) * r + pt.fy * (1 - e)
        const twinkle = 0.65 + 0.35 * Math.sin(t * 2 + pt.phase * 3)
        // brighter near the leading edge while drawing
        const lead = p < 1 ? Math.max(0, 1 - Math.abs(head - slot) * 14) : 0
        const alpha = Math.min(1, (0.35 + lead * 0.9) * twinkle * k)
        const s = (pt.size * 4 + lead * 6) * (0.6 + 0.4 * e)
        ctx.globalAlpha = alpha
        ctx.drawImage(sprite, x - s / 2, y - s / 2, s, s)
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />
}
