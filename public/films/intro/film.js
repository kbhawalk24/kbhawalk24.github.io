// Intro film for the portfolio, after her nine-scene script "Tactile Systems & Stagecraft" (20 Nov 2026):
// architectural drafting lines, theatre light and living data pictures, drawn with the Mid-century Cartoon engine
// in the portfolio's nine colours. Her second note that day ("can you use more technical visuals? like for search
// and sql, also show that I am hands on and rooted in data? And also make this with a white background instead of
// dark?", then "even visuals for ai and data platforms, and visuals for ad data analytics" and "the pillars could
// use better visuals") moved it onto a white stage, showed the products as working screens and charts, and put her
// at the keyboard. No voice and no sound: every line of the script is a caption card (tools/timing.py writes
// timing.js). Her later notes that evening added her designers as people, the clean-data work (first as a
// scene of its own, then as the lead of the team's wins, worded from the site), the SQL assistant as a chat window,
// a "Scroll to see my work" ending, a data beat in scene 6 (SQL, Amplitude and Slack, with Collections as the
// example) and the seven areas as stations on one line. Later still (her notes the same evening) the story became
// a player-coach one: what she led, the wins, then hands-on research into the roadmap with Collections as the
// example; captions became a sentence a card, at an easier pace; she is drawn a little fuller, with shoulder-length
// hair; the film opens on "Hi, I'm Kanchi" and Intuit's data platform, and closes without her name; the sound came
// out. On 1 Dec 2026 it took three changes first made in the scroll story (her answer "Yes, update it"): her HCI is an
// app she taps, the chat window is Data Copilot, Intuit's first AI data agent, and the agent's scene opens on the
// Collections, with no tuning. TREATMENT.md has the scene plan; backup/ keeps the earlier versions.
import { PAL, REG, setClock, shape, ink, plane, text, measure, star, sparkle, pat, hash, ellipse, rrect, rect,
  spline, path, clamp, lerp, seg, ss, eo, eio, back, twos, TAU, xform, dashed, pointAt } from './engine/toon.js';
import { drawOwner, rig, cute } from './engine/chars.js';
import { TIMING } from './timing.js';

export const W = 1920, H = 1080;

// ---------------------------------------------------------------- the portfolio's nine colours, nothing else
const INK = '#141414', PAPER = '#FFFFFF', BLUE = '#1F4A8A', SKY = '#DFEAFE', FAR = '#E8F1FF',
  MARGIN = '#F5F5F5', RULE = '#E5E5E5', GRAPH = '#5F5F5B';
const SKIN = '#B47F5C';   // her skin: the one colour the palette does not name
// on the white stage she wears her dark turtleneck again, as in the earlier cartoon
Object.assign(PAL, { ink: INK, inkSoft: GRAPH, white: PAPER, paper: PAPER, paperD: RULE, paperDD: GRAPH,
  top: INK, topD: INK, fold: GRAPH, band: INK, hair: INK, trousers: GRAPH, glove: PAPER,
  skin: SKIN, skinD: SKIN, pink: SKIN, coral: BLUE, coralD: INK, coralL: INK });
REG.dx = 5; REG.dy = 4;

// ---------------------------------------------------------------- the timeline (all of it from timing.js)
const S = TIMING.scenes, CAPS = TIMING.caps;
export const DUR = TIMING.dur;
const C = n => { if (!(n in TIMING.cues)) throw new Error('no cue ' + n); return TIMING.cues[n]; };
// from here to the end the picture is still: the last caption has gone and the third card has landed
const HOLD = Math.max(CAPS[CAPS.length - 1][1] + 0.15, C('s9.people') + 0.7);
const st = i => S[i][0];
const tw = T => twos(T);
const pop = (T, t0, d = 0.24) => back(seg(T, t0, t0 + d), 1.9);
const gone = (T, t0, d = 0.2) => 1 - ss(seg(T, t0, t0 + d));
let FROZEN = false;
// The runner (run.js) draws the film's later scenes as its sets, through asSet(): a scene drawn as a set leaves out the
// stage, every spotlight, her figure, her risers, her desk and the crate (the runner draws her, her risers and its own
// hurdles itself, and has no spotlights: her note, 25 Nov 2026, "remove the spotlight"). The film itself never sets it.
let SET = false;
export function asSet(f) { SET = true; try { f(); } finally { SET = false; } }
// A page that hosts the film can keep her off the stage until it hands her over (the homepage version's opening,
// 20 Nov 2026: she jumps into the frame from the page, and the film starts as she lands), and can leave out the
// closing prompt where her work is not below the film
let HIDE_HER = false, NO_SCROLL = false;
// CLEAR (her note, 20 Nov 2026: "can you also make the video with a transparent backgorund? I like the grainy
// background we have on the current site"): no white stage, no grid and no print grain of its own, so the page's
// ground and its grain show through; the frame's sides and top fade out, so nothing ends on a hard edge.
let CLEAR = false;
export function setHost({ hideHer, noScroll, clear } = {}) {
  if (hideHer !== undefined) HIDE_HER = !!hideHer;
  if (noScroll !== undefined) NO_SCROLL = !!noScroll;
  if (clear !== undefined) CLEAR = !!clear;
}
// GAME (her note, 23 Nov 2026: "for the home film version can you repurpose what you have as a game? That can be
// loaded and then press space to play and then it scrolls through everything per users control"). main.js plays the
// film a caption at a time and tells the drawing what the game is doing; null outside the game:
//   prompt   'play' | 'again' | null: the game's card in the captions' place, to play and, at the end, to play again
//   touch    a touch screen: "Tap to play" in place of "Press space to play"
//   cue      the game waits on the visitor: a chevron in place of the card's right star
//   cueT     seconds the game has waited, for the chevron's nudge (0 holds it still)
//   promptT  seconds since the prompt came up, for its pop
//   boil     while the game waits, the real clock for the drawing's register, so a held frame boils as it does in play
let GAME = null;
export function setGame(g) { GAME = g; }
// the film's last words, after the captions: where to go next (her note, 20 Nov 2026: "also end with scroll to see my work")
export const SCROLL = 'Scroll to see my work';
export const TRANSCRIPT = CAPS.map(c => c[2]).join(' ') + ' ' + SCROLL + '.';

// ---------------------------------------------------------------- type: Mulish for words, Spartan for figures, Plex for years
const YEAR = /^(19|20)\d\d[:,.]?$/;
function runs(str, px) {
  return str.split(' ').map(w => YEAR.test(w) ? { w, font: `500 ${Math.round(px * 0.9)}px Plex`, fill: INK, track: 2 }
    : /\d/.test(w) ? { w, font: `600 ${Math.round(px * 1.08)}px Spartan`, fill: INK }
    : { w, font: `600 ${px}px Mulish`, fill: INK });
}
const LAYOUTS = new Map();
function layout(ctx, str, px, maxW) {
  const key = `${str}|${px}|${maxW}`;
  if (LAYOUTS.has(key)) return LAYOUTS.get(key);
  const R = runs(str, px), sp = measure(ctx, ' ', `600 ${px}px Mulish`);
  for (const r of R) r.wd = measure(ctx, r.w, r.font, r.track || 0);
  const wrap = mw => {
    const lines = []; let cur = [], cw = 0;
    for (const r of R) {
      const add = (cur.length ? sp : 0) + r.wd;
      if (cur.length && cw + add > mw) { lines.push({ runs: cur, w: cw }); cur = [r]; cw = r.wd; } else { cur.push(r); cw += add; }
    }
    if (cur.length) lines.push({ runs: cur, w: cw });
    return lines;
  };
  // a card that needs two or more lines narrows while its line count holds, so no word is left alone
  let lines = wrap(maxW);
  if (lines.length > 1) for (let mw = maxW - 20; mw > 200; mw -= 20) { const l2 = wrap(mw); if (l2.length > lines.length) break; lines = l2; }
  const L = { lines, sp, px, w: Math.max(...lines.map(l => l.w)) };
  LAYOUTS.set(key, L);
  return L;
}
function drawLayout(ctx, L, x, y, lh = 1.24) {
  L.lines.forEach((ln, i) => {
    let cx = x - ln.w / 2;
    for (const r of ln.runs) { text(ctx, r.w, cx, y + i * L.px * lh, { font: r.font, fill: r.fill, track: r.track || 0 }); cx += r.wd + L.sp; }
  });
}

// ---------------------------------------------------------------- captions: every line of the script, a sentence a card
// Her note, 20 Nov 2026: "can we trying moving the text in such a manner so that its easy to read?" So a card holds a
// whole sentence (the longest in two or three parts) and stays up until the next one, at an easier pace (timing.py).
// The card stays put: always at least two lines tall and a set width, so its edges do not jump as sentences change,
// and between joined cards only the words change, fading in over a moment.
let CAP = 1;
export function setCaptionScale(k) { CAP = clamp(k, 1, 2.6); }
// the card, `nl` lines tall: a set width, at the foot of the stage
function cardBox(nl) {
  const px = Math.round(40 * CAP), maxW = CAP > 1 ? 1640 : 1500, w = maxW + 150, h = 44 + nl * px * 1.24;
  return { px, maxW, w, h, x: W / 2 - w / 2, y: H - 30 - h };
}
// the tallest caption card between two film times, at the captions' present scale: the runner keeps its floor above it
export function tallestCard(ctx, t0, t1) {
  const px = Math.round(40 * CAP), maxW = CAP > 1 ? 1640 : 1500;
  let nl = 2;
  for (const [a, b, str] of CAPS) if (b > t0 && a < t1) nl = Math.max(nl, layout(ctx, str, px, maxW).lines.length);
  return cardBox(nl);
}
function cardFace(ctx, B) {
  plane(ctx, rrect(B.x + 8, B.y + 8, B.w, B.h, 16), SKY, { grain: 0 });   // a pale blue print under the card
  shape(ctx, rrect(B.x, B.y, B.w, B.h, 16), { fill: PAPER, line: 3.2, seed: 901, grain: 0, breaks: 0.06, off: [0, 0] });
  star(ctx, B.x + 40, B.y + B.h / 2, 13, { n: 8, inner: 0.42, fill: INK, off: [0, 0] });
  if (GAME && GAME.cue) more(ctx, B.x + B.w - 40, B.y + B.h / 2);
  else star(ctx, B.x + B.w - 40, B.y + B.h / 2, 13, { n: 8, inner: 0.42, fill: INK, off: [0, 0] });
}
// the game waits on the visitor: a Ledger Blue chevron in the card's right corner nudges forward, about once a second
function more(ctx, cx, cy) {
  const k = CAP > 1 ? 1.15 : 1, d = 7 * (0.5 - 0.5 * Math.cos(TAU * 1.1 * GAME.cueT));
  hair(ctx, [[cx - 9 * k + d, cy - 15 * k], [cx + 7 * k + d, cy], [cx - 9 * k + d, cy + 15 * k]], 5.2, BLUE, 1340);
}
function caption(ctx, T) {
  const i = CAPS.findIndex(([a, b]) => T >= a && T < b); if (i < 0) return;
  const [t0, t1, str] = CAPS[i];
  const joinIn = i > 0 && Math.abs(CAPS[i - 1][1] - t0) < 0.05, joinOut = i + 1 < CAPS.length && Math.abs(CAPS[i + 1][0] - t1) < 0.05;
  const a = Math.min(joinIn ? 1 : ss(seg(T, t0, t0 + 0.2)), joinOut ? 1 : 1 - ss(seg(T, t1 - 0.2, t1)));
  const px = Math.round(40 * CAP), maxW = CAP > 1 ? 1640 : 1500, L = layout(ctx, str, px, maxW);
  const nl = Math.max(2, L.lines.length), B = cardBox(nl);
  ctx.save(); ctx.globalAlpha = a;
  cardFace(ctx, B);
  ctx.globalAlpha = a * (joinIn ? ss(seg(T, t0, t0 + 0.18)) : 1);
  drawLayout(ctx, L, W / 2, B.y + 22 + px * 0.95 + (nl - L.lines.length) * px * 1.24 / 2);
  ctx.restore();
}
// a key on the card, drawn as a keycap: white with an ink edge over its Sky Wash depth; returns its width
function keycap(ctx, x, base, px, label) {
  const f = `500 ${Math.round(px * 0.7)}px Plex`, kw = Math.max(measure(ctx, label, f, 2) + px * 1.2, px * 3.4), kh = px * 1.3, ky = base - px * 0.98;
  plane(ctx, rrect(x, ky + 7, kw, kh, 12), SKY, { grain: 0 });
  shape(ctx, rrect(x, ky, kw, kh, 12), { fill: PAPER, line: 2.8, seed: 907, grain: 0, breaks: 0.04, off: [0, 0] });
  text(ctx, label, x + kw / 2, base - px * 0.1, { font: f, fill: INK, align: 'center', track: 2 });
  return kw;
}
// The game's card, in the captions' place: "Press space to play" (her words), with the key drawn as a key, and under
// it how to move on; at the end, to play again. A touch screen has no space bar: "Tap to play".
function promptCard(ctx) {
  const again = GAME.prompt === 'again', B = cardBox(2), px = B.px, k = pop(GAME.promptT, 0, 0.3);
  const f = `600 ${px}px Mulish`, sp = measure(ctx, ' ', f) * 1.4;
  popAt(ctx, k, W / 2, B.y + B.h / 2, () => {
    cardFace(ctx, B);
    const base = again ? B.y + B.h / 2 + px * 0.36 : B.y + B.h / 2 - px * 0.08;
    if (GAME.touch) text(ctx, again ? 'Tap to play again' : 'Tap to play', W / 2, base, { font: f, fill: INK, align: 'center' });
    else {
      const a = 'Press', b = again ? 'to play again' : 'to play', wa = measure(ctx, a, f), wb = measure(ctx, b, f);
      const kw = Math.max(measure(ctx, 'space', `500 ${Math.round(px * 0.7)}px Plex`, 2) + px * 1.2, px * 3.4);
      let x = W / 2 - (wa + sp + kw + sp + wb) / 2;
      text(ctx, a, x, base, { font: f, fill: INK }); x += wa + sp;
      keycap(ctx, x, base, px, 'space'); x += kw + sp;
      text(ctx, b, x, base, { font: f, fill: INK });
    }
    if (!again) text(ctx, GAME.touch ? 'Then tap for each line' : 'Then space or scroll for each line', W / 2, base + px * 1.02,
      { font: `600 ${Math.round(px * 0.66)}px Mulish`, fill: GRAPH, align: 'center' });
  });
}

// ---------------------------------------------------------------- words on the stage
const label = (ctx, str, x, y, o = {}) => text(ctx, str, x, y, { font: `600 ${o.px || 24}px Mulish`, fill: o.fill || INK, align: o.align || 'center' });
const mono = (ctx, str, x, y, o = {}) => text(ctx, str, x, y, { font: `500 ${o.px || 20}px Plex`, fill: o.fill || BLUE, align: o.align || 'center', track: o.track ?? 3 });
const figureText = (ctx, str, x, y, o = {}) => text(ctx, str, x, y, { font: `600 ${o.px || 44}px Spartan`, fill: o.fill || INK,
  plate: o.plate === undefined ? SKY : o.plate, off: [3, 3], align: o.align || 'center' });
function popAt(ctx, k, x, y, f) { if (k <= 0.001) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-x, -y); f(); ctx.restore(); }
// a figure and what it measures
function readout(ctx, T, t0, value, lab, x, y, o = {}) {
  popAt(ctx, pop(T, t0), x, y - 14, () => {
    figureText(ctx, value, x, y, { px: o.px || 42, align: o.align });
    label(ctx, lab, x, y + (o.gap || 36), { px: o.lpx || 22, fill: GRAPH, align: o.align });
  });
}

// ---------------------------------------------------------------- flat screen parts: crisp, no registration offset
const O0 = [0, 0];
function ui(ctx, pts, fill, lw = 2.6, seed = 1, lc = INK) { shape(ctx, pts, { fill, line: lw, lineColor: lc, seed, grain: 0, breaks: 0, wob: 0.08, off: O0 }); }
const flatP = (ctx, pts, fill) => plane(ctx, pts, fill, { grain: 0 });
// a clean patch behind a label: white on the white stage; on a clear one, cut out, so the page shows through
function knock(ctx, pts) {
  if (!CLEAR) return flatP(ctx, pts, PAPER);
  ctx.save(); ctx.globalCompositeOperation = 'destination-out'; flatP(ctx, pts, INK); ctx.restore();
}
const pill = (ctx, x, y, w, h, fill) => { if (w > 0.5) flatP(ctx, rrect(x, y, Math.max(w, h), h, h / 2), fill); };
const dotAt = (ctx, x, y, r, fill) => flatP(ctx, ellipse(x, y, r, r, 18), fill);
const hair = (ctx, pts, w, color = INK, seed = 1, o = {}) => ink(ctx, pts, w, { color, taper: false, wob: 0.06, seed, breaks: 0, ...o });
const bez = (p0, p1, p2, p3, n = 16) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, a = (1 - t) ** 3, b = 3 * t * (1 - t) ** 2, c = 3 * t * t * (1 - t), d = t ** 3;
  o.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]); } return o; };
const closedRect = (x, y, w, h) => [...rect(x, y, w, h), [x, y]];
// a window: a Sky Wash print under it, a body, a title bar with three dots and a mono title, an even ink line
function win(ctx, x, y, w, h, o = {}) {
  const dark = !!o.dark, r = 16, tb = o.tb ?? 50, sd = o.seed || 1600;
  flatP(ctx, rrect(x + 10, y + 10, w, h, r), SKY);
  flatP(ctx, rrect(x, y, w, h, r), dark ? INK : PAPER);
  ctx.save(); path(ctx, rrect(x, y, w, h, r)); ctx.clip(); flatP(ctx, rect(x, y, w, tb), dark ? GRAPH : MARGIN); ctx.restore();
  hair(ctx, [[x, y + tb], [x + w, y + tb]], 2.4, INK, sd + 1);
  ink(ctx, rrect(x, y, w, h, r), 3.2, { closed: true, color: INK, taper: false, wob: 0.08, seed: sd, breaks: 0 });
  [0, 1, 2].forEach(i => ui(ctx, ellipse(x + 30 + i * 26, y + tb / 2, 8, 8, 14), dark ? [PAPER, SKY, BLUE][i] : PAPER, 1.8, sd + 2 + i));
  if (o.title) mono(ctx, o.title, x + w - 26, y + tb / 2 + 7, { px: 17, fill: dark ? PAPER : GRAPH, align: 'right', track: 2 });
}
// a picture in the 64-unit box of the site's area icons, centred at (x, y), s pixels to the unit
function icon(ctx, x, y, s, f, T) { ctx.save(); ctx.translate(x - 32 * s, y - 32 * s); ctx.scale(s, s); f(ctx, T); ctx.restore(); }
const arrowR = (ctx, x0, x1, y, w, seed) => { hair(ctx, [[x0, y], [x1 - 1.5, y]], w, INK, seed); hair(ctx, [[x1 - 3, y - 2.6], [x1, y], [x1 - 3, y + 2.6]], w, INK, seed + 1); };

