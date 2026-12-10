const W = 1600
const H = 400
const FONT_FAMILY = 'Inter, system-ui, sans-serif'
const FONT_WEIGHT = 600

/** Make sure the web font is actually available before we rasterise glyphs. */
async function ensureFont() {
  try {
    await Promise.race([
      document.fonts.load(`${FONT_WEIGHT} 200px Inter`),
      new Promise((r) => setTimeout(r, 1500)),
    ])
  } catch {
    /* fall back to system sans */
  }
}

/**
 * Draws each phrase to an offscreen canvas and samples lit pixels.
 * Returns one Float32Array (x, y, z=0 triples) per phrase, all with `count` points.
 * Coordinates are in "local" units: the canvas is 1 unit wide, centred on the origin.
 */
export async function sampleTexts(texts: string[], count: number): Promise<Float32Array[]> {
  await ensureFont()

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!

  // One font size for every phrase, chosen so the widest fits 92% of the canvas.
  ctx.font = `${FONT_WEIGHT} 100px ${FONT_FAMILY}`
  const widest = Math.max(...texts.map((t) => ctx.measureText(t).width))
  const size = Math.min(100 * ((W * 0.92) / widest), H * 0.6)

  return texts.map((text) => {
    ctx.clearRect(0, 0, W, H)
    ctx.fillStyle = '#fff'
    ctx.font = `${FONT_WEIGHT} ${size}px ${FONT_FAMILY}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'alphabetic'
    const m = ctx.measureText(text)
    const y = H / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2
    ctx.fillText(text, W / 2, y)

    const data = ctx.getImageData(0, 0, W, H).data
    const lit: number[] = []
    for (let py = 0; py < H; py += 2) {
      for (let px = 0; px < W; px += 2) {
        if (data[(py * W + px) * 4 + 3] > 128) lit.push(px, py)
      }
    }

    const total = lit.length / 2
    const out = new Float32Array(count * 3)
    // random subset (partial Fisher-Yates); wraps if there are fewer lit pixels than points
    const order = Array.from({ length: total }, (_, i) => i)
    for (let i = 0; i < Math.min(count, total); i++) {
      const j = i + Math.floor(Math.random() * (total - i))
      ;[order[i], order[j]] = [order[j], order[i]]
    }
    for (let i = 0; i < count; i++) {
      const k = order[i % total]
      out[i * 3] = lit[k * 2] / W - 0.5
      out[i * 3 + 1] = -(lit[k * 2 + 1] / W - H / (2 * W))
      out[i * 3 + 2] = 0
    }
    return out
  })
}
