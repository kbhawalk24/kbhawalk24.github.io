// The Management tab's pictures as a Mid-century Cartoon: an option on the local site only (14 Dec 2026). Of ten styles
// drawn for the six pictures of the tab's no-repeats version she answered "Use 10, cartoon", after asking to "also try mid
// century cartoon, stick with portfolio colors". So each picture is drawn with the intro film's own engine
// (public/films/intro, imported, not changed), as the landing page's scroll story draws: even ink outlines on flat fills,
// a Sky Wash print under cards and boxes, grey bars where a screen or a page would have words, the story's ruled floor,
// and only the site's colours (the film's nine and her skin tone). Her chibi stands in each and points at the work; her
// three designers are the film's generic figures, the product managers plain figures in grey and white, and the two
// designers she managed indirectly people in dashes. Each title hangs on two wires on the story's caption card as she
// picked it (no outline, a soft shadow, the Yuyu hand); a word with a digit in it is League Spartan in Ledger Blue. Every
// word is the tab's own (lib/management-no-repeats.ts). The compositions are the mockups' (private/mockups/
// management-styles/source/styles5.js), finished frame for finished frame.
// On first view a picture builds itself in under three seconds, a group at a time: the floor is drawn, each title is
// lowered on its wires, people pop up, the rest rises into place, and she turns to point; then it holds. Under reduced
// motion it is drawn finished. A sheet is 1920 units wide with its floor at 560. Where the column is too narrow for its
// words to read, a picture splits into its groups, one panel each, and the loop of four in practices becomes a square;
// she stands in the first panel. Only the tab's local-only switch loads this (components/management/how-i-manage.tsx).
import * as T from '../../../public/films/intro/engine/toon.js'
import * as C from '../../../public/films/intro/engine/chars.js'
import * as F from '../../../public/films/intro/film.js'

export const W = 1920, FY = 560
const { INK, PAPER, BLUE, SKY, FAR, MARGIN, RULE, GRAPH } = F
F.setHost({ clear: true })

// the film's own fonts by the film's own names: League Spartan as Spartan and the story's hand, Yuyu (both SIL OFL 1.1,
// public/films/intro/fonts); Mulish is the page's own
let READY = null
export function ready() {
  if (!READY) READY = (async () => {
    const add = async (family, file, weight) => {
      if ([...document.fonts].some((f) => f.family === family)) return
      const f = new FontFace(family, `url(/films/intro/fonts/${file})`, { weight, display: 'block' })
      document.fonts.add(f)
      await f.load().catch(() => null)
    }
    await Promise.all([add('Spartan', 'LeagueSpartan.ttf', '100 900'), add('Yuyu', 'Yuyu.ttf', '400')])
    await Promise.all(['600 25px Mulish', '600 25px Spartan', '400 36px Yuyu'].map((f) => document.fonts.load(f).catch(() => null)))
    T.textures()
  })()
  return READY
}

// ---------------------------------------------------------------- shapes and words
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v)
const lerp = (a, b, k) => a + (b - a) * k
const R4 = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
function RR(x, y, w, h, r, n = 5) {
  r = Math.min(r, w / 2, h / 2); const P = []
  const cs = [[x + w - r, y + r, -Math.PI / 2], [x + w - r, y + h - r, 0], [x + r, y + h - r, Math.PI / 2], [x + r, y + r, Math.PI]]
  for (const [cx, cy, a0] of cs) for (let i = 0; i <= n; i++) { const a = a0 + i / n * Math.PI / 2; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]) }
  return P
}
const EL = (cx, cy, rx, ry, n = 36) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] })
const shift = (P, dx, dy) => P.map(([x, y]) => [x + dx, y + dy])
// turned about (cx, cy) by deg degrees: the scattered notes lie at angles
const rot = (P, cx, cy, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return P.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]) }
function bbox(P) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of P) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y } return [x0, y0, x1, y1] }
function fatArrow(a, b, sw, hw, hl) {
  const an = Math.atan2(b[1] - a[1], b[0] - a[0]), L = Math.hypot(b[0] - a[0], b[1] - a[1]), c = Math.cos(an), s = Math.sin(an)
  return [[0, -sw], [L - hl, -sw], [L - hl, -hw], [L, 0], [L - hl, hw], [L - hl, sw], [0, sw]].map(([u, v]) => [a[0] + u * c - v * s, a[1] + u * s + v * c])
}
function wrap(g, s, font, maxW) {
  const words = String(s).split(' '), lines = []; let cur = ''
  for (const w of words) { const t2 = cur ? cur + ' ' + w : w; if (!cur || T.measure(g, t2, font) <= maxW) cur = t2; else { lines.push(cur); cur = w } }
  if (cur) lines.push(cur); return lines
}
// words with a digit in League Spartan, in Ledger Blue (the story's handwriting cards' rule); the rest in Mulish
function rich(g, s, x, y, px, o = {}) {
  const fm = `${o.w || 600} ${px}px ${o.fam || 'Mulish'}`, fs = `600 ${Math.round(px * (o.numK || 1.06))}px Spartan`, sp = T.measure(g, ' ', fm)
  const parts = String(s).split(' ').map(w => { const m = w.match(/^(.*\d[^.,]*)([.,]?)$/); return m ? [{ w: m[1], f: fs, n: true }, ...(m[2] ? [{ w: m[2], f: fm, glue: true }] : [])] : [{ w, f: fm }] })
  let total = 0; parts.forEach((ws, i) => ws.forEach((p, j) => { p.width = T.measure(g, p.w, p.f); total += p.width + (i && !j ? sp : 0) }))
  let cx = o.align === 'center' ? x - total / 2 : o.align === 'right' ? x - total : x
  parts.forEach((ws, i) => ws.forEach((p, j) => { if (i && !j) cx += sp; T.text(g, p.w, cx, y, { font: p.f, fill: p.n ? BLUE : (o.fill || INK), align: 'left' }); cx += p.width }))
  return total
}
// the scroll story's ruled floor: an ink line, a Ledger Blue tick every 48 units, a long one every fifth; ends faded out
function floor(g, x0, x1, y = FY, fade = 150) {
  g.save()
  T.ink(g, [[x0, y], [x1, y]], 3.2, { color: INK, seed: 11, breaks: 0.12, taper: false, wob: 0.1 })
  g.fillStyle = BLUE
  for (let n = Math.ceil(x0 / 48); n * 48 <= x1; n++) g.fillRect(n * 48 - 1.2, y + 9, 2.4, n % 5 === 0 ? 20 : 9)
  g.globalCompositeOperation = 'destination-out'
  for (const [a, b] of [[x0 - 2, x0 + fade], [x1 + 2, x1 - fade]]) {
    const gr = g.createLinearGradient(a, 0, b, 0); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = gr; g.fillRect(Math.min(a, b) - 2, y - 14, Math.abs(b - a) + 4, 48)
  }
  g.restore()
}
// her: the film's chibi (jaw-length bob, dark turtleneck), in the film's own pose terms
function pose(P) {
  const s = P.s ?? 0.62, gy = P.gy ?? FY
  const p = { view: 'q', dir: 1, full: true, shadow: false, face: 'smile', blink: 0, ...P, s, gy }
  p.y = gy - (p.legs ? C.legDepth(p.legs, p.view, true) : 0) * s
  return p
}
function drawHer(g, p) {
  F.flatP(g, T.ellipse(p.x + 6 * p.s * p.dir, p.gy + 2, 92 * p.s, 11 * p.s, 30), BLUE)
  C.drawOwner(g, { ...p, shadow: false }, 0)
}

