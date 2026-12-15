// Intro film for the top of the portfolio homepage, in the Mid-century Cartoon style (TREATMENT.md).
// Silent: every line of her script is a caption card, paced for reading (tools/timing.py writes timing.js).
// Her brief (20 Nov 2026) fixes the palette, type, presenter, the ten scenes and the ending.
import { PAL, REG, setClock, shape, shape as shapeAt, ink, plane, text, measure, star, sparkle, arrow, pat, hash,
  ellipse, rrect, rect, spline, path, clamp, lerp, seg, ss, eo, eio, back, twos, TAU } from './engine/toon.js';
import { drawOwner, drawHand, armJoints, toScreen } from './engine/chars.js';
import { TIMING } from './timing.js';

export const W = 1920, H = 1080;

// ---------------------------------------------------------------- the brief's palette, nothing else
const INK = '#141414', PAPER = '#FFFFFF', BLUE = '#1F4A8A', BAND = '#EFF5FF', SKY = '#DFEAFE', FAR = '#E8F1FF',
  MARGIN = '#F5F5F5', RULE = '#E5E5E5', GRAPH = '#5F5F5B';
const SKIN = '#B47F5C';   // her skin: the one colour the palette does not name
Object.assign(PAL, { ink: INK, inkSoft: GRAPH, white: PAPER, paper: PAPER, paperD: RULE, paperDD: GRAPH,
  top: INK, topD: INK, fold: GRAPH, band: INK, hair: INK, trousers: GRAPH, glove: PAPER,
  skin: SKIN, skinD: SKIN, pink: SKIN, coral: BLUE, coralD: INK, coralL: INK });
REG.dx = 5; REG.dy = 4;

// ---------------------------------------------------------------- the timeline (all of it from timing.js)
const S = TIMING.scenes, CAPS = TIMING.caps, ORDER = TIMING.order;   // ORDER: the scenes in this cut
export const DUR = TIMING.dur;
const SHORT = TIMING.cut === 'short';   // under a minute: scenes 1, 5, 6 and 10 (tools/timing.py)
const PART = SHORT ? { 4: 1, 5: 2 } : { 3: 1, 4: 2, 5: 3 }, PARTS = SHORT ? 2 : 3;   // scene index -> part number
const HOLD = CAPS[CAPS.length - 1][1] + 0.15;      // from here to the end the picture is dead still
const C = n => { if (!(n in TIMING.cues)) throw new Error('no cue ' + n); return TIMING.cues[n] ?? 1e9; };   // null: its line is cut
const st = i => S[i][0], en = i => S[i][0] + S[i][1];
const tw = T => twos(T);
const pop = (T, t0, d = 0.26) => back(seg(T, t0, t0 + d), 1.9);
const gone = (T, t0, d = 0.2) => 1 - ss(seg(T, t0, t0 + d));
let FROZEN = false;
export const TRANSCRIPT = CAPS.map(c => c[2]).join(' ');

// ---------------------------------------------------------------- rooms
const FLOOR = 790;
function room(ctx, wall, floor, seed = 11) {
  ctx.fillStyle = wall; ctx.fillRect(0, 0, W, H);
  plane(ctx, rect(0, FLOOR, W, H - FLOOR), floor, { grain: 0.2 });
  ink(ctx, [[-10, FLOOR], [W + 10, FLOOR]], 4, { seed, breaks: 0.22 });
}
const blueRoom = ctx => room(ctx, BAND, SKY), greyRoom = ctx => room(ctx, MARGIN, RULE, 12);
const flat = (ctx, x, y, rx, ry = 10) => plane(ctx, ellipse(x, y, rx, ry, 30), RULE, { grain: 0 });

// ---------------------------------------------------------------- type: Mulish for words, Spartan for numerals, Plex for years
const YEAR = /^(19|20)\d\d[:,.]?$/;
function runs(str, px, onTag) {
  return str.split(' ').map(w => YEAR.test(w) ? { w, font: `500 ${Math.round(px * 0.9)}px Plex`, fill: INK, track: 2 }
    : /\d/.test(w) ? { w, font: `700 ${Math.round(px * 1.08)}px Spartan`, fill: onTag ? BLUE : INK }
    : { w, font: `600 ${px}px Mulish`, fill: INK });
}
function layout(ctx, str, px, maxW, onTag = false) {
  const R = runs(str, px, onTag), sp = measure(ctx, ' ', `600 ${px}px Mulish`);
  for (const r of R) r.wd = measure(ctx, r.w, r.font, r.track || 0);
  const lines = []; let cur = [], cw = 0;
  for (const r of R) {
    const add = (cur.length ? sp : 0) + r.wd;
    if (cur.length && cw + add > maxW) { lines.push({ runs: cur, w: cw }); cur = [r]; cw = r.wd; } else { cur.push(r); cw += add; }
  }
  if (cur.length) lines.push({ runs: cur, w: cw });
  return { lines, sp, px, w: Math.max(...lines.map(l => l.w)) };
}
function drawLayout(ctx, L, x, y, align = 'left', lh = 1.24) {
  L.lines.forEach((ln, i) => {
    let cx = align === 'center' ? x - ln.w / 2 : x;
    for (const r of ln.runs) { text(ctx, r.w, cx, y + i * L.px * lh, { font: r.font, fill: r.fill, track: r.track || 0 }); cx += r.wd + L.sp; }
  });
}

// ---------------------------------------------------------------- captions: every line of the script, one clause a card
let CAP = 1;
export function setCaptionScale(k) { CAP = clamp(k, 1, 2.6); }
function caption(ctx, T) {
  const i = CAPS.findIndex(([a, b]) => T >= a && T < b); if (i < 0) return;
  const [t0, t1, str] = CAPS[i];
  const joinIn = i > 0 && Math.abs(CAPS[i - 1][1] - t0) < 0.05, joinOut = i + 1 < CAPS.length && Math.abs(CAPS[i + 1][0] - t1) < 0.05;
  const a = Math.min(joinIn ? 1 : ss(seg(T, t0, t0 + 0.2)), joinOut ? 1 : 1 - ss(seg(T, t1 - 0.2, t1)));
  const px = Math.round(40 * CAP), L = layout(ctx, str, px, CAP > 1 ? 1640 : 1420);
  const w = L.w + 150, h = 40 + L.lines.length * px * 1.24, x = W / 2 - w / 2, y = H - 40 - h;
  ctx.save(); ctx.globalAlpha = a;
  shape(ctx, rrect(x, y, w, h, 16), { fill: PAPER, line: 3.2, seed: 901, grain: 0.06, breaks: 0.06, off: [5, 5] });
  star(ctx, x + 40, y + h / 2, 13, { n: 8, inner: 0.42, fill: INK, off: [0, 0] });
  star(ctx, x + w - 40, y + h / 2, 13, { n: 8, inner: 0.42, fill: INK, off: [0, 0] });
  drawLayout(ctx, L, W / 2, y + 20 + px * 0.95, 'center');
  ctx.restore();
}

// ---------------------------------------------------------------- on-screen text
function tag(ctx, T, t0, str, x, y, o = {}) {
  let k = pop(T, t0); if (o.until != null) k *= gone(T, o.until); if (k <= 0.001) return null;
  const px = o.px || 32, L = layout(ctx, str, px, o.maxW || 520, true);
  const w = L.w + 90, h = 32 + L.lines.length * px * 1.24;
  const X = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
  ctx.save(); ctx.translate(X + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-(X + w / 2), -(y + h / 2));
  shape(ctx, rrect(X, y, w, h, 14), { fill: PAPER, line: 3.4, seed: o.seed || 710, grain: 0.06, off: [6, 5] });
  star(ctx, X + 36, y + h / 2, 13, { n: 8, inner: 0.42, fill: INK, off: [0, 0] });
  drawLayout(ctx, L, X + 62, y + 16 + px * 0.95);
  ctx.restore();
  return { x: X, y, w, h };
}
function plate(ctx, T, t0, str, x, y, px = 30, align = 'left') {
  const k = pop(T, t0); if (k <= 0) return;
  const L = layout(ctx, str, px, 1400), w = L.w + 56, h = 26 + px * 1.24 * L.lines.length, X = align === 'center' ? x - w / 2 : x;
  ctx.save(); ctx.translate(X + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-(X + w / 2), -(y + h / 2));
  shape(ctx, rrect(X, y, w, h, 10), { fill: PAPER, line: 3, seed: 720, grain: 0.05, off: [5, 4] });
  drawLayout(ctx, L, X + 28, y + 13 + px * 0.95);
  ctx.restore();
}
function title(ctx, T, t0, str, x, y, px = 72, o = {}) {
  const k = pop(T, t0, 0.3); if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  text(ctx, str, 0, 0, { font: `700 ${px}px Spartan`, fill: INK, plate: o.plate ?? SKY, off: [5, 4], align: o.align || 'left' });
  ctx.restore();
}
// "PART n OF 3" (OF 2 in the short cut) and the part's name, slid in from the left on twos
function header(ctx, T, t0, n, name, dx = 0, dy = 0) {
  const k = eo(seg(tw(T), t0, t0 + 0.4)); if (k <= 0) return;
  ctx.save(); ctx.translate(lerp(-760, 0, k) + dx, dy);
  shape(ctx, ellipse(132, 128, 46, 46, 40), { fill: INK, line: 0, off: [0, 0], grain: 0.15 });
  text(ctx, String(n), 132, 147, { font: '700 54px Spartan', fill: PAPER, align: 'center' });
  text(ctx, `PART ${n} OF ${PARTS}`, 202, 110, { font: '500 24px Plex', fill: GRAPH, track: 4 });
  text(ctx, name, 200, 164, { font: '700 52px Spartan', fill: INK, plate: SKY, off: [4, 4] });
  ctx.restore();
}
// the numbered door into a part: a paper star rim, an ink disc, a paper numeral
function medallion(ctx, T, t0, x, y, n, r = 92) {
  const k = pop(T, t0, 0.24); if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate((1 - k) * 0.4);
  star(ctx, 0, 0, r * 1.22, { n: 16, inner: 0.84, fill: PAPER, line: 4, off: [5, 5] });
  shape(ctx, ellipse(0, 0, r, r, 64), { fill: INK, line: 0, off: [0, 0], grain: 0.15 });
  text(ctx, String(n), 0, r * 0.37, { font: `700 ${Math.round(r * 1.05)}px Spartan`, fill: PAPER, align: 'center' });
  ctx.restore();
}
// a round call-out (Sky Wash Far) with a pointed tail toward `tail`; inner() draws inside it, clipped
function callout(ctx, cx, cy, r, k, tail, inner) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-cx, -cy);
  if (tail) { const a = Math.atan2(tail[1] - cy, tail[0] - cx), w = 0.2;
    shape(ctx, [[cx + Math.cos(a - w) * r * 0.95, cy + Math.sin(a - w) * r * 0.95], tail, [cx + Math.cos(a + w) * r * 0.95, cy + Math.sin(a + w) * r * 0.95]], { fill: FAR, line: 3.6, seed: 760, grain: 0, off: [0, 0] }); }
  shape(ctx, ellipse(cx, cy, r, r, 90), { fill: FAR, line: 4.4, seed: 761, grain: 0.06, off: [0, 0] });
  if (inner) { ctx.save(); path(ctx, ellipse(cx, cy, r - 3, r - 3, 90)); ctx.clip(); inner(ctx); ctx.restore(); }
  ctx.restore();
}