// The pictures, after the area icons on the Management tab (components/management/visuals.tsx), in the same hand:
// a dark outline, the site's blue and pale fills, grey bars where a screen would have words, one small loop each.
const PIC = {
  // the seven areas
  discovery(ctx) {
    ui(ctx, rrect(5, 8, 54, 16, 8), PAPER, 1.6, 2001);
    hair(ctx, ellipse(13.5, 16, 3.6, 3.6, 16), 1.5, INK, 2002, { closed: true });
    hair(ctx, [[16.2, 18.6], [19, 21.4]], 1.6, INK, 2003);
    pill(ctx, 23, 14.4, 17, 3.4, GRAPH);
    [32, 42.5, 53].forEach((y, i) => {
      if (i === 0) flatP(ctx, rrect(4, y - 5.2, 56, 10.4, 3), SKY);   // the top result, picked
      ui(ctx, rrect(7, y - 3.2, 6.4, 6.4, 1.6), PAPER, 1.1, 2010 + i);
      pill(ctx, 16, y - 3, [24, 19, 22][i], 2.8, i ? GRAPH : BLUE);
      pill(ctx, 16, y + 1.3, [36, 30, 33][i], 2.2, RULE);
    });
  },
  access(ctx, T) {   // three requests; the middle one waits, then is granted, on a loop
    [14, 32, 50].forEach((y, i) => {
      ui(ctx, rrect(5, y - 6, 12, 12, 3), PAPER, 1.4, 2020 + i);
      hair(ctx, [[8, y - 1], [14, y - 1]], 1, GRAPH, 2023 + i);
      pill(ctx, 23, y - 1.4, 13, 2.8, GRAPH);
      const on = i !== 1 || Math.floor(tw(T) * 0.9) % 2 === 1;
      ui(ctx, rrect(41, y - 5.5, 18, 11, 5.5), on ? BLUE : PAPER, 1.2, 2026 + i, on ? BLUE : GRAPH);
      dotAt(ctx, on ? 53.6 : 46.4, y, 2.9, on ? PAPER : GRAPH);
    });
  },
  lineage(ctx, T) {   // tables upstream, a job, the tables it feeds; a record runs downstream
    const U = [bez([17, 14], [26, 14], [24, 32], [32, 32]), [[17, 32], [32, 32]], bez([17, 50], [26, 50], [24, 32], [32, 32])];
    const D = [bez([32, 32], [42, 32], [40, 18], [48, 18]), bez([32, 32], [42, 32], [40, 46], [48, 46])];
    U.forEach((p, i) => hair(ctx, p, 1.4, GRAPH, 2030 + i));
    D.forEach((p, i) => hair(ctx, p, 1.8, BLUE, 2033 + i));
    [14, 32, 50].forEach((y, i) => ui(ctx, rrect(5, y - 6, 12, 12, 3), PAPER, 1.4, 2036 + i));
    dotAt(ctx, 32, 32, 5.4, INK);
    [12, 40].forEach((y, i) => ui(ctx, rrect(48, y, 12, 12, 3), BLUE, 1.2, 2040 + i, BLUE));
    const v = (tw(T) * 0.8) % 1, q = pointAt([...U[0], ...D[1].slice(1)], v);
    if (v > 0.05 && v < 0.9) ui(ctx, ellipse(q.x, q.y, 2.4, 2.4, 12), PAPER, 1.1, 2043, BLUE);
  },
  observability(ctx, T) {   // a pulse against its alert threshold; the spike is flagged
    dashed(ctx, [[6, 14], [58, 14]], 1.1, 2.5, 3.5, 0, GRAPH);
    hair(ctx, [[6, 40], [14, 38], [20, 41], [27, 38], [32, 39], [37, 19], [42, 39], [48, 37], [58, 38]], 1.8, INK, 2050);
    const r = (tw(T) * 0.9) % 1;
    hair(ctx, ellipse(37, 18, 6 + 8 * r, 6 + 8 * r, 20), 1.4 * (1 - r) + 0.2, BLUE, 2051, { closed: true });
    dotAt(ctx, 37, 18, 6.5, SKY); dotAt(ctx, 37, 18, 3.2, BLUE);
    pill(ctx, 6, 53, 52, 2.4, RULE);
  },
  maturity(ctx, T) {   // the clean-data standard's five levels, lit one after another
    const lit = Math.min(5, Math.floor(tw(T) * 1.6) % 7);
    for (let i = 0; i < 5; i++) { const h = 10 + i * 9.5; ui(ctx, rect(5 + i * 11, 55 - h, 9, h), i < lit ? BLUE : SKY, 1.2, 2060 + i); }
    hair(ctx, [[3, 55.6], [61, 55.6]], 1.6, INK, 2066);
  },
  instrumentation(ctx, T) {   // a click, and the events it sends
    const r = (tw(T) * 1.1) % 1;
    hair(ctx, ellipse(22, 18, 3 + 12 * r, 3 + 12 * r, 20), 1.4 * (1 - r) + 0.2, BLUE, 2070, { closed: true });
    ui(ctx, [[22, 18], [22, 46], [29, 39], [34, 51], [39, 49], [34, 37], [44, 37]], BLUE, 1.5, 2071);
    hair(ctx, [[12, 12], [17, 17]], 1.5, INK, 2072); hair(ctx, [[22, 6], [22, 12]], 1.5, INK, 2073); hair(ctx, [[6, 22], [12, 22]], 1.5, INK, 2074);
    [[47, 0], [53, 1]].forEach(([x, j]) => { const h = 9 + 9 * ((Math.sin(tw(T) * 3 + j * 2) + 1) / 2); ui(ctx, rect(x, 54 - h, 4.4, h), SKY, 1, 2075 + j); });
    hair(ctx, [[45, 54.6], [59, 54.6]], 1.4, INK, 2077);
  },
  pipeline(ctx, T) {   // stages joined into one pipeline; a record runs through it
    ui(ctx, rrect(4, 23, 16, 18, 3), PAPER, 1.6, 2080);
    arrowR(ctx, 20.5, 26, 32, 1.5, 2081);
    ui(ctx, rrect(27, 25, 14, 14, 3), SKY, 1.4, 2083, BLUE);
    flatP(ctx, [[34, 28.4], [35.2, 30.8], [37.6, 32], [35.2, 33.2], [34, 35.6], [32.8, 33.2], [30.4, 32], [32.8, 30.8]], BLUE);
    arrowR(ctx, 41.5, 47, 32, 1.5, 2084);
    ui(ctx, rrect(48, 24, 14, 16, 3), BLUE, 1.2, 2086, BLUE);
    const v = (tw(T) * 0.6) % 1;
    dotAt(ctx, lerp(8, 56, v), 32, 2.1, v > 0.72 ? PAPER : BLUE);
  },
  // the platform's other parts
  lake(ctx) {   // the data lake: a database
    const cx = 32, top = 15, rx = 22, ry = 7, h = 34;
    ui(ctx, [[cx + rx, top], ...ellipse(cx, top + h, rx, ry, 24, 0, Math.PI), [cx - rx, top]], PAPER, 1.6, 2090);
    [11.5, 23].forEach((d, i) => hair(ctx, ellipse(cx, top + d, rx, ry, 24, 0, Math.PI), 1.3, INK, 2091 + i));
    ui(ctx, ellipse(cx, top, rx, ry, 28), BLUE, 1.6, 2093);
    [0, 1, 2].forEach(i => dotAt(ctx, cx + 12, top + 9 + i * 11.5, 1.6, BLUE));
  },
  agent(ctx, T) {   // the AI agent: a question and its answer
    ui(ctx, rrect(24, 5, 34, 14, 7), SKY, 1.3, 2100);
    pill(ctx, 30, 10.6, 20, 2.8, BLUE);
    ui(ctx, rrect(5, 24, 50, 33, 9), PAPER, 1.6, 2101);
    sparkle(ctx, 15, 34, 6.5 + Math.sin(tw(T) * 4) * 0.6, { fill: BLUE });
    pill(ctx, 25, 30, 22, 3, GRAPH); pill(ctx, 25, 37, 16, 2.6, RULE); pill(ctx, 25, 44, 20, 2.6, RULE);
  },
  // the people who use it, each by their work
  analysts(ctx) {   // dashboards
    [16, 30, 22, 40].forEach((h, i) => ui(ctx, rect(10 + i * 12, 54 - h, 8, h), i === 3 ? BLUE : SKY, 1.2, 2110 + i));
    hair(ctx, [[5, 54.6], [59, 54.6]], 1.7, INK, 2115);
  },
  scientists(ctx) {   // a model fitted to the data
    hair(ctx, [[8, 7], [8, 56], [59, 56]], 1.6, INK, 2120);
    [[13, 49], [17, 45], [21, 47], [24, 40], [28, 42], [31, 35], [35, 37], [38, 29], [42, 31], [45, 24], [49, 26], [53, 17]].forEach(([x, y]) => dotAt(ctx, x, y, 1.9, GRAPH));
    hair(ctx, spline([[11, 51], [30, 38], [55, 15]], false, 10), 1.8, BLUE, 2121);
  },
  ml(ctx) {   // a small neural network
    const L = [[[12, 20], [12, 44]], [[32, 12], [32, 32], [32, 52]], [[52, 22], [52, 42]]];
    for (let a = 0; a < 2; a++) for (const p of L[a]) for (const q of L[a + 1]) hair(ctx, [p, q], 1, GRAPH, 2130);
    L.forEach((layer, a) => layer.forEach(([x, y], j) => ui(ctx, ellipse(x, y, 5, 5, 16), [PAPER, SKY, BLUE][a], 1.4, 2131 + a * 3 + j)));
  },
  pms(ctx) {   // a funnel
    ui(ctx, [[6, 10], [58, 10], [50, 24], [14, 24]], SKY, 1.5, 2140);
    ui(ctx, [[15, 29], [49, 29], [43, 41], [21, 41]], SKY, 1.5, 2141);
    ui(ctx, [[22, 46], [42, 46], [37, 57], [27, 57]], BLUE, 1.5, 2142);
  },
  // what she brings next
  systems(ctx) {   // a system, layer on layer
    const L = (y, fill, seed) => ui(ctx, [[8, y + 10], [32, y], [56, y + 10], [32, y + 20]], fill, 1.6, seed);
    L(36, PAPER, 2150); L(24, SKY, 2151); L(12, BLUE, 2152);
  },
  framing(ctx, T) {   // a viewfinder closing on the point that matters
    const a = 18 + 6 * ((Math.sin(tw(T) * 2.4) + 1) / 2);
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy], i) => hair(ctx, [[32 + sx * a, 32 + sy * (a - 8)], [32 + sx * a, 32 + sy * a], [32 + sx * (a - 8), 32 + sy * a]], 2, INK, 2160 + i));
    dotAt(ctx, 32, 32, 9, SKY); dotAt(ctx, 32, 32, 4.2, BLUE);
  },
  growth(ctx, T) {   // a sprout that keeps growing
    const g = 0.92 + 0.08 * Math.sin(tw(T) * 2);
    hair(ctx, [[12, 57], [52, 57]], 1.6, INK, 2170);
    hair(ctx, [[32, 57], [32, 57 - 35 * g]], 2, INK, 2171);
    ui(ctx, xform(spline([[0, 0], [-8, -7], [-17, -3], [-9, 4]], true, 6), 32, 44, 0, g), SKY, 1.4, 2172);
    ui(ctx, xform(spline([[0, 0], [8, -7], [17, -3], [9, 4]], true, 6), 32, 34, 0, g), SKY, 1.4, 2173);
    dotAt(ctx, 32, 57 - 37 * g, 4.2, BLUE);
  },
};

// ---------------------------------------------------------------- the stage: white, a Sky Wash blueprint grid, an ink floor line
const FLOOR = 790;
function stage(ctx, o = {}) {
  if (SET) return;
  if (!CLEAR) {
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
    const step = 96, ox = (((o.gx || 0) % step) + step) % step;
    ctx.save(); ctx.strokeStyle = SKY; ctx.lineWidth = 1.2; ctx.beginPath();
    for (let x = ox; x <= W; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    for (let y = 22; y <= H; y += step) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke(); ctx.restore();
  }
  if (o.floor !== false) ink(ctx, [[-10, FLOOR], [W + 10, FLOOR]], 3.2, { color: INK, seed: 11, breaks: 0.12, taper: false, wob: 0.1 });
}
// a theatre spotlight on white: a pale blue beam from the flies, its edges drawn like drafting lines, onto a pool
function spot(ctx, x, w, k = 1, o = {}) {
  if (k <= 0.001 || SET) return;
  const top = o.top ?? -30, fy = o.y ?? FLOOR, rt = o.rt ?? 70, x0 = o.from ?? x;
  ctx.save(); ctx.globalAlpha *= clamp(k);
  plane(ctx, [[x0 - rt, top], [x0 + rt, top], ...ellipse(x, fy, w, w * 0.15, 30, 0, Math.PI)], FAR, { grain: 0 });
  ctx.save();   // o.skip: boxes [x, y, w, h] the edges stop short of, so a name under a beam is never crossed out
  if (o.skip && o.skip.length) { ctx.beginPath(); ctx.rect(-50, -50, W + 100, H + 100); o.skip.forEach(([sx, sy, sw, sh]) => ctx.rect(sx, sy, sw, sh)); ctx.clip('evenodd'); }
  dashed(ctx, [[x0 - rt, top], [x - w, fy]], 1.6, 10, 12, 0, BLUE);
  dashed(ctx, [[x0 + rt, top], [x + w, fy]], 1.6, 10, 12, 0, BLUE);
  ctx.restore();
  plane(ctx, ellipse(x, fy, w, w * 0.15, 40), SKY, { grain: 0 });
  ctx.restore();
}
// fine drafting lines that draw themselves, one after another
function drafting(ctx, T, t0, strokes, o = {}) {
  const gap = o.gap ?? 0.09, d = o.d ?? 0.5;
  strokes.forEach((p, i) => {
    const u = eo(seg(T, t0 + i * gap, t0 + i * gap + d));
    if (u > 0) ink(ctx, p, o.w ?? 2, { color: o.color || BLUE, upto: u, taper: false, wob: 0.12, seed: (o.seed || 400) + i, breaks: 0.03 });
  });
}
// the whip-pan's motion streaks; u 0..1 across the move
function streaks(ctx, u, seed) {
  const a = Math.sin(Math.PI * clamp(u));
  if (a <= 0.01) return;
  for (let i = 0; i < 24; i++) {
    const y = 40 + hash(seed, i) * (H - 80), x = hash(seed, i + 50) * W, l = 260 + hash(seed, i + 99) * 760;
    ink(ctx, [[x - l / 2, y], [x + l / 2, y]], 2 + hash(seed, i + 7) * 5, { color: i % 3 ? SKY : BLUE, alpha: a, taper: true, wob: 0, seed: seed + i });
  }
}

// ---------------------------------------------------------------- her
// still body; arms, hands, eyes and mouth move. The mouth moves while a caption is up: the words are hers.
// A fuller build and shoulder-length hair since her note on 20 Nov 2026: "can you make the persona a little chubbier
// with shoulder length hair?" (pose.full in engine/chars.js; her designers keep their own figures). Since 24 Nov 2026
// everyone is drawn in the chibi look (LOOKS[3] in engine/chars.js) and her hair is a bob cut at the jaw: "chibi but
// with shorter hair please".
// her shoulders and arms at rest come from the look's rig (engine/chars.js), so a rounder look's shorter arms reach right
const SH = { get q() { return rig().sh.q; }, get front() { return rig().sh.front; } };
const REST = { get q() { return rig().rest.q; }, get front() { return rig().rest.front; } };
const talking = T => CAPS.some(([a, b]) => T >= a + 0.1 && T < b - 0.15);
function kanchi(ctx, T, p) {
  if (HIDE_HER || SET) return;
  const s = p.s ?? 1, d = p.dir ?? 1, f = Math.floor(T * 12 + 1e-6);
  const blink = !FROZEN && (tw(T) % 4.1) > 3.96 ? 1 : 0;
  const talk = !FROZEN && p.talk !== false && talking(T) && hash(Math.floor(f / 2), 7) > 0.45;
  plane(ctx, ellipse(p.x + 6 * d * s, (p.y ?? FLOOR) + 2, 92 * s, 11 * s, 30), BLUE, { grain: 0 });
  drawOwner(ctx, { view: 'q', y: FLOOR, blink, shadow: false, full: true, ...p, face: p.face || (talk ? 'talk' : 'smile') }, T);
}
// two-bone reach: arm angles that put her wrist at screen (X, Y)
function ik(p, which, X, Y, up = false) {
  const s = p.s ?? 1, d = p.dir ?? 1, sh = SH[p.view || 'q'][which], { ua, fa } = rig();
  const lx = (X - p.x) / (s * d), ly = (Y - (p.y ?? FLOOR)) / s;
  let dx = lx - sh[0], dy = ly - sh[1];
  // a rounder look's shorter arms: a hand raised high on the outside goes up and out, clear of the bigger head
  const lift = rig().lift;
  if (cute() && dy < 0 && Math.sign(dx || 1) === (which === 'F' ? 1 : -1) && Math.atan2(-dy, Math.abs(dx)) > lift) {
    const r = Math.hypot(dx, dy); dx = Math.sign(dx || 1) * r * Math.cos(lift); dy = -r * Math.sin(lift);
  }
  const D = clamp(Math.hypot(dx, dy), 9, ua + fa - 0.5);
  const base = Math.atan2(dy, dx), ang = Math.acos(clamp((ua * ua + D * D - fa * fa) / (2 * ua * D), -1, 1));
  const a1 = base + (up ? -ang : ang), ex = sh[0] + Math.cos(a1) * ua, ey = sh[1] + Math.sin(a1) * ua;
  // the forearm aims at the (possibly moved) target, so the hand lands where the clamp put it
  return { a1, a2: Math.atan2(sh[1] + dy - ey, sh[0] + dx - ex) };
}
// where her wrist (plus `reach` along the forearm) is on screen, for the arm angles ik() builds
function wrist(p, which, reach = 0) {
  const s = p.s ?? 1, d = p.dir ?? 1, sh = SH[p.view || 'q'][which], a = which === 'F' ? p.armF : p.armB, { ua, fa } = rig();
  const lx = sh[0] + Math.cos(a.a1) * ua + Math.cos(a.a2) * (fa + reach), ly = sh[1] + Math.sin(a.a1) * ua + Math.sin(a.a2) * (fa + reach);
  return [p.x + lx * s * d, (p.y ?? FLOOR) + ly * s];
}
// her three designers (the Management tab: "As a manager, I led three designers"): generic figures, no likeness
// and no names, each in their own hair and clothes from the nine colours; they share her skin tone, the one extra colour
const TEAM = [{ hair: 'crop', top: BLUE, fold: SKY, trousers: INK, ph: 0.3 }, { hair: 'bun', top: SKY, fold: BLUE, trousers: GRAPH, ph: 1.7 },
  { hair: 'curls', top: PAPER, fold: RULE, trousers: BLUE, ph: 2.9 }];
function designer(ctx, T, i, p) {
  const d = TEAM[i], s = p.s ?? 0.6, keep = { ...PAL };
  plane(ctx, ellipse(p.x + 4 * s, (p.y ?? FLOOR) + 2, 88 * s, 11 * s, 30), BLUE, { grain: 0 });
  Object.assign(PAL, { top: d.top, topD: d.top, fold: d.fold, trousers: d.trousers, hair: INK, band: INK });
  const blink = !FROZEN && ((tw(T) + d.ph) % 3.7) > 3.56 ? 1 : 0;
  try { drawOwner(ctx, { view: 'front', y: FLOOR, shadow: false, neck: 'crew', hairStyle: d.hair, blink, face: 'smile', ...p, s }, T); }
  finally { Object.assign(PAL, keep); }
}
// arm keyframes [[time, {a1, a2}], ...], held on twos and eased between keys
function keys(T, K) {
  const t = tw(T);
  if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const u = eio(seg(t, K[i - 1][0], K[i][0])), a = K[i - 1][1], b = K[i][1]; return { a1: lerp(a.a1, b.a1, u), a2: lerp(a.a2, b.a2, u) }; }
  return K[K.length - 1][1];
}

// ================================================================ scenes. Each draws at absolute time T.