// ---------------------------------------------------------------- the clock
// Each picture is a list of marks (a card, a person, a line of words, an arrow) in groups, one group to a title. A group
// arrives 0.65 s after the one before; its marks follow one another, a whole group within about 0.75 s, each taking 0.34 s.
let NOW = 99
const D = 0.34, GS = (i) => 0.3 + i * 0.65
const k01 = (t0, d = D) => clamp((NOW - t0) / d, 0, 1)
const eo = (x) => 1 - (1 - x) ** 3
const eio = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2)
let SCRATCH = null   // a 2 by 2 canvas for the dry run that records what each mark leaves behind
const scratch = () => { if (!SCRATCH) { const c = document.createElement('canvas'); c.width = 2; c.height = 2; SCRATCH = c.getContext('2d') } return SCRATCH }

// how each kind of mark arrives: a title is lowered on its wires, people and badges pop up from where they stand, the
// rest rises a little into place
const ENTER = { title: 'drop', person: 'pop', num: 'pop', mark: 'pop', figure: 'pop' }
const ANCHOR = { person: (x, y) => [x, y], num: (n, x, y) => [x, y], mark: (s, x, y) => [x, y - 20], figure: (s, sub, x, y) => [x, y - 18] }
function enter(g, kind, k, args) {
  const how = ENTER[kind] || 'rise'
  if (how === 'drop') { g.globalAlpha *= clamp(k * 2.4, 0, 1); g.translate(0, -46 * (1 - T.back(k))) }
  else if (how === 'pop') { const [ax, ay] = ANCHOR[kind](...args), s = Math.max(0.001, T.back(k, 2.2)); g.translate(ax, ay); g.scale(s, s); g.translate(-ax, -ay) }
  else { g.globalAlpha *= clamp(k * 1.8, 0, 1); g.translate(0, 14 * (1 - T.back(k))) }
}