// ---------------------------------------------------------------- her
// still body; arms, hands, eyes and mouth move. The mouth moves while a caption is up: the words are hers.
const SH = { q: { F: [40, -384], B: [-36, -386] }, front: { F: [46, -384], B: [-46, -384] } };
const REST = { q: { F: { a1: 1.3, a2: 1.52 }, B: { a1: 1.86, a2: 1.7 } }, front: { F: { a1: 1.36, a2: 1.5 }, B: { a1: 1.78, a2: 1.64 } } };
const talking = T => CAPS.some(([a, b]) => T >= a + 0.1 && T < b - 0.15);
function kanchi(ctx, T, p) {
  const s = p.s ?? 1, d = p.dir ?? 1, f = Math.floor(T * 12 + 1e-6);
  const blink = !FROZEN && (tw(T) % 4.1) > 3.96 ? 1 : 0;
  const talk = !FROZEN && p.talk !== false && talking(T) && hash(Math.floor(f / 2), 7) > 0.45;
  flat(ctx, p.x + 6 * d * s, (p.y ?? FLOOR) + 2, 92 * s, 11 * s);
  drawOwner(ctx, { view: 'q', y: FLOOR, blink, shadow: false, ...p, face: p.face || (talk ? 'talk' : 'smile') }, T);
}
// two-bone reach: arm angles that put her wrist at screen (X, Y); elbow below the line, or above it with up
function ik(p, which, X, Y, up = false) {
  const s = p.s ?? 1, d = p.dir ?? 1, sh = SH[p.view || 'q'][which];
  const lx = (X - p.x) / (s * d), ly = (Y - (p.y ?? FLOOR)) / s;
  const dx = lx - sh[0], dy = ly - sh[1], D = clamp(Math.hypot(dx, dy), 9, 191.5);
  const base = Math.atan2(dy, dx), ang = Math.acos(clamp((100 * 100 + D * D - 92 * 92) / (200 * D), -1, 1));
  const a1 = base + (up ? -ang : ang), ex = sh[0] + Math.cos(a1) * 100, ey = sh[1] + Math.sin(a1) * 100;
  return { a1, a2: Math.atan2(ly - ey, lx - ex) };
}
// arm keyframes [[time, {a1, a2}], ...], held on twos and eased between keys
function keys(T, K) {
  const t = tw(T);
  if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const u = eio(seg(t, K[i - 1][0], K[i][0])), a = K[i - 1][1], b = K[i][1]; return { a1: lerp(a.a1, b.a1, u), a2: lerp(a.a2, b.a2, u) }; }
  return K[K.length - 1][1];
}

// ---------------------------------------------------------------- the platform: always this one Ledger Blue console
// (x, y) is the floor under its middle, s its scale; o.screen(ctx, [x, y, w, h]) draws inside the screen (local units, clipped)
function konsole(ctx, x, y, s = 1, o = {}) {
  const lw = 3.8 / s * clamp(s, 0.8, 1.6), rk = clamp(s, 0.8, 1.6) / s, gk = Math.min(1, 1.6 / s);
  const shape = (c, pts, q) => shapeAt(c, pts, { regK: rk, ...q, grain: (q.grain ?? 0.35) * gk });
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (o.shadow !== false) plane(ctx, ellipse(0, 2, 320, 16, 30), RULE, { grain: 0 });
  for (const d of [-1, 1]) shape(ctx, [[d * 238, -100], [d * 198, -100], [d * 214, 0], [d * 240, 0]], { fill: INK, line: 0, seed: 200 + d, grain: 0.1, off: [0, 0] });
  shape(ctx, rrect(-280, -300, 560, 212, 18), { fill: BLUE, line: lw, seed: 203, grain: 0.3 });
  [-196, -124, -52].forEach((dx, i) => { shape(ctx, ellipse(dx, -196, 24, 24, 24), { fill: PAPER, line: lw * 0.85, seed: 205 + i, grain: 0.04 });
    ink(ctx, [[dx, -196], [dx + Math.cos(-1.2 + i) * 16, -196 + Math.sin(-1.2 + i) * 16]], lw * 0.8, { seed: 209 + i, taper: false }); });
  for (let i = 0; i < 5; i++) ink(ctx, [[40, -250 + i * 26], [232, -250 + i * 26]], lw * 0.8, { seed: 212 + i, taper: false, breaks: 0.1 });
  shape(ctx, rrect(-262, -122, 524, 22, 6), { fill: INK, line: 0, seed: 218, grain: 0.1, off: [0, 0] });
  shape(ctx, rrect(-240, -584, 480, 256, 40), { fill: BLUE, line: lw, seed: 220, grain: 0.3 });
  const scr = rrect(-202, -554, 404, 194, 30);
  shape(ctx, scr, { fill: o.dark ? INK : FAR, line: lw, seed: 221, grain: 0.04, off: [0, 0] });
  if (o.screen) { ctx.save(); path(ctx, scr); ctx.clip(); o.screen(ctx, [-202, -554, 404, 194]); ctx.restore(); }
  shape(ctx, [[-300, -300], [300, -300], [272, -346], [-272, -346]], { fill: BLUE, line: lw, seed: 224, grain: 0.3 });
  if (o.keys !== false) for (let r = 0; r < 2; r++) for (let c = 0; c < 11; c++)
    shape(ctx, rrect(-236 + c * 43 + r * 8, -337 + r * 19, 34, 13, 4), { fill: PAPER, line: lw * 0.55, seed: 230 + r * 11 + c, grain: 0, off: [2, 2] });
  ctx.restore();
  return { x, y, s, scr: [x - 202 * s, y - 554 * s, 404 * s, 194 * s], ledge: y - 346 * s };
}
// a search bar and result rows: grey bars where a screen would have words
function screenRows(g, [x, y, w, h], n = 3, k = 1) {
  const p = 22 * k;
  shape(g, rrect(x + p, y + p, w - 2 * p, 30 * k, 15 * k), { fill: PAPER, line: 2.6 * Math.max(k, 0.7), seed: 240, grain: 0, off: [0, 0] });
  for (let i = 0; i < n; i++) shape(g, rrect(x + p, y + p + 44 * k + i * 30 * k, (w - 2 * p) * [0.86, 0.62, 0.74][i % 3], 16 * k, 8 * k), { fill: RULE, line: 0, seed: 241 + i, grain: 0, off: [0, 0] });
}

// ---------------------------------------------------------------- small generic people: graphite pictograms, no face
function figure(ctx, x, y, s, o = {}) {
  const sd = o.seed || 300;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir ?? 1), s);
  if (o.shadow !== false) plane(ctx, ellipse(4, 2, 52, 8, 20), RULE, { grain: 0 });
  shape(ctx, [[-22, -128], [22, -128], [18, -6], [-18, -6]], { fill: GRAPH, line: 3.4, seed: sd, grain: 0.15, breaks: 0.1 });
  ink(ctx, [[0, -104], [0, -8]], 3, { seed: sd + 1, taper: false });
  shape(ctx, spline([[-32, -126], [-27, -206], [27, -206], [32, -126]], true, 4), { fill: GRAPH, line: 3.4, seed: sd + 2, grain: 0.15, breaks: 0.1 });
  shape(ctx, ellipse(0, -238, 25, 27, 28), { fill: GRAPH, line: 3.4, seed: sd + 3, grain: 0.1, breaks: 0.1 });
  ctx.restore();
}