// 1. Who I am: she stands in the left third, turns to us and waves on "Hi"; on the right a blueprint of a data
// platform drafts itself and inks in as she says what she builds (events, pipelines, the lake, the catalog, the agent),
// and on "Intuit's" its title lands above it, as on a drawing's title block: Intuit's data platform. Her note, 20 Nov
// 2026: "remove kanchi bhawalkar from the first slide, instead start with, hi i am kanchi, and then call out intuit on
// the first screen along with data platform" 
const S1X = 470, FY = 512;
const FLOW = [['EVENTS', 960, 'instrumentation'], ['PIPELINES', 1165, 'pipeline'], ['DATA LAKE', 1370, 'lake'], ['CATALOG', 1575, 'discovery'], ['AI AGENT', 1780, 'agent']];
function s1(ctx, T) {
  stage(ctx);
  const t0 = st(0), tn = C('s1.intuit'), tt = C('s1.hi'), tk = C('s1.kanchi'), tb = C('s1.builds');
  // construction lines first: the centre line, a station for each part, the parts' outlines
  const cons = [[[880, FY], [1860, FY]], ...FLOW.map(([, x]) => [[x, FY - 92], [x, FY + 92]]), ...FLOW.map(([, x]) => closedRect(x - 66, FY - 66, 132, 132))];
  drafting(ctx, T, tb - 0.95, cons, { gap: 0.05, d: 0.4, w: 1.6, seed: 300 });
  // data runs along the flow once the parts are in
  const kf = ss(seg(T, tb + 0.6, tb + 0.9));
  if (kf > 0) {
    ctx.save(); ctx.globalAlpha *= kf;
    hair(ctx, [[960, FY], [1780, FY]], 14, SKY, 310);
    dashed(ctx, [[960, FY], [1780, FY]], 6, 10, 14, -tw(T) * 150, BLUE);
    for (let i = 0; i < FLOW.length - 1; i++) { const ax = (FLOW[i][1] + FLOW[i + 1][1]) / 2 + 6; flatP(ctx, [[ax - 9, FY - 13], [ax + 9, FY], [ax - 9, FY + 13]], BLUE); }
    ctx.restore();
  }
  FLOW.forEach(([lab, x, pic], i) => {
    const k = pop(T, tb - 0.25 + i * 0.2, 0.26);
    popAt(ctx, k, x, FY, () => { ui(ctx, rrect(x - 66, FY - 66, 132, 132, 22), PAPER, 3, 320 + i); icon(ctx, x, FY, 1.6, PIC[pic], T); });
    popAt(ctx, k, x, FY + 98, () => mono(ctx, lab, x, FY + 106, { px: 18, track: 2 }));
  });
  // the drawing's title, as on a title block: whose platform it is
  popAt(ctx, pop(T, tn, 0.3), 1370, 236, () => text(ctx, "Intuit's data platform", 1370, 258, { font: '600 64px Spartan', fill: INK, plate: SKY, off: [4, 4], align: 'center' }));
  const ur = eo(seg(T, tn + 0.15, tn + 0.6));
  if (ur > 0) { hair(ctx, [[1010, 298], [lerp(1010, 1730, ur), 298]], 2, BLUE, 333); hair(ctx, [[1010, 288], [1010, 308]], 2, BLUE, 334); if (ur >= 1) hair(ctx, [[1730, 288], [1730, 308]], 2, BLUE, 335); }
  spot(ctx, S1X, 230, ss(seg(T, t0 + 0.2, t0 + 0.35)));
  const P = T >= tt ? { x: S1X, view: 'front' } : { x: S1X };
  if (T >= tt) {   // a wave on "Hi", a hand to the platform on "builds", then to its title on "Intuit's"
    const wave = ik(P, 'F', S1X + 150, 290), toName = ik(P, 'F', 640, 440), toPlatform = ik(P, 'F', 660, 520);
    P.armF = keys(T, [[tt, REST.front.F], [tt + 0.2, wave], [tk + 0.9, wave], [tk + 1.2, REST.front.F], [tb - 0.25, REST.front.F], [tb + 0.05, toPlatform],
      [tb + 1.1, toPlatform], [tb + 1.4, REST.front.F], [tn - 0.25, REST.front.F], [tn + 0.05, toName]]);
    const wk = ss(seg(T, tt + 0.1, tt + 0.3)) * (1 - ss(seg(T, tk + 0.6, tk + 0.9)));
    if (wk > 0) P.armF = { a1: P.armF.a1, a2: P.armF.a2 + Math.sin(tw(T) * 14) * 0.32 * wk };
    P.handF = 'open';
  }
  kanchi(ctx, T, P);
}

// 2. The platform: a knot of cables between four kinds of user and the platform, a database, snaps taut in a
// whip-pan; find, access and explore light up on it; a split-flap board shows how long that took
const CORE2 = [960, 462];
const ROLES = [['Analysts', 330, 290, 's2.analysts', 'analysts'], ['Data scientists', 1590, 290, 's2.scientists', 'scientists'],
  ['ML engineers', 330, 650, 's2.engineers', 'ml'], ['Product managers', 1590, 650, 's2.platform', 'pms']];
