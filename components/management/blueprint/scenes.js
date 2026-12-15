// The Management tab's drawings in blueprint: an option on the local site only (14 Dec 2026). Of five styles drawn for
// the tab's pictures she answered "Style 1, blueprint", after asking for "less walls of text and better scanning" and to
// "visualize diagram in another style while keeping the character". So each part's picture is a sheet of figures in fine
// Ledger Blue line work on the page's own ground, captioned as a drawing names its figures, and her chibi from the scroll
// story stands in it in full colour, drawn by the film's own character code (public/films/intro/engine), unchanged.
// On first view the lines draft themselves in about three seconds while she follows the pen, then the sheet holds;
// under reduced motion it is drawn finished. A sheet is 1920 by 640 units with its floor at 560. Where the column is too
// narrow for its words to read, a sheet splits into its three figures, each 640 wide, one panel apiece, and each panel
// drafts when it comes into view. Every word in a drawing is the tab's own (HOW_I_MANAGE in lib/home-content.ts).
// Only the tab's local-only switch loads this (components/management/how-i-manage.tsx).
import { PAL, REG, textures, setClock, text as inkText, measure } from '../../../public/films/intro/engine/toon.js'
import { drawOwner, rig, cute, legDepth } from '../../../public/films/intro/engine/chars.js'

export const W = 1920, H = 640, FY = 560, PW = 640
const INK = '#141414', PAPER = '#FFFFFF', BLUE = '#1F4A8A', SKY = '#DFEAFE', RULE = '#E5E5E5', GRAPH = '#5F5F5B', SKIN = '#B47F5C'
const B = BLUE, B2 = '#4A6A9C', L = '#9DB4D8', L2 = '#7E98C6'
const TAU = Math.PI * 2
// her colours, as the film sets them (public/films/intro/film.js): her dark turtleneck on a white stage
Object.assign(PAL, { ink: INK, inkSoft: GRAPH, white: PAPER, paper: PAPER, paperD: RULE, paperDD: GRAPH, top: INK, topD: INK,
  fold: GRAPH, band: INK, hair: INK, trousers: GRAPH, glove: PAPER, skin: SKIN, skinD: SKIN, pink: SKIN, coral: BLUE, coralD: INK, coralL: INK })
REG.dx = 5; REG.dy = 4

// the page's own fonts (app/layout.tsx), so the drawings' words match the tab's
const FAM = { m: 'Mulish', s: '"League Spartan"', p: '"IBM Plex Mono"' }
const font = (w, px, f = 'm') => `${w} ${px}px ${FAM[f]}`
let READY = null
export function ready() {
  if (!READY) READY = (async () => {
    await Promise.all([font(500, 22), font(600, 26), font(600, 30, 's'), font(500, 21, 'p')].map((f) => document.fonts.load(f).catch(() => null)))
    textures()
  })()
  return READY
}

// ---------------------------------------------------------------- the pen
// NOW is the sheet's clock. Every mark has a start and a length of time, so the sheet drafts in the order it is written;
// a mark still being drawn reports where the pen is, and she follows the newest pen on her own figure.
let NOW = 0, CLK = 0, FIN = false, PENS = [], LAST = 0
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const lerp = (a, b, k) => a + (b - a) * k
const prog = (t0, d) => { if (t0 + d > LAST) LAST = t0 + d; return d > 0 ? clamp((NOW - t0) / d) : NOW >= t0 ? 1 : 0 }
const io = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2)
const out = (x) => 1 - (1 - x) ** 3
const back = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2)
const pen = (p, t0) => { PENS.push({ p, t0 }) }

function part(P, k) {
  if (k >= 1) return [P, P[P.length - 1]]
  const seg = []; let total = 0
  for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push(l); total += l }
  let left = total * k; const o = [P[0]]
  for (let i = 1; i < P.length; i++) {
    if (left >= seg[i - 1]) { o.push(P[i]); left -= seg[i - 1]; continue }
    const f = seg[i - 1] ? left / seg[i - 1] : 0, e = [lerp(P[i - 1][0], P[i][0], f), lerp(P[i - 1][1], P[i][1], f)]
    o.push(e); return [o, e]
  }
  return [o, P[P.length - 1]]
}
const trace = (g, P) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))) }

// a line drafting on
function line(g, pts, o = {}) {
  const t0 = o.t0 ?? 0, k = io(prog(t0, o.d ?? 0.3)); if (k <= 0) return 0
  const [sub, end] = part(o.close ? [...pts, pts[0]] : pts, k)
  g.save(); trace(g, sub)
  g.strokeStyle = o.c || B; g.lineWidth = o.w ?? 2.2; g.lineCap = o.cap || 'round'; g.lineJoin = 'round'
  if (o.dash) g.setLineDash(o.dash)
  g.stroke(); g.restore()
  if (k < 1) pen(end, t0)
  return k
}
// a closed outline drafting on, its fill coming up under it
function shape(g, pts, o = {}) {
  const t0 = o.t0 ?? 0, d = o.d ?? 0.32, k = io(prog(t0, d)); if (k <= 0) return 0
  if (o.fill !== null) { g.save(); g.globalAlpha *= k; trace(g, pts); g.closePath(); g.fillStyle = o.fill || PAPER; g.fill(); g.restore() }
  line(g, pts, { ...o, close: true, t0, d })
  return k
}
const rectP = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
function rrP(x, y, w, h, r) {
  const P = [], arc = (cx, cy, a0) => { for (let i = 0; i <= 6; i++) { const a = a0 + (i / 6) * (Math.PI / 2); P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]) } }
  arc(x + r, y + r, Math.PI); arc(x + w - r, y + r, -Math.PI / 2); arc(x + w - r, y + h - r, 0); arc(x + r, y + h - r, Math.PI / 2)
  return P
}
const ellP = (cx, cy, rx, ry, n = 40) => Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + (i / n) * TAU; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] })
const arcP = (cx, cy, r, a0, a1, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * (i / n); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] })
const turn = (P, cx, cy, a) => P.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)])
function curve(a, b, n = 14) {
  const mx = (a[0] + b[0]) / 2, P = []
  for (let i = 0; i <= n; i++) {
    const u = i / n, v = 1 - u
    P.push([v ** 3 * a[0] + 3 * v * v * u * mx + 3 * v * u * u * mx + u ** 3 * b[0], v ** 3 * a[1] + 3 * v * v * u * a[1] + 3 * v * u * u * b[1] + u ** 3 * b[1]])
  }
  return P
}
function hatch(g, x, y, w, h, o = {}) {
  const k = o.t0 == null ? 1 : io(prog(o.t0, o.d ?? 0.3)); if (k <= 0) return
  g.save(); g.beginPath(); g.rect(x, y, w * k, h); g.clip()
  g.strokeStyle = o.c || L; g.lineWidth = o.w ?? 1.3; g.beginPath()
  for (let i = -h; i < w + h; i += o.sp ?? 12) { g.moveTo(x + i, y + h); g.lineTo(x + i + h, y) }
  g.stroke(); g.restore()
}
function head(g, x, y, ang, o = {}) {
  const k = prog(o.t0 ?? 0, 0.1); if (k <= 0) return
  const s = (o.s ?? 12) * out(k)
  g.save(); g.translate(x, y); g.rotate(ang); g.beginPath(); g.moveTo(0, 0); g.lineTo(-s, -s * 0.42); g.lineTo(-s, s * 0.42); g.closePath()
  g.fillStyle = o.c || B; g.fill(); g.restore()
}
function dot(g, x, y, r, o = {}) {
  const k = prog(o.t0 ?? 0, 0.12); if (k <= 0) return
  g.save(); g.beginPath(); g.arc(x, y, r * out(k), 0, TAU); g.fillStyle = o.c || B; g.fill(); g.restore()
}
// an arrow along a path, its head landing as the line arrives
function arrow(g, pts, o = {}) {
  const t0 = o.t0 ?? 0, d = o.d ?? 0.25
  line(g, pts, { w: 1.6, ...o, t0, d })
  const a = pts[pts.length - 2], b = pts[pts.length - 1]
  head(g, b[0], b[1], Math.atan2(b[1] - a[1], b[0] - a[0]), { c: o.c, s: o.s ?? 12, t0: t0 + d * 0.92 })
}