// ================================================================ scenes. Each draws at absolute time T and returns its iris focus.

// 1. Who I am: beside the console, a slow push in; on "6,600" her open hand presents it
function users(g, T, t0) {
  const cx = 1640, cy = 320;
  shape(g, rrect(cx - 100, cy - 206, 200, 104, 22), { fill: BLUE, line: 3.4, seed: 770, grain: 0.2 });
  shape(g, rrect(cx - 84, cy - 194, 168, 80, 16), { fill: PAPER, line: 3, seed: 771, grain: 0, off: [0, 0] });
  screenRows(g, [cx - 84, cy - 194, 168, 80], 2, 0.45);
  // two rows, so no two labels share a line side by side
  [['Analysts', -160, 20], ['Data scientists', -58, 82], ['Engineers', 52, 20], ['Marketers', 150, 82]].forEach(([l, dx, dy], i) => {
    const k = pop(T, t0 + i * 0.2); if (k <= 0) return;
    g.save(); g.translate(cx + dx, cy + dy); g.scale(k, k);
    figure(g, 0, 0, 0.42, { seed: 340 + i * 5, dir: dx < 0 ? 1 : -1, shadow: false });
    text(g, l, 0, 28, { font: '600 21px Mulish', fill: GRAPH, align: 'center' });
    g.restore();
  });
}
function s1(ctx, T) {
  blueRoom(ctx);
  const z = lerp(1, 1.04, ss(seg(T, st(0), en(0))));
  ctx.save(); ctx.translate(1150, 470); ctx.scale(z, z); ctx.translate(-1150, -470);
  konsole(ctx, 1100, FLOOR, 1, { screen: (g, r) => screenRows(g, r, 3) });
  const g0 = C('s1.gesture'), tu = C('s1.users'), P = { x: 560, s: 0.95 }, open = ik(P, 'F', 742, 516);
  P.armF = keys(T, [[g0 - 0.5, REST.q.F], [g0, open]]); P.handF = 'open';
  kanchi(ctx, T, P);
  title(ctx, T, C('s1.hi'), "Hi, I'm Kanchi.", 90, 130, 72);
  plate(ctx, T, C('s1.leader'), 'Product Design Manager and Principal Designer', 90, 158);
  callout(ctx, 1640, 320, 240, pop(T, tu + 0.5, 0.3), [1312, 336], g => users(g, T, tu + 0.75));
  tag(ctx, T, tu + 0.2, 'About 6,600 people use it every month', 1396, 606, { maxW: 390 });
  if (SHORT) medallion(ctx, T, en(0) - 1.2, 1100, 333, PART[4], 80);   // the door into part 1, on the console's screen
  ctx.restore();
  return [1150 + (1100 - 1150) * z, 470 + (333 - 470) * z];
}

// 2. Why it matters: file drawers edge to edge; a queue that cannot start
let WALL = null;
function drawerWall(ctx) {
  if (!WALL) {
    WALL = new OffscreenCanvas(W, FLOOR + 4); const g = WALL.getContext('2d');
    g.fillStyle = BAND; g.fillRect(0, 0, W, FLOOR + 4);
    for (let r = 0; r < 10; r++) for (let c = 0; c < 17; c++) {
      const x = c * 124 - 40, y = 22 + r * 72;
      shape(g, rrect(x, y, 116, 64, 6), { fill: MARGIN, line: 2.6, seed: 500 + r * 31 + c, grain: 0.12, off: [3, 3], breaks: 0.12 });
      shape(g, rrect(x + 38, y + 12, 40, 16, 3), { fill: PAPER, line: 1.8, seed: 900 + r * 31 + c, grain: 0, off: [0, 0] });
      shape(g, rrect(x + 44, y + 38, 28, 9, 4), { fill: GRAPH, line: 0, seed: 1300 + r * 31 + c, grain: 0, off: [0, 0] });
    }
  }
  ctx.drawImage(WALL, 0, 0);
}
// a tent card on the console's ledge; at tf her hand turns it round to "Please wait"
function sign(ctx, x, y, T, tf) {
  const u = seg(tw(T), tf, tf + 0.34), sx = Math.max(0.06, Math.abs(Math.cos(u * Math.PI))), turned = u > 0.5;
  ctx.save(); ctx.translate(x, y); ctx.scale(sx, 1);
  shape(ctx, [[-80, 0], [80, 0], [72, -60], [-72, -60]], { fill: PAPER, line: 3.2, seed: 540, grain: 0.04, off: [3, 3] });
  if (turned) text(ctx, 'Please wait', 0, -21, { font: '600 23px Mulish', fill: INK, align: 'center' });
  ctx.restore();
}
// a sheet held at the chest; stamp 0..1 is the question mark landing on it
function sheet(ctx, x, y, k, label, stamp) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-0.03);
  shape(ctx, rrect(-88, -54, 176, 108, 6), { fill: PAPER, line: 3.2, seed: 562, grain: 0.04, off: [4, 4] });
  [-88, 88].forEach((hx, i) => shape(ctx, ellipse(hx, 14, 12, 15, 16), { fill: GRAPH, line: 3, seed: 564 + i, grain: 0, off: [0, 0] }));
  const L = layout(ctx, label, 25, 146);
  drawLayout(ctx, L, 0, L.lines.length === 1 ? 9 : -7, 'center', 1.18);
  if (stamp > 0) { const z = lerp(1.9, 1, clamp(stamp, 0, 1.2));
    ctx.save(); ctx.translate(64, -44); ctx.scale(z, z); ctx.rotate(0.18);
    shape(ctx, ellipse(0, 0, 31, 31, 30), { fill: PAPER, line: 4.6, seed: 563, grain: 0, off: [0, 0] });
    text(ctx, '?', 0, 16, { font: '700 46px Spartan', fill: INK, align: 'center' }); ctx.restore(); }
  ctx.restore();
}
const SHEETS = ['Product decision', 'Marketing campaign', 'AI model'];
function s2(ctx, T) {
  blueRoom(ctx); drawerWall(ctx);
  ink(ctx, [[-10, FLOOR], [W + 10, FLOOR]], 4, { seed: 13, breaks: 0.22 });
  const K = konsole(ctx, 820, FLOOR, 1);
  const tf = C('s2.stalls'), P = { x: 400 }, hold = ik(P, 'F', 588, 404);
  P.armF = keys(T, [[tf - 0.55, REST.q.F], [tf - 0.06, hold], [tf + 0.5, hold], [tf + 1.05, REST.q.F]]); P.handF = 'flat';
  sign(ctx, 606, K.ledge, T, tf);
  kanchi(ctx, T, P);
  const cue = [C('s2.decision'), C('s2.campaign'), C('s2.model')];
  [1252, 1452, 1652].forEach((fx, i) => {
    const t0 = st(1) + 0.3 + i * 0.4, u = clamp((tw(T) - t0) / 1.5);
    const x = lerp(2060 + i * 90, fx, eo(u)), bob = u > 0 && u < 1 ? Math.abs(Math.sin(tw(T) * 10 + i * 2)) * 9 : 0;
    figure(ctx, x, FLOOR - bob, 0.95, { dir: -1, seed: 320 + i * 7 });
    const ks = pop(T, cue[i]);
    if (ks > 0) sheet(ctx, x - 8, FLOOR - 138 - bob, ks, SHEETS[i], i === 2 ? pop(T, C('s2.wrong'), 0.2) : 0);
  });
  tag(ctx, T, C('s2.tables'), '320,000 tables', 560, 104, { px: 36 });
  return [820, 333];
}

