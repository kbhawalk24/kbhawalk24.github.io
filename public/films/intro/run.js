// The intro film as a runner. Her note, 24 Nov 2026: "anyway we can make this continuous and interactive? Like the
// dino game that shows up when chrome is offline," and the plan she approved ("Yes, build it"). One unbroken run:
// her chibi runs on her own at the left, the floor rolls by under her, and the stage carries each part of the story
// past her as a set, with its caption at the foot as in the film. Space, the up arrow, a click or a tap makes her
// jump. The hurdles are the problems in her script, and clearing one shows its result. There is no game over: a bump
// tips the hurdle over and she keeps running, and a small counter shows the hurdles cleared. The run keeps the film's
// clock, so every caption keeps its words and its reading pace. It borrows the offline game's idea, not its look:
// everything is drawn in the film's hand and its nine colours.
// It runs the whole film (25 Nov 2026, her note: "build the rest"), from "Hi" to the three plumb lines of the close,
// where she stops and the run can start again. Her two promotions are risers she hops up and runs on, as she stands on
// hers in the film, until "hands-on", where they sink into the stage.
import { ink, shape, text, measure, sparkle, star, hash, ellipse, rrect, rect, path, clamp, lerp, seg, ss, eo, eio, back,
  twos, TAU, dashed, setClock } from './engine/toon.js';
import { drawOwner, legDepth, rig } from './engine/chars.js';
import { W, H, FLOOR, INK, PAPER, BLUE, SKY, RULE, GRAPH, CAPS, C, st, tw, pop, popAt, label, mono, ui, flatP, pill, hair,
  closedRect, icon, PIC, drafting, caption, cardBox, cardFace, tallestCard, keycap, talking, finish, isClear, capScale, FLOW,
  ROLES, VERBS, cable, database, glyph, flapBoard, JAVA, brace, wireframe, flat, television, productCard, P4, C4,
  asSet, s5, sLead, s6w, sCoach, s8, s9 } from './film.js';

const RX = 320, RS = 0.62;             // where she runs, and how big she is drawn
const V = 520;                         // the floor's speed, in pixels a second
const JD = 0.78, JH = 260;             // a jump: how long it lasts, and how high her feet go
const CYCLE = 0.5;                     // two strides: six drawings, on twos like the film
const PAN = 0.8;                       // the stage carries one set out and the next one in
const STOP = 0.7;                      // at the end she slows to a stop over this long
export const RUN_START = 0.45;         // the title: her standing at the start, before "Hi"
// the end: once the last caption has gone and the last plumb line has its card
export const RUN_END = Math.max(CAPS[CAPS.length - 1][1] + 0.15, C('s9.people') + 0.7);

// The hurdles: the problems in her script, each timed to reach her as its caption says what changed. w and h are
// what she has to clear (a little less than the drawing, so a near miss counts).
const HURDLES = [
  // "When I joined in 2021, that took about 45 days. When I left, it took seconds." The tangle of hand-offs, as a knot
  // of cable; cleared, it pulls taut, as the cables in the set behind her do
  { kind: 'knot', t: C('s2.snap'), w: 120, h: 96 },
  // "...three TV analytics products that brought in over $20M, and that's where data became my problem space."
  // Noisy TV data, as a block of static; cleared, it turns into a signal, and the beam behind her fires
  { kind: 'static', t: C('s4.beam') - 0.04, w: 112, h: 110 },
  // "...I designed our data catalog from scratch, retiring a costly commercial tool within two years": the tool, as the
  // film's padlocked crate on casters, made small; cleared, a trap opens under it and it drops through the floor, and
  // the catalog behind her inks in
  { kind: 'crate', t: C('s5.retire'), w: 140, h: 112 },
  // "...cut decryption access from 9 days to 3,": the film's padlock, on her risers; cleared, its dial spins and it
  // opens, as the lock in the set behind her does
  { kind: 'lock', t: C('s6.decrypt'), w: 92, h: 122 },
  // "Later, Collections gave our next data agent the trusted context that made its precision easy to improve.": a
  // screen of a hundred search results, a few of them relevant (blue); cleared, most are, as the Collections in the set
  // behind her settle the agent's answers. (Until 1 Dec 2026 it was timed to her tuning sentence, "...from 11% to 81%",
  // which is out of the film: "no need to inlcude i turned agnets precision since that soudns a bit abrupt".)
  { kind: 'results', t: C('s8.improve'), w: 124, h: 124 },
].filter(h => h.t < RUN_END);
const feet = (R, T) => { const u = (T - R.j0) / JD; return u >= 0 && u < 1 ? JH * 4 * u * (1 - u) : 0; };

// Her risers. On "Principal" and on "Design Manager" the floor steps up under her, a Ledger Blue riser named on its
// face as hers is in the film, and she hops up it; she runs on at that height through what she led and the team's wins,
// and on "hands-on" both sink into the stage and she rides them down, as she does in the film. How high the floor is
// goes with the point of it: tau, the film time at which that point reaches her.
const STEP = 38;                                                  // each riser: hers in the film, at her size here
const STEPS = [['PRINCIPAL', C('ld.principal')], ['DESIGN MANAGER', C('ld.manager')]];
const SINK = [C('pc.hands') - 0.1, C('pc.hands') + 0.45];
const sinkK = T => eio(seg(T, SINK[0], SINK[1]));
const ground = (tau, T) => STEP * STEPS.filter(([, t]) => tau >= t).length * (1 - sinkK(T));
// under her: the same, eased over the moment she hops up each riser; and the hop itself, 0..1..0
const herGround = T => STEP * STEPS.reduce((a, [, t]) => a + eio(seg(T, t - 0.02, t + 0.16)), 0) * (1 - sinkK(T));
const stepHop = T => Math.max(0, ...STEPS.map(([, t]) => { const u = seg(T, t - 0.1, t + 0.22); return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0; }));