// ---------------------------------------------------------------- the renderer
// S says what to draw: `count` (a list to fill with each mark's group, for the plan), `record` (a list to fill with the
// seed and the count of people each mark leaves behind, so a mark not shown can be skipped and the next one still drawn as
// it is on the finished picture), or `sched` and `after` (each mark's start, and what it leaves behind), `show` (the group
// to draw, -1 for all, -2 for none), `her` with `herAt` and `herT0`, `floor` and `floorT0`, `links` (the arrows from one
// group to the next, drawn only on a whole sheet) and `narrow` (practices' loop as a square).
function renderer(g0, S) {
  let g = g0, sd = 3001, mates = 0, pms = 0, mi = 0, grp = -1
  const FILL = { paper: PAPER, light: FAR, mid: SKY, main: BLUE, dark: INK, accent: BLUE, hot: GRAPH }
  const PX = { note: 25, small: 23 }
  const loop = P => [...P, P[0]]
  function shape(P, o = {}) {
    const closed = o.closed !== false
    if (o.dash) { if (o.line !== false) T.dashed(g, closed ? loop(P) : P, 2.4 * (o.lw || 1), 10, 9, 0, GRAPH); return }
    if (o.tone === null) { if (o.line !== false) T.ink(g, P, 2.6 * (o.lw || 1), { closed, color: INK, taper: false, wob: 0.08, seed: sd += 3, breaks: 0 }); return }
    if (o.shadow) F.flatP(g, shift(P, 9, 9), SKY)
    // a box with words in it takes Sky Wash, as the film's cards do; Ledger Blue only where nothing is written on it
    const fill = o.tone === 'accent' && o.line !== false && !(o.half < 1) ? SKY : FILL[o.tone || 'paper']
    if (o.half != null && o.half < 1) {   // part filled: the rest in the palest blue
      const [x0, y0, x1, y1] = bbox(P)
      F.flatP(g, P, FAR); g.save(); g.beginPath(); g.rect(x0 - 2, y0 - 2, (x1 - x0) * o.half + 2, y1 - y0 + 4); g.clip(); F.flatP(g, P, fill); g.restore()
      if (o.line !== false) T.ink(g, P, 2.6 * (o.lw || 1), { closed: true, color: INK, taper: false, wob: 0.08, seed: sd += 3, breaks: 0 })
      return
    }
    if (o.line === false) F.flatP(g, P, fill)
    else F.ui(g, P, fill, 2.6 * (o.lw || 1), sd += 3)
  }
  function path(P, o = {}) {
    const lw = o.lw || 1
    // a short level line on a screen or a page is a grey bar where the words would be, as on the film's screens
    if (P.length === 2 && Math.abs(P[0][1] - P[1][1]) < 0.5 && lw <= 0.75 && !o.dash) {
      const x0 = Math.min(P[0][0], P[1][0]), len = Math.abs(P[1][0] - P[0][0]); const bh = 12 * lw; F.pill(g, x0, P[0][1] - bh / 2, len, bh, len > 60 ? RULE : GRAPH); return
    }
    const col = o.tone === 'accent' ? BLUE : (o.tone === 'hot' || o.tone === 'light') ? GRAPH : INK
    if (o.dash) { T.dashed(g, P, 2.4 * lw, 10, 9, 0, col); return }
    F.hair(g, P, 2.8 * lw, col, sd += 3)
  }
  function text(s, x, y, o = {}) {
    const px = o.px || PX[o.size || 'note'], font = `600 ${px}px Mulish`
    String(s).split('\n').flatMap(l => o.maxW ? wrap(g, l, font, o.maxW) : [l])
      .forEach((ln, i) => rich(g, ln, x, y + i * px * 1.3, px, { align: o.align || 'center', fill: o.tone === 'grey' ? GRAPH : INK }))
  }
  function title(s, x, y) {   // the story's caption card, hung on two wires that fade out above it
    const px = 36, font = `400 ${px}px Yuyu`, tw = T.measure(g, s, font), w = tw + 72, h = 62, top = y - 44, left = x - w / 2
    for (const wx of [left + 30, left + w - 30]) {
      const gr = g.createLinearGradient(0, top - 76, 0, top); gr.addColorStop(0, 'rgba(20,20,20,0)'); gr.addColorStop(1, 'rgba(20,20,20,0.85)')
      g.save(); g.strokeStyle = gr; g.lineWidth = 2; g.beginPath(); g.moveTo(wx, top - 76); g.lineTo(wx, top + 3); g.stroke(); g.restore()
    }
    g.save(); g.shadowColor = 'rgba(30,39,56,0.16)'; g.shadowBlur = 26; g.shadowOffsetY = 8; F.flatP(g, T.rrect(left, top, w, h, 16), PAPER); g.restore()
    g.save(); g.strokeStyle = 'rgba(30,39,56,0.07)'; g.lineWidth = 1.5; T.path(g, T.rrect(left, top, w, h, 16)); g.stroke(); g.restore()
    rich(g, s, x, top + h / 2 + px * 0.3, px, { fam: 'Yuyu', w: 400, numK: 0.72, align: 'center' })
  }
  function num(n, x, y) { F.ui(g, T.ellipse(x, y, 21, 21, 28), BLUE, 2.4, sd += 3); T.text(g, String(n), x, y + 9, { font: '600 25px Spartan', fill: PAPER, align: 'center' }) }
  function figure(s, sub, x, y, o = {}) {
    const px = o.px || 50; T.text(g, s, x, y, { font: `600 ${px}px Spartan`, fill: BLUE, align: 'center' })
    if (sub) text(sub, x, y + 36, { size: 'small' })
  }
  function arrow(P, o = {}) {
    if (o.fat) { F.ui(g, fatArrow(P[0], P[P.length - 1], 10, 24, 30), BLUE, 2.4, sd += 3); return }
    const a = P[P.length - 2], b = P[P.length - 1], an = Math.atan2(b[1] - a[1], b[0] - a[0]), s = 15
    if (o.dash) T.dashed(g, P, 2.4, 10, 9, 0, INK); else F.hair(g, P, 2.6, INK, sd += 3)
    F.hair(g, [[b[0] - Math.cos(an - 0.5) * s, b[1] - Math.sin(an - 0.5) * s], b, [b[0] - Math.cos(an + 0.5) * s, b[1] - Math.sin(an + 0.5) * s]], 2.6, INK, sd += 3)
  }
  function mark(s, x, y) {   // a card with the word, and the film's sparkles round it
    const px = 46, font = `600 ${px}px Spartan`, tw = T.measure(g, s, font), w = tw + 76, h = 86, top = y - 62
    F.flatP(g, T.rrect(x - w / 2 + 10, top + 10, w, h, 16), SKY); F.ui(g, T.rrect(x - w / 2, top, w, h, 16), PAPER, 3, sd += 3)
    T.text(g, s, x, y, { font, fill: BLUE, align: 'center' })
    ;[[-w / 2 - 40, -54, 17], [w / 2 + 34, -62, 13], [w / 2 + 52, 6, 20], [-w / 2 - 22, 22, 12], [-24, -94, 11]].forEach(([dx, dy, r]) => T.sparkle(g, x + dx, y + dy, r, { fill: BLUE }))
  }
  const PMLOOK = [{ hair: 'crop', top: RULE, trousers: GRAPH }, { hair: 'long', top: MARGIN, trousers: GRAPH },
    { hair: 'curls', top: RULE, trousers: INK }, { hair: 'bun', top: MARGIN, trousers: INK }]
  function person(x, y, kk = 1, o = {}) {
    const s = 0.2 * kk
    if (o.dash) {   // managed indirectly: a person in dashes, as the film's story draws them
      const head = T.ellipse(x, y - 440 * s, 86 * s, 92 * s, 36), body = T.rrect(x - 70 * s, y - 322 * s, 140 * s, 322 * s, 56 * s)
      T.dashed(g, loop(head), 2.2, 9, 8, 0, GRAPH); T.dashed(g, loop(body), 2.2, 9, 8, 0, GRAPH); return
    }
    const Dp = { x, y, s, dir: 1, view: 'front' }, reach = o.hold === 'doc' ? [x + 20 * kk, y - 34 * kk] : o.hold === 'deck' ? [x + 24 * kk, y - 42 * kk] : null
    const arm = reach ? { armF: F.ik(Dp, 'F', reach[0], reach[1]), handF: 'grip' } : {}
    if (o.tone === 'accent' || o.tone === 'hot') { F.designer(g, 0, mates++ % 3, { x, y, s, ...arm }); return }
    const d = PMLOOK[pms++ % 4], keep = { ...T.PAL }
    F.flatP(g, T.ellipse(x + 4 * s, y + 2, 88 * s, 11 * s, 30), RULE)
    Object.assign(T.PAL, { top: d.top, topD: d.top, fold: GRAPH, trousers: d.trousers, hair: INK, band: INK })
    try { C.drawOwner(g, { view: 'front', shadow: false, neck: 'crew', hairStyle: d.hair, blink: 0, face: 'smile', x, y, s, ...arm }, 0) } finally { Object.assign(T.PAL, keep) }
  }
  // her: turned from rest to point at the work as its first group arrives
  function her(ax, ay) {
    if (S.count || !S.her) return
    const at = S.herAt || { x: 150, s: 0.62 }, p = pose({ x: at.x, s: at.s, dir: 1 })
    const u = eio(k01(S.herT0 ?? 0.4, 0.42)), rest = C.rig().rest.q.F, to = F.ik(p, 'F', ax, ay)
    p.armF = { a1: lerp(rest.a1, to.a1, u), a2: lerp(rest.a2, to.a2, u) }
    if (u > 0.45) p.handF = 'point'
    drawHer(g, p)
  }
  function ground() {
    if (S.count || !S.floor) return
    const [x0, x1] = S.floor, k = eo(k01(S.floorT0 ?? 0, 0.5))
    if (k <= 0) return
    g.save(); g.beginPath(); g.rect(x0 - 4, FY - 30, (x1 - x0 + 8) * k, 80); g.clip(); floor(g, x0, x1, FY, S.fade ?? 150); g.restore()
  }
  // every drawing call is a mark: it waits for its start, arrives, then stays
  const mk = (kind, fn) => (...a) => {
    const i = mi++, gi = grp
    if (S.count) { S.count.push(gi); return }
    if (S.record) { fn(...a); S.record.push([sd, mates, pms]); return }
    const link = kind === 'arrow' && a[1] && a[1].link && !S.links
    const shown = !link && (S.show === -1 || S.show === gi)
    const k = shown ? k01(S.sched[i]) : 0
    if (k <= 0) { [sd, mates, pms] = S.after[i]; return }
    if (k >= 1) { fn(...a); return }
    g.save(); enter(g, kind, k, a); fn(...a); g.restore()
  }
  return {
    shape: mk('shape', shape), path: mk('path', path), text: mk('text', text), title: mk('title', title), num: mk('num', num),
    figure: mk('figure', figure), arrow: mk('arrow', arrow), mark: mk('mark', mark), person: mk('person', person),
    her, ground, beat() { grp++ }, narrow: !!S.narrow,
  }
}