// ---------------------------------------------------------------- lettering, written left to right
function word(g, s, x, y, o = {}) {
  const t0 = o.t0 ?? 0, k = prog(t0, o.d ?? 0.26); if (k <= 0) return 0
  const px = o.px ?? 26, str = o.caps ? s.toUpperCase() : s, f = font(o.w ?? 600, px, o.f ?? 'm'), tr = o.track ?? 0
  const wd = measure(g, str, f, tr), al = o.align ?? 'center', x0 = al === 'center' ? x - wd / 2 : al === 'right' ? x - wd : x
  g.save()
  if (k < 1) { g.beginPath(); g.rect(x0 - 6, y - px * 1.2, wd * k + 6, px * 1.7); g.clip(); if (!o.quiet) pen([x0 + wd * k, y - px * 0.35], t0) }
  inkText(g, str, x, y, { font: f, fill: o.fill || B, align: al, track: tr })
  g.restore()
  return wd
}
const mono = (g, s, x, y, o = {}) => word(g, s, x, y, { caps: true, f: 'p', w: 500, px: 21, track: 2, ...o })
const cap = (g, s, x, t0) => mono(g, s, x, FY + 62, { t0, d: 0.32, quiet: true })   // she does not point at captions
// a phrase whose figures are set in League Spartan, as the tab sets them
function rich(g, s, x, y, o = {}) {
  const t0 = o.t0 ?? 0, k = prog(t0, o.d ?? 0.3); if (k <= 0) return
  const px = o.px ?? 26, fm = font(o.w ?? 600, px), fs = font(600, Math.round(px * 1.14), 's'), sp = measure(g, ' ', fm)
  const parts = s.split(' ').map((w) => ({ w, f: /\d/.test(w) ? fs : fm }))
  parts.forEach((p) => { p.width = measure(g, p.w, p.f) })
  const total = parts.reduce((a, p, i) => a + p.width + (i ? sp : 0), 0), al = o.align ?? 'center'
  const x0 = al === 'center' ? x - total / 2 : al === 'right' ? x - total : x
  g.save()
  if (k < 1) { g.beginPath(); g.rect(x0 - 6, y - px * 1.3, total * k + 6, px * 1.8); g.clip(); pen([x0 + total * k, y - px * 0.35], t0) }
  let cx = x0
  parts.forEach((p, i) => { if (i) cx += sp; inkText(g, p.w, cx, y, { font: p.f, fill: o.fill || B, align: 'left' }); cx += p.width })
  g.restore()
}
function wrapLines(g, s, px, w, maxW) {
  const f = font(w, px), lines = []; let cur = ''
  for (const wd of s.split(' ')) { const t = cur ? `${cur} ${wd}` : wd; if (!cur || measure(g, t, f) <= maxW) cur = t; else { lines.push(cur); cur = wd } }
  if (cur) lines.push(cur)
  return lines
}

// ---------------------------------------------------------------- the drawing's furniture
// a figure's floor: a line with section hatching under it
function ground(g, x0, x1, t0) {
  line(g, [[x0, FY], [x1, FY]], { w: 2.4, t0, d: 0.35 })
  const k = io(prog(t0, 0.35)); if (k <= 0) return
  g.save(); g.beginPath(); g.rect(x0, FY + 1.5, (x1 - x0) * k, 20); g.clip()
  g.strokeStyle = L; g.lineWidth = 1.3; g.beginPath()
  for (let x = x0 + 4; x < x1 + 20; x += 16) { g.moveTo(x, FY + 3); g.lineTo(x - 17, FY + 20) }
  g.stroke(); g.restore()
}
// a dimension: extension lines, a line with its heads, broken in the middle for its figure
function dim(g, x0, x1, y, gap, t0) {
  const mid = (x0 + x1) / 2
  line(g, [[x0, y - 13], [x0, y + 15]], { w: 1.2, t0, d: 0.08 }); line(g, [[x1, y - 13], [x1, y + 15]], { w: 1.2, t0, d: 0.08 })
  line(g, [[mid - gap / 2, y], [x0, y]], { w: 1.4, t0: t0 + 0.06, d: 0.22 }); line(g, [[mid + gap / 2, y], [x1, y]], { w: 1.4, t0: t0 + 0.06, d: 0.22 })
  head(g, x0, y, Math.PI, { t0: t0 + 0.26 }); head(g, x1, y, 0, { t0: t0 + 0.26 })
}
function balloon(g, n, x, y, o = {}) {
  const r = o.r ?? 26, t0 = o.t0 ?? 0
  shape(g, ellP(x, y, r, r, 40), { t0, d: 0.22, w: 2.2 })
  word(g, String(n), x, y + r * 0.42, { f: 's', px: Math.round(r * 1.2), t0: t0 + 0.16, d: 0.12 })
}
// a person drawn as a scale figure, as architects people their drawings: the chibi's proportions, a big round head on a
// short body, no face. Her designers wear their hair (crop, bun or curls, as in the film); the product managers none.
function person(g, x, gy, s, o = {}) {
  const t0 = o.t0 ?? 0, d = o.d ?? 0.3, c = o.c || B, lw = o.lw ?? 2.2, dash = o.dash
  if (prog(t0, d) <= 0) return
  const hx = x, hy = gy - 440 * s
  if (o.up) for (const sd of [-1, 1]) {   // arms raised: drawn first, so the body covers the shoulders
    const a = [[x + sd * 50 * s, gy - 280 * s], [x + sd * 124 * s, gy - 492 * s]]
    line(g, a, { c, w: 34 * s + lw * 2, t0, d: 0.12 }); line(g, a, { c: PAPER, w: 34 * s, t0, d: 0.12 })
  }
  if (o.hair === 'bun') shape(g, ellP(hx + 16 * s, hy - 100 * s, 34 * s, 32 * s, 28), { c, w: lw, fill: SKY, t0: t0 + d * 0.5, d: d * 0.5 })
  shape(g, rrP(x - 70 * s, gy - 322 * s, 140 * s, 322 * s, 56 * s), { c, w: lw, t0, d, dash })
  shape(g, ellP(hx, hy, 86 * s, 92 * s, 44), { c, w: lw, t0: t0 + d * 0.2, d, dash })
  if (o.hair === 'crop' || o.hair === 'bun') {
    const P = []
    for (let i = 0; i <= 16; i++) { const a = Math.PI * (1.02 + i * 0.06); P.push([hx + Math.cos(a) * 90 * s, hy + Math.sin(a) * 96 * s]) }
    P.push([hx + 72 * s, hy - 30 * s], [hx + 22 * s, hy - 50 * s], [hx - 40 * s, hy - 42 * s], [hx - 82 * s, hy - 14 * s])
    shape(g, P, { c, w: lw, fill: SKY, t0: t0 + d * 0.55, d: d * 0.45 })
  }
  if (o.hair === 'curls') for (let i = 0; i < 7; i++) {
    const a = Math.PI * (1.08 + i * 0.14)
    shape(g, ellP(hx + Math.cos(a) * 82 * s, hy + Math.sin(a) * 86 * s, 24 * s, 24 * s, 20), { c, w: lw * 0.9, fill: SKY, t0: t0 + d * 0.55 + i * 0.02, d: d * 0.3 })
  }
}

