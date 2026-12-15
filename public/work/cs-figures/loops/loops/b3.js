// B3 · picture book. Two teams, two collections, one word. Each means something different by it, and both are right at their own table.
import { iso, begin, C, ground, patch, outline, person, cast, solid, floorText, phraseLayout, floorType, seam, seg, eo, ss } from '../pb.js';

export const DUR = 11.5;
export const POSTER = 10;
const CAST = cast(6);
const TA = [-8.4, 1.6], TB = [-1.6, -7.4];
const SEAT = (T) => [[T[0] + 3.7, T[1] + .4], [T[0] + 3.7, T[1] + 2.2], [T[0] + 1.2, T[1] + 3.8]];
const T = { a: 1.4, la: 3.0, b: 4.4, lb: 6.2, type: 7.4 };
const PH = { x: 1.0, y: 6.6, z: 0, t0: T.type, t1: DUR - .9, step: .2, lines: [[['2', 'A'], [' teams, 1 word', 's']], [['both right, in their own collection', 'm']]] };
const L = phraseLayout(PH);
const block = (T0, i, t0, t, A, col) => { const a = seg(t, t0 + i * .22, t0 + i * .22 + .4) * A; if (a > 0) solid(T0[0] + .3 + (i % 3) * .9, T0[1] + .5 + Math.floor(i / 3) * 1.2, .8 + (1 - eo(a)) * 2, .6, .8, .45, col, { bias: .5 }); };

export function render(g, t, W, H) {
  begin(g, { x: -2.6, y: .3, z: .2, k: 40 }); iso.W = W; iso.H = H;
  const A = seam(t, DUR);
  ground(g, W, H);
  for (const [T0, t0, word, rule] of [[TA, T.la, 'order', 'refunds do not count'], [TB, T.lb, 'order', 'refunds count']]) {
    patch(g, T0[0] - .9, T0[0] + 4.7, T0[1] - .9, T0[1] + 4.9, C.paper, .8); outline(g, T0[0] - .9, T0[0] + 4.7, T0[1] - .9, T0[1] + 4.9, C.accent, ss(seg(t, .3, 1.2)) * A, 2.2);
    const a = ss(seg(t, t0, t0 + .6)) * A;
    floorText(g, T0[0] - 3.4, T0[1] + 4.6, '“' + word + '”', .9, C.ink, a, 700);
    floorText(g, T0[0] - 2.3, T0[1] + 4.6, rule, .52, C.soft, a, 500);
  }
  floorType(g, t, PH, L, A);
  solid(TA[0], TA[1], 0, 3, 3, .8, C.oat); solid(TB[0], TB[1], 0, 3, 3, .8, C.oat);
  for (let i = 0; i < 3; i++) block(TA, i, T.a, t, A, C.blue);
  for (let i = 0; i < 5; i++) block(TB, i, T.b, t, A, i < 3 ? C.blue : C.blueMid);
  SEAT(TA).forEach(([x, y], i) => person(x, y, CAST[i], { a: A })); SEAT(TB).forEach(([x, y], i) => person(x, y, CAST[3 + i], { a: A }));
  iso.flush();
}
