// A1 · picture book. A long answer with no proof sends its reader back to the counter three times. The answer that carries its proof sends them back never.
import { iso, begin, C, ground, patch, outline, arrow, person, cast, solid, longSolid, cart, floorText, phraseLayout, floorType, seam, seg, eio, eo, ss, lerp } from '../pb.js';

export const DUR = 12;
export const POSTER = 10.6;
const CX = -3, LEFT = 3.2, RIGHT = -5.2, NEAR = CX + 1.7, FAR = CX + 4.4;   // two counters; a desk in front of each
const T = { ans: .9, trips: 1.8, per: 1.6, count: 6.9, zero: 7.6 };
const CAST = cast(2);
const PA = { x: CX + 9.0, y: LEFT + 2.4, z: 0, t0: T.count, t1: DUR - .9, step: .2, lines: [[['3', 'R'], [' extra questions', 's']], [['to trust one answer', 'm']]] };
const PB = { x: CX + 9.0, y: RIGHT + 2.4, z: 0, t0: T.zero, t1: DUR - .9, step: .2, lines: [[['0', 'A'], [' extra questions', 's']]] };
const LA = phraseLayout(PA), LB = phraseLayout(PB);

export function render(g, t, W, H) {
  begin(g, { x: 2.3, y: -.3, z: .5, k: 42 }); iso.W = W; iso.H = H;
  const A = seam(t, DUR);
  ground(g, W, H);
  floorText(g, CX + 7.1, LEFT + 2.4, 'an answer without its proof', .56, C.soft, A * ss(seg(t, .3, .9)), 500);
  floorText(g, CX + 7.1, RIGHT + 2.4, 'an answer with its proof', .56, C.soft, A * ss(seg(t, .3, .9)), 500);
  // left: every trip back to the counter leaves a mark on the floor
  let trips = 0; const yc = LEFT + .2;
  for (let i = 0; i < 3; i++) { const t0 = T.trips + i * T.per, p = eio(seg(t, t0, t0 + .7)); if (t > t0 + .7) trips++; arrow(g, [[FAR, yc + .9 - i * .5], [NEAR + .3, yc + .9 - i * .5]], p, C.red, { a: .75 * A, w: .09, hs: .3 }); }
  // right: nowhere to go. The spot at the desk is the whole trip.
  const stay = ss(seg(t, T.ans + .8, T.ans + 1.5)); if (stay > 0) { patch(g, FAR - .6, FAR + .6, RIGHT - .4, RIGHT + .8, C.blueLt, .6 * stay * A); outline(g, FAR - .6, FAR + .6, RIGHT - .4, RIGHT + .8, C.accent, stay, 2.4); }
  floorType(g, t, PA, LA, A); floorType(g, t, PB, LB, A);
  for (const [Y, proof] of [[LEFT, false], [RIGHT, true]]) {
    longSolid(CX, Y - 1.2, 0, 1, 3.2, 1, C.oat); cart(CX - 1.3, Y + .4);
    solid(FAR + .9, Y - .3, 0, .9, 1.4, .75, C.oatD);                                  // the reader's desk
    const a = seg(t, T.ans, T.ans + .4) * A, drop = (1 - eo(a)) * 1.6;
    if (a > 0) { if (proof) { solid(CX + .15, Y - .1, 1 + drop, .7, .9, .34, C.blue, { bias: .6 }); solid(CX + .15, Y - .1, 1.34 + drop, .7, .9, .3, C.paper, { bias: .9 }); } else solid(CX + .2, Y, 1 + drop, .6, .7, 1.25, C.paper, { bias: .6 }); }
  }
  // the reader on the left walks back to ask, three times. The reader on the right stays.
  const u = (t - T.trips) / T.per, i = Math.floor(u), f = u - i, going = t > T.trips && i < 3;
  const x = going ? (f < .45 ? lerp(FAR, NEAR, eio(f / .45)) : f < .55 ? NEAR : lerp(NEAR, FAR, eio((f - .55) / .45))) : FAR;
  person(x, yc, CAST[0], { walking: going && (f < .45 || f > .55), phase: u * 14, a: A });
  person(FAR, RIGHT + .2, CAST[1], { a: A });
  iso.flush();
}