// ---------------------------------------------------------------- her: the scroll story's chibi, as the film draws her
function ik(p, which, X, Y, up = false) {
  const s = p.s ?? 1, d = p.dir ?? 1, sh = rig().sh[p.view || 'q'][which], { ua, fa } = rig()
  const lx = (X - p.x) / (s * d), ly = (Y - (p.y ?? FY)) / s
  let dx = lx - sh[0], dy = ly - sh[1]
  const lift = rig().lift
  if (cute() && dy < 0 && Math.sign(dx || 1) === (which === 'F' ? 1 : -1) && Math.atan2(-dy, Math.abs(dx)) > lift) {
    const r = Math.hypot(dx, dy); dx = Math.sign(dx || 1) * r * Math.cos(lift); dy = -r * Math.sin(lift)
  }
  const D = clamp(Math.hypot(dx, dy), 9, ua + fa - 0.5)
  const base = Math.atan2(dy, dx), ang = Math.acos(clamp((ua * ua + D * D - fa * fa) / (2 * ua * D), -1, 1))
  const a1 = base + (up ? -ang : ang), ex = sh[0] + Math.cos(a1) * ua, ey = sh[1] + Math.sin(a1) * ua
  return { a1, a2: Math.atan2(sh[1] + dy - ey, sh[0] + dx - ex) }
}
function pose(P) {
  const s = P.s ?? 0.62, gy = P.gy ?? FY
  const p = { view: 'q', dir: 1, full: true, shadow: false, face: 'smile', blink: 0, ...P, s, gy }
  p.y = gy - (p.legs ? legDepth(p.legs, p.view, true) : 0) * s
  if (!FIN && CLK % 2.2 > 2.08) p.blink = 1
  return p
}
function drawHer(g, p) {
  g.save(); g.fillStyle = BLUE; g.beginPath(); g.ellipse(p.x + 6 * p.s * p.dir, p.gy + 2, 92 * p.s, 11 * p.s, 0, 0, TAU); g.fill(); g.restore()
  drawOwner(g, { ...p, shadow: false }, CLK)
}
// her pointing hand on the newest pen between x0 and x1; false when no pen is drafting there
function follow(p, x0, x1) {
  let best = null
  for (const q of PENS) if (q.p[0] >= x0 && q.p[0] <= x1 && (!best || q.t0 >= best.t0)) best = q
  if (!best) return false
  p.armF = ik(p, 'F', best.p[0], best.p[1]); p.handF = 'point'; p.face = 'focus'
  return true
}
const aim = (p, x, y, hand = 'point') => { p.armF = ik(p, 'F', x, y); p.handF = hand }

// ---------------------------------------------------------------- 0. the opening: seven areas, one connected product
const AREAS = [['Discovery', 'catalog and search'], ['Access', 'requests and approvals'], ['Lineage', 'what feeds a table'],
  ['Observability', 'checks and monitoring'], ['Data maturity', 'rating and certifying'], ['Instrumentation', 'tracking product usage'],
  ['Pipeline authoring', 'batch and real-time']]
const ICON = [
  (g, x, y, t) => {   // discovery: a lens over a list
    ;[[-46, -24, 62], [-46, -4, 48], [-46, 16, 56]].forEach(([dx, dy, w], i) => line(g, [[x + dx, y + dy], [x + dx + w, y + dy]], { c: L, w: 3, t0: t + i * 0.04, d: 0.1 }))
    shape(g, ellP(x + 12, y - 4, 24, 24, 36), { w: 2.4, t0: t + 0.12, d: 0.2, fill: 'rgba(255,255,255,0.55)' })
    line(g, [[x + 29, y + 13], [x + 44, y + 29]], { w: 5, t0: t + 0.3, d: 0.08 })
  },
  (g, x, y, t) => {   // access: a key
    shape(g, ellP(x - 22, y, 19, 19, 32), { w: 2.4, t0: t, d: 0.18 })
    shape(g, ellP(x - 22, y, 6, 6, 16), { w: 2, t0: t + 0.14, d: 0.08 })
    line(g, [[x - 3, y], [x + 42, y]], { w: 2.4, t0: t + 0.18, d: 0.12 })
    line(g, [[x + 26, y], [x + 26, y + 13]], { w: 2.4, t0: t + 0.28, d: 0.06 }); line(g, [[x + 37, y], [x + 37, y + 16]], { w: 2.4, t0: t + 0.32, d: 0.06 })
  },
  (g, x, y, t) => {   // lineage: what feeds a table
    shape(g, rectP(x - 46, y - 34, 30, 20), { w: 2, t0: t, d: 0.12 }); shape(g, rectP(x - 46, y + 14, 30, 20), { w: 2, t0: t + 0.05, d: 0.12 })
    shape(g, rectP(x + 16, y - 10, 30, 20), { w: 2.4, t0: t + 0.1, d: 0.12, fill: SKY })
    line(g, curve([x - 16, y - 24], [x + 16, y]), { w: 1.8, t0: t + 0.2, d: 0.14 }); line(g, curve([x - 16, y + 24], [x + 16, y]), { w: 1.8, t0: t + 0.24, d: 0.14 })
  },
  (g, x, y, t) => {   // observability: a pulse on a monitor
    shape(g, rectP(x - 44, y - 32, 88, 56), { w: 2.4, t0: t, d: 0.2 })
    line(g, [[x - 34, y - 2], [x - 16, y - 2], [x - 8, y - 18], [x + 2, y + 14], [x + 10, y - 8], [x + 16, y - 2], [x + 34, y - 2]], { w: 2.2, t0: t + 0.15, d: 0.2 })
    line(g, [[x, y + 24], [x, y + 34]], { w: 2.2, t0: t + 0.3, d: 0.05 }); line(g, [[x - 18, y + 36], [x + 18, y + 36]], { w: 2.2, t0: t + 0.33, d: 0.06 })
  },
  (g, x, y, t) => {   // data maturity: a shield with a tick
    shape(g, [[x, y - 38], [x + 34, y - 26], [x + 30, y + 10], [x, y + 38], [x - 30, y + 10], [x - 34, y - 26]], { w: 2.4, t0: t, d: 0.25 })
    line(g, [[x - 13, y], [x - 3, y + 11], [x + 15, y - 11]], { w: 3.4, t0: t + 0.25, d: 0.1 })
  },
  (g, x, y, t) => {   // instrumentation: a pointer and its click
    shape(g, [[x - 8, y - 26], [x - 8, y + 24], [x + 4, y + 12], [x + 14, y + 34], [x + 23, y + 30], [x + 13, y + 8], [x + 29, y + 8]], { w: 2.2, t0: t, d: 0.22 })
    line(g, arcP(x - 8, y - 26, 16, Math.PI * 1.05, Math.PI * 1.7), { w: 2, t0: t + 0.22, d: 0.08 })
    line(g, arcP(x - 8, y - 26, 27, Math.PI * 1.05, Math.PI * 1.7), { w: 2, t0: t + 0.27, d: 0.08 })
  },
  (g, x, y, t) => {   // pipeline authoring: stages joined
    ;[-48, -12, 24].forEach((dx, i) => shape(g, rectP(x + dx, y - 12, 24, 24), { w: 2.2, t0: t + i * 0.08, d: 0.1, fill: i === 2 ? SKY : PAPER }))
    ;[-24, 12].forEach((dx, i) => { line(g, [[x + dx, y], [x + dx + 8, y]], { w: 2, t0: t + 0.25 + i * 0.04, d: 0.04 }); head(g, x + dx + 12, y, 0, { s: 8, t0: t + 0.28 + i * 0.04 }) })
  },
]
function opening(g) {
  const LY = 190, X0 = 290, X1 = 1872
  ground(g, 48, 1872, 0)
  mono(g, 'One connected product', X0, LY - 30, { align: 'left', t0: 0.1 })
  line(g, [[X0, LY], [X1, LY]], { w: 2.4, t0: 0.2, d: 1.0 })
  line(g, [[X0, LY - 14], [X0, LY + 14]], { w: 1.6, t0: 0.2, d: 0.06 }); line(g, [[X1, LY - 14], [X1, LY + 14]], { w: 1.6, t0: 1.2, d: 0.06 })
  AREAS.forEach(([name, gloss], i) => {
    const x = 414 + i * 226, t = 0.42 + i * 0.3
    dot(g, x, LY, 6.5, { t0: t })
    line(g, [[x, LY + 4], [x, 236]], { w: 1.6, t0: t + 0.04, d: 0.08 })
    shape(g, rectP(x - 64, 236, 128, 128), { w: 2.2, t0: t + 0.1, d: 0.28 })
    ICON[i](g, x, 300, t + 0.3)
    word(g, name, x, 404, { t0: t + 0.42 })
    wrapLines(g, gloss, 22, 500, 204).forEach((l, j) => word(g, l, x, 434 + j * 27, { px: 22, w: 500, fill: B2, t0: t + 0.5 + j * 0.06 }))
  })
  // her, at the line's start, pointing along it as it is drawn
  const p = pose({ x: 150 })
  if (!follow(p, 0, W)) { aim(p, X0 + 160, LY - 24); p.face = 'smile' }
  drawHer(g, p)
}

