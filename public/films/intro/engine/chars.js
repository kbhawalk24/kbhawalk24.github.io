// Cast for the demo, drawn with the engine: June (a geometric 1950s new homeowner, Mary Blair-style
// turtleneck + cigarette trousers) and the product "Pip" with its dock.
// Limited animation: bodies are held drawings; only arms, hands, eyes, mouth and props move.
import { PAL, shape, ink, ellipse, spline, xform, move, rrect, rect, TAU, clamp, lerp, starPts, text, sparkle, reg, path } from './toon.js';

export const NAVY = '#26324A', NAVYD = '#1A2336'; // portfolio ink tones
// ---------------------------------------------------------------- the owner
// pose: { x, y, s, dir(1 right / -1 left), view:'q'|'front'|'side'|'back', face, armB:{a1,a2}, armF:{a1,a2},
//         handB/handF:'open'|'point'|'grip'|'flat', blink(0..1), look:[dx,dy], prop:{kind, hand:'F'|'B', ...} }
// units: feet at (0,0); hair top ≈ -560.  Angles: 0 = right, π/2 = down (screen, before dir mirroring).
const UA = 100, FA = 92;
// The look of the people (this project, 23 Nov 2026). Her note: "can you make the character cuter? it seems very
// stick like riht now". LOOKS[0] is the drawing as it was. 1 to 3 are rounder: a soft sweater over short, full legs,
// fuller and shorter arms, a bigger head, bigger eyes and a small nose, from a little softer (1) to big-headed (3).
// Each is a rig: the shoulder line (shY), the hips (hip), the arm lengths (ua, fa), the head's scale about the chin
// (head), the eyes' (eye), the nose's length (nose), and widths for the sleeves, legs, body and hands.
export const LOOKS = [null,
  { head: 1.14, eye: 1.28, nose: 0.42, shY: -360, hip: -250, ua: 90, fa: 84, sleeve: 12, legW: 58, bodyW: 70, hand: 1.1, blush: false, lift: 0.96 },
  { head: 1.3, eye: 1.5, nose: 0.3, shY: -322, hip: -212, ua: 80, fa: 74, sleeve: 16, legW: 62, bodyW: 76, hand: 1.16, blush: true, lift: 0.8 },
  { head: 1.42, eye: 1.7, nose: 0.2, shY: -280, hip: -174, ua: 72, fa: 66, sleeve: 20, legW: 64, bodyW: 80, hand: 1.2, blush: true, lift: 0.62 },
];
// She chose 3 on 24 Nov 2026 ("chibi but with shorter hair please"), so it is the default; `?look=0` shows the film's
// people as they were, and 1 or 2 the other builds she was shown.
let LK = LOOKS[3], HL = 1;   // the look in use (null: as it was); HL keeps the head's lines their width when it is scaled
export function setLook(i) { LK = LOOKS[i] || null; }
export const cute = () => !!LK;
/** The arms' rig for the look in use: the shoulders by view, the arm lengths, and the arms at rest. */
export function rig() {
  if (!LK) return { ua: UA, fa: FA, sh: { q: { F: [40, -384], B: [-36, -386] }, front: { F: [46, -384], B: [-46, -384] } },
    rest: { q: { F: { a1: 1.3, a2: 1.52 }, B: { a1: 1.86, a2: 1.7 } }, front: { F: { a1: 1.36, a2: 1.5 }, B: { a1: 1.78, a2: 1.64 } } } };
  const y = LK.shY, w = LK.bodyW * 0.62;
  return { ua: LK.ua, fa: LK.fa, lift: LK.lift, head: LK.head, sh: { q: { F: [w - 4, y], B: [-w + 8, y - 2] }, front: { F: [w, y], B: [-w, y] } },
    rest: { q: { F: { a1: 1.18, a2: 1.46 }, B: { a1: 1.96, a2: 1.74 } }, front: { F: { a1: 1.2, a2: 1.44 }, B: { a1: 1.94, a2: 1.7 } } } };
}
export function armJoints(pose, which) {
  const view = pose.view || 'q', R = rig(), v = view === 'front' ? 'front' : 'q';
  const sh = R.sh[v][which], rest = R.rest[v][which];
  const arm = pose[which === 'F' ? 'armF' : 'armB'] || rest;
  const el = [sh[0] + Math.cos(arm.a1) * R.ua, sh[1] + Math.sin(arm.a1) * R.ua];
  const ha = [el[0] + Math.cos(arm.a2) * R.fa, el[1] + Math.sin(arm.a2) * R.fa];
  return { sh, el, ha, a2: arm.a2 };
}
// local → screen for a pose (without camera)
export function toScreen(pose, p) { const s = pose.s ?? 1, d = pose.dir ?? 1; return [pose.x + p[0] * s * d, pose.y + p[1] * s]; }