// ======================================================================== the pictures: one composition each
function card(R, x, y, w, h, o = {}) { R.shape(RR(x, y, w, h, o.r ?? 8), { tone: o.tone || 'paper', shadow: o.shadow !== false, half: o.half }) }
function rows(R, x, y, w, n, gap, o = {}) { for (let i = 0; i < n; i++) R.path([[x, y + i * gap], [x + w * (o.lens ? o.lens[i % o.lens.length] : 1), y + i * gap]], { lw: o.lw ?? 0.7, tone: o.tone }) }
// a note lying at an angle, with grey bars where its words would be
function note(R, cx, cy, w, h, deg) {
  R.shape(rot(RR(cx - w / 2, cy - h / 2, w, h, 6), cx, cy, deg), { tone: 'paper', shadow: true })
  ;[1, 0.65, 0.85].forEach((f, i) => { const y = cy - h / 2 + 22 + i * 15, x0 = cx - w / 2 + 14; R.path(rot([[x0, y], [x0 + (w - 28) * f, y]], cx, cy, deg), { lw: 0.7 }) })
}
function tick(R, x, y, s = 1) { R.path([[x - 11 * s, y], [x - 3 * s, y + 9 * s], [x + 12 * s, y - 10 * s]], { tone: 'accent', lw: 1.3 }) }
function cross(R, x, y, s = 1) { R.path([[x - 9 * s, y - 9 * s], [x + 9 * s, y + 9 * s]], { tone: 'hot', lw: 1.3 }); R.path([[x + 9 * s, y - 9 * s], [x - 9 * s, y + 9 * s]], { tone: 'hot', lw: 1.3 }) }
function hold(R, kind, x, y, kk) {
  const bh = 54 * kk
  if (kind === 'doc') { card(R, x + 4 * kk, y - bh * 0.84, 28 * kk, 36 * kk, { r: 2, shadow: false }); rows(R, x + 10 * kk, y - bh * 0.84 + 11 * kk, 16 * kk, 3, 8 * kk, { lw: 0.45 }) }
  if (kind === 'deck') for (let i = 2; i >= 0; i--) card(R, x + 6 * kk + i * 5, y - bh * 0.88 - i * 5, 32 * kk, 24 * kk, { r: 2, shadow: false })
}
function monitor(R, x, y, w, h, o = {}) { card(R, x, y, w, h, { r: 10, tone: o.tone }); R.path([[x + w / 2, y + h], [x + w / 2, y + h + 26]], { lw: 1.1 }); R.path([[x + w / 2 - 36, y + h + 27], [x + w / 2 + 36, y + h + 27]], { lw: 1.1 }) }
function play(R, cx, cy, s, o = {}) { R.shape([[cx - s * 0.42, cy - s * 0.55], [cx + s * 0.62, cy], [cx - s * 0.42, cy + s * 0.55]], { tone: o.dash ? null : 'main', dash: o.dash, lw: 0.75 }) }
function video(R, x, y, w, h, o = {}) { if (o.dash) R.shape(RR(x, y, w, h, 8), { tone: null, dash: true }); else card(R, x, y, w, h, { r: 8, half: o.half }); play(R, x + w / 2, y + h / 2, h * 0.38, o) }
function slide(R, x, y, w, h, n) { card(R, x, y, w, h, { r: 6 }); R.text(String(n), x + 16, y + 30, { size: 'small', align: 'left' }); rows(R, x + 16, y + 48, w - 32, 2, 13, { lens: [1, 0.6], lw: 0.6 }) }
function docPage(R, x, y, w, h, o = {}) { card(R, x, y, w, h, { r: 4, half: o.half }); R.shape(R4(x + 14, y + 16, w * 0.5, 12), { tone: 'main', line: false }); rows(R, x + 14, y + 48, w - 28, Math.floor((h - 62) / 20), 20, { lens: [1, 0.85, 0.95, 0.6, 0.9, 0.75, 0.8] }) }
function icon(R, kind, x, y) {
  if (kind === 'visit') { R.shape([[x - 25, y + 20], [x - 25, y - 4], [x, y - 25], [x + 25, y - 4], [x + 25, y + 20]], { tone: 'light', lw: 0.85 }); R.shape(R4(x - 7, y + 2, 14, 18), { tone: 'main', lw: 0.7 }) }
  if (kind === 'survey') { card(R, x - 20, y - 24, 40, 50, { r: 4, shadow: false }); R.shape(R4(x - 9, y - 30, 18, 9), { tone: 'main', lw: 0.7 }); for (let i = 0; i < 3; i++) { R.path([[x - 12, y - 8 + i * 13], [x - 8, y - 4 + i * 13], [x - 2, y - 12 + i * 13]], { lw: 0.7 }); R.path([[x + 3, y - 8 + i * 13], [x + 12, y - 8 + i * 13]], { lw: 0.6 }) } }
  if (kind === 'chat') { R.shape([[x - 12, y + 10], [x - 20, y + 26], [x - 1, y + 12]], { tone: 'light', lw: 0.85 }); R.shape(RR(x - 27, y - 21, 54, 35, 12), { tone: 'light', lw: 0.85 }); for (let i = 0; i < 3; i++) R.shape(EL(x - 12 + i * 12, y - 3, 3.4, 3.4, 12), { tone: 'main', line: false }) }
  if (kind === 'bars') { R.path([[x - 32, y + 27], [x + 32, y + 27]], { lw: 0.9 }); [[-24, 18], [-6, 36], [12, 27]].forEach(([dx, hh]) => R.shape(R4(x + dx, y + 27 - hh, 13, hh), { tone: 'main', lw: 0.7 })) }
  if (kind === 'sketch') { card(R, x - 32, y - 22, 46, 52, { r: 3, shadow: false }); card(R, x - 12, y - 30, 46, 52, { r: 3 }); R.path([[x - 4, y - 14], [x + 6, y - 20], [x + 14, y - 10], [x + 24, y - 16]], { lw: 0.7 }); R.path([[x - 4, y + 2], [x + 26, y + 2]], { lw: 0.6 }); R.path([[x - 4, y + 11], [x + 18, y + 11]], { lw: 0.6 }) }
  if (kind === 'check') { card(R, x - 24, y - 30, 48, 60, { r: 5 }); for (let i = 0; i < 3; i++) { R.path([[x - 14, y - 14 + i * 16], [x - 9, y - 9 + i * 16], [x - 2, y - 18 + i * 16]], { lw: 0.75, tone: 'accent' }); R.path([[x + 4, y - 14 + i * 16], [x + 16, y - 14 + i * 16]], { lw: 0.6 }) } }
  if (kind === 'line') { R.path([[x - 32, y - 30], [x - 32, y + 27], [x + 34, y + 27]], { lw: 0.9 }); R.path([[x - 25, y + 14], [x - 9, y + 2], [x + 5, y + 9], [x + 27, y - 19]], { tone: 'accent', lw: 1.1 }); [[-9, 2], [5, 9], [27, -19]].forEach(([dx, dy]) => R.shape(EL(x + dx, y + dy, 4, 4, 12), { tone: 'main', lw: 0.6 })) }
}