// 3. The result: a calendar that flips by itself, a stopwatch she stops on "under 4 minutes"
function calendar(ctx, cx, top, T, t0, t1) {
  const P = 0.42, e = clamp(tw(T) - t0, 0, t1 - t0), n = Math.floor(e / P), u = T > t0 && T < t1 ? (e % P) / P : 0;
  const page = day => {
    shape(ctx, rect(cx - 130, top, 260, 290), { fill: PAPER, line: 3.4, seed: 640 + (day % 5), grain: 0.04, off: [4, 4] });
    shape(ctx, rect(cx - 130, top, 260, 56), { fill: INK, line: 0, seed: 646, grain: 0.1, off: [0, 0] });
    for (let i = 0; i < 20; i++) shape(ctx, rrect(cx - 112 + (i % 5) * 46, top + 76 + Math.floor(i / 5) * 50, 36, 38, 5), { fill: i === day % 20 ? GRAPH : RULE, line: 0, seed: 650 + i, grain: 0, off: [0, 0] });
  };
  for (const o of [10, 5]) shape(ctx, rect(cx - 130 + o, top + o, 260, 290), { fill: PAPER, line: 3, seed: 660 + o, grain: 0.04, off: [0, 0] });
  page(n + 1);
  if (u > 0) { ctx.save(); ctx.translate(cx, top); ctx.scale(1, 1 - ss(u)); ctx.rotate(-0.08 * u); ctx.translate(-cx, -top); page(n); ctx.restore(); }
  [-74, 74].forEach((dx, i) => ink(ctx, ellipse(cx + dx, top + 2, 12, 20, 20, Math.PI, TAU), 6, { seed: 670 + i }));
}
// a stopwatch; its button sits at angle btn (from twelve o'clock, clockwise) and press 0..1 pushes it in
function stopwatch(ctx, cx, cy, r, ang, press, btn = Math.PI / 2) {
  ink(ctx, ellipse(cx, cy - r - 46, 24, 18, 30), 7, { closed: true, seed: 600 });
  shape(ctx, rrect(cx - 17, cy - r - 32, 34, 36, 6), { fill: INK, line: 0, seed: 601, grain: 0.1, off: [0, 0] });
  const bd = r + 20 - press * 9;
  ctx.save(); ctx.translate(cx + Math.sin(btn) * bd, cy - Math.cos(btn) * bd); ctx.rotate(btn);
  shape(ctx, rrect(-15, -18, 30, 32, 5), { fill: INK, line: 0, seed: 602, off: [0, 0], grain: 0.1 }); ctx.restore();
  shape(ctx, ellipse(cx, cy, r + 15, r + 15, 72), { fill: INK, line: 0, seed: 603, grain: 0.12, off: [0, 0] });
  shape(ctx, ellipse(cx, cy, r, r, 72), { fill: PAPER, line: 3, seed: 604, grain: 0.03 });
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12;
    ink(ctx, [[cx + Math.sin(a) * r * 0.79, cy - Math.cos(a) * r * 0.79], [cx + Math.sin(a) * r * 0.92, cy - Math.cos(a) * r * 0.92]], i % 3 ? 3 : 6, { seed: 610 + i, taper: false }); }
  ink(ctx, [[cx - Math.sin(ang) * r * 0.16, cy + Math.cos(ang) * r * 0.16], [cx + Math.sin(ang) * r * 0.78, cy - Math.cos(ang) * r * 0.78]], 7, { seed: 630, taper: true });
  shape(ctx, ellipse(cx, cy, 12, 12, 16), { fill: INK, line: 0, off: [0, 0], grain: 0 });
}
function s3(ctx, T) {
  ctx.fillStyle = MARGIN; ctx.fillRect(0, 0, 960, H); ctx.fillStyle = BAND; ctx.fillRect(960, 0, 960, H);
  plane(ctx, rect(0, FLOOR, 960, H - FLOOR), RULE, { grain: 0.2 }); plane(ctx, rect(960, FLOOR, 960, H - FLOOR), SKY, { grain: 0.2 });
  ink(ctx, [[-10, FLOOR], [W + 10, FLOOR]], 4, { seed: 14, breaks: 0.22 });
  ink(ctx, [[960, -10], [960, H + 10]], 5, { seed: 15, breaks: 0.08 });
  const tm = C('s3.minutes'), t0 = st(2) + 0.5;
  calendar(ctx, 480, 214, T, t0, tm);
  stopwatch(ctx, 1340, 470, 130, clamp(tw(T) - t0, 0, tm - t0) * TAU / 1.25, T > tm - 0.04 && T < tm + 0.3 ? 1 : 0);
  const P = { x: 1700, dir: -1 }, aim = ik(P, 'F', 1564, 466), push = ik(P, 'F', 1555, 466);
  P.armF = keys(T, [[tm - 0.55, REST.q.F], [tm - 0.08, aim], [tm, push], [tm + 0.3, aim], [tm + 0.95, REST.q.F]]); P.handF = 'point';
  kanchi(ctx, T, P);
  plate(ctx, T, t0, 'Time to find the right data, get access to it, and explore it', 960, 54, 30, 'center');
  tag(ctx, T, C('s3.days'), '2021: 45 days', 300, 604, { px: 36 });
  tag(ctx, T, tm + 0.1, '2026: under 4 minutes', 1040, 688, { px: 36 });
  medallion(ctx, T, en(2) - 1.2, 1340, 470, 1);
  return [1340, 470];
}

// small helpers shared by the later scenes
const bar = (ctx, x, y, w, h, fill, seed) => shape(ctx, rrect(x, y, w, h, h / 2), { fill, line: 0, seed, grain: 0, off: [0, 0] });
const handAt = P => { const p = { view: 'q', y: FLOOR, s: 1, dir: 1, ...P }; return toScreen(p, armJoints(p, 'F').ha); };

// 4. Part 1, where I started: a terminal, a graduation cap, then a 1950s TV whose chart she lights up
function deskTerminal(ctx, cx, T, t0) {
  for (const d of [-1, 1]) shape(ctx, [[cx + d * 226, 520], [cx + d * 204, 520], [cx + d * 212, FLOOR], [cx + d * 228, FLOOR]], { fill: INK, line: 0, seed: 800 + d, off: [0, 0], grain: 0.1 });
  shape(ctx, rect(cx - 250, 496, 500, 28), { fill: PAPER, line: 3.6, seed: 802, grain: 0.06 });
  shape(ctx, rrect(cx - 180, 214, 360, 262, 30), { fill: PAPER, line: 4, seed: 803, grain: 0.06 });
  shape(ctx, rrect(cx - 148, 242, 296, 190, 20), { fill: INK, line: 0, seed: 804, grain: 0.1, off: [0, 0] });
  const n = Math.floor(clamp(tw(T) - t0, 0, 9) / 0.25);
  [0.62, 0.4, 0.76, 0.3, 0.55, 0.68].forEach((w, i) => { if (i < n) bar(ctx, cx - 124 + (i % 3 === 2 ? 26 : 0), 264 + i * 26, 248 * w, 12, PAPER, 805 + i); });
  shape(ctx, rrect(cx - 160, 476, 320, 20, 6), { fill: PAPER, line: 3, seed: 812, grain: 0.04 });
}
function capPedestal(ctx, cx) {
  shape(ctx, rect(cx - 90, 524, 180, FLOOR - 524), { fill: PAPER, line: 3.8, seed: 820, grain: 0.06 });
  shape(ctx, rect(cx - 118, 496, 236, 30), { fill: PAPER, line: 3.8, seed: 821, grain: 0.06 });
  shape(ctx, [[cx - 92, 494], [cx + 92, 494], [cx + 80, 420], [cx - 80, 420]], { fill: INK, line: 0, seed: 822, off: [0, 0], grain: 0.1 });
  shape(ctx, [[cx, 326], [cx + 196, 380], [cx, 434], [cx - 196, 380]], { fill: INK, line: 3, seed: 823, grain: 0.1 });
  shape(ctx, ellipse(cx, 380, 11, 8, 12), { fill: PAPER, line: 0, seed: 824, off: [0, 0], grain: 0 });
  ink(ctx, [[cx, 380], [cx + 124, 394], [cx + 146, 470]], 4, { seed: 825, color: GRAPH, taper: false });
  shape(ctx, rrect(cx + 136, 462, 20, 48, 6), { fill: GRAPH, line: 0, seed: 826, off: [0, 0], grain: 0 });
}
function tv(ctx, cx, lit, dial) {
  const x0 = cx - 260, y0 = 330, y1 = 700;
  ink(ctx, [[cx, y0 + 2], [cx - 92, y0 - 126]], 5, { seed: 840, taper: false });
  ink(ctx, [[cx, y0 + 2], [cx + 84, y0 - 136]], 5, { seed: 841, taper: false });
  [[cx - 92, y0 - 126], [cx + 84, y0 - 136]].forEach(([x, y], i) => shape(ctx, ellipse(x, y, 10, 10, 14), { fill: INK, line: 0, seed: 842 + i, off: [0, 0], grain: 0 }));
  shape(ctx, ellipse(cx, y0 + 4, 34, 22, 24, Math.PI, TAU), { fill: INK, line: 0, seed: 844, off: [0, 0], grain: 0 });
  for (const d of [-1, 1]) shape(ctx, [[cx + d * 214, y1 - 8], [cx + d * 186, y1 - 8], [cx + d * 204, FLOOR], [cx + d * 222, FLOOR]], { fill: INK, line: 0, seed: 845 + d, off: [0, 0], grain: 0.1 });
  shape(ctx, rrect(x0, y0, 520, y1 - y0, 36), { fill: PAPER, line: 4.4, seed: 848, grain: 0.06 });
  [[x0 + 466, 430, dial], [x0 + 466, 520, 0.4]].forEach(([x, y, a], i) => {
    shape(ctx, ellipse(x, y, 27, 27, 24), { fill: PAPER, line: 4, seed: 849 + i, grain: 0 });
    ink(ctx, [[x, y], [x + Math.sin(a - 0.7) * 20, y - Math.cos(a - 0.7) * 20]], 5, { seed: 851 + i, taper: false });
  });
  for (let i = 0; i < 4; i++) ink(ctx, [[x0 + 440, 600 + i * 20], [x0 + 490, 600 + i * 20]], 3, { seed: 853 + i, taper: false });
  const sx = x0 + 32, sy = y0 + 32, sw = 376, sh = 296;
  shape(ctx, rrect(sx, sy, sw, sh, 48), { fill: FAR, line: 4.2, seed: 858, grain: 0.04, off: [0, 0] });
  [0.42, 0.6, 0.5, 0.78, 0.94].forEach((v, i) => {
    const bh = 170 * v, bx = sx + 58 + i * 56, by = sy + sh - 52;
    shape(ctx, rect(bx, by - bh, 38, bh), { fill: lit(i) ? BLUE : RULE, line: 3, seed: 860 + i, grain: 0.1 });
  });
  ink(ctx, [[sx + 40, sy + sh - 50], [sx + sw - 40, sy + sh - 50]], 3.6, { seed: 866, taper: false });
  return [sx + sw / 2, sy + sh / 2];
}
function s4(ctx, T) {
  greyRoom(ctx);
  const tj = C('s4.java'), th = C('s4.hci'), tv0 = C('s4.tv'), tp = C('s4.problem');
  // they appear one by one, left to right, and stay: the terminal, the cap, then the TV beside her
  const at = (k, cx, sc, f) => { if (k <= 0.001) return; ctx.save(); ctx.translate(cx, FLOOR); ctx.scale(k * sc, k * sc); ctx.translate(-cx, -FLOOR); f(); ctx.restore(); };
  at(pop(T, tj), 330, 0.76, () => deskTerminal(ctx, 330, T, tj));
  at(pop(T, th), 750, 0.84, () => capPedestal(ctx, 750));
  let focus = [1160, 510];
  const dial = 1.7 * eo(seg(tw(T), tp, tp + 0.4));
  at(pop(T, tv0), 1200, 1, () => { focus = tv(ctx, 1200, i => T >= tp + 0.4 + i * 0.09, dial); });
  const P = { x: 1620, dir: -1 }, grip = ik(P, 'F', 1434, 432);
  P.armF = keys(T, [[tp - 0.55, REST.q.F], [tp - 0.05, grip], [tp + 0.45, grip], [tp + 1.0, REST.q.F]]);
  P.handF = T > tp - 0.3 && T < tp + 0.6 ? 'grip' : 'open';
  kanchi(ctx, T, P);
  header(ctx, T, st(3) + 0.5, 1, 'Where I started');
  tag(ctx, T, tj + 0.15, 'Software developer, TIBCO', 330, 240, { until: th, maxW: 470, align: 'center' });
  tag(ctx, T, th + 0.15, 'M.S., Human-Computer Interaction, University of Michigan', 750, 214, { until: tv0, maxW: 440, align: 'center' });
  tag(ctx, T, tv0 + 0.15, '605: three TV analytics products', 1200, 92, { maxW: 560, align: 'center' });
  medallion(ctx, T, en(3) - 1.2, focus[0], focus[1], 2);
  return focus;
}