// UPA four-finger hand (three fingers + thumb). Drawn along angle a from the wrist at (x,y).
// kind: 'open' spread, 'flat' fingers together (pushing), 'point' index out, 'grip' curled fist. side ±1 = thumb side.
export function drawHand(ctx, x, y, a, kind = 'open', side = 1, k = 1, skin = PAL.skin) {
  const parts = [], seps = [], c = LK ? 1 : 0;   // c: the cuter looks' rounder, shorter fingers
  const E = (cx, cy, rx, ry, rot = 0) => parts.push(ellipse(cx, cy, rx, ry, 18, 0, TAU, rot));
  E(12, 0, 15 + c, 13.5 + c);                                           // palm
  if (kind === 'open') {
    [-0.62, 0, 0.62].forEach(r => E(12 + Math.cos(r) * (25 - 4 * c), Math.sin(r) * (25 - 4 * c), 12 - 2 * c, 5 + 1.6 * c, r));
    E(4, -15 * side, 10 - c, 5 + 1.4 * c, -1.35 * side);
  } else if (kind === 'flat') {
    [-10, 0, 10].forEach((dy, i) => E(34 + (i === 1 ? 3 : 0), dy, 13, 4.8));
    E(10, -15 * side, 9, 5, -0.9 * side);
    seps.push([[24, -5], [40, -5]], [[24, 5], [40, 5]]);
  } else if (kind === 'point') {
    E(38, -5 * side, 19, 4.8); E(25, 5 * side, 7, 6); E(20, 11 * side, 6, 5.5); E(8, -14 * side, 8.5, 5, -1.0 * side);
  } else { E(26, -8, 6.5, 6.5); E(28, 1, 6.5, 6.5); E(25, 10, 6, 6); E(12, -14 * side, 9, 5.5, -0.4 * side); seps.push([[22, -3.5], [30, -3.5]], [[22, 5.5], [29, 5.5]]); }
  const P = parts.map(p => xform(p, x, y, a, k));
  ctx.save(); ctx.strokeStyle = PAL.ink; ctx.lineWidth = 6 * k; ctx.lineJoin = 'round';
  for (const p of P) { path(ctx, p); ctx.stroke(); }
  const o = reg(77, 0.6); ctx.fillStyle = skin;
  for (const p of P) { path(ctx, move(p, o[0] * 0.5, o[1] * 0.5)); ctx.fill(); }
  ctx.lineWidth = 2.4 * k; ctx.lineCap = 'round';
  for (const s2 of seps) { const q = xform(s2, x, y, a, k); ctx.beginPath(); ctx.moveTo(...q[0]); ctx.lineTo(...q[1]); ctx.stroke(); }
  ctx.restore();
}

function sleeve(ctx, J, seed, col = PAL.top, wide = 0) {
  const P = spline([J.sh, [(J.sh[0] + J.el[0]) / 2, (J.sh[1] + J.el[1]) / 2], J.el, [(J.el[0] + J.ha[0]) / 2, (J.el[1] + J.ha[1]) / 2], J.ha], false, 6);
  ink(ctx, P, 26 + wide, { seed, taper: false, wob: 0.08 });
  const o = reg(seed, 1);
  ink(ctx, move(P, o[0] * 0.6, o[1] * 0.6), 17 + wide, { seed: seed + 1, taper: false, wob: 0.05, color: col });
  // cuff
  const a = J.a2, cx = J.ha[0] - Math.cos(a) * 8, cy = J.ha[1] - Math.sin(a) * 8;
  const cw = 12 + wide / 2;
  ink(ctx, [[cx + Math.cos(a + 1.57) * cw, cy + Math.sin(a + 1.57) * cw], [cx - Math.cos(a + 1.57) * cw, cy - Math.sin(a + 1.57) * cw]], 3, { seed: seed + 2, taper: false, color: PAL.topD });
}
function drawArm(ctx, pose, which, seed) {
  const J = armJoints(pose, which);
  const prop = pose.prop && (pose.prop.hand || 'F') === which ? pose.prop : null;
  if (prop && prop.behind) drawProp(ctx, prop, J, pose);
  sleeve(ctx, J, seed, PAL.top, LK ? LK.sleeve + (pose.full ? 4 : 0) : pose.full ? 6 : 0);
  const hk = pose[which === 'F' ? 'handF' : 'handB'] || 'open';
  // the cuter looks have bare hands in her skin, a little bigger, in place of the cartoon's white gloves
  drawHand(ctx, J.ha[0], J.ha[1], J.a2, hk, which === 'F' ? -1 : 1, LK ? LK.hand : 1, LK ? PAL.skin : PAL.glove || PAL.skin);
  if (prop && !prop.behind) drawProp(ctx, prop, J, pose);
  return J;
}