// ---------------------------------------------------------------- the game: its state, its input, its clock
// R.phase: 'title' (her standing at the start, the card says how to start), 'run', 'end' (she stops; the card offers a rerun).
// R.T is the film's clock: it runs only while she runs, so the captions keep the film's timing.
export function createRun(o = {}) {
  const R = { phase: 'title', T: RUN_START, j0: -9, queued: false, out: HURDLES.map(() => null), bumpAt: -9, startAt: -1e9,
    endAt: 0, shownAt: 0, idleAt: 0, auto: !!o.auto, touch: !!o.touch, autoJ: HURDLES.map(() => false), hurdles: HURDLES.length };
  const reset = now => {
    Object.assign(R, { phase: 'run', T: RUN_START, j0: -9, queued: false, out: HURDLES.map(() => null), bumpAt: -9, startAt: now,
      autoJ: HURDLES.map(() => false) });
  };
  const jump = () => {
    if (R.T - R.j0 >= JD) R.j0 = R.T;
    else if (R.T > R.j0 + JD - 0.16) R.queued = true;   // pressed just before she lands: she jumps again as she lands
  };
  R.press = now => {
    R.idleAt = now;
    if (R.phase === 'title') reset(now);
    else if (R.phase === 'end') { if (now - R.endAt > 900) reset(now); }   // a late jump does not restart it at once
    else jump();
  };
  R.step = (dt, now) => {
    if (R.phase !== 'run') return;
    R.T = Math.min(RUN_END, R.T + dt);
    if (R.queued && R.T >= R.j0 + JD) { R.queued = false; R.j0 = R.T; }
    if (R.auto) HURDLES.forEach((h, i) => { if (!R.autoJ[i] && R.T >= h.t - JD / 2) { R.autoJ[i] = true; jump(); } });
    HURDLES.forEach((h, i) => {   // a hurdle is cleared if her feet stay above it while it passes under her
      if (R.out[i]) return;
      const half = (h.w * 0.36 + 22) / V;
      if (R.T >= h.t - half && R.T <= h.t + half && feet(R, R.T) < h.h * 0.7) { R.out[i] = { r: 'bump', at: R.T }; R.bumpAt = R.T; }
      else if (R.T > h.t + half) R.out[i] = { r: 'clear', at: h.t };
    });
    if (R.T >= RUN_END) { R.phase = 'end'; R.endAt = now; R.idleAt = now; }
  };
  R.cleared = () => R.out.filter(x => x && x.r === 'clear').length;
  // a still, for checking: the run up to film time t, jumping by itself (or, with auto false, never)
  R.simulate = (t, now, auto = true) => {
    reset(-1e9); R.auto = auto;
    while (R.phase === 'run' && R.T < t) R.step(1 / 60, now);
    if (R.phase === 'end') R.endAt = now - 3000;
  };
  R.draw = (ctx, now) => draw(ctx, R, now);
  return R;
}

// ---------------------------------------------------------------- drawing a frame
function draw(ctx, R, now) {
  const T = R.T, live = R.phase === 'run', endT = R.phase === 'end' ? (now - R.endAt) / 1000 : 0;
  setClock(live ? T : now / 1000);   // while she waits, the drawing boils on the real clock, as the film's held frames do
  const ran = R.phase === 'title' ? 0 : R.phase === 'run' ? T - RUN_START
    : RUN_END - RUN_START + (endT < STOP ? endT - endT * endT / (2 * STOP) : STOP / 2);   // seconds run, with the slow-down
  ctx.clearRect(0, 0, W, H);
  if (!isClear()) { ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H); grid(ctx, -ran * V * 0.2 - W * pans(T)); }
  // the stage, drawn smaller from the top on a small screen (stageScale); span is how far a set travels to leave it
  const ks = stageScale(ctx), span = W / 2 + W / (2 * ks);
  ctx.save();
  if (ks < 1) { ctx.translate(W / 2, 0); ctx.scale(ks, ks); ctx.translate(-W / 2, 0); }
  sets(ctx, T, span);
  floorLine(ctx, ran * V, span);
  if (R.phase === 'run') risers(ctx, T, span);
  // no spotlights in the runner (her note, 25 Nov 2026: "remove the spotlight"): she stands and runs on the bare floor
  hurdles(ctx, R, T, span);
  if (live && R.cleared() === 0) hint(ctx, R, T, ks);
  her(ctx, R, T, now, endT, ran);
  if (live) HURDLES.forEach((h, i) => { const o = R.out[i]; if (o && o.r === 'clear') burst(ctx, RX, FLOOR - 170 - feet(R, T) - herGround(T), T - o.at); });
  ctx.restore();
  finish(ctx);
  counter(ctx, R, T);
  if (live) caption(ctx, T);
  else if (R.phase === 'title') prompt(ctx, R, (now - R.shownAt) / 1000);
  else if (endT > STOP + 0.5) prompt(ctx, R, endT - STOP - 0.5);
}

// On a small screen the captions are drawn larger so they stay readable, and their card would cover the floor she runs
// on and the hurdles coming in. Then the stage is drawn a little smaller, from the top, so the floor clears the tallest
// card this run shows. On a wide screen it is 1, and nothing changes.
let K = 1, kAt = -1;
function stageScale(ctx) {
  const c = capScale(); if (c === kAt) return K;
  kAt = c; K = Math.min(1, (tallestCard(ctx, RUN_START, RUN_END).y - 40) / FLOOR);
  return K;
}

