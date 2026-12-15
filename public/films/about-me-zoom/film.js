// About Kanchi, as a scale zoom. Silent; captions carry her storyboard script (TREATMENT.md).
// Contract for the render tools: window.READY, window.render(t), window.DUR. ?t=<s> draws one frame and holds.
const W = 1920, H = 1080, TAU = Math.PI * 2;

// ---------- palette (portfolio only) ----------
const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, k) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const INK = '#1E2738', BLUE = '#1F4A8A', PLAT = '#006BBE', TEAL = '#008481', PURP = '#8745C6', WASH = '#DFE7F3', PAPER = '#F3F4F6', WHITE = '#FFFFFF';
const R1 = mix(INK, BLUE, 0.3), R2 = mix(INK, BLUE, 0.55);
const SUN = mix(TEAL, WHITE, 0.45), SUND = mix(TEAL, WHITE, 0.15);
const MIST = '#9AA9C4', CREAM = PAPER;
const sh = c => mix(c, INK, 0.3), lt = (c, k = 0.5) => mix(c, WHITE, k);

// ---------- easing ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const lerp = (a, b, p) => a + (b - a) * p;
const eo = p => 1 - Math.pow(1 - p, 3);
const eio = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
const spr = p => p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.exp(-6 * p) * Math.cos(9 * p);   // one overshoot, settles
const pop = (t, t0, d = 0.45) => spr(seg(t, t0, t0 + d));
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- drawing helpers ----------
let g;   // the 2D context
const F = { title: w => `500 ${w}px Spartan`, num: w => `500 ${w}px Spartan`, label: w => `600 ${w}px Mulish`, text: w => `500 ${w}px Mulish`, tag: w => `500 ${w}px Plex` };
function text(s, x, y, font, fill, align = 'left', ls = 0) {
  g.font = font; g.fillStyle = fill; g.textAlign = align; g.textBaseline = 'alphabetic';
  if (ls) g.letterSpacing = ls + 'px';
  g.fillText(s, x, y);
  if (ls) g.letterSpacing = '0px';
}
const tw = (s, font, ls = 0) => { g.font = font; if (ls) g.letterSpacing = ls + 'px'; const w = g.measureText(s).width; if (ls) g.letterSpacing = '0px'; return w; };
function circle(x, y, r) { const p = new Path2D(); p.arc(x, y, Math.max(0, r), 0, TAU); return p; }
function rrect(x, y, w, h, r) { const p = new Path2D(); p.roundRect(x, y, w, h, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2)); return p; }
// one shade step: the whole shape in the shade, the base on a copy shifted toward the upper left, clipped to the shape
function shaded(path, base, shade = sh(base), k = 0.09, size = 200) {
  g.fillStyle = shade; g.fill(path);
  g.save(); g.clip(path); g.translate(-size * k, -size * k); g.fillStyle = base; g.fill(path); g.restore();
}
function halo(x, y, r) { g.fillStyle = R1; g.fill(circle(x, y, r * 1.7)); g.fillStyle = R2; g.fill(circle(x, y, r * 1.35)); }
function line(pts, w, col, dash) {
  g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; if (dash) g.setLineDash(dash);
  g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.restore();
}
function sparkle(x, y, r, col) {
  g.fillStyle = col; g.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 - Math.PI / 2, rr = i % 2 ? r * 0.22 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  g.closePath(); g.fill();
}
const STARS = (() => { const r = rng(7), a = []; for (let i = 0; i < 170; i++) a.push([r() * 2400 - 240, r() * 1400 - 160, 1 + r() * 2.4, [MIST, CREAM, SUN][Math.floor(r() * 3)], r() * TAU]); return a; })();
function ground(t, tint) {
  g.fillStyle = tint || INK; g.fillRect(-400, -400, W + 800, H + 800);
  STARS.forEach(([x, y, r, c], i) => { g.globalAlpha = i % 7 === 0 ? 0.9 : 0.55; g.fillStyle = c; g.fill(circle(x, y, r)); });
  g.globalAlpha = 1;
  [[240, 160], [1700, 120], [1540, 760], [120, 700]].forEach(([x, y], i) => sparkle(x, y, 11 * (1 + 0.16 * Math.sin(t * 1.9 + i * 2)), i % 2 ? SUN : CREAM));
}
// a word or line rising from below its own baseline through a clip (with a little overshoot)
function rise(s, x, y, font, fill, t, t0, align = 'left', size = 100) {
  const p = spr(seg(t, t0, t0 + 0.55)); if (p <= 0) return;
  g.save(); const w = tw(s, font) + 20, x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x - 10;
  g.beginPath(); g.rect(x0, y - size * 1.05, w, size * 1.35); g.clip();
  text(s, x, y + size * 1.1 * (1 - p), font, fill, align); g.restore();
}
// a label: small caps tag above, one cream line below, wiping left to right; a leader joins it to (lx, ly)
function label(tag, s, x, y, t, t0, o = {}) {
  const p = eo(seg(t, t0, t0 + 0.45)); if (p <= 0) return;
  const size = o.size || 34, tf = F.tag(o.tagSize || 20), lf = F.label(size);
  const w = Math.max(tw(tag, tf, 3), tw(s, lf)) + 24;
  if (o.lx !== undefined) line([[o.lx, o.ly], [lerp(o.lx, x - 14, p), lerp(o.ly, y - size * 0.4, p)]], 2.5, MIST);
  g.save(); g.beginPath(); g.rect(x - 6, y - size - 50, w * p, size + 90); g.clip();
  text(tag, x, y - size - 14, tf, o.tagCol || MIST, 'left', 3);
  text(s, x, y, lf, o.col || CREAM);
  g.restore();
}
function bigNum(s, x, y, size, fill, t, t0, align = 'left') { rise(s, x, y, F.num(size), fill, t, t0, align, size); }
// the next-stop ring: pointer circle that locks with a spring, a dashed outer ring turning slowly
function ring(x, y, r, t, t0) {
  const k = pop(t, t0, 0.5); if (k <= 0) return;
  g.save(); g.strokeStyle = SUN; g.lineWidth = 6; g.beginPath(); g.arc(x, y, r * k, 0, TAU); g.stroke();
  g.setLineDash([14, 12]); g.lineDashOffset = -t * 30; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r * k + 18, 0, TAU); g.stroke(); g.restore();
}
// the sight line: dots pop out one by one from the lens, then stream toward the ring
function sight(x1, y1, x2, y2, t, t0, r2 = 0) {
  if (t < t0) return;
  const d = Math.hypot(x2 - x1, y2 - y1) - r2, n = Math.max(3, Math.floor(d / 34)), ang = Math.atan2(y2 - y1, x2 - x1);
  const drift = ((t - t0) * 30) % 34;
  for (let i = 0; i < n; i++) {
    const appear = seg(t, t0 + i * 0.03, t0 + i * 0.03 + 0.2); if (appear <= 0) continue;
    const s = appear < 0.6 ? lerp(0, 1.3, appear / 0.6) : lerp(1.3, 1, (appear - 0.6) / 0.4);
    const along = i * 34 + drift, fade = clamp(along / 40) * clamp((d - along) / 40);
    g.fillStyle = SUN; g.fill(circle(x1 + Math.cos(ang) * along, y1 + Math.sin(ang) * along, 5.5 * s * fade));
  }
}

