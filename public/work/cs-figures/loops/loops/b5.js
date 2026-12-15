// B5 · picture book. Six people walk up to a collection and can all see in. Two are members of its project, and only they go through the gate.
import { iso, begin, C, tri, ground, patch, outline, arrow, alongW, pathLen, person, cast, solid, longSolid, phraseLayout, floorType, seam, seg, eio, ss } from '../pb.js';

export const DUR = 11.5;
export const POSTER = 9.8;
const SPEED = 2.8, CAST = cast(6);
const RX = [-7, 0], RY = [-6, 1];                    // the room: the two near walls are cut low
const GATE = [-3.2, -1.8];                           // the gap in the near +x wall
const T = { walk: .6, see: 4.0, enter: 5.6, query: 8.2 };
const WHO = CAST.map((p, i) => {
  const spot = [RX[0] + .9 + i * 1.05, RY[1] + 1.1], start = [RX[1] + 9 + i * 1.0, RY[1] + 1.1], member = i >= 4;
  const go = T.walk + i * .28, arrive = go + (start[0] - spot[0]) / SPEED;
  const inPath = member ? [spot, [RX[1] + 1.2, spot[1]], [RX[1] + 1.2, GATE[0] + .7 + (i - 4) * 0], [RX[1] - 2.4 - (i - 4) * 1.6, GATE[0] + .7]] : null;
  const go2 = T.enter + (5 - i) * .9;
  return { p, spot, start, member, go, arrive, inPath, go2, len2: inPath ? pathLen(inPath) : 0 };
});
const P1 = { x: 3.4, y: 8.4, z: 0, t0: T.see, t1: DUR - .9, step: .2, lines: [[['6', 'B'], [' can see it', 's']]] };
const P2 = { x: 5.6, y: 8.4, z: 0, t0: T.query, t1: DUR - .9, step: .2, lines: [[['2', 'A'], [' can query it', 's']]] };
const L1 = phraseLayout(P1), L2 = phraseLayout(P2);

export function render(g, t, W, H) {
  begin(g, { x: .5, y: -.3, z: .6, k: 41 }); iso.W = W; iso.H = H;
  const A = seam(t, DUR);
  ground(g, W, H);
  patch(g, RX[0], RX[1], RY[0], RY[1], C.paper);                                   // the room's floor
  patch(g, RX[1], RX[1] + .9, GATE[0], GATE[1], C.blueLt, .7);                     // the gate's threshold
  outline(g, RX[1] - .1, RX[1] + .9, GATE[0], GATE[1], C.accent, ss(seg(t, T.enter - .6, T.enter)) * A > 0 ? ss(seg(t, T.enter - .6, T.enter)) : 0, 2.5);
  WHO.filter(w => w.member).forEach(w => { const p = eio(seg(t, w.go2 - .2, w.go2 + w.len2 / SPEED - .2)), a = (1 - ss(seg(t, w.go2 + w.len2 / SPEED, w.go2 + w.len2 / SPEED + .8))) * A; if (a > 0) arrow(g, w.inPath, p, C.accent, { a: a * .8, w: .1, hs: .36 }); });
  floorType(g, t, P1, L1, A); floorType(g, t, P2, L2, A);
  // far walls stand tall, with the collection's cabinets along them
  longSolid(RX[0] - .25, RY[0] - .25, 0, .25, RY[1] - RY[0] + .25, 2.1, C.oat); longSolid(RX[0], RY[0] - .25, 0, RX[1] - RX[0], .25, 2.1, C.oat);
  for (let i = 0; i < 4; i++) { solid(RX[0] + .2, RY[0] + .6 + i * 1.5, 0, 1, 1, 1.3, C.blue); solid(RX[0] + 1.18, RY[0] + .74 + i * 1.5, .3, .04, .72, .2, C.blueLt); solid(RX[0] + 1.18, RY[0] + .74 + i * 1.5, .76, .04, .72, .2, C.blueLt); }
  for (let i = 0; i < 3; i++) { solid(RX[0] + 2 + i * 1.5, RY[0] + .2, 0, 1, 1, 1.3, C.blue); solid(RX[0] + 2.14 + i * 1.5, RY[0] + 1.18, .3, .72, .04, .2, C.blueLt); solid(RX[0] + 2.14 + i * 1.5, RY[0] + 1.18, .76, .72, .04, .2, C.blueLt); }
  // near walls are cut low, so everyone can see in; the gate is a gap in one of them
  longSolid(RX[0], RY[1], 0, RX[1] - RX[0] + .25, .25, .55, C.oatD);
  longSolid(RX[1], RY[0], 0, .25, GATE[0] - RY[0], .55, C.oatD); longSolid(RX[1], GATE[1], 0, .25, RY[1] - GATE[1], .55, C.oatD);
  solid(RX[1], GATE[0] - .12, 0, .25, .12, 1.5, C.blue); solid(RX[1], GATE[1], 0, .25, .12, 1.5, C.blue);
  WHO.forEach(w => {
    const f1 = eio(seg(t, w.go, w.arrive)); let c = [w.start[0] + (w.spot[0] - w.start[0]) * f1, w.spot[1]], walking = f1 > 0 && f1 < 1, ph = f1 * (w.start[0] - w.spot[0]) * 3.4;
    if (w.member && t > w.go2) { const f2 = eio(seg(t, w.go2, w.go2 + w.len2 / SPEED)); c = alongW(w.inPath, f2); walking = f2 > 0 && f2 < 1; ph = f2 * w.len2 * 3.4; }
    person(c[0], c[1], w.p, { walking, phase: ph, a: A });
  });
  iso.flush();
}
