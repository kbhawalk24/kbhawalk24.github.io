// About Kanchi, as a halftone case file. Silent; captions carry her script, cut to short lines.
// Contract for the render tools: window.READY, window.render(t), window.DUR. ?t=<s> draws one frame and holds.
const NS = 'http://www.w3.org/2000/svg';
const C = {
  paper: '#F3F4F6', white: '#FFFFFF', ink: '#1E2738', blue: '#1F4A8A', wash: '#DFE7F3',
  teal: '#008481', plat: '#006BBE', purple: '#8745C6', grey: '#C9CED8',
};
const F = { head: 'Spartan', text: 'Mulish', mono: 'Plex' };
const FPS = 30;
export const DUR = 114;
export const STILL = 111.5;

// ---------- utilities ----------
function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
function txt(parent, str, attrs) { const e = el('text', attrs, parent); e.textContent = str; return e; }
function tf(e, x = 0, y = 0, s = 1, r = 0) { e.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(2)}) scale(${s.toFixed(4)})`); }
function op(e, o) { e.setAttribute('opacity', Math.max(0, Math.min(1, o)).toFixed(3)); }
function show(e, v) { e.style.display = v ? '' : 'none'; }
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, p) => a + (b - a) * p;
const E = {
  out: p => 1 - Math.pow(1 - p, 3),
  in: p => p * p * p,
  io: p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2,
  back: p => { const c = 1.7; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); },
};
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const mctx = document.createElement('canvas').getContext('2d');
function measure(str, size, family, weight = 600) { mctx.font = `${weight} ${size}px ${family}`; return mctx.measureText(str).width; }

// per-character text with a misregistered overprint
function chars(parent, str, o) {
  const { x, y, size, family = F.head, weight = 600, fill = C.ink, anchor = 'start', ls = 0, shadow } = o;
  const g = el('g', {}, parent);
  const arr = [...str];
  const widths = arr.map(c => measure(c, size, family, weight));
  const total = widths.reduce((a, b) => a + b, 0) + ls * (arr.length - 1);
  let cx = anchor === 'middle' ? x - total / 2 : anchor === 'end' ? x - total : x;
  const items = arr.map((ch, i) => {
    const cg = el('g', {}, g);
    const base = { x: 0, y: 0, 'font-size': size, 'font-family': family, 'font-weight': weight, 'text-anchor': 'middle' };
    if (shadow) txt(cg, ch, { ...base, x: shadow.dx, y: shadow.dy, fill: shadow.fill, class: 'mul' });
    txt(cg, ch, { ...base, fill });
    const it = { g: cg, x: cx + widths[i] / 2, y, size };
    cx += widths[i] + ls; tf(cg, it.x, it.y);
    return it;
  });
  return { g, items, total };
}
function charsPop(c, t, t0, stagger = 0.03, d = 0.34, from = 40) {
  c.items.forEach((it, i) => {
    const s = t0 + i * stagger, p = seg(t, s, s + d), h = it.size * 0.35;
    if (t < s) { op(it.g, 0); return; }
    op(it.g, 1);
    const sc = E.back(p), sq = 1 + 0.2 * Math.sin(p * Math.PI) * (1 - p);
    it.g.setAttribute('transform', `translate(${it.x} ${it.y + from * (1 - E.out(p))}) translate(0 ${-h}) scale(${(sc / sq).toFixed(3)} ${(sc * sq).toFixed(3)}) translate(0 ${h})`);
  });
}

// halftone dots: f(x,y) -> 0..1 dot size
function halftone(parent, { x0 = 0, y0 = 0, w = 1920, h = 1080, step = 22, angle = 15, color, f, maxK = 0.6, cls }) {
  const a = angle * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
  const n = Math.ceil(Math.hypot(w, h) / step / 2) + 2;
  let d = '';
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
    const u = i * step, v = j * step;
    const x = x0 + w / 2 + u * ca - v * sa, y = y0 + h / 2 + u * sa + v * ca;
    if (x < x0 - step || x > x0 + w + step || y < y0 - step || y > y0 + h + step) continue;
    const s = clamp(f(x, y)); if (s < 0.05) continue;
    const r = s * step * maxK;
    d += `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0`;
  }
  const p = el('path', { d, fill: color }, parent);
  if (cls) p.setAttribute('class', cls);
  return p;
}
const radial = (cx, cy, R, pw = 1.2) => (x, y) => Math.pow(clamp(1 - Math.hypot(x - cx, y - cy) / R), pw);
const edge = (R = 900, pw = 1.6) => (x, y) => Math.pow(clamp(Math.hypot(x - 960, y - 540) / R - 0.35), pw) * 1.3;
function bg(parent, color) { return el('rect', { width: 1920, height: 1080, fill: color }, parent); }

// card stock with a misregistered blue shadow and a strip of tape
function card(parent, w, h, { fill = C.white, shadow = C.blue, tape = true, stroke = C.ink } = {}) {
  const g = el('g', {}, parent);
  el('rect', { x: -w / 2 + 12, y: -h / 2 + 12, width: w, height: h, rx: 8, fill: shadow, class: 'mul', opacity: 0.85 }, g);
  el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 8, fill, stroke, 'stroke-width': 4 }, g);
  if (tape) el('rect', { x: -60, y: -h / 2 - 20, width: 120, height: 38, fill: C.wash, opacity: 0.85, transform: 'rotate(-4)' }, g);
  return g;
}
// placed on the table: drops in, settles
function place(g, t, t0, x, y, rot = 0, out) {
  if (t < t0 || (out !== undefined && t >= out + 0.3)) { op(g, 0); return; }
  const p = seg(t, t0, t0 + 0.42), q = out !== undefined ? seg(t, out, out + 0.3) : 0;
  op(g, seg(t, t0, t0 + 0.1) * (1 - q));
  tf(g, x, y - 50 * (1 - E.out(p)) - 30 * q, lerp(1.22, 1, E.out(p)), lerp(rot + 7, rot, E.out(p)));
}
// stamps slam on
const SHAKES = [];
function stampEl(parent, str, { size = 96, color = C.purple, padX = 40, padY = 20, border = 9 } = {}) {
  const g = el('g', {}, parent);
  const inner = el('g', { filter: 'url(#stampInk)' }, g);
  const w = measure(str, size, F.head, 600) + padX * 2, h = size * 1.0 + padY * 2;
  el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 16, fill: 'none', stroke: color, 'stroke-width': border }, inner);
  el('rect', { x: -w / 2 + border * 1.8, y: -h / 2 + border * 1.8, width: w - border * 3.6, height: h - border * 3.6, rx: 9, fill: 'none', stroke: color, 'stroke-width': border * 0.35 }, inner);
  txt(inner, str, { x: 0, y: size * 0.36, 'font-size': size, 'font-family': F.head, 'font-weight': 600, fill: color, 'text-anchor': 'middle', 'letter-spacing': 2 });
  return { g, w, h };
}
function stamp(s, t, t0, x, y, rot, out) {
  if (!s.reg) { SHAKES.push([t0, 9, 0.25]); s.reg = true; }
  if (t < t0 - 0.09 || (out !== undefined && t >= out + 0.3)) { op(s.g, 0); return; }
  const p = seg(t, t0 - 0.09, t0), a = Math.max(0, t - t0), q = out !== undefined ? seg(t, out, out + 0.3) : 0;
  const bounce = 1 + 0.05 * Math.sin(a * 30) * Math.exp(-a * 9);
  op(s.g, (p < 1 ? 0.3 + 0.7 * p : 0.92) * (1 - q));
  tf(s.g, x, y, lerp(2.4, 1, E.in(p)) * bounce, rot);
}
// a grey bar where a screen would have words
function bars(parent, x, y, widths, { gap = 26, h = 12, fill = C.grey } = {}) {
  widths.forEach((w, i) => el('rect', { x, y: y + i * gap, width: w, height: h, rx: h / 2, fill }, parent));
}
function arrow(parent, x1, y, x2, color = C.ink, sw = 6) {
  el('path', { d: `M${x1} ${y} L${x2 - 4} ${y} M${x2 - 22} ${y - 16} L${x2} ${y} L${x2 - 22} ${y + 16}`, stroke: color, 'stroke-width': sw, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, parent);
}
// a big figure with a misregistered overprint
function figure(parent, str, { x = 0, y = 0, size = 150, fill = C.ink, shadow = C.blue, anchor = 'middle' } = {}) {
  const g = el('g', {}, parent);
  const base = { 'font-size': size, 'font-family': F.head, 'font-weight': 500, 'text-anchor': anchor };
  txt(g, str, { ...base, x: x + 5, y: y + 5, fill: shadow, class: 'mul' });
  txt(g, str, { ...base, x, y, fill });
  return g;
}
function label(parent, str, x, y, { size = 30, fill = C.ink, anchor = 'middle', weight = 500, family = F.text } = {}) {
  return txt(parent, str, { x, y, 'font-size': size, 'font-family': family, 'font-weight': weight, fill, 'text-anchor': anchor });
}
function monoLabel(parent, str, x, y, { size = 22, fill = C.ink, anchor = 'start' } = {}) {
  return txt(parent, str, { x, y, 'font-size': size, 'font-family': F.mono, 'font-weight': 500, fill, 'text-anchor': anchor, 'letter-spacing': 2 });
}

// ---------- chapter title, left column ----------
function chapterTitle(g, num, lines, { dark = false } = {}) {
  const ink = dark ? C.paper : C.ink, sh = dark ? C.teal : C.blue;
  monoLabel(g, `CHAPTER ${num}`, 130, 300, { fill: ink });
  el('rect', { x: 130, y: 318, width: 120, height: 5, fill: dark ? C.teal : C.blue }, g);
  const cs = lines.map((l, i) => chars(g, l, { x: 126, y: 420 + i * 104, size: 96, weight: 500, fill: ink, shadow: { fill: sh, dx: -5, dy: 4 } }));
  return t0 => t => cs.forEach((c, i) => charsPop(c, t, t0 + 0.15 + i * 0.25, 0.028, 0.32, 36));
}

// ---------- captions (her script, cut to short lines) ----------
// *word* marks the keyword set in the highlight ink.
const CAPS = [
  [6.6, 'I started as a *back-end engineer*.'],
  [10.4, 'After my engineering degree, three years at *TIBCO* writing Java.'],
  [14.4, 'Then a master’s in *HCI* at the University of Michigan, and into design.'],
  [20.1, 'At *605* I was lead product designer on TV advertising analytics.'],
  [24.4, 'Platform, Indxr and Impact brought in *more than $20M* in revenue.'],
  [29.6, 'In 2021 I joined Intuit as lead designer for its *internal data catalog*.'],
  [33.4, 'Finding a dataset and getting access took about *45 days*.'],
  [37.2, 'I designed *search*, trust signals, documentation, Kafka topics and a data map.'],
  [41.2, 'The old tool was retired. Top-five click share rose from *68% to 96%*.'],
  [46.6, 'Next I led design for Intuit’s *first AI data tool*.'],
  [50.4, '*500+* monthly users, and writing SQL *2× faster*.'],
  [54.0, 'Then I was promoted to *Principal*, and moved into management.'],
  [58.6, 'As a manager I spent more time *defining the problem* first.'],
  [62.4, 'My team covered access, lineage, observability, instrumentation and pipelines.'],
  [66.4, 'Onboarding new data went from 1–2 weeks to *under 24 hours*.'],
  [70.2, 'Getting decryption access went from *9 days to 3*.'],
  [73.8, 'A tax season with *zero marketing-data incidents*.'],
  [77.4, '*Every designer who reported to me was promoted.*'],
  [81.6, 'People look for new data only about *20%* of the time.'],
  [85.4, 'The other *80%*, they go back to sources they already know.'],
  [89.2, 'So I pushed for *collections*, and architected the strategy.'],
  [93.0, 'Collections as context took answer accuracy *past 99%*.'],
  [96.8, '*6,000+* monthly users. The 45 days came down to *seconds*.'],
  [105.2, 'Next: *AI, data and developer platforms*.'],
];
const CUTS = [0, 6, 19.5, 29, 46, 57.5, 81, 101, 109, DUR];
function capWindow(t) {
  for (let i = CAPS.length - 1; i >= 0; i--) {
    if (t >= CAPS[i][0]) {
      const nextCue = i + 1 < CAPS.length ? CAPS[i + 1][0] : DUR;
      const nextCut = CUTS.find(c => c > CAPS[i][0]);
      const end = Math.min(nextCue, nextCut - 0.25);
      return t < end ? { i, t0: CAPS[i][0], end } : null;
    }
  }
  return null;
}
let capScale = 1;
export function setCaptionScale(k) { capScale = clamp(k, 1, 1.9); capCache.clear(); }
const capLayer = () => document.getElementById('cap');
const capCache = new Map();
function buildCaption(i) {
  const key = i + ':' + capScale;
  if (capCache.has(key)) return capCache.get(key);
  const size = Math.round(42 * capScale), sp = measure(' ', size, F.text, 600);
  const words = [];
  let hl = false;
  for (const raw of CAPS[i][1].split(' ')) {
    let w = raw;
    const open = w.startsWith('*'); if (open) { hl = true; w = w.slice(1); }
    const close = w.endsWith('*') || w.endsWith('*.') || w.endsWith('*,');
    let tail = '';
    if (close) { const k = w.lastIndexOf('*'); tail = w.slice(k + 1); w = w.slice(0, k); }
    words.push({ s: w, hl, tail });
    if (close) hl = false;
  }
  const wWidth = w => measure(w.s, size, F.text, 600) + (w.tail ? measure(w.tail, size, F.text, 600) : 0);
  const total = words.reduce((a, w) => a + wWidth(w) + sp, -sp);
  const maxW = 1640;
  let lines = [words];
  if (total > maxW) {
    let acc = 0, k = 0;
    for (; k < words.length; k++) { acc += wWidth(words[k]) + sp; if (acc > total / 2) break; }
    lines = [words.slice(0, k + 1), words.slice(k + 1)];
  }
  const lineW = ws => ws.reduce((a, w) => a + wWidth(w) + sp, -sp);
  const widest = Math.max(...lines.map(lineW));
  const lh = size * 1.32, padX = 36, padY = size * 0.42, hgt = lines.length * lh + padY * 2 - (lh - size * 1.05);
  const g = el('g', {}, capLayer());
  const inner = el('g', {}, g);
  el('rect', { x: -widest / 2 - padX + 9, y: -hgt + 9, width: widest + padX * 2, height: hgt, rx: 14, fill: C.blue, class: 'mul', opacity: 0.9 }, inner);
  el('rect', { x: -widest / 2 - padX, y: -hgt, width: widest + padX * 2, height: hgt, rx: 14, fill: C.white, stroke: C.ink, 'stroke-width': 4 }, inner);
  lines.forEach((ws, li) => {
    let x = -lineW(ws) / 2;
    const y = -hgt + padY + size * 0.82 + li * lh;
    ws.forEach((w, wi) => {
      const ww = measure(w.s, size, F.text, 600);
      if (w.hl) {
        const nextHl = wi + 1 < ws.length && ws[wi + 1].hl;
        el('rect', { x: x - 6, y: y - size * 0.78, width: ww + (nextHl ? sp : 0) + 12, height: size * 1.0, fill: C.wash }, inner);
      }
      txt(inner, w.s, { x, y, 'font-size': size, 'font-family': F.text, 'font-weight': 600, fill: w.hl ? C.blue : C.ink });
      x += ww;
      if (w.tail) { txt(inner, w.tail, { x, y, 'font-size': size, 'font-family': F.text, 'font-weight': 600, fill: C.ink }); x += measure(w.tail, size, F.text, 600); }
      x += sp;
    });
  });
  show(g, false);
  const c = { g };
  capCache.set(key, c);
  return c;
}
let shownCap = null;
function updateCaption(t) {
  const w = capWindow(t);
  const c = w ? buildCaption(w.i) : null;
  if (shownCap && shownCap !== c) show(shownCap.g, false);
  shownCap = c;
  if (!c) return;
  show(c.g, true);
  const p = seg(t, w.t0, w.t0 + 0.38), q = seg(t, w.end - 0.18, w.end);
  op(c.g, seg(t, w.t0, w.t0 + 0.1) * (1 - q));
  tf(c.g, 960, 1030 + 36 * (1 - E.out(p)), lerp(0.85, 1, E.back(p)), -0.8 * (1 - p) - 0.4);
}

// ---------- scenes ----------
const scenes = [];
function scene(t0, t1, build) {
  const g = el('g', {}, document.getElementById('world'));
  const s = { g, t0, t1 };
  s.update = build(g, s);
  scenes.push(s);
}

// her portrait as a halftone mugshot (two inks, misregistered)
function mugshot(parent, img, { size = 520, step = 12 } = {}) {
  const cv = document.createElement('canvas'); const N = 200; cv.width = cv.height = N;
  const cx = cv.getContext('2d'); cx.drawImage(img, 0, 0, N, N);
  const px = cx.getImageData(0, 0, N, N).data;
  const lum = (x, y) => {
    const i = (clamp(Math.round(y / size * N), 0, N - 1) * N + clamp(Math.round(x / size * N), 0, N - 1)) * 4;
    return (0.3 * px[i] + 0.59 * px[i + 1] + 0.11 * px[i + 2]) / 255;
  };
  const g = el('g', {}, parent);
  el('rect', { x: 0, y: 0, width: size, height: size, fill: C.white }, g);
  const dark = (x, y) => clamp((1 - lum(x, y) - 0.42) / 0.5);
  halftone(g, { w: size, h: size, step, angle: 45, color: C.blue, f: dark, maxK: 0.62, cls: 'mul' }).setAttribute('transform', 'translate(6 5)');
  halftone(g, { w: size, h: size, step, angle: 15, color: C.ink, f: dark, maxK: 0.58 });
  el('rect', { x: 0, y: 0, width: size, height: size, fill: 'none', stroke: C.ink, 'stroke-width': 5 }, g);
  return g;
}

function buildAll(img) {
  // ---------- 0: the file opens 0-6 ----------
  scene(0, 6, g => {
    bg(g, C.blue);
    halftone(g, { color: C.ink, step: 24, angle: 20, f: edge(820, 1.4), maxK: 0.66 });
    halftone(g, { color: C.teal, step: 22, angle: 70, f: radial(1760, 1000, 560, 1.1), maxK: 0.6, cls: 'mul' });
    halftone(g, { color: C.plat, step: 22, angle: 45, f: radial(140, 120, 460, 1.2), maxK: 0.55 });
    monoLabel(g, 'CASE FILE  KB-2026', 130, 120, { fill: C.paper });
    const photo = el('g', {}, g);
    const m = mugshot(photo, img, { size: 470 });
    tf(m, -235, -235);
    el('rect', { x: -235, y: 250, width: 470, height: 64, fill: C.ink }, photo);
    monoLabel(photo, 'SUBJECT  KANCHI B.', 0, 292, { fill: C.paper, anchor: 'middle', size: 24 });
    const n1 = chars(g, 'Kanchi', { x: 126, y: 470, size: 200, weight: 500, fill: C.paper, shadow: { fill: C.ink, dx: 10, dy: 10 } });
    const n2 = chars(g, 'Bhawalkar', { x: 126, y: 660, size: 200, weight: 500, fill: C.paper, shadow: { fill: C.ink, dx: 10, dy: 10 } });
    const sub = chars(g, 'Product Design Manager and Principal Designer', { x: 132, y: 770, size: 42, family: F.text, weight: 600, fill: C.paper });
    const st = stampEl(g, 'OPEN', { size: 84, color: C.white });
    return t => {
      charsPop(n1, t, 0.25, 0.05, 0.4, 70);
      charsPop(n2, t, 0.55, 0.05, 0.4, 70);
      charsPop(sub, t, 1.4, 0.012, 0.3, 24);
      place(photo, t, 1.0, 1440, 470, 3);
      stamp(st, t, 2.6, 1640, 230, 12);
    };
  });

  // ---------- 1: how I got here 6-19.5 ----------
  scene(6, 19.5, g => {
    bg(g, C.paper);
    halftone(g, { color: C.plat, step: 22, angle: 15, f: radial(1500, 500, 760, 1.0), maxK: 0.55, cls: 'mul' }).setAttribute('opacity', 0.35);
    const title = chapterTitle(g, '01', ['How I', 'got here'])(6);
    const code = card(g, 560, 330);
    monoLabel(code, 'TIBCO  JAVA', -240, -110, { size: 24, fill: C.blue });
    [['public class Engineer {', 0], ['void build() {', 1], ['ship();', 2], ['}', 1], ['}', 0]].forEach(([s, ind], i) =>
      txt(code, s, { x: -240 + ind * 34, y: -50 + i * 40, 'font-size': 28, 'font-family': F.mono, 'font-weight': 500, fill: C.ink }));
    const yrs = stampEl(g, '3 YEARS', { size: 64 });
    const ticket = card(g, 400, 170, { tape: false, fill: C.wash });
    el('circle', { cx: -200, cy: 0, r: 26, fill: C.paper, stroke: C.ink, 'stroke-width': 4 }, ticket);
    el('circle', { cx: 200, cy: 0, r: 26, fill: C.paper, stroke: C.ink, 'stroke-width': 4 }, ticket);
    monoLabel(ticket, 'ADMIT ONE', 0, -30, { anchor: 'middle', size: 20, fill: C.blue });
    label(ticket, 'College theater:', 0, 14, { size: 30 });
    label(ticket, 'building shows', 0, 52, { size: 30 });
    const mich = card(g, 520, 260);
    monoLabel(mich, 'UNIVERSITY OF MICHIGAN', 0, -66, { anchor: 'middle', size: 22, fill: C.blue });
    label(mich, 'Master’s in', 0, 2, { size: 36 });
    figure(mich, 'HCI', { y: 92, size: 92 });
    const st = stampEl(g, 'MOVED INTO DESIGN', { size: 60 });
    return t => {
      title(t);
      place(code, t, 6.8, 1310, 330, -3);
      stamp(yrs, t, 11.2, 1500, 470, -9);
      place(ticket, t, 12.6, 1050, 640, 6);
      place(mich, t, 14.6, 1480, 720, -2);
      stamp(st, t, 16.9, 1290, 900, -6);
    };
  });

  // ---------- 2: 605 19.5-29 ----------
  scene(19.5, 29, g => {
    bg(g, C.paper);
    halftone(g, { color: C.purple, step: 22, angle: 30, f: radial(1450, 520, 820, 1.0), maxK: 0.55, cls: 'mul' }).setAttribute('opacity', 0.4);
    const title = chapterTitle(g, '02', ['605'])(19.5);
    label(g, 'TV advertising analytics', 132, 540, { size: 38, anchor: 'start', weight: 600 });
    label(g, 'Lead product designer', 132, 594, { size: 32, anchor: 'start' });
    const prods = ['Platform', 'Indxr', 'Impact'].map((name, i) => {
      const c = card(g, 300, 380, { shadow: C.purple });
      el('rect', { x: -130, y: -170, width: 260, height: 150, rx: 6, fill: '#EFE6F8', stroke: C.ink, 'stroke-width': 3 }, c);
      [[-100, 50], [-55, 90], [-10, 70], [35, 120], [80, 100]].forEach(([x, hh]) => el('rect', { x, y: -30 - hh, width: 30, height: hh, fill: C.purple }, c));
      label(c, name, 0, 50, { size: 44, family: F.head, weight: 600 });
      bars(c, -110, 90, [220, 170, 200]);
      return c;
    });
    const rev = stampEl(g, 'MORE THAN $20M', { size: 76 });
    return t => {
      title(t);
      prods.forEach((c, i) => place(c, t, 20.6 + i * 0.5, 1030 + i * 330, 440, [-4, 2, 5][i]));
      stamp(rev, t, 25.4, 1360, 800, -5);
    };
  });

  // ---------- 3: the data catalog 29-46 ----------
  scene(29, 46, g => {
    bg(g, C.paper);
    halftone(g, { color: C.teal, step: 22, angle: 15, f: radial(1450, 500, 820, 1.0), maxK: 0.55, cls: 'mul' }).setAttribute('opacity', 0.4);
    const title = chapterTitle(g, '03', ['The data', 'catalog'])(29);
    label(g, 'Intuit, 2021', 132, 690, { size: 36, anchor: 'start', weight: 600 });
    // a page-a-day calendar counting to 45
    const cal = card(g, 360, 380, { shadow: C.teal });
    el('rect', { x: -180, y: -190, width: 360, height: 80, rx: 8, fill: C.teal, stroke: C.ink, 'stroke-width': 4 }, cal);
    monoLabel(cal, 'DAYS TO DATA', 0, -138, { anchor: 'middle', size: 22, fill: C.white });
    const dayT = figure(cal, '1', { y: 80, size: 190, shadow: C.teal });
    const dayTexts = dayT.querySelectorAll('text');
    label(cal, 'find, get access, explore', 0, 150, { size: 26 });
    const feats = ['Search', 'Trust signals', 'Documentation', 'Kafka topics', 'Data map'].map(s => {
      const w = measure(s, 32, F.text, 600) + 56;
      const c = el('g', {}, g);
      el('rect', { x: -w / 2 + 6, y: -30 + 6, width: w, height: 60, rx: 30, fill: C.teal, class: 'mul', opacity: 0.8 }, c);
      el('rect', { x: -w / 2, y: -30, width: w, height: 60, rx: 30, fill: C.white, stroke: C.ink, 'stroke-width': 4 }, c);
      label(c, s, 0, 11, { size: 32, weight: 600 });
      return c;
    });
    const retired = stampEl(g, 'OLD TOOL RETIRED', { size: 60 });
    // top-five click share, before and after
    const chart = card(g, 640, 420, { shadow: C.teal });
    monoLabel(chart, 'TOP-FIVE CLICK SHARE', 0, -160, { anchor: 'middle', size: 22, fill: C.blue });
    el('line', { x1: -250, y1: 140, x2: 250, y2: 140, stroke: C.ink, 'stroke-width': 4 }, chart);
    const bA = el('rect', { x: -190, width: 140, fill: C.grey, stroke: C.ink, 'stroke-width': 3 }, chart);
    const bB = el('rect', { x: 50, width: 140, fill: C.teal, stroke: C.ink, 'stroke-width': 3 }, chart);
    const tA = label(chart, '68%', -120, 0, { size: 48, family: F.head, weight: 600 });
    const tB = label(chart, '96%', 120, 0, { size: 48, family: F.head, weight: 600, fill: C.teal });
    label(chart, 'Before', -120, 182, { size: 26 }); label(chart, 'After', 120, 182, { size: 26 });
    return t => {
      title(t);
      place(cal, t, 33.6, 1300, 470, -3, 37.0);
      const d = Math.round(lerp(1, 45, E.io(seg(t, 34.0, 36.0))));
      dayTexts.forEach(e => { e.textContent = d; });
      feats.forEach((c, i) => place(c, t, 37.4 + i * 0.35, [1080, 1440, 1180, 1530, 1300][i], [300, 300, 440, 440, 580][i], [-3, 2, 3, -2, -1][i], 41.0));
      stamp(retired, t, 40.0, 1320, 760, -7, 41.0);
      place(chart, t, 41.4, 1320, 520, 2);
      [[bA, tA, 68, 41.8, -120], [bB, tB, 96, 42.5, 120]].forEach(([b, tx, v, s, x]) => {
        const h = 230 * v / 100 * E.out(seg(t, s, s + 0.7));
        b.setAttribute('y', 140 - h); b.setAttribute('height', h);
        tx.setAttribute('y', 140 - h - 18); op(tx, seg(t, s + 0.5, s + 0.7));
      });
    };
  });

  // ---------- 4: the first AI data tool 46-57.5 (dark) ----------
  scene(46, 57.5, g => {
    bg(g, C.ink);
    halftone(g, { color: C.blue, step: 22, angle: 20, f: radial(1450, 480, 860, 1.0), maxK: 0.6 });
    const title = chapterTitle(g, '04', ['First AI', 'data tool'], { dark: true })(46);
    const chat = card(g, 560, 420, { shadow: C.teal });
    el('rect', { x: 20, y: -170, width: 230, height: 70, rx: 22, fill: C.wash, stroke: C.ink, 'stroke-width': 3 }, chat);
    bars(chat, 44, -148, [170, 120], { gap: 24, h: 11, fill: '#9AA9C4' });
    el('rect', { x: -250, y: -76, width: 380, height: 200, rx: 14, fill: C.paper, stroke: C.ink, 'stroke-width': 3 }, chat);
    monoLabel(chat, 'SQL', -226, -40, { size: 22, fill: C.teal });
    bars(chat, -226, -20, [300, 240, 280, 180], { gap: 30, h: 12 });
    el('rect', { x: -250, y: 146, width: 500, height: 50, rx: 25, fill: C.white, stroke: C.ink, 'stroke-width': 3 }, chat);
    bars(chat, -222, 165, [200], { h: 12 });
    const f1 = el('g', {}, g); figure(f1, '500+', { size: 150, fill: C.paper, shadow: C.teal }); label(f1, 'monthly users', 0, 56, { size: 32, fill: C.paper });
    const f2 = el('g', {}, g); figure(f2, '2×', { size: 150, fill: C.paper, shadow: C.teal }); label(f2, 'faster SQL', 0, 56, { size: 32, fill: C.paper });
    const prom = stampEl(g, 'PROMOTED TO PRINCIPAL', { size: 60, color: C.white });
    return t => {
      title(t);
      place(chat, t, 47.0, 1360, 420, -2);
      place(f1, t, 50.6, 1130, 800, -3, 53.6);
      place(f2, t, 51.4, 1560, 800, 3, 53.6);
      stamp(prom, t, 54.4, 1360, 820, -6);
    };
  });

  // ---------- 5: as a manager 57.5-81 ----------
  scene(57.5, 81, g => {
    bg(g, C.paper);
    halftone(g, { color: C.blue, step: 22, angle: 15, f: radial(1460, 500, 820, 1.0), maxK: 0.55, cls: 'mul' }).setAttribute('opacity', 0.3);
    const title = chapterTitle(g, '05', ['As a', 'manager'])(57.5);
    // the problem, defined first
    const brief = card(g, 520, 300);
    monoLabel(brief, 'STEP 1', -220, -90, { size: 22, fill: C.blue });
    label(brief, 'Define the problem', -220, -30, { size: 44, family: F.head, weight: 600, anchor: 'start' });
    bars(brief, -220, 20, [440, 380, 410, 260], { gap: 28 });
    const areas = ['Access', 'Lineage', 'Observability', 'Instrumentation', 'Pipelines'].map(s => {
      const w = measure(s, 30, F.text, 600) + 50;
      const c = el('g', {}, g);
      el('rect', { x: -w / 2 + 6, y: -28 + 6, width: w, height: 56, rx: 28, fill: C.blue, class: 'mul', opacity: 0.8 }, c);
      el('rect', { x: -w / 2, y: -28, width: w, height: 56, rx: 28, fill: C.white, stroke: C.ink, 'stroke-width': 4 }, c);
      label(c, s, 0, 10, { size: 30, weight: 600 });
      return c;
    });
    // two timers, before and after
    const timer = (head, from, to) => {
      const c = card(g, 820, 210);
      monoLabel(c, head, -370, -56, { size: 22, fill: C.blue });
      figure(c, from, { x: -370, y: 50, size: 62, anchor: 'start', fill: '#7B8597', shadow: C.grey });
      const fw = measure(from, 62, F.head, 500);
      arrow(c, -370 + fw + 30, 28, -370 + fw + 110);
      figure(c, to, { x: -370 + fw + 140, y: 50, size: 62, anchor: 'start', fill: C.blue, shadow: C.wash });
      return c;
    };
    const t1 = timer('ONBOARDING NEW DATA', '1–2 weeks', '< 24 hours');
    const t2 = timer('DECRYPTION ACCESS', '9 days', '3 days');
    const zero = stampEl(g, 'ZERO INCIDENTS', { size: 72 });
    const prom = card(g, 640, 300);
    monoLabel(prom, 'EVERY DIRECT REPORT', 0, -90, { anchor: 'middle', size: 22, fill: C.blue });
    bars(prom, -240, -40, [480, 420, 450, 300], { gap: 30 });
    const pst = stampEl(g, 'PROMOTED', { size: 96 });
    return t => {
      title(t);
      place(brief, t, 58.8, 1330, 360, -2, 66.0);
      areas.forEach((c, i) => place(c, t, 62.6 + i * 0.35, [1110, 1420, 1680, 1200, 1530][i], [640, 640, 640, 760, 760][i], [-2, 2, -3, 3, -1][i], 66.0));
      place(t1, t, 66.6, 1330, 330, -2, 77.0);
      place(t2, t, 70.4, 1360, 580, 2, 77.0);
      stamp(zero, t, 74.2, 1380, 800, -6, 77.0);
      place(prom, t, 77.4, 1330, 480, -2);
      stamp(pst, t, 78.4, 1360, 520, -10);
    };
  });

  // ---------- 6: AI agents 81-101 ----------
  scene(81, 101, g => {
    bg(g, C.paper);
    halftone(g, { color: C.teal, step: 22, angle: 30, f: radial(1460, 500, 820, 1.0), maxK: 0.55, cls: 'mul' }).setAttribute('opacity', 0.35);
    const title = chapterTitle(g, '06', ['AI agents'])(81);
    label(g, 'My last year at Intuit', 132, 520, { size: 34, anchor: 'start', weight: 600 });
    // 20 / 80 split
    const split = card(g, 760, 300, { shadow: C.teal });
    monoLabel(split, 'WHEN PEOPLE LOOK FOR DATA', -340, -100, { size: 22, fill: C.blue });
    const sA = el('rect', { x: -340, y: -60, height: 110, fill: C.teal, stroke: C.ink, 'stroke-width': 4 }, split);
    const sB = el('rect', { y: -60, height: 110, fill: C.wash, stroke: C.ink, 'stroke-width': 4 }, split);
    const lA = label(split, '20%', 0, 110, { size: 40, family: F.head, weight: 600, fill: C.teal, anchor: 'start' });
    label(split, 'new data', -340, 138, { size: 26, anchor: 'start' });
    const lB = label(split, '80%', 340, 110, { size: 40, family: F.head, weight: 600, fill: C.blue, anchor: 'end' });
    const lB2 = label(split, 'sources they know', 340, 138, { size: 26, anchor: 'end' });
    // a collection: a folder of the data people use most
    const coll = el('g', {}, g);
    el('path', { d: 'M-250 -140 h170 l30 36 h300 v280 h-500 Z', fill: C.blue, class: 'mul', opacity: 0.85, transform: 'translate(12 12)' }, coll);
    el('path', { d: 'M-250 -140 h170 l30 36 h300 v280 h-500 Z', fill: '#CFE8E7', stroke: C.ink, 'stroke-width': 4 }, coll);
    label(coll, 'Collection', -230, -64, { size: 40, family: F.head, weight: 600, anchor: 'start' });
    [0, 1, 2].forEach(i => {
      el('rect', { x: -220, y: -36 + i * 66, width: 440, height: 52, rx: 8, fill: C.white, stroke: C.ink, 'stroke-width': 3 }, coll);
      el('rect', { x: -204, y: -24 + i * 66, width: 28, height: 28, rx: 4, fill: C.teal }, coll);
      bars(coll, -160, -16 + i * 66, [[240, 200, 260][i]], { h: 12 });
    });
    const acc = el('g', {}, g);
    figure(acc, '99%+', { size: 170, shadow: C.teal });
    label(acc, 'answer accuracy', 0, 62, { size: 32 });
    const users = el('g', {}, g);
    figure(users, '6,000+', { size: 130, shadow: C.teal });
    label(users, 'monthly users', 0, 54, { size: 30 });
    const days = el('g', {}, g);
    figure(days, '45 days', { size: 110, fill: '#7B8597', shadow: C.grey });
    const redact = el('rect', { x: -230, y: -33, height: 10, fill: C.ink }, days);
    const secs = stampEl(g, 'SECONDS', { size: 84 });
    return t => {
      title(t);
      place(split, t, 81.9, 1330, 380, -1, 89.0);
      const pA = E.out(seg(t, 82.3, 83.1)), pB = E.out(seg(t, 85.7, 86.5));
      sA.setAttribute('width', 136 * pA); op(lA, seg(t, 82.8, 83.1));
      sB.setAttribute('x', -340 + 136); sB.setAttribute('width', 544 * pB); op(sB, pB > 0 ? 1 : 0);
      op(lB, seg(t, 86.2, 86.5)); op(lB2, seg(t, 86.2, 86.5));
      place(coll, t, 89.5, 1350, 470, -2, 96.6);
      place(acc, t, 93.3, 1350, 830, 2, 96.6);
      place(users, t, 97.1, 1340, 340, -2);
      place(days, t, 97.8, 1240, 640, 1);
      redact.setAttribute('width', 470 * E.out(seg(t, 98.6, 99.0)));
      stamp(secs, t, 99.2, 1480, 720, -8);
    };
  });

  // ---------- 7: what I bring 101-109 ----------
  scene(101, 109, g => {
    bg(g, C.paper);
    halftone(g, { color: C.blue, step: 22, angle: 15, f: radial(1400, 480, 900, 1.0), maxK: 0.55, cls: 'mul' }).setAttribute('opacity', 0.3);
    const title = chapterTitle(g, '07', ['What I', 'bring'])(101);
    const items = [
      ['ENGINEER', 'Comfort with', 'complex systems', C.plat],
      ['DESIGNER', 'A habit of finding', 'the real problem', C.teal],
      ['MANAGER', 'Growing the people', 'doing the work', C.purple],
    ].map(([h, a, b, col]) => {
      const c = card(g, 520, 200, { shadow: col });
      el('rect', { x: -260, y: -100, width: 20, height: 200, fill: col }, c);
      monoLabel(c, h, -210, -40, { size: 24, fill: col });
      label(c, a, -210, 16, { size: 36, anchor: 'start', weight: 600 });
      label(c, b, -210, 62, { size: 36, anchor: 'start', weight: 600 });
      return c;
    });
    return t => {
      title(t);
      items.forEach((c, i) => place(c, t, 101.8 + i * 1.0, 1330 + [0, 50, -20][i], 280 + i * 250, [-2, 2, -1][i]));
    };
  });

  // ---------- 8: the file closes 109-114 ----------
  scene(109, DUR, g => {
    bg(g, C.blue);
    halftone(g, { color: C.ink, step: 24, angle: 20, f: edge(820, 1.4), maxK: 0.66 });
    halftone(g, { color: C.teal, step: 22, angle: 70, f: radial(1760, 1000, 560, 1.1), maxK: 0.6, cls: 'mul' });
    const photo = el('g', {}, g);
    tf(mugshot(photo, img, { size: 360, step: 10 }), -180, -180);
    const n1 = chars(g, 'Kanchi Bhawalkar', { x: 126, y: 520, size: 150, weight: 500, fill: C.paper, shadow: { fill: C.ink, dx: 9, dy: 9 } });
    const sub = chars(g, 'Product Design Manager and Principal Designer', { x: 132, y: 620, size: 42, family: F.text, weight: 600, fill: C.paper });
    const st = stampEl(g, 'CASE CLOSED', { size: 72, color: C.white });
    return t => {
      charsPop(n1, t, 109.1, 0.03, 0.34, 50);
      charsPop(sub, t, 109.6, 0.01, 0.28, 20);
      place(photo, t, 109.3, 1500, 480, 3);
      stamp(st, t, 110.6, 1500, 800, -8);
    };
  });

  // ---------- HUD ----------
  const hud = document.getElementById('hud');
  const hudG = el('g', {}, hud);
  const caseNo = txt(hudG, 'CASE FILE  KB-2026', { x: 60, y: 62, 'font-size': 22, 'font-family': F.mono, 'font-weight': 500, 'letter-spacing': 2 });
  const chip = el('g', {}, hudG);
  const chipBg = el('rect', { x: 60, y: 78, height: 40, rx: 6 }, chip);
  const chipA = txt(chip, '', { x: 74, y: 106, 'font-size': 22, 'font-family': F.mono, 'font-weight': 500 });
  const chipB = txt(chip, '', { y: 106, 'font-size': 24, 'font-family': F.text, 'font-weight': 600 });
  const recG = el('g', {}, hudG);
  const recBg = el('rect', { x: 1660, y: 40, width: 200, height: 50, rx: 8, fill: 'none', 'stroke-width': 3 }, recG);
  const rec = el('circle', { cx: 1686, cy: 65, r: 9, fill: C.purple }, recG);
  const recT = txt(recG, '', { x: 1706, y: 74, 'font-size': 24, 'font-family': F.mono, 'font-weight': 500 });
  const chips = [
    [6, 19.5, '01', 'Origin'], [19.5, 29, '02', '605'], [29, 46, '03', 'Data catalog'], [46, 57.5, '04', 'First AI tool'],
    [57.5, 81, '05', 'Manager'], [81, 101, '06', 'AI agents'], [101, 109, '07', 'What I bring'],
  ];
  hudUpdate = t => {
    const c = chips.find(c => t >= c[0] && t < c[1]);
    show(hudG, !!c);
    if (!c) return;
    const dark = t >= 46 && t < 57.5;
    const ink = dark ? C.paper : C.ink;
    caseNo.setAttribute('fill', ink);
    chipBg.setAttribute('fill', dark ? C.paper : C.ink);
    chipA.textContent = c[2]; chipA.setAttribute('fill', dark ? C.blue : C.wash);
    chipB.textContent = c[3]; chipB.setAttribute('fill', dark ? C.ink : C.white);
    const wa = measure(c[2], 22, F.mono, 500), wb = measure(c[3], 24, F.text, 600);
    chipB.setAttribute('x', 74 + wa + 14);
    chipBg.setAttribute('width', wa + wb + 42);
    recBg.setAttribute('stroke', ink); recT.setAttribute('fill', ink);
    recT.textContent = `FILE ${c[2]}/07`;
    op(rec, Math.floor(t * 2) % 2 ? 0.25 : 1);
  };

  // ---------- halftone-dot wipe at each cut ----------
  const dotsG = el('g', {}, document.getElementById('wipe'));
  const wipeDots = [];
  for (let y = 0; y <= 1160; y += 80) for (let x = 0; x <= 2000; x += 80) wipeDots.push({ el: el('circle', { cx: x, cy: y, r: 0 }, dotsG), x, y });
  const WIPES = [[6, C.blue], [19.5, C.purple], [29, C.teal], [46, C.ink], [57.5, C.blue], [81, C.teal], [101, C.plat], [109, C.blue]];
  wipeUpdate = t => {
    const w = WIPES.find(([b]) => Math.abs(t - b) < 0.24);
    show(dotsG, !!w);
    if (!w) return;
    dotsG.setAttribute('fill', w[1]);
    const u = (t - w[0] + 0.24) / 0.48;
    wipeDots.forEach(d => {
      const delay = (d.x / 1920 * 0.6 + d.y / 1080 * 0.4) * 0.35;
      d.el.setAttribute('r', (Math.sin(clamp((u - delay) / 0.65) * Math.PI) * 64).toFixed(1));
    });
  };
}
let hudUpdate = () => {}, wipeUpdate = () => {};

// ---------- paper and grain ----------
function buildPaper() {
  const cv = document.getElementById('paper'), ctx = cv.getContext('2d');
  const r = rng(3);
  const small = document.createElement('canvas'); small.width = 96; small.height = 54;
  const sctx = small.getContext('2d'); const sim = sctx.createImageData(96, 54);
  for (let i = 0; i < sim.data.length; i += 4) { const v = 244 + r() * 11; sim.data[i] = sim.data[i + 1] = v; sim.data[i + 2] = Math.min(255, v + 2); sim.data[i + 3] = 255; }
  sctx.putImageData(sim, 0, 0);
  ctx.imageSmoothingEnabled = true; ctx.drawImage(small, 0, 0, 1920, 1080);
  const base = ctx.getImageData(0, 0, 1920, 1080);
  for (let i = 0; i < base.data.length; i += 4) {
    const n = (r() - 0.5) * 22;
    base.data[i] = clamp(base.data[i] + n, 0, 255); base.data[i + 1] = clamp(base.data[i + 1] + n, 0, 255); base.data[i + 2] = clamp(base.data[i + 2] + n, 0, 255);
  }
  ctx.putImageData(base, 0, 0);
  const gr = ctx.createRadialGradient(960, 540, 420, 960, 540, 1150);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(30,39,56,0.22)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, 1920, 1080);
  ctx.strokeStyle = 'rgba(30,39,56,0.10)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(960, 0); ctx.lineTo(962, 1080); ctx.stroke();
}
function drawFx(frame) {
  const ctx = document.getElementById('fx').getContext('2d');
  ctx.clearRect(0, 0, 1920, 1080);
  const r = rng(1000 + Math.floor(frame / 2));
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  for (let i = 0; i < 420; i++) { ctx.beginPath(); ctx.arc(r() * 1920, r() * 1080, 0.6 + r() * 1.6, 0, 7); ctx.fill(); }
  ctx.fillStyle = 'rgba(30,39,56,0.22)';
  for (let i = 0; i < 80; i++) { ctx.beginPath(); ctx.arc(r() * 1920, r() * 1080, 0.6 + r() * 1.2, 0, 7); ctx.fill(); }
}

// ---------- render ----------
export function render(t) {
  t = ((t % DUR) + DUR) % DUR;
  for (const s of scenes) { const on = t >= s.t0 && t < s.t1; show(s.g, on); if (on) s.update(t); }
  let dx = 0, dy = 0;
  for (const [t0, a, d] of SHAKES) if (t >= t0 && t < t0 + d) { const k = 1 - (t - t0) / d; dx += a * k * k * Math.sin(t * 91 + t0); dy += a * k * k * Math.cos(t * 77 + t0 * 3); }
  document.getElementById('cam').setAttribute('transform', `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
  op(document.getElementById('fade'), seg(t, DUR - 0.7, DUR - 0.05));
  hudUpdate(t); wipeUpdate(t); updateCaption(t);
  drawFx(Math.round(t * FPS));
}