const VERBS = [['FIND', 's2.find', 'find'], ['ACCESS', 's2.access', 'key'], ['EXPLORE', 's2.explore', 'chart']];
// a cable from P to Q. amp 1: tangled into the knot; 0: taut. vib: the harp string's swing
function cable(P, Q, amp, ph, seed, vib) {
  const dx = Q[0] - P[0], dy = Q[1] - P[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux, out = [];
  const f = 2.5 + hash(seed, 1) * 2.5, a1 = 60 + hash(seed, 2) * 60, a2 = 50 + hash(seed, 3) * 50;
  for (let i = 0; i <= 140; i++) {
    const t = i / 140, env = Math.pow(Math.sin(Math.PI * t), 0.7) * (0.25 + 0.75 * t), w = TAU * (f * t + ph);
    const n = amp * env * a1 * Math.sin(w) + vib * Math.sin(Math.PI * t), s = amp * env * a2 * Math.cos(w);
    out.push([P[0] + dx * t + nx * n + ux * s, P[1] + dy * t + ny * n + uy * s]);
  }
  return out;
}
// the platform drawn as a database: three disks, a blue lid, status lights that blink as data moves
function database(ctx, cx, cy, T, busy) {
  const rx = 118, ry = 30, top = cy - 88, h = 170, f = Math.floor(T * 12 + 1e-6);
  shape(ctx, [[cx + rx, top], ...ellipse(cx, top + h, rx, ry, 40, 0, Math.PI), [cx - rx, top]], { fill: PAPER, line: 3.4, seed: 600, grain: 0, off: O0 });
  [57, 114].forEach((d, i) => ink(ctx, ellipse(cx, top + d, rx, ry, 40, 0, Math.PI), 3, { color: INK, taper: false, seed: 601 + i, wob: 0.1 }));
  [0, 1, 2].forEach(sg => { const y = top + 28 + sg * 57 + 24;
    for (let j = 0; j < 3; j++) dotAt(ctx, cx + 50 + j * 18, y, 5.5, busy && hash(f >> 1, sg * 3 + j) > 0.5 ? BLUE : SKY);
    pill(ctx, cx - 92, y - 4, 70, 8, RULE); });
  shape(ctx, ellipse(cx, top, rx, ry, 48), { fill: BLUE, line: 3.4, seed: 603, grain: 0.15, off: O0 });
}
function glyph(ctx, kind, x, y) {
  if (kind === 'find') { hair(ctx, ellipse(x - 3, y - 3, 8, 8, 18), 2.6, INK, 670, { closed: true }); hair(ctx, [[x + 3, y + 3], [x + 10, y + 10]], 3, INK, 671); }
  else if (kind === 'key') { hair(ctx, ellipse(x - 6, y, 7, 7, 18), 2.6, INK, 672, { closed: true }); hair(ctx, [[x + 1, y], [x + 13, y], [x + 13, y + 6]], 2.6, INK, 673); hair(ctx, [[x + 8, y], [x + 8, y + 5]], 2.6, INK, 674); }
  else { [[-11, 8], [-3, 14], [5, 20]].forEach(([dx, h]) => flatP(ctx, rect(x + dx, y + 10 - h, 6, h), BLUE)); hair(ctx, [[x - 14, y + 10.5], [x + 14, y + 10.5]], 2, INK, 675); }
}
// the split-flap board: blank, then 45 DAYS, then a blur of letters down to SECONDS
const FLAP = { x: 960, y: 58, n: 7, w: 62, h: 88, gap: 10 };
function tile(ctx, x, y, w, h, from, to, u) {
  shape(ctx, rrect(x, y, w, h, 8), { fill: INK, line: 2.6, seed: 650, grain: 0.08, off: O0 });
  const glyphCh = (ch, upper) => { ctx.save(); ctx.beginPath(); ctx.rect(x, upper ? y : y + h / 2, w, h / 2); ctx.clip();
    text(ctx, ch, x + w / 2, y + h * 0.75, { font: `600 ${Math.round(h * 0.66)}px Spartan`, fill: PAPER, align: 'center' }); ctx.restore(); };
  if (u <= 0 || u >= 1) { const ch = u >= 1 ? to : from; glyphCh(ch, true); glyphCh(ch, false); }
  else {
    glyphCh(to, true); glyphCh(from, false);
    const upper = u < 0.5, k = upper ? 1 - u * 2 : (u - 0.5) * 2;
    ctx.save(); ctx.translate(0, y + h / 2); ctx.scale(1, Math.max(0.02, k)); ctx.translate(0, -(y + h / 2));
    ctx.save(); ctx.beginPath(); ctx.rect(x, upper ? y : y + h / 2, w, h / 2); ctx.clip();
    shape(ctx, rrect(x, y, w, h, 8), { fill: INK, line: 0, seed: 651, grain: 0, off: O0 }); ctx.restore();
    glyphCh(upper ? from : to, upper);
    ctx.restore();
  }
  ink(ctx, [[x + 2, y + h / 2], [x + w - 2, y + h / 2]], 2.4, { color: GRAPH, taper: false, wob: 0, seed: 652 });
}
function flapBoard(ctx, T) {
  const td = C('s2.days'), ts = C('s2.seconds'), k = pop(T, C('s2.joined') - 0.1); if (k <= 0) return;
  const bw = FLAP.n * (FLAP.w + FLAP.gap) - FLAP.gap, x0 = FLAP.x - bw / 2;
  popAt(ctx, k, FLAP.x, FLAP.y + FLAP.h / 2, () => {
    shape(ctx, rrect(x0 - 20, FLAP.y - 14, bw + 40, FLAP.h + 28, 14), { fill: BLUE, line: 3.4, seed: 640, grain: 0.2 });
    const A = '       ', B = '45 DAYS', Z = 'SECONDS', L = 'ABCDEFGHIKLMNOPRSTUVWY0123456789';
    for (let i = 0; i < FLAP.n; i++) {
      const x = x0 + i * (FLAP.w + FLAP.gap), t1 = td + i * 0.04, t2 = ts - 0.32 + i * 0.03, t3 = ts + i * 0.03;
      if (T < t1) tile(ctx, x, FLAP.y, FLAP.w, FLAP.h, A[i], A[i], 0);
      else if (T < t1 + 0.14) tile(ctx, x, FLAP.y, FLAP.w, FLAP.h, A[i], B[i], seg(T, t1, t1 + 0.14));
      else if (T < t2) tile(ctx, x, FLAP.y, FLAP.w, FLAP.h, B[i], B[i], 0);
      else if (T < t3) { const r = L[Math.floor(hash(Math.floor(T * 24), i) * L.length)]; tile(ctx, x, FLAP.y, FLAP.w, FLAP.h, r, r, 0); }
      else tile(ctx, x, FLAP.y, FLAP.w, FLAP.h, Z[i], Z[i], 0);
    }
  });
  if (T < ts - 0.32) popAt(ctx, k, x0 - 70, FLAP.y + 56, () => mono(ctx, '2021', x0 - 70, FLAP.y + 56, { px: 26, fill: INK }));
}
function s2(ctx, T) {
  const tsn = C('s2.snap'), u = seg(T, tsn, tsn + 0.32), dx = T >= tsn ? 320 * (1 - eo(u)) : 0;
  stage(ctx, { floor: false, gx: dx });
  ctx.save(); ctx.translate(dx, 0);
  const taut = T >= tsn, tau = T - tsn, vib = taut ? 38 * Math.exp(-5 * tau) * Math.sin(TAU * 6 * tau) : 0, ph = tw(T) * 0.1;
  ROLES.forEach(([, x, y], i) => {
    for (let j = 0; j < 2; j++) {
      const seed = 610 + i * 2 + j, pts = cable([x, y], CORE2, taut ? 0 : 1, (j ? -ph : ph) + hash(seed, 4), seed, vib * (j ? -0.6 : 1));
      ink(ctx, pts, taut ? 3.6 : 2.8, { color: taut ? BLUE : GRAPH, taper: false, wob: 0.1, seed });
    }
  });
  // once taut, data glides along each cable into the platform
  if (T >= tsn + 0.2) ROLES.forEach(([, x, y], i) => { for (let m = 0; m < 3; m++) { const v = ((tw(T) - tsn) * 0.9 + m / 3 + i * 0.13) % 1;
    ui(ctx, ellipse(lerp(x, CORE2[0], v), lerp(y, CORE2[1], v), 8, 8, 14), PAPER, 2.6, 630 + m, BLUE); } });
  database(ctx, CORE2[0], CORE2[1], T, T >= C('s2.find'));
  mono(ctx, 'THE DATA PLATFORM', CORE2[0], CORE2[1] + 168, {});
  // what people come to it for
  VERBS.forEach(([lab, cue, g], i) => {
    const x = 800 + i * 160, y = 722, k = pop(T, C(cue));
    popAt(ctx, k, x, y, () => { ui(ctx, rrect(x - 74, y - 26, 148, 52, 26), PAPER, 2.6, 660 + i); glyph(ctx, g, x - 46, y); mono(ctx, lab, x - 24, y + 7, { px: 15, track: 1.5, align: 'left' }); });
  });
  ROLES.forEach(([l, x, y, cue, pic], i) => {
    const k = pop(T, C(cue));
    popAt(ctx, k, x, y, () => { flatP(ctx, rrect(x - 96, y - 62, 208, 140, 18), SKY); ui(ctx, rrect(x - 104, y - 70, 208, 140, 18), PAPER, 3.2, 620 + i * 3); icon(ctx, x, y, 1.75, PIC[pic], T); });
    popAt(ctx, k, x, y + 100, () => label(ctx, l, x, y + 110, { px: 26 }));
  });
  ctx.restore();
  flapBoard(ctx, T);
  if (T >= tsn && T < tsn + 0.32) streaks(ctx, u, 640);
}

// 3. How I got here: she types Java between two braces, the back-end engineer; the braces unfold like two
// theatre flats on a phone on a plinth, and she comes up through a trap beside it. Her HCI is an app she taps (her pick
// of four ideas for the scroll story, 1 Dec 2026: "can we do something else for HCI? ideate first", then "Build idea 1";
// the film took it the same day, "Yes, update it"): the four lines she typed fly into the phone and become its title,
// its search field and two cards; its button pops in, she taps it, and it answers with a tick. The person drawn in
// lines that it replaces (wireframe, below) stays in the runner.
const JAVA = [['Connection', ' db = pool.get();'], ['Row', ' row = db.query(sql);'], ['', 'cache.put(row.id(), row);'], ['return', ' row;']];
const BR = [470, 1450];
function brace(ctx, ch, x, y, px, fill) { text(ctx, ch, x, y, { font: `500 ${px}px Plex`, fill, align: 'center' }); }
function wireframe(ctx, T, t0, x) {   // a person in drafting lines: the human side of computing
  const u = seg(T, t0, t0 + 0.7); if (u <= 0) return;
  const parts = [ellipse(x, 350, 52, 62, 40), [[x, 288], [x, 412]],
    spline([[x - 30, 420], [x - 112, 456], [x - 132, 560], [x - 112, FLOOR]], false, 8),
    spline([[x + 30, 420], [x + 112, 456], [x + 132, 560], [x + 112, FLOOR]], false, 8),
    ...[470, 540, 610, 680, 750].map(y => ellipse(x, y, lerp(116, 124, (y - 470) / 280), 14, 30, 0, Math.PI)),
    ellipse(x, 350, 52, 14, 30, 0, Math.PI), ellipse(x, 320, 44, 11, 30, 0, Math.PI), ellipse(x, 384, 42, 10, 30, 0, Math.PI)];
  parts.forEach((p, i) => ink(ctx, p, 2.6, { color: BLUE, upto: eo(seg(u, i * 0.05, i * 0.05 + 0.45)), taper: false, wob: 0.1, seed: 520 + i }));
}
// a theatre flat hinged at hx, swung open by u (0 shut .. 1 open); side: which way it reaches from the hinge
function flat(ctx, hx, side, u, ch) {
  const a = u * 1.25, w = 300 * Math.cos(a), sk = 70 * Math.sin(a), top = lerp(230, 110, u), bot = lerp(716, FLOOR, u), xe = hx + side * w;
  shape(ctx, [[hx, top], [xe, top + sk], [xe, bot - sk * 0.4], [hx, bot]], { fill: FAR, line: 3.6, seed: 540 + side, grain: 0.05 });
  ctx.save(); ctx.translate(hx + side * w / 2, lerp(620, 600, u)); ctx.scale(Math.max(0.05, Math.cos(a)), lerp(1, 1.1, u));
  brace(ctx, ch, 0, 0, 460, BLUE); ctx.restore();
}
// The app her Java becomes. o.ph: the phone {x, y, w, h}; o.code: where the typed lines start, [x, y, line height];
// o.label: where the HCI label sits; o.lines === false leaves out the lines in flight, for hciLines to draw over her
// (the film, where she stands close). th: "HCI", when she taps; tu: "and", when the braces open.
// The scroll story drew it too until 4 Dec 2026, when she wrote: "I also want different visual for developer and
// masters in hci, and they need to be different sections on the same panel and not one transforming to another."
// Its level is two sections of its own since then (story.js, level 2), and this app is the film's alone.
const CODE_F = '500 34px Plex';
const hciTap = ph => [ph.x + ph.w - 64, ph.y + ph.h - 56];   // where she taps its button
function hciApp(ctx, T, th, tu, o) {
  if (T < tu) return;
  const { x, y, w, h } = o.ph, u = eo(seg(T, tu + 0.1, tu + 0.45));
  if (u > 0) {
    ctx.save(); ctx.globalAlpha *= u;
    flatP(ctx, rrect(x + 10, y + 10, w, h, 36), SKY);
    ui(ctx, rrect(x, y, w, h, 36), PAPER, 3.2, 7001);
    pill(ctx, x + w / 2 - 34, y + 16, 68, 10, INK);   // the notch
    ctx.restore();
  }
  // what each line becomes: the title, the search field, two cards
  hciTo(o.ph).forEach(([tx, ty, tW, tH], i) => {
    const land = ss(seg(hciFly(T, tu, i), 0.55, 1));
    if (land > 0) { ctx.save(); ctx.globalAlpha *= land; hciPart(ctx, i, tx, ty, tW, tH); ctx.restore(); }
  });
  if (o.lines !== false) hciLines(ctx, T, tu, o);
  // the button: it gives under her finger, and its label gives way to a tick
  const b = [x + 22, y + h - 84, w - 44, 56], press = T > th + 0.2 && T < th + 0.34 ? 3 : 0, done = seg(T, th + 0.3, th + 0.62);
  popAt(ctx, pop(T, th - 0.3), b[0] + b[2] / 2, b[1] + b[3] / 2, () => {
    const bx = b[0] + b[2] / 2, by = b[1] + b[3] / 2 + press;
    ui(ctx, rrect(b[0], b[1] + press, b[2], b[3], 28), BLUE, 2.6, 7010);
    if (done < 0.4) { ctx.save(); ctx.globalAlpha *= 1 - done / 0.4; pill(ctx, bx - 52, by - 5, 104, 10, PAPER); ctx.restore(); }
    if (done > 0.25) ink(ctx, [[bx - 15, by + 1], [bx - 4, by + 11], [bx + 17, by - 11]], 4.4, { color: PAPER, upto: eo(seg(done, 0.25, 1)), taper: false, seed: 7013 });
  });
  // a ring answers her finger, spreading and gone
  const r = seg(T, th + 0.22, th + 0.8), [px, py] = hciTap(o.ph);
  if (r > 0 && r < 1) {
    ctx.save(); ctx.globalAlpha *= 1 - ss(r);
    ink(ctx, ellipse(px, py, 16 + 54 * eo(r), 16 + 54 * eo(r), 30), 3.4, { closed: true, color: BLUE, taper: false, seed: 7011 });
    ink(ctx, ellipse(px, py, 10 + 30 * eo(r), 10 + 30 * eo(r), 30), 2.4, { closed: true, color: BLUE, taper: false, seed: 7012 });
    ctx.restore();
  }
  const [lx, ly] = o.label;
  popAt(ctx, pop(T, th + 0.25), lx, ly, () => mono(ctx, 'HCI: HUMAN-COMPUTER INTERACTION', lx, ly + 6, {}));
}
const hciTo = ({ x, y, w }) => [[x + 24, y + 48, 112, 12], [x + 22, y + 76, w - 44, 40], [x + 22, y + 132, w - 44, 96], [x + 22, y + 242, w - 44, 96]];
const hciFly = (T, tu, i) => eio(seg(T, tu + 0.15 + i * 0.09, tu + 0.6 + i * 0.09));
// each typed line in flight, until it lands: it leaves from where it was typed and shrinks to its part along a low arc
function hciLines(ctx, T, tu, o) {
  if (T < tu) return;
  const [codeX, codeY, codeLH] = o.code, TO = hciTo(o.ph);
  JAVA.forEach(([kw, rest], i) => {
    const f = hciFly(T, tu, i), land = ss(seg(f, 0.55, 1)), [tx, ty, tW, tH] = TO[i];
    if (land >= 1) return;
    const lw = measure(ctx, kw + rest, CODE_F), s = lerp(1, Math.min(1, (tW - 12) / lw), f);
    const cx = lerp(codeX + lw / 2, tx + tW / 2, f), cy = lerp(codeY + i * codeLH - 12, ty + tH / 2, f) - Math.sin(Math.PI * f) * 46;
    ctx.save(); ctx.globalAlpha *= 1 - land; ctx.translate(cx, cy); ctx.scale(s, s);
    if (kw) text(ctx, kw, -lw / 2, 12, { font: CODE_F, fill: BLUE });
    text(ctx, rest, -lw / 2 + (kw ? measure(ctx, kw, CODE_F) : 0), 12, { font: CODE_F, fill: INK });
    ctx.restore();
  });
}
function hciPart(ctx, i, x, y, w, h) {
  if (i === 0) { pill(ctx, x, y, w, h, GRAPH); return; }
  if (i === 1) {   // the search field, with its lens
    ui(ctx, rrect(x, y, w, h, 20), PAPER, 2.2, 7002); pill(ctx, x + 44, y + 15, 110, 10, RULE);
    ink(ctx, ellipse(x + 22, y + 18, 7, 7, 16), 2.2, { closed: true, color: GRAPH, taper: false, seed: 7003 });
    hair(ctx, [[x + 27, y + 23], [x + 32, y + 28]], 2.2, GRAPH, 7004);
    return;
  }
  ui(ctx, rrect(x, y, w, h, 14), MARGIN, 2.2, 7005 + i); flatP(ctx, rrect(x + 14, y + 14, 68, h - 28, 8), SKY);   // a card
  pill(ctx, x + 96, y + 24, w - 124, 12, GRAPH); pill(ctx, x + 96, y + 50, w - 160, 10, RULE);
}
// the film's phone stands on a plinth, so its button is at her hand's height; she stands to its right
const PH3 = { x: 830, y: 186, w: 270, h: 452 }, TAP3 = hciTap(PH3), HER3 = 1190;
const HCI3 = { ph: PH3, code: [700, 418, 60], label: [1030, 840] };
function plinth(ctx) {
  const top = PH3.y + PH3.h + 2;
  flatP(ctx, rect(PH3.x - 6, top + 26, PH3.w + 32, FLOOR - top - 26), SKY);
  ui(ctx, rect(PH3.x - 16, top + 16, PH3.w + 32, FLOOR - top - 16), FAR, 3.2, 7020);
  ui(ctx, rrect(PH3.x - 30, top, PH3.w + 60, 18, 5), PAPER, 3, 7021);
}
function s3(ctx, T) {
  const tu = C('s3.unfold'), th = C('s3.hci'), u = eio(seg(T, tu, tu + 0.5)), k = ss(seg(u, 0, 0.35));
  stage(ctx, { floor: u > 0.3 });
  // a slow push in on the code, eased back out as the flats swing open
  const z = T < tu ? lerp(1, 1.05, ss(seg(T, st(2), tu))) : lerp(1.05, 1, u);
  ctx.save(); ctx.translate(960, 470); ctx.scale(z, z); ctx.translate(-960, -470);
  if (u > 0) {
    spot(ctx, 1050, 270, ss(seg(T, tu + 0.15, tu + 0.4)), { rt: 230 });   // on the phone and her, its edges clear of both
    ctx.save(); ctx.globalAlpha *= k; plinth(ctx); ctx.restore();
    hciApp(ctx, T, th, tu, { ...HCI3, lines: false });
    // her: up through a trap beside the plinth as the braces open; she watches her lines land, then reaches for the
    // app's button, presses it as it gives, and draws her finger back a little
    const P = { x: HER3, dir: -1 };
    if (T >= th + 0.4) P.face = 'happy';
    const press = ik(P, 'F', TAP3[0] + 36, TAP3[1] + 2);
    P.armF = keys(T, [[th - 0.3, REST.q.F], [th + 0.2, press], [th + 0.34, press], [th + 0.7, ik(P, 'F', TAP3[0] + 60, TAP3[1] - 24)]]);
    if (T >= th - 0.3) P.handF = 'point';
    const t0 = tu + 0.3;   // once the code has gone and the floor is in
    const kt = ss(seg(T, t0 - 0.1, t0)) * gone(T, t0 + 0.5, 0.2);
    if (kt > 0) hair(ctx, [[HER3 - 62 * kt, FLOOR + 2], [HER3 + 62 * kt, FLOOR + 2]], 10, INK, 1029);
    const rise = back(seg(T, t0, t0 + 0.45), 1.2);
    if (rise > 0) {
      ctx.save();
      if (T < t0 + 0.45) { ctx.beginPath(); ctx.rect(0, 0, W, FLOOR + 1); ctx.clip(); }
      kanchi(ctx, T, { ...P, y: FLOOR + 560 * (1 - rise) });
      ctx.restore();
    }
    hciLines(ctx, T, tu, HCI3);   // her lines fly over her, into the phone
    ctx.save(); ctx.globalAlpha *= k;
    flat(ctx, lerp(BR[0] - 150, 250, u), 1, u, '{');
    flat(ctx, lerp(BR[1] + 150, 1670, u), -1, u, '}');
    ctx.restore();
  }
  if (k < 1) {   // the braces and her code, typed line by line, turn into the painted flats
    ctx.save(); ctx.globalAlpha *= 1 - k;
    brace(ctx, '{', BR[0], 620, 460, BLUE); brace(ctx, '}', BR[1], 620, 460, BLUE);
    const F = '500 34px Plex', x0 = 700, y0 = 418, lh = 60, total = JAVA.reduce((a, [p, q]) => a + p.length + q.length, 0);
    let n = Math.floor(clamp(T - st(2) - 0.2, 0, 9) * 64);
    const typing = n < total;
    let cur = [x0, y0];
    JAVA.forEach(([kw, rest], i) => {
      const s = (kw + rest).slice(0, Math.max(0, n)); n -= (kw + rest).length;
      if (!s) return;
      const y = y0 + i * lh;
      text(ctx, String(i + 1), x0 - 44, y, { font: '500 26px Plex', fill: GRAPH, align: 'right' });
      text(ctx, s.slice(0, kw.length), x0, y, { font: F, fill: BLUE });
      if (s.length > kw.length) text(ctx, s.slice(kw.length), x0 + measure(ctx, kw, F), y, { font: F, fill: INK });
      cur = [x0 + measure(ctx, s, F) + 4, y];
    });
    if (T < tu && (typing || Math.floor(tw(T) * 2.5) % 2 === 0)) flatP(ctx, rect(cur[0], cur[1] - 30, 18, 38), BLUE);
    ctx.restore();
  }
  ctx.restore();
}

// 4. Finding my problem space: TV households' viewing signals stream out of a television into the three products,
// each a working chart (household reach, a target against the nation, exposed against control), and leave as
// one beam that etches the revenue
const P4 = [['Platform', 'HOUSEHOLD REACH'], ['Indxr', 'TARGET VS NATIONAL'], ['Impact', 'EXPOSED VS CONTROL']];
const C4 = { x: 770, w: 440, h: 186, ys: [150, 368, 586] }, CY4 = 461, TV4 = [250, 440];
function television(ctx, T, cx, cy) {
  const f = Math.floor(T * 12 + 1e-6);
  hair(ctx, [[cx - 92, cy + 126], [cx - 116, cy + 176]], 6, INK, 1700); hair(ctx, [[cx + 92, cy + 126], [cx + 116, cy + 176]], 6, INK, 1701);
  hair(ctx, [[cx - 10, cy - 136], [cx - 74, cy - 226]], 3.4, INK, 1702); hair(ctx, [[cx + 10, cy - 136], [cx + 84, cy - 236]], 3.4, INK, 1703);
  ui(ctx, ellipse(cx - 74, cy - 226, 8, 8, 14), BLUE, 2.4, 1704); ui(ctx, ellipse(cx + 84, cy - 236, 8, 8, 14), BLUE, 2.4, 1705);
  ui(ctx, ellipse(cx, cy - 132, 32, 14, 20, Math.PI, TAU), FAR, 3, 1706);
  shape(ctx, rrect(cx - 156, cy - 132, 312, 262, 30), { fill: FAR, line: 3.6, seed: 1707, grain: 0.05 });
  // the screen: static, on twos
  const sx = cx - 132, sy = cy - 108, sw = 200, sh = 176;
  shape(ctx, rrect(sx, sy, sw, sh, 24), { fill: INK, line: 3, seed: 1708, grain: 0, off: O0 });
  ctx.save(); path(ctx, rrect(sx, sy, sw, sh, 24)); ctx.clip();
  for (let gx = 0; gx < sw; gx += 10) for (let gy = 0; gy < sh; gy += 10) { const h2 = hash(f >> 1, gx, gy);
    if (h2 > 0.55) { ctx.fillStyle = h2 > 0.85 ? PAPER : h2 > 0.7 ? RULE : GRAPH; ctx.fillRect(sx + gx, sy + gy, 9, 9); } }
  ctx.restore();
  ui(ctx, ellipse(cx + 106, cy - 66, 15, 15, 20), BLUE, 2.6, 1709); ui(ctx, ellipse(cx + 106, cy - 20, 15, 15, 20), PAPER, 2.6, 1710);
  for (let i = 0; i < 4; i++) hair(ctx, [[cx + 88, cy + 26 + i * 16], [cx + 124, cy + 26 + i * 16]], 3, INK, 1711 + i);
  mono(ctx, 'TV HOUSEHOLDS', cx, cy + 226, { px: 18 });
}
function productCard(ctx, i, T, t0) {
  const k = pop(T, t0); if (k <= 0) return;
  const x = C4.x, y = C4.ys[i], w = C4.w, h = C4.h, g = eo(seg(T, t0 + 0.15, t0 + 0.75));
  popAt(ctx, k, x + w / 2, y + h / 2, () => {
    flatP(ctx, rrect(x + 8, y + 8, w, h, 16), SKY);
    ui(ctx, rrect(x, y, w, h, 16), PAPER, 3.2, 1720 + i);
    text(ctx, P4[i][0], x + 24, y + 40, { font: '600 26px Mulish', fill: INK });
    mono(ctx, P4[i][1], x + w - 22, y + 38, { px: 14, track: 2, align: 'right' });
    hair(ctx, [[x + 2, y + 56], [x + w - 2, y + 56]], 1.6, RULE, 1725 + i);
    if (i === 0) {   // household reach by network, ranked
      [292, 238, 182, 128].forEach((bw, r) => { const by = y + 72 + r * 26; pill(ctx, x + 24, by + 1, 62, 12, RULE); flatP(ctx, rect(x + 100, by - 1, bw * g, 16), BLUE); });
    } else if (i === 1) {   // a target audience against the national population, group by group
      const tv = [0.55, 0.9, 0.72, 0.42, 0.3, 0.62], nv = [0.6, 0.5, 0.55, 0.5, 0.45, 0.4], base = y + h - 22;
      for (let q = 0; q < 6; q++) { const bx = x + 40 + q * 64;
        flatP(ctx, rect(bx, base - tv[q] * 92 * g, 20, tv[q] * 92 * g), BLUE);
        if (nv[q] * g > 0.02) ui(ctx, rect(bx + 23, base - nv[q] * 92 * g, 20, nv[q] * 92 * g), SKY, 1.4, 1730 + q); }
      hair(ctx, [[x + 24, base], [x + w - 24, base]], 2, INK, 1737);
    } else {   // conversions among exposed households against a control group, and the lift between them
      const cols = 10, cs = 13, gp = 4, mw = cols * cs + (cols - 1) * gp;
      [[x + 24, 'Exposed', 0.5], [x + w - 24 - mw, 'Control', 0.22]].forEach(([mx, lab, share], m) => {
        for (let c = 0; c < 40; c++) { const cx = mx + (c % cols) * (cs + gp), cy = y + 70 + Math.floor(c / cols) * (cs + gp);
          flatP(ctx, rect(cx, cy, cs, cs), hash(c, 17 + m) < share * g ? BLUE : RULE); }
        label(ctx, lab, mx + mw / 2, y + 166, { px: 16, fill: GRAPH });
      });
      const ax = x + w / 2, ua = eo(seg(T, t0 + 0.5, t0 + 0.8));
      if (ua > 0) { hair(ctx, [[ax, y + 134], [ax, lerp(y + 134, y + 82, ua)]], 3, BLUE, 1740); if (ua > 0.6) flatP(ctx, [[ax - 9, y + 92], [ax, y + 76], [ax + 9, y + 92]], BLUE); }
      mono(ctx, 'LIFT', ax, y + 166, { px: 13, track: 1.5 });
    }
  });
}
function s4(ctx, T) {
  stage(ctx, { floor: false });
  const tl = C('s4.lens'), tb = C('s4.beam'), te = C('s4.etch'), tp = C('s4.problem'), f = Math.floor(T * 12 + 1e-6);
  // the signals: viewing data from TV households, flickering on twos, streaming into the three products
  for (let i = 0; i < 160; i++) {
    const sp = 0.5 + hash(i, 1) * 0.6, v = (hash(i, 2) + (T - st(3)) * sp) % 1, c = i % 3;
    const y0 = TV4[1] - 70 + hash(i, 3) * 140, y1 = C4.ys[c] + C4.h / 2 + (hash(i, 6) - 0.5) * 110;
    const x = lerp(410, 764, v), y = lerp(y0, y1, ss(v));
    if (hash(f, i) < 0.25) continue;
    const s = 5 + hash(i, 4) * 9;
    ctx.fillStyle = [GRAPH, RULE, BLUE, SKY, GRAPH][Math.floor(hash(f >> 1, i, 5) * 5)]; ctx.fillRect(x - s / 2, y - s / 2, s, s);
  }
  television(ctx, T, TV4[0], TV4[1]);
  P4.forEach((p, i) => productCard(ctx, i, T, tl + i * 0.14));
  // the beam, then the figure it etches across the frame
  const ub = eo(seg(T, tb, tb + 0.4)), glow = 1 + 0.5 * ss(seg(T, tp, tp + 0.3));
  if (ub > 0) {
    const uc = clamp(ub / 0.3), ux = clamp((ub - 0.3) / 0.7);
    C4.ys.forEach((yy, i) => ink(ctx, [[1212, yy + C4.h / 2], [1290, CY4]], 4 * glow, { color: BLUE, upto: uc, taper: false, wob: 0, seed: 1745 + i }));
    if (ux > 0) { const x1 = lerp(1290, 1900, ux);
      ink(ctx, [[1290, CY4], [x1, CY4]], 22 * glow, { color: BLUE, taper: false, wob: 0, seed: 1748 });
      ink(ctx, [[1290, CY4], [x1, CY4]], 6 * glow, { color: PAPER, taper: false, wob: 0, seed: 1749 }); }
  }
  const ue = seg(T, te, te + 0.7);
  if (ue > 0) {
    const a = 1330, b = 1870, xe = lerp(a, b, ue);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, xe, H); ctx.clip();
    text(ctx, '$20M+ revenue', (a + b) / 2, CY4 - 64, { font: '600 76px Spartan', fill: INK, plate: SKY, off: [4, 4], align: 'center' });
    ctx.restore();
    if (ue < 1) { ink(ctx, [[xe, CY4], [xe, CY4 - 92]], 3, { color: BLUE, taper: false, seed: 1750 }); sparkle(ctx, xe, CY4 - 92, 24, { fill: BLUE, rot: tw(T) * 3 }); }
  }
}

