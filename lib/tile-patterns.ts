import { tone, type Hue } from './work-grid'

// The patterns on the Design work tiles (14 Dec 2026). The tiles' ground had one pale disc and one small dot, the
// grid's quietest finish, which she picked on 8 Dec. Of it she wrote "maybe remove the circles in batract pattern in
// the background and use something else?" and, shown twenty grounds without circles, "lets do G from the previous set
// of options": pattern G of the seven drawn on 8 Dec, "A different pattern on each card"
// (private/mockups/design-work-grid-8-patterns.jpg). There Search had a drafting grid, the agent diagonal lines, the
// catalog contour lines and 605 waves, and Data Copilot and Dynamic facets, which have no tile now, had ripples and
// soft shapes. These are that mock's drawings (private/mockups/design-work-grid/source/mock.js), with the same seeds,
// drawn in CSS pixels on a canvas the size of the tile. The tile's own ground and grain stay under and over it. Two
// changes are mine: the contour lines and the waves keep the spacing they had on the mock's smaller tiles, and each
// pattern is cleared from under the card, which is half white and showed the lines behind its words.

export type Corner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'

export type TilePattern =
  /** Fine white lines 26px apart, every fourth a little stronger, fading from one corner. No tile has it since her
   *  "get rid of the graph background" (14 Dec 2026). */
  | { kind: 'grid'; seed: number; from: Corner }
  /** Lines at 45 degrees 13px apart, strongest at one corner and fading along their length to the opposite one. */
  | { kind: 'hatch'; from: Corner }
  /** The level lines of a smooth field of a few hills, every fourth a little stronger. */
  | { kind: 'contour'; seed: number }
  /** Level lines 18px apart that swell and darken toward the foot of the tile. */
  | { kind: 'waves'; seed: number }

/** A box on the tile, in CSS pixels from its top left corner. */
export interface Box {
  x: number
  y: number
  w: number
  h: number
}

/** The tiles of 8 Dec were about 560px wide; the contour lines and the waves keep the spacing they had there. */
const MOCK = 560

