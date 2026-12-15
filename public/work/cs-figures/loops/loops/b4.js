// B4 · picture book. A fix lands on one desk and stays there. The same fix on a shared table reaches everyone standing round it.
import { iso, begin, C, ground, patch, outline, person, cast, solid, floorText, phraseLayout, floorType, seam, seg, eo, ss, lerp, hex, mix } from '../pb.js';

export const DUR = 11;
export const POSTER = 9.4;
const CAST = cast(8);
const DESK = [[-9.5, 1.5], [-9.5, 5.5], [-5.5, 1.5], [-5.5, 5.5]];      // left: four desks, apart
const TAB = [-2.5, -8.5], SEAT = [[1.3, -8.4], [1.3, -6.6], [-.9, -4.6], [-2.6, -4.6]]; // right: one table
const T = { fixL: 1.4, typeL: 2.4, fixR: 5.0, spread: 5.7, typeR: 6.9 };
const PL = { x: -1.8, y: 9.2, z: 0, t0: T.typeL, t1: DUR - .9, step: .2, lines: [[['1', 'B'], [' of 4', 'B']], [['has the fix', 's']]] };
const PR = { x: 4.2, y: -1.2, z: 0, t0: T.typeR, t1: DUR - .9, step: .2, lines: [[['4', 'A'], [' of 4', 'B']], [['have the fix', 's']]] };
const LL = phraseLayout(PL), LR = phraseLayout(PR);
const note = (x, y, z, a) => { if (a > 0) solid(x, y, z + (1 - eo(a)) * 2.2, .7, .5, .08, C.blue); };

export function render(g, t, W, H) {
  begin(g, { x: -2.6, y: .3, z: .2, k: 40 }); iso.W = W; iso.H = H;
  const A = seam(t, DUR);
  ground(g, W, H);
  // who has the fix: a painted square under them
  const mark = (x, y, a) => { if (a > 0) { patch(g, x - .55, x + .55, y - .55, y + .55, C.blueLt, .55 * a * A); outline(g, x - .55, x + .55, y - .55, y + .55, C.accent, a, 2.2); } };
  mark(DESK[0][0] + 2.1, DESK[0][1] + .6, ss(seg(t, T.fixL + .4, T.fixL + 1)) * A);
  SEAT.forEach(([x, y], i) => mark(x, y, ss(seg(t, T.spread + i * .28, T.spread + i * .28 + .6)) * A));
  floorType(g, t, PL, LL, A); floorType(g, t, PR, LR, A);
  floorText(g, -12.2, 3.5, 'in an editor chat', .62, C.soft, A * ss(seg(t, .3, .9)), 500);
  floorText(g, -4.4, -4.2, 'in the collection', .62, C.soft, A * ss(seg(t, .3, .9)), 500);
  // left: four desks, four chats
  DESK.forEach(([x, y], i) => { const on = i === 0 ? ss(seg(t, T.fixL + .3, T.fixL + .8)) * A : 0; solid(x, y, 0, 1.3, 1.3, .8, hex(mix(C.oat, C.blueLt, on * .6))); if (i === 0) note(x + .3, y + .4, .8, seg(t, T.fixL, T.fixL + .5) * A); person(x + 2.1, y + .6, CAST[i], { a: A }); });
  // right: one table, written on once
  const on = ss(seg(t, T.fixR + .3, T.fixR + .8)) * A;
  solid(TAB[0], TAB[1], 0, 3, 3, .8, hex(mix(C.oat, C.blue, on))); note(TAB[0] + 1.15, TAB[1] + 1.25, .8, seg(t, T.fixR, T.fixR + .5) * (1 - on) * A);
  SEAT.forEach(([x, y], i) => person(x, y, CAST[4 + i], { a: A }));
  iso.flush();
}