// 5. Part 2, what I built: the camera pushes into the console's screen; catalog, search and chat pop in
function panel(ctx, k, x, y, w, h, seed, draw) {
  if (k <= 0.001) return;
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-(x + w / 2), -(y + h / 2));
  shape(ctx, rrect(x, y, w, h, 20), { fill: PAPER, line: 3.8, seed, grain: 0.04, off: [6, 6] });
  draw(x, y, w, h);
  ctx.restore();
}
function catalogPanel(ctx, x, y) {
  bar(ctx, x + 30, y + 30, 210, 20, GRAPH, 1001); bar(ctx, x + 30, y + 62, 300, 14, RULE, 1002);
  for (let i = 0; i < 6; i++) { const cx = x + 30 + (i % 3) * 156, cy = y + 104 + Math.floor(i / 3) * 156;
    shape(ctx, rrect(cx, cy, 140, 136, 12), { fill: PAPER, line: 2.8, seed: 1003 + i, grain: 0, off: [3, 3] });
    shape(ctx, rrect(cx + 16, cy + 16, 40, 40, 8), { fill: FAR, line: 2.4, seed: 1010 + i, grain: 0, off: [0, 0] });
    bar(ctx, cx + 16, cy + 72, 104, 12, GRAPH, 1020 + i); bar(ctx, cx + 16, cy + 96, 76, 10, RULE, 1030 + i); }
}
function searchPanel(ctx, x, y, w) {
  shape(ctx, rrect(x + 28, y + 28, w - 56, 56, 28), { fill: PAPER, line: 3.4, seed: 1040, grain: 0, off: [0, 0] });
  ink(ctx, ellipse(x + 64, y + 52, 12, 12, 20), 4, { closed: true, seed: 1041 }); ink(ctx, [[x + 73, y + 61], [x + 84, y + 72]], 4.5, { seed: 1042, taper: false });
  bar(ctx, x + 100, y + 49, 200, 14, GRAPH, 1043);
  for (let i = 0; i < 4; i++) { const ry = y + 116 + i * 78;
    if (i === 0) shape(ctx, rrect(x + 20, ry - 12, w - 40, 70, 12), { fill: FAR, line: 0, seed: 1044, grain: 0, off: [0, 0] });
    shape(ctx, rrect(x + 36, ry, 44, 44, 8), { fill: PAPER, line: 2.6, seed: 1045 + i, grain: 0, off: [0, 0] });
    bar(ctx, x + 98, ry + 4, [300, 240, 280, 200][i], 14, GRAPH, 1050 + i); bar(ctx, x + 98, ry + 28, [220, 260, 180, 240][i], 10, RULE, 1055 + i); }
}
function chatPanel(ctx, x, y, w, h, answered) {
  bar(ctx, x + 30, y + 30, 160, 18, GRAPH, 1060);
  shape(ctx, rrect(x + w - 300, y + 76, 270, 76, 18), { fill: FAR, line: 3, seed: 1061, grain: 0, off: [0, 0] });
  bar(ctx, x + w - 278, y + 98, 200, 12, GRAPH, 1062); bar(ctx, x + w - 278, y + 122, 140, 10, GRAPH, 1063);
  if (answered > 0.001) { ctx.save(); ctx.translate(x + 30, y + 176); ctx.scale(answered, answered);
    shape(ctx, rrect(0, 0, 340, 150, 18), { fill: PAPER, line: 3, seed: 1064, grain: 0, off: [3, 3] });
    for (let i = 0; i < 4; i++) bar(ctx, 22, 22 + i * 30, [280, 230, 260, 170][i], 12, i ? RULE : GRAPH, 1065 + i);
    ctx.restore(); }
  shape(ctx, rrect(x + 24, y + h - 70, w - 48, 48, 24), { fill: PAPER, line: 3, seed: 1070, grain: 0, off: [0, 0] });
  bar(ctx, x + 48, y + h - 52, 180, 12, RULE, 1071);
  shape(ctx, ellipse(x + w - 52, y + h - 46, 17, 17, 18), { fill: INK, line: 0, seed: 1072, grain: 0, off: [0, 0] });
}
const Z5 = 4.35;
function s5(ctx, T) {
  const p0 = st(4) + (SHORT ? -1.2 : 1.0), k = eio(seg(T, p0, p0 + 1.1)), z = Math.exp(Math.log(Z5) * k), fy = lerp(333, 485, k), Y = (FLOOR - 333) * z + fy;
  ctx.fillStyle = BAND; ctx.fillRect(0, 0, W, H);
  if (Y < H + 10) { plane(ctx, rect(0, Y, W, H - Y + 20), SKY, { grain: 0.2 }); ink(ctx, [[-10, Y], [W + 10, Y]], 4, { seed: 11, breaks: 0.22 }); }
  if (k < 0.7) { ctx.save(); ctx.translate(960, fy); ctx.scale(z, z); ctx.translate(-960, -333); kanchi(ctx, T, { x: 470 }); ctx.restore(); }
  const K = konsole(ctx, 960, Y, z), [sx, sy, sw, sh] = K.scr, ta = C('s5.assistant');
  ctx.save(); path(ctx, rrect(sx, sy, sw, sh, 30 * z)); ctx.clip();
  panel(ctx, pop(T, C('s5.catalog')), 131, 250, 520, 440, 1000, (x, y) => catalogPanel(ctx, x, y));
  panel(ctx, pop(T, C('s5.search')), 701, 250, 520, 440, 1039, (x, y, w) => searchPanel(ctx, x, y, w));
  panel(ctx, pop(T, C('s5.first')), 1271, 250, 520, 440, 1059, (x, y, w, h) => chatPanel(ctx, x, y, w, h, pop(T, ta + 0.2)));
  ctx.restore();
  // her arm comes in from the bottom right and taps the chat panel's send button
  const tip = [1736, 646], dir = [-0.55, -0.83], fl = 57 * 2.2;
  const reach = eio(seg(tw(T), ta - 0.55, ta - 0.05)) * (1 - eio(seg(tw(T), ta + 0.7, ta + 1.2))), tap = T > ta && T < ta + 0.16 ? 10 : 0;
  if (reach > 0) {
    const wx = lerp(2180, tip[0] - dir[0] * fl, reach) + dir[0] * tap, wy = lerp(1320, tip[1] - dir[1] * fl, reach) + dir[1] * tap;
    ink(ctx, [[wx - dir[0] * 900, wy - dir[1] * 900], [wx, wy]], 58, { seed: 1080, taper: false, wob: 0.05 });
    drawHand(ctx, wx, wy, Math.atan2(dir[1], dir[0]), 'point', 1, 2.2, PAPER);
  }
  header(ctx, T, st(4) + (SHORT ? 0.5 : 2.2), PART[4], 'What I built', 60, 40);
  tag(ctx, T, C('s5.founding'), 'Founding designer', 760, 128);
  tag(ctx, T, C('s5.catalog') + 0.6, 'Shown on stage at AWS re:Invent 2025', 131, 712, { maxW: 430 });
  tag(ctx, T, ta + 0.5, 'Presented at Intuit Investor Day 2023', 1271, 712, { maxW: 430 });
  medallion(ctx, T, en(4) - 1.2, 1531, 470, PART[5]);
  return [1531, 470];
}