// ---------------------------------------------------------------- 1. the situation
const PMS = []
;[[8, 116, 64, 508, 0.3], [8, 84, 64, 560, 0.34]].forEach(([n, x0, dx, y, s]) => { for (let i = 0; i < n; i++) PMS.push([x0 + i * dx, y, s]) })
const PMO = [11, 0, 6, 13, 3, 8, 15, 1, 10, 5, 12, 2, 7, 14, 4, 9]
const HAIR = ['crop', 'bun', 'curls']
function note(g, x, rot, t0) {   // a note lying where it was dropped
  shape(g, turn(rectP(x - 28, FY - 40, 56, 40), x, FY, rot), { w: 1.8, t0, d: 0.2 })
  line(g, turn([[x - 18, FY - 28], [x + 14, FY - 28]], x, FY, rot), { c: L, w: 2.6, t0: t0 + 0.16, d: 0.08 })
  line(g, turn([[x - 18, FY - 17], [x + 6, FY - 17]], x, FY, rot), { c: L, w: 2.6, t0: t0 + 0.2, d: 0.08 })
}
function situation(g) {
  // Fig. 1: sixteen product managers
  ground(g, 48, 592, 0)
  PMS.forEach(([x, y, s], i) => person(g, x, y, s, { c: L2, lw: 2, t0: 0.12 + PMO.indexOf(i) * 0.045, d: 0.22 }))
  dim(g, 56, 584, 300, 66, 0.95)
  word(g, '16', 320, 311, { f: 's', px: 32, t0: 1.15, d: 0.12 })
  cap(g, 'Fig. 1   Sixteen product managers', 320, 1.1)
  // Fig. 2: the design manager on her riser, August 2024, with what was known about the users scattered on the floor
  ground(g, 688, 1232, 0.75)
  const ru = back(prog(0.95, 0.5)), rh = 96 * ru
  if (rh > 0.5) {
    g.save(); g.beginPath(); g.rect(790, 0, 340, FY); g.clip()
    const R = rectP(810, FY - rh, 300, rh + 2)
    trace(g, R); g.closePath(); g.fillStyle = PAPER; g.fill()
    hatch(g, 810, FY - rh, 300, rh)
    if (ru > 0.92) {
      const pw = 196, py = FY - rh + 28
      trace(g, rectP(960 - pw / 2, py, pw, 40)); g.closePath(); g.fillStyle = PAPER; g.fill()
      g.strokeStyle = B; g.lineWidth = 1.2; g.stroke()
      mono(g, 'August 2024', 960, py + 28, { t0: 1.45, d: 0.25 })
    }
    trace(g, R); g.closePath(); g.strokeStyle = B; g.lineWidth = 2.4; g.lineJoin = 'round'; g.stroke()
    g.restore()
  }
  ;[[722, -0.22], [772, 0.14], [1160, -0.12], [1202, 0.2]].forEach(([x, r], i) => note(g, x, r, 1.5 + i * 0.1))
  cap(g, 'Fig. 2   Product Design Manager', 960, 1.85)
  // Fig. 3: three designers, and two more indirectly
  ground(g, 1328, 1872, 1.75)
  ;[1384, 1496, 1608].forEach((x, i) => person(g, x, FY, 0.46, { hair: HAIR[i], t0: 1.95 + i * 0.15 }))
  ;[1720, 1832].forEach((x, i) => person(g, x, FY, 0.46, { c: B2, lw: 2, dash: [9, 7], t0: 2.45 + i * 0.12 }))
  line(g, [[1690, 306], [1690, 294], [1862, 294], [1862, 306]], { w: 1.6, t0: 2.72, d: 0.2 })
  line(g, [[1776, 294], [1776, 282]], { w: 1.6, t0: 2.88, d: 0.05 })
  word(g, 'two more indirectly', 1776, 268, { px: 24, t0: 2.9 })
  cap(g, 'Fig. 3   Three designers', 1600, 2.95)
  // her, lifted on the riser; she points at each group as it is drawn
  const later = NOW >= 1.7, p = pose({ x: 960, gy: FY - rh, dir: later ? 1 : -1 })
  if (!later) { if (!follow(p, 0, 640) && NOW >= 0.95) p.face = 'focus' }
  else if (!follow(p, 1280, W)) { aim(p, 1190, 380, 'open'); p.face = 'smile' }
  drawHer(g, p)
}

// ---------------------------------------------------------------- 2. first, I made the work visible
// `lean`: the version of the tab with no repeats leaves out the six launches, which the catalog case study tells
function visible(g, o = {}) {
  // Fig. 1: one tracker, every design request in it
  ground(g, 48, 592, 0)
  const x = 215, y = 150, w = 410, h = 326
  shape(g, rectP(x, y, w, h), { w: 2.4, t0: 0.12, d: 0.35 })
  line(g, [[x, y + 56], [x + w, y + 56]], { w: 1.8, t0: 0.42, d: 0.14 })
  line(g, [[395, y], [395, y + h]], { w: 1.2, t0: 0.46, d: 0.14 }); line(g, [[505, y], [505, y + h]], { w: 1.2, t0: 0.5, d: 0.14 })
  mono(g, 'Project', x + 18, y + 36, { px: 19, align: 'left', t0: 0.56 }); mono(g, 'Status', 450, y + 36, { px: 19, t0: 0.6 }); mono(g, 'Designer', 565, y + 36, { px: 19, t0: 0.64 })
  ;[[130, 1, 0], [96, 0, 1], [140, 1, 2], [84, 0, 0], [118, 1, 1]].forEach(([bw, done, d], r) => {
    const ry = y + 92 + r * 52, t = 0.72 + r * 0.13
    line(g, [[x + 18, ry], [x + 18 + bw, ry]], { c: L, w: 3, t0: t, d: 0.12 })
    shape(g, rectP(412, ry - 12, 76, 24), { w: 1.6, t0: t + 0.05, d: 0.1 })
    if (done) hatch(g, 412, ry - 12, 76, 24, { c: B, w: 1.2, sp: 9, t0: t + 0.12, d: 0.1 })
    shape(g, ellP(565, ry, 11, 11, 24), { w: 1.8, fill: [B, PAPER, SKY][d], t0: t + 0.1, d: 0.1 })
    if (r < 4) line(g, [[x, ry + 26], [x + w, ry + 26]], { c: L, w: 1, t0: t + 0.08, d: 0.1 })
  })
  dim(g, x, x + w, 112, 300, 1.32)
  mono(g, 'Every design request', 420, 119, { px: 19, t0: 1.4 })
  cap(g, 'Fig. 1   One tracker', 420, 1.45)
  // Fig. 2: several areas each: the designer for data access also led instrumentation, and shipped the six launches for
  // access (corrected 15 Dec 2026, where instrumentation was crossed out under "I said no")
  ground(g, 688, 1232, 0.95)
  person(g, 770, FY, 0.5, { hair: 'crop', t0: 1.05 })
  dot(g, 818, 318, 4, { t0: 1.3 }); line(g, [[818, 318], [850, 318]], { w: 1.4, t0: 1.3, d: 0.1 })
  shape(g, rectP(850, 240, 128, 56), { w: 2.2, t0: 1.32, d: 0.2 })
  word(g, 'Access', 914, 277, { t0: 1.45 })
  shape(g, rectP(992, 240, 234, 56), { w: 2.2, t0: 1.5, d: 0.22 })
  word(g, 'Instrumentation', 1109, 277, { t0: 1.62 })
  // one bracket under both areas, joined to her by the leader: one designer, two areas
  line(g, [[850, 306], [850, 318], [1226, 318], [1226, 306]], { w: 1.6, t0: 1.74, d: 0.18 })
  if (!o.lean) {
    balloon(g, 6, 880, 436, { r: 28, t0: 2.0 })
    dot(g, 806, 430, 4, { t0: 2.08 }); line(g, [[852, 434], [806, 430]], { w: 1.4, t0: 2.06, d: 0.08 })
    word(g, 'launches in', 922, 428, { px: 24, align: 'left', t0: 2.12 }); word(g, 'ten months', 922, 458, { px: 24, align: 'left', t0: 2.18 })
  }
  cap(g, 'Fig. 2   Several areas each', 960, 2.22)
  // Fig. 3: one searchable research base, from three sources
  ground(g, 1328, 1872, 1.85)
  line(g, [[1388, 150], [1388, 98], [1432, 98], [1432, 150]], { w: 2.2, t0: 1.95, d: 0.18 }); dot(g, 1424, 126, 3, { t0: 2.1 })
  for (let k = 7; k >= 0; k--) shape(g, rectP(1580 + k * 3, 104 - k * 3, 36, 44), { w: 1.4, t0: 2.02 + (7 - k) * 0.02, d: 0.1 })
  shape(g, rrP(1762, 100, 56, 40, 10), { w: 2, t0: 2.12, d: 0.16 }); line(g, [[1782, 140], [1776, 152], [1792, 140]], { w: 2, t0: 2.24, d: 0.06 })
  word(g, '#', 1790, 129, { f: 'p', w: 500, px: 22, t0: 2.26, d: 0.08 })
  word(g, 'User visits', 1410, 188, { px: 24, t0: 2.08 }); word(g, 'Eight surveys', 1600, 188, { px: 24, t0: 2.16 })
  word(g, 'Slack help', 1790, 188, { px: 24, t0: 2.26 }); word(g, 'channels', 1790, 214, { px: 24, t0: 2.3 })
  arrow(g, [[1410, 206], [1410, 236], [1470, 298]], { dash: [8, 6], t0: 2.3, d: 0.18 })
  arrow(g, [[1600, 206], [1600, 298]], { dash: [8, 6], t0: 2.34, d: 0.16 })
  arrow(g, [[1790, 232], [1790, 250], [1730, 298]], { dash: [8, 6], t0: 2.38, d: 0.16 })
  shape(g, rectP(1360, 304, 480, 196), { w: 2.4, t0: 2.42, d: 0.32 })
  shape(g, rrP(1384, 326, 432, 54, 27), { w: 1.8, t0: 2.62, d: 0.22 })
  shape(g, ellP(1416, 351, 11, 11, 20), { w: 2, fill: null, t0: 2.7, d: 0.08 }); line(g, [[1424, 359], [1434, 369]], { w: 2.4, t0: 2.76, d: 0.04 })
  rich(g, '2,890 notes', 1448, 363, { align: 'left', t0: 2.78 })
  ;[[250, 1], [200, 0], [230, 1]].forEach(([bw, b], r) => {
    const yy = 418 + r * 30, t = 2.86 + r * 0.06
    line(g, [[1388, yy], [1388 + bw, yy]], { c: L, w: 3, t0: t, d: 0.1 })
    shape(g, rrP(1724, yy - 10, 92, 20, 10), { w: 1.4, fill: b ? B : PAPER, t0: t + 0.04, d: 0.1 })
  })
  cap(g, 'Fig. 3   One searchable research base', 1600, 3.0)
  // her, beside the tracker, following the pen down its rows
  const p = pose({ x: 105 })
  if (!follow(p, 0, 640)) { aim(p, 300, 268); p.face = 'smile' }
  drawHer(g, p)
}