// 5. Wins at Intuit: a padlocked commercial catalog stands in the light while the new catalog is drafted behind
// it; wheeled off on "retiring", the drawing becomes the catalog's search: a query, ranked results, the top five
// and a click; a chart of the clicks; then Data Copilot, Intuit's first AI data agent, answers a plain question: it
// finds the tables, writes the SQL, explains it and answers with a chart, each as the caption says it (her notes, 1 Dec
// 2026: "this is launched intuits first ai data agent", "not ai sql writer, data copliot did much more", "500 people a
// month a small metric I think"; so "twice as fast" and its 2× badge are out)
const SW = { x: 200, y: 100, w: 1040, h: 670 };
const RES = [[250, 520, 1], [210, 470, 1], [280, 430, 0], [190, 500, 1], [232, 380, 0], [170, 450, 0]];   // name, description, certified
const RTOP = 262, RH = 80;
function wireframe5(ctx, T, t0) {   // the catalog, drafted from scratch
  const strokes = [closedRect(SW.x, SW.y, SW.w, SW.h), [[SW.x, SW.y + 50], [SW.x + SW.w, SW.y + 50]], closedRect(240, 176, 960, 60),
    ...RES.map((r, i) => closedRect(240, RTOP + i * RH + 10, 960, RH - 20)), [[300, RTOP], [300, RTOP + 6 * RH]]];
  drafting(ctx, T, t0, strokes, { gap: 0.12, d: 0.5, w: 2, seed: 1800 });
}
function searchUI(ctx, T, tq, tpick) {
  win(ctx, SW.x, SW.y, SW.w, SW.h, { title: 'DATA CATALOG', seed: 1810 });
  // the query
  ui(ctx, rrect(240, 176, 960, 60, 30), PAPER, 3, 1811);
  hair(ctx, ellipse(274, 202, 11, 11, 20), 3, INK, 1812, { closed: true }); hair(ctx, [[282, 210], [292, 220]], 3.4, INK, 1813);
  const q = 'tax'.slice(0, Math.floor(clamp((T - tq) * 12, 0, 3)));
  if (q) text(ctx, q, 308, 217, { font: '600 28px Mulish', fill: INK });
  if (T > tq - 0.2 && T < tq + 0.6 && Math.floor(tw(T) * 3) % 2 === 0) flatP(ctx, rect(310 + measure(ctx, q, '600 28px Mulish'), 190, 3, 32), BLUE);
  ui(ctx, rrect(1084, 182, 108, 48, 24), BLUE, 2.4, 1814, BLUE);
  mono(ctx, 'SEARCH', 1138, 213, { px: 15, fill: PAPER, track: 2 });
  // ranked results: a table icon, a name, a certified mark, a description, how much it is used
  RES.forEach(([nw, dw, cert], i) => {
    const k = pop(T, tq + 0.3 + i * 0.07, 0.2); if (k <= 0) return;
    const y = RTOP + i * RH;
    popAt(ctx, k, 720, y + RH / 2, () => {
      if (i === 0 && T > tpick) flatP(ctx, rrect(232, y + 4, 976, RH - 8, 10), FAR);
      ui(ctx, rrect(244, y + 18, 44, 44, 8), FAR, 2.4, 1820 + i);
      hair(ctx, [[244, y + 32], [288, y + 32]], 2, BLUE, 1830 + i); hair(ctx, [[262, y + 32], [262, y + 62]], 2, BLUE, 1836 + i);
      pill(ctx, 308, y + 24, nw, 15, BLUE);
      if (cert) { ui(ctx, ellipse(308 + nw + 26, y + 31, 12, 12, 18), BLUE, 2, 1842 + i, BLUE); hair(ctx, [[308 + nw + 20, y + 31], [308 + nw + 25, y + 36], [308 + nw + 33, y + 26]], 2.6, PAPER, 1848 + i); }
      pill(ctx, 308, y + 50, dw, 10, RULE);
      for (let b = 0; b < 7; b++) { const bh = 8 + 26 * hash(i, b, 3) * (1 - i * 0.1); flatP(ctx, rect(1060 + b * 18, y + 60 - bh, 12, bh), b === 6 ? BLUE : SKY); }
      if (i < RES.length - 1) hair(ctx, [[240, y + RH], [1200, y + RH]], 1.6, RULE, 1854 + i);
    });
  });
}
function topFive(ctx, T, t0) {   // the first five results, framed, as the click lands
  const u = eo(seg(T, t0, t0 + 0.4)); if (u <= 0) return;
  ink(ctx, rrect(228, RTOP + 2, 984, 5 * RH - 4, 14), 3.4, { closed: true, color: BLUE, upto: u, taper: false, wob: 0.05, seed: 1860 });
  popAt(ctx, pop(T, t0 + 0.3), 1156, RTOP + 5 * RH - 2, () => { ui(ctx, rrect(1100, RTOP + 5 * RH - 17, 112, 30, 15), BLUE, 2, 1861, BLUE); mono(ctx, 'TOP 5', 1156, RTOP + 5 * RH + 4, { px: 15, fill: PAPER, track: 2 }); });
}
function clicksChart(ctx, T, t0, t68, t96) {   // searches with a click in the top five, April 2022 and April 2023
  const k = pop(T, t0); if (k <= 0) return;
  const x = 1300, y = 100, w = 500, h = 350, bx0 = x + 90, bx1 = x + w - 90, base = y + h - 66;
  const vy = v => base - (v - 60) / 40 * 176, u = eo(seg(T, t68 + 0.05, t96 + 0.05));
  popAt(ctx, k, x + w / 2, y + h / 2, () => {
    flatP(ctx, rrect(x + 10, y + 10, w, h, 16), SKY);
    ui(ctx, rrect(x, y, w, h, 16), PAPER, 3.2, 1870);
    text(ctx, 'Searches with a click', x + 28, y + 48, { font: '600 25px Mulish', fill: INK });
    text(ctx, 'in the top five', x + 28, y + 80, { font: '600 25px Mulish', fill: INK });
    hair(ctx, [[x + 40, base], [x + w - 40, base]], 2, RULE, 1871);
    mono(ctx, 'APR 2022', bx0, base + 32, { px: 15, fill: GRAPH, track: 2 }); mono(ctx, 'APR 2023', bx1, base + 32, { px: 15, fill: GRAPH, track: 2 });
    const k1 = pop(T, t68), k2 = pop(T, t96 + 0.05);
    if (k1 > 0) { dashed(ctx, [[bx0, vy(68)], [bx0, base]], 1.6, 6, 6, 0, RULE);
      popAt(ctx, k1, bx0, vy(68), () => { ui(ctx, ellipse(bx0, vy(68), 10, 10, 18), PAPER, 3, 1872); text(ctx, '68%', bx0, vy(68) - 24, { font: '600 34px Spartan', fill: INK, align: 'center' }); }); }
    if (u > 0) ink(ctx, [[bx0, vy(68)], [lerp(bx0, bx1, u), lerp(vy(68), vy(96), u)]], 4, { color: BLUE, taper: false, wob: 0, seed: 1873 });
    if (k2 > 0) { dashed(ctx, [[bx1, vy(96)], [bx1, base]], 1.6, 6, 6, 0, RULE);
      popAt(ctx, k2, bx1, vy(96), () => { ui(ctx, ellipse(bx1, vy(96), 11, 11, 18), BLUE, 3, 1874); text(ctx, '96%', bx1, vy(96) - 24, { font: '600 40px Spartan', fill: BLUE, align: 'center' }); }); }
  });
}
function crate(ctx, cx, T, m) {
  ctx.save(); ctx.translate(cx, FLOOR); ctx.rotate(Math.sin(m * 22) * 0.015 * Math.sin(m * Math.PI));
  shape(ctx, rrect(-300, -72, 600, 32, 6), { fill: BLUE, line: 3.4, seed: 800, grain: 0.2 });
  [-230, -80, 80, 230].forEach((wx, i) => { const r = 32, a = -m * 1700 / r;   // the wheels roll as it goes
    shape(ctx, ellipse(wx, -34, r, r, 28), { fill: GRAPH, line: 3, seed: 801 + i, grain: 0.1 });
    for (let s = 0; s < 3; s++) { const b = a + s * TAU / 3; ink(ctx, [[wx, -34], [wx + Math.cos(b) * (r - 7), -34 + Math.sin(b) * (r - 7)]], 3, { color: SKY, taper: false, seed: 805 + s }); }
    shape(ctx, ellipse(wx, -34, 7, 7, 10), { fill: SKY, line: 0, grain: 0, off: O0 }); });
  shape(ctx, rect(-270, -430, 540, 358), { fill: GRAPH, line: 4, seed: 810, grain: 0.5, breaks: 0.1 });
  for (let i = 1; i < 5; i++) ink(ctx, [[-270, -430 + i * 72], [270, -430 + i * 72]], 3, { taper: false, seed: 811 + i, breaks: 0.15 });
  ink(ctx, [[-262, -84], [262, -420]], 7, { taper: false, seed: 817, breaks: 0.1 });
  [[-270, -430], [230, -430], [-270, -112], [230, -112]].forEach(([x, y], i) => shape(ctx, rect(x, y, 40, 40), { fill: INK, line: 0, seed: 818 + i, grain: 0.1, off: O0 }));
  shape(ctx, rect(-210, -364, 420, 116), { fill: INK, line: 0, seed: 822, grain: 0.15, off: O0 });
  mono(ctx, 'LEGACY', 0, -320, { px: 22, fill: SKY, track: 8 });
  mono(ctx, 'COMMERCIAL CATALOG', 0, -276, { px: 30, fill: PAPER, track: 4 });
  ink(ctx, [[-24, -206], ...ellipse(0, -206, 24, 26, 16, Math.PI, TAU).slice(1), [24, -206]], 9, { color: SKY, taper: false, seed: 823 });
  shape(ctx, rrect(-40, -212, 80, 66, 10), { fill: SKY, line: 3.4, seed: 824, grain: 0.1 });
  shape(ctx, ellipse(0, -186, 7, 7, 10), { fill: INK, line: 0, grain: 0, off: O0 });
  shape(ctx, rect(-3, -186, 6, 18), { fill: INK, line: 0, grain: 0, off: O0 });
  ctx.restore();
}
const SQL5 = [['SELECT ', 'channel, COUNT(*) AS companies'], ['FROM ', 'signups'], ['WHERE ', 'YEAR(signup_date) = YEAR(CURRENT_DATE)'], ['GROUP BY ', 'channel;']];
// her note, 20 Nov 2026: "for the sql assistant can you do inside an agent chat window?". A chat with Data Copilot:
// the question sent as a message, Copilot thinking while the caption names it, then its reply
const Q5 = ['How many companies signed up', 'this year by sales channel?'];
// Data Copilot's reply, beat by beat with "It found tables, wrote and explained SQL, and let people explore data by
// asking questions.": the two tables it found, the SQL it writes, two lines explaining it in plain words, and the answer
// as a chart
function copilotReply(ctx, T, bx, by, bw) {
  const F = '500 27px Plex', tt = C('s5.tables');
  [[bx + 24, 150], [bx + 24 + 250, 116]].forEach(([x, pw], i) => {   // a chip a table: its grid, its name as a grey bar
    popAt(ctx, pop(T, tt + i * 0.12, 0.25), x + 24, by + 35, () => {
      ui(ctx, rrect(x, by + 14, pw + 78, 42, 21), SKY, 2.2, 1900 + i);
      const gx = x + 18, gy = by + 24, gw = 30, gh = 22;
      flatP(ctx, rect(gx, gy, gw, gh), PAPER); flatP(ctx, rect(gx, gy, gw, 7), BLUE);
      hair(ctx, [[gx, gy + 14.5], [gx + gw, gy + 14.5]], 1.4, INK, 1902 + i);
      hair(ctx, [[gx + gw / 2, gy + 7], [gx + gw / 2, gy + gh]], 1.4, INK, 1904 + i);
      ink(ctx, closedRect(gx, gy, gw, gh), 2, { closed: true, color: INK, taper: false, wob: 0.05, seed: 1906 + i, breaks: 0 });
      pill(ctx, x + 62, by + 29, pw, 12, GRAPH);
    });
  });
  const t2 = C('s5.wrote'), total = SQL5.reduce((a, [p, q]) => a + p.length + q.length, 0), CPS5 = 110;
  const cx = bx + 24, cy = by + 72, cw = bw - 48, ch = 4 * 40 + 34;
  if (T >= t2 - 0.15) {   // the code block, and the SQL it writes
    ui(ctx, rrect(cx, cy, cw, ch, 14), INK, 2.4, 1884);
    mono(ctx, 'SQL', cx + cw - 22, cy + 28, { px: 15, fill: SKY, align: 'right', track: 2 });
    let n = Math.floor(clamp(T - t2, 0, 9) * CPS5), ly = cy + 46, cur = null;
    for (const [kw, rest] of SQL5) {
      const s = (kw + rest).slice(0, Math.max(0, n)); n -= (kw + rest).length;
      if (!s) break;
      text(ctx, s.slice(0, kw.length), cx + 28, ly, { font: F, fill: SKY });
      if (s.length > kw.length) text(ctx, s.slice(kw.length), cx + 28 + measure(ctx, kw, F), ly, { font: F, fill: PAPER });
      cur = [cx + 28 + measure(ctx, s, F) + 4, ly]; ly += 40;
    }
    if (cur && T < t2 + total / CPS5 + 0.4 && Math.floor(tw(T) * 3) % 2 === 0) flatP(ctx, rect(cur[0], cur[1] - 22, 14, 28), SKY);
  }
  // what the query does, in plain words, once it is written; then the answer, on "explore"
  const te = Math.max(C('s5.explained'), t2 + total / CPS5 + 0.05), tn = Math.max(C('s5.explore'), te + 0.22), y0 = cy + ch + 30, ax = bx + bw * 0.5;
  [330, 250].forEach((pw, r) => {
    const k = eo(seg(T, te + r * 0.08, te + r * 0.08 + 0.3)); if (k > 0) pill(ctx, bx + 28, y0 + r * 30, pw * k, 12, GRAPH);
  });
  [330, 250, 185, 120].forEach((rw, r) => {   // the answer: a row per channel
    const k = eo(seg(T, tn + r * 0.06, tn + 0.3 + r * 0.06)), ry = y0 - 6 + r * 26; if (k <= 0) return;
    pill(ctx, ax, ry + 3, 70, 12, GRAPH); flatP(ctx, rect(ax + 90, ry, rw * k, 18), r ? SKY : BLUE);
  });
}
function dataCopilot(ctx, T, t0) {
  const u = eo(seg(T, t0, t0 + 0.45)); if (u <= 0) return;
  const x = 170, w = 1090, h = 690, y = lerp(H + 40, 90, u), QF = '600 27px Mulish';
  win(ctx, x, y, w, h, { title: 'DATA COPILOT', seed: 1880 });
  ctx.save(); path(ctx, rrect(x, y, w, h, 16)); ctx.clip();
  // the question, sent: her message on the right
  const qw = Math.max(...Q5.map(l => measure(ctx, l, QF))) + 60, qx = x + w - 40 - qw;
  popAt(ctx, pop(T, t0 + 0.3), qx + qw, y + 160, () => {
    ui(ctx, rrect(qx, y + 72, qw, 94, 26), BLUE, 2.4, 1881, BLUE);
    Q5.forEach((l, i) => text(ctx, l, qx + 30, y + 112 + i * 34, { font: QF, fill: PAPER }));
  });
  // its reply: its mark, three dots while it thinks, then the reply opens, just before "It found tables"
  const t1 = t0 + 0.5, ta = Math.max(t1 + 0.32, C('s5.tables') - 0.3);
  if (T >= t1) {
    ui(ctx, ellipse(x + 66, y + 214, 28, 28, 24), BLUE, 2.4, 1882, BLUE);
    sparkle(ctx, x + 66, y + 214, 16 + Math.sin(tw(T) * 5) * 1.2, { fill: PAPER });
    const bx = x + 114, by = y + 186, bw = w - 154, bh = 400;
    popAt(ctx, pop(T, t1, 0.2), bx, by + 30, () => {
      const g = eo(seg(T, ta - 0.06, ta + 0.12));
      ui(ctx, rrect(bx, by, lerp(124, bw, g), lerp(60, bh, g), lerp(30, 22, g)), MARGIN, 2.4, 1883);
      if (T < ta) [0, 1, 2].forEach(j => dotAt(ctx, bx + 38 + j * 24, by + 30 - (Math.floor(tw(T) * 8) % 3 === j ? 6 : 0), 7, GRAPH));
    });
    if (T >= ta) copilotReply(ctx, T, bx, by, bw);
  }
  // the message box, with its send button
  ui(ctx, rrect(x + 36, y + h - 90, w - 72, 60, 30), PAPER, 2.4, 1886);
  pill(ctx, x + 68, y + h - 66, 300, 12, RULE);
  ui(ctx, ellipse(x + w - 70, y + h - 60, 21, 21, 20), BLUE, 2.2, 1887, BLUE);
  hair(ctx, [[x + w - 70, y + h - 50], [x + w - 70, y + h - 70]], 3.4, PAPER, 1888);
  hair(ctx, [[x + w - 78, y + h - 62], [x + w - 70, y + h - 71], [x + w - 62, y + h - 62]], 3.4, PAPER, 1889);
  ctx.restore();
}
function s5(ctx, T) {
  stage(ctx);
  const tr = C('s5.retire'), tpin = C('s5.pin'), tq = tr + 0.85, tl = C('s5.launching') - 0.1;
  const ink5 = ss(seg(T, tr + 0.45, tr + 0.75));
  spot(ctx, 720, 330, 1 - ss(seg(T, tr, tr + 0.6)));
  if (ink5 < 1) { ctx.save(); ctx.globalAlpha *= 1 - ink5; wireframe5(ctx, T, C('s5.designed') - 0.2); ctx.restore(); }
  if (ink5 > 0 && T < tl + 0.5) { ctx.save(); ctx.globalAlpha *= ink5; searchUI(ctx, T, tq, tpin); topFive(ctx, T, tpin); ctx.restore(); }
  clicksChart(ctx, T, tpin + 0.3, C('s5.dial'), C('s5.96'));
  // the cursor comes in and clicks the first result
  const ca = seg(T, tpin - 0.6, tpin - 0.05);
  if (ca > 0 && T < tl + 0.5) {
    const e = eio(ca), x = lerp(900, 440, e), y = lerp(860, 292, e), press = T > tpin - 0.05 && T < tpin + 0.15 ? 0.85 : 1;
    const ring = seg(T, tpin, tpin + 0.4);
    if (ring > 0 && ring < 1) ink(ctx, ellipse(440, 292, 16 + 46 * ring, 16 + 46 * ring, 30), 4 * (1 - ring) + 1, { closed: true, color: BLUE, taper: false, seed: 1890 });
    ctx.save(); ctx.translate(x, y); ctx.scale(press, press);
    shape(ctx, [[0, 0], [0, 46], [12, 35], [21, 55], [30, 51], [21, 31], [37, 31]], { fill: PAPER, line: 3.2, seed: 1891, grain: 0, off: O0 });
    ctx.restore();
  }
  // the padlocked crate, in its own light, wheeled off stage left on "retiring"
  const m = eio(seg(T, tr, tr + 1.0)), cx = 720 - 1750 * m;
  if (cx > -360 && !SET) crate(ctx, cx, T, m);
  dataCopilot(ctx, T, tl);
}

// 6. What she led (her note, 20 Nov 2026: "narrative should be player coach so like I led for these things, these were
// wins but I also stayed hands on as player coach ..."; "Also maybe mention systems thinking and cross platform
// strategy somewhere?"). She steps up her riser in the right third, Principal, then Design Manager. On "strategy" one
// drafted line runs across the top, named as the cross-platform strategy, and the seven areas hang from it on short
// stems as she names them, as on the Management tab. On "people" her three designers come up through the stage traps,
// each into a light of their own; on "promoted" each steps up onto a Ledger Blue riser with an up-chevron, like hers,
// and cheers. No count and no titles are shown: the sentence says it
const AREAS = [['Discovery', 'ld.discovery', 'discovery'], ['Access', 'ld.access', 'access'], ['Lineage', 'ld.lineage', 'lineage'],
  ['Observability', 'ld.observability', 'observability'], ['Data maturity', 'ld.maturity', 'maturity'],
  ['Instrumentation', 'ld.instrumentation', 'instrumentation'], ['Pipeline authoring', 'ld.pipeline', 'pipeline']];
