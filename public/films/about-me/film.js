// About me, as a mid-century classroom card. Silent; the words are caption cards.
// Every line on screen is copied from the side-panel deck's opening (TREATMENT.md).
// Colours are the portfolio's own: ink #1e2738, deep blue #1f4a8a, the page ground, and the
// prototype tints (catalog teal, platform blue, 605 purple), used as pale grounds.
import { PAL, setClock, shape, ink, plane, text, fit, measure, star, sparkle, rays, dashed, arrow, paperFinish,
  ellipse, rrect, rect, spline, xform, move, clamp, lerp, seg, ss, eo, eio, back, twos, TAU, REG } from './engine/toon.js';
import { drawOwner, drawHand } from './engine/chars.js';

export const W = 1920, H = 1080;

// ---------------------------------------------------------------- palette (portfolio only)
const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, k) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const INK = '#1E2738', BLUE = '#1F4A8A', PAPER = '#F3F4F6', WHITE = '#FFFFFF';
const TEAL = '#008481', PLAT = '#006BBE', PURP = '#8745C6', WASH = '#DFE7F3';
const tint = (c, k) => mix(c, WHITE, k), shade = (c, k) => mix(c, INK, k);
Object.assign(PAL, {
  paper: PAPER, paperD: '#E3E7EE', paperDD: '#C9D1DE', ink: INK, inkSoft: '#3A4456', white: WHITE,
  top: BLUE, topD: shade(BLUE, 0.35), band: '#1A1212',
  coral: BLUE, coralD: '#8E4A44', coralL: '#C98A7E',                 // lips use coralD/L
  skin: '#B47F5C', skinD: '#956446', hair: '#1A1212', pink: '#A9664F',
  mustard: tint(BLUE, 0.55), teal: TEAL, blue: PLAT,
});
REG.dx = 5; REG.dy = 4;

// ---------------------------------------------------------------- timeline
// scene order follows her about-me text (19 Nov 2026): who, engineer, catalog, seven areas, team, 605, close
const GROUND = [WASH, tint(BLUE, 0.86), tint(PURP, 0.82), tint(TEAL, 0.82), PAPER, tint(PLAT, 0.84), WASH, tint(BLUE, 0.8), WASH];
const MEDAL = [tint(BLUE, 0.5), tint(PLAT, 0.35), tint(PURP, 0.35), tint(TEAL, 0.3), tint(BLUE, 0.4), tint(PLAT, 0.3), tint(BLUE, 0.3), tint(PURP, 0.4)];
const AREAS = ['Discovery', 'Access', 'Lineage', 'Observability', 'Data maturity', 'Instrumentation', 'Pipeline authoring'];

// ---------------------------------------------------------------- helpers
const pop = (t, t0, d = 0.28) => back(seg(t, t0, t0 + d), 1.9);
const FLOOR = 800;
function ground(ctx, col) {
  ctx.fillStyle = col; ctx.fillRect(0, 0, W, H);
  plane(ctx, rect(0, FLOOR, W, H - FLOOR), shade(col, 0.07));
  ink(ctx, [[60, FLOOR], [700, FLOOR]], 4, { seed: 11, breaks: 0.2 });
  ink(ctx, [[760, FLOOR], [1260, FLOOR]], 4, { seed: 12, breaks: 0.2 });
  ink(ctx, [[1330, FLOOR], [1860, FLOOR]], 4, { seed: 13, breaks: 0.2 });
}
// captions grow when the film is shown small (a phone), so they stay readable
let CAP = 1;
export function setCaptionScale(k) { CAP = clamp(k, 1, 2.6); }
function caption(ctx, t) {
  const c = CAPS.find(([a, b]) => t >= a && t < b); if (!c) return;
  const [t0, t1, str] = c;
  const a = Math.min(ss(seg(t, t0, t0 + 0.18)), 1 - ss(seg(t, t1 - 0.18, t1)));
  const f = fit(ctx, str, '500 {px}px Mulish', Math.round(40 * CAP), CAP > 1 ? 1760 : 1380, CAP > 1 ? 3 : 2, Math.round(30 * CAP));
  const lw = Math.max(...f.lines.map(l => measure(ctx, l, f.font)));
  const w = lw + 140, h = 34 + f.lines.length * f.px * 1.22, x = W / 2 - w / 2, y = H - 48 - h;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - a) * 12);
  shape(ctx, rrect(x, y, w, h, 14), { fill: WHITE, line: 3.2, seed: 901, grain: 0.12, breaks: 0.08, off: [5, 5] });
  star(ctx, x + 34, y + h / 2, 14, { n: 8, inner: 0.4, fill: BLUE, off: [0, 0], rot: t * 0.8 });
  star(ctx, x + w - 34, y + h / 2, 14, { n: 8, inner: 0.4, fill: BLUE, off: [0, 0], rot: -t * 0.8 });
  f.lines.forEach((l, i) => text(ctx, l, W / 2, y + 17 + f.px * 0.95 + i * f.px * 1.22, { font: f.font, fill: INK, align: 'center' }));
  ctx.restore();
}
function tag(ctx, t, t0, str, x, y, o = {}) {
  const k = pop(t, t0); if (k <= 0) return;
  const f = fit(ctx, str, `${o.weight || 600} {px}px Mulish`, o.px || 36, o.maxW || 560, 2, 24);
  const w = Math.max(...f.lines.map(l => measure(ctx, l, f.font))) + 96, h = 30 + f.lines.length * f.px * 1.2;
  const X = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
  ctx.save(); ctx.translate(X + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-(X + w / 2), -(y + h / 2));
  shape(ctx, rrect(X, y, w, h, 14), { fill: WHITE, line: 3.6, seed: 710, grain: 0.12, off: [6, 5] });
  star(ctx, X + 38, y + h / 2, 16, { n: 8, inner: 0.42, fill: o.star || BLUE, off: [0, 0], rot: t * 0.6 });
  f.lines.forEach((l, i) => text(ctx, l, X + 66, y + 15 + f.px * 0.92 + i * f.px * 1.2, { font: f.font, fill: INK }));
  ctx.restore();
}
function medallion(ctx, t, tStamp, x, y, i, r = 96) {
  const k = pop(t, tStamp, 0.24); if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate((1 - k) * 0.4);
  star(ctx, 0, 0, r * 1.2, { n: 16, inner: 0.84, fill: WHITE, off: [0, 0], rot: i * 0.2 });
  shape(ctx, ellipse(0, 0, r, r, 64), { fill: MEDAL[i % MEDAL.length], line: 5, seed: 730 + i, grain: 0.3 });
  text(ctx, String(i + 1), 0, r * 0.38, { font: `600 ${Math.round(r * 1.05)}px Spartan`, fill: INK, plate: WHITE, off: [5, 5], align: 'center' });
  ctx.restore();
}
function kanchi(ctx, t, x, o = {}) {
  const u = twos(t);
  const blink = [1.7, 4.3, 7.1].some(b => (u % 9) > b && (u % 9) < b + 0.13) ? 1 : 0;
  drawOwner(ctx, { x, y: o.y ?? FLOOR, s: o.s ?? 1, dir: o.dir ?? 1, view: o.view || 'q', face: o.face || 'happy', blink, ...o.pose }, t);
}
// a plain geometric person (the team, the catalog's visitors)
function person(ctx, x, y, s, top, hair, seed, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (o.shadow !== false) { ctx.save(); ctx.globalAlpha = 0.14; ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(4, 2, 46, 7, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  shape(ctx, [[-26, -150], [26, -150], [20, -8], [-20, -8]], { fill: PAL.inkSoft, line: 3.4, seed: seed, grain: 0.25, breaks: 0.15 });
  shape(ctx, spline([[-38, -150], [-30, -222], [30, -222], [38, -150], [0, -140]], true, 5), { fill: top, line: 3.6, seed: seed + 1, grain: 0.3, breaks: 0.15 });
  // long hair falls behind the face; the fringe sits on top of it
  if (o.long) shape(ctx, spline([[-38, -276], [-30, -302], [30, -302], [40, -276], [42, -214], [-42, -214]], true, 5), { fill: hair, line: 0, seed: seed + 5, grain: 0.25 });
  shape(ctx, ellipse(0, -258, 30, 36, 30), { fill: o.skin || '#C08A66', line: 3.6, seed: seed + 2, grain: 0.1, breaks: 0.2 });
  shape(ctx, spline([[-32, -262], [-22, -296], [24, -296], [34, -262], [14, -278], [-14, -276]], true, 5), { fill: hair, line: 0, seed: seed + 3, grain: 0.25 });
  shape(ctx, ellipse(-10, -258, 3.6, 5, 10), { fill: INK, line: 0, off: [0, 0], grain: 0 });
  shape(ctx, ellipse(10, -258, 3.6, 5, 10), { fill: INK, line: 0, off: [0, 0], grain: 0 });
  ink(ctx, spline([[-9, -238], [0, -233], [9, -238]], false, 4), 2.6, { seed: seed + 4 });
  ctx.restore();
}
// small line icons for the seven areas, drawn in a 100-unit box
function areaIcon(ctx, i, cx, cy, s) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s / 100, s / 100);
  const W2 = 7;
  if (i === 0) { ink(ctx, ellipse(-8, -8, 24, 24, 36), W2, { closed: true, seed: 401 }); ink(ctx, [[10, 10], [34, 34]], W2 + 2, { seed: 402, taper: false }); }
  else if (i === 1) { ink(ctx, ellipse(-16, 0, 18, 18, 30), W2, { closed: true, seed: 403 }); ink(ctx, [[2, 0], [38, 0], [38, 14]], W2, { seed: 404, taper: false }); ink(ctx, [[24, 0], [24, 12]], W2, { seed: 405, taper: false }); }
  else if (i === 2) { [[-28, -20], [-28, 20], [6, 0], [32, -24], [32, 24]].forEach(([x, y], k) => shape(ctx, ellipse(x, y, 9, 9, 16), { fill: WHITE, line: 5, seed: 410 + k, off: [0, 0], grain: 0 }));
    ink(ctx, [[-20, -16], [-2, -4]], 5, { seed: 416 }); ink(ctx, [[-20, 16], [-2, 4]], 5, { seed: 417 }); ink(ctx, [[14, -4], [24, -18]], 5, { seed: 418 }); ink(ctx, [[14, 4], [24, 18]], 5, { seed: 419 }); }
  else if (i === 3) { ink(ctx, [[-40, 6], [-18, 6], [-8, -26], [6, 30], [16, -6], [40, -6]], W2, { seed: 420 }); }
  else if (i === 4) { shape(ctx, spline([[0, -38], [32, -26], [28, 14], [0, 38], [-28, 14], [-32, -26]], true, 5), { fill: WHITE, line: 6, seed: 421, off: [0, 0], grain: 0 }); ink(ctx, [[-14, 0], [-3, 12], [16, -12]], W2, { seed: 422 }); }
  else if (i === 5) { shape(ctx, [[-18, -34], [-18, 26], [-4, 12], [8, 36], [18, 30], [6, 6], [24, 6]], { fill: WHITE, line: 6, seed: 423, off: [0, 0], grain: 0 }); }
  else { [-30, 0, 30].forEach((x, k) => shape(ctx, rrect(x - 11, -11, 22, 22, 5), { fill: WHITE, line: 5, seed: 430 + k, off: [0, 0], grain: 0 })); ink(ctx, [[-19, 0], [-11, 0]], 5, { seed: 434 }); ink(ctx, [[11, 0], [19, 0]], 5, { seed: 435 }); }
  ctx.restore();
}