// ---------------------------------------------------------------- 3. then I moved design upstream
const STEPS = [['Problem', 130], ['Specification', 280], ['Design', 430], ['Build', 560]]
const URY = 120
// Fig. 1, shared by both upstream sheets: she pushes design from after the specification to the problem. Returns where
// design lands, for her.
function designUp(g) {
  const RY = URY
  ground(g, 48, 592, 0)
  line(g, [[70, RY], [600, RY]], { w: 2.4, t0: 0.08, d: 0.45 })
  STEPS.forEach(([s, x], i) => {
    const t = 0.08 + ((x - 70) / 530) * 0.45
    shape(g, ellP(x, RY, 7, 7, 20), { w: 2, t0: t, d: 0.08 })
    word(g, s, x, RY - 22, { px: 24, fill: i === 0 && NOW < 1.7 ? B2 : B, t0: t + 0.04 })
    if (i < 3) head(g, (x + STEPS[i + 1][1]) / 2 + 6, RY, 0, { s: 11, t0: t + 0.1 })
  })
  const mu = io(prog(0.78, 0.92)), bx = lerp(430, 130, mu), BT = FY - 130
  if (mu > 0.02) {   // where design used to join, in phantom line
    line(g, rectP(380, BT, 100, 130), { c: B2, w: 1.6, close: true, dash: [18, 5, 3, 5, 3, 5], t0: 0.82, d: 0.3 })
    mono(g, 'Design', 430, BT + 72, { px: 17, fill: B2, t0: 1.0, d: 0.2 })
  }
  shape(g, rectP(bx - 50, BT, 100, 130), { w: 2.4, t0: 0.4, d: 0.26 })
  if (prog(0.6, 0.1) > 0) { line(g, [[bx - 50, BT + 26], [bx + 50, BT + 26]], { w: 1.4 }); hatch(g, bx - 50, BT, 100, 26, { c: L }) }
  mono(g, 'Design', bx, BT + 82, { px: 19, t0: 0.6, d: 0.16 })
  cap(g, 'Fig. 1   Design moved upstream', 320, 1.75)
  return bx
}
// her: she follows the line, pushes design upstream, then points at the problem (drawn last, over the sheet)
function pusher(g, bx) {
  const RY = URY
  if (NOW >= 0.72 && NOW < 1.72) {
    const sw = Math.sin(prog(0.78, 0.92) * Math.PI * 5)
    const p = pose({ x: bx + 142, dir: -1, lean: 0.2, legs: [[0.42 + 0.12 * sw, 0.3], [-0.46 - 0.12 * sw, 0.12]], face: 'focus' })
    p.armF = ik(p, 'F', bx + 50, FY - 104); p.armB = ik(p, 'B', bx + 52, FY - 84); p.handF = 'flat'; p.handB = 'flat'
    drawHer(g, p)
  } else {
    const p = pose({ x: bx + 142, dir: -1 })
    if (!follow(p, 0, 640)) { if (NOW >= 1.72) { aim(p, 150, RY - 34); p.face = 'smile' } }
    drawHer(g, p)
  }
}
function upstream(g) {
  const bx = designUp(g)
  // Fig. 2: three in four searches go back to a set of tables the person already knows
  ground(g, 688, 1232, 1.15)
  ;[196, 276, 356, 436].forEach((y, i) => {
    const t = 1.25 + i * 0.08
    shape(g, ellP(722, y - 4, 12, 12, 20), { w: 2, fill: null, t0: t, d: 0.1 }); line(g, [[730, y + 4], [739, y + 13]], { w: 2.6, t0: t + 0.08, d: 0.04 })
  })
  arrow(g, [[748, 196], [812, 196], [890, 262]], { dash: [8, 6], t0: 1.4, d: 0.2 })
  arrow(g, [[748, 276], [890, 292]], { dash: [8, 6], t0: 1.46, d: 0.18 })
  arrow(g, [[748, 356], [812, 356], [890, 322]], { dash: [8, 6], t0: 1.52, d: 0.2 })
  arrow(g, [[748, 436], [1140, 436]], { c: B2, dash: [8, 6], t0: 1.58, d: 0.3 })
  shape(g, rectP(1146, 418, 56, 38), { c: B2, w: 1.6, dash: [7, 5], t0: 1.84, d: 0.14 })
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const tx = 912 + c * 46, ty = 238 + r * 36, t = 1.6 + (r * 4 + c) * 0.025
    shape(g, rectP(tx, ty, 38, 26), { w: 1.6, t0: t, d: 0.1 }); line(g, [[tx, ty + 8], [tx + 38, ty + 8]], { w: 1.2, t0: t + 0.08, d: 0.05 })
  }
  line(g, rectP(896, 222, 208, 132), { c: B2, w: 1.6, close: true, dash: [10, 7], t0: 1.95, d: 0.25 })
  mono(g, 'Ten to fifteen vetted tables', 1000, 392, { px: 19, t0: 2.05 })
  cap(g, 'Fig. 2   Three in four searches', 960, 2.15)
  // Fig. 3: Collections, the first thing the data agent reads
  ground(g, 1328, 1872, 2.0)
  ;[176, 276, 376].forEach((y, i) => {
    const t = 2.1 + i * 0.1
    shape(g, [[1346, y + 12], [1352, y], [1392, y], [1398, y + 12], [1462, y + 12], [1462, y + 70], [1346, y + 70]], { w: 2.2, fill: i === 0 ? SKY : PAPER, t0: t, d: 0.18 })
    for (let k = 0; k < 3; k++) line(g, [[1360, y + 30 + k * 13], [1360 + 70 - k * 14, y + 30 + k * 13]], { c: L, w: 2.6, t0: t + 0.14 + k * 0.03, d: 0.06 })
  })
  rich(g, 'August 7, 2025', 1404, 488, { px: 24, t0: 2.42 })
  shape(g, rectP(1520, 130, 340, 360), { w: 2.4, t0: 2.3, d: 0.34 })
  line(g, [[1520, 168], [1860, 168]], { w: 1.6, t0: 2.5, d: 0.14 })
  ;[1540, 1556, 1572].forEach((x, i) => dot(g, x, 149, 4, { c: L, t0: 2.52 + i * 0.03 }))
  line(g, [[1652, 168], [1652, 490]], { c: L, w: 1.2, t0: 2.56, d: 0.14 })
  for (let r = 0; r < 3; r++) {
    const sy = 186 + r * 98, t = 2.6 + r * 0.08
    line(g, rectP(1538, sy, 98, 80), { c: L, w: 1.4, close: true, dash: [6, 5], t0: t, d: 0.12 })
    arrow(g, [[1468, 214 + r * 100], [1532, sy + 40]], { dash: [7, 5], t0: t + 0.1, d: 0.14 })
    if (prog(t + 0.26, 0.1) > 0) {
      const k = out(prog(t + 0.26, 0.14)), cx = 1587, cy = sy + 40, w = 60 * (0.7 + 0.3 * k), hh = 38 * (0.7 + 0.3 * k)
      g.save(); g.globalAlpha *= k
      shape(g, [[cx - w / 2, cy - hh / 2 + 7], [cx - w / 2 + 4, cy - hh / 2], [cx - w / 6, cy - hh / 2], [cx - w / 6 + 4, cy - hh / 2 + 7], [cx + w / 2, cy - hh / 2 + 7], [cx + w / 2, cy + hh / 2], [cx - w / 2, cy + hh / 2]], { w: 1.8, fill: r === 0 ? SKY : PAPER })
      g.restore()
    }
  }
  shape(g, rrP(1690, 190, 150, 40, 20), { w: 1.6, fill: SKY, t0: 2.86, d: 0.14 }); line(g, [[1708, 210], [1800, 210]], { w: 3, t0: 2.96, d: 0.08 })
  shape(g, rrP(1672, 250, 170, 150, 14), { w: 1.6, t0: 2.96, d: 0.18 })
  ;[110, 130, 92, 120].forEach((bw, k) => line(g, [[1690, 280 + k * 24], [1690 + bw, 280 + k * 24]], { c: L, w: 3, t0: 3.04 + k * 0.03, d: 0.06 }))
  line(g, [[1796, 374], [1806, 384], [1826, 362]], { w: 3.2, t0: 3.18, d: 0.08 })
  cap(g, 'Fig. 3   Collections and the data agent', 1600, 3.12)
  pusher(g, bx)
}
// The upstream sheet of the version with no repeats (her note, 14 Dec 2026: "can you make sure you don't repeat
// information that is in the landing narrative or inside case studies?"). The three in four searches and Collections
// feeding the data agent are told by the story, the Search 2.0 case study and the data agent case study, so Fig. 2 is
// the two strategies the designers worked from, and Fig. 3 the screens she designed for a partner team.
function upstreamLean(g) {
  const bx = designUp(g)
  // Fig. 2: the strategy the designers worked from, for access to data and for the next version of Collections
  ground(g, 688, 1232, 1.15)
  ;[['Access to data', 836], ['Collections', 1084]].forEach(([s, x], i) => {
    const t = 1.25 + i * 0.18, y = 118, w = 196, h = 150, f = 26
    shape(g, [[x - w / 2, y], [x + w / 2 - f, y], [x + w / 2, y + f], [x + w / 2, y + h], [x - w / 2, y + h]], { w: 2.2, t0: t, d: 0.26 })
    line(g, [[x + w / 2 - f, y], [x + w / 2 - f, y + f], [x + w / 2, y + f]], { w: 1.4, t0: t + 0.2, d: 0.06 })
    word(g, s, x, y + 50, { px: 21, t0: t + 0.22 })
    ;[132, 150, 112, 140].forEach((bw, k) => line(g, [[x - 76, y + 76 + k * 17], [x - 76 + bw, y + 76 + k * 17]], { c: L, w: 3, t0: t + 0.32 + k * 0.04, d: 0.07 }))
    line(g, [[x, y + h], [x, 290]], { w: 1.4, t0: t + 0.5, d: 0.06 })
  })
  ;[780, 960, 1140].forEach((x, i) => person(g, x, FY, 0.42, { hair: HAIR[i], t0: 1.3 + i * 0.12 }))
  line(g, [[780, 290], [1140, 290]], { w: 1.6, t0: 1.84, d: 0.2 })
  ;[780, 960, 1140].forEach((x, i) => arrow(g, [[x, 290], [x, 314]], { dash: [6, 5], s: 10, t0: 2.0 + i * 0.06, d: 0.1 }))
  cap(g, 'Fig. 2   The strategy they worked from', 960, 2.12)
  // Fig. 3: the screens for creating tables and schemas she designed for a partner team, in Intuit's developer portal
  ground(g, 1328, 1872, 2.0)
  mono(g, 'Developer portal', 1588, 136, { px: 19, t0: 2.08 })
  line(g, rectP(1468, 152, 320, 232), { c: B2, w: 1.6, close: true, dash: [10, 7], t0: 2.5, d: 0.3 })
  shape(g, rectP(1428, 172, 320, 232), { w: 2.4, t0: 2.12, d: 0.3 })
  line(g, [[1588, 404], [1588, FY]], { w: 1.6, t0: 2.38, d: 0.12 })
  word(g, 'Tables and schemas', 1588, 210, { px: 21, t0: 2.3 })
  line(g, [[1428, 228], [1748, 228]], { w: 1.4, t0: 2.36, d: 0.12 })
  ;[252, 310].forEach((y, k) => {
    const t = 2.44 + k * 0.1
    line(g, [[1452, y], [1452 + (k ? 64 : 88), y]], { c: L, w: 3, t0: t, d: 0.06 })
    shape(g, rectP(1452, y + 10, 272, 28), { w: 1.6, t0: t + 0.04, d: 0.12 })
  })
  shape(g, rrP(1640, 362, 84, 26, 13), { w: 1.6, fill: B, t0: 2.66, d: 0.1 })
  cap(g, 'Fig. 3   Screens for a partner team', 1600, 2.72)
  pusher(g, bx)
}