// R.beat() opens a group; an arrow with `link` runs from one group to the next, so it is left out when the groups are panels
const COMP = {
  situation(R) {
    R.ground()
    R.beat()
    R.title('Product management', 585, 116)
    for (let j = 0; j < 2; j++) for (let i = 0; i < 8; i++) R.person(375 + i * 60, 292 + j * 118, 0.8, { tone: 'mid' })
    R.text('Grew quickly to sixteen people', 585, 474)
    R.beat()
    R.title('Design', 1112, 116)
    ;[975, 1045, 1115].forEach(x => R.person(x, 352, 1.02, { tone: 'accent' }))
    ;[1185, 1250].forEach(x => R.person(x, 352, 1.02, { dash: true }))
    R.text('Three designers,\ntwo more indirectly', 1112, 414)
    R.text('Had not grown with it', 1112, 504, { size: 'small', tone: 'grey' })
    R.beat()
    // what was known about the users, in scattered notes (the paragraph's own words). A designer pulled across unrelated
    // areas stood here until 15 Dec 2026, when she said one designer did work on more than one area
    ;[[1496, 226, 108, 76, -9], [1622, 198, 100, 72, 6], [1752, 242, 110, 78, -4], [1560, 322, 102, 72, 8], [1700, 334, 108, 74, -6]]
      .forEach(([x, y, w, h, a]) => note(R, x, y, w, h, a))
    R.text('What we knew sat\nin scattered notes', 1637, 434)
    R.her(372, 262)
  },
  visible(R) {
    R.ground()
    R.beat()
    R.title('One tracker', 650, 116)
    ;[[350, 228], [398, 186], [446, 240]].forEach(([x, y]) => { card(R, x, y, 66, 46, { r: 6 }); rows(R, x + 12, y + 16, 40, 2, 12, { lens: [1, 0.6], lw: 0.6 }) })
    R.text('Every design\nrequest', 432, 354, { size: 'small' })
    R.arrow([[530, 268], [588, 268]], { fat: true })
    card(R, 598, 166, 226, 238)
    R.shape(R4(608, 176, 206, 22), { tone: 'main', line: false })
    R.shape(R4(608, 272, 206, 24), { tone: 'accent', line: false, half: 0.55 })
    rows(R, 618, 228, 186, 7, 22, { lens: [0.9, 0.7, 0.8, 0.6, 0.85, 0.5, 0.75] })
    R.beat()
    // each designer owned several areas: the designer for data access also led instrumentation (corrected 15 Dec 2026,
    // where this showed instrumentation crossed out)
    R.title('Several areas each', 1040, 116)
    R.shape(RR(980, 166, 120, 44, 22), { tone: 'light' }); R.text('Access', 1040, 197, { size: 'small' })
    R.shape(RR(940, 226, 200, 44, 22), { tone: 'light' }); R.text('Instrumentation', 1040, 257, { size: 'small' })
    R.person(1040, 398, 1.08, { tone: 'accent' })
    R.text('The designer for data access\nalso led instrumentation', 1040, 452, { size: 'small' })
    R.beat()
    icon(R, 'visit', 1262, 200); R.text('User visits', 1298, 210, { size: 'small', align: 'left' })
    icon(R, 'survey', 1262, 292); R.text('Eight surveys', 1298, 302, { size: 'small', align: 'left' })
    icon(R, 'chat', 1262, 384); R.text('Slack help channels', 1298, 394, { size: 'small', align: 'left' })
    ;[[1462, 206], [1488, 298], [1536, 390]].forEach(([x, y]) => R.path([[x, y], [1556, 318]], { lw: 0.8, dash: true }))
    card(R, 1576, 228, 40, 36, { r: 3, shadow: false }); card(R, 1620, 218, 40, 44, { r: 3, shadow: false }); card(R, 1658, 232, 34, 32, { r: 3, shadow: false })
    R.shape(R4(1562, 256, 140, 112), { tone: 'main', shadow: true }); R.shape(RR(1612, 296, 40, 13, 6), { tone: 'paper', lw: 0.7 })
    R.figure('2,890', 'notes', 1632, 446)
    R.text('One searchable research base', 1632, 522, { size: 'small' })
    R.arrow([[1710, 300], [1742, 300]])
    R.text('Query insights', 1820, 204, { size: 'small' })
    monitor(R, 1752, 226, 136, 96, { tone: 'paper' }); rows(R, 1768, 252, 104, 3, 20, { lens: [1, 0.7, 0.85], lw: 0.6 })
    tick(R, 1772, 398); R.text('Shipped\nin 2025', 1830, 396, { size: 'small' })
    R.her(350, 250)
  },
  upstream(R) {
    R.ground()
    R.beat()
    R.title('The strategy', 540, 116)
    docPage(R, 392, 168, 128, 170); docPage(R, 556, 168, 128, 170, { half: 0.6 })
    R.text('Access to data', 456, 378, { size: 'small' }); R.text('Collections', 620, 378, { size: 'small' })
    R.text('Settle the open\nquestions early', 538, 446)
    R.arrow([[714, 262], [778, 262]], { fat: true, link: true })
    R.beat()
    R.title('The designers worked from it', 935, 116)
    ;[845, 935, 1025].forEach(x => { R.person(x, 384, 1.06, { tone: 'accent', hold: 'doc' }); hold(R, 'doc', x, 384, 1.06) })
    R.person(1168, 384, 0.96, { tone: 'mid' }); R.person(1232, 384, 0.96, { tone: 'mid' }); R.person(1296, 384, 0.96, { dash: true })
    R.text('A partner team\nlost its designer', 1232, 446)
    R.arrow([[1340, 290], [1404, 290]], { link: true })
    R.beat()
    R.title('Tables and schemas', 1592, 116)
    monitor(R, 1426, 166, 330, 210)
    R.shape(R4(1440, 182, 302, 24), { tone: 'main', line: false })
    rows(R, 1452, 236, 278, 6, 22, { lw: 0.6 }); R.path([[1534, 210], [1534, 358]], { lw: 0.6 }); R.path([[1640, 210], [1640, 358]], { lw: 0.6 })
    R.text('Intuit’s developer portal', 1592, 470)
    tick(R, 1794, 184); R.text('Shipped', 1852, 194, { size: 'small' })
    R.her(392, 250)
  },
  practices(R) {
    R.ground()
    R.beat()
    const L = ['Size the\nproblem', 'Test rough\nconcepts', 'Sign off before\neach release', 'Measure\nafter launch'], IC = ['bars', 'sketch', 'check', 'line']
    if (!R.narrow) {
      const X = [432, 642, 852, 1062]
      X.forEach((x, i) => { R.num(i + 1, x, 152); icon(R, IC[i], x, 244); R.text(L[i], x, 324, { size: 'small' }); if (i < 3) R.arrow([[x + 50, 244], [X[i + 1] - 50, 244]]) })
      R.arrow([[1062, 388], [1062, 414], [432, 414], [432, 390]])
      R.text('Iterate', 747, 452, { size: 'small' })
      R.text('Check a problem before building,\nmeasure the outcome after shipping', 747, 496, { size: 'small' })
    } else {
      // the loop as a square, for a narrow column: one and two on top, round the square to three and four, and back up
      // to one, with Iterate in its middle; the sentence that says what the loop is for sits over it
      R.text('Check a problem before building,\nmeasure the outcome after shipping', 580, -34, { size: 'small' })
      const P = [[470, 50], [690, 50], [690, 310], [470, 310]]
      P.forEach(([x, y], i) => { R.num(i + 1, x, y); icon(R, IC[i], x, y + 92); R.text(L[i], x, y + 172, { size: 'small' }) })
      R.arrow([[512, 142], [648, 142]])
      R.arrow([[742, 142], [794, 142], [794, 402], [742, 402]])
      R.arrow([[648, 402], [512, 402]])
      R.arrow([[418, 402], [366, 402], [366, 142], [418, 142]])
      R.text('Iterate', 580, 284, { size: 'small' })
    }
    R.beat()
    R.title('The redesign of lineage', 1600, 116)
    R.shape(RR(1412, 168, 196, 124, 10), { tone: 'paper', shadow: true }); R.shape([[1392, 296], [1628, 296], [1648, 314], [1372, 314]], { tone: 'light', lw: 0.9 })
    R.text('</>', 1510, 246)
    R.text('Prototyped in code\nalongside the developers', 1768, 214, { size: 'small' })
    R.shape(R4(1412, 372, 470, 30), { tone: null, dash: true })
    R.shape(R4(1412, 372, 47, 30), { tone: 'accent', half: 0.7 })
    R.text('Development took 90% less time', 1647, 452)
    if (R.narrow) R.her(428, 150); else R.her(420, 230)
  },
  understood(R) {
    R.ground()
    R.beat()
    R.title('Decks', 520, 116)
    R.path([[440, 470], [472, 300]], { lw: 1.1 }); R.path([[600, 470], [568, 300]], { lw: 1.1 }); R.path([[520, 300], [520, 440]], { lw: 1.1 })
    card(R, 394, 164, 252, 146, { r: 6 })
    R.figure('Data 3.0', null, 520, 236, { px: 40 })
    rows(R, 452, 268, 136, 2, 18, { lens: [1, 0.7], lw: 0.6 })
    R.text('Decks that made the case', 520, 520)
    R.person(714, 470, 0.95, { tone: 'mid' }); R.text('Intuit’s COO', 714, 364, { size: 'small' })
    R.beat()
    R.title('Launch videos', 1012, 116)
    ;[790, 902, 1014].forEach((x, i) => video(R, x, 166, 100, 70, { half: i === 2 ? 0.55 : null }))
    R.text('A short AI-made video for each launch', 1012, 288, { size: 'small' })
    ;[846, 958, 1070].forEach(x => video(R, x, 318, 100, 70, { dash: true }))
    R.text('Engineering later copied the format', 1012, 440, { size: 'small' })
    R.beat()
    R.title('Walkthroughs', 1590, 116)
    monitor(R, 1268, 170, 164, 106); play(R, 1350, 223, 40)
    R.text('A walkthrough video', 1350, 352, { size: 'small' }); R.text('Before it arrived', 1350, 388, { size: 'small', tone: 'grey' })
    R.arrow([[1448, 222], [1508, 222]])
    ;[172, 214, 256].forEach(y => { R.shape(RR(1524, y, 88, 30, 6), { tone: 'light', lw: 0.85 }); R.path([[1612, y + 15], [1690, 229]], { lw: 0.8 }) })
    R.shape(RR(1694, 196, 178, 66, 12), { tone: 'accent', shadow: true }); R.text('The change', 1783, 239, { size: 'small' })
    R.text('Tools for requesting access,\nmerged into one', 1698, 338, { size: 'small' })
    R.her(392, 240)
  },
  promoted(R) {
    R.ground()
    R.beat()
    R.title('One six-slide format', 566, 116)
    for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) slide(R, 404 + i * 112, 168 + j * 94, 96, 76, j * 3 + i + 1)
    R.arrow([[762, 262], [842, 262]], { fat: true, link: true })
    R.beat()
    R.title('Each of them used it', 1066, 116)
    ;[956, 1066, 1176].forEach(x => { R.person(x, 392, 1.1, { tone: 'accent', hold: 'deck' }); hold(R, 'deck', x, 392, 1.1) })
    R.arrow([[1266, 262], [1346, 262]], { fat: true, link: true })
    R.beat()
    R.mark('Promoted', 1612, 292)
    R.her(404, 236)
  },
}