const RY5 = 104, CY5 = 212, CREW5 = [330, 640, 950], S5 = 0.58, RISE5 = 56, ME5 = { x: 1500, s: 0.62, k: 0.72 };
// her two steps, Principal then Design Manager, at cx and scale sc; sink 0..1 lowers them into the stage
function riser(ctx, k1, k2, cx = 1480, sc = 1, sink = 0) {
  const w1 = 380 * sc, w2 = 280 * sc, h = 60 * sc, px = Math.round(20 * sc);
  ctx.save();
  if (sink > 0) { ctx.beginPath(); ctx.rect(0, 0, W, FLOOR + 1); ctx.clip(); ctx.translate(0, 2 * h * sink); }
  popAt(ctx, k1, cx, FLOOR, () => { shape(ctx, rect(cx - w1 / 2, FLOOR - h, w1, h), { fill: BLUE, line: 3.4, seed: 940, grain: 0.15 }); mono(ctx, 'PRINCIPAL', cx, FLOOR - h / 2 + 8 * sc, { px, fill: PAPER }); });
  popAt(ctx, k2, cx, FLOOR - h, () => { shape(ctx, rect(cx - w2 / 2, FLOOR - 2 * h, w2, h), { fill: BLUE, line: 3.4, seed: 941, grain: 0.15 }); mono(ctx, 'DESIGN MANAGER', cx, FLOOR - 1.5 * h + 8 * sc, { px, fill: PAPER }); });
  ctx.restore();
}
function sLead(ctx, T) {
  stage(ctx);
  const tpro = C('ld.principal'), tman = C('ld.manager'), tsg = C('ld.strategy'), tp = C('ld.people'), tpr = C('ld.promoted');
  // the beams' edges stop short of the area names once they are up
  const skip = AREAS.flatMap(([l, cue], i) => { if (pop(T, C(cue) + 0.05) <= 0.001) return [];
    const lw = measure(ctx, l, '600 22px Mulish'); return [[230 + i * 243 - lw / 2 - 10, CY5 + 80, lw + 20, 32]]; });
  spot(ctx, ME5.x, 170, 1, { skip });
  CREW5.forEach((x, i) => spot(ctx, x, 130, ss(seg(T, tp + i * 0.12 + 0.2, tp + i * 0.12 + 0.5)), { rt: 46, skip }));
  // framing first: the line and its seven stations are drafted as the scene opens, before she names any of them;
  // each drafted frame gives way to its finished card as she names it
  const td = st(5) + 0.35;
  drafting(ctx, T, td, [[[150, RY5], [1770, RY5]]], { d: 0.7, w: 1.6, seed: 1250 });
  AREAS.forEach(([, cue], i) => {
    const x = 230 + i * 243, kd = 1 - ss(seg(T, C(cue) - 0.2, C(cue) + 0.05)), card = rrect(x - 64, CY5 - 64, 128, 128, 18);
    if (kd <= 0.001) return;
    ctx.save(); ctx.globalAlpha *= kd;
    drafting(ctx, T, td + 0.35 + i * 0.08, [[[x, RY5], [x, CY5 - 64]], [...card, card[0]]], { gap: 0.12, d: 0.45, w: 1.6, seed: 1260 + i * 3 });
    ctx.restore();
  });
  // the cross-platform strategy: one line across the top, inked on "strategy" and named
  const ur = eo(seg(T, tsg - 0.3, tsg + 0.45));
  if (ur > 0) {
    ink(ctx, [[150, RY5], [lerp(150, 1770, ur), RY5]], 2.4, { color: BLUE, taper: false, wob: 0.1, seed: 1230 });
    ink(ctx, [[150, RY5 - 14], [150, RY5 + 14]], 2.4, { color: BLUE, taper: false, seed: 1231 });
    if (ur >= 1) ink(ctx, [[1770, RY5 - 14], [1770, RY5 + 14]], 2.4, { color: BLUE, taper: false, seed: 1232 });
  }
  popAt(ctx, pop(T, tsg + 0.2), 960, RY5 - 34, () => { knock(ctx, rect(960 - 205, RY5 - 54, 410, 32)); mono(ctx, 'CROSS-PLATFORM STRATEGY', 960, RY5 - 31, { px: 18 }); });
  // the seven areas hang from it as she names them
  AREAS.forEach(([l, cue, pic], i) => {
    const x = 230 + i * 243, tc = C(cue), us = eo(seg(T, tc - 0.12, tc + 0.05));
    if (us <= 0) return;
    ink(ctx, [[x, RY5], [x, lerp(RY5, CY5 - 64, us)]], 2.2, { color: BLUE, taper: false, wob: 0, seed: 1240 + i });
    popAt(ctx, pop(T, tc), x, CY5, () => { ui(ctx, rrect(x - 64, CY5 - 64, 128, 128, 18), PAPER, 2.8, 970 + i * 7); icon(ctx, x, CY5, 1.65, PIC[pic], T); });
    popAt(ctx, pop(T, tc + 0.05), x, CY5 + 96, () => label(ctx, l, x, CY5 + 104, { px: 22 }));
  });
  // her designers: up through the traps on "people"; on "promoted" each steps up onto a riser of their own, and cheers
  CREW5.forEach((x, i) => {
    const tu = tpr + i * 0.05, u = seg(T, tu, tu + 0.36), up = back(u, 1.5), hop = Math.sin(Math.PI * u) * 24;
    if (up > 0) {   // the riser: a Ledger Blue block with an up-chevron, out of the stage floor
      shape(ctx, rect(x - 80, FLOOR - RISE5 * up, 160, RISE5 * up + 4), { fill: BLUE, line: 3.4, seed: 1030 + i * 3, grain: 0.15 });
      if (up > 0.6) hair(ctx, [[x - 14, FLOOR - RISE5 * up + 36], [x, FLOOR - RISE5 * up + 22], [x + 14, FLOOR - RISE5 * up + 36]], 4, PAPER, 1031 + i * 3);
    }
    const y = FLOOR - RISE5 * Math.max(0, up) - hop, cheer = T >= tu + 0.12;
    const P = { x, y, s: S5, view: 'front', face: cheer ? 'happy' : 'smile' };
    if (cheer) { P.armF = keys(T, [[tu + 0.12, REST.front.F], [tu + 0.34, ik(P, 'F', x + 84 * S5, y - 556 * S5)]]); P.handF = 'open'; }
    fromTrap(ctx, T, tp + i * 0.12, i, P);
    const sp = seg(T, tu + 0.2, tu + 0.8);
    if (sp > 0 && sp < 1) [0, 1, 2].forEach(j => { const a = j * TAU / 3 - 1.2 + i; sparkle(ctx, x + Math.cos(a) * 96, y - 300 + Math.sin(a) * 50, 14 * Math.sin(Math.PI * sp), { fill: BLUE }); });
  });
  // her, on her riser: she points up at the strategy line, then opens a hand to her team
  const h1 = eio(seg(T, tpro, tpro + 0.3)), h2 = eio(seg(T, tman, tman + 0.3));
  const hop = (Math.sin(Math.PI * seg(T, tpro, tpro + 0.3)) + Math.sin(Math.PI * seg(T, tman, tman + 0.3))) * 30 * ME5.k;
  if (!SET) riser(ctx, pop(T, tpro - 0.1), pop(T, tman - 0.1), ME5.x, ME5.k);
  const P = { x: ME5.x, dir: -1, s: ME5.s, y: FLOOR - 60 * ME5.k * (h1 + h2) - hop };
  const aim = (X, Y) => ik(P, 'F', X, Y);
  P.armF = keys(T, [[tsg - 0.45, REST.q.F], [tsg - 0.15, aim(ME5.x - 150, 150)], [tsg + 1.3, aim(ME5.x - 150, 150)], [tsg + 1.7, REST.q.F],
    [tp - 0.3, REST.q.F], [tp, aim(ME5.x - 290, 600)], [tp + 1.8, aim(ME5.x - 290, 600)], [tp + 2.2, REST.q.F]]);
  P.handF = T > tsg - 0.45 && T < tsg + 1.7 ? 'point' : 'open';
  kanchi(ctx, T, P);
}

// 6b. The team's wins: she stays on her riser in the right third, seen closer; the wins, drafted first, come alive in the order of
// the sentence. Clean data leads, as the largest picture: a wall of tables, four in five turning certified. Then four
// gauges, down each column: time to insight, onboarding, then decryption, tax season (her note, 20 Nov 2026: "remove
// the latency equation, focus on clean data as one of the wins and mention time for data insight as another")
const WALL = { x: 112, y: 250, c: 60, p: 74, cols: 5, rows: 5 };   // the clean-data wall: 25 tables, 20 of them certified
const WRANK = [];
Array.from({ length: 25 }, (_, i) => i).sort((a, b) => hash(a, 6.6) - hash(b, 6.6)).forEach((c, r) => { WRANK[c] = r; });
const G6 = [[690, 250], [690, 630], [1050, 250], [1050, 630]], GS = 0.9, GR = 118;   // GS: the gauges' scale; GR: their frames
function tableTile(ctx, x, y, size, lvl, cert, seed) {   // one table on the wall: its stars, or certified (drawn in a 52-unit box)
  ctx.save(); ctx.translate(x, y); ctx.scale(size / 52, size / 52);
  if (cert) { ui(ctx, rrect(0, 0, 52, 52, 9), BLUE, 2, seed, BLUE); hair(ctx, [[14, 27], [23, 36], [39, 18]], 4.4, PAPER, seed + 1); }
  else {
    ui(ctx, rrect(0, 0, 52, 52, 9), PAPER, 2, seed);
    pill(ctx, 9, 10, 26, 7, GRAPH); pill(ctx, 9, 21, 34, 5, RULE);
    for (let s = 0; s < 5; s++) star(ctx, 9 + s * 8.6, 39, 4.6, { n: 5, inner: 0.46, fill: s < lvl ? BLUE : RULE, line: 0, seed: seed + 2 + s, grain: 0, off: O0 });
  }
  ctx.restore();
}
function tearPad(ctx, x, y, T, t0) {
  const n = 6, d = 0.08, e = T - t0, torn = e < 0 ? 0 : Math.min(n, Math.floor(e / d));
  const page = (px, py, rot, last) => { ctx.save(); ctx.translate(px, py); ctx.rotate(rot);
    shape(ctx, rect(-92, -84, 184, 176), { fill: PAPER, line: 3.2, seed: 880, grain: 0.03, off: [3, 3] });
    shape(ctx, rect(-92, -84, 184, 38), { fill: BLUE, line: 0, seed: 881, grain: 0.1, off: O0 });
    if (last) { mono(ctx, 'UNDER', 0, -6, { px: 18, fill: GRAPH }); text(ctx, '24 h', 0, 58, { font: '600 58px Spartan', fill: INK, align: 'center' }); }
    else for (let i = 0; i < 12; i++) shape(ctx, rrect(-74 + (i % 4) * 38, -32 + Math.floor(i / 4) * 36, 28, 26, 4), { fill: RULE, line: 0, seed: 882 + i, grain: 0, off: O0 });
    ctx.restore(); };
  for (const o of [10, 5]) shape(ctx, rect(x - 92 + o, y - 84 + o, 184, 176), { fill: PAPER, line: 3, seed: 895 + o, grain: 0.03, off: O0 });
  page(x, y, 0, torn >= n);
  if (e > 0 && torn < n) { const v = (e % d) / d; ctx.save(); ctx.globalAlpha *= 1 - 0.7 * v; page(x + v * 200, y + v * 30, v * 0.7, false); ctx.restore(); }
  [-60, 60].forEach((dx, i) => ink(ctx, ellipse(x + dx, y - 84, 11, 18, 16, Math.PI, TAU), 6, { color: INK, seed: 898 + i }));
}
function lock(ctx, x, y, T, t0) {
  const spin = TAU * 1.4 * eio(seg(T, t0, t0 + 0.45)), open = back(seg(T, t0 + 0.45, t0 + 0.62), 2);
  ctx.save(); ctx.translate(0, -36 * open);
  ink(ctx, [[x - 46, y - 46], [x - 46, y - 104], ...ellipse(x, y - 104, 46, 46, 24, Math.PI, TAU).slice(1), [x + 46, y - 46]], 14, { color: GRAPH, taper: false, seed: 900 });
  ctx.restore();
  shape(ctx, ellipse(x, y + 14, 92, 92, 60), { fill: BLUE, line: 3.4, seed: 901, grain: 0.15 });
  shape(ctx, ellipse(x, y + 14, 68, 68, 50), { fill: PAPER, line: 3, seed: 902, grain: 0.03 });
  for (let i = 0; i < 24; i++) { const a = spin + i * TAU / 24;
    ink(ctx, [[x + Math.cos(a) * 52, y + 14 + Math.sin(a) * 52], [x + Math.cos(a) * (i % 6 ? 62 : 66), y + 14 + Math.sin(a) * (i % 6 ? 62 : 66)]], i % 6 ? 2.4 : 4, { taper: false, seed: 903 + i }); }
  shape(ctx, ellipse(x, y + 14, 22, 22, 24), { fill: SKY, line: 3, seed: 928, grain: 0 });
  ink(ctx, [[x, y + 14], [x + Math.cos(spin - Math.PI / 2) * 20, y + 14 + Math.sin(spin - Math.PI / 2) * 20]], 5, { seed: 929, taper: false });
  shape(ctx, [[x - 10, y - 88], [x + 10, y - 88], [x, y - 70]], { fill: INK, line: 0, grain: 0, off: O0 });
}
function pressure(ctx, x, y, T) {
  const r = 104, a = Math.PI * 1.3 + (FROZEN ? 0 : Math.sin(tw(T) * 31) * 0.008);
  shape(ctx, [...ellipse(x, y + 20, r + 14, r + 14, 50, Math.PI, TAU), [x + r + 14, y + 52], [x - r - 14, y + 52]], { fill: BLUE, line: 3.4, seed: 930, grain: 0.15 });
  shape(ctx, [...ellipse(x, y + 20, r, r, 50, Math.PI, TAU), [x + r, y + 40], [x - r, y + 40]], { fill: PAPER, line: 3, seed: 931, grain: 0.03 });
  ink(ctx, ellipse(x, y + 20, r - 18, r - 18, 30, Math.PI, Math.PI * 1.62), 16, { color: BLUE, taper: false, wob: 0, seed: 932 });
  ink(ctx, ellipse(x, y + 20, r - 18, r - 18, 20, Math.PI * 1.66, TAU), 16, { color: RULE, taper: false, wob: 0, seed: 933 });
  ink(ctx, [[x, y + 20], [x + Math.cos(a) * (r - 30), y + 20 + Math.sin(a) * (r - 30)]], 6, { seed: 934 });
  shape(ctx, ellipse(x, y + 20, 11, 11, 16), { fill: INK, line: 0, grain: 0, off: O0 });
}
function gear(ctx, x, y, r, a, seed) {
  star(ctx, x, y, r, { n: 10, inner: 0.76, rot: a, fill: BLUE, line: 3, off: O0 });
  shape(ctx, ellipse(x, y, r * 0.34, r * 0.34, 16), { fill: SKY, line: 2.4, seed, grain: 0 });
}
const G6TXT = [['45 min → under 4', 'Time to insight'], ['Under 24 hours', 'Data onboarding'], ['9 days → 3', 'Decryption access'], ['0 incidents', 'Tax season']];
function s6w(ctx, T) {
  stage(ctx, { floor: false });
  if (!SET) ink(ctx, [[1220, FLOOR], [W + 10, FLOOR]], 3.2, { color: INK, seed: 11, breaks: 0.12, taper: false, wob: 0.1 });
  const tf = st(6) + 0.15, cue = ['s6.tti', 's6.onboard', 's6.decrypt', 's6.tax'].map(C);
  const tw0 = C('s6.clean') - 0.45, tl = C('s6.lift') + 0.35, t80 = C('s6.80'), t45 = C('s6.45'), tu4 = C('s6.under4');
  // she stays on the riser she stepped up in scene 6, and points as the wins are drafted
  spot(ctx, 1480, 260, 1);
  if (!SET) riser(ctx, 1, 1);
  const P = { x: 1480, dir: -1, s: 0.92, y: FLOOR - 120 };
  P.armF = keys(T, [[tf - 0.1, REST.q.F], [tf + 0.3, ik(P, 'F', 1250, 430)], [tf + 1.4, ik(P, 'F', 1250, 430)], [tf + 1.9, REST.q.F]]); P.handF = 'open';
  kanchi(ctx, T, P);
  // framing first: every win is drafted in line before any of them is built
  const ww = WALL.cols * WALL.p - (WALL.p - WALL.c), wh = WALL.rows * WALL.p - (WALL.p - WALL.c), wcx = WALL.x + ww / 2, wcy = WALL.y + wh / 2;
  const uw = eo(seg(T, tf - 0.12, tf + 0.38));
  if (uw > 0) { ink(ctx, closedRect(WALL.x - 26, WALL.y - 26, ww + 52, wh + 52), 2.2, { color: BLUE, upto: uw, taper: false, seed: 949 });
    ink(ctx, [[WALL.x - 50, wcy], [WALL.x + ww + 50, wcy]], 1.5, { color: BLUE, upto: uw, taper: false, seed: 948 });
    ink(ctx, [[wcx, WALL.y - 50], [wcx, WALL.y + wh + 50]], 1.5, { color: BLUE, upto: uw, taper: false, seed: 947 }); }
  G6.forEach(([x, y], i) => {
    const uf = eo(seg(T, tf + i * 0.12, tf + i * 0.12 + 0.5));
    if (uf > 0) { ink(ctx, ellipse(x, y, GR, GR, 60), 2.2, { color: BLUE, upto: uf, taper: false, seed: 950 + i });
      ink(ctx, [[x - GR - 24, y], [x + GR + 24, y]], 1.5, { color: BLUE, upto: uf, taper: false, seed: 954 + i });
      ink(ctx, [[x, y - GR - 2], [x, y + GR + 2]], 1.5, { color: BLUE, upto: uf, taper: false, seed: 958 + i }); }
  });
  // the gears that interlock the gauges turn up with the drawing
  const g = T >= tf + 0.5 ? (tw(T) - tf) * 1.4 : 0, kg = pop(T, tf + 0.35);
  popAt(ctx, kg, 870, 250, () => gear(ctx, 870, 250, 34, g, 962));
  popAt(ctx, kg, 870, 630, () => gear(ctx, 870, 630, 34, -g + 0.3, 963));
  // clean data: the wall of tables comes up from its centre, then four in five turn certified, one by one, to "80%"
  if (T >= tw0) {
    mono(ctx, 'TABLES', wcx, WALL.y - 42, { px: 16, fill: GRAPH });
    for (let c = 0; c < WALL.cols * WALL.rows; c++) {
      const col = c % WALL.cols, row = Math.floor(c / WALL.cols), x = WALL.x + col * WALL.p, y = WALL.y + row * WALL.p;
      const k = pop(T, tw0 + Math.hypot(col - 2, row - 2) * 0.06, 0.22); if (k <= 0) continue;
      const tc = tl + WRANK[c] * (t80 - tl - 0.32) / 19, fl = WRANK[c] < 20 ? seg(T, tc, tc + 0.22) : 0;
      ctx.save(); ctx.translate(x + WALL.c / 2, y + WALL.c / 2); ctx.scale(k * Math.max(0.04, Math.abs(Math.cos(Math.PI * fl))), k); ctx.translate(-x - WALL.c / 2, -y - WALL.c / 2);
      tableTile(ctx, x, y, WALL.c, 1 + Math.floor(hash(c, 2.2) * 3), fl >= 0.5, 2300 + c * 8);
      ctx.restore();
    }
  }
  readout(ctx, T, t80 - 0.05, 'Under 1% → 80%', 'Share of data certified', wcx, WALL.y + wh + 96, { px: 44, lpx: 22, gap: 38 });
  // then the other four, in turn: the hourglass flips on "45" and drains by "under 4"
  G6.forEach(([x, y], i) => {
    const k = pop(T, cue[i]); if (k <= 0) return;
    popAt(ctx, k * GS, x, y, () => {
      if (i === 0) popAt(ctx, 0.86, x, y, () => hourglass(ctx, x, y, T, t45, tu4));
      else if (i === 1) tearPad(ctx, x, y + 6, T, cue[i] + 0.1);
      else if (i === 2) lock(ctx, x, y, T, cue[i]);
      else pressure(ctx, x, y, T);
    });
    readout(ctx, T, i === 0 ? tu4 + 0.1 : cue[i] + 0.15, G6TXT[i][0], G6TXT[i][1], x, y + 166, { px: 34, lpx: 21, gap: 30 });
  });
}

// a designer comes up through a stage trap at x, from t0: the trap opens on the floor line, then they rise
function fromTrap(ctx, T, t0, i, P) {
  const kt = ss(seg(T, t0 - 0.15, t0)) * gone(T, t0 + 0.5, 0.2);
  if (kt > 0) hair(ctx, [[P.x - 74 * kt, FLOOR + 2], [P.x + 74 * kt, FLOOR + 2]], 10, INK, 1020 + i);
  const rise = back(seg(T, t0, t0 + 0.45), 1.2); if (rise <= 0) return;
  ctx.save();
  if (T < t0 + 0.45) { ctx.beginPath(); ctx.rect(0, 0, W, FLOOR + 1); ctx.clip(); }
  designer(ctx, T, i, { ...P, y: (P.y ?? FLOOR) + 440 * (1 - rise) });
  ctx.restore();
}