// 6. Part 3, how I lead: the seven areas on a pin board; she pins the design strategy and a line reaches every area
const AREAS = [['Discovery', 720, 285], ['Access', 1200, 270], ['Lineage', 1680, 285], ['Observability', 1700, 462], ['Data maturity', 1680, 640], ['Instrumentation', 1200, 655], ['Pipeline authoring', 720, 640]];
function areaCard(ctx, k, label, x, y, seed) {
  if (k <= 0.001) return;
  const px = 28, w = measure(ctx, label, `600 ${px}px Mulish`) + 48, h = 62;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shape(ctx, rrect(-w / 2, -h / 2, w, h, 10), { fill: PAPER, line: 3.4, seed, grain: 0.04, off: [4, 4] });
  shape(ctx, ellipse(0, -h / 2, 8, 8, 12), { fill: INK, line: 0, seed: seed + 1, off: [0, 0], grain: 0 });
  text(ctx, label, 0, 10, { font: `600 ${px}px Mulish`, fill: INK, align: 'center' });
  ctx.restore();
}
function strategySheet(ctx, x, y, k, pinned) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(pinned ? -0.02 : -0.12);
  shape(ctx, rrect(-112, -80, 224, 160, 8), { fill: PAPER, line: 3.6, seed: 890, grain: 0.04, off: [5, 5] });
  text(ctx, 'Design strategy', 0, -30, { font: '600 28px Mulish', fill: INK, align: 'center' });
  [150, 170, 120].forEach((w, i) => bar(ctx, -w / 2, 2 + i * 22, w, 11, i ? RULE : GRAPH, 891 + i));
  if (pinned) shape(ctx, ellipse(0, -80, 9, 9, 12), { fill: INK, line: 0, seed: 895, off: [0, 0], grain: 0 });
  ctx.restore();
}
function s6(ctx, T) {
  blueRoom(ctx);
  plane(ctx, rrect(552, 214, 1320, 520, 16), RULE, { grain: 0 });
  shape(ctx, rrect(540, 200, 1320, 520, 16), { fill: PAPER, line: 7, seed: 870, grain: 0.05, off: [0, 0] });
  const t0 = st(5) + 0.6, ts = C('s6.strategy'), mid = [1200, 462];
  AREAS.forEach(([, x, y], i) => { const u = eo(seg(T, ts + 0.45 + i * 0.12, ts + 0.85 + i * 0.12)); if (u > 0) ink(ctx, [mid, [x, y]], 4, { seed: 880 + i, upto: u, taper: false }); });
  AREAS.forEach(([l, x, y], i) => areaCard(ctx, pop(T, t0 + i * 0.14), l, x, y, 900 + i * 2));
  const P = { x: 1000 }, reach = ik(P, 'F', 1150, 452);
  P.armF = keys(T, [[ts - 0.6, REST.q.F], [ts - 0.05, reach], [ts + 0.4, reach], [ts + 1.0, REST.q.F]]);
  const pinned = T >= ts;
  if (pinned) strategySheet(ctx, mid[0], mid[1], 1, true);
  else { const [hx, hy] = handAt(P); strategySheet(ctx, hx + 70, hy - 20, lerp(0.55, 0.95, ss(seg(T, ts - 0.6, ts))), false); }
  P.handF = pinned && T < ts + 0.4 ? 'flat' : 'grip';
  kanchi(ctx, T, P);
  header(ctx, T, t0, PART[5], 'How I lead');
  title(ctx, T, C('s6.coach'), 'Player-coach', 1250, 162, 64);
  const tp = C('s6.promoted'), box = tag(ctx, T, tp, 'Every designer who reported to me was promoted', 1880, 742, { px: 30, maxW: 800, align: 'right' });
  if (box) [[box.x - 6, box.y + 4], [box.x + box.w + 4, box.y + 10], [box.x + box.w - 10, box.y + box.h + 6], [box.x + 20, box.y + box.h + 8]].forEach(([x, y], i) => {
    const kk = pop(T, tp + 0.2 + i * 0.08); if (kk > 0) sparkle(ctx, x, y, 26 * kk, { fill: INK, rot: 0.2 * i });
  });
  return mid;
}

// 7. Research: an office coffee corner; she drops the poll into the Research box and a roadmap draws out of it
const ROAD = [[900, 446], [985, 330], [1095, 268], [1225, 250], [1365, 300], [1505, 236], [1645, 196], [1795, 232]];
function poll(ctx, x, y, k = 1, rot = 0, pinned = true) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  shape(ctx, rrect(-95, -108, 190, 216, 8), { fill: PAPER, line: 3.4, seed: 1101, grain: 0.04, off: [4, 4] });
  text(ctx, 'Where do you', 0, -62, { font: '600 24px Mulish', fill: INK, align: 'center' });
  text(ctx, 'get stuck?', 0, -32, { font: '600 24px Mulish', fill: INK, align: 'center' });
  [4, 2, 5].forEach((n, i) => { const ry = 4 + i * 34;
    shape(ctx, rect(-70, ry, 20, 20), { fill: PAPER, line: 2.6, seed: 1102 + i, grain: 0, off: [0, 0] });
    for (let m = 0; m < n; m++) ink(ctx, [[-30 + m * 14, ry + 2], [-34 + m * 14, ry + 20]], 3, { seed: 1110 + i * 6 + m, taper: false });
  });
  if (pinned) shape(ctx, ellipse(0, -108, 9, 9, 12), { fill: INK, line: 0, seed: 1130, off: [0, 0], grain: 0 });
  ctx.restore();
}
function coffeeCorner(ctx, T) {
  shape(ctx, rect(760, 586, 1000, FLOOR - 586), { fill: PAPER, line: 3.6, seed: 1170, grain: 0.05 });
  for (const x of [1093, 1426]) ink(ctx, [[x, 594], [x, FLOOR - 8]], 3, { seed: 1171 + x, taper: false });
  for (const x of [1060, 1126, 1393, 1459]) shape(ctx, rrect(x - 4, 650, 8, 30, 4), { fill: GRAPH, line: 0, seed: 1172, grain: 0, off: [0, 0] });
  shape(ctx, rect(748, 560, 1024, 28), { fill: PAPER, line: 3.8, seed: 1173, grain: 0.05 });
  // the percolator, its steam, two mugs
  shape(ctx, [[1196, 560], [1304, 560], [1290, 444], [1210, 444]], { fill: PAPER, line: 3.8, seed: 1174, grain: 0.05 });
  shape(ctx, ellipse(1250, 442, 46, 13, 24), { fill: INK, line: 0, seed: 1175, grain: 0, off: [0, 0] });
  shape(ctx, ellipse(1250, 424, 12, 10, 14), { fill: INK, line: 0, seed: 1176, grain: 0, off: [0, 0] });
  ink(ctx, spline([[1296, 462], [1340, 470], [1340, 520], [1300, 534]], false, 6), 7, { seed: 1177, taper: false });
  shape(ctx, [[1206, 470], [1170, 446], [1178, 468], [1204, 488]], { fill: PAPER, line: 3, seed: 1178, grain: 0, off: [0, 0] });
  const ph = tw(T) * 3;
  [1238, 1264].forEach((x, i) => ink(ctx, [0, 1, 2, 3, 4].map(j => [x + Math.sin(ph + j * 1.3 + i) * 8, 404 - j * 18]), 3.4, { seed: 1179 + i }));
  [1380, 1462].forEach((x, i) => { shape(ctx, rrect(x, 512, 52, 48, 6), { fill: PAPER, line: 3.4, seed: 1181 + i, grain: 0.04 });
    ink(ctx, spline([[x + 52, 522], [x + 70, 528], [x + 66, 546], [x + 52, 548]], false, 5), 5, { seed: 1183 + i, taper: false }); });
}
function s7(ctx, T) {
  greyRoom(ctx);
  const tp = C('s7.polls'), tc = C('s7.coffee'), r0 = tc + 0.9;
  const P = { x: 520 }, grip = ik(P, 'F', 650, 360), carry = ik(P, 'F', 740, 430);
  P.armF = keys(T, [[tp - 0.5, REST.q.F], [tp - 0.05, grip], [tc, grip], [tc + 0.45, carry], [tc + 0.62, carry], [tc + 1.15, REST.q.F]]);
  P.handF = T > tp - 0.2 && T < tc + 0.55 ? 'grip' : 'open';
  const g0 = handAt({ ...P, armF: grip }), po = [720 - g0[0], 290 - g0[1]];
  if (T < tc) poll(ctx, 720, 290);
  coffeeCorner(ctx, T);
  // the box: its opening, what sticks out of it, the roadmap drawing out of it, the poll dropping in, then its front
  shape(ctx, [[804, 452], [996, 452], [984, 436], [816, 436]], { fill: RULE, line: 3, seed: 1160, grain: 0, off: [0, 0] });
  [[828, 404, -0.16, 70, 56], [906, 398, 0.08, 84, 60]].forEach(([x, y, r, w, h], i) => { ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(r);
    shape(ctx, rect(-w / 2, -h / 2, w, h), { fill: PAPER, line: 3, seed: 1162 + i, grain: 0.03, off: [3, 3] });
    bar(ctx, -w / 2 + 12, -h / 2 + 14, w - 30, 8, RULE, 1164 + i); ctx.restore(); });
  const u = seg(tw(T), r0, r0 + 2.4), road = spline(ROAD, false, 10);
  if (u > 0) { ink(ctx, road, 20, { upto: u, taper: false, seed: 1140, wob: 0.1 }); ink(ctx, road, 12, { upto: u, taper: false, seed: 1141, color: BLUE, wob: 0.1 }); }
  ROAD.forEach(([x, y], i) => { const at = r0 + 2.4 * i / (ROAD.length - 1); if (i && T >= at) { const kk = pop(T, at, 0.2);
    shape(ctx, ellipse(x, y, 15 * kk, 15 * kk, 16), { fill: PAPER, line: 5, lineColor: BLUE, seed: 1150 + i, grain: 0, off: [0, 0] }); } });
  if (T >= tc + 0.55 && T < tc + 0.95) { const f = seg(T, tc + 0.55, tc + 0.95), [hx, hy] = handAt({ ...P, armF: carry }), x0 = hx + po[0], y0 = hy + po[1];
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 556); ctx.clip(); poll(ctx, lerp(x0, 900, f), y0 + (520 - y0) * f * f, lerp(0.8, 0.6, f), 0.08 + f * 0.5, false); ctx.restore(); }
  shape(ctx, rrect(800, 450, 200, 112, 8), { fill: PAPER, line: 3.6, seed: 1161, grain: 0.05, off: [4, 4] });
  text(ctx, 'Research', 900, 518, { font: '600 28px Mulish', fill: INK, align: 'center' });
  if (T >= tc && T < tc + 0.55) { const [hx, hy] = handAt(P), m = ss(seg(T, tc, tc + 0.45)); poll(ctx, hx + po[0], hy + po[1], lerp(1, 0.8, m), 0.08 * m, false); }
  kanchi(ctx, T, P);
  tag(ctx, T, C('s7.base'), 'One shared research base', 812, 606);
  tag(ctx, T, r0 + 2.45, 'Roadmap', 1560, 92);
  return [W / 2, H / 2];
}