// ---------------------------------------------------------------- 4. I changed how the team worked
const STATIONS = [['Size the problem', 420, 0.2], ['Prototype in code', 800, 1.0], ['Test it roughly', 1120, 1.45], ['Sign off', 1440, 1.9], ['Measure the result', 1760, 2.35]]
const PROP = [
  (g, x, y, t) => {   // sizing a problem: a query against the logs, and a funnel
    mono(g, 'SQL', x - 96, y + 34, { px: 19, align: 'left', t0: t })
    ;[[110, B], [140, L], [90, L], [120, L]].forEach(([w, c], i) => line(g, [[x - 96, y + 56 + i * 20], [x - 96 + w * 0.8, y + 56 + i * 20]], { c, w: 3, t0: t + 0.06 + i * 0.04, d: 0.08 }))
    ;[[60, 0], [44, 1], [28, 2]].forEach(([w, i]) => shape(g, rectP(x + 62 - w / 2, y + 58 + i * 30, w, 22), { w: 1.8, fill: i === 2 ? B : SKY, t0: t + 0.16 + i * 0.06, d: 0.1 }))
  },
  (g, x, y, t) => {   // a prototype in code beside the screen it makes
    word(g, '</>', x - 56, y + 74, { f: 'p', w: 500, px: 28, t0: t })
    ;[64, 80, 52, 72].forEach((w, i) => line(g, [[x - 96 + (i % 2) * 12, y + 100 + i * 16], [x - 96 + (i % 2) * 12 + w, y + 100 + i * 16]], { c: i === 1 ? B : L, w: 3, t0: t + 0.08 + i * 0.04, d: 0.07 }))
    shape(g, rrP(x + 8, y + 30, 92, 118, 10), { w: 2, t0: t + 0.1, d: 0.16 })
    line(g, [[x + 22, y + 52], [x + 74, y + 52]], { w: 6, t0: t + 0.22, d: 0.05 }); line(g, [[x + 22, y + 72], [x + 86, y + 72]], { c: L, w: 3, t0: t + 0.25, d: 0.05 })
    shape(g, rrP(x + 22, y + 104, 64, 26, 13), { w: 1.6, fill: B, t0: t + 0.28, d: 0.08 })
  },
  (g, x, y, t) => {   // three rough concepts, one ticked
    for (let c = 0; c < 3; c++) {
      const cx = x - 100 + c * 72, col = c === 1 ? B : B2
      shape(g, rectP(cx, y + 28, 58, 90), { c: col, w: c === 1 ? 2.2 : 1.6, t0: t + c * 0.07, d: 0.12 })
      line(g, [[cx + 9, y + 48], [cx + 47, y + 48]], { c: L, w: 2.6, t0: t + 0.1 + c * 0.07, d: 0.05 }); line(g, [[cx + 9, y + 64], [cx + 36, y + 64]], { c: L, w: 2.6, t0: t + 0.12 + c * 0.07, d: 0.05 })
    }
    line(g, [[x - 13, y + 144], [x - 3, y + 154], [x + 15, y + 134]], { w: 3.6, t0: t + 0.3, d: 0.08 })
  },
  (g, x, y, t) => {   // a design sign-off before each release
    shape(g, rectP(x - 78, y + 22, 112, 138), { w: 2, t0: t, d: 0.16 })
    ;[80, 64, 88, 50].forEach((w, i) => line(g, [[x - 64, y + 48 + i * 20], [x - 64 + w, y + 48 + i * 20]], { c: i ? L : B, w: 3, t0: t + 0.1 + i * 0.04, d: 0.06 }))
    shape(g, ellP(x + 56, y + 118, 30, 30, 32), { w: 2.4, fill: 'rgba(255,255,255,0.8)', t0: t + 0.24, d: 0.14 })
    line(g, [[x + 44, y + 118], [x + 52, y + 127], [x + 68, y + 108]], { w: 3.2, t0: t + 0.36, d: 0.06 })
  },
  (g, x, y, t) => {   // measuring the result after launch
    line(g, [[x - 92, y + 36], [x - 92, y + 150], [x + 96, y + 150]], { w: 1.8, t0: t, d: 0.14 })
    const P = [[x - 80, y + 138], [x - 44, y + 124], [x - 8, y + 128], [x + 26, y + 100], [x + 58, y + 78], [x + 86, y + 58]]
    line(g, P, { w: 3, t0: t + 0.12, d: 0.24 })
    P.forEach(([a, b], i) => shape(g, ellP(a, b, 5, 5, 14), { w: 1.6, fill: i === P.length - 1 ? B : PAPER, t0: t + 0.14 + i * 0.04, d: 0.05 }))
  },
]
function practices(g) {
  ground(g, 48, 592, 0); ground(g, 688, 1232, 0.9); ground(g, 1328, 1872, 1.8)
  STATIONS.forEach(([s, x, t], i) => {
    balloon(g, i + 1, x, 150, { r: 22, t0: t })
    line(g, [[x, 172], [x, 196]], { w: 1.4, t0: t + 0.08, d: 0.05 })
    shape(g, rectP(x - 115, 196, 230, 176), { w: 2.2, t0: t + 0.1, d: 0.3 })
    PROP[i](g, x, 196, t + 0.36)
    line(g, [[x, 372], [x, FY]], { w: 1.4, t0: t + 0.36, d: 0.12 })
    cap(g, s, x, t + 0.48)
  })
  rich(g, 'Development took 90% less time', 960, 98, { px: 24, t0: 2.0 })
  dot(g, 815, 134, 4, { t0: 2.0 }); line(g, [[792, 106], [815, 134]], { w: 1.4, t0: 1.96, d: 0.08 })
  // her: she follows the pen through the first station, then turns to the rest
  const p = pose({ x: 110 })
  if (!follow(p, 0, 640)) { aim(p, 300, 280); p.face = 'smile' }
  drawHer(g, p)
}