// 7. Hands-on, as a player-coach (her note, 20 Nov 2026: "I also stayed hands on as player coach by pooling research
// -> roadmap and example of that is collections"). The curtain opens on her on her riser on the left; on "hands-on" the
// riser sinks into the stage and she rides it down, and on "player-coach" her desk comes up through a trap (the desk of
// the agent scene) and she types. On "framing" three working windows and a roadmap board are drafted before anything is
// in them; on "roadmap" the board inks in (Now, Next, Later), and each window inks in on its word: SQL typing against
// the platform's search logs, a funnel in Amplitude, questions in a Slack help channel. What each turns up flies onto
// the roadmap, one card to a column. On "One example" the rest steps back and the first card in Now is picked out;
// "80%" is read off it, on "architected" it becomes three Collections, rows fill on "curated", and on "my team" her
// designers come up through the traps and point as each Collection gets its finished look (a share button, a bookmark)
const WX7 = 800, WW7 = 420, WH7 = 180, WY7 = [56, 262, 468];
const SRC7 = [['SQL', 'pc.sql', true], ['AMPLITUDE', 'pc.amp', false], ['SLACK HELP CHANNEL', 'pc.slack', false]];
const SQL7 = [['SELECT ', 'table_name, COUNT(*)'], ['FROM ', 'search_logs'], ['GROUP BY ', 'table_name'], ['ORDER BY ', '2 DESC;']];
const SQL7N = SQL7.reduce((a, [p, q]) => a + p.length + q.length, 0), CPS7 = 60;
const RM7 = { x: 1290, y: 56, w: 580, h: 380, cw: 170, ch: 46, gap: 14 }, COL7 = { x: 1600, ys: [84, 214, 344] }, CREW7 = [1060, 1230, 1400];
const rmX = c => RM7.x + 20 + c * (RM7.cw + RM7.gap), rmY = r => RM7.y + 120 + r * (RM7.ch + 14);
const sqlStart7 = () => C('pc.sql') + 0.1, sqlEnd7 = () => sqlStart7() + SQL7N / CPS7;
function launch7(j) {   // when finding j (window j / 3, column j % 3) leaves its window for the roadmap
  const k = j % 3;
  return j < 3 ? sqlEnd7() + 0.05 + k * 0.1 : j < 6 ? C('pc.amp') + 0.55 + k * 0.1 : C('pc.slack') + 0.12 + k * 0.08;
}
function srcWin(ctx, T, i, tf) {   // a research window: drafted on "framing", inked in on its word
  const [title, cue, dark] = SRC7[i], y = WY7[i], tc = C(cue), t0 = tf + i * 0.15;
  const ud = eo(seg(T, t0, t0 + 0.5)), ut = eo(seg(T, t0 + 0.3, t0 + 0.6)), k = ss(seg(T, tc - 0.2, tc + 0.05));
  if (ud > 0 && k < 1) { ctx.save(); ctx.globalAlpha *= 1 - k;
    ink(ctx, closedRect(WX7, y, WW7, WH7), 2.2, { color: BLUE, upto: ud, taper: false, wob: 0.12, seed: 2400 + i * 3 });
    if (ut > 0) ink(ctx, [[WX7, y + 50], [WX7 + WW7, y + 50]], 1.5, { color: BLUE, upto: ut, taper: false, wob: 0.12, seed: 2401 + i * 3 });
    ctx.restore(); }
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= k;
  win(ctx, WX7, y, WW7, WH7, { title, dark, seed: 2410 + i * 10 });
  if (i === 0) {   // SQL against the platform's search logs, typing out
    const F = '500 19px Plex', ts = sqlStart7();
    let n = Math.floor(clamp(T - ts, 0, 9) * CPS7), ly = y + 84, cur = null;
    for (const [kw, rest] of SQL7) {
      const s = (kw + rest).slice(0, Math.max(0, n)); n -= (kw + rest).length;
      if (!s) break;
      text(ctx, s.slice(0, kw.length), WX7 + 28, ly, { font: F, fill: SKY });
      if (s.length > kw.length) text(ctx, s.slice(kw.length), WX7 + 28 + measure(ctx, kw, F), ly, { font: F, fill: PAPER });
      cur = [WX7 + 28 + measure(ctx, s, F) + 3, ly]; ly += 26;
    }
    if (cur && T < sqlEnd7() + 0.4 && Math.floor(tw(T) * 3) % 2 === 0) flatP(ctx, rect(cur[0], cur[1] - 15, 10, 20), SKY);
  } else if (i === 1) {   // a funnel in product analytics: fewer people at each step
    [280, 200, 140, 90].forEach((bw, r) => { const ry = y + 66 + r * 28, g = eo(seg(T, tc + r * 0.08, tc + r * 0.08 + 0.35));
      pill(ctx, WX7 + 28, ry + 4, 56, 10, GRAPH); flatP(ctx, rect(WX7 + 100, ry, bw * g, 18), r ? SKY : BLUE); });
  } else {   // questions people asked in a help channel
    [230, 180, 260].forEach((mw, m) => { const my = y + 82 + m * 34;
      popAt(ctx, pop(T, tc + 0.05 + m * 0.1), WX7 + 36, my, () => {
        ui(ctx, ellipse(WX7 + 36, my, 12, 12, 18), m === 1 ? FAR : SKY, 2, 2430 + m);
        pill(ctx, WX7 + 58, my - 11, 64, 8, GRAPH); pill(ctx, WX7 + 58, my + 2, mw, 9, RULE);
        text(ctx, '?', WX7 + 78 + mw, my + 11, { font: '600 24px Spartan', fill: BLUE, align: 'center' });
      }); });
  }
  ctx.restore();
}
function roadmap(ctx, T, tf, trm) {   // the board: drafted on "framing", inked in on "roadmap"
  const ud = eo(seg(T, tf + 0.45, tf + 0.95)), k = ss(seg(T, trm - 0.2, trm + 0.05));
  if (ud > 0 && k < 1) { ctx.save(); ctx.globalAlpha *= 1 - k;
    ink(ctx, closedRect(RM7.x, RM7.y, RM7.w, RM7.h), 2.2, { color: BLUE, upto: ud, taper: false, wob: 0.12, seed: 2500 });
    for (let c = 1; c < 3; c++) ink(ctx, [[rmX(c) - RM7.gap / 2, RM7.y + 60], [rmX(c) - RM7.gap / 2, RM7.y + RM7.h - 14]], 1.5, { color: BLUE, upto: ud, taper: false, wob: 0.12, seed: 2501 + c });
    ctx.restore(); }
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha *= k;
  win(ctx, RM7.x, RM7.y, RM7.w, RM7.h, { title: 'ROADMAP', seed: 2510 });
  ['NOW', 'NEXT', 'LATER'].forEach((l, c) => {
    mono(ctx, l, rmX(c) + RM7.cw / 2, RM7.y + 94, { px: 16, fill: c ? GRAPH : BLUE });
    if (c) hair(ctx, [[rmX(c) - RM7.gap / 2, RM7.y + 66], [rmX(c) - RM7.gap / 2, RM7.y + RM7.h - 16]], 1.4, RULE, 2511 + c);
  });
  ctx.restore();
}
function rmCard(ctx, x, y, w, c, hot, seed) {   // a card on the roadmap: a mark (by column), a title, a line of detail
  const h = RM7.ch;
  ui(ctx, rrect(x, y, w, h, 10), hot ? BLUE : PAPER, 2.2, seed);
  dotAt(ctx, x + 17, y + h / 2, 6, hot ? PAPER : [BLUE, SKY, RULE][c]);
  pill(ctx, x + 32, y + h / 2 - 9, w * 0.52, 8, hot ? PAPER : GRAPH);
  pill(ctx, x + 32, y + h / 2 + 4, w * 0.34, 7, hot ? SKY : RULE);
}
// a Collection: a curated data domain, with the finished look her team designed (a share button and a bookmark)
function collectionCard(ctx, T, x, y, s, filled, seed, fin) {
  domainCard(ctx, x, y, s, filled, seed);
  if (fin <= 0.001) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  popAt(ctx, fin, 133, 14, () => { ui(ctx, rrect(116, 6, 34, 16, 8), PAPER, 1.6, seed + 8);
    hair(ctx, [[126, 14], [139, 9.5]], 1.6, BLUE, seed + 9); hair(ctx, [[126, 14], [139, 18.5]], 1.6, BLUE, seed + 10);
    [[126, 14], [139, 9.5], [139, 18.5]].forEach(([a, b]) => dotAt(ctx, a, b, 2.6, BLUE)); });
  popAt(ctx, fin, DOM.w - 30, 0, () => ui(ctx, [[DOM.w - 40, -6], [DOM.w - 20, -6], [DOM.w - 20, 38], [DOM.w - 30, 29], [DOM.w - 40, 38]], PAPER, 2.2, seed + 11));
  ctx.restore();
}
function sCoach(ctx, T) {
  stage(ctx);
  const th = C('pc.hands'), tco = C('pc.coach'), tfr = C('pc.frame'), trm = C('pc.roadmap'), tex = C('ds.example'), t80 = C('ds.80'),
    tar = C('ds.architected'), tcol = C('ds.collections'), tdom = C('ds.domains'), tm = C('ds.team'), tdes = [0.35, 0.6, 0.85].map(d => tm + d);
  spot(ctx, 470, 300, 1);
  // the research and the roadmap step back on "One example", all but the card it picks
  const kb = gone(T, tex + 0.05, 0.35);
  if (kb > 0.001) { ctx.save(); ctx.globalAlpha *= kb;
    SRC7.forEach((_, i) => srcWin(ctx, T, i, tfr));
    roadmap(ctx, T, tfr, trm);
    ctx.restore(); }
  // what each window turns up flies onto the roadmap: one card to a column from each source
  for (let j = 0; j < 9; j++) {
    const i = Math.floor(j / 3), c = j % 3, lt = launch7(j), fl = eio(seg(T, lt, lt + 0.42));
    if (fl <= 0) continue;
    if (j === 0 && T >= tex) continue;   // the picked card is drawn below
    ctx.save(); ctx.globalAlpha *= kb;
    if (fl < 1) rmCard(ctx, lerp(WX7 + WW7 - 150, rmX(c), fl), lerp(WY7[i] + WH7 / 2 - RM7.ch / 2, rmY(i), fl) - Math.sin(Math.PI * fl) * 50, lerp(120, RM7.cw, fl), c, false, 2520 + j);
    else rmCard(ctx, rmX(c), rmY(i), RM7.cw, c, false, 2520 + j);
    ctx.restore();
  }
  // the picked card: the first in Now, from the SQL; it glides out, and on "architected" becomes three Collections
  if (T >= tex) {
    const g = eio(seg(T, tex + 0.1, tex + 0.6)), kp = gone(T, tar - 0.05, 0.15);
    if (kp > 0.001) { ctx.save(); ctx.globalAlpha *= kp; rmCard(ctx, lerp(rmX(0), COL7.x, g), lerp(rmY(0), COL7.ys[0] + 37, g), RM7.cw, 0, true, 2520); ctx.restore(); }
  }
  popAt(ctx, pop(T, t80 + 0.1) * gone(T, tm - 0.3, 0.25), 1010, 320, () => readout(ctx, T, -99, '80%', 'Reuse known sources', 1010, 320, { px: 50, lpx: 22, gap: 40 }));
  // eight in ten: ten queries, and eight of them fill in as going back to a source people already use
  for (let q = 0; q < 10; q++) {
    const qx = 1010 - 114 + (q % 5) * 48, qy = 400 + Math.floor(q / 5) * 48, kq = pop(T, t80 + 0.2 + q * 0.03) * gone(T, tm - 0.3, 0.25);
    if (kq > 0.001) popAt(ctx, kq, qx + 18, qy + 18, () => ui(ctx, rrect(qx, qy, 36, 36, 8), q < 8 && T >= t80 + 0.55 + q * 0.07 ? BLUE : PAPER, 2.2, 2600 + q));
  }
  popAt(ctx, pop(T, tcol), COL7.x + DOM.w / 2, 60, () => mono(ctx, 'COLLECTIONS', COL7.x + DOM.w / 2, 66, { px: 16, fill: GRAPH }));
  COL7.ys.forEach((cy, c) => {
    const k = pop(T, tar + c * 0.1); if (k <= 0) return;
    const filled = Math.round(3 * eo(seg(T, tdom - 0.25 + c * 0.1, tdom + 0.35 + c * 0.1)));
    popAt(ctx, k, COL7.x + DOM.w / 2, cy + DOM.h / 2, () => collectionCard(ctx, T, COL7.x, cy, 1, filled, 2460 + c * 10, pop(T, tdes[c] + 0.12)));
    const sp = seg(T, tdes[c] + 0.12, tdes[c] + 0.6);
    if (sp > 0 && sp < 1) [0, 1, 2].forEach(j => { const a = j * TAU / 3 + c; sparkle(ctx, COL7.x + DOM.w / 2 + Math.cos(a) * 130, cy + DOM.h / 2 + Math.sin(a) * 76, 12 * Math.sin(Math.PI * sp), { fill: BLUE }); });
  });
  // "my team": her designers come up through the traps, and each points to the Collection they finish
  // a rounder look stands them further apart (the widest gap before the curls), so a raised hand clears the next head
  // and the first stays clear of her desk; their leaders run straight up from the hand, then across, a drafter's
  // elbow, which passes above the heads to the right
  (cute() ? [885, 1135, 1415] : CREW7).forEach((x, i) => {
    const ti = tdes[i], P = { x, s: 0.7, view: 'front', face: T >= ti + 0.1 ? 'happy' : 'smile', look: T >= ti - 0.25 ? [5, -5] : [0, 0] };
    P.armF = keys(T, [[ti - 0.25, REST.front.F], [ti, ik(P, 'F', x + 70, 160)]]);
    if (T >= ti - 0.25) P.handF = 'point';
    fromTrap(ctx, T, tm - 0.05 + i * 0.09, i, P);
    const u = eo(seg(T, ti, ti + 0.2));   // a drafting leader from the raised hand to the Collection they finish
    if (u > 0) { const [hx, hy] = wrist(P, 'F', 30), tx = COL7.x - 8, ty = COL7.ys[i] + DOM.h / 2;
      if (cute()) dashed(ctx, [[hx, hy], [hx, ty], [tx, ty]], 1.8, 8, 7, 0, BLUE, u);
      else dashed(ctx, [[hx, hy], [lerp(hx, tx, u), lerp(hy, ty, u)]], 1.8, 8, 7, 0, BLUE); }
  });
  // her: on her riser, which sinks on "hands-on"; on "player-coach" her desk comes up through a trap, and she types
  const sink = eio(seg(T, th - 0.1, th + 0.45));
  if (!SET) riser(ctx, 1, 1, 330, 1, sink);
  const kt = ss(seg(T, tco - 0.25, tco - 0.05)) * gone(T, tco + 0.4, 0.2);
  if (kt > 0 && !SET) hair(ctx, [[567 - 190 * kt, FLOOR + 2], [567 + 190 * kt, FLOOR + 2]], 10, INK, 1025);
  const rise = back(seg(T, tco - 0.05, tco + 0.35), 1.2);
  if (rise > 0 && !SET) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, FLOOR + 1); ctx.clip(); ctx.translate(0, 340 * (1 - rise)); desk8(ctx); ctx.restore(); }
  const busy = (T > tco + 0.5 && T < C('pc.slack') + 0.6) || (T > tar - 0.3 && T < tar + 0.6);
  const P = typist(T, busy), bl = eio(seg(T, tco + 0.15, tco + 0.45));
  P.y = FLOOR - 120 * (1 - sink);
  if (bl < 1) {   // from her hands at rest to the keys
    const mix = (a, b) => ({ a1: lerp(a.a1, b.a1, bl), a2: lerp(a.a2, b.a2, bl) });
    P.armF = mix(REST.q.F, P.armF); P.armB = mix(REST.q.B, P.armB);
    if (bl < 0.5) { P.handF = 'open'; P.handB = 'open'; }
  }
  kanchi(ctx, T, P);
}