// 8. Collections: a call-out over the Research box; three of four cards are data people already know
function dataCard(ctx, x, y, fill, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shape(ctx, rrect(-62, -40, 124, 80, 10), { fill, line: 3.2, seed: 1201, grain: 0.06, off: [3, 3] });
  const b = fill === PAPER ? RULE : PAPER;
  bar(ctx, -44, -20, 70, 12, b, 1202); bar(ctx, -44, 2, 88, 9, b, 1203); bar(ctx, -44, 18, 54, 9, b, 1204);
  ctx.restore();
}
function folder(ctx, x, y, k = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shape(ctx, [[-80, -50], [-30, -50], [-18, -62], [40, -62], [52, -50], [80, -50], [80, 54], [-80, 54]], { fill: PAPER, line: 3.6, seed: 1210, grain: 0.04, off: [4, 4] });
  ink(ctx, [[-80, -30], [80, -30]], 3, { seed: 1211, taper: false });
  ctx.restore();
}
function chatMini(g, [x, y], arrived) {
  shape(g, rrect(x + 160, y + 24, 210, 44, 14), { fill: PAPER, line: 2.6, seed: 1240, grain: 0, off: [0, 0] });
  bar(g, x + 176, y + 40, 150, 10, GRAPH, 1241);
  shape(g, rrect(x + 26, y + 84, 230, 70, 14), { fill: PAPER, line: 2.6, seed: 1242, grain: 0, off: [0, 0] });
  bar(g, x + 42, y + 100, 170, 10, RULE, 1243); bar(g, x + 42, y + 120, 120, 10, RULE, 1244);
  if (arrived) folder(g, x + 320, y + 130, 0.42);
}
function s8(ctx, T) {
  greyRoom(ctx);
  const t3 = C('s8.three'), tcl = C('s8.collections'), tr = C('s8.reads'), t99 = C('s8.99');
  shape(ctx, rect(120, 664, 740, FLOOR - 664), { fill: PAPER, line: 3.6, seed: 1221, grain: 0.05 });
  ink(ctx, [[490, 672], [490, FLOOR - 6]], 3, { seed: 1222, taper: false });
  shape(ctx, rect(110, 640, 760, 26), { fill: PAPER, line: 3.6, seed: 1220, grain: 0.05 });
  shape(ctx, [[304, 532], [496, 532], [484, 516], [316, 516]], { fill: RULE, line: 3, seed: 1223, grain: 0, off: [0, 0] });
  shape(ctx, rrect(300, 530, 200, 110, 8), { fill: PAPER, line: 3.6, seed: 1224, grain: 0.05, off: [4, 4] });
  text(ctx, 'Research', 400, 598, { font: '600 28px Mulish', fill: INK, align: 'center' });
  const arrived = T >= tr + 0.75, flying = T >= tr;
  konsole(ctx, 1580, FLOOR, 1, { screen: (g, r) => chatMini(g, r, arrived) });
  const cards = [[352, 232], [508, 232], [352, 336], [508, 336]], fK = pop(T, tcl + 0.1);
  callout(ctx, 430, 285, 215, pop(T, st(7) + 0.15, 0.3), [400, 512], g => {
    cards.forEach(([x, y], i) => {
      const known = i !== 2, fill = T >= t3 + i * 0.15 ? (known ? BLUE : GRAPH) : PAPER, g0 = tcl + 0.35 + i * 0.1;
      if (known && T >= g0) { const m = ss(seg(T, g0, g0 + 0.5)); if (m < 1) dataCard(g, lerp(x, 430, m), lerp(y, 420, m), fill, lerp(1, 0.35, m)); }
      else dataCard(g, x, y, fill);
    });
    if (!flying && fK > 0) folder(g, 430, 428, fK * 0.9);
    // her gloved hand sweeps the three blue cards into the folder
    const a = ss(seg(tw(T), tcl - 0.35, tcl + 0.15)) * (1 - ss(seg(tw(T), tcl + 1.0, tcl + 1.4))), sw = ss(seg(tw(T), tcl + 0.25, tcl + 0.85));
    if (a > 0) { const wx = lerp(720, lerp(600, 520, sw), a), wy = lerp(250, 300, sw);
      ink(g, [[wx + 240, wy - 50], [wx, wy]], 46, { seed: 1230, taper: false, wob: 0.05 });
      drawHand(g, wx, wy, Math.PI + 0.2, 'flat', 1, 1.7, PAPER); }
  });
  // the folder flies into the console's chat panel
  if (flying && !arrived) { const m = eio(seg(T, tr, tr + 0.75));
    folder(ctx, lerp(430, 1698, m), lerp(428, 366, m) - Math.sin(m * Math.PI) * 170, lerp(0.9, 0.42, m)); }
  tag(ctx, T, t3 + 0.2, '3 in 4 searches go back to data the person already knows', 740, 92, { px: 30, maxW: 440 });
  tag(ctx, T, C('s8.place'), 'Collection: a saved set of trusted data', 740, 256, { px: 30, maxW: 440 });
  tag(ctx, T, C('s8.team'), 'Designed by my team', 740, 384, { px: 30, maxW: 440 });
  const kb = pop(T, t99, 0.3);
  if (kb > 0) { ctx.save(); ctx.translate(1080, 640); ctx.scale(kb, kb); ctx.rotate(-0.06);
    star(ctx, 0, 0, 176, { n: 18, inner: 0.8, fill: PAPER, line: 5, off: [6, 5] });
    text(ctx, '99%', 0, -4, { font: '700 84px Spartan', fill: BLUE, align: 'center' });
    text(ctx, 'precision within', 0, 38, { font: '600 25px Mulish', fill: INK, align: 'center' });
    text(ctx, 'a curated collection', 0, 68, { font: '600 25px Mulish', fill: INK, align: 'center' });
    ctx.restore(); }
  return [W / 2, H / 2];
}