/** The mock's random numbers (mulberry32), so a seed draws what it drew there. */
function rng(seed: number) {
  let s = seed
  return () => {
    let t = (s += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** In the mock the ground's gradient took the seed's first two numbers; they are skipped so the rest match. */
function stream(seed: number) {
  const r = rng(seed)
  r()
  r()
  return r
}

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const corner = (c: Corner, w: number, h: number): [number, number] => [
  c.endsWith('right') ? w : 0,
  c.startsWith('bottom') ? h : 0,
]

/** Keeps what is drawn only as strongly as the gradient is opaque, so a pattern dies away across the tile. */
function fade(ctx: CanvasRenderingContext2D, w: number, h: number, paint: CanvasGradient) {
  ctx.save()
  ctx.globalCompositeOperation = 'destination-in'
  ctx.fillStyle = paint
  ctx.fillRect(0, 0, w, h)
  ctx.restore()
}

function grid(ctx: CanvasRenderingContext2D, w: number, h: number, p: { seed: number; from: Corner }) {
  const r = stream(p.seed)
  const step = 26
  const ox = -r() * step
  const oy = -r() * step
  const dpr = ctx.getTransform().a || 1
  const snap = (v: number) => Math.round(v * dpr) / dpr
  for (let i = 0, x = ox; x < w; x += step, i++) {
    const strong = i % 4 === 0
    ctx.fillStyle = strong ? 'rgb(255 255 255 / 1)' : 'rgb(255 255 255 / 0.6)'
    ctx.fillRect(snap(x), 0, strong ? 1 : 0.75, h)
  }
  for (let i = 0, y = oy; y < h; y += step, i++) {
    const strong = i % 4 === 0
    ctx.fillStyle = strong ? 'rgb(255 255 255 / 1)' : 'rgb(255 255 255 / 0.6)'
    ctx.fillRect(0, snap(y), w, strong ? 1 : 0.75)
  }
  const [cx, cy] = corner(p.from, w, h)
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(w, h) * 0.95)
  g.addColorStop(0, 'rgb(0 0 0 / 1)')
  g.addColorStop(0.55, 'rgb(0 0 0 / 0.6)')
  g.addColorStop(1, 'rgb(0 0 0 / 0.15)')
  fade(ctx, w, h, g)
}

function hatch(ctx: CanvasRenderingContext2D, w: number, h: number, hue: Hue, p: { from: Corner }) {
  const step = 13
  // The lines run along the fade: from a top-right or bottom-left corner they lean like "/", otherwise like "\".
  const slash = p.from === 'top-right' || p.from === 'bottom-left'
  ctx.strokeStyle = tone(hue, 0.62, 0.09, 0, 0.54)
  ctx.lineWidth = 0.8
  ctx.beginPath()
  for (let k = -h; k < w + h; k += step) {
    if (slash) {
      ctx.moveTo(k, h)
      ctx.lineTo(k + h, 0)
    } else {
      ctx.moveTo(k, 0)
      ctx.lineTo(k + h, h)
    }
  }
  ctx.stroke()
  const [x0, y0] = corner(p.from, w, h)
  const g = ctx.createLinearGradient(x0, y0, w - x0, h - y0)
  g.addColorStop(0, 'rgb(0 0 0 / 1)')
  g.addColorStop(0.5, 'rgb(0 0 0 / 0.5)')
  g.addColorStop(1, 'rgb(0 0 0 / 0.1)')
  fade(ctx, w, h, g)
}

function contour(ctx: CanvasRenderingContext2D, w: number, h: number, hue: Hue, p: { seed: number }) {
  const r = stream(p.seed)
  const M = Math.max(w, h)
  const hills = Array.from({ length: 9 }, (_, i) => ({
    x: (r() * 1.3 - 0.15) * w,
    y: (r() * 1.3 - 0.15) * h,
    s: (0.1 + 0.2 * r()) * M,
    a: (i % 3 === 2 ? -1 : 1) * (0.5 + 0.7 * r()),
  }))
  const fx = ((1.2 + r()) * 6.283) / M
  const fy = ((1.2 + r()) * 6.283) / M
  const px = r() * 7
  const py = r() * 7
  const tilt = ((r() - 0.5) * 0.8) / M
  const f = (x: number, y: number) => {
    let v = 0.22 * Math.sin(x * fx + px) * Math.sin(y * fy + py) + tilt * (x + y)
    for (const k of hills) {
      const dx = x - k.x
      const dy = y - k.y
      v += k.a * Math.exp(-(dx * dx + dy * dy) / (2 * k.s * k.s))
    }
    return v
  }
  // The field is sampled every 3px and its level lines traced square by square (marching squares).
  const c = 3
  const nx = Math.ceil(w / c) + 1
  const ny = Math.ceil(h / c) + 1
  const F = new Float32Array(nx * ny)
  let lo = Infinity
  let hi = -Infinity
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const v = f(i * c, j * c)
      F[j * nx + i] = v
      if (v < lo) lo = v
      if (v > hi) hi = v
    }
  }
  // Fourteen levels on a tile the mock's size; more on a larger tile, so the lines stay as close together.
  const levels = Math.max(14, Math.round((14 * M) / MOCK))
  ctx.lineWidth = 0.9
  ctx.lineCap = 'round'
  for (let L = 1; L < levels; L++) {
    const t = lo + ((hi - lo) * L) / levels
    ctx.strokeStyle = tone(hue, 0.64, 0.09, 0, L % 4 === 0 ? 0.58 : 0.38)
    ctx.beginPath()
    const seg = (p: [number, number], q: [number, number]) => {
      ctx.moveTo(p[0], p[1])
      ctx.lineTo(q[0], q[1])
    }
    for (let j = 0; j < ny - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        const a = F[j * nx + i]
        const b = F[j * nx + i + 1]
        const e = F[(j + 1) * nx + i + 1]
        const d = F[(j + 1) * nx + i]
        const idx = (a > t ? 1 : 0) | (b > t ? 2 : 0) | (e > t ? 4 : 0) | (d > t ? 8 : 0)
        if (idx === 0 || idx === 15) continue
        const x0 = i * c
        const y0 = j * c
        const top: [number, number] = [x0 + (c * (t - a)) / (b - a), y0]
        const right: [number, number] = [x0 + c, y0 + (c * (t - b)) / (e - b)]
        const bottom: [number, number] = [x0 + (c * (t - d)) / (e - d), y0 + c]
        const left: [number, number] = [x0, y0 + (c * (t - a)) / (d - a)]
        switch (idx) {
          case 1:
          case 14:
            seg(left, top)
            break
          case 2:
          case 13:
            seg(top, right)
            break
          case 3:
          case 12:
            seg(left, right)
            break
          case 4:
          case 11:
            seg(right, bottom)
            break
          case 6:
          case 9:
            seg(top, bottom)
            break
          case 7:
          case 8:
            seg(left, bottom)
            break
          case 5:
            seg(left, top)
            seg(right, bottom)
            break
          case 10:
            seg(top, right)
            seg(left, bottom)
            break
        }
      }
    }
    ctx.stroke()
  }
}