// ---------- start ----------
const Q = new URLSearchParams(location.search);
const frame = document.getElementById('frame');
function fit() {
  const s = Math.min(innerWidth / 1920, innerHeight / 1080);
  frame.style.transform = `translate(${(innerWidth - 1920 * s) / 2}px, ${(innerHeight - 1080 * s) / 2}px) scale(${s})`;
  setCaptionScale(760 / Math.max(1, innerWidth));
}
const img = new Image(); img.src = 'kanchi.jpg';
await Promise.all([img.decode(), ...['600 80px Spartan', '500 40px Mulish', '600 40px Mulish', '500 22px Plex'].map(f => document.fonts.load(f))]);
fit(); addEventListener('resize', () => { fit(); });
buildPaper(); buildAll(img);
// pre-register every stamp's shake by drawing each scene once
for (const s of scenes) s.update((s.t0 + s.t1) / 2);
let manual = false;
window.DUR = DUR; window.render = async t => { manual = true; render(t); }; window.READY = true;
const still = Q.has('t') ? +Q.get('t') : matchMedia('(prefers-reduced-motion: reduce)').matches ? STILL : null;
if (still !== null) render(still);
else {
  let on = true, acc = 0, last = performance.now();
  new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(frame);
  const loop = now => {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (manual) return;
    if (on && !document.hidden) { acc += dt; render(acc); }
    requestAnimationFrame(loop);
  };
  render(0); requestAnimationFrame(loop);
}