// ---------------------------------------------------------------- scenes (each returns its iris focus)
function s0(ctx, t) {   // who I am
  ground(ctx, GROUND[0]);
  rays(ctx, 520, 520, 30, 900, WHITE, { rot: t * 0.04, alpha: 0.35, r0: 120 });
  const k = pop(t, 0.15, 0.35);
  ctx.save(); ctx.translate(520, FLOOR); ctx.scale(k, k); ctx.translate(-520, -FLOOR);
  const wave = t > 1.0 && t < 3.0 ? Math.sin(twos(t) * 9) * 0.22 : 0;
  const up = ss(seg(twos(t), 0.9, 1.15)) * (1 - ss(seg(twos(t), 3.0, 3.25)));
  kanchi(ctx, t, 520, { view: 'front', pose: { armF: { a1: lerp(1.36, -0.75, up), a2: lerp(1.5, -1.45 + wave, up) }, handF: 'open' } });
  ctx.restore();
  sparkle(ctx, 300, 260, 30 + 6 * Math.sin(twos(t) * 3), { fill: WHITE });
  sparkle(ctx, 760, 210, 22, { fill: BLUE, rot: 0.3 });
  // script name writes on, then the slab title stamps
  const wr = eo(seg(t, 0.8, 1.9));
  if (wr > 0) { ctx.save(); ctx.beginPath(); ctx.rect(860, 160, 1000 * wr, 200); ctx.clip();
    text(ctx, 'Kanchi Bhawalkar', 870, 300, { font: '600 104px Spartan', fill: INK, plate: tint(BLUE, 0.55), off: [5, 4] }); ctx.restore(); }
  const L = ['Product Design Leader,', 'AI and data platforms'];
  L.forEach((l, i) => { const kk = pop(t, 2.1 + i * 0.35, 0.26); if (kk <= 0) return;
    ctx.save(); ctx.translate(880, 420 + i * 92); ctx.scale(kk, kk);
    text(ctx, l, 0, 0, { font: '600 64px Spartan', fill: INK, plate: WHITE, off: [4, 4] }); ctx.restore(); });
  medallion(ctx, t, SD - 0.6, 1560, 730, POS);
  return [1560, 730];
}
function s1(ctx, t) {   // engineer to designer
  ground(ctx, GROUND[1]);
  const flip = seg(twos(t), 7.6, 8.3), sx = Math.abs(Math.cos(flip * Math.PI)), isUI = flip > 0.5;
  const cx = 1150, cy = 470, w = 760, h = 440;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(Math.max(0.04, sx), 1); ctx.translate(-cx, -cy);
  shape(ctx, rrect(cx - w / 2, cy - h / 2, w, h, 22), { fill: isUI ? WHITE : INK, line: 5, seed: 501, grain: 0.2 });
  if (!isUI) {
    text(ctx, '{ }', cx - w / 2 + 50, cy - h / 2 + 100, { font: '600 72px Spartan', fill: tint(BLUE, 0.5) });
    [[0.62, BLUE], [0.44, TEAL], [0.72, tint(BLUE, 0.5)], [0.36, WHITE], [0.55, tint(PLAT, 0.3)]].forEach(([k, c], i) => {
      const wv = (w - 120) * k * clamp((t - 0.4 - i * 0.18) * 2.4);
      if (wv > 0) shape(ctx, rrect(cx - w / 2 + 60 + (i % 2) * 40, cy - h / 2 + 150 + i * 46, wv, 18, 9), { fill: c, line: 0, seed: 510 + i, grain: 0.1 }); });
  } else {
    shape(ctx, rrect(cx - w / 2 + 50, cy - h / 2 + 50, w - 100, 70, 35), { fill: PAPER, line: 4, seed: 520 });
    ink(ctx, ellipse(cx - w / 2 + 100, cy - h / 2 + 82, 16, 16, 24), 5, { closed: true, seed: 521 }); ink(ctx, [[cx - w / 2 + 112, cy - h / 2 + 94], [cx - w / 2 + 126, cy - h / 2 + 108]], 5, { seed: 522 });
    [0, 1, 2].forEach(i => { const kk = pop(t, 8.4 + i * 0.2); if (kk <= 0) return;
      const y = cy - h / 2 + 160 + i * 76;
      shape(ctx, rrect(cx - w / 2 + 50, y, (w - 100) * kk, 58, 12), { fill: i === 0 ? tint(BLUE, 0.82) : WHITE, line: 3.4, seed: 530 + i });
      shape(ctx, rrect(cx - w / 2 + 74, y + 20, 220 * kk, 16, 8), { fill: i === 0 ? BLUE : PAL.paperDD, line: 0, seed: 540 + i }); });
  }
  ctx.restore();
  // Kanchi points at the card; her hand flips it on the beat
  const reach = ss(seg(twos(t), 6.8, 7.5));
  kanchi(ctx, t, 400, { view: 'q', face: reach > 0.5 ? 'focus' : 'happy', pose: { armF: { a1: lerp(1.3, -0.1, reach), a2: lerp(1.52, -0.25, reach) }, handF: reach > 0.5 ? 'point' : 'open' } });
  tag(ctx, t, 0.7, 'TIBCO · Java', 1240, 120, { px: 40 });
  tag(ctx, t, 4.2, 'College theater: building shows', 200, 120, { px: 30, star: PURP, weight: 500 });
  tag(ctx, t, 10.4, 'M.S. in HCI, University of Michigan', 1000, 712, { px: 32, star: TEAL });
  medallion(ctx, t, SD - 0.6, cx, cy, POS);
  return [cx, cy];
}
function s2(ctx, t) {   // 605
  ground(ctx, GROUND[2]);
  const cx = 820, cy = 500;
  ink(ctx, [[cx - 40, cy - 250], [cx - 130, cy - 360]], 6, { seed: 601 }); ink(ctx, [[cx + 40, cy - 250], [cx + 140, cy - 350]], 6, { seed: 602 });
  shape(ctx, rrect(cx - 360, cy - 250, 720, 500, 60), { fill: PURP, line: 5, seed: 603, grain: 0.35, shade: [{ pts: rect(cx + 250, cy - 260, 140, 520), color: shade(PURP, 0.3), alpha: 0.6 }] });
  shape(ctx, rrect(cx - 300, cy - 200, 520, 400, 40), { fill: WHITE, line: 4.5, seed: 604 });
  [[0, 0.45], [1, 0.7], [2, 0.55], [3, 0.92]].forEach(([i, v]) => {
    const g = eo(seg(t, 0.8 + i * 0.35, 1.4 + i * 0.35)), bh = 280 * v * g;
    if (bh > 1) shape(ctx, rect(cx - 250 + i * 110, cy + 160 - bh, 70, bh), { fill: i === 3 ? PURP : tint(PURP, 0.55), line: 3.4, seed: 610 + i, grain: 0.2 }); });
  ink(ctx, [[cx - 260, cy + 162], [cx + 190, cy + 162]], 4, { seed: 615 });
  [0, 1].forEach(i => shape(ctx, ellipse(cx + 300, cy - 110 + i * 90, 26, 26, 24), { fill: tint(PURP, 0.5), line: 4, seed: 620 + i }));
  const k = pop(t, 3.2, 0.32);
  if (k > 0) { ctx.save(); ctx.translate(1440, 380); ctx.scale(k, k); ctx.rotate(-0.08);
    rays(ctx, 0, 0, 24, 260, WHITE, { rot: t * 0.1, alpha: 0.6, r0: 60 });
    star(ctx, 0, 0, 190, { n: 18, inner: 0.78, fill: BLUE, line: 5, off: [6, 5], rot: 0.1 });
    text(ctx, '$20M+', 0, 30, { font: '600 80px Spartan', fill: WHITE, plate: INK, off: [5, 5], align: 'center' }); ctx.restore(); }
  tag(ctx, t, 0.5, '605 · TV advertising analytics', 1120, 690, { px: 34, star: PURP });
  tag(ctx, t, 1.6, 'Platform, Indxr and Impact', 1120, 790, { px: 34, star: PURP });
  medallion(ctx, t, SD - 0.6, cx, cy, POS);
  return [cx, cy];
}
function s3(ctx, t) {   // the catalog
  ground(ctx, GROUND[3]);
  const cx = 620, top = 230, cw = 520, ch = 570;
  shape(ctx, rrect(cx - cw / 2, top, cw, ch, 18), { fill: TEAL, line: 5, seed: 701, grain: 0.35, shade: [{ pts: rect(cx + cw / 2 - 70, top - 10, 90, ch + 20), color: shade(TEAL, 0.3), alpha: 0.55 }] });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    const i = r * 3 + c, out = eo(seg(t, 0.6 + i * 0.22, 0.9 + i * 0.22)) * (i % 4 === 1 ? 28 : 12);
    const x = cx - cw / 2 + 34 + c * 156, y = top + 40 + r * 130;
    shape(ctx, rrect(x, y + out * 0.3, 138, 104, 10), { fill: tint(TEAL, 0.6), line: 3.6, seed: 710 + i, grain: 0.15 });
    shape(ctx, rrect(x + 39, y + 40 + out * 0.3, 60, 22, 8), { fill: WHITE, line: 3, seed: 730 + i, grain: 0 });
  }
  // a steady stream of people walking in from the right (bodies held, on twos)
  const u = twos(t);
  for (let i = 0; i < 9; i++) {
    const start = 0.3 + i * 0.55, p = (u - start) / 3.2; if (p <= 0) continue;
    const x = lerp(2000, 980 + (i % 3) * 120, ss(clamp(p))), bob = p < 1 ? Math.abs(Math.sin(u * 10 + i)) * 6 : 0;
    person(ctx, x, FLOOR - bob, 0.86, [BLUE, PLAT, TEAL, PURP][i % 4], ['#1A1212', '#3A2A20', '#6B4A30'][i % 3], 760 + i * 7, { long: i % 2 === 0 });
  }
  tag(ctx, t, 4.2, 'search, trust signals, Kafka topics, a data map', 1060, 150, { px: 30, star: TEAL, maxW: 700 });
  tag(ctx, t, 8.2, 'old tool retired', 1060, 400, { px: 34, star: PURP });
  tag(ctx, t, 8.8, 'top-five clicks: 68% to 96%', 1060, 500, { px: 36, star: TEAL });
  tag(ctx, t, 1.0, 'Intuit, 2021: replacing a paid catalog', 1060, 280, { px: 30, star: BLUE, weight: 500 });
  medallion(ctx, t, SD - 0.6, cx, top + ch / 2, POS);
  return [cx, top + ch / 2];
}
function s4(ctx, t) {   // seven areas
  ground(ctx, GROUND[4]);
  text(ctx, 'Seven product areas', W / 2, 200, { font: '600 68px Spartan', fill: INK, plate: tint(BLUE, 0.6), off: [4, 4], align: 'center' });
  const y = 470, x0 = 270, dx = 230;
  const lineK = eo(seg(t, 0.4, 4.4));
  if (lineK > 0) dashed(ctx, [[x0 - 120, y], [x0 + dx * 6 + 120, y]], 5, 18, 12, -t * 30, INK, lineK);
  AREAS.forEach((n, i) => {
    const k = pop(t, 0.6 + i * 0.55, 0.26); if (k <= 0) return;
    const x = x0 + i * dx;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    star(ctx, 0, 0, 104, { n: 16, inner: 0.84, fill: WHITE, off: [0, 0], rot: i * 0.2 });
    shape(ctx, ellipse(0, 0, 86, 86, 56), { fill: [tint(BLUE, 0.7), tint(PLAT, 0.7), tint(TEAL, 0.7), tint(PURP, 0.75)][i % 4], line: 4.5, seed: 801 + i, grain: 0.3 });
    areaIcon(ctx, i, 0, 0, 92);
    ctx.restore();
    const f = fit(ctx, n, '600 {px}px Mulish', 30, 210, 2, 24);
    const a = ss(seg(t, 0.75 + i * 0.55, 1.0 + i * 0.55));
    f.lines.forEach((l, j) => text(ctx, l, x, y + 150 + j * f.px * 1.15, { font: f.font, fill: INK, align: 'center', alpha: a }));
  });
  sparkle(ctx, 1700, 230, 26, { fill: BLUE, rot: t });
  medallion(ctx, t, SD - 0.6, W / 2, y, POS);
  return [W / 2, y];
}
function s5(ctx, t) {   // search
  ground(ctx, GROUND[5]);
  const bx = 220, by = 220, bw = 900;
  shape(ctx, rrect(bx, by, bw, 110, 55), { fill: WHITE, line: 5, seed: 901 });
  ink(ctx, ellipse(bx + 70, by + 52, 22, 22, 30), 6, { closed: true, seed: 902 }); ink(ctx, [[bx + 86, by + 68], [bx + 104, by + 86]], 7, { seed: 903 });
  const q = 'revenue by region', n = Math.floor(clamp((twos(t) - 0.5) / 1.2) * q.length);
  text(ctx, q.slice(0, n), bx + 130, by + 72, { font: '500 44px Mulish', fill: INK });
  if (Math.floor(t * 2) % 2 === 0) ink(ctx, [[bx + 136 + measure(ctx, q.slice(0, n), '500 44px Mulish'), by + 30], [bx + 136 + measure(ctx, q.slice(0, n), '500 44px Mulish'), by + 86]], 4, { seed: 904, taper: false });
  // the finger taps search on the beat
  const tap = seg(twos(t), 1.7, 2.1), press = tap > 0.4 && tap < 0.8 ? 6 : 0;
  drawHand(ctx, bx + bw - 30, by + 160 - press - (1 - ss(tap)) * 60, -1.9, 'point', 1, 1.6);
  [0, 1, 2].forEach(i => { const k = pop(t, 2.3 + i * 0.2); if (k <= 0) return;
    const y = by + 160 + i * 120;
    shape(ctx, rrect(bx, y, bw * k, 98, 16), { fill: i === 0 ? WHITE : tint(PLAT, 0.9), line: 4, seed: 910 + i });
    shape(ctx, rrect(bx + 30, y + 24, 300 * k, 20, 10), { fill: i === 0 ? PLAT : PAL.paperDD, line: 0, seed: 920 + i });
    shape(ctx, rrect(bx + 30, y + 56, 480 * k, 14, 7), { fill: PAL.paperD, line: 0, seed: 925 + i });
    if (i === 0) [0, 1, 2, 3, 4].forEach(j => star(ctx, bx + bw - 200 + j * 34, y + 49, 13, { n: 5, inner: 0.45, fill: j < 4 ? BLUE : PAL.paperDD, off: [0, 0] })); });
  // the round call-out with the result
  const k = back(seg(t, 3.0, 3.35), 1.5);
  if (k > 0) {
    const cx = 1500, cy = 430, R = 240 * k;
    dashed(ctx, [[cx - R - 14, cy + 30], [bx + bw + 10, by + 210]], 4, 14, 10, -t * 40, INK, clamp(k));
    shape(ctx, ellipse(cx, cy, R + 16, R + 16, 72), { fill: WHITE, line: 4.5, seed: 930, grain: 0.12 });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    text(ctx, 'first result right', 0, -86, { font: '600 30px Mulish', fill: INK, align: 'center' });
    text(ctx, '81.31%', 0, -12, { font: '600 58px Spartan', fill: PAL.inkSoft, align: 'center' });
    arrow(ctx, [0, 8], [0, 58], { u: seg(t, 3.5, 3.9), fill: BLUE, w: 6, head: 24, bend: 0 });
    text(ctx, '89.24%', 0, 136, { font: '600 74px Spartan', fill: BLUE, plate: WHITE, off: [4, 4], align: 'center', alpha: ss(seg(t, 3.8, 4.0)) });
    ctx.restore();
  }
  medallion(ctx, t, SD - 0.6, bx + bw / 2, by + 55, POS);
  return [bx + bw / 2, by + 55];
}
function s6(ctx, t) {   // the data agent
  ground(ctx, GROUND[6]);
  // the question bubble
  const k1 = pop(t, 0.3);
  if (k1 > 0) { ctx.save(); ctx.translate(430, 300); ctx.scale(k1, k1);
    shape(ctx, [...rrect(-260, -110, 520, 220, 40), ], { fill: WHITE, line: 5, seed: 1001 });
    shape(ctx, [[-120, 104], [-170, 170], [-60, 108]], { fill: WHITE, line: 0, seed: 1002, grain: 0 });
    ink(ctx, [[-120, 110], [-170, 170], [-60, 110]], 5, { seed: 1003 });
    text(ctx, '?', -190, 40, { font: '600 120px Spartan', fill: BLUE, plate: WHITE, off: [4, 4] });
    [0, 1, 2].forEach(i => shape(ctx, rrect(-90, -60 + i * 46, [300, 240, 180][i], 22, 11), { fill: i ? PAL.paperDD : INK, line: 0, seed: 1004 + i }));
    ctx.restore(); }
  // the answer card, with its check
  const k2 = pop(t, 2.6);
  if (k2 > 0) { ctx.save(); ctx.translate(1440, 360); ctx.scale(k2, k2);
    shape(ctx, rrect(-280, -170, 560, 340, 24), { fill: WHITE, line: 5, seed: 1010 });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) shape(ctx, rrect(-240 + c * 160, -120 + r * 66, 140, 40, 8), { fill: r === 0 ? tint(PLAT, 0.75) : PAPER, line: 2.6, seed: 1020 + r * 3 + c });
    shape(ctx, ellipse(240, -160, 46, 46, 30), { fill: TEAL, line: 4.5, seed: 1040 });
    ink(ctx, [[218, -160], [234, -144], [262, -176]], 7, { seed: 1041 });
    ctx.restore(); }
  // the clock between them sweeps from 45 minutes down to 4
  const cx = 930, cy = 560, R = 150, sweep = eio(seg(t, 1.2, 3.6));
  shape(ctx, ellipse(cx, cy, R, R, 60), { fill: tint(BLUE, 0.85), line: 5, seed: 1050, grain: 0.2 });
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; ink(ctx, [[cx + Math.cos(a) * (R - 26), cy + Math.sin(a) * (R - 26)], [cx + Math.cos(a) * (R - 10), cy + Math.sin(a) * (R - 10)]], 4, { seed: 1060 + i, taper: false }); }
  const mins = Math.round(lerp(45, 4, sweep)), ang = -Math.PI / 2 + mins / 60 * TAU;
  shape(ctx, [[cx, cy - 6], [cx + Math.cos(ang) * (R - 34), cy + Math.sin(ang) * (R - 34)], [cx, cy + 6]], { fill: INK, line: 4, seed: 1070, off: [0, 0] });
  shape(ctx, ellipse(cx, cy, 12, 12, 16), { fill: BLUE, line: 3, seed: 1071 });
  const done = sweep >= 1;
  text(ctx, `${mins} min`, cx, cy + R + 84, { font: done ? '600 76px Spartan' : '600 62px Spartan', fill: done ? BLUE : INK, plate: WHITE, off: [4, 4], align: 'center' });
  if (done) star(ctx, cx + 150, cy + R + 50, 26, { n: 8, inner: 0.4, fill: BLUE, off: [0, 0], rot: t });
  tag(ctx, t, 0.9, 'the data agent', 1220, 640, { px: 34, star: PLAT });
  medallion(ctx, t, SD - 0.6, cx, cy, POS);
  return [cx, cy];
}
function s7(ctx, t) {   // the team
  ground(ctx, GROUND[7]);
  kanchi(ctx, t, 380, { view: 'front', face: 'happy', pose: { armF: { a1: lerp(1.36, 0.2, ss(seg(twos(t), 0.6, 1.0))), a2: lerp(1.5, -0.1, ss(seg(twos(t), 0.6, 1.0))) }, handF: 'open' } });
  const XS = [880, 1200, 1520], TOPS = [PLAT, TEAL, PURP];
  XS.forEach((x, i) => {
    const k = pop(t, 0.4 + i * 0.25); if (k <= 0) return;
    ctx.save(); ctx.translate(x, FLOOR); ctx.scale(k, k); ctx.translate(-x, -FLOOR);
    person(ctx, x, FLOOR, 1.6, TOPS[i], ['#1A1212', '#4A3226', '#2B1E18'][i], 1100 + i * 9, { long: i !== 1, skin: ['#C08A66', '#E0B48E', '#9A6A4B'][i] });
    ctx.restore();
    // a star stamps over each designer, one per beat
    const s = pop(t, 1.6 + i * 0.45, 0.3);
    if (s > 0) { ctx.save(); ctx.translate(x, FLOOR - 560); ctx.scale(s, s);
      rays(ctx, 0, 0, 16, 120, WHITE, { rot: t * 0.3, alpha: 0.6, r0: 30 });
      star(ctx, 0, 0, 64, { n: 5, inner: 0.46, fill: BLUE, line: 4.5, off: [5, 4], rot: 0 }); ctx.restore(); }
  });
  medallion(ctx, t, SD - 0.6, 1200, 360, POS);
  return [1200, 360];
}
function s8(ctx, t) {   // the last circle: back to her
  ground(ctx, GROUND[8]);
  rays(ctx, 520, 520, 30, 900, WHITE, { rot: 0.2, alpha: 0.35, r0: 120 });
  kanchi(ctx, t, 520, { view: 'front', face: 'happy' });
  text(ctx, 'Kanchi Bhawalkar', 870, 330, { font: '600 104px Spartan', fill: INK, plate: tint(BLUE, 0.55), off: [5, 4] });
  text(ctx, 'Product Design Manager', 880, 450, { font: '600 56px Spartan', fill: INK, plate: WHITE, off: [4, 4] });
  text(ctx, 'and Principal Designer', 880, 530, { font: '600 56px Spartan', fill: INK, plate: WHITE, off: [4, 4] });
  for (let i = 0; i < LAST; i++) {
    const k = pop(t, 0.3 + i * 0.12, 0.22); if (k <= 0) continue;
    ctx.save(); ctx.translate(920 + i * 84, 680); ctx.scale(k * 0.32, k * 0.32);
    star(ctx, 0, 0, 115, { n: 16, inner: 0.84, fill: WHITE, off: [0, 0], rot: i * 0.2 });
    shape(ctx, ellipse(0, 0, 96, 96, 56), { fill: MEDAL[i % MEDAL.length], line: 6, seed: 1200 + i, grain: 0.3 });
    text(ctx, String(i + 1), 0, 36, { font: '600 100px Spartan', fill: INK, plate: WHITE, off: [5, 5], align: 'center' });
    ctx.restore();
  }
  return [520, 400];
}
// ---------------------------------------------------------------- how I manage (from the homepage Management tab)
function m1(ctx, t) {   // the team was small for the work: a seesaw, sixteen product managers against the designers
  ground(ctx, tint(BLUE, 0.88));
  const px = 960, py = 690, a = -0.11 * eio(seg(t, 0.5, 3.4));
  shape(ctx, [[px - 70, FLOOR], [px, py + 6], [px + 70, FLOOR]], { fill: INK, line: 0, seed: 1301, grain: 0.2, off: [0, 0] });
  ctx.save(); ctx.translate(px, py); ctx.rotate(a);
  shape(ctx, rrect(-760, 0, 1520, 26, 10), { fill: tint(BLUE, 0.4), line: 4.5, seed: 1302, grain: 0.3 });
  for (let i = 0; i < 16; i++) { const k = pop(t, 0.3 + i * 0.12, 0.22); if (k <= 0) continue;
    const x = -720 + i * 40;
    ctx.save(); ctx.translate(x, 0); ctx.scale(k, k); ctx.translate(-x, 0);
    person(ctx, x, 0, 0.42, [PLAT, TEAL, PURP, tint(BLUE, 0.3)][i % 4], ['#1A1212', '#3A2A20', '#6B4A30'][i % 3], 1310 + i * 3, { long: i % 3 === 0, shadow: false });
    ctx.restore(); }
  [[300, 1, 1], [420, 1, 1], [540, 1, 1], [640, 0.45, 0.78], [720, 0.45, 0.78]].forEach(([x, al, sc], i) => {
    const k = pop(t, 2.4 + i * 0.2, 0.24); if (k <= 0) return;
    ctx.save(); ctx.globalAlpha *= al; ctx.translate(x, 0); ctx.scale(k, k); ctx.translate(-x, 0);
    person(ctx, x, 0, 0.62 * sc, BLUE, ['#1A1212', '#4A3226', '#2B1E18', '#1A1212', '#3A2A20'][i], 1380 + i * 5, { long: i !== 1, shadow: false });
    ctx.restore(); });
  ctx.restore();
  tag(ctx, t, 1.4, 'sixteen product managers', 200, 170, { px: 34, star: PLAT });
  tag(ctx, t, 3.2, 'three designers, and two more indirectly', 1060, 170, { px: 34, star: BLUE });
  medallion(ctx, t, SD - 0.6, px, py - 40, POS);
  return [px, py - 40];
}
function m2(ctx, t) {   // one tracker, one research base
  ground(ctx, WASH);
  const x = 150, y = 150, w = 900, rh = 74;
  shape(ctx, rrect(x, y, w, 110 + rh * 5, 20), { fill: WHITE, line: 5, seed: 1401 });
  text(ctx, 'One tracker', x + 40, y + 70, { font: '600 46px Spartan', fill: INK });
  const ST = [[TEAL, 'shipped'], [PLAT, 'designing'], [PURP, 'review'], [TEAL, 'shipped'], [PLAT, 'designing']];
  ST.forEach(([c, label], i) => { const k = pop(t, 0.5 + i * 0.3, 0.24); if (k <= 0) return;
    const ry = y + 110 + i * rh;
    ink(ctx, [[x + 30, ry], [x + w - 30, ry]], 2.6, { seed: 1410 + i, taper: false, color: PAL.paperDD });
    shape(ctx, rrect(x + 40, ry + 24, 340 * k, 22, 11), { fill: PAL.paperDD, line: 0, seed: 1420 + i });
    shape(ctx, ellipse(x + 470, ry + 36, 22, 22, 20), { fill: tint(BLUE, 0.6), line: 3, seed: 1430 + i });
    shape(ctx, rrect(x + w - 230, ry + 16, 180 * k, 40, 20), { fill: tint(c, 0.75), line: 3, seed: 1440 + i });
    text(ctx, label, x + w - 140, ry + 45, { font: '600 24px Mulish', fill: INK, align: 'center', alpha: k }); });
  // the research base: a stack of notes and a counter
  const n = Math.round(2890 * eo(seg(t, 3.0, 5.0)));
  for (let i = 0; i < 7; i++) { const k = pop(t, 3.0 + i * 0.18, 0.22); if (k <= 0) continue;
    shape(ctx, xform(rrect(-120, -80, 240, 160, 10), 1440 + (i % 2 ? 8 : -6), 520 - i * 26, (i % 3 - 1) * 0.05, k), { fill: i % 2 ? WHITE : tint(TEAL, 0.85), line: 3.6, seed: 1450 + i }); }
  if (t > 3.0) text(ctx, `${n.toLocaleString('en-US')} notes`, 1440, 215, { font: '600 64px Spartan', fill: BLUE, plate: WHITE, off: [4, 4], align: 'center' });
  tag(ctx, t, 5.6, 'Query insights · shipped 2025', 1160, 640, { px: 30, star: TEAL });
  tag(ctx, t, 6.0, 'Collections · shipped 2025', 1160, 730, { px: 30, star: TEAL });
  medallion(ctx, t, SD - 0.6, 600, 420, POS);
  return [600, 420];
}
function m3(ctx, t) {   // design moves upstream
  ground(ctx, tint(TEAL, 0.86));
  const ST = ['Problem', 'Specification', 'Design', 'Build'], y = 470, x0 = 330, dx = 420;
  ink(ctx, [[x0, y], [x0 + dx * 3, y]], 6, { seed: 1501, upto: eo(seg(t, 0.2, 1.2)) });
  ST.forEach((n, i) => { const k = pop(t, 0.3 + i * 0.25, 0.24); if (k <= 0) return;
    const x = x0 + i * dx;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    shape(ctx, rrect(-150, -64, 300, 128, 24), { fill: WHITE, line: 4.5, seed: 1510 + i });
    text(ctx, n, 0, 14, { font: '600 40px Spartan', fill: INK, align: 'center' });
    ctx.restore(); });
  // the blue flag: design used to join at Design, now joins at Problem
  const u = eio(seg(twos(t), 2.0, 3.4)), fx = lerp(x0 + dx * 2, x0, u), fy = y - 200;
  ink(ctx, [[fx, y - 70], [fx, fy - 60]], 6, { seed: 1520, taper: false });
  shape(ctx, [[fx, fy - 60], [fx + 120, fy - 30], [fx, fy]], { fill: BLUE, line: 4, seed: 1521 });
  if (u > 0.05 && u < 1) arrow(ctx, [x0 + dx * 2 - 40, y + 130], [x0 + 40, y + 130], { u, fill: BLUE, w: 6, head: 30, bend: -0.12 });
  tag(ctx, t, 3.5, 'design joins here', x0 - 150, 160, { px: 32, star: BLUE });
  if (u < 0.5) text(ctx, 'design joined here', x0 + dx * 2, y + 140, { font: '500 28px Mulish', fill: PAL.inkSoft, align: 'center', alpha: 1 - u * 2 });
  medallion(ctx, t, SD - 0.6, x0 + dx, y, POS);
  return [x0 + dx, y];
}
// ---------------------------------------------------------------- her script of 19 Nov 2026, evening
function people(ctx, t, n, x0, gap, s, seed, t0 = 0.3) {   // a stream walking in from the right
  const u = twos(t);
  for (let i = 0; i < n; i++) {
    const p = (u - t0 - i * 0.4) / 2.6; if (p <= 0) continue;
    const x = lerp(2000, x0 + i * gap, ss(clamp(p))), bob = p < 1 ? Math.abs(Math.sin(u * 10 + i)) * 6 : 0;
    person(ctx, x, FLOOR - bob, s, [BLUE, PLAT, TEAL, PURP][i % 4], ['#1A1212', '#3A2A20', '#6B4A30'][i % 3], seed + i * 7, { long: i % 2 === 0 });
  }
}
function burst(ctx, t, t0, x, y, str, o = {}) {
  const k = pop(t, t0, 0.32); if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(o.rot ?? -0.08);
  rays(ctx, 0, 0, 24, (o.r || 190) * 1.35, WHITE, { rot: t * 0.1, alpha: 0.6, r0: 60 });
  star(ctx, 0, 0, o.r || 190, { n: 18, inner: 0.78, fill: o.fill || BLUE, line: 5, off: [6, 5], rot: 0.1 });
  text(ctx, str, 0, (o.px || 80) * 0.36, { font: `600 ${o.px || 80}px Spartan`, fill: WHITE, plate: INK, off: [5, 5], align: 'center' });
  ctx.restore();
}
function n1(ctx, t) {   // where I am now: 6,000+ a month, 45 days down to seconds
  ground(ctx, tint(TEAL, 0.84));
  const cx = 470, cy = 430;
  shape(ctx, rrect(cx - 210, cy - 250, 420, 480, 22), { fill: WHITE, line: 5, seed: 1601, grain: 0.15 });
  shape(ctx, rrect(cx - 210, cy - 250, 420, 110, 22), { fill: TEAL, line: 5, seed: 1602, grain: 0.3 });
  [cx - 110, cx + 110].forEach((x, i) => shape(ctx, ellipse(x, cy - 252, 16, 26, 20), { fill: INK, line: 0, seed: 1603 + i, off: [0, 0] }));
  text(ctx, 'to find and use data', cx, cy - 178, { font: '600 34px Mulish', fill: WHITE, align: 'center' });
  const cross = eo(seg(t, 6.6, 7.1));
  text(ctx, '45', cx, cy + 100, { font: '600 200px Spartan', fill: cross > 0 ? PAL.inkSoft : INK, plate: tint(TEAL, 0.6), off: [6, 5], align: 'center' });
  text(ctx, 'days', cx, cy + 180, { font: '600 52px Mulish', fill: INK, align: 'center' });
  if (cross > 0) ink(ctx, [[cx - 170, cy + 120], [cx - 170 + 340 * cross, cy - 20]], 12, { seed: 1610, color: BLUE });
  burst(ctx, t, 7.3, cx + 380, cy + 40, 'seconds', { px: 62, r: 160 });
  people(ctx, t, 8, 960, 112, 0.82, 1620);
  tag(ctx, t, 1.4, '6,000+ people a month', 1060, 150, { px: 38, star: TEAL });
  tag(ctx, t, 0.8, 'Intuit’s data platform', 1060, 270, { px: 30, star: BLUE, weight: 500 });
  medallion(ctx, t, SD - 0.6, cx, cy, POS);
  return [cx, cy];
}
function n2(ctx, t) {   // 20% new data, 80% known sources, then collections
  ground(ctx, WASH);
  // two places to look: new data on the left, the sources people already know on the right
  const L = 380, R = 1460, by = 400;
  shape(ctx, rrect(L - 200, by - 180, 400, 260, 22), { fill: WHITE, line: 5, seed: 1701 });
  text(ctx, '?', L, by - 20, { font: '600 150px Spartan', fill: tint(BLUE, 0.4), align: 'center' });
  text(ctx, 'new data', L, by + 50, { font: '600 36px Mulish', fill: INK, align: 'center' });
  const col = ss(seg(t, 8.0, 8.5));
  shape(ctx, [[R - 230, by - 190], [R - 90, by - 190], [R - 60, by - 150], [R + 230, by - 150], [R + 230, by + 90], [R - 230, by + 90]], { fill: col > 0.5 ? tint(TEAL, 0.7) : tint(BLUE, 0.75), line: 5, seed: 1702, grain: 0.3 });
  [0, 1, 2].forEach(i => shape(ctx, rrect(R - 190, by - 120 + i * 62, 380, 44, 10), { fill: WHITE, line: 3.2, seed: 1703 + i }));
  text(ctx, col > 0.5 ? 'collections' : 'sources they know', R, by + 140, { font: '600 36px Mulish', fill: INK, align: 'center' });
  // ten people: two go to new data, eight go back to what they know
  const u = twos(t);
  for (let i = 0; i < 10; i++) {
    const k = pop(t, 0.2 + i * 0.06, 0.2); if (k <= 0) continue;
    const goL = i < 2, p = ss(seg(u, 1.0 + i * 0.08, 2.6 + i * 0.08));
    const x0 = 700 + i * 58, x1 = goL ? L - 50 + i * 100 : R - 260 + (i - 2) * 74;
    const bob = p > 0 && p < 1 ? Math.abs(Math.sin(u * 10 + i)) * 5 : 0;
    ctx.save(); ctx.translate(lerp(x0, x1, p), FLOOR); ctx.scale(k, k);
    person(ctx, 0, -bob, 0.62, goL ? PURP : PLAT, ['#1A1212', '#3A2A20', '#6B4A30'][i % 3], 1720 + i * 5, { long: i % 2 === 0 });
    ctx.restore();
  }
  const a = ss(seg(t, 2.9, 3.2)), b = ss(seg(t, 4.6, 4.9));
  if (a > 0) text(ctx, '20%', L, by - 230, { font: '600 96px Spartan', fill: PURP, plate: WHITE, off: [5, 4], align: 'center', alpha: a });
  if (b > 0) text(ctx, '80%', R, by - 240, { font: '600 96px Spartan', fill: PLAT, plate: WHITE, off: [5, 4], align: 'center', alpha: b });
  burst(ctx, t, 11.0, 920, 280, '99%+', { px: 84, r: 170, fill: TEAL });
  tag(ctx, t, 11.4, 'the agent’s answer accuracy', 700, 480, { px: 30, star: TEAL });
  medallion(ctx, t, SD - 0.6, R, by - 50, POS);
  return [R, by - 50];
}
function n3(ctx, t) {   // the first AI data tool
  ground(ctx, tint(PLAT, 0.86));
  const k1 = pop(t, 0.3);
  if (k1 > 0) { ctx.save(); ctx.translate(430, 300); ctx.scale(k1, k1);
    shape(ctx, rrect(-260, -110, 520, 220, 40), { fill: WHITE, line: 5, seed: 1801 });
    shape(ctx, [[-120, 104], [-170, 170], [-60, 108]], { fill: WHITE, line: 0, seed: 1802, grain: 0 });
    ink(ctx, [[-120, 110], [-170, 170], [-60, 110]], 5, { seed: 1803 });
    text(ctx, '?', -190, 40, { font: '600 120px Spartan', fill: BLUE, plate: WHITE, off: [4, 4] });
    [0, 1, 2].forEach(i => shape(ctx, rrect(-90, -60 + i * 46, [300, 240, 180][i], 22, 11), { fill: i ? PAL.paperDD : INK, line: 0, seed: 1804 + i }));
    ctx.restore(); }
  const k2 = pop(t, 1.0);
  if (k2 > 0) { ctx.save(); ctx.translate(1380, 330); ctx.scale(k2, k2);
    shape(ctx, rrect(-300, -170, 600, 340, 24), { fill: INK, line: 5, seed: 1810 });
    text(ctx, 'SQL', -250, -100, { font: '600 46px Spartan', fill: tint(TEAL, 0.4) });
    [[0.8, tint(BLUE, 0.5)], [0.55, TEAL], [0.7, WHITE], [0.4, tint(PLAT, 0.3)]].forEach(([w, c], i) => {
      const g = clamp((t - 1.4 - i * 0.3) * 2.2); if (g > 0) shape(ctx, rrect(-250 + (i % 2) * 40, -50 + i * 48, 480 * w * g, 20, 10), { fill: c, line: 0, seed: 1820 + i }); });
    ctx.restore(); }
  ink(ctx, spline([[700, 330], [860, 250], [1060, 300]], false, 8), 5, { seed: 1830, upto: eo(seg(t, 0.8, 1.3)) });
  tag(ctx, t, 2.0, '500+ monthly users', 200, 560, { px: 38, star: PLAT });
  tag(ctx, t, 2.6, 'SQL written 2× faster', 1080, 560, { px: 38, star: TEAL });
  const k3 = pop(t, 4.6, 0.3);
  if (k3 > 0) { ctx.save(); ctx.translate(960, 720); ctx.scale(k3, k3);
    shape(ctx, rrect(-230, -50, 460, 100, 50), { fill: BLUE, line: 5, seed: 1840, off: [6, 5] });
    star(ctx, -170, 0, 30, { n: 5, inner: 0.46, fill: WHITE, off: [0, 0] });
    text(ctx, 'Principal', 30, 20, { font: '600 54px Spartan', fill: WHITE, align: 'center' });
    ctx.restore(); }
  const k4 = pop(t, 6.0, 0.3);
  if (k4 > 0) { ctx.save(); ctx.translate(960, 860); ctx.scale(k4, k4);
    shape(ctx, rrect(-330, -46, 660, 92, 46), { fill: WHITE, line: 5, seed: 1841, off: [6, 5] });
    text(ctx, 'Product Design Manager', 0, 18, { font: '600 46px Spartan', fill: BLUE, align: 'center' });
    ctx.restore(); }
  medallion(ctx, t, SD - 0.6, 1380, 330, POS);
  return [1380, 330];
}
function n4(ctx, t) {   // as a manager: the problem first, then the results
  ground(ctx, tint(BLUE, 0.86));
  const reach = ss(seg(twos(t), 0.6, 1.0));
  kanchi(ctx, t, 300, { view: 'q', face: 'happy', pose: { armF: { a1: lerp(1.3, -0.1, reach), a2: lerp(1.52, -0.25, reach) }, handF: reach > 0.5 ? 'point' : 'open' } });
  tag(ctx, t, 0.6, 'the problem first', 120, 120, { px: 36, star: BLUE });
  const row = (t0, y, head, from, to, seed) => {
    const k = pop(t, t0, 0.26); if (k <= 0) return;
    ctx.save(); ctx.translate(1240, y); ctx.scale(k, k);
    shape(ctx, rrect(-560, -80, 1120, 160, 20), { fill: WHITE, line: 4.5, seed, grain: 0.12 });
    text(ctx, head, -510, -22, { font: '600 32px Mulish', fill: INK });
    text(ctx, from, -510, 50, { font: '600 52px Spartan', fill: PAL.inkSoft });
    const fw = measure(ctx, from, '600 52px Spartan');
    arrow(ctx, [-490 + fw, 34], [-390 + fw, 34], { u: seg(t, t0 + 0.3, t0 + 0.6), fill: BLUE, w: 6, head: 22, bend: 0 });
    text(ctx, to, -360 + fw, 50, { font: '600 52px Spartan', fill: BLUE, plate: WHITE, off: [4, 4], alpha: ss(seg(t, t0 + 0.5, t0 + 0.7)) });
    ctx.restore();
  };
  row(3.6, 260, 'Onboarding new data', '1–2 weeks', 'under 24 hours', 1901);
  row(4.6, 460, 'Getting decryption access', '9 days', '3 days', 1902);
  const k = pop(t, 10.0, 0.28);
  if (k > 0) { ctx.save(); ctx.translate(1240, 660); ctx.scale(k, k);
    shape(ctx, rrect(-560, -80, 1120, 160, 20), { fill: WHITE, line: 4.5, seed: 1903, grain: 0.12 });
    shape(ctx, spline([[-470, -50], [-420, -38], [-424, 10], [-470, 50], [-516, 10], [-520, -38]], true, 5), { fill: TEAL, line: 4.5, seed: 1904, off: [0, 0] });
    ink(ctx, [[-490, 0], [-474, 16], [-448, -14]], 6, { seed: 1905, color: WHITE });
    text(ctx, 'Tax season', -370, -18, { font: '600 32px Mulish', fill: INK });
    text(ctx, 'zero marketing-data incidents', -370, 44, { font: '600 46px Spartan', fill: BLUE });
    ctx.restore(); }
  medallion(ctx, t, SD - 0.6, 1240, 460, POS);
  return [1240, 460];
}
function n5(ctx, t) {   // the agent's search, tuned by benchmarking and rule iteration
  ground(ctx, tint(PLAT, 0.88));
  const k1 = pop(t, 0.3);
  if (k1 > 0) { ctx.save(); ctx.translate(430, 280); ctx.scale(k1, k1);
    shape(ctx, rrect(-260, -110, 520, 220, 40), { fill: WHITE, line: 5, seed: 2001 });
    shape(ctx, [[-120, 104], [-170, 170], [-60, 108]], { fill: WHITE, line: 0, seed: 2002, grain: 0 });
    ink(ctx, [[-120, 110], [-170, 170], [-60, 110]], 5, { seed: 2003 });
    text(ctx, '?', -190, 40, { font: '600 120px Spartan', fill: BLUE, plate: WHITE, off: [4, 4] });
    [0, 1, 2].forEach(i => shape(ctx, rrect(-90, -60 + i * 46, [300, 240, 180][i], 22, 11), { fill: i ? PAL.paperDD : INK, line: 0, seed: 2004 + i }));
    ctx.restore(); }
  // a clipboard of benchmark questions, ticked one by one
  const cx = 1300, cy = 470;
  shape(ctx, rrect(cx - 300, cy - 300, 600, 600, 26), { fill: tint(BLUE, 0.5), line: 5, seed: 2010, grain: 0.3 });
  shape(ctx, rrect(cx - 260, cy - 250, 520, 520, 14), { fill: WHITE, line: 4, seed: 2011 });
  shape(ctx, rrect(cx - 90, cy - 330, 180, 70, 16), { fill: INK, line: 4, seed: 2012 });
  text(ctx, 'Benchmark', cx - 220, cy - 180, { font: '600 44px Spartan', fill: INK });
  for (let i = 0; i < 5; i++) {
    const y = cy - 110 + i * 72;
    shape(ctx, rrect(cx - 220, y, 44, 44, 8), { fill: PAPER, line: 3.6, seed: 2020 + i });
    shape(ctx, rrect(cx - 150, y + 14, [300, 260, 330, 220, 280][i], 16, 8), { fill: PAL.paperDD, line: 0, seed: 2030 + i });
    const k = pop(t, 3.8 + i * 0.45, 0.24);
    if (k > 0) { ctx.save(); ctx.translate(cx - 198, y + 22); ctx.scale(k, k); ink(ctx, [[-14, 0], [-4, 12], [18, -16]], 8, { seed: 2040 + i, color: TEAL }); ctx.restore(); }
  }
  const reach = ss(seg(twos(t), 3.2, 3.8));
  kanchi(ctx, t, 640, { view: 'q', face: reach > 0.5 ? 'focus' : 'happy', pose: { armF: { a1: lerp(1.3, -0.1, reach), a2: lerp(1.52, -0.25, reach) }, handF: reach > 0.5 ? 'point' : 'open' } });
  tag(ctx, t, 0.9, 'the data agent', 140, 470, { px: 34, star: PLAT });
  tag(ctx, t, 4.0, 'rule by rule', 140, 560, { px: 30, star: TEAL, weight: 500 });
  medallion(ctx, t, SD - 0.6, cx, cy, POS);
  return [cx, cy];
}
function n6(ctx, t) {   // what's next: three pillars beside her
  ground(ctx, WASH);
  rays(ctx, 380, 520, 30, 900, WHITE, { rot: t * 0.03, alpha: 0.3, r0: 120 });
  kanchi(ctx, t, 380, { view: 'front', face: 'happy', pose: { armF: { a1: lerp(1.36, 0.2, ss(seg(twos(t), 2.4, 2.8))), a2: lerp(1.5, -0.1, ss(seg(twos(t), 2.4, 2.8))) }, handF: 'open' } });
  const P = [['Systems', 'depth', PLAT], ['Problem', 'framing', TEAL], ['People', 'growth', PURP]];
  P.forEach(([a, b, c], i) => {
    const k = back(seg(t, 3.6 + i * 0.9, 4.0 + i * 0.9), 1.6); if (k <= 0) return;
    const x = 880 + i * 330, top = FLOOR - 520;
    ctx.save(); ctx.translate(x, FLOOR); ctx.scale(1, k); ctx.translate(-x, -FLOOR);
    shape(ctx, rrect(x - 130, top, 260, 520, 16), { fill: tint(c, 0.35), line: 5, seed: 2100 + i, grain: 0.3, shade: [{ pts: rect(x + 80, top - 10, 60, 540), color: shade(c, 0.25), alpha: 0.5 }] });
    shape(ctx, rrect(x - 160, top - 50, 320, 60, 12), { fill: WHITE, line: 4.5, seed: 2110 + i });
    ctx.restore();
    if (k > 0.8) { text(ctx, a, x, top + 100, { font: '600 46px Spartan', fill: INK, plate: WHITE, off: [3, 3], align: 'center' });
      text(ctx, b, x, top + 156, { font: '600 46px Spartan', fill: INK, plate: WHITE, off: [3, 3], align: 'center' }); }
  });
  tag(ctx, t, 0.8, 'AI, data and developer platforms', 700, 120, { px: 36, star: BLUE });
  medallion(ctx, t, SD - 0.6, 1210, 460, POS);
  return [1210, 460];
}
// the film's order follows her storyboard script (19 Nov 2026, evening); the "Let's build" end card is left out at her request
const PLAN = [
  [s0, 5, []],
  [n1, 9, [[0.4, 3.4, 'Most recently, I led design for Intuit’s internal data platform,'],
           [3.4, 6.4, 'used by 6,000+ people every month to find, access and explore data.'],
           [6.4, 8.8, 'Time to find and access data: 45 days, then seconds.']]],
  [n5, 7, [[0.4, 3.4, 'In my last year, our work shifted toward AI agents.'],
           [3.4, 6.8, 'I tuned the agent’s search through benchmarking and rule iteration.']]],
  [n2, 14, [[0.4, 3.8, 'Our research found that people look for new data only 20% of the time.'],
            [3.8, 7.4, 'The other 80%, they return to sources they already know.'],
            [7.4, 10.6, 'So I architected Collections: curated sets of commonly used data, designed by my team.'],
            [10.6, 13.8, 'Using Collections as the agent’s context pushed answer accuracy past 99%.']]],
  [s1, 14, [[0.4, 3.8, 'Before design, I spent 3 years as a back-end engineer, writing Java at TIBCO.'],
            [3.8, 6.9, 'I loved building systems, just like building shows in college theater.'],
            [6.9, 10.0, 'I wanted to understand the people using what I built,'],
            [10.0, 13.8, 'so I earned my M.S. in HCI at the University of Michigan and moved into design.']]],
  [s2, 10, [[0.4, 4.8, 'At 605, I was lead product designer on TV advertising analytics: Platform, Indxr and Impact.'],
            [4.8, 9.8, 'They brought in more than $20M in revenue. That’s where data became my problem space.']]],
  [s3, 12, [[0.4, 4.0, 'I joined Intuit in 2021 to replace a commercial catalog the company paid for.'],
            [4.0, 8.0, 'I designed the early product: search, trust signals, Kafka topics and a browsable data map.'],
            [8.0, 11.8, 'Within 2 years the old tool was retired, and top-five search clicks rose from 68% to 96%.']]],
  [n3, 8.5, [[0.4, 4.4, 'Next, I led design for Intuit’s first AI SQL assistant: 500+ monthly users, SQL written 2× faster.'],
             [4.4, 8.3, 'I was promoted to Principal, then to Product Design Manager.']]],
  [n4, 13, [[0.5, 3.4, 'As a manager, I defined the problem before anyone designed a screen.'],
            [3.4, 6.8, 'Data onboarding went from 1–2 weeks to under 24 hours, and decryption access from 9 days to 3.'],
            [6.8, 9.8, 'My team owned data access, lineage, observability, instrumentation and pipelines.'],
            [9.8, 12.8, 'We built the data-quality tooling behind a tax season with zero marketing-data incidents.']]],
  [s7, 5, [[0.4, 4.8, 'Every designer who reported to me was promoted.']]],
  [n6, 9.5, [[0.4, 3.6, 'Next, I want to keep building complex AI, data and developer platforms,'],
             [3.6, 6.6, 'bringing an engineer’s comfort with systems, a designer’s habit of finding the real problem,'],
             [6.6, 9.3, 'and a manager’s focus on growing people.']]],
  [s8, 5, []],
];
const SCENES = PLAN.map(p => p[0]);
const CUT = PLAN.reduce((a, p) => (a.push(a[a.length - 1] + p[1]), a), [0]);
const CAPS = PLAN.flatMap((p, i) => p[2].map(([a, b, s]) => [CUT[i] + a, CUT[i] + b, s]));
export const DUR = CUT[CUT.length - 1];
const LAST = SCENES.length - 1;