// ---------------------------------------------------------------- 5. I made sure the work was understood
function screen(g, x, y, t) {
  shape(g, rectP(x - 160, y, 320, 200), { w: 2.4, t0: t, d: 0.3 })
  line(g, [[x, y + 200], [x, FY]], { w: 1.6, t0: t + 0.26, d: 0.12 })
}
function understood(g) {
  // Fig. 1: executive decks: Data 3.0 on its easel
  ground(g, 48, 592, 0)
  line(g, [[300, FY], [374, 336]], { w: 2.4, t0: 0.12, d: 0.16 }); line(g, [[540, FY], [466, 336]], { w: 2.4, t0: 0.16, d: 0.16 })
  line(g, [[420, FY - 12], [420, 336]], { w: 1.8, t0: 0.2, d: 0.14 }); line(g, [[316, 344], [524, 344]], { w: 3, t0: 0.3, d: 0.1 })
  shape(g, rectP(270, 146, 300, 190), { w: 2.4, t0: 0.32, d: 0.3 })
  word(g, 'Data 3.0', 420, 234, { f: 's', px: 52, t0: 0.58, d: 0.3 })
  line(g, [[320, 264], [520, 264]], { c: L, w: 3, t0: 0.78, d: 0.1 }); line(g, [[350, 286], [490, 286]], { c: L, w: 3, t0: 0.82, d: 0.1 })
  ;[358, 420, 482].forEach((cx, i) => shape(g, rrP(cx - 26, 302, 52, 20, 10), { w: 1.4, fill: i === 1 ? B : SKY, t0: 0.88 + i * 0.04, d: 0.08 }))
  cap(g, 'Fig. 1   Executive decks', 420, 1.0)
  // Fig. 2: launch videos, and engineering's copy of the format
  ground(g, 688, 1232, 0.95)
  line(g, rectP(836, 146, 320, 200), { c: B2, w: 1.6, close: true, dash: [10, 7], t0: 1.6, d: 0.3 })
  screen(g, 960, 176, 1.05)
  shape(g, ellP(960, 262, 34, 34, 36), { w: 2.2, t0: 1.3, d: 0.18 })
  shape(g, [[949, 246], [977, 262], [949, 278]], { w: 1.6, fill: B, t0: 1.42, d: 0.08 })
  line(g, [[830, 344], [1090, 344]], { c: L, w: 3, t0: 1.46, d: 0.12 }); line(g, [[830, 344], [910, 344]], { w: 3, t0: 1.52, d: 0.1 })
  word(g, 'Engineering later copied the format', 960, 112, { px: 24, t0: 1.84 })
  dot(g, 1112, 146, 4, { t0: 1.92 }); line(g, [[1100, 120], [1112, 146]], { w: 1.4, t0: 1.9, d: 0.06 })
  cap(g, 'Fig. 2   Launch videos', 960, 1.9)
  // Fig. 3: a walkthrough video before a workflow changed: request tools merged into one
  ground(g, 1328, 1872, 1.9)
  screen(g, 1600, 176, 2.0)
  for (let r = 0; r < 3; r++) {
    const ty = 200 + r * 44, t = 2.24 + r * 0.06
    shape(g, rectP(1468, ty, 64, 30), { w: 1.6, t0: t, d: 0.1 })
    arrow(g, [[1538, ty + 15], [1636, 266]], { w: 1.4, s: 10, t0: t + 0.1, d: 0.16 })
  }
  shape(g, rectP(1640, 236, 92, 60), { w: 2.2, fill: SKY, t0: 2.5, d: 0.14 })
  ;[1540, 1600, 1660].forEach((cx, i) => {
    shape(g, ellP(cx, 352, 9, 9, 18), { w: 1.8, fill: i === 0 ? B : PAPER, t0: 2.6 + i * 0.05, d: 0.06 })
    if (i < 2) line(g, [[cx + 12, 352], [cx + 48, 352]], { c: L, w: 1.8, t0: 2.64 + i * 0.05, d: 0.05 })
  })
  cap(g, 'Fig. 3   Walkthrough videos', 1600, 2.7)
  // her, presenting the deck
  const p = pose({ x: 120 })
  if (!follow(p, 0, 640)) { aim(p, 318, 230); p.face = 'smile' }
  drawHer(g, p)
}

