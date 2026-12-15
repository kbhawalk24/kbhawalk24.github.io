// A5 · picture book. Next: the collection is what the agent watches. One number on the desk, and the path behind it traced back, table by table.
import { iso, begin, C, ground, patch, outline, person, cast, solid, cart, floorText, floorLine, phraseLayout, floorType, seam, seg, eio, ss, hex, mix } from '../pb.js';

export const DUR = 12;
export const POSTER = 10.4;
const Y = 1.1, MINE = [[-1, -1.2], [-1, Y], [1.2, -1.2], [1.2, Y]];          // the collection: four tables
const UP = [-3.6, -6.0, -8.4];                                                   // what feeds one of them, further back each time
const DESK = [4.6, Y], STOPS = [1.7, -.5, -3.1, -5.5, -7.9];                     // where the path lands, front to back
const T = { mark: .6, num: 1.6, path: 2.8, per: .9, type: 7.4 };
const WHO = cast(1)[0];
const PH = { x: 6.4, y: 6.4, z: 0, t0: T.type, t1: DUR - .9, step: .2, lines: [[['1', 'A'], [' number', 's']], [['and the path behind it', 'm']]] };
const L = phraseLayout(PH);

export function render(g, t, W, H) {
  begin(g, { x: -1.2, y: 2.2, z: .4, k: 40 }); iso.W = W; iso.H = H;
  const A = seam(t, DUR);
  ground(g, W, H);
  const m = ss(seg(t, T.mark, T.mark + .8));
  patch(g, -1.6, 2.8, -1.8, 2.7, C.blueLt, .45 * m * A); outline(g, -1.6, 2.8, -1.8, 2.7, C.accent, m, 2.5);
  floorText(g, 3.5, .3, 'your collection', .56, C.soft, A * m, 500);
  floorText(g, UP[1] + 2.2, Y + 4.6, 'what feeds it', .56, C.soft, A * ss(seg(t, T.path + 1.6, T.path + 2.2)), 500);
  // the path: one line from the number back through every table it came from
  const reach = i => eio(seg(t, T.path + i * T.per, T.path + i * T.per + .8));
  let from = [DESK[0] - .5, Y + .5];
  STOPS.forEach((x, i) => { const to = [x, Y + .5]; floorLine(g, from, to, reach(i), C.accent, 2.6, A * .95); from = to; });
  floorType(g, t, PH, L, A);
  MINE.forEach(([x, y]) => solid(x, y, 0, 1, 1, 1.15, C.blue));
  UP.forEach((x, i) => solid(x, Y, 0, 1, 1, 1.15, hex(mix(C.oat, C.blueMid, reach(i + 2)))));
  // the desk, the number on it, the reader, and the agent beside them
  solid(DESK[0], Y - .3, 0, .9, 1.4, .75, C.oatD);
  const n = ss(seg(t, T.num, T.num + .4)) * A; if (n > 0) solid(DESK[0] + .15, Y + .05, .75 + (1 - n) * 1.2, .6, .7, .12, C.paper, { bias: .9 });
  person(DESK[0] + 1.6, Y + .4, WHO, { a: A });
  cart(DESK[0] + .4, Y - 2.4);
  iso.flush();
}