// ---------- the guide: a round probe whose single eye is a zoom lens ----------
const guideLens = (x, y, s) => [x, y - 6 * s];
function guide(t, x, y, s = 1, P = {}) {
  const bob = Math.sin(t * 2.1) * 8 * s, yy = y + bob, look = P.look || [0, 0];
  g.save(); g.translate(x, yy); g.scale(s, s); g.rotate((P.tilt || 0) + Math.sin(t * 1.3) * 0.03);
  // side panels like ears, flapping a little
  const flap = Math.sin(t * 3.2) * 0.12;
  [[-1, flap], [1, -flap]].forEach(([d, f]) => { g.save(); g.translate(d * 62, 4); g.rotate(d * (0.25 + f));
    shaded(rrect(d > 0 ? 0 : -54, -18, 54, 36, 8), PLAT, sh(PLAT), 0.12, 40); g.restore(); });
  // antenna with a bead that lags half a beat
  const lag = Math.sin(t * 2.1 - 1.2) * 6;
  line([[0, -66], [lag * 0.5, -98]], 4, sh(SUN)); g.fillStyle = PURP; g.fill(circle(lag * 0.5, -102, 9));
  // body
  shaded(circle(0, 0, 70), SUN, SUND, 0.1, 140);
  g.fillStyle = lt(PURP, 0.55); g.fill(circle(-42, 30, 9)); g.fill(circle(42, 30, 9));
  // the lens: ring, barrel, iris that bends into an arch for a smile
  const zoom = P.zoom || 0;
  g.fillStyle = CREAM; g.fill(circle(0, -6, 40 + zoom * 4));
  g.fillStyle = INK; g.fill(circle(0, -6, 32 + zoom * 3));
  const lx = look[0] * 8, ly = -6 + look[1] * 6, wide = P.wide || 0;
  const blink = P.blink || 0, smile = P.smile || 0;
  if (smile > 0.5) { g.strokeStyle = PLAT; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.arc(lx, ly + 8, 16, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
  else {
    g.fillStyle = PLAT; g.fill(circle(lx, ly, 18 + wide * 5));
    g.fillStyle = INK; g.fill(circle(lx, ly, 8 + wide * 2));
    g.fillStyle = WHITE; g.fill(circle(lx - 7, ly - 8, 4.5));
    if (blink > 0) { g.save(); g.clip(circle(0, -6, 33)); g.fillStyle = SUN; g.fillRect(-40, -46, 80, 80 * blink); g.restore(); }
  }
  g.restore();
}
function blinkAt(t) { const u = t % 4.7; return u > 3.9 && u < 4.05 ? 1 : 0; }

// ---------- her portrait, in a lens ring ----------
let IMG;
function portrait(x, y, r, t, t0) {
  const k = pop(t, t0, 0.6); if (k <= 0) return;
  halo(x, y, r * k);
  g.save(); g.clip(circle(x, y, r * k));
  g.drawImage(IMG, x - r * 1.05, y - r * 1.0, r * 2.1, r * 2.1);
  g.restore();
  g.save(); g.strokeStyle = CREAM; g.lineWidth = 8; g.beginPath(); g.arc(x, y, r * k, 0, TAU); g.stroke(); g.restore();
}

// ---------- captions: bottom left, a pointer bar at the left ----------
let CAP = 1;
export function setCaptionScale(k) { CAP = clamp(k, 1, 2.2); }
function caption(t) {
  const c = CUES.find(([a, b]) => t >= a && t < b); if (!c) return;
  const [a, b, s] = c, p = eo(seg(t, a, a + 0.16)), q = seg(t, b - 0.12, b);
  const size = Math.round(32 * CAP), font = F.label(size), maxW = W - 260;
  // one line on a desktop; wraps only when the film is shown small
  const words = s.split(' '), lines = [];
  let cur = '';
  words.forEach(w => { const n = cur ? cur + ' ' + w : w; if (tw(n, font) > maxW && cur) { lines.push(cur); cur = w; } else cur = n; });
  lines.push(cur);
  const lh = size * 1.3, x = 96, y0 = H - 70 - (lines.length - 1) * lh;
  g.save(); g.globalAlpha = 1 - q; g.translate(0, 16 * (1 - p));
  const bw = Math.max(...lines.map(l => tw(l, font))) + 64, bh = lines.length * lh + 34;
  g.fillStyle = INK; g.globalAlpha *= 0.92; g.fill(rrect(x - 30, y0 - size - 12, bw, bh, 10)); g.globalAlpha = 1 - q;
  g.fillStyle = SUN; g.fillRect(x - 30, y0 - size - 12, 6, bh);
  lines.forEach((l, i) => text(l, x, y0 + i * lh, font, CREAM));
  g.restore();
}

// ---------- the corner instrument: a ribbon of chapters ----------
const CHAPTERS = ['Now', 'Agents', 'Origins', '605', 'Intuit', 'Next'];
function instrument(t, ch, prog) {
  const x0 = 96, x1 = 520, y = 104, n = CHAPTERS.length;
  g.save();
  text('CHAPTER', x0, y - 30, F.tag(16), MIST, 'left', 3);
  text(CHAPTERS[ch], x0 + 112, y - 30, F.label(24), CREAM);
  line([[x0, y], [x1, y]], 3, R2);
  line([[x0, y], [lerp(x0, x1, prog), y]], 5, SUN);
  CHAPTERS.forEach((_, i) => { const x = lerp(x0, x1, i / (n - 1)), on = i <= ch;
    g.fillStyle = on ? SUN : R2; g.fill(circle(x, y, i === ch ? 10 : 7)); });
  g.restore();
}

// ---------- beats ----------
// each beat: [duration, chapter, draw(t, d) → ring for the next dive {x, y, r}, guide position, cues in beat time]
function tableNode(x, y, w, col, k = 1) {
  g.save(); g.translate(x, y); g.scale(k, k);
  shaded(rrect(-w / 2, -w * 0.32, w, w * 0.64, 10), col, sh(col), 0.06, w);
  g.fillStyle = lt(col, 0.7); g.fillRect(-w / 2 + 12, -w * 0.32 + 12, w - 24, 10);
  [0, 1].forEach(i => { g.fillStyle = lt(col, 0.45); g.fillRect(-w / 2 + 12, -w * 0.32 + 34 + i * 18, (w - 24) * (0.8 - i * 0.25), 8); });
  g.restore();
}
function card(x, y, w, h, col, k = 1, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k);
  shaded(rrect(-w / 2, -h / 2, w, h, 18), col, sh(col), 0.05, Math.max(w, h));
  g.restore();
}
function bars(x, y, ws, col, gap = 26, h = 12) { ws.forEach((w, i) => { g.fillStyle = col; g.fill(rrect(x, y + i * gap, w, h, h / 2)); }); }
function check(x, y, k, col = SUN) { if (k <= 0) return; g.fillStyle = col; g.fill(circle(x, y, 16 * k)); line([[x - 7, y], [x - 2, y + 6], [x + 8, y - 6]], 4, INK); }
function badge(x, y, r, big, small, t, t0, col = TEAL) {
  const k = pop(t, t0, 0.5); if (k <= 0) return;
  g.save(); g.translate(x, y); g.scale(k, k);
  halo(0, 0, r); shaded(circle(0, 0, r), col, sh(col), 0.08, r * 2);
  text(big, 0, small ? 8 : r * 0.28, F.num(Math.round(r * 0.62)), CREAM, 'center');
  if (small) text(small, 0, r * 0.5, F.tag(Math.round(r * 0.16)), lt(col, 0.75), 'center', 2);
  g.restore();
}
function person(x, y, s, col, k = 1) {
  if (k <= 0) return; g.save(); g.translate(x, y); g.scale(s * k, s * k);
  shaded(rrect(-30, -10, 60, 70, 26), col, sh(col), 0.08, 70);
  shaded(circle(0, -36, 24), lt('#B47F5C', 0.1), '#956446', 0.08, 50);
  g.restore();
}

const BEATS = [
  // 1. who
  [5, 0, (t, d) => {
    portrait(620, 470, 260, t, 0.1);
    rise('Kanchi Bhawalkar', 980, 430, F.title(104), CREAM, t, 0.6, 'left', 104);
    label('PRODUCT DESIGN LEADER', 'AI and data platforms', 990, 560, t, 1.2, { size: 40 });
    ring(620, 470, 300, t, d - 1.5);
    return { x: 620, y: 470, r: 300 };
  }, [1580, 300], []],
  // 2. the data platform
  [6.5, 0, (t, d) => {
    const cx = 760, cy = 470, R = 300;
    halo(cx, cy, R); shaded(circle(cx, cy, R), BLUE, sh(BLUE), 0.07, R * 2);
    // search bar across the disc, and table nodes
    g.fillStyle = lt(BLUE, 0.85); g.fill(rrect(cx - 200, cy - 170, 400, 56, 28));
    g.strokeStyle = PLAT; g.lineWidth = 5; g.beginPath(); g.arc(cx - 166, cy - 142, 13, 0, TAU); g.stroke();
    bars(cx - 136, cy - 148, [150 * eo(seg(t, 0.6, 1.6))], PLAT, 0, 12);
    [[-140, -20], [40, -40], [170, 60], [-60, 110], [80, 170]].forEach(([dx, dy], i) => tableNode(cx + dx, cy + dy, 120, [PLAT, TEAL, lt(BLUE, 0.3), PLAT, TEAL][i], pop(t, 0.5 + i * 0.15)));
    // people orbiting as dots
    for (let i = 0; i < 46; i++) { const a = i * TAU / 46 + t * 0.12, rr = R + 60 + (i % 3) * 26, k = pop(t, 1.2 + i * 0.02, 0.3);
      g.fillStyle = [CREAM, SUN, MIST][i % 3]; g.fill(circle(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.92, 6 * k)); }
    label('INTUIT', 'Internal data platform', 1230, 340, t, 0.8);
    bigNum('6,000+', 1230, 560, 128, CREAM, t, 2.0);
    label('PEOPLE EVERY MONTH', 'find, access and explore data', 1236, 660, t, 2.5, { size: 30 });
    ring(cx + 40, cy - 40, 80, t, d - 1.5);
    return { x: cx + 40, y: cy - 40, r: 80 };
  }, [1620, 210], [[0.3, 3.2, 'Most recently, I led design for Intuit’s internal data platform,'], [3.2, 6.3, 'used by 6,000+ people every month to find, access and explore data.']]],
  // 3. 45 days to seconds
  [5, 0, (t, d) => {
    text('TIME TO FIND AND ACCESS DATA', 960, 300, F.tag(26), MIST, 'center', 4);
    const wipe = eio(seg(t, 1.8, 2.5));
    g.save(); g.beginPath(); g.rect(0, 0, lerp(W, 0, wipe) + 0, H); g.clip(); bigNum('45 days', 960, 600, 220, MIST, t, 0.3, 'center'); g.restore();
    if (wipe > 0) { g.save(); g.beginPath(); g.rect(lerp(W, 0, wipe), 0, W, H); g.clip(); text('Seconds', 960, 600, F.num(220), SUN, 'center'); g.restore();
      g.fillStyle = SUN; g.fillRect(lerp(W, 0, wipe) - 4, 360, 8, 300); }
    ring(960, 520, 150, t, d - 1.4);
    return { x: 960, y: 520, r: 150 };
  }, [1640, 220], [[0.3, 4.8, 'Time to find and access data: 45 days, then seconds.']]],
  // 4. the agent, benchmarked
  [7, 1, (t, d) => {
    const x = 330, y = 230;
    card(x + 330, y + 260, 660, 520, R2, pop(t, 0.2));
    g.fillStyle = lt(BLUE, 0.85); g.fill(rrect(x + 40, y + 40, 420, 70, 35));
    bars(x + 80, y + 70, [Math.min(320, 340 * eo(seg(t, 0.6, 1.6)))], BLUE, 0, 12);
    g.fillStyle = PLAT; g.fill(rrect(x + 160, y + 140, 460, 120, 22));
    bars(x + 190, y + 172, [380 * eo(seg(t, 1.6, 2.4)), 300 * eo(seg(t, 1.8, 2.6)), 340 * eo(seg(t, 2.0, 2.8))], lt(PLAT, 0.6), 26, 11);
    text('BENCHMARK', x + 40, y + 320, F.tag(20), MIST, 'left', 3);
    for (let i = 0; i < 4; i++) { const k = pop(t, 3.6 + i * 0.4, 0.35);
      bars(x + 90, y + 352 + i * 40, [[360, 300, 420, 260][i]], R1, 0, 14); check(x + 56, y + 359 + i * 40, k); }
    label('AI DATA AGENT', 'Search tuned by benchmarking', 1100, 330, t, 0.8);
    label('AND RULE ITERATION', 'one rule at a time', 1100, 470, t, 3.6, { size: 30 });
    ring(x + 390, y + 200, 90, t, d - 1.5);
    return { x: x + 390, y: y + 200, r: 90 };
  }, [1620, 760], [[0.3, 3.4, 'In my last year, our work shifted toward AI agents.'], [3.4, 6.8, 'I tuned the agent’s search through benchmarking and rule iteration.']]],
  // 5. 20 / 80
  [8, 1, (t, d) => {
    const x0 = 260, x1 = 1660, y = 470, h = 150, p = eio(seg(t, 0.6, 1.8)), split = lerp(x0, x1, 0.2);
    g.fillStyle = R1; g.fill(rrect(x0, y, x1 - x0, h, 20));
    g.save(); g.clip(rrect(x0, y, x1 - x0, h, 20));
    g.fillStyle = PURP; g.fillRect(x0, y, (split - x0) * p, h);
    const q = eio(seg(t, 4.0, 5.2)); g.fillStyle = TEAL; g.fillRect(split, y, (x1 - split) * q, h); g.restore();
    bigNum('20%', x0, y - 50, 120, lt(PURP, 0.5), t, 1.6);
    label('NEW DISCOVERY', 'looking for new data', x0, y + h + 90, t, 1.9);
    bigNum('80%', x1, y - 50, 120, SUN, t, 4.6, 'right');
    label('KNOWN SOURCES', 'going back to what they know', split + 300, y + h + 90, t, 5.0);
    ring(lerp(split, x1, 0.5), y + h / 2, 110, t, d - 1.5);
    return { x: lerp(split, x1, 0.5), y: y + h / 2, r: 110 };
  }, [1700, 220], [[0.3, 4.0, 'Our research found that people look for new data only 20% of the time.'], [4.0, 7.8, 'The other 80%, they return to sources they already know.']]],
  // 6. collections into the agent's context, 99%+
  [10, 1, (t, d) => {
    const gather = eio(seg(t, 1.0, 2.6)), cx = 760, cy = 470;
    const starts = [[300, 260], [420, 700], [560, 330], [260, 560], [640, 760], [500, 520]];
    starts.forEach(([x, y], i) => { const k = pop(t, 0.2 + i * 0.1); if (gather < 1) tableNode(lerp(x, cx - 60 + (i % 3) * 60, gather), lerp(y, cy - 30 + Math.floor(i / 3) * 50, gather), 110, [PLAT, TEAL, PLAT, lt(BLUE, 0.3), TEAL, PLAT][i], k * (1 - gather * 0.5)); });
    const ck = pop(t, 2.5, 0.5);
    if (ck > 0) { card(cx, cy, 340, 240, TEAL, ck); g.save(); g.translate(cx, cy); g.scale(ck, ck);
      text('Collection', -140, -60, F.title(48), CREAM); bars(-140, -20, [260, 220, 240], lt(TEAL, 0.5), 32, 14); g.restore(); }
    // flow into the agent's context window
    const fx = eio(seg(t, 3.8, 5.0));
    card(1380, 470, 520, 400, R2, pop(t, 3.4));
    if (pop(t, 3.4) > 0.5) { text('AGENT CONTEXT', 1150, 320, F.tag(22), MIST, 'left', 3); }
    if (fx > 0) { const x = lerp(cx + 170, 1180, fx); for (let i = 0; i < 6; i++) { const xx = lerp(cx + 180, x, i / 5); g.fillStyle = SUN; g.fill(circle(xx, cy, 6)); }
      g.save(); g.translate(lerp(cx, 1380, fx), lerp(cy, 470, fx)); g.scale(lerp(1, 0.9, fx), lerp(1, 0.9, fx)); if (fx >= 1) { card(0, 0, 340, 240, TEAL); text('Collection', -140, -60, F.title(48), CREAM); bars(-140, -20, [260, 220, 240], lt(TEAL, 0.5), 32, 14); } g.restore(); }
    badge(1640, 250, 120, '99%+', 'ANSWER ACCURACY', t, 6.0);
    label('CURATED SETS', 'of commonly used data', 520, 860, t, 2.8, { size: 30 });
    ring(1640, 250, 140, t, d - 1.5);
    return { x: 1640, y: 250, r: 140 };
  }, [1000, 200], [[0.3, 4.8, 'So I architected Collections: curated sets of commonly used data, designed by my team.'], [4.8, 9.8, 'Using Collections as the agent’s context pushed answer accuracy past 99%.']]],
  // 7. braces to a stage
  [8, 2, (t, d) => {
    const m = eio(seg(t, 3.6, 4.6)), cx = 700, cy = 470;
    if (m < 1) { g.save(); g.globalAlpha = 1 - m; text('{', cx - 170, cy + 110, F.num(320), PLAT, 'center'); text('}', cx + 170, cy + 110, F.num(320), PLAT, 'center');
      bars(cx - 90, cy - 50, [180 * eo(seg(t, 0.4, 1.2)), 120 * eo(seg(t, 0.6, 1.4)), 150 * eo(seg(t, 0.8, 1.6))], lt(BLUE, 0.4), 40, 16); g.restore(); }
    if (m > 0) { g.save(); g.globalAlpha = m;
      g.fillStyle = R2; g.beginPath(); g.moveTo(cx - 40, 120); g.lineTo(cx + 40, 120); g.lineTo(cx + 260, 700); g.lineTo(cx - 260, 700); g.closePath(); g.fill();
      g.fillStyle = mix(INK, SUN, 0.35); g.beginPath(); g.ellipse(cx, 700, 280, 54, 0, 0, TAU); g.fill();
      shaded(rrect(cx - 360, 720, 720, 70, 14), PURP, sh(PURP), 0.05, 200);
      g.fillStyle = SUN; g.fill(rrect(cx - 50, 90, 100, 50, 12)); g.restore(); }
    label('TIBCO · JAVA', 'Back-end engineer, 3 years', 1200, 380, t, 0.6);
    label('COLLEGE THEATER', 'Building shows', 1200, 560, t, 4.2);
    ring(cx, 700, 120, t, d - 1.5);
    return { x: cx, y: 700, r: 120 };
  }, [1650, 820], [[0.3, 4.0, 'Before design, I spent 3 years as a back-end engineer, writing Java at TIBCO.'], [4.0, 7.8, 'I loved building systems, just like building shows in college theater.']]],
  // 8. Michigan
  [7, 2, (t, d) => {
    badge(720, 470, 220, 'M.S.', 'IN HCI', t, 0.4, BLUE);
    label('UNIVERSITY OF MICHIGAN', 'Master’s in HCI', 1100, 420, t, 1.0);
    label('THEN', 'Into design', 1100, 580, t, 3.6);
    ring(720, 470, 240, t, d - 1.5);
    return { x: 720, y: 470, r: 240 };
  }, [1650, 820], [[0.3, 3.4, 'I wanted to understand the people using what I built,'], [3.4, 6.8, 'so I earned my M.S. in HCI at the University of Michigan and moved into design.']]],
  // 9. 605
  [10, 3, (t, d) => {
    const names = ['Platform', 'Indxr', 'Impact'], fan = eio(seg(t, 0.4, 1.6));
    names.forEach((n, i) => { const rot = (i - 1) * 0.16 * fan, x = 700 + (i - 1) * 250 * fan, y = 480 + Math.abs(i - 1) * 30 * fan;
      g.save(); g.translate(x, y); g.rotate(rot);
      shaded(rrect(-150, -200, 300, 400, 22), [lt(PURP, 0.25), PURP, sh(PURP)][i], sh(PURP), 0.05, 300);
      g.fillStyle = lt(PURP, 0.75); g.fill(rrect(-110, -160, 220, 140, 12));
      [40, 80, 60, 110].forEach((h, j) => { g.fillStyle = PURP; g.fillRect(-90 + j * 48, -30 - h * eo(seg(t, 1.6 + j * 0.15, 2.2 + j * 0.15)), 30, h * eo(seg(t, 1.6 + j * 0.15, 2.2 + j * 0.15))); });
      text(n, 0, 70, F.title(46), CREAM, 'center'); bars(-90, 110, [180, 140], lt(PURP, 0.55), 26, 11);
      g.restore(); });
    badge(1430, 330, 150, '$20M+', 'REVENUE', t, 4.4, TEAL);
    label('605 · LEAD PRODUCT DESIGNER', 'TV advertising analytics', 1260, 650, t, 0.8);
    ring(1430, 330, 170, t, d - 1.5);
    return { x: 1430, y: 330, r: 170 };
  }, [1720, 860], [[0.3, 4.8, 'At 605, I was lead product designer on TV advertising analytics: Platform, Indxr and Impact.'], [4.8, 9.8, 'They brought in more than $20M in revenue. That’s where data became my problem space.']]],
  // 10. the catalog at Intuit
  [12, 4, (t, d) => {
    // the paid commercial catalog, retired; the new one takes its place
    const ret = eio(seg(t, 0.6, 1.6));
    card(560, 450, 640, 520, mix(R2, MIST, 0.25 * (1 - ret)), 1);
    g.fillStyle = lt(TEAL, 0.85); g.fill(rrect(290, 240, 540, 64, 32)); bars(340, 266, [260 * eo(seg(t, 1.2, 2.0))], TEAL, 0, 12);
    ['Search', 'Trust signals', 'Kafka topics', 'Data map'].forEach((s, i) => { const k = pop(t, 4.2 + i * 0.35, 0.4); if (k <= 0) return;
      const x = 300 + (i % 2) * 280, y = 360 + Math.floor(i / 2) * 120;
      g.save(); g.translate(x + 120, y + 40); g.scale(k, k); shaded(rrect(-120, -40, 240, 80, 40), TEAL, sh(TEAL), 0.06, 120); text(s, 0, 11, F.label(28), CREAM, 'center'); g.restore(); });
    label('INTUIT · 2021', 'Replacing a paid commercial catalog', 1040, 260, t, 0.6, { size: 32 });
    // the meter, 68% to 96%
    const mx = 1040, my = 520, mw = 700, v = 68 * eo(seg(t, 8.0, 8.6)) + 28 * eio(seg(t, 8.8, 10.2));
    if (t > 7.8) {
      text('TOP-FIVE SEARCH CLICKS', mx, my - 30, F.tag(22), MIST, 'left', 3);
      g.fillStyle = R1; g.fill(rrect(mx, my, mw, 56, 28));
      g.save(); g.clip(rrect(mx, my, mw, 56, 28)); g.fillStyle = SUN; g.fillRect(mx, my, mw * v / 100, 56); g.restore();
      text(`${Math.round(v)}%`, mx, my + 180, F.num(130), CREAM);
      text('old tool retired within 2 years', mx + 330, my + 160, F.label(30), MIST);
    }
    ring(mx + mw * 0.96, my + 28, 70, t, d - 1.5);
    return { x: mx + mw * 0.96, y: my + 28, r: 70 };
  }, [1700, 860], [[0.3, 4.0, 'I joined Intuit in 2021 to replace a commercial catalog the company paid for.'], [4.0, 8.0, 'I designed the early product: search, trust signals, Kafka topics and a browsable data map.'], [8.0, 11.8, 'Within 2 years the old tool was retired, and top-five search clicks rose from 68% to 96%.']]],
  // 11. the AI SQL assistant
  [7, 4, (t, d) => {
    card(620, 460, 760, 500, R2, pop(t, 0.2));
    text('SQL', 280, 270, F.tag(26), SUN, 'left', 3);
    const kw = ['SELECT', 'FROM', 'WHERE', 'GROUP BY'];
    kw.forEach((s, i) => { const a = seg(t, 0.8 + i * 0.5, 1.2 + i * 0.5); if (a <= 0) return;
      text(s, 280, 340 + i * 64, F.tag(32), lt(PLAT, 0.4), 'left', 2); bars(280 + tw(s, F.tag(32), 2) + 24, 322 + i * 64, [[220, 260, 180, 140][i] * eo(a)], lt(BLUE, 0.6), 0, 16); });
    g.fillStyle = TEAL; g.fill(rrect(760, 610, 200, 56, 28)); text('Assistant', 860, 648, F.label(26), CREAM, 'center');
    bigNum('500+', 1140, 400, 140, CREAM, t, 2.2);
    label('MONTHLY USERS', 'first AI data tool at Intuit', 1146, 490, t, 2.6, { size: 30 });
    bigNum('2×', 1140, 720, 140, SUN, t, 3.4);
    label('FASTER', 'writing SQL', 1146, 810, t, 3.8, { size: 30 });
    ring(620, 460, 120, t, d - 1.5);
    return { x: 620, y: 460, r: 120 };
  }, [1720, 220], [[0.3, 6.8, 'Next, I led design for Intuit’s first AI SQL assistant: 500+ monthly users, SQL written 2× faster.']]],
  // 12. promoted, then managing: the problem first; two metric cards
  [11, 4, (t, d) => {
    portrait(440, 470, 230, t, 0.1);
    label('PRINCIPAL', 'then Product Design Manager', 300, 820, t, 0.8, { size: 32 });
    const rows = [['DATA ONBOARDING', '1–2 weeks', 'under 24 hours'], ['DECRYPTION ACCESS', '9 days', '3 days']];
    rows.forEach(([h, a, b], i) => { const k = pop(t, 4.0 + i * 0.9, 0.5); if (k <= 0) return;
      const x = 1290, y = 330 + i * 250;
      g.save(); g.translate(x, y); g.scale(k, k);
      shaded(rrect(-400, -95, 800, 190, 22), R2, sh(R2), 0.04, 300);
      text(h, -360, -38, F.tag(22), MIST, 'left', 3);
      text(a, -360, 52, F.num(64), MIST);
      const aw = tw(a, F.num(64));
      line([[-340 + aw, 30], [-270 + aw, 30]], 5, SUN); line([[-290 + aw, 14], [-270 + aw, 30], [-290 + aw, 46]], 5, SUN);
      text(b, -240 + aw, 52, F.num(64), SUN);
      g.restore(); });
    label('MY TEAM', 'access, lineage, observability, instrumentation, pipelines', 860, 900, t, 7.6, { size: 28 });
    ring(1290, 330, 90, t, d - 1.5);
    return { x: 1290, y: 330, r: 90 };
  }, [1760, 120], [[0.3, 3.8, 'I was promoted to Principal, then to Product Design Manager.'], [3.8, 7.4, 'As a manager, I defined the problem before anyone designed a screen.'], [7.4, 10.8, 'My team owned data access, lineage, observability, instrumentation and pipelines.']]],
  // 13. tax season, zero incidents; every designer promoted
  [8.5, 4, (t, d) => {
    const x0 = 260, x1 = 1100, y = 360, p = eio(seg(t, 0.4, 2.0));
    text('TAX SEASON', x0, y - 50, F.tag(24), MIST, 'left', 3);
    line([[x0, y], [x1, y]], 6, R2); line([[x0, y], [lerp(x0, x1, p), y]], 8, TEAL);
    for (let i = 0; i <= 6; i++) { const x = lerp(x0, x1, i / 6); g.fillStyle = x <= lerp(x0, x1, p) ? TEAL : R2; g.fill(circle(x, y, 12)); }
    badge(1420, 340, 130, '0', 'INCIDENTS', t, 1.8, TEAL);
    label('MARKETING DATA', 'data-quality tooling', x0, y + 120, t, 2.2, { size: 30 });
    [0, 1, 2].forEach(i => { const x = 640 + i * 320, k = pop(t, 4.4 + i * 0.25);
      person(x, 820, 2.2, [PLAT, TEAL, PURP][i], k);
      const s = pop(t, 5.4 + i * 0.4, 0.4); if (s > 0) { g.save(); g.translate(x, 600); g.scale(s, s); halo(0, 0, 34); sparkle(0, 0, 46, SUN); g.restore(); } });
    ring(960, 600, 70, t, d - 1.4);
    return { x: 960, y: 600, r: 70 };
  }, [1720, 820], [[0.3, 4.3, 'My team built the data-quality tooling behind a tax season with zero marketing-data incidents.'], [4.3, 8.3, 'Every designer who reported to me was promoted.']]],
  // 14. what's next: three pillars
  [9.5, 5, (t, d) => {
    portrait(440, 470, 230, t, 0.1);
    const P = [['Systems depth', 'an engineer’s comfort', PLAT], ['Problem framing', 'a designer’s habit', TEAL], ['People growth', 'a manager’s focus', PURP]];
    P.forEach(([a, b, c], i) => { const k = eo(seg(t, 2.6 + i * 0.8, 3.4 + i * 0.8)); if (k <= 0) return;
      const x = 920 + i * 330, h = 440 * k;
      g.save(); g.beginPath(); g.rect(x - 10, 700 - h, 300, h + 10); g.clip();
      shaded(rrect(x, 260, 280, 440, 20), c, sh(c), 0.05, 300);
      text(a, x + 24, 330, F.label(34), CREAM); text(b, x + 24, 376, F.text(24), lt(c, 0.7));
      g.restore(); });
    label('NEXT', 'AI, data and developer platforms', 920, 840, t, 0.8, { size: 36 });
    ring(440, 470, 250, t, d - 1.5);
    return { x: 440, y: 470, r: 250 };
  }, [1760, 140], [[0.3, 3.6, 'Next, I want to keep building complex AI, data and developer platforms,'], [3.6, 6.4, 'bringing an engineer’s comfort with systems, a designer’s habit of finding the real problem,'], [6.4, 9.3, 'and a manager’s focus on growing people.']]],
  // 15. close
  [5, 5, (t, d) => {
    portrait(960, 400, 200, t, 0.1);
    rise('Kanchi Bhawalkar', 960, 740, F.title(96), CREAM, t, 0.5, 'center', 96);
    rise('Product Design Manager and Principal Designer', 960, 810, F.label(34), MIST, t, 0.9, 'center', 34);
    return null;
  }, [1340, 360], []],
];

// timeline
const STARTS = BEATS.reduce((a, b) => (a.push(a[a.length - 1] + b[0]), a), [0]);
export const DUR = STARTS[STARTS.length - 1];
export const STILL = DUR - 2;
const CUES = BEATS.flatMap((b, i) => b[4].map(([a, c, s]) => [STARTS[i] + a, STARTS[i] + c, s]));
const beatAt = t => { let i = 0; while (i < BEATS.length - 1 && t >= STARTS[i + 1]) i++; return i; };

// draw one beat at its local time, with the guide and its sight line
function drawBeat(i, lt_, withGuide = true) {
  const [d, , fn, gp] = BEATS[i];
  ground(lt_);
  g.save(); const creep = 1 + 0.025 * seg(lt_, 0, d); g.translate(W / 2, H / 2); g.scale(creep, creep); g.translate(-W / 2, -H / 2);
  const r = fn(lt_, d);
  g.restore();
  if (withGuide) {
    // the guide drifts in on the first beat, then floats at its spot; it fires at the next ring
    const enter = i === 0 ? eo(seg(lt_, 0.8, 2.0)) : 1;
    const gx = lerp(W + 200, gp[0], enter), gy = gp[1];
    const firing = r && lt_ > d - 2.1;
    const look = r ? [clamp((r.x - gx) / 600, -1, 1), clamp((r.y - gy) / 400, -1, 1)] : [0, 0];
    if (firing) { const [lx, ly] = guideLens(gx, gy + Math.sin(lt_ * 2.1) * 8, 0.8); sight(lx, ly, r.x * creepAt(lt_, d) + (1 - creepAt(lt_, d)) * W / 2, r.y * creepAt(lt_, d) + (1 - creepAt(lt_, d)) * H / 2, lt_, d - 2.1, r.r * creepAt(lt_, d) + 20); }
    guide(lt_, gx, gy, 0.8, { look: firing ? look : [Math.sin(lt_ * 0.7) * 0.5, 0.2], blink: blinkAt(lt_ + i), zoom: firing ? 1 : 0, smile: i === BEATS.length - 1 ? 1 : 0, wide: firing ? 1 : 0 });
  }
  return r;
}
const creepAt = (t, d) => 1 + 0.025 * seg(t, 0, d);

export function render(ctx, T) {
  g = ctx;
  const t = ((T % DUR) + DUR) % DUR, i = beatAt(t), lt0 = t - STARTS[i];
  g.save();
  const TR = 0.5;
  const nextIn = STARTS[i + 1] - t;
  if (i < BEATS.length - 1 && nextIn < TR) {
    // through the ring: the beat blows past while the next grows inside the ring
    const k = eio(1 - nextIn / TR);
    const r = drawBeatRingOnly(i, BEATS[i][0] - 0.001);
    const P = r ? { x: (r.x - W / 2) * creepAt(BEATS[i][0], BEATS[i][0]) + W / 2, y: (r.y - H / 2) * creepAt(BEATS[i][0], BEATS[i][0]) + H / 2, r: r.r } : { x: W / 2, y: H / 2, r: 200 };
    const z = Math.exp(k * Math.log(1300 / P.r));
    g.save(); g.translate(lerp(P.x, W / 2, k), lerp(P.y, H / 2, k)); g.scale(z, z); g.translate(-P.x, -P.y); drawBeat(i, BEATS[i][0] - 0.001); g.restore();
    const cx = lerp(P.x, W / 2, k), cy = lerp(P.y, H / 2, k), rr = P.r * z;
    g.save(); g.beginPath(); g.arc(cx, cy, rr, 0, TAU); g.clip();
    const s = lerp(P.r / 900, 1, k); g.translate(cx, cy); g.scale(s, s); g.translate(-W / 2, -H / 2);
    drawBeat(i + 1, 0, false); g.restore();
    g.strokeStyle = SUN; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, rr, 0, TAU); g.stroke();
  } else if (i === BEATS.length - 1 && lt0 > BEATS[i][0] - 0.6) {
    // loop: an iris closes on her portrait
    const k = eio(seg(lt0, BEATS[i][0] - 0.6, BEATS[i][0]));
    drawBeat(0, 0.05, false);
    g.save(); g.beginPath(); g.arc(960, 400, lerp(1300, 0, k), 0, TAU); g.clip(); drawBeat(i, lt0); g.restore();
  } else drawBeat(i, lt0);
  g.restore();
  instrument(t, BEATS[i][1], t / DUR);
  caption(t);
}
// the next ring's place, without drawing (the beat function draws; we only need its return value)
function drawBeatRingOnly(i, lt_) {
  g.save(); g.globalAlpha = 0; const r = BEATS[i][2](lt_, BEATS[i][0]); g.restore(); return r;
}
export function setImage(img) { IMG = img; }
export const TEXTS = CUES;