// 9. Hands-on: a close call-out of her gloved hands at the keyboard; a rules sheet feeds out; a small screen lights up
function monitor(ctx, x, y, run) {   // a small screen, not the platform: dark until run >= 0, then a prototype running
  shape(ctx, rect(x - 18, y + 140, 36, FLOOR - 22 - y - 140), { fill: PAPER, line: 3.4, seed: 1300, grain: 0.04 });
  shape(ctx, rrect(x - 110, FLOOR - 24, 220, 22, 8), { fill: PAPER, line: 3.4, seed: 1301, grain: 0.04 });
  shape(ctx, rrect(x - 220, y - 140, 440, 286, 26), { fill: PAPER, line: 4, seed: 1302, grain: 0.04 });
  const sx = x - 196, sy = y - 116, sw = 392, sh = 238;
  shape(ctx, rrect(sx, sy, sw, sh, 16), { fill: run < 0 ? INK : FAR, line: 3.4, seed: 1303, grain: 0.06, off: [0, 0] });
  if (run < 0) return;
  ctx.save(); path(ctx, rrect(sx, sy, sw, sh, 16)); ctx.clip(); ctx.globalAlpha = ss(clamp(run / 0.3));
  bar(ctx, sx + 20, sy + 18, sw - 40, 26, PAPER, 1304);
  const sel = Math.floor(tw(run) / 0.6) % 3;
  for (let i = 0; i < 3; i++) { const cy = sy + 62 + i * 56;
    shape(ctx, rrect(sx + 20, cy, sw - 40, 46, 10), { fill: i === sel ? PAPER : FAR, line: 2.6, seed: 1305 + i, grain: 0, off: [0, 0] });
    bar(ctx, sx + 36, cy + 12, [200, 150, 230][i], 10, GRAPH, 1310 + i); bar(ctx, sx + 36, cy + 28, [120, 170, 100][i], 8, RULE, 1315 + i); }
  const px = sx + sw - 70, py = sy + 85 + sel * 56;
  shape(ctx, [[px, py], [px, py + 30], [px + 8, py + 22], [px + 18, py + 34], [px + 24, py + 30], [px + 14, py + 19], [px + 24, py + 17]], { fill: INK, line: 0, seed: 1320, grain: 0, off: [0, 0] });
  ctx.restore();
}
function rulesSheet(ctx, T, feed, tt) {
  if (feed <= 0) return;
  const x = 540, w = 300, Hh = 500, top = 552 - Hh * feed;
  ctx.save(); path(ctx, ellipse(690, 470, 357, 357, 90)); ctx.clip(); ctx.beginPath(); ctx.rect(0, -10, W, 562); ctx.clip();
  shape(ctx, rect(x, top, w, Hh + 10), { fill: PAPER, line: 3.6, seed: 1370, grain: 0.03, off: [4, 4] });
  [0.8, 0.62, 0.74, 0.5].forEach((v, i) => bar(ctx, x + 28, top + 34 + i * 30, (w - 56) * v, 11, i ? RULE : GRAPH, 1371 + i));
  for (let i = 0; i < 5; i++) { const ry = top + 176 + i * 58;
    shape(ctx, rect(x + 28, ry, 30, 30), { fill: PAPER, line: 3, seed: 1376 + i, grain: 0, off: [0, 0] });
    bar(ctx, x + 76, ry + 10, [170, 140, 180, 120, 160][i], 11, RULE, 1381 + i);
    const u = seg(T, tt + i * 0.42, tt + i * 0.42 + 0.16); if (u > 0) ink(ctx, [[x + 32, ry + 15], [x + 42, ry + 26], [x + 62, ry - 6]], 5, { seed: 1386 + i, upto: u, taper: false });
  }
  ctx.restore();
}
function s9(ctx, T) {
  blueRoom(ctx);
  const tr = C('s9.rules'), tt = C('s9.tested'), tcb = C('s9.codebase'), tpr = C('s9.prototypes');
  monitor(ctx, 1510, 560, T >= tpr ? T - tpr : -1);
  const typing = (T > st(8) + 0.3 && T < tr + 1.4) || (T > tcb && T < tcb + 1.6), f = Math.floor(tw(T) * 12);
  const glove = (g, wx, wy, a, kind, seed) => { ink(g, [[wx - Math.cos(a) * 300, wy - Math.sin(a) * 300], [wx, wy]], 46, { seed, taper: false, wob: 0.05 }); drawHand(g, wx, wy, a, kind, 1, 2, PAPER); };
  callout(ctx, 690, 470, 360, 1, null, g => {
    shape(g, [[220, 640], [1160, 640], [1210, 860], [170, 860]], { fill: BLUE, line: 4, seed: 1330, grain: 0.25 });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) shape(g, rrect(270 + c * 96 + r * 22, 664 + r * 62, 80, 46, 10), { fill: PAPER, line: 3, seed: 1331 + r * 9 + c, grain: 0, off: [2, 3] });
    shape(g, rrect(410, 548, 560, 54, 26), { fill: INK, line: 0, seed: 1360, grain: 0.1, off: [0, 0] });
    [394, 986].forEach((x, i) => shape(g, ellipse(x, 575, 22, 22, 18), { fill: PAPER, line: 3.6, seed: 1361 + i, grain: 0 }));
  });
  const feed = eo(seg(T, st(8) + 0.3, tr + 1.4));
  rulesSheet(ctx, T, feed, tt);
  // the gloves, over the sheet, inside the call-out: typing, then the left one ticks each question
  ctx.save(); path(ctx, ellipse(690, 470, 357, 357, 90)); ctx.clip();
  const top = 552 - 500 * feed, rows = [0, 1, 2, 3, 4].map(i => [549, top + 176 + i * 58 + 15 + 108]);
  const bob = i => typing && hash(Math.floor(f / 2), i) > 0.5 ? -12 : 0;
  let L = [560, 796 + bob(1)], aL = -Math.PI / 2 + 0.12;
  const go = ss(seg(tw(T), tt - 0.35, tt)) * (1 - ss(seg(tw(T), tt + 2.2, tt + 2.6)));
  if (go > 0) { const i = clamp(Math.floor((tw(T) - tt) / 0.42 + 0.35), 0, 4), tgt = rows[i];
    L = [lerp(L[0], tgt[0], go), lerp(L[1], tgt[1], go)]; aL = lerp(aL, -1.265, go); }
  glove(ctx, L[0], L[1], aL, go > 0.5 ? 'point' : 'open', 1390);
  glove(ctx, 830, 796 + bob(2), -Math.PI / 2 - 0.12, 'open', 1391);
  ctx.restore();
  tag(ctx, T, tr + 0.2, 'Agent rules', 1100, 96);
  tag(ctx, T, C('s9.real'), 'Real user questions', 1100, 214);
  tag(ctx, T, tpr + 0.2, 'Coded prototypes', 1100, 332);
  return [W / 2, H / 2];
}

// 10. What's next: three badges, the call to scroll and an arrow; the last three seconds are dead still
function badge(ctx, T, t0, x, y, r, lines, px) {
  const k = pop(T, t0, 0.3); if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  shape(ctx, ellipse(0, 0, r, r, 60), { fill: FAR, line: 4.4, seed: 1400 + lines.length * 7 + Math.round(r), grain: 0.04, off: [5, 5] });
  lines.forEach((l, i) => text(ctx, l, 0, (i - (lines.length - 1) / 2) * px * 1.15 + px * 0.36, { font: `600 ${px}px Mulish`, fill: INK, align: 'center' }));
  ctx.restore();
}
function s10(ctx, T) {
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
  plane(ctx, rect(0, FLOOR, W, H - FLOOR), SKY, { grain: 0.2 });
  ink(ctx, [[-10, FLOOR], [W + 10, FLOOR]], 4, { seed: 16, breaks: 0.22 });
  // the short cut has no badges, so the name and the call to scroll sit together
  const ts = C('s10.scroll'), yName = SHORT ? 400 : 176, yScroll = SHORT ? 520 : 640;
  title(ctx, T, st(9) + 0.3, 'Kanchi Bhawalkar', 860, yName, 56);
  badge(ctx, T, C('s10.ai'), 1000, 340, 92, ['AI'], 44);
  badge(ctx, T, C('s10.data'), 1250, 340, 92, ['Data'], 40);
  badge(ctx, T, C('s10.dev'), 1560, 340, 128, ['Developer', 'platforms'], 30);
  title(ctx, T, ts, 'Scroll to see my work', 860, yScroll, 74);
  const u = eo(seg(T, ts + 0.2, ts + 0.9));
  if (u > 0) arrow(ctx, [1760, SHORT ? 440 : 520], [1760, 960], { u, bend: 0, w: 9, color: BLUE, fill: BLUE, head: 44, seed: 990 });
  const P = { x: 480, view: 'front' }, point = ik(P, 'F', 610, 548, true);
  P.armF = keys(T, [[ts - 0.3, REST.front.F], [ts + 0.2, point]]); P.handF = 'point';
  kanchi(ctx, T, P);
  return [W / 2, H / 2];
}

// ================================================================ cutting the scenes together
const SCENES = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10];
// how each scene comes in: a cut on the beat, a wipe from the bottom, or an iris through the medallion
const TR = [null, 'cut', 'wipe', 'iris', 'iris', 'iris', 'wipe', 'cut', 'wipe', 'cut'];
const sceneAt = t => { let j = 0; while (j < ORDER.length - 1 && t >= st(ORDER[j + 1])) j++; return j; };   // position in ORDER
function drawScene(ctx, i, T) { ctx.save(); const f = SCENES[i](ctx, T); ctx.restore(); return f || [W / 2, H / 2]; }
function finish(ctx) {   // neutral print grain over everything; no tint, no vignette
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.14; ctx.fillStyle = pat(ctx, 'pf'); ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
export function render(ctx, T) {
  T = clamp(T, 0, DUR);
  FROZEN = T >= HOLD;
  const t = FROZEN ? HOLD : T;
  setClock(t);
  const j = sceneAt(t), i = ORDER[j], prev = ORDER[j - 1], next = ORDER[j + 1];
  if (next != null && TR[next] === 'iris' && t >= st(next) - 0.45) iris(ctx, i, next, t);
  else if (prev != null && TR[i] === 'iris' && t < st(i) + 0.4) iris(ctx, prev, i, t);
  else if (prev != null && TR[i] === 'wipe' && t < st(i) + 0.45) {
    const k = eio(seg(t, st(i), st(i) + 0.45)), y = H * (1 - k);
    drawScene(ctx, prev, t);
    ctx.save(); ctx.beginPath(); ctx.rect(0, y, W, H - y); ctx.clip(); drawScene(ctx, i, t); ctx.restore();
    ink(ctx, [[-10, y], [W + 10, y]], 6, { seed: 963 });
  } else drawScene(ctx, i, t);
  finish(ctx);
  caption(ctx, t);
}
// the outgoing scene keeps playing while a circle opens from its medallion onto the next one
function iris(ctx, a, b, t) {
  const c = st(b), k = eio(seg(t, c - 0.45, c + 0.4));
  const f = drawScene(ctx, a, t);
  const cx = lerp(f[0], W / 2, k), cy = lerp(f[1], H / 2, k), r = lerp(92, 1250, k * k);
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip(); drawScene(ctx, b, Math.max(t, c + 1e-3)); ctx.restore();
  ink(ctx, ellipse(cx, cy, r, r, 90), 7, { closed: true, seed: 960 });
}
// reduced motion and the poster: the last frame, the call to scroll
export const STILL = DUR;