// ---------------------------------------------------------------- render
export function section(t) { let i = 0; while (i < SCENES.length - 1 && t >= CUT[i + 1]) i++; return i; }
let POS = 0, SD = 6;
function draw(ctx, i, t) { POS = i; SD = CUT[i + 1] - CUT[i]; ctx.save(); const f = SCENES[i](ctx, clamp(t - CUT[i], 0, CUT[i + 1] - CUT[i] - 1e-3)); ctx.restore(); return f; }
export function render(ctx, T) {
  const t = ((T % DUR) + DUR) % DUR;
  setClock(t);
  const i = section(t);
  // medallion iris into the next scene: from half a second before the cut to 0.4 s after it
  const nx = i + 1 < SCENES.length && t >= CUT[i + 1] - 0.5 ? i + 1 : (i > 0 && t < CUT[i] + 0.4 ? i : -1);
  if (nx > 0 && nx < SCENES.length - 1 + 1 && nx !== LAST) {
    const k = eio(seg(t, CUT[nx] - 0.5, CUT[nx] + 0.4));
    const f = draw(ctx, nx - 1, Math.min(t, CUT[nx] - 1e-3)) || [W / 2, H / 2];
    const cx = lerp(f[0], W / 2, k), cy = lerp(f[1], H / 2, k), r = lerp(96, 1250, k * k);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip(); draw(ctx, nx, Math.max(t, CUT[nx] + 1e-3)); ctx.restore();
    ink(ctx, ellipse(cx, cy, r, r, 90), 7, { closed: true, seed: 960 });
  } else if (i === LAST && t < CUT[LAST] + 0.35) {
    // the closing card rises from the bottom like a turned page
    const k = eio(seg(t, CUT[LAST], CUT[LAST] + 0.35));
    draw(ctx, LAST - 1, CUT[LAST] - 1e-3);
    ctx.save(); ctx.beginPath(); ctx.rect(0, H * (1 - k), W, H); ctx.clip(); draw(ctx, LAST, t); ctx.restore();
    ink(ctx, [[-10, H * (1 - k)], [W + 10, H * (1 - k)]], 6, { seed: 963 });
  } else if (i === LAST && t > DUR - 0.5) {
    // loop: an iris closes on her, then the film opens again
    const k = eio(seg(t, DUR - 0.5, DUR));
    draw(ctx, 0, 0.05); ctx.save(); ctx.beginPath(); ctx.arc(520, 400, lerp(1300, 0, k), 0, TAU); ctx.clip(); draw(ctx, LAST, t); ctx.restore();
    if (k < 1) ink(ctx, ellipse(520, 400, lerp(1300, 0, k), lerp(1300, 0, k), 90), 7, { closed: true, seed: 964 });
  } else draw(ctx, i, t);
  paperFinish(ctx, W, H, 0.8);
  caption(ctx, t);
}
// the still used as the poster and for reduced motion: the closing card, settled
export const STILL = CUT[LAST] + 3.5;
export const CUES = CAPS;