export function drawOwner(ctx, pose, t = 0) {
  if (LK) return drawCute(ctx, pose, t);
  const view = pose.view || 'q', face = pose.face || 'neutral';
  ctx.save(); ctx.translate(pose.x, pose.y); ctx.scale((pose.s ?? 1) * (pose.dir ?? 1), pose.s ?? 1);
  if (pose.shadow !== false) { ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = PAL.ink; ctx.beginPath(); ctx.ellipse(6, 2, 86, 10, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  const front = view === 'front' || view === 'back', F = pose.full ? 1 : 0;   // F: her fuller build
  if (pose.kneel) { drawKneelLegs(ctx); ctx.translate(0, 150); }
  if (view !== 'back') drawArm(ctx, pose, 'B', 70);
  // legs (cigarette trousers), ankles, flats
  const legs = pose.kneel ? [] : front ? [[[-44 - 14 * F, -286], [-2, -286], [-8, -26], [-34 - 5 * F, -26]], [[2, -286], [44 + 14 * F, -286], [34 + 5 * F, -26], [8, -26]]]
    : [[[-40 - 14 * F, -286], [4, -286], [-4, -26], [-30 - 5 * F, -26]], [[-2, -286], [44 + 14 * F, -286], [34 + 5 * F, -26], [10, -26]]];
  legs.forEach((L, i) => {
    const ax = (L[2][0] + L[3][0]) / 2;
    shape(ctx, rect(ax - 7, -30, 14, 18), { fill: PAL.skin, line: 0, seed: 40 + i, grain: 0 });
    shape(ctx, L, { fill: PAL.trousers || NAVY, line: 3.8, seed: 42 + i, grain: 0.3, breaks: 0.15, shade: !PAL.trousers && i === 1 && !front ? [{ pts: [[26, -290], [60, -290], [60, 0], [22, 0]], color: NAVYD, alpha: 0.7 }] : null });
    const fx = ax, sh = front ? ellipse(fx, -7, 17, 8, 16) : spline([[fx - 16, -12], [fx + 6, -15], [fx + 28, -6], [fx + 24, 0], [fx - 16, 0]], true, 4);
    shape(ctx, sh, { fill: PAL.ink, line: 0, off: [0, 0], grain: 0 });
  });
  // sweater (turtleneck), tucked with a thin belt. pose.neck 'crew' (this project's designers): a bare neck, a round collar
  const crew = pose.neck === 'crew';
  if (crew) shape(ctx, rrect(-15, -430, 30, 40, 8), { fill: PAL.skin, line: 3.4, seed: 49, grain: 0.1, breaks: 0.1 });
  const torso = F ? spline([[-60, -378], [-46, -399], [46, -399], [60, -378], [66, -334], [62, -284], [-62, -284], [-66, -334]], true, 6)
    : spline([[-52, -380], [-40, -398], [40, -398], [52, -380], [44, -310], [46, -282], [-44, -282], [-46, -310]], true, 6);
  shape(ctx, torso, { fill: PAL.top, line: 4.2, seed: 50, grain: 0.35, breaks: 0.2,
    shade: view === 'back' || front ? null : [{ pts: [[22 + 8 * F, -400], [70 + 14 * F, -400], [70 + 14 * F, -270], [26 + 8 * F, -270]], color: PAL.topD, alpha: 0.5 }] });
  shape(ctx, F ? rrect(-61, -299, 123, 14, 6) : rrect(-45, -298, 91, 14, 5), { fill: PAL.band, line: 2.8, seed: 51, grain: 0.2, breaks: 0.3 });
  if (crew) ink(ctx, spline([[-24, -397], [0, -384], [24, -397]], false, 6), 3.2, { seed: 52, taper: false, color: PAL.ink });
  else {
    // turtleneck roll
    shape(ctx, rrect(-20, -424, 42, 30, 10), { fill: PAL.top, line: 3.4, seed: 52, grain: 0.3, breaks: 0.2 });
    for (let i = 0; i < 3; i++) ink(ctx, [[-16, -418 + i * 9], [18, -418 + i * 9]], 2, { seed: 53 + i, color: PAL.fold || PAL.topD, taper: false });
  }
  drawHead(ctx, pose, view, face, t);
  if (view === 'back') { drawArm(ctx, pose, 'B', 70); }
  drawArm(ctx, pose, 'F', 60);
  ctx.restore();
}

// The cuter looks (LOOKS[1..3]): a soft sweater, wider at the hem, over short, full legs and round flats; the arms on
// the look's rig; the head drawn as before but scaled up about the chin, with its lines kept their width.
// On the move (the runner, 24 Nov 2026): pose.legs bends each leg at the knee (see bentLegs), and pose.lean tips the
// body above the hips forward (+) or back (-), in radians.
function drawCute(ctx, pose, t) {
  const view = pose.view || 'q', face = pose.face || 'neutral', front = view === 'front' || view === 'back';
  const F = pose.full ? 1 : 0, y0 = LK.shY, hip = LK.hip, lean = pose.lean || 0;
  ctx.save(); ctx.translate(pose.x, pose.y); ctx.scale((pose.s ?? 1) * (pose.dir ?? 1), pose.s ?? 1);
  // the body above the hips, tipped by the lean about the hips
  const upper = f => { if (!lean) return f(); ctx.save(); ctx.translate(0, hip); ctx.rotate(lean); ctx.translate(0, -hip); try { f(); } finally { ctx.restore(); } };
  if (pose.shadow !== false) { ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = PAL.ink; ctx.beginPath(); ctx.ellipse(6, 2, 90, 11, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  if (view !== 'back') upper(() => drawArm(ctx, pose, 'B', 70));
  // legs: each a soft, tapering column from under the sweater to the ankle; in 3/4 the far one is narrower
  const lw = LK.legW + 6 * F, top = hip + 14, mid = (top - 22) / 2;
  if (pose.legs) bentLegs(ctx, pose.legs, lw, top, front, F);
  else {
    const legs = front ? [[-lw - 3, -3, 1], [3, lw + 3, -1]] : [[-lw + 10, 4, 1], [-2, lw + 2, -1]];
    legs.forEach(([a, b, o], i) => {   // o: which side is the outside (1: a, -1: b)
      const L = o > 0 ? [[a, top], [b, top], [b - 1, mid], [b - 2, -22], [a + 9, -22], [a + 3, mid]]
        : [[a, top], [b, top], [b - 3, mid], [b - 9, -22], [a + 2, -22], [a + 1, mid]];
      const ax = (L[3][0] + L[4][0]) / 2;
      shape(ctx, rect(ax - 7, -28, 14, 14), { fill: PAL.skin, line: 0, seed: 40 + i, grain: 0 });
      shape(ctx, spline(L, true, 6), { fill: PAL.trousers || NAVY, line: 3.8, seed: 42 + i, grain: 0.3, breaks: 0.15 });
      const sh = front ? ellipse(ax, -9, 21 + 2 * F, 11, 18) : spline([[ax - 18, -16], [ax + 8, -21], [ax + 32, -9], [ax + 28, 0], [ax - 18, 0]], true, 4);
      shape(ctx, sh, { fill: PAL.ink, line: 0, off: [0, 0], grain: 0 });
    });
  }
  upper(() => {
    // the neck: her turtleneck's roll, or (her designers) a bare neck and a round collar
    const crew = pose.neck === 'crew';
    if (crew) shape(ctx, rrect(-15, y0 - 50, 30, 44, 9), { fill: PAL.skin, line: 3.4, seed: 49, grain: 0.1, breaks: 0.1 });
    // the sweater: narrow at the shoulders, full at the hem, which falls over the top of the legs
    const tw = LK.bodyW * 0.62 + 3 * F, hw = LK.bodyW + 6 * F, ty = y0 - 16, hy = hip + 16;
    const torso = spline([[-tw, y0 + 6], [-tw + 14, ty], [tw - 14, ty], [tw, y0 + 6], [hw - 6, hip - 34], [hw, hy - 8], [hw - 14, hy], [-hw + 14, hy], [-hw, hy - 8], [-hw + 6, hip - 34]], true, 6);
    shape(ctx, torso, { fill: PAL.top, line: 4.2, seed: 50, grain: 0.35, breaks: 0.2 });
    if (crew) ink(ctx, spline([[-24, y0 - 13], [0, y0 + 1], [24, y0 - 13]], false, 6), 3.2, { seed: 52, taper: false, color: PAL.ink });
    else {
      shape(ctx, rrect(-22, y0 - 42, 44, 30, 12), { fill: PAL.top, line: 3.4, seed: 52, grain: 0.3, breaks: 0.2 });
      for (let i = 0; i < 3; i++) ink(ctx, [[-17, y0 - 36 + i * 9], [19, y0 - 36 + i * 9]], 2, { seed: 53 + i, color: PAL.fold || PAL.topD, taper: false });
    }
    // the head as before, scaled up about the chin (-405) and set on the neck
    const k = LK.head;
    ctx.save(); ctx.translate(0, y0 - 21); ctx.scale(k, k); ctx.translate(0, 405); HL = 1 / k;
    try { drawHead(ctx, pose, view, face, t); } finally { HL = 1; ctx.restore(); }
    if (view === 'back') drawArm(ctx, pose, 'B', 70);
    drawArm(ctx, pose, 'F', 60);
  });
  ctx.restore();
}

// Legs bent at the knee, for a figure on the move (the runner, 24 Nov 2026). pose.legs is [[thigh, knee], [thigh, knee]]
// for the far leg and then the near one: the thigh swings `thigh` radians from straight down (+: forward), and the shin
// folds back from it by `knee`. Each leg keeps its standing width, tapering from the hip to the ankle, and the foot
// turns with the shin: toes up as the leg reaches forward, down as it trails.
function legGeo(legs, lw, top, front) {
  const L = -22 - top, LT = L * 0.52, LS = L * 0.48;
  const H = front ? [[(-lw - 6) / 2, lw], [(lw + 6) / 2, lw]] : [[(-lw + 14) / 2, lw - 6], [lw / 2, lw + 4]];
  const shoe = front ? ellipse(0, 13, 21, 11, 18) : spline([[-18, 6], [8, 1], [32, 13], [28, 22], [-18, 22]], true, 4);
  return legs.map(([th, kn], i) => {
    const [hx, w] = H[i], ph = th - kn;
    const kx = hx + Math.sin(th) * LT, ky = top + Math.cos(th) * LT, ax = kx + Math.sin(ph) * LS, ay = ky + Math.cos(ph) * LS;
    return { hx, w, th, ph, k: [kx, ky], a: [ax, ay], ft: -ph * 0.9, shoe: xform(shoe, ax, ay, -ph * 0.9) };
  });
}
function bentLegs(ctx, legs, lw, top, front, F) {
  legGeo(legs, lw, top, front).forEach(({ hx, w, th, ph, k: [kx, ky], a: [ax, ay], ft, shoe }, i) => {
    const r0 = w / 2, rk = r0 * 0.84, ra = r0 * 0.64;
    const n1 = [Math.cos(th), -Math.sin(th)], n2 = [Math.cos(ph), -Math.sin(ph)];
    let nk = [n1[0] + n2[0], n1[1] + n2[1]]; const m = Math.hypot(nk[0], nk[1]) || 1; nk = [nk[0] / m, nk[1] / m];
    const P = [[hx + n1[0] * r0, top + n1[1] * r0], [kx + nk[0] * rk, ky + nk[1] * rk], [ax + n2[0] * ra, ay + n2[1] * ra],
      [ax - n2[0] * ra, ay - n2[1] * ra], [kx - nk[0] * rk * 1.06, ky - nk[1] * rk * 1.06], [hx - n1[0] * r0, top - n1[1] * r0]];
    shape(ctx, xform(rect(-7, -8, 14, 14), ax, ay, ft), { fill: PAL.skin, line: 0, seed: 40 + i, grain: 0 });
    shape(ctx, spline(P, true, 6), { fill: PAL.trousers || NAVY, line: 3.8, seed: 42 + i, grain: 0.3, breaks: 0.15 });
    shape(ctx, front ? xform(ellipse(0, 13, 21 + 2 * F, 11, 18), ax, ay, ft) : shoe, { fill: PAL.ink, line: 0, off: [0, 0], grain: 0 });
  });
}
/** How far below (+) or above (-) the standing ground the lowest shoe is, for pose.legs, in the figure's units. */
export function legDepth(legs, view = 'q', full = true) {
  if (!LK || !legs) return 0;
  const front = view === 'front' || view === 'back', lw = LK.legW + (full ? 6 : 0);
  let lo = -1e9;
  for (const g of legGeo(legs, lw, LK.hip + 14, front)) for (const [, y] of g.shoe) lo = Math.max(lo, y);
  return lo;
}

// kneeling on one knee (facing +x): back knee on the floor, front foot flat; hips drop by 150
function drawKneelLegs(ctx) {
  const leg = (P, seed, col) => { ink(ctx, P, 44, { seed, taper: false, wob: 0.05 }); const o = reg(seed, 1); ink(ctx, move(P, o[0] * 0.6, o[1] * 0.6), 35, { seed: seed + 1, taper: false, wob: 0.04, color: col }); };
  leg([[-16, -128], [-20, -24], [-96, -20]], 44, NAVYD);
  shape(ctx, spline([[-150, -30], [-100, -38], [-92, -6], [-150, -4]], true, 4), { fill: PAL.ink, line: 0, off: [0, 0], grain: 0 });
  leg([[18, -128], [96, -134], [100, -30]], 46, NAVY);
  shape(ctx, spline([[84, -18], [110, -22], [140, -8], [136, 0], [84, 0]], true, 4), { fill: PAL.ink, line: 0, off: [0, 0], grain: 0 });
}
// her hair in 3/4 view: `short` is the chibi look's bob, cut at the jaw and curling in (24 Nov 2026: "chibi but with
// shorter hair please"); `full` the shoulder-length hair she asked for on 20 Nov; otherwise the first, flipped bob
function hairQ(full, short) {
  if (short) return spline([[-8, -574], [-58, -556], [-84, -508], [-88, -460], [-82, -424], [-68, -410], [-54, -418], [-48, -444], [-34, -496], [-8, -516], [28, -518], [54, -514], [62, -532], [36, -566]], true, 6);
  if (full) return spline([[-8, -568], [-58, -548], [-80, -500], [-82, -448], [-84, -402], [-102, -376], [-86, -364], [-60, -374], [-50, -430], [-38, -490], [-8, -514], [28, -516], [54, -512], [60, -530], [34, -562]], true, 6);
  return spline([[-8, -566], [-54, -546], [-74, -500], [-72, -452], [-90, -432], [-74, -424], [-50, -440], [-36, -490], [-8, -514], [28, -516], [54, -512], [60, -530], [34, -560]], true, 6);
}
// other hair, front view only (this project's designers; her own is the bob below). Local units, head centre (0, -478).
const bumpy = (cx, cy, r, amp, k, a0 = 0, a1 = TAU, n = 72) => { const o = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; const rr = r + amp * Math.abs(Math.sin(k * a / 2)); o.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } return o; };
function hairBack(ctx, hs) {
  const H = { fill: PAL.hair, line: 3 * HL, seed: 160, grain: 0.3, breaks: 0.2 };
  if (hs === 'crop') shape(ctx, spline([[-60, -462], [-64, -516], [-40, -556], [0, -568], [42, -556], [64, -516], [60, -462], [46, -470], [0, -500], [-46, -470]], true, 6), H);
  else if (hs === 'bun') { shape(ctx, ellipse(0, -580, 30, 26, 28), H); shape(ctx, spline([[-60, -470], [-62, -520], [-36, -556], [0, -564], [36, -556], [62, -520], [60, -470], [0, -498]], true, 6), H); }
  else if (hs === 'curls') shape(ctx, bumpy(0, -494, 80, 9, 11), H);
  else if (hs === 'long') shape(ctx, spline([[-62, -520], [0, -570], [62, -520], [70, -450], [76, -372], [44, -366], [30, -420], [-30, -420], [-44, -366], [-76, -372], [-70, -450]], true, 6), H);
}
function hairFront(ctx, hs) {
  const H = { fill: PAL.hair, line: 0, seed: 165, grain: 0.3 };
  if (hs === 'crop') shape(ctx, spline([[-56, -494], [-52, -538], [-14, -562], [34, -558], [58, -520], [56, -492], [40, -516], [10, -526], [-22, -520], [-44, -508]], true, 6), H);
  else if (hs === 'bun') shape(ctx, spline([[-56, -498], [-46, -544], [0, -562], [46, -544], [56, -498], [30, -526], [0, -532], [-30, -526]], true, 6), H);
  else if (hs === 'curls') shape(ctx, [...bumpy(0, -500, 60, 7, 9, Math.PI * 1.02, Math.PI * 1.98, 40), [44, -520], [0, -530], [-44, -520]], H);
  else if (hs === 'long') shape(ctx, spline([[-58, -484], [-50, -540], [-8, -564], [40, -552], [58, -508], [56, -470], [28, -520], [-8, -528], [-36, -516]], true, 6), H);
}
function drawHead(ctx, pose, view, face, t) {
  const blink = pose.blink ?? 0, look = pose.look || [0, 0], hs = pose.hairStyle, c = !!LK;
  // the cuter looks: the eyes a little lower and wider apart, a small nose, and (the rounder two) blush lines
  const ey = c ? -477 : -484, ex = c ? 23 : 21, my = c ? -441 : -436;
  const frontNose = () => c ? ink(ctx, spline([[-6, -462], [0, -457], [6, -462]], false, 4), 3.2 * HL, { seed: 64 })
    : ink(ctx, spline([[2, -482], [-7, -458], [5, -455]], false, 4), 3.4, { seed: 64 });
  if (view === 'front' && hs && hs !== 'bob') {
    hairBack(ctx, hs);
    shape(ctx, ellipse(0, -478, 54, 64, 36), { fill: PAL.skin, line: 4 * HL, seed: 61, grain: 0.15, breaks: 0.25 });
    hairFront(ctx, hs);
    [-ex, ex].forEach((x, i) => eye(ctx, x + look[0], ey + look[1], face, blink, i));
    frontNose();
    mouth(ctx, 0, my, face);
    if (c && LK.blush) blush(ctx, [[-36, -452], [36, -452]]);
    return;
  }
  if (view === 'front' || view === 'back') {
    // the chibi look: a round bob cut at the jaw, its ends curling in toward the chin
    const bob = c ? spline([[-52, -560], [0, -574], [52, -560], [76, -524], [84, -478], [82, -440], [74, -416], [60, -410], [54, -424], [40, -450], [0, -460], [-40, -450], [-54, -424], [-60, -410], [-74, -416], [-82, -440], [-84, -478], [-76, -524]], true, 6)
      : pose.full ? spline([[-68, -526], [0, -570], [68, -526], [80, -458], [84, -402], [102, -376], [84, -364], [60, -376], [52, -426], [0, -444], [-52, -426], [-60, -376], [-84, -364], [-102, -376], [-84, -402], [-80, -458]], true, 6)
      : spline([[-64, -524], [0, -566], [64, -524], [70, -454], [92, -432], [70, -426], [0, -440], [-70, -426], [-92, -432], [-70, -454]], true, 6);
    shape(ctx, bob, { fill: PAL.hair, line: 0, seed: 60, grain: 0.3 });
    if (view === 'back') { shape(ctx, spline([[-66, -520], [0, -568], [66, -520], [70, -440], [0, -418], [-70, -440]], true, 6), { fill: PAL.hair, line: 0, seed: 61, grain: 0.3 });
      ink(ctx, spline([[-60, -528], [-20, -560], [26, -560], [62, -528]], false, 6), 10 * HL, { color: PAL.band, seed: 63, taper: false }); return; }
    shape(ctx, pose.full ? ellipse(0, -475, 60, 67, 36) : ellipse(0, -478, 54, 64, 36), { fill: PAL.skin, line: 4 * HL, seed: 61, grain: 0.15, breaks: 0.25 });
    shape(ctx, spline([[-58, -500], [-44, -548], [16, -560], [60, -508], [30, -518], [-6, -510], [-32, -518]], true, 6), { fill: PAL.hair, line: 0, seed: 62, grain: 0.3 });
    ink(ctx, spline([[-58, -516], [-20, -552], [26, -552], [60, -516]], false, 6), 10 * HL, { color: PAL.band, seed: 63, taper: false });
    [-ex, ex].forEach((x, i) => eye(ctx, x + look[0], ey + look[1], face, blink, i));
    frontNose();
    mouth(ctx, 0, my, face);
    cheeks(ctx, [[-36, -456], [36, -456]], pose.full ? 1.25 : 1);
    if (c && LK.blush) blush(ctx, [[-38, -452], [38, -452]]);
    return;
  }
  // 3/4 and profile (facing +x): ONE outline that runs down the forehead, out to the nose point and back
  shape(ctx, hairQ(pose.full, c), { fill: PAL.hair, line: 0, seed: 65, grain: 0.3 });
  const side = view === 'side';
  const chain = side ? [[48, -490], [46, -512], [30, -540], [-8, -552], [-46, -536], [-60, -496], [-56, -454], [-36, -424], [-4, -410], [24, -412], [40, -424], [44, -442], [50, -458]]
    : pose.full ? [[52, -488], [50, -512], [34, -540], [-6, -554], [-46, -538], [-64, -496], [-62, -450], [-46, -418], [-12, -401], [24, -403], [44, -418], [52, -440], [56, -458]]
    : [[52, -488], [50, -512], [34, -538], [-6, -552], [-44, -536], [-60, -496], [-56, -454], [-38, -424], [-8, -410], [22, -412], [38, -424], [44, -442], [52, -458]];
  // the cuter looks: a small round nose in place of the long point
  const n = c ? LK.nose : 0;
  const head = c ? spline([...chain, [60 + 30 * n, -462], [64 + 34 * n, -471], [58 + 24 * n, -481]], false, 6)
    : [...spline(chain, false, 6), side ? [94, -470] : [88, -470]];
  shape(ctx, head, { fill: PAL.skin, line: 4 * HL, seed: 66, grain: 0.15, breaks: 0.12 });
  if (c) shape(ctx, spline([[-10, -550], [-46, -536], [-65, -496], [-63, -452], [-50, -418], [-36, -434], [-30, -470], [-18, -506], [0, -528], [20, -542]], true, 6), { fill: PAL.hair, line: 0, seed: 67, grain: 0.3 });
  // bangs sweep over the forehead + headband
  shape(ctx, spline([[-44, -522], [-12, -562], [40, -552], [58, -522], [40, -514], [8, -512], [-20, -506]], true, 6), { fill: PAL.hair, line: 0, seed: 68, grain: 0.3 });
  ink(ctx, spline([[-54, -512], [-24, -552], [22, -560], [52, -536]], false, 6), 10 * HL, { color: PAL.band, seed: 69, taper: false });
  const E = side ? [[30, c ? -484 : -492]] : c ? [[3, -482], [37, -484]] : [[6, -490], [38, -493]];
  E.forEach(([x, y], i) => eye(ctx, x + look[0], y + look[1], face, blink, i, i === 1 ? 0.78 : 1));
  mouth(ctx, side ? 32 : c ? 27 : 28, c ? -440 : -432, face);
  cheeks(ctx, side ? [[2, -458]] : [[-16, -456]], pose.full ? 1.25 : 1);
  if (c && LK.blush) blush(ctx, side ? [[4, -454]] : [[-13, -452]]);
}

function eye(ctx, x, y, face, blink, i, sx = 1) {
  const e = LK ? LK.eye : 1;   // the cuter looks' bigger eyes, with a bigger catchlight and a second, small one
  if (face === 'happy' || blink > 0.5 || (face === 'wink' && i === 0)) {
    const up = face === 'happy' || face === 'wink';
    ink(ctx, up ? [[x - 8 * sx * e, y + 3 * e], [x, y - 5 * e], [x + 8 * sx * e, y + 3 * e]] : [[x - 8 * sx * e, y], [x + 8 * sx * e, y]], 4 * HL, { seed: 80 + i, taper: false });
  } else {
    const r = (face === 'wow' ? 8.5 : 6.8) * e, g = LK ? 1.25 : 1;
    shape(ctx, ellipse(x, y, r * 0.8 * sx, r * 1.3, 14), { fill: PAL.ink, line: 0, grain: 0, off: [0, 0] });
    shape(ctx, ellipse(x + 1.5 * e, y - 3.5 * e, 2.2 * e * g, 2.6 * e * g, 8), { fill: PAL.white, line: 0, grain: 0, off: [0, 0] });
    if (LK) shape(ctx, ellipse(x - 2 * e * sx, y + 4.5 * e, 1.1 * e, 1.1 * e, 8), { fill: PAL.white, line: 0, grain: 0, off: [0, 0] });
  }
  const top = 9 * e;   // the brow keeps its gap above the eye, whatever the eye's size
  const by = face === 'wow' ? y - top - 16 : face === 'focus' ? y - top - 5 : y - top - 10, tilt = face === 'focus' ? (i ? -3 : 3) : 0, bl = LK ? 8 : 9;
  ink(ctx, [[x - bl * sx, by + tilt], [x + bl * sx, by - tilt - 2]], 3.4 * HL, { seed: 90 + i, taper: true });
}
function mouth(ctx, x, y, face) {
  const w = HL;   // line widths, kept when the head is scaled
  if (face === 'happy') shape(ctx, spline([[x - 16, y - 6], [x + 12, y - 8], [x + 4, y + 11], [x - 10, y + 9]], true, 6), { fill: PAL.coralD, line: 3.2 * w, seed: 95, grain: 0, breaks: 0 });
  else if (face === 'wow') shape(ctx, ellipse(x - 2, y + 2, 7, 10, 16), { fill: PAL.coralD, line: 3.2 * w, seed: 96, grain: 0, breaks: 0 });
  else if (face === 'focus') { ink(ctx, [[x - 12, y], [x + 8, y - 2]], 3.4 * w, { seed: 97 }); shape(ctx, ellipse(x + 8, y + 4, 5.5, 4.5, 10), { fill: PAL.coralL, line: 2.4 * w, seed: 98, grain: 0, breaks: 0 }); }
  else if (face === 'talk') shape(ctx, ellipse(x - 1, y + 2, 8, 6.5, 14), { fill: PAL.coralD, line: 3 * w, seed: 94, grain: 0, breaks: 0 });
  else if (face === 'wink') ink(ctx, spline([[x - 16, y - 4], [x - 3, y + 6], [x + 11, y - 6]], false, 5), 3.6 * w, { seed: 99 });
  else ink(ctx, spline([[x - 12, y - 2], [x - 1, y + 4], [x + 9, y - 3]], false, 5), 3.4 * w, { seed: 100 });
}
function cheeks(ctx, pts, k = 1) { pts.forEach(([x, y], i) => shape(ctx, ellipse(x, y, 11 * k, 7.5 * k, 14), { fill: PAL.pink, line: 0, grain: 0, seed: 101 + i, alpha: 0.85 })); }
// the cuter looks' blush: three short strokes on a cheek, in the palette's soft ink (this film has no pink)
function blush(ctx, pts) { pts.forEach(([x, y], i) => [-7, 0, 7].forEach((dx, j) => ink(ctx, [[x + dx - 3, y + 4], [x + dx + 3, y - 4]], 2.6 * HL, { seed: 110 + i * 3 + j, taper: true, color: PAL.inkSoft || PAL.ink, alpha: 0.75 }))); }

// props held in a hand. J = arm joints (local units).
function drawProp(ctx, prop, J, pose) {
  const [hx, hy] = J.ha;
  if (prop.kind === 'phone') {
    ctx.save(); ctx.translate(hx + (prop.dx ?? 16), hy + (prop.dy ?? -30)); ctx.rotate(prop.rot ?? -0.2);
    shape(ctx, rrect(-26, -46, 52, 92, 10), { fill: PAL.ink, line: 0, seed: 130, grain: 0.1, off: [0, 0] });
    shape(ctx, rrect(-20, -38, 40, 70, 5), { fill: prop.screen || PAL.white, line: 0, seed: 131, grain: 0, off: [0, 0] });
    shape(ctx, ellipse(0, -8, 11, 11, 16), { fill: PAL.coral, line: 2, seed: 132, grain: 0 });
    ctx.restore();
  } else if (prop.kind === 'dock') {
    drawDock(ctx, hx + (prop.dx ?? 0), hy + (prop.dy ?? 0), prop.s ?? 0.8, prop.rot ?? 0);
  } else if (prop.kind === 'cable') {
    const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60; pts.push([hx + 14 + Math.sin(u * 13) * 16 * u, hy + 8 + u * (prop.len ?? 110)]); }
    ink(ctx, pts, 6, { seed: 133, taper: false });
    shape(ctx, rrect(pts[60][0] - 11, pts[60][1], 22, 28, 5), { fill: PAL.white, line: 3, seed: 134 });
  }
}

// ---------------------------------------------------------------- the dock (charging base)
export function drawDock(ctx, x, y, s = 1, rot = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  // a mid-century radio-like wedge: cream body, teal face, two chrome contacts
  shape(ctx, spline([[-70, 0], [-62, -104], [-40, -118], [40, -118], [62, -104], [70, 0]], true, 5), { fill: PAL.white, line: 4, seed: 140, grain: 0.25,
    shade: [{ pts: [[30, -120], [80, -120], [80, 0], [44, 0]], color: PAL.paperD }] });
  shape(ctx, rrect(-42, -94, 84, 44, 10), { fill: o.face || PAL.teal, line: 3.2, seed: 141, grain: 0.2 });
  for (let i = 0; i < 4; i++) ink(ctx, [[-30, -84 + i * 8], [30, -84 + i * 8]], 2.2, { seed: 142 + i, color: PAL.tealDD, taper: false });
  shape(ctx, rect(-30, -20, 16, 20), { fill: PAL.chrome, line: 2.5, seed: 146, grain: 0 });
  shape(ctx, rect(14, -20, 16, 20), { fill: PAL.chrome, line: 2.5, seed: 147, grain: 0 });
  if (o.light) shape(ctx, ellipse(0, -34, 6, 6, 10), { fill: PAL.coral, line: 2, seed: 148, grain: 0 });
  ctx.restore();
}

// ---------------------------------------------------------------- Pip, the robot vacuum
// o: { view:'side'|'top', s, light(0..1), brush (spin angle), face(1 = eye light looks right), ang (top view heading) }
export function drawPip(ctx, x, y, o = {}) {
  const s = o.s ?? 1, view = o.view || 'side';
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const C = o.colors || {};
  const top = C.product || PAL.teal, topD = C.productD || PAL.tealD, trim = C.trim || PAL.white, lightC = C.light || PAL.coral;
  if (view === 'top') {
    ctx.rotate(o.ang ?? 0);
    const R = 120;
    // side brushes (asterisks) at the front corners, spinning
    [[-1, 1], [1, 1]].forEach(([sx], i) => {
      const bx = 82, by = sx * 70;
      for (let k = 0; k < 3; k++) { const a = (o.brush ?? 0) * sx + k * TAU / 3; ink(ctx, [[bx, by], [bx + Math.cos(a) * 44, by + Math.sin(a) * 44]], 3.2, { seed: 150 + k + i * 3, taper: true }); }
    });
    shape(ctx, ellipse(0, 0, R, R, 60), { fill: trim, line: 4.5, seed: 153, grain: 0.2 });
    shape(ctx, ellipse(-6, 0, R * 0.84, R * 0.84, 60), { fill: top, line: 3.5, seed: 154, grain: 0.3,
      shade: [{ pts: ellipse(-26, 16, R * 0.84, R * 0.84, 40), color: topD, alpha: 0.35 }] });
    // bumper arc at the front (+x)
    ink(ctx, ellipse(0, 0, R + 10, R + 10, 30, -1.1, 1.1), 6, { seed: 155, color: PAL.ink, taper: true });
    // chrome ring + button
    ink(ctx, ellipse(-10, 0, 44, 44, 40), 3, { closed: true, seed: 156, color: topD, breaks: 0.3 });
    shape(ctx, ellipse(-10, 0, 30, 30, 30), { fill: trim, line: 3.5, seed: 157, grain: 0.1 });
    ink(ctx, ellipse(-10, 0, 13, 13, 24, 0.7, TAU - 0.7), 3, { seed: 158 });
    ink(ctx, [[-10, 0], [6, 0]], 3, { seed: 159, taper: false });
    // eye light
    const L = o.light ?? 1;
    shape(ctx, ellipse(84, 0, 11, 11, 16), { fill: L > 0.5 ? lightC : PAL.inkSoft, line: 3, seed: 160, grain: 0 });
    ctx.restore(); return;
  }
  // side / three-quarter-from-above view; (0,0) = floor contact centre
  const R = 130, H = 56, ry = 40;
  ctx.save(); ctx.globalAlpha = 0.2; ctx.fillStyle = PAL.ink; ctx.beginPath(); ctx.ellipse(8, 4, R * 1.05, ry * 0.7, 0, 0, TAU); ctx.fill(); ctx.restore();
  // side brushes peeking out at the front bottom
  [-1, 1].forEach((sx, i) => {
    const bx = sx * 78, by = 10;
    for (let k = 0; k < 3; k++) { const a = (o.brush ?? 0) * sx + k * TAU / 3; ink(ctx, [[bx, by], [bx + Math.cos(a) * 40, by + Math.sin(a) * 12]], 3, { seed: 170 + k + i * 3, taper: true }); }
  });
  const side = [[-R, -H], [R, -H], ...ellipse(0, 0, R, ry, 40, 0, Math.PI)];
  shape(ctx, side, { fill: trim, line: 4.5, seed: 175, grain: 0.25,
    shade: [{ pts: [[R * 0.45, -H - 10], [R + 12, -H - 10], [R + 12, 50], [R * 0.45, 50]], color: PAL.paperD, alpha: 0.9 }] });
  // chrome stripe
  ink(ctx, ellipse(0, -H * 0.42, R, ry, 40, 0.05, Math.PI - 0.05), 7, { color: PAL.chromeD, seed: 176, taper: false, wob: 0.1 });
  // top disc
  shape(ctx, ellipse(0, -H, R, ry, 60), { fill: top, line: 4.5, seed: 177, grain: 0.3,
    shade: [{ pts: ellipse(22, -H + 10, R, ry, 40), color: topD, alpha: 0.4 }] });
  ink(ctx, ellipse(-6, -H - 2, R * 0.6, ry * 0.6, 40), 3, { closed: true, color: topD, seed: 178, breaks: 0.35 });
  // start button (pressable: o.press 0..1 sinks it)
  const pr = o.press ?? 0;
  shape(ctx, ellipse(-6, -H - 4 + pr * 5, 34, 13 - pr * 3, 30), { fill: o.btn || trim, line: 3.5, seed: 179, grain: 0.1 });
  ink(ctx, ellipse(-6, -H - 4 + pr * 5, 11, 5, 24, -Math.PI / 2 + 0.7, Math.PI * 1.5 - 0.7), 2.6, { seed: 180 });
  ink(ctx, [[-6, -H - 12 + pr * 5], [-6, -H - 4 + pr * 5]], 2.6, { seed: 182, taper: false });
  // eye light on the front of the bumper
  const L = o.light ?? 1;
  shape(ctx, ellipse(34, -H * 0.62 + ry * 0.88, 11, 9, 16), { fill: L > 0.5 ? lightC : PAL.inkSoft, line: 3, seed: 181, grain: 0 });
  if (L > 0.5) shape(ctx, ellipse(31, -H * 0.62 + ry * 0.88 - 3, 3, 2.4, 8), { fill: PAL.white, line: 0, grain: 0, off: [0, 0] });
  ctx.restore();
}