function waves(ctx: CanvasRenderingContext2D, w: number, h: number, hue: Hue, p: { seed: number }) {
  const r = stream(p.seed)
  const step = 18
  // As many waves to the mock's width as there, so a wider tile has more of them, not longer ones.
  const f1 = ((1.1 + 0.8 * r()) * Math.PI * 2) / MOCK
  const f2 = ((2.3 + 1.2 * r()) * Math.PI * 2) / MOCK
  const p1 = r() * 7
  const p2 = r() * 7
  ctx.lineWidth = 0.9
  for (let y = -step, i = 0; y < h + step * 3; y += step, i++) {
    const t = clamp(y / h)
    const A = 5 + 18 * t
    ctx.strokeStyle = tone(hue, 0.63, 0.09, 0, 0.17 + 0.36 * t)
    ctx.beginPath()
    for (let x = 0; x <= w + 4; x += 4) {
      const yy = y + A * Math.sin(x * f1 + p1 + i * 0.35) + A * 0.45 * Math.sin(x * f2 + p2 - i * 0.22)
      if (x) ctx.lineTo(x, yy)
      else ctx.moveTo(x, yy)
    }
    ctx.stroke()
  }
}

/** Takes the pattern away from under the card, with a soft edge, so its words sit on the plain ground: the card is
 *  only half white and would show the lines through it. Only the blurred shadow of a box drawn far off the canvas
 *  lands on it, so the pattern thins out over about 30px round the card and is gone well before its words. */
function clearUnder(ctx: CanvasRenderingContext2D, b: Box) {
  const dpr = ctx.getTransform().a || 1
  const grow = 16
  const off = 2 * (ctx.canvas.width + ctx.canvas.height)
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.globalCompositeOperation = 'destination-out'
  ctx.shadowColor = 'rgb(0 0 0)'
  ctx.shadowBlur = 32 * dpr
  ctx.shadowOffsetX = off
  ctx.fillStyle = 'rgb(0 0 0)'
  ctx.beginPath()
  ctx.roundRect((b.x - grow) * dpr - off, (b.y - grow) * dpr, (b.w + 2 * grow) * dpr, (b.h + 2 * grow) * dpr, 28 * dpr)
  ctx.fill()
  ctx.restore()
}

/** Draws a tile's pattern on a clear canvas whose context is already scaled to CSS pixels, and clears it from under
 *  the card. */
export function drawPattern(ctx: CanvasRenderingContext2D, w: number, h: number, hue: Hue, p: TilePattern, card?: Box) {
  ctx.clearRect(0, 0, w, h)
  if (p.kind === 'grid') grid(ctx, w, h, p)
  else if (p.kind === 'hatch') hatch(ctx, w, h, hue, p)
  else if (p.kind === 'contour') contour(ctx, w, h, hue, p)
  else waves(ctx, w, h, hue, p)
  if (card) clearUnder(ctx, card)
}