// what each picture shows, for a screen reader, in the tab's own words
export const LABELS = {
  situation: 'A drawing: product management grew quickly to sixteen people; design had not grown with it: three designers, and two more indirectly; what we knew about the platform’s users sat in scattered notes.',
  visible: 'A drawing: every design request in one tracker; several areas each, the designer for data access leading both access and instrumentation; user visits, eight surveys and Slack help channels in one searchable research base of 2,890 notes, and Query insights, shipped in 2025.',
  upstream: 'A drawing: the strategy, for access to data and for Collections, that settled the open questions early; the designers worked from it; screens for tables and schemas in Intuit’s developer portal, for a partner team that lost its designer, shipped.',
  practices: 'A drawing: a loop of four steps, size the problem, test rough concepts, sign off before each release and measure after launch, then iterate; the redesign of lineage, prototyped in code alongside the developers: development took 90% less time.',
  understood: 'A drawing: a deck on Data 3.0 for Intuit’s COO; a short AI-made video for each launch, whose format engineering later copied; a walkthrough video before the change that merged the tools for requesting access into one.',
  promoted: 'A drawing: one six-slide format, which each of the three designers used, and the word promoted.',
}
export const IDS = Object.keys(COMP)

// ---------------------------------------------------------------- the plan: every mark's group and start
const PLAN = {}
function plan(id, narrow) {
  const key = id + (narrow ? ':n' : '')
  if (PLAN[key]) return PLAN[key]
  const count = [], after = []
  COMP[id](renderer(null, { count, narrow }))
  COMP[id](renderer(scratch(), { record: after, narrow }))
  const groups = Math.max(...count) + 1, per = Array(groups).fill(0), seen = Array(groups).fill(0)
  count.forEach((gi) => { per[gi]++ })
  const stg = per.map((n) => Math.min(0.055, 0.75 / Math.max(1, n - 1)))
  const sched = count.map((gi) => GS(gi) + seen[gi]++ * stg[gi])
  const starts = Array.from({ length: groups }, (_, i) => (i ? GS(i) - 0.35 : 0))   // a panel's clock starts here
  const dur = Math.max(...sched) + D + 0.05
  return (PLAN[key] = { sched, after, groups, starts, dur })
}

