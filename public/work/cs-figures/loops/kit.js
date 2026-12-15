// Shared drawing for the concept loops: the case study's light keynote look, in isometric.
// A light stage with a hairline grid, white surfaces with a thin edge, one accent (the app blue), mono labels.
// Red appears only while a problem exists. Nothing else has a hue.
import { Iso, person, shape, sparkPath, seg, eo, eio, back, lerp, clamp } from './engine.js';
export { Iso, seg, eo, eio, back, lerp, clamp };

export const BLUE = ['#1E8AD6', '#0077C5', '#0367A8'], BLUE2 = ['#3C9BE0', '#1483D0', '#0A6FB4'];
export const WHITE = ['#FFFFFF', '#EEF1F4', '#E1E5EA'], PLATE = ['#FFFFFF', '#E9EDF1', '#DCE1E7'], GREY = ['#D9DEE4', '#C3CAD2', '#ADB6C0'];
export const RED = ['#D9534F', '#C9302C', '#A82723'];
export const INK = '#14171C', T2 = '#4B5159', T3 = '#80868F', STAGE = '#F4F6F8', ACCENT = '#0077C5', REDC = '#C9302C';
const MONO = '"SF Mono", "JetBrains Mono", Menlo, monospace', TIGHT = '"Inter Tight", "Helvetica Neue", -apple-system, sans-serif';

// screen-ish coordinates: u runs right, v runs down the picture. Returns world [x, y].
export const at = (u, v) => [(u + v) / 2, (v - u) / 2];

// the thin edge every white surface has: drawn with its box, so it sorts with it
export const edge = (a = .22, c = INK) => (I, b) => { const X = b.x + b.w, Y = b.y + b.d, Z = b.z + b.h, o = { now: true, a };
  I.line3([[b.x, b.y, Z], [X, b.y, Z], [X, Y, Z], [b.x, Y, Z], [b.x, b.y, Z]], c, 1, o);
  if (b.h > .05) { I.line3([[b.x, Y, Z], [b.x, Y, b.z], [X, Y, b.z], [X, b.y, b.z], [X, b.y, Z]], c, 1, o); I.line3([[X, Y, Z], [X, Y, b.z]], c, 1, o); } };