// the back wall's blueprint grid (the white stage only): it drifts with the run and moves on with each set
function grid(ctx, gx) {
  const step = 96, ox = ((gx % step) + step) % step;
  ctx.save(); ctx.strokeStyle = SKY; ctx.lineWidth = 1.2; ctx.beginPath();
  for (let x = ox; x <= W; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
  for (let y = 22; y <= H; y += step) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
  ctx.stroke(); ctx.restore();
}
// the floor as a drafting rule: an ink line with ticks, a long one every fifth, that run by under her
function floorLine(ctx, x0, span = W) {
  const xa = W - span - 10, xb = span + 10;   // edge to edge of the stage, however small it is drawn
  ink(ctx, [[xa, FLOOR], [xb, FLOOR]], 3.2, { color: INK, seed: 11, taper: false, wob: 0.1 });
  const step = 48;
  ctx.save(); ctx.fillStyle = BLUE;
  for (let n = Math.floor((x0 + xa) / step); n * step - x0 <= xb + step; n++) { const x = n * step - x0; ctx.fillRect(x - 1.2, FLOOR + 9, 2.4, n % 5 === 0 ? 20 : 9); }
  ctx.restore();
}

// ---------------------------------------------------------------- the sets, carried past her one after another
export const SETS = [r1, r2, r3, r4, r5, r6, r7, r8, r9, r10];   // also the levels of the vertical story (story.js)
const pans = T => { let n = 0; for (let i = 1; i < SETS.length; i++) n += eio(seg(T, st(i) - PAN / 2, st(i) + PAN / 2)); return n; };
function sets(ctx, T, span = W) {
  SETS.forEach((f, i) => {
    const b = i + 1 < SETS.length ? st(i + 1) : Infinity;
    let dx = 0;
    if (i > 0 && T < st(i) + PAN / 2) dx = span * (1 - eio(seg(T, st(i) - PAN / 2, st(i) + PAN / 2)));
    if (T > b - PAN / 2) dx = -span * eio(seg(T, b - PAN / 2, b + PAN / 2));
    if (Math.abs(dx) >= span - 1) return;
    ctx.save(); ctx.translate(dx, 0); f(ctx, Math.min(T, b - 1e-3)); ctx.restore();
  });
}

// 1. Who I am: the blueprint of a data platform drafts itself and inks in (events, pipelines, the lake, the catalog,
// the agent), and on "Intuit's" its title lands over it, as in the film, set higher so the floor stays clear
function r1(ctx, T) {
  const tn = C('s1.intuit'), tb = C('s1.builds'), Y = 420;
  const cons = [[[880, Y], [1860, Y]], ...FLOW.map(([, x]) => [[x, Y - 92], [x, Y + 92]]), ...FLOW.map(([, x]) => closedRect(x - 66, Y - 66, 132, 132))];
  drafting(ctx, T, tb - 0.95, cons, { gap: 0.05, d: 0.4, w: 1.6, seed: 300 });
  const kf = ss(seg(T, tb + 0.6, tb + 0.9));
  if (kf > 0) {
    ctx.save(); ctx.globalAlpha *= kf;
    hair(ctx, [[960, Y], [1780, Y]], 14, SKY, 310);
    dashed(ctx, [[960, Y], [1780, Y]], 6, 10, 14, -tw(T) * 150, BLUE);
    for (let i = 0; i < FLOW.length - 1; i++) { const ax = (FLOW[i][1] + FLOW[i + 1][1]) / 2 + 6; flatP(ctx, [[ax - 9, Y - 13], [ax + 9, Y], [ax - 9, Y + 13]], BLUE); }
    ctx.restore();
  }
  FLOW.forEach(([lab, x, pic], i) => {
    const k = pop(T, tb - 0.25 + i * 0.2, 0.26);
    popAt(ctx, k, x, Y, () => { ui(ctx, rrect(x - 66, Y - 66, 132, 132, 22), PAPER, 3, 320 + i); icon(ctx, x, Y, 1.6, PIC[pic], T); });
    popAt(ctx, k, x, Y + 98, () => mono(ctx, lab, x, Y + 106, { px: 18, track: 2 }));
  });
  popAt(ctx, pop(T, tn, 0.3), 1370, 176, () => text(ctx, "Intuit's data platform", 1370, 198, { font: '600 64px Spartan', fill: INK, plate: SKY, off: [4, 4], align: 'center' }));
  const ur = eo(seg(T, tn + 0.15, tn + 0.6));
  if (ur > 0) { hair(ctx, [[1010, 238], [lerp(1010, 1730, ur), 238]], 2, BLUE, 333); hair(ctx, [[1010, 228], [1010, 248]], 2, BLUE, 334); if (ur >= 1) hair(ctx, [[1730, 228], [1730, 248]], 2, BLUE, 335); }
}

// 2. The platform: four kinds of user and the platform, a database, joined by a knot of cables that pulls taut as she
// clears the knot on the floor; find, access and explore light up on it; the split-flap board shows how long it took
const CORE_R = [1190, 372], ROLES_R = [[700, 196], [1680, 196], [700, 466], [1680, 466]];
function r2(ctx, T) {
  const tsn = C('s2.snap'), taut = T >= tsn, tau = T - tsn, vib = taut ? 38 * Math.exp(-5 * tau) * Math.sin(TAU * 6 * tau) : 0, ph = tw(T) * 0.1;
  ROLES_R.forEach(([x, y], i) => {
    for (let j = 0; j < 2; j++) {
      const seed = 610 + i * 2 + j, pts = cable([x, y], CORE_R, taut ? 0 : 1, (j ? -ph : ph) + hash(seed, 4), seed, vib * (j ? -0.6 : 1));
      ink(ctx, pts, taut ? 3.6 : 2.8, { color: taut ? BLUE : GRAPH, taper: false, wob: 0.1, seed });
    }
  });
  if (T >= tsn + 0.2) ROLES_R.forEach(([x, y], i) => { for (let m = 0; m < 3; m++) { const v = ((tw(T) - tsn) * 0.9 + m / 3 + i * 0.13) % 1;
    ui(ctx, ellipse(lerp(x, CORE_R[0], v), lerp(y, CORE_R[1], v), 8, 8, 14), PAPER, 2.6, 630 + m, BLUE); } });
  database(ctx, CORE_R[0], CORE_R[1], T, T >= C('s2.find'));
  mono(ctx, 'THE DATA PLATFORM', CORE_R[0], CORE_R[1] + 168, {});
  VERBS.forEach(([lab, cue, g], i) => {
    const x = 1030 + i * 160, y = 606, k = pop(T, C(cue));
    popAt(ctx, k, x, y, () => { ui(ctx, rrect(x - 74, y - 26, 148, 52, 26), PAPER, 2.6, 660 + i); glyph(ctx, g, x - 46, y); mono(ctx, lab, x - 24, y + 7, { px: 15, track: 1.5, align: 'left' }); });
  });
  ROLES.forEach(([l, , , cue, pic], i) => {
    const [x, y] = ROLES_R[i], k = pop(T, C(cue));
    popAt(ctx, k, x, y, () => { flatP(ctx, rrect(x - 96, y - 62, 208, 140, 18), SKY); ui(ctx, rrect(x - 104, y - 70, 208, 140, 18), PAPER, 3.2, 620 + i * 3); icon(ctx, x, y, 1.75, PIC[pic], T); });
    popAt(ctx, k, x, y + 100, () => label(ctx, l, x, y + 110, { px: 26 }));
  });
  ctx.save(); ctx.translate(CORE_R[0] - 960, 0); flapBoard(ctx, T); ctx.restore();
}

// 3. How I got here: her Java, typed between two braces; the braces swing open like two theatre flats on a person drawn
// in lines (with no light on the figure: the runner has no spotlights). As in the film, moved right, clear of her lane
const BR_R = [710, 1610], FX_R = 1180;
// The scroll story draws something else for HCI in place of the person in lines (her note, 1 Dec 2026: "can we do
// something else for HCI? ideate first"; of four ideas she picked her Java becoming an app she taps, `app` in story.js).
// The runner keeps the person.
let HCI_ALT = null;
export function hciWith(f) { HCI_ALT = f; }
function r3(ctx, T) {
  const tu = C('s3.unfold'), th = C('s3.hci'), u = eio(seg(T, tu, tu + 0.5)), k = ss(seg(u, 0, 0.35));
  const z = T < tu ? lerp(1, 1.05, ss(seg(T, st(2), tu))) : lerp(1.05, 1, u);   // a slow push in on the code
  ctx.save(); ctx.translate(1160, 470); ctx.scale(z, z); ctx.translate(-1160, -470);
  if (u > 0) {
    if (HCI_ALT) HCI_ALT(ctx, T, th, tu);
    else {
      wireframe(ctx, T, th, FX_R);
      popAt(ctx, pop(T, th + 0.25), FX_R, 840, () => mono(ctx, 'HCI: HUMAN-COMPUTER INTERACTION', FX_R, 846, {}));
    }
    ctx.save(); ctx.globalAlpha *= k;
    flat(ctx, lerp(BR_R[0] - 150, 500, u), 1, u, '{');
    flat(ctx, lerp(BR_R[1] + 150, 1790, u), -1, u, '}');
    ctx.restore();
  }
  if (k < 1) {
    ctx.save(); ctx.globalAlpha *= 1 - k;
    brace(ctx, '{', BR_R[0], 620, 460, BLUE); brace(ctx, '}', BR_R[1], 620, 460, BLUE);
    const F = '500 34px Plex', x0 = 870, y0 = 418, lh = 60, total = JAVA.reduce((a, [p, q]) => a + p.length + q.length, 0);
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

// 4. Finding my problem space: viewing signals stream out of a television into the three products, each a working
// chart, and, once she has cleared the static, leave as one beam that etches the revenue. The film's cards, a little
// smaller and set higher, so the floor stays clear
const TV_R = [640, 330], K4 = 0.82, X4 = 990, Y4 = 56;
const cardY = i => Y4 + (C4.ys[i] - 150) * K4, CARD_H = C4.h * K4, CARD_R = X4 + C4.w * K4, CY_R = Y4 + (461 - 150) * K4;
function r4(ctx, T) {
  const tl = C('s4.lens'), tb = C('s4.beam'), te = C('s4.etch'), tp = C('s4.problem'), f = Math.floor(T * 12 + 1e-6);
  for (let i = 0; i < 120; i++) {
    const sp = 0.5 + hash(i, 1) * 0.6, v = (hash(i, 2) + (T - st(3)) * sp) % 1, c = i % 3;
    const y0 = TV_R[1] - 70 + hash(i, 3) * 140, y1 = cardY(c) + CARD_H / 2 + (hash(i, 6) - 0.5) * 90;
    const x = lerp(TV_R[0] + 160, X4 - 8, v), y = lerp(y0, y1, ss(v));
    if (hash(f, i) < 0.25) continue;
    const s = 5 + hash(i, 4) * 9;
    ctx.fillStyle = [GRAPH, RULE, BLUE, SKY, GRAPH][Math.floor(hash(f >> 1, i, 5) * 5)]; ctx.fillRect(x - s / 2, y - s / 2, s, s);
  }
  television(ctx, T, TV_R[0], TV_R[1]);
  ctx.save(); ctx.translate(X4, Y4); ctx.scale(K4, K4); ctx.translate(-C4.x, -150);
  P4.forEach((p, i) => productCard(ctx, i, T, tl + i * 0.14));
  ctx.restore();
  const ub = eo(seg(T, tb, tb + 0.4)), glow = 1 + 0.5 * ss(seg(T, tp, tp + 0.3)), BX = CARD_R + 60;
  if (ub > 0) {
    const uc = clamp(ub / 0.3), ux = clamp((ub - 0.3) / 0.7);
    [0, 1, 2].forEach(i => ink(ctx, [[CARD_R + 2, cardY(i) + CARD_H / 2], [BX, CY_R]], 4 * glow, { color: BLUE, upto: uc, taper: false, wob: 0, seed: 1745 + i }));
    if (ux > 0) { const x1 = lerp(BX, 1900, ux);
      ink(ctx, [[BX, CY_R], [x1, CY_R]], 20 * glow, { color: BLUE, taper: false, wob: 0, seed: 1748 });
      ink(ctx, [[BX, CY_R], [x1, CY_R]], 6 * glow, { color: PAPER, taper: false, wob: 0, seed: 1749 }); }
  }
  const ue = seg(T, te, te + 0.7);
  if (ue > 0) {
    const a = BX + 24, b = 1866, xe = lerp(a, b, ue);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, xe, H); ctx.clip();
    text(ctx, '$20M+ revenue', (a + b) / 2, CY_R - 58, { font: '600 62px Spartan', fill: INK, plate: SKY, off: [4, 4], align: 'center' });
    ctx.restore();
    if (ue < 1) { ink(ctx, [[xe, CY_R], [xe, CY_R - 84]], 3, { color: BLUE, taper: false, seed: 1750 }); sparkle(ctx, xe, CY_R - 84, 22, { fill: BLUE, rot: tw(T) * 3 }); }
  }
}

// 5 to 10. The rest of the story is the film's own scenes, drawn as sets (asSet in film.js: without the stage, the
// lights, her, her risers or her desk), each a little smaller and moved right so that her lane stays clear, and cut off
// at the floor, so what rises out of the stage in the film rises out of the floor here. k: the scale; x, y: where the
// scene's top left corner lands
function filmSet(ctx, T, scene, k, x, y) {
  ctx.save();
  ctx.beginPath(); ctx.rect(-W, -H, 3 * W, H + FLOOR); ctx.clip();
  ctx.translate(x, y); ctx.scale(k, k);
  asSet(() => scene(ctx, T));
  ctx.restore();
}
// 5. The catalog: drafted from scratch, then inked in once she has cleared the crate; the share of searches with a
// click in the top five climbs from 68% to 96%, and Data Copilot answers in its chat window. Kept above her
// risers, which come in from the right before the scene is over
function r5(ctx, T) { filmSet(ctx, T, s5, 0.82, 373, 56); }
// 6. What she led: the cross-platform strategy and its seven areas, and her three designers, who come up through the
// traps and step up onto risers of their own on "promoted". Its floor is the top of her risers, so they stand on it
function r6(ctx, T) { filmSet(ctx, T, sLead, 0.836, 380, FLOOR - 2 * STEP - 0.836 * FLOOR); }
// 7. The team's wins: the wall of tables turning certified and the four gauges, above her risers
function r7(ctx, T) { filmSet(ctx, T, s6w, 0.878, 630, -26.5); }
// 8. Hands-on, as a player-coach: the research windows, the roadmap and the Collections, at the film's own size
function r8(ctx, T) { filmSet(ctx, T, sCoach, 1, 0, 0); }
// 9. The agent: the Collections slotting in as its context, and its answers settling
function r9(ctx, T) { filmSet(ctx, T, s8, 0.96, 77, 42); }
// 10. What's next: the drafting rule and its three plumb lines, nearer to her than in the film
function r10(ctx, T) { filmSet(ctx, T, s9, 1, -180, 0); }

// ---------------------------------------------------------------- her risers
// two Ledger Blue risers, the second on the first, from the points of the floor that reach her on "Principal" and on
// "Design Manager" to the far side of the stage, each named on its face; they sink into the stage on "hands-on"
function risers(ctx, T, span) {
  const k = sinkK(T); if (k >= 1) return;
  const xa = W - span - 10, xb = span + 10, xs = STEPS.map(([, t]) => RX + (t - T) * V);   // where each one's front is
  if (xs[0] > xb + 20) return;
  ctx.save();
  if (k > 0) { ctx.beginPath(); ctx.rect(xa - 40, 0, xb - xa + 80, FLOOR + 1); ctx.clip(); ctx.translate(0, 2 * STEP * k); }
  STEPS.forEach(([lab], i) => {
    const x0 = Math.max(xa - 30, xs[i]), y0 = FLOOR - (i + 1) * STEP;
    if (x0 > xb + 20) return;
    shape(ctx, rect(x0, y0, xb + 30 - x0, STEP), { fill: SKY, line: 3.4, seed: 3300 + i, grain: 0.15 });
    if (xs[i] > xa - 360) mono(ctx, lab, xs[i] + 24, y0 + STEP / 2 + 7, { px: 18, fill: BLUE, align: 'left', track: 3 });
  });
  ctx.restore();
}

// ---------------------------------------------------------------- the hurdles
function hurdles(ctx, R, T, span = W) {
  HURDLES.forEach((h, i) => {
    const x = RX + (h.t - T) * V; if (x < W - span - 260 || x > span + 260) return;
    const o = R.out[i], seed = 3100 + i * 40, cleared = o && o.r === 'clear';
    ctx.save();
    ctx.translate(0, -ground(h.t, T));   // on the floor, or on her risers
    if (o && o.r === 'bump') {   // knocked: it tips over away from her and lies where it fell
      const px = x + h.w / 2 + 6, a = eo(seg(T, o.at, o.at + 0.32)) * Math.PI / 2;
      ctx.translate(px, FLOOR); ctx.rotate(a); ctx.translate(-px, -FLOOR);
    }
    const u = cleared ? seg(T, o.at, o.at + 0.4) : 0;   // cleared: the problem resolves
    if (h.kind === 'knot') knot(ctx, x, u, seed);
    else if (h.kind === 'static') noiseBlock(ctx, x, T, u, seed);
    else if (h.kind === 'crate') crate(ctx, x, cleared ? T - o.at : -1, seed);
    else if (h.kind === 'lock') padlock(ctx, x, T, cleared ? o.at : 1e9, seed);
    else results(ctx, x, u, seed);
    ctx.restore();
  });
}
// a tangle of cable, its two plugs lying on the floor; u 0..1 pulls it into one straight, taut blue line
function knot(ctx, x, u, seed) {
  const e = eio(u), c = u > 0.5 ? BLUE : GRAPH, cy = FLOOR - 48;
  hair(ctx, [[x - 128, FLOOR - 6], [x - 50, lerp(FLOOR - 22, FLOOR - 6, e)]], 3, c, seed);
  hair(ctx, [[x + 50, lerp(FLOOR - 26, FLOOR - 6, e)], [x + 126, FLOOR - 6]], 3, c, seed + 1);
  ui(ctx, rrect(x - 150, FLOOR - 13, 22, 13, 4), PAPER, 2.2, seed + 2);
  ui(ctx, rrect(x + 126, FLOOR - 13, 22, 13, 4), PAPER, 2.2, seed + 3);
  for (let i = 0; i < 6; i++) {
    const rx = lerp(30 + 26 * hash(seed, i), 52, e), ry = lerp(24 + 18 * hash(seed, i + 3), 0.6, e);
    const ox = lerp((hash(seed, i + 9) - 0.5) * 44, 0, e), oy = lerp((hash(seed, i + 12) - 0.5) * 28, 0, e), rot = lerp(hash(seed, i + 6) * Math.PI, 0, e);
    ink(ctx, ellipse(x + ox, lerp(cy + oy, FLOOR - 6, e), rx, ry, 32, 0, TAU, rot), 3, { closed: true, color: c, taper: false, wob: 0.12, seed: seed + 10 + i });
  }
}
// a block of TV static on two feet: noisy data; u 0..1 thins the static out and grows a signal, three blue bars
function noiseBlock(ctx, x, T, u, seed) {
  const w = 112, h = 100, x0 = x - w / 2, y0 = FLOOR - 14 - h, f = Math.floor(T * 12 + 1e-6), box = rrect(x0, y0, w, h, 16);
  hair(ctx, [[x - 30, FLOOR - 14], [x - 42, FLOOR - 1]], 5, INK, seed); hair(ctx, [[x + 30, FLOOR - 14], [x + 42, FLOOR - 1]], 5, INK, seed + 1);
  shape(ctx, box, { fill: u < 0.5 ? INK : PAPER, line: 0, seed: seed + 2, grain: 0, off: [0, 0] });
  ctx.save(); path(ctx, box); ctx.clip();
  if (u < 0.5) {
    const a = 1 - u * 2;
    for (let gx = 0; gx < w; gx += 10) for (let gy = 0; gy < h; gy += 10) {
      const n = hash(f >> 1, gx + seed, gy);
      if (n > 0.55 && hash(gx, gy, 3) < a + 0.15) { ctx.fillStyle = n > 0.85 ? PAPER : n > 0.7 ? RULE : GRAPH; ctx.fillRect(x0 + gx, y0 + gy, 9, 9); }
    }
  } else {
    const g = eo((u - 0.5) * 2);
    [0.42, 0.68, 0.94].forEach((v, i) => { const bh = v * (h - 34) * g; flatP(ctx, rect(x0 + 20 + i * 27, y0 + h - 16 - bh, 19, bh), BLUE); });
    hair(ctx, [[x0 + 12, y0 + h - 15], [x0 + w - 12, y0 + h - 15]], 2, INK, seed + 3);
  }
  ctx.restore();
  ink(ctx, box, 3.2, { closed: true, color: INK, taper: false, wob: 0.08, seed: seed + 4 });
}
// the film's padlocked crate on casters, small: the costly commercial tool. e: seconds since she cleared it (or -1);
// then a trap opens in the floor under it, it drops through, retired, and the trap shuts
function crate(ctx, x, e, seed) {
  if (e >= 0) {
    const kt = ss(seg(e, 0, 0.1)) * (1 - ss(seg(e, 0.5, 0.62)));
    if (kt > 0) hair(ctx, [[x - 86 * kt, FLOOR + 2], [x + 86 * kt, FLOOR + 2]], 10, INK, seed);
  }
  const drop = e >= 0 ? 150 * seg(e, 0.06, 0.46) ** 2 : 0;
  if (drop >= 149) return;
  ctx.save();
  if (e >= 0) { ctx.beginPath(); ctx.rect(x - 200, 0, 400, FLOOR + 1); ctx.clip(); ctx.translate(0, drop); }
  const y = FLOOR;
  shape(ctx, rrect(x - 78, y - 30, 156, 10, 3), { fill: BLUE, line: 2.6, seed: seed + 1, grain: 0.15 });   // its base
  [-58, -20, 20, 58].forEach((wx, i) => {   // and its casters
    shape(ctx, ellipse(x + wx, y - 10, 10, 10, 18), { fill: GRAPH, line: 2.4, seed: seed + 2 + i, grain: 0, off: [0, 0] });
    flatP(ctx, ellipse(x + wx, y - 10, 3, 3, 8), SKY);
  });
  shape(ctx, rect(x - 70, y - 122, 140, 92), { fill: GRAPH, line: 3.2, seed: seed + 7, grain: 0.4, breaks: 0.08 });
  [-99, -76, -53].forEach((py, i) => ink(ctx, [[x - 70, y + py], [x + 70, y + py]], 2.2, { taper: false, seed: seed + 8 + i, breaks: 0.15 }));
  ink(ctx, [[x - 66, y - 34], [x + 66, y - 118]], 4, { taper: false, seed: seed + 11 });
  [[-70, -122], [58, -122], [-70, -42], [58, -42]].forEach(([cx, cy]) => flatP(ctx, rect(x + cx, y + cy, 12, 12), INK));
  flatP(ctx, rect(x - 52, y - 110, 104, 30), INK);
  mono(ctx, 'LEGACY', x, y - 89, { px: 15, fill: SKY, track: 3 });
  ink(ctx, [[x - 8, y - 62], ...ellipse(x, y - 62, 8, 9, 12, Math.PI, TAU).slice(1), [x + 8, y - 62]], 3.4, { color: SKY, taper: false, seed: seed + 12 });
  shape(ctx, rrect(x - 13, y - 64, 26, 22, 4), { fill: SKY, line: 2.2, seed: seed + 13, grain: 0, off: [0, 0] });
  flatP(ctx, ellipse(x, y - 54, 2.6, 2.6, 8), INK);
  ctx.restore();
}
// the film's combination padlock at a hurdle's size, drawn with the film's line weights: a dial on a Ledger Blue body,
// standing on the floor. t0: when she cleared it (or never); from then its dial spins and its shackle springs open
function padlock(ctx, x, T, t0, seed) {
  // quicker than the set's (0.45 s, then open), so it opens before the floor has carried it off the stage
  const cy = FLOOR - 46, spin = TAU * 1.4 * eio(seg(T, t0, t0 + 0.26)), open = back(seg(T, t0 + 0.22, t0 + 0.36), 2);
  ctx.save(); ctx.translate(0, -18 * open);
  ink(ctx, [[x - 23, cy - 30], [x - 23, cy - 59], ...ellipse(x, cy - 59, 23, 23, 20, Math.PI, TAU).slice(1), [x + 23, cy - 30]], 7, { color: GRAPH, taper: false, seed });
  ctx.restore();
  shape(ctx, ellipse(x, cy, 46, 46, 40), { fill: BLUE, line: 3, seed: seed + 1, grain: 0.15 });
  shape(ctx, ellipse(x, cy, 34, 34, 34), { fill: PAPER, line: 2.4, seed: seed + 2, grain: 0.03 });
  for (let i = 0; i < 24; i++) { const a = spin + i * TAU / 24, r1 = 26, r2 = i % 6 ? 31 : 33;
    ink(ctx, [[x + Math.cos(a) * r1, cy + Math.sin(a) * r1], [x + Math.cos(a) * r2, cy + Math.sin(a) * r2]], i % 6 ? 1.6 : 2.6, { taper: false, seed: seed + 3 + i }); }
  shape(ctx, ellipse(x, cy, 11, 11, 18), { fill: SKY, line: 2.2, seed: seed + 28, grain: 0 });
  ink(ctx, [[x, cy], [x + Math.cos(spin - Math.PI / 2) * 10, cy + Math.sin(spin - Math.PI / 2) * 10]], 3, { seed: seed + 29, taper: false });
  shape(ctx, [[x - 6, cy - 51], [x + 6, cy - 51], [x, cy - 41]], { fill: INK, line: 0, grain: 0, off: [0, 0] });
}
// a screen of a hundred search results on its stand: blue where a result is relevant, grey where it is not. u 0..1:
// from 11 in 100 to 81 (the film's grid of the agent's results, until its tuning came out on 1 Dec 2026)
const RANK_R = [];
Array.from({ length: 100 }, (_, i) => i).sort((a, b) => hash(a, 9.1) - hash(b, 9.1)).forEach((c, r) => { RANK_R[c] = r; });
function results(ctx, x, u, seed) {
  const c = 9, g = 2, pad = 8, side = 10 * c + 9 * g + 2 * pad, x0 = x - side / 2, y0 = FLOOR - 16 - side;
  flatP(ctx, rect(x - 5, FLOOR - 17, 10, 12), INK);
  ui(ctx, rrect(x - 30, FLOOR - 7, 60, 7, 3), INK, 2, seed);
  ui(ctx, rrect(x0, y0, side, side, 12), PAPER, 3.2, seed + 1);
  const on = Math.round(lerp(11, 81, eio(u)));
  for (let i = 0; i < 100; i++) flatP(ctx, rect(x0 + pad + (i % 10) * (c + g), y0 + pad + Math.floor(i / 10) * (c + g), c, c), RANK_R[i] < on ? BLUE : RULE);
}
// a cleared hurdle: four stars, the captions' own, pop out on either side of her and fade; y is her middle
function burst(ctx, x, y, e) {
  if (e < 0 || e > 0.8) return;
  const k = eo(seg(e, 0, 0.8)), a = 1 - ss(seg(e, 0.45, 0.8));
  [-0.75, -0.25, Math.PI + 0.25, Math.PI + 0.75].forEach((ang, i) => {
    const r = 170 + 80 * k, s = pop(e, i * 0.05, 0.22);
    star(ctx, x + Math.cos(ang) * r, y + Math.sin(ang) * r, (i % 3 ? 15 : 21) * s, { n: 8, inner: 0.42, fill: BLUE, alpha: a, off: [0, 0] });
  });
}
// until she has cleared one: how to jump, over her head, while the hurdle comes in (and not while she is in the air)
function hint(ctx, R, T, ks = 1) {
  const h = HURDLES.find((g, i) => !R.out[i]); if (!h) return;
  const x = RX + (h.t - T) * V, k = ss(seg(x, 1800, 1640)) * (1 - ss(seg(x, RX + 200, RX + 60))) * (feet(R, T) > 0 ? 0 : 1);
  if (k <= 0.01) return;
  const c = capScale() / ks, px = Math.round(28 * c), base = FLOOR - 372 - 24 * (c - 1);   // its size on screen kept on a smaller stage
  ctx.save(); ctx.globalAlpha *= k;
  if (R.touch) label(ctx, 'Tap to jump', RX, base, { px });
  else {
    const f = `600 ${px}px Mulish`, wl = measure(ctx, 'to jump', f), kw = Math.max(measure(ctx, 'space', `500 ${Math.round(px * 0.7)}px Plex`, 2) + px * 1.2, px * 3.4);
    const x0 = RX - (kw + px * 0.4 + wl) / 2;
    keycap(ctx, x0, base, px, 'space');
    text(ctx, 'to jump', x0 + kw + px * 0.4, base, { font: f, fill: INK });
  }
  ctx.restore();
}

// ---------------------------------------------------------------- her
// The run is six drawings on twos: each leg swings from the hip and folds at the knee as it comes through, her arms
// pump against her legs, and she leans into it. In the air she tucks her legs and throws her arms up, beaming; a bump
// throws her back for a moment, wide-eyed, with three stars; landing, she squashes for a drawing and runs on.
const runLegs = w => [Math.PI, 0].map(o => [0.62 * Math.sin(w + o), 0.32 + 1.42 * Math.max(0, Math.cos(w + o))]);
const runArms = w => { const s = 0.8 * Math.sin(w);
  return { armF: { a1: Math.PI / 2 + s, a2: Math.PI / 2 + s - 1.45 }, armB: { a1: Math.PI / 2 - s, a2: Math.PI / 2 - s - 1.45 } }; };
const mixArm = (a, b, q) => ({ a1: lerp(a.a1, b.a1, q), a2: lerp(a.a2, b.a2, q) });
function her(ctx, R, T, now, endT, ran) {
  const P = { x: RX, s: RS, view: 'q', dir: 1, full: true, shadow: false }, real = now / 1000;
  const clock = R.phase === 'run' ? T : real;
  const g = R.phase === 'run' ? herGround(T) : 0;   // how high her risers have her
  let lift = 0, face = 'smile';
  const talk = R.phase === 'run' && talking(T) && hash(Math.floor(Math.floor(T * 12 + 1e-6) / 2), 7) > 0.45;
  if (R.phase === 'run' || (R.phase === 'end' && endT < STOP)) {
    const w = TAU * twos(ran) / CYCLE, u = (T - R.j0) / JD, air = R.phase === 'run' && u >= 0 && u < 1;
    const landed = R.phase === 'run' ? T - (R.j0 + JD) : 9, bumped = R.phase === 'run' ? T - R.bumpAt : 9;
    const hop = R.phase === 'run' && !air ? stepHop(T) : 0;
    if (air) {
      const tk = Math.sin(Math.PI * twos(u * JD) / JD);
      P.legs = [[-0.25 + 0.75 * tk, 0.5 + 1.1 * tk], [0.3 + 0.8 * tk, 0.45 + 1.35 * tk]];
      P.armF = { a1: -0.15 - 0.45 * tk, a2: -0.5 - 0.5 * tk }; P.armB = { a1: Math.PI + 0.25 + 0.4 * tk, a2: Math.PI + 0.6 + 0.4 * tk };
      P.handF = P.handB = 'open'; P.lean = 0.04; face = 'happy'; lift = feet(R, T);
    } else if (hop > 0) {   // hopping up a riser: a small tuck, beaming
      const tk = 0.55 * hop;
      P.legs = [[-0.25 + 0.75 * tk, 0.5 + 1.1 * tk], [0.3 + 0.8 * tk, 0.45 + 1.35 * tk]];
      P.armF = { a1: -0.15 - 0.45 * tk, a2: -0.5 - 0.5 * tk }; P.armB = { a1: Math.PI + 0.25 + 0.4 * tk, a2: Math.PI + 0.6 + 0.4 * tk };
      P.handF = P.handB = 'open'; P.lean = 0.06; face = 'happy'; lift = 26 * hop;
    } else if (landed >= 0 && landed < 0.12) {
      P.legs = [[-0.2, 0.8], [0.4, 1.0]];
      P.armF = { a1: 0.5, a2: 0.1 }; P.armB = { a1: 2.6, a2: 3.0 }; P.handF = P.handB = 'open'; P.lean = 0.14; face = 'happy';
    } else {
      P.legs = runLegs(w); Object.assign(P, runArms(w)); P.handF = P.handB = 'grip'; P.lean = 0.1;
      lift = 9 * Math.max(0, Math.sin(w) ** 2 - 0.5) * 2;
      face = talk ? 'talk' : 'smile';
      // a wave on "Hi", as she sets off
      if (R.phase === 'run' && T >= C('s1.hi') && T < C('s1.kanchi') + 0.9) { P.armF = { a1: -0.45, a2: -1.2 + 0.32 * Math.sin(tw(T) * 14) }; P.handF = 'open'; }
      // on "strategy" she points up at the line the seven areas hang from, as she does from her riser in the film
      if (R.phase === 'run' && T >= C('ld.strategy') - 0.2 && T < C('ld.strategy') + 1.3) { P.armF = { a1: -0.85, a2: -0.95 }; P.handF = 'point'; }
    }
    if (bumped >= 0 && bumped < 0.5) {
      P.lean = -0.18 * (1 - ss(seg(bumped, 0.25, 0.5))); face = 'wow';
      P.armF = { a1: -0.3, a2: -0.95 + 0.3 * Math.sin(tw(T) * 22) }; P.armB = { a1: Math.PI + 0.35, a2: Math.PI + 0.9 }; P.handF = P.handB = 'open';
    }
    if (R.phase === 'end') {   // slowing to a stop: the stride shortens and her legs and arms come to rest
      const q = ss(seg(endT, STOP - 0.35, STOP)), rest = rig().rest.q;
      P.legs = P.legs.map(([a, b]) => [a * (1 - q), b * (1 - q)]); P.armF = mixArm(P.armF, rest.F, q); P.armB = mixArm(P.armB, rest.B, q);
      P.lean = (P.lean || 0) * (1 - q); lift *= 1 - q;
    }
  } else if (R.phase === 'end' && endT >= STOP + 0.3) {   // she turns to us and waves
    P.view = 'front';
    if (endT < STOP + 1.9) { P.armF = { a1: -0.45, a2: -1.2 + 0.32 * Math.sin(twos(endT) * 14) }; P.handF = 'open'; face = 'happy'; }
  }
  const d = P.legs ? legDepth(P.legs, P.view, true) : 0, y = FLOOR - g - lift - d * RS;
  const sk = 1 - 0.45 * clamp(lift / JH);
  flatP(ctx, ellipse(RX + 6 * RS, FLOOR - g + 2, 92 * RS * sk, 11 * RS * sk, 30), BLUE);   // her shadow, smaller as she rises
  const blink = (twos(clock) % 4.1) > 3.96 && face !== 'happy' ? 1 : 0;
  drawOwner(ctx, { ...P, y, blink, face }, clock);
  if (R.phase === 'run') {
    dizzy(ctx, RX + 4, y - 560 * RS, T - R.bumpAt, T);
    puff(ctx, RX - (T - (R.j0 + JD)) * V, T - (R.j0 + JD), ground(R.j0 + JD, T));
  }
}
function dizzy(ctx, x, y, e, T) {   // three small stars round her head after a bump
  if (e < 0 || e > 0.6) return;
  const a = 1 - ss(seg(e, 0.4, 0.6));
  for (let i = 0; i < 3; i++) { const ang = tw(T) * 7 + i * TAU / 3; star(ctx, x + Math.cos(ang) * 44, y + Math.sin(ang) * 10, 11, { n: 5, inner: 0.45, fill: BLUE, alpha: a, off: [0, 0] }); }
}
function puff(ctx, x, e, g = 0) {   // a puff of dust where she lands, left behind on the floor (g up, on her risers)
  if (e < 0 || e > 0.32 || x < -60) return;
  const k = eo(seg(e, 0, 0.32));
  ctx.save(); ctx.globalAlpha *= 1 - k;
  [-1, 1].forEach(s => flatP(ctx, ellipse(x + s * (22 + 42 * k), FLOOR - g - 9 - 7 * k, 11 + 9 * k, 7 + 5 * k, 16), SKY));
  ctx.restore();
}

// ---------------------------------------------------------------- the counter and the cards
// the hurdles cleared, top left: a ring for each hurdle in the run, filled blue when cleared, grey when knocked over.
// It sits close to the top edge, clear of her head at the top of a jump from her risers and of the sets' top lines,
// and on a small screen it grows less than the captions do, so its five rings stay clear of the sets
function counter(ctx, R, T) {
  if (R.phase === 'title' || !HURDLES.length) return;
  const c = Math.min(capScale(), 1.6), px = Math.round(22 * c), r = 14 * c, x0 = 150, y = 52 + 12 * (c - 1);
  mono(ctx, 'CLEARED', x0, y + px * 0.36, { px, fill: GRAPH, align: 'left', track: 2 });
  const lx = x0 + measure(ctx, 'CLEARED', `500 ${px}px Plex`, 2) + 14 * c + r;
  HURDLES.forEach((h, i) => {
    const o = R.out[i], cx = lx + i * (r * 2 + 10 * c);
    ui(ctx, ellipse(cx, y, r, r, 18), o && o.r === 'bump' ? RULE : PAPER, 2.2 * c, 3200 + i);
    if (o && o.r === 'clear') popAt(ctx, pop(T, o.at, 0.3), cx, y, () => ui(ctx, ellipse(cx, y, r, r, 18), BLUE, 2.2 * c, 3210 + i, BLUE));
  });
}
// the game's card, in the captions' place: how to start, with the key drawn as a key, and how to jump; at the end, to
// run again. A touch screen has no space bar: "Tap to run". e: seconds since it came up, for its pop
function prompt(ctx, R, e) {
  const again = R.phase === 'end', B = cardBox(2), px = B.px, k = pop(e, 0, 0.3);
  const f = `600 ${px}px Mulish`, sp = measure(ctx, ' ', f) * 1.4;
  popAt(ctx, k, W / 2, B.y + B.h / 2, () => {
    cardFace(ctx, B);
    const base = again ? B.y + B.h / 2 + px * 0.36 : B.y + B.h / 2 - px * 0.08;
    if (R.touch) text(ctx, again ? 'Tap to run again' : 'Tap to run', W / 2, base, { font: f, fill: INK, align: 'center' });
    else {
      const a = 'Press', b = again ? 'to run again' : 'to run', wa = measure(ctx, a, f), wb = measure(ctx, b, f);
      const kw = Math.max(measure(ctx, 'space', `500 ${Math.round(px * 0.7)}px Plex`, 2) + px * 1.2, px * 3.4);
      let x = W / 2 - (wa + sp + kw + sp + wb) / 2;
      text(ctx, a, x, base, { font: f, fill: INK }); x += wa + sp;
      keycap(ctx, x, base, px, 'space'); x += kw + sp;
      text(ctx, b, x, base, { font: f, fill: INK });
    }
    if (!again) text(ctx, R.touch ? 'Then tap to jump' : 'Then space or the up arrow to jump', W / 2, base + px * 1.02,
      { font: `600 ${Math.round(px * 0.66)}px Mulish`, fill: GRAPH, align: 'center' });
  });
}