// 8. The agent, later. Still at her desk, she types as the three Collections from the scene before come in and slot
// into the agent's context, and its noisy answers settle into one clean answer. Her note, 1 Dec 2026: "just flow from
// this to say that collections later drove precision of the data agent. no need to inlcude i turned agnets precision
// since that soudns a bit abrupt, make it seem like the collections push is what made it easy to improve precision
// later". So the scene's first half, her tuning the agent's search precision from 11% to 81% on a projected laptop
// over a grid of a hundred results, is out (backup/film-before-film-copilot-1dec.js keeps it)
// the desk stands as high under her hands as before, whatever the look's height (512 for the drawing as it was)
const DESK = { x: 392, get y() { return 512 + 384 + rig().sh.q.F[1]; }, w: 350 };
const DOM = { x: 1110, w: 200, h: 120, ys: [168, 318, 468] }, AG = { x: 1350, y: 130, w: 510, h: 520 }, SLOTS = [1366, 1530, 1694], SLOT_Y = 194;
function desk8(ctx) {
  [408, 714].forEach((lx, i) => shape(ctx, rect(lx, DESK.y + 16, 14, FLOOR - DESK.y - 16), { fill: INK, line: 0, seed: 1500 + i, grain: 0, off: O0 }));
  hair(ctx, [[415, 706], [721, 706]], 6, INK, 1502);
  shape(ctx, rect(DESK.x, DESK.y, DESK.w, 18), { fill: BLUE, line: 3.2, seed: 1503, grain: 0.15 });
  ui(ctx, rrect(430, DESK.y - 14, 180, 14, 4), RULE, 2.8, 1504);                  // the laptop: its keyboard
  ui(ctx, [[594, DESK.y - 9], [612, DESK.y - 9], [588, DESK.y - 118], [570, DESK.y - 118]], GRAPH, 2.8, 1505);   // and its lid
}
function typist(T, busy) {   // her hands on the keys; on twos they peck while she types
  const P = { x: 330, dir: 1, s: 1 }, f = Math.floor(T * 12 + 1e-6);
  const dF = busy && f % 2 === 0 ? 8 : 0, dB = busy && f % 2 === 1 ? 8 : 0, jx = busy ? (hash(f >> 1, 1) - 0.5) * 18 : 0;
  P.armF = ik(P, 'F', 478 + jx, DESK.y - 14 - dF); P.handF = 'flat';
  P.armB = ik(P, 'B', 438, DESK.y - 11 - dB); P.handB = 'flat';
  return P;
}
function domainCard(ctx, x, y, s, filled, seed) {   // a curated data domain: a set of trusted tables
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  flatP(ctx, rrect(8, 8, DOM.w, DOM.h, 14), SKY);
  ui(ctx, rrect(0, 0, DOM.w, DOM.h, 14), PAPER, 3, seed);
  ctx.save(); path(ctx, rrect(0, 0, DOM.w, DOM.h, 14)); ctx.clip(); flatP(ctx, rect(0, 0, DOM.w, 28), BLUE); ctx.restore();
  ui(ctx, [[18, 6], [30, 10], [30, 18], [24, 23], [18, 18]].map(([a, b]) => [a - 4, b]), PAPER, 0, seed + 1);   // a shield
  pill(ctx, 40, 10, 70, 8, SKY);
  for (let r = 0; r < 3; r++) {
    const ry = 40 + r * 26;
    if (r < filled) { ui(ctx, rrect(14, ry, 16, 16, 4), FAR, 1.8, seed + 2 + r); pill(ctx, 40, ry + 3, [110, 90, 120][r], 10, GRAPH); }
    else ink(ctx, rrect(14, ry, 170, 16, 6), 1.6, { closed: true, color: RULE, taper: false, wob: 0, seed: seed + 6 + r });
  }
  ctx.restore();
}
function hourglass(ctx, x, y, T, t0, t1) {
  const flip = eio(seg(T, t0, t0 + 0.3)), drain = eio(seg(T, t0 + 0.3, t1 + 0.25));
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI * flip);
  const top = flip < 1 ? 1 : 1 - drain, bot = flip < 1 ? 0 : drain;
  const sand = (k, upper) => { if (k <= 0.01) return; const hh = 100 * k;
    shape(ctx, upper ? [[-62 * k, -8 - hh], [62 * k, -8 - hh], [0, -8]] : [[-66, 110], [66, 110], [0, 110 - hh]], { fill: BLUE, line: 0, grain: 0.1, off: O0 }); };
  // after the flip the full bulb is on top: draw the sand in screen terms
  if (flip >= 1) { ctx.rotate(-Math.PI); sand(top, true); sand(bot, false);
    if (drain > 0 && drain < 1) ink(ctx, [[0, -8], [0, 108]], 4, { color: BLUE, taper: false, seed: 1540 }); ctx.rotate(Math.PI); }
  else { sand(1, false); }
  ink(ctx, [[-78, -124], [-8, -10], [-8, 10], [-78, 124], [78, 124], [8, 10], [8, -10], [78, -124], [-78, -124]], 3.4, { color: INK, taper: false, seed: 1541 });
  shape(ctx, rrect(-96, -142, 192, 20, 6), { fill: BLUE, line: 3, seed: 1542, grain: 0.15 });
  shape(ctx, rrect(-96, 122, 192, 20, 6), { fill: BLUE, line: 3, seed: 1543, grain: 0.15 });
  ctx.restore();
}
// In the scroll story this scene is the whole of the Collections' slide since 4 Dec 2026 (her note: "we can remove
// the part which says my team designed the experience but instead say that i architected collections which in turn was
// instrumental in improving accuracy ... also remove those visuals and combine these to be one slide"). The story
// passes its own times, o: t80, the 80% and its ten queries (at x80, y80), which stay; tc, the Collections come up;
// tfill, their rows fill in; ta, the agent's window; ttr, they slot into its context; t99, its accuracy. The film and
// the runner pass nothing and draw it at the film's cues, as before.
function reuse80(ctx, T, t80, x, y) {   // eight in ten: ten queries, eight of them going back to a source people already use
  popAt(ctx, pop(T, t80 + 0.1), x, y, () => readout(ctx, T, -99, '80%', 'Reuse known sources', x, y, { px: 50, lpx: 22, gap: 40 }));
  for (let q = 0; q < 10; q++) {
    const qx = x - 114 + (q % 5) * 48, qy = y + 80 + Math.floor(q / 5) * 48, kq = pop(T, t80 + 0.2 + q * 0.03);
    if (kq > 0.001) popAt(ctx, kq, qx + 18, qy + 18, () => ui(ctx, rrect(qx, qy, 36, 36, 8), q < 8 && T >= t80 + 0.55 + q * 0.07 ? BLUE : PAPER, 2.2, 2600 + q));
  }
}
function s8(ctx, T, o) {
  stage(ctx);
  const f = Math.floor(T * 12 + 1e-6), tc = o ? o.tc : C('s8.collections') + 0.35, ta = o ? o.ta : tc + 0.15,
    ttr = o ? o.ttr : C('s8.trusted'), t99 = o ? o.t99 : C('s8.improve');
  spot(ctx, 470, 300, 1);
  // in the film the agent and its Collections stand nearer her desk, where her tuning stood until 1 Dec 2026 (the
  // runner and the scroll story draw this scene as a set, at its old place)
  ctx.save(); if (!SET) ctx.translate(-260, 0);
  if (o && o.t80 != null) reuse80(ctx, T, o.t80, o.x80, o.y80);
  // ---- the agent: its context slots, a question, and answers that are noise until it has trusted context
  const ka = pop(T, ta, 0.3);
  if (ka > 0) popAt(ctx, ka, AG.x + AG.w / 2, AG.y + AG.h / 2, () => {
    win(ctx, AG.x, AG.y, AG.w, AG.h, { title: 'AI AGENT', seed: 1570 });
    sparkle(ctx, AG.x + AG.w - 168, AG.y + 25, 11, { fill: BLUE });
    SLOTS.forEach((sx, c) => ink(ctx, rrect(sx, SLOT_Y, DOM.w * 0.7, DOM.h * 0.7, 10), 2, { closed: true, color: GRAPH, taper: false, wob: 0, seed: 1571 + c, breaks: 0.5 }));
    ui(ctx, rrect(AG.x + AG.w - 270, 300, 250, 50, 25), SKY, 2.4, 1575);
    pill(ctx, AG.x + AG.w - 246, 315, 130, 9, BLUE); pill(ctx, AG.x + AG.w - 246, 330, 90, 8, BLUE);
    const calm = ss(seg(T, ttr + 0.6, ttr + 1.5)), ax = AG.x + 24, ay = 372, aw = AG.w - 48, ah = 256;
    ctx.save(); path(ctx, rect(ax, ay, aw, ah)); ctx.clip();
    if (calm < 1) for (let i = 0; i < 90; i++) {   // noisy answers: shards that jitter on twos
      const x = ax + hash(i, 1) * aw + (hash(f, i, 2) - 0.5) * 30, y = ay + hash(i, 3) * ah + (hash(f, i, 4) - 0.5) * 30, s = 5 + hash(i, 5) * 10;
      if (hash(f, i) < 0.3) continue;
      ctx.save(); ctx.globalAlpha *= 1 - calm;
      shape(ctx, xform([[0, -s], [s * 0.8, s * 0.6], [-s * 0.7, s * 0.5]], x, y, hash(i, 6) * TAU + f * 0.3), { fill: [GRAPH, RULE, BLUE, SKY][i % 4], line: 0, grain: 0, off: O0 });
      ctx.restore();
    }
    const kc = pop(T, ttr + 1.2, 0.3);   // one clean answer: a table that fits, with its rows and a check
    if (kc > 0) popAt(ctx, kc, ax + aw / 2, ay + ah / 2, () => {
      ui(ctx, rrect(ax + 4, ay + 8, aw - 8, ah - 24, 14), PAPER, 2.8, 1580);
      flatP(ctx, rect(ax + 20, ay + 26, 30, 30), FAR); hair(ctx, [[ax + 20, ay + 36], [ax + 50, ay + 36]], 2, BLUE, 1581);
      pill(ctx, ax + 64, ay + 30, 190, 14, BLUE); ui(ctx, ellipse(ax + 280, ay + 37, 12, 12, 18), BLUE, 2, 1582, BLUE);
      hair(ctx, [[ax + 274, ay + 37], [ax + 279, ay + 42], [ax + 287, ay + 32]], 2.6, PAPER, 1583);
      pill(ctx, ax + 64, ay + 54, 300, 9, RULE);
      for (let r = 0; r < 4; r++) { const ry = ay + 98 + r * 40; hair(ctx, [[ax + 20, ry - 14], [ax + aw - 24, ry - 14]], 1.4, RULE, 1584 + r);
        pill(ctx, ax + 24, ry, 110, 10, GRAPH); pill(ctx, ax + 160, ry, [160, 120, 190, 90][r], 10, RULE); }
    });
    ctx.restore();
  });
  // ---- the three Collections her team designed come in, then slot into the agent's context on "trusted"
  // (drawn over the agent's window, so they land in its slots and stay there)
  const flyIn = eio(seg(T, ttr + 0.1, ttr + 0.65));
  DOM.ys.forEach((dy, c) => {
    const k = pop(T, tc + c * 0.1); if (k <= 0) return;
    const x = lerp(DOM.x, SLOTS[c], flyIn), y = lerp(dy, SLOT_Y, flyIn) - Math.sin(Math.PI * flyIn) * 70, s = lerp(1, 0.7, flyIn);
    // the story's: each comes up empty and its rows fill in, as she curates it
    const rows = o && o.tfill != null ? Math.min([3, 2, 3][c], Math.round(3 * eo(seg(T, o.tfill + c * 0.12, o.tfill + 0.6 + c * 0.12)))) : [3, 2, 3][c];
    popAt(ctx, k, x + DOM.w * s / 2, y + DOM.h * s / 2, () => collectionCard(ctx, T, x, y, s, rows, 1550 + c * 10, 1));
  });
  popAt(ctx, pop(T, tc) * gone(T, ttr + 0.1, 0.2), DOM.x + DOM.w / 2, 130, () => mono(ctx, 'COLLECTIONS', DOM.x + DOM.w / 2, 136, { px: 16, fill: GRAPH }));
  readout(ctx, T, t99, '99%+', 'Answer accuracy', AG.x + AG.w / 2, AG.y + AG.h + 66, { px: 50, lpx: 22, gap: 38 });
  ctx.restore();
  // ---- her, at the desk, typing as the Collections go in
  const busy = T > ttr - 0.3 && T < ttr + 0.4;
  if (!SET) desk8(ctx);
  kanchi(ctx, T, typist(T, busy));
}

// 9. What's next: the whole stage folds in to her; three plumb lines drop beside her, each with a picture of what
// she brings. No name at the close (her note, 20 Nov 2026: "remove my name from last slide"); "Systems thinking"
// takes the place of her "systems comfort" ("Also maybe mention systems thinking ... somewhere?")
const PLUMB = [['Systems thinking', 1130, 's9.systems', 'systems'], ['Problem framing', 1430, 's9.problem', 'framing'], ['People growth', 1730, 's9.people', 'growth']];
const TOP9 = 170, YB9 = 358, CB9 = 504;   // also CB9: the cards' centre   // the drafting rule the plumb lines hang from; where the bobs settle
function plumb(ctx, T, t0, x, lab, pic, seed) {
  const u = eo(seg(T, t0 - 0.2, t0 + 0.15)); if (u <= 0) return;
  const tau = Math.max(0, T - t0 - 0.15), sw = 0.09 * Math.exp(-3.5 * tau) * Math.sin(9 * tau);
  const y = lerp(TOP9 + 50, YB9, u), bx = x + Math.sin(sw) * (y - TOP9), by = y;
  ink(ctx, [[x, TOP9], [bx, by - 44]], 2.2, { color: BLUE, taper: false, wob: 0, seed });
  shape(ctx, xform([[0, -50], [22, -34], [15, 4], [0, 44], [-15, 4], [-22, -34]], bx, by, -sw), { fill: SKY, line: 3.2, seed: seed + 1, grain: 0.06 });
  shape(ctx, xform([[0, -50], [22, -34], [-22, -34]], bx, by, -sw), { fill: BLUE, line: 0, seed: seed + 2, grain: 0, off: O0 });
  popAt(ctx, pop(T, t0 + 0.2), x, CB9, () => { ui(ctx, rrect(x - 62, CB9 - 62, 124, 124, 18), PAPER, 2.8, seed + 3); icon(ctx, x, CB9, 1.5, PIC[pic], T); });
  popAt(ctx, pop(T, t0 + 0.1), x, CB9 + 108, () => label(ctx, lab, x, CB9 + 118, { px: 28 }));
}
function s9(ctx, T) {
  stage(ctx);
  const t0 = st(9), on = ss(seg(T, t0 + 0.4, t0 + 0.6));
  spot(ctx, 620, 240, on);
  if (T >= t0 + 0.45) kanchi(ctx, T, { x: 620, view: 'front', s: 1.04 });
  // on "Next" a drafting rule draws across the top, the line the three plumb lines will hang from
  const tnx = C('s9.next'), un = eo(seg(T, tnx, tnx + 0.6));
  if (un > 0) {
    ink(ctx, [[1000, TOP9], [lerp(1000, 1860, un), TOP9]], 2.2, { color: BLUE, taper: false, wob: 0.1, seed: 1230 });
    ink(ctx, [[1000, TOP9 - 16], [1000, TOP9 + 16]], 2.2, { color: BLUE, taper: false, seed: 1231 });
    if (un >= 1) ink(ctx, [[1860, TOP9 - 16], [1860, TOP9 + 16]], 2.2, { color: BLUE, taper: false, seed: 1232 });
  }
  PLUMB.forEach(([l, x, cue, pic], i) => plumb(ctx, T, C(cue), x, l, pic, 1200 + i * 5));
}

// ================================================================ cutting the scenes together
const SCENES = [s1, s2, s3, s4, s5, sLead, s6w, sCoach, s8, s9];
// how each scene comes in: a cut, a whip-pan, a stage curtain, or (the last) the whole frame folding in like paper
const TR = [null, 'cut', 'whip', 'cut', 'curtain', 'cut', 'cut', 'curtain', 'cut', 'fold'];
const sceneAt = t => { let i = 0; while (i < S.length - 1 && t >= st(i + 1)) i++; return i; };
function drawScene(ctx, i, T) { ctx.save(); SCENES[i](ctx, T); ctx.restore(); }
function curtains(ctx, k) {   // two Ledger Blue stage curtains, k 0 open .. 1 shut
  if (k <= 0) return;
  const c = eio(k), half = W / 2 * c + 4;
  for (const side of [0, 1]) {
    const x0 = side ? W - half : 0;
    plane(ctx, rect(x0, -10, half, H + 20), BLUE, { grain: 0.3 });
    for (let x = x0 + 34; x < x0 + half - 10; x += 58) ink(ctx, [[x, -10], [x + 6, H / 2], [x, H + 10]], 4, { color: INK, taper: false, wob: 0.2, seed: 1300 + Math.round(x) });
    ink(ctx, [[side ? x0 : x0 + half, -10], [side ? x0 : x0 + half, H + 10]], 6, { color: INK, taper: false, seed: 1305 + side });
  }
}
let FOLD = null, FOLD_T = -1;
function fold(ctx, i, t) {   // the last frame before, in four quarters, folds in toward her like paper
  const t0 = st(i) - 1e-3;
  if (!FOLD) FOLD = new OffscreenCanvas(W, H);
  if (FOLD_T !== t0) { const g = FOLD.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); if (!CLEAR) { g.fillStyle = PAPER; g.fillRect(0, 0, W, H); } drawScene(g, i - 1, t0); FOLD_T = t0; }
  drawScene(ctx, i, t);
  const u = eio(seg(t, st(i), st(i) + 0.55)), fx = 620, fy = 470;
  if (u >= 1) return;
  for (let q = 0; q < 4; q++) {
    const sx = q % 2 ? W / 2 : 0, sy = q < 2 ? 0 : H / 2, k = 1 - u, rot = (q % 2 ? 1 : -1) * (q < 2 ? 1 : -1) * 0.35 * u;
    ctx.save(); ctx.translate(lerp(W / 2, fx, u), lerp(H / 2, fy, u)); ctx.rotate(rot); ctx.scale(k * Math.cos(u * 1.2), k); ctx.translate(-W / 2, -H / 2);
    ctx.drawImage(FOLD, sx, sy, W / 2, H / 2, sx, sy, W / 2, H / 2);
    ink(ctx, rect(sx, sy, W / 2, H / 2), 4, { closed: true, color: BLUE, taper: false, seed: 1310 + q });
    ctx.restore();
  }
}
function finish(ctx) {   // neutral print grain over everything; no tint, no vignette
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (CLEAR) {   // the page brings its own grain; here the frame's sides and top only fade out
    if (!FEATHER) {
      FEATHER = new OffscreenCanvas(W, H); const m = FEATHER.getContext('2d'), fx = 120, fy = 44;   // fy: above the stations line's label (y 50)
      const gx = m.createLinearGradient(0, 0, W, 0);
      gx.addColorStop(0, 'rgba(0,0,0,0)'); gx.addColorStop(fx / W, '#000'); gx.addColorStop(1 - fx / W, '#000'); gx.addColorStop(1, 'rgba(0,0,0,0)');
      m.fillStyle = gx; m.fillRect(0, 0, W, H);
      const gy = m.createLinearGradient(0, 0, 0, fy); gy.addColorStop(0, 'rgba(0,0,0,0)'); gy.addColorStop(1, '#000');
      m.globalCompositeOperation = 'destination-in'; m.fillStyle = gy; m.fillRect(0, 0, W, H);   // the whole frame: destination-in clears whatever it does not cover
    }
    ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(FEATHER, 0, 0);
  } else { ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.12; ctx.fillStyle = pat(ctx, 'pf'); ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}
let FEATHER = null;
// once the last caption has gone: the prompt, and a chevron that bobs until the film stops, then rests
function scrollCue(ctx, T) {
  if (NO_SCROLL) return;
  const t0 = CAPS[CAPS.length - 1][1] + 0.1, k = pop(T, t0, 0.3); if (k <= 0) return;
  const px = Math.round(34 * CAP), y = H - 60 - 42 * CAP, cx = W / 2;
  const bob = 7 * CAP * Math.sin(TAU * 1.25 * Math.max(0, T - t0 - 0.3)) * (1 - ss(seg(T, DUR - 0.5, DUR)));
  popAt(ctx, k, cx, y, () => {
    text(ctx, SCROLL, cx, y, { font: `600 ${px}px Mulish`, fill: INK, align: 'center' });
    const cy = y + 22 * CAP + Math.max(0, bob);
    hair(ctx, [[cx - 19 * CAP, cy], [cx, cy + 17 * CAP], [cx + 19 * CAP, cy]], 4.6 * CAP, BLUE, 1330);
  });
}
export function render(ctx, T) {
  T = clamp(T, 0, DUR);
  FROZEN = T >= HOLD;
  const t = FROZEN ? HOLD : T;
  setClock(GAME && GAME.boil != null ? GAME.boil : t);
  ctx.clearRect(0, 0, W, H);
  if (!CLEAR) { ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H); }
  const i = sceneAt(t), n = i + 1 < S.length ? i + 1 : -1;
  if (CLEAR && i > 0 && TR[i] === 'curtain' && t < st(i) + 0.4) {   // on a clear ground there is no stage to hang curtains from: a short dissolve
    const u = ss(seg(t, st(i), st(i) + 0.4));
    ctx.save(); ctx.globalAlpha = 1 - u; drawScene(ctx, i - 1, st(i) - 1e-3); ctx.restore();
    ctx.save(); ctx.globalAlpha = u; drawScene(ctx, i, t); ctx.restore();
  }
  else if (!CLEAR && n > 0 && TR[n] === 'curtain' && t >= st(n) - 0.3) { drawScene(ctx, i, t); curtains(ctx, seg(t, st(n) - 0.3, st(n))); }
  else if (!CLEAR && i > 0 && TR[i] === 'curtain' && t < st(i) + 0.3) { drawScene(ctx, i, t); curtains(ctx, 1 - seg(t, st(i), st(i) + 0.3)); }
  else if (n > 0 && TR[n] === 'whip' && t >= st(n) - 0.16) {
    const u = seg(t, st(n) - 0.16, st(n) + 0.16); ctx.save(); ctx.translate(-eio(u) * 1100, 0); drawScene(ctx, i, t); ctx.restore(); streaks(ctx, u, 1320); }
  else if (i > 0 && TR[i] === 'whip' && t < st(i) + 0.16) {
    const u = seg(t, st(i) - 0.16, st(i) + 0.16); ctx.save(); ctx.translate((1 - eio(u)) * 1100, 0); drawScene(ctx, i, t); ctx.restore(); streaks(ctx, u, 1320); }
  else if (TR[i] === 'fold' && t < st(i) + 0.55) fold(ctx, i, t);
  else drawScene(ctx, i, t);
  finish(ctx);
  if (GAME && GAME.prompt) promptCard(ctx); else caption(ctx, t);
  scrollCue(ctx, T);
}
// reduced motion and the poster: the last frame, her under the three plumb lines, and the scroll prompt
export const STILL = DUR;
// For the game (main.js): every caption's [start, end, words], where each part (scene) starts, and where the game ends,
// a moment after the picture comes to rest
export const CAPTIONS = CAPS;
export const PARTS = S.map(s => s[0]);
export const END = Math.min(DUR, HOLD + 0.35);
// Her figure alone on a clear canvas, for the homepage version's opening (tools/figure.mjs, 20 Nov 2026: "keep the
// figure thats in the video on load, and when the name moves up, the figure jumps down and moves into the video").
// 'stand' is her pose and place in the film's first frame, so the page can hand her over to the film without a seam;
// 'leap' is the same figure in the air, arms up and beaming. Neither has the floor shadow: the page draws that
// (FIGURE_SHADOW, in stage units) where she takes off and lands.
export const FIGURE_SHADOW = { cx: S1X + 6, cy: FLOOR + 2, rx: 92, ry: 11 };
export function renderFigure(ctx, pose) {
  setClock(0); FROZEN = true;
  const P = { x: S1X };
  if (pose === 'leap') { P.armF = ik(P, 'F', S1X + 190, FLOOR - 600); P.armB = ik(P, 'B', S1X - 150, FLOOR - 610); }
  drawOwner(ctx, { view: 'q', y: FLOOR, blink: 0, shadow: false, full: true, ...P, face: pose === 'leap' ? 'happy' : 'smile' }, 0);
  FROZEN = false;
}

// For the runner (run.js, 24 Nov 2026: "anyway we can make this continuous and interactive? Like the dino game that
// shows up when chrome is offline,"): the film's own parts, so the run is drawn in the same hand and on the same clock
export { INK, PAPER, BLUE, SKY, FAR, MARGIN, RULE, GRAPH, SKIN, FLOOR, S, CAPS, C, st, tw, pop, gone, label, mono, figureText, popAt,
  readout, ui, flatP, knock, pill, dotAt, hair, closedRect, win, icon, PIC, spot, drafting, streaks, caption, cardBox, cardFace,
  keycap, talking, ik, wrist, keys, REST, designer, finish, FLOW, ROLES, VERBS, cable, database, glyph, flapBoard, JAVA, brace,
  wireframe, flat, hciApp, hciTap, television, productCard, P4, C4 };
// and for the vertical story (story.js, 1 Dec 2026), which sets each caption card where it likes
export { layout, drawLayout, crate };
export const isClear = () => CLEAR;
// the later scenes and her risers, for the runner's sets
export { s5, sLead, s6w, sCoach, s8, s9, riser, lock };
export const capScale = () => CAP;