// ---------------------------------------------------------------- 6. what changed: every designer who reported to her was promoted
const RISE = [[460, 0.55], [800, 1.0], [1120, 1.4]]
function promoted(g) {
  ground(g, 48, 592, 0); ground(g, 688, 1232, 0.8)
  RISE.forEach(([x, tu], i) => {
    const u = back(prog(tu, 0.45)), rh = 90 * u
    if (rh > 0.5) {
      g.save(); g.beginPath(); g.rect(x - 90, 0, 180, FY); g.clip()
      const R = rectP(x - 75, FY - rh, 150, rh + 2)
      trace(g, R); g.closePath(); g.fillStyle = PAPER; g.fill()
      hatch(g, x - 75, FY - rh, 150, rh)
      if (u > 0.6) { g.save(); g.beginPath(); g.rect(x - 22, FY - rh + 22, 44, 30); g.fillStyle = PAPER; g.fill(); g.restore(); line(g, [[x - 14, FY - rh + 44], [x, FY - rh + 30], [x + 14, FY - rh + 44]], { w: 3 }) }
      trace(g, R); g.closePath(); g.strokeStyle = B; g.lineWidth = 2.4; g.lineJoin = 'round'; g.stroke()
      g.restore()
    }
    person(g, x, FY - rh, 0.46, { hair: HAIR[i], up: NOW >= tu + 0.42, t0: 0.12 + i * 0.12 })
  })
  // the title block, as a drawing names itself in its corner
  const tx = 1352, ty = 330
  shape(g, rectP(tx, ty, 496, 200), { w: 2.4, t0: 1.9, d: 0.4 })
  line(g, rectP(tx + 9, ty + 9, 478, 182), { w: 1.1, close: true, t0: 2.2, d: 0.3 })
  line(g, [[tx + 9, ty + 58], [tx + 487, ty + 58]], { w: 1.1, t0: 2.32, d: 0.14 })
  mono(g, 'August 2024 to July 2026', 1600, ty + 42, { px: 19, t0: 2.4 })
  word(g, 'Every designer who reported', 1600, ty + 112, { px: 30, t0: 2.5, d: 0.3 })
  word(g, 'to me was promoted.', 1600, ty + 150, { px: 30, t0: 2.72, d: 0.26 })
  // her: an open hand to the designers as they step up, then a cheer
  const cheer = NOW >= 1.85, p = pose({ x: 190, view: cheer ? 'front' : 'q' })
  if (cheer) {
    p.armF = ik(p, 'F', p.x + 150, p.y - 420 * p.s); p.armB = ik(p, 'B', p.x - 150, p.y - 420 * p.s); p.handF = 'open'; p.handB = 'open'; p.face = 'happy'
  } else if (NOW >= 0.3) { aim(p, 380, 360, 'open') }
  drawHer(g, p)
}

// ---------------------------------------------------------------- the sheets
// `panels`: when each figure's first mark starts (a panel's clock starts there); `top` and `bottom`: where the sheet's
// crop begins and ends (a sheet with no captions ends under its floor); `tops`: where each panel's crop begins, 24 units
// over its highest mark through the whole drafting, so a panel is only as tall as its figure (their floors line up)
export const SCENES = {
  opening: { draw: opening, panels: null, top: 120, bottom: 596,
    label: 'A drawing: the platform’s seven product areas, discovery, access, lineage, observability, data maturity, instrumentation and pipeline authoring, as stations on one line, one connected product.' },
  situation: { draw: situation, panels: [0, 0.75, 1.75], top: 98, tops: [260, 96, 224],
    label: 'A drawing: sixteen product managers; the design manager on a riser marked August 2024; three designers, and two more indirectly.' },
  visible: { draw: visible, panels: [0, 0.95, 1.85], top: 56, tops: [72, 212, 56],
    label: 'A drawing: one tracker with every design request; several areas each, the designer for data access leading both access and instrumentation, and six launches for access in ten months; user visits, eight surveys and Slack help channels feeding one searchable research base of 2,890 notes.' },
  upstream: { draw: upstream, panels: [0, 1.15, 2.0], top: 56, tops: [56, 152, 104],
    label: 'A drawing: design moved from after the specification to the problem; three in four searches going back to ten to fifteen vetted tables; Collections feeding the data agent, August 7, 2025.' },
  practices: { draw: practices, panels: [0, 0.9, 1.8], top: 52, tops: [100, 52, 100],
    label: 'A drawing of five stations: size the problem, prototype in code, test it roughly, sign off, measure the result. Development took 90% less time.' },
  understood: { draw: understood, panels: [0, 0.95, 1.9], top: 68, tops: [120, 68, 148],
    label: 'A drawing: executive decks, with Data 3.0 on an easel; launch videos, whose format engineering later copied; walkthrough videos.' },
  promoted: { draw: promoted, panels: [0, 0.8, 1.85], top: 172, tops: [188, 172, 304], bottom: 596,
    label: 'A drawing: three designers stepping up onto risers, and a title block: every designer who reported to me was promoted.' },
  // the version of the tab with no repeats (how-i-manage-no-repeats.tsx)
  visibleLean: { draw: (g) => visible(g, { lean: true }), panels: [0, 0.95, 1.85], top: 56, tops: [72, 212, 56],
    label: 'A drawing: one tracker with every design request; several areas each, the designer for data access leading both access and instrumentation; user visits, eight surveys and Slack help channels feeding one searchable research base of 2,890 notes.' },
  upstreamLean: { draw: upstreamLean, panels: [0, 1.15, 2.0], top: 56, tops: [56, 93, 98],
    label: 'A drawing: design moved from after the specification to the problem; two strategy documents, for access to data and for Collections, that three designers worked from; screens for creating tables and schemas in the developer portal, for a partner team.' },
}

// how long a sheet takes to draft: when its last mark is finished
export function duration(id) {
  const S = SCENES[id]
  if (!S.dur) {
    const c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(8, 8) : document.createElement('canvas')
    NOW = 99; CLK = 0; FIN = true; PENS = []; LAST = 0; S.draw(c.getContext('2d')); S.dur = LAST + 0.05
  }
  return S.dur
}

// draw a sheet, or one of its panels (0 to 2), at time t into a canvas sized to it
export function paint(cv, id, t, panel = -1) {
  const S = SCENES[id], g = cv.getContext('2d')
  const x0 = panel >= 0 ? panel * PW : 0, w = panel >= 0 ? PW : W, y0 = panel >= 0 ? S.tops[panel] : S.top, y1 = S.bottom ?? H, k = cv.width / w
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height)
  g.save(); g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k)
  g.beginPath(); g.rect(x0, y0, w, y1 - y0); g.clip()
  const end = duration(id)
  FIN = t >= end; NOW = FIN ? 99 : t; CLK = Math.min(t, end); PENS = []
  setClock(Math.floor(CLK * 8) / 8)
  S.draw(g)
  g.restore()
}
// a sheet's or a panel's height for its width
export const ratio = (id, panel = -1) => {
  const S = SCENES[id]
  return ((S.bottom ?? H) - (panel >= 0 ? S.tops[panel] : S.top)) / (panel >= 0 ? PW : W)
}