export function stage(g, iso, W, H) {
  g.fillStyle = STAGE; g.fillRect(0, 0, W, H);
  const glow = g.createRadialGradient(W / 2, 0, 0, W / 2, 0, W * .5); glow.addColorStop(0, 'rgba(255,255,255,.95)'); glow.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = glow; g.fillRect(0, 0, W, H);
  g.lineWidth = 1;
  for (let v = -44; v <= 44; v += 2) {
    g.strokeStyle = v % 8 === 0 ? 'rgba(20,24,32,.075)' : 'rgba(20,24,32,.035)';
    for (const [a, b] of [[[v, -44], [v, 44]], [[-44, v], [44, v]]]) { const p = iso.P(a[0], a[1], -.6), q = iso.P(b[0], b[1], -.6); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); }
  }
}
// a white plate centred on world (cx, cy), with its soft shadow. Call before anything is queued on it.
export function plate(g, iso, cx, cy, w, d = w, o = {}) {
  const x = cx - w / 2, y = cy - d / 2;
  const p = [[x, y], [x + w, y], [x + w, y + d], [x, y + d]].map(([a, b]) => iso.P(a + .7, b + .7, -1.5));
  g.save(); g.filter = `blur(${Math.round(iso.cam.k * .4)}px)`; g.fillStyle = 'rgba(20,24,32,.13)'; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); g.restore();
  iso.box(x, y, -.6, w, d, .6, o.tone || PLATE, { layer: 0, decal: edge(o.edge ?? .14, o.edgeColor) });
}
// a white (or toned) block centred on (cx, cy), standing on z
export function block(iso, cx, cy, z, w, d, h, tone = WHITE, o = {}) {
  if (h <= .001) return;
  iso.box(cx - w / 2, cy - d / 2, z, w, d, h, tone, { bias: o.bias, layer: o.layer, decal: tone === WHITE || tone === PLATE || o.edged ? edge(o.edge ?? .3, o.edgeColor) : undefined });
}
// the lines that make a slab read as a table or a page
export function rows(iso, cx, cy, w, d, z, color = '#D5DAE0', n = 3) {
  const x = cx - w / 2, y = cy - d / 2;
  for (let r = 0; r < n; r++) { const yy = y + .32 + r * ((d - .64) / n) + .06; iso.flat([[x + .3, yy], [x + w - .3, yy], [x + w - .3, yy + .15], [x + .3, yy + .15]], z + .001, color, { depth: cx + yy + z + 3, layer: 1 }); }
}
// a data table: white slab with rows. a = how far it has landed (0..1), k = height factor for the exit
export function table(iso, cx, cy, o = {}) {
  const s = o.s ?? 2.4, lift = o.lift ?? 0, h = (o.h ?? .7) * (o.k ?? 1);
  block(iso, cx, cy, lift, s, s, h, o.tone || WHITE, { edged: true, edge: o.edge });
  if (lift < .01 && (o.k ?? 1) > .98) rows(iso, cx, cy, s, s, h, o.rows || (o.tone === BLUE ? '#8CC4EC' : '#D5DAE0'), o.n ?? 3);
}
// a drop from above with a squash on landing: [lift, squash]
export function land(t, t0, from = 2.6) { const a = seg(t, t0, t0 + .32), s = seg(t, t0 + .32, t0 + .6); return [(1 - eo(a)) * from, a < 1 ? 1 : 1 - .18 * Math.sin(s * Math.PI) * (1 - s)]; }
export const pop = (t, t0, d = .3, s = 2) => back(seg(t, t0, t0 + d), s);
// figures: dark grey by default, blue when they are the subject
const FIG = { body: '#5B626B', hat: 'cap', hatColor: INK, legs: '#2B3037', skin: '#C5CAD0' }, FIGB = { ...FIG, body: ACCENT, hatColor: '#0367A8' }, FIGL = { body: '#B4BBC3', hat: 'cap', hatColor: '#8D959E', legs: '#8D959E', skin: '#DDE1E5' };
export function fig(iso, x, y, o = {}) {
  const s = o.s ?? 1; if (s <= .001) return;
  const step = o.walk ? (Math.floor(o.walk * 12) % 2) * .07 : 0;
  iso.bill(x, y, o.z ?? 0, (c) => { c.scale(s, s); person(c, { ...(o.blue ? FIGB : o.light ? FIGL : FIG), h: o.h ?? 2.1, arm: o.arm ?? .2, face: o.face ?? 1, bob: step }); }, { bias: o.bias ?? .5 });
}
// the agent: the spark, on a small white plinth
export function agent(iso, cx, cy, t, a = 1, o = {}) {
  if (a <= .001) return;
  block(iso, cx, cy, 0, 2.4, 2.4, .35 * a, WHITE);
  shape(iso, sparkPath(4, (o.r ?? 1.5) * a, .3), [cx, cy - .2, 2.3 + Math.sin(t * 2.4) * .08], { color: o.tone || BLUE, depth: .45, plane: 'xz', bias: 2 });
}
// point on a polyline at fraction p, and the part drawn so far. Points are [x, y] or [x, y, z].
export function along(pts, p) {
  pts = pts.map((q) => [q[0], q[1], q[2] ?? 0]);
  const L = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  let d = clamp(p) * L.reduce((a, b) => a + b, 0); const done = [pts[0]];
  for (let i = 0; i < L.length; i++) {
    if (d <= L[i]) { const f = L[i] ? d / L[i] : 0, c = [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f), 0]; done.push(c); return { at: c, done }; }
    d -= L[i]; done.push(pts[i + 1]);
  }
  return { at: pts[pts.length - 1], done };
}
// a line on the ground, drawn up to fraction p
export function line(iso, pts, p = 1, o = {}) {
  if (p <= 0) return; const d = along(pts, p).done; if (d.length < 2) return;
  iso.line3(d, o.color || ACCENT, o.w ?? 1.5, { dash: o.dash, layer: 0, depth: 2e3 + (o.i ?? 0), a: o.a ?? .6 });
}
// a small cube riding the ground at a world point
export function cube(iso, c, s = .5, tone = BLUE, z = .05) { if (s > .01) iso.box(c[0] - s / 2, c[1] - s / 2, z, s, s, s, tone, { bias: 3 }); }
// a label in the illustration's voice: dot, hairline leader, mono caps, and a tight number
export function label(g, iso, x, y, z, o) {
  const a = o.a ?? 1; if (a <= 0) return; const [ax, ay] = iso.P(x, y, z), up = o.up ?? 64, len = 28, dir = o.dir ?? 1;
  const s1 = eo(seg(a, 0, .2)), s2 = eo(seg(a, .1, .45)), s3 = eo(seg(a, .4, .6)), s4 = seg(a, .5, 1);
  g.save(); g.globalAlpha = o.fade ?? 1; g.strokeStyle = 'rgba(20,24,32,.5)'; g.lineWidth = 1;
  g.beginPath(); g.moveTo(ax + .5, ay); g.lineTo(ax + .5, ay - up * s2 + .5); if (s3 > 0) g.lineTo(ax + dir * len * s3, ay - up + .5); g.stroke();
  g.beginPath(); g.arc(ax + .5, ay, 3.5 * s1, 0, 6.283); g.fillStyle = o.dot || INK; g.fill();
  if (s4 > 0) {
    const tx = ax + dir * (len + 10), ty = ay - up + 4; g.textAlign = dir > 0 ? 'left' : 'right';
    g.beginPath(); const wv = 460 * eo(s4); g.rect(dir > 0 ? tx - 4 : tx + 4 - wv, ty - 60, wv, 140); g.clip(); g.textBaseline = 'alphabetic';
    g.font = `500 13px ${MONO}`; g.letterSpacing = '1.8px'; g.fillStyle = T2; g.fillText(o.title, tx, ty);
    if (o.num) {
      g.font = `600 32px ${TIGHT}`; g.letterSpacing = '-1px'; const nw = g.measureText(o.num).width;
      g.font = `500 12px ${MONO}`; g.letterSpacing = '1.6px'; const uw = o.unit ? g.measureText(o.unit).width + 9 : 0;
      const nx = dir > 0 ? tx : tx - uw;
      g.font = `600 32px ${TIGHT}`; g.letterSpacing = '-1px'; g.fillStyle = o.red ? REDC : INK; g.fillText(o.num, nx, ty + 42);
      if (o.unit) { g.font = `500 12px ${MONO}`; g.letterSpacing = '1.6px'; g.fillStyle = T2; g.fillText(o.unit, dir > 0 ? tx + nw + 9 : tx, ty + 42); }
    }
  }
  g.restore();
}
// every loop ends the same way: the blocks sink, the labels fade, and the first frame returns
export const exit = (t, DUR) => 1 - eio(seg(t, DUR - .8, DUR - .15));
export const cam = (x, y, k) => ({ x, y, z: 0, k });
export function camPath(K, t) { // K: [[t, x, y, k], ...], log zoom
  let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1], f = eio(seg(t, a[0], b[0]));
  return { x: lerp(a[1], b[1], f), y: lerp(a[2], b[2], f), z: 0, k: Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), f)) };
}