// ---------------------------------------------------------------- where each panel is cut
// Each group is drawn alone, finished, at a quarter of its size, and its ink is measured; she is measured where she stands.
// `sheet`: the whole picture, as the mockups were. `two`: a panel a group, two to a row, she as on the sheet. `one`: a
// panel a group, one to a row, she a little smaller and nearer her work, so the first panel is not much wider than the rest.
const BOX = {}, MK = 0.25, MY0 = -160, MY1 = 760
function ink(draw) {
  const cv = document.createElement('canvas'); cv.width = W * MK; cv.height = (MY1 - MY0) * MK
  const g = cv.getContext('2d'); g.setTransform(MK, 0, 0, MK, 0, -MY0 * MK); draw(g)
  const d = g.getImageData(0, 0, cv.width, cv.height).data
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9
  for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3] > 14) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
  return x1 < 0 ? null : [x0 / MK, y0 / MK + MY0, (x1 + 1) / MK, (y1 + 1) / MK + MY0]
}
function measured(id, narrow, herAt) {
  const P = plan(id, narrow), base = { sched: P.sched, after: P.after, narrow, links: false }
  NOW = 99
  const groups = Array.from({ length: P.groups }, (_, i) => ink((g) => COMP[id](renderer(g, { ...base, show: i }))))
  const her = ink((g) => COMP[id](renderer(g, { ...base, show: -2, her: true, herAt, herT0: -9 })))
  return { groups, her }
}
const PAD = 22, FOOT = FY + 40
export function boxes(id, mode) {
  const key = id + ':' + mode
  if (BOX[key]) return BOX[key]
  let out
  if (mode === 'sheet') {
    const m = measured(id, false, null), top = Math.min(...m.groups.map((b) => b[1]), m.her[1])
    out = { boxes: [[0, Math.floor(top - 10), W, FOOT]], herAt: null }
  } else {
    let herAt = null
    if (mode === 'one') {   // she stands just clear of her work, at three quarters of her size
      const first = measured(id, true, null).groups[0]
      herAt = { x: Math.round(first[0] - 130), s: 0.46 }
    }
    const m = measured(id, true, herAt)
    const b = m.groups.map((g, i) => {
      const u = i === 0 ? [Math.min(g[0], m.her[0]), Math.min(g[1], m.her[1]), Math.max(g[2], m.her[2]), g[3]] : g
      return [Math.floor(u[0] - PAD), Math.floor(u[1] - 10), Math.ceil(u[2] + PAD), Math.max(FOOT, Math.ceil(u[3] + 14))]
    })
    out = { boxes: b, herAt }
  }
  return (BOX[key] = out)
}
export function duration(id, mode) { return plan(id, mode !== 'sheet').dur }
export function starts(id, mode) { return plan(id, mode !== 'sheet').starts }

// draw a picture, or one of its panels, at time t into a canvas sized to it; `top` and `foot` let a row of panels share
// their floor line
export function paint(cv, id, t, mode = 'sheet', panel = -1, foot = 0) {
  const narrow = mode !== 'sheet', P = plan(id, narrow), L = boxes(id, mode)
  const [x0, y0, x1, y1b] = L.boxes[Math.max(0, panel)], y1 = Math.max(y1b, foot), k = cv.width / (x1 - x0)
  const g = cv.getContext('2d')
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height)
  g.save(); g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k)
  g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip()
  NOW = t; T.setClock(0)
  const S = panel < 0
    ? { sched: P.sched, after: P.after, show: -1, her: true, herAt: null, herT0: 0.4, floor: [24, W - 24], floorT0: 0, links: true, narrow: false }
    : { sched: P.sched, after: P.after, show: panel, her: panel === 0, herAt: L.herAt, herT0: 0.4, floor: [x0 + 6, x1 - 6], floorT0: P.starts[panel], fade: 90, links: false, narrow: true }
  COMP[id](renderer(g, S))
  g.restore()
}
// a box's size in units
export const size = (b, foot = 0) => [b[2] - b[0], Math.max(b[3], foot) - b[1]]
