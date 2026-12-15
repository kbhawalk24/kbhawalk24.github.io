// B1 · picture book. Five people set out for data. Four walk back to the shelf they know. One goes to search the catalog.
import { iso, begin, C, ground, patch, outline, arrow, alongW, pathLen, person, cast, solid, longSolid, phraseLayout, floorType, seam, seg, eio, ss } from '../pb.js';

export const DUR = 11;
export const POSTER = 9.4;
const SPEED = 2.6, Y0 = 3.4, TURN = 2.3;
const CAST = cast(5);
// the shelf people know: four cabinets up-left. The catalog: long rows of shelves up-right.
const CAB = [-.6, .9, 2.4, 3.9].map(y => ({ x: -5.6, y }));
const ROWS = [-6.2, -8.3, -10.4];
const WHO = CAST.map((p, i) => {
  const q0 = [3.6 + .95 * i, Y0], known = i !== 2, k = i < 2 ? i : i - 1;
  const path = known ? [q0, [-2.6, Y0], [-2.6, CAB[k].y + .5], [-4.1, CAB[k].y + .5]] : [q0, [TURN, Y0], [TURN, -4.7]];
  const go = .9 + i * .75, len = pathLen(path);
  return { p, path, known, go, arrive: go + len / SPEED, len };
});
const PH = { x: -1.1, y: 1.7, z: 0, t0: 4.4, t1: DUR - .9, step: .2, lines: [[['4', 'A'], [' of 5', 'B']], [['go back', 's']]] };
const PH2 = { x: 3.4, y: 1.4, z: 0, t0: 6.6, t1: DUR - .9, step: .2, lines: [[['1 searches', 's']]] };
const L1 = phraseLayout(PH), L2 = phraseLayout(PH2);

export function render(g, t, W, H) {
  begin(g, { x: .5, y: -1.7, z: .5, k: 45 }); iso.W = W; iso.H = H;
  const A = seam(t, DUR);
  ground(g, W, H);
  // painted floor: a pale lane to each place, and the spot in front of the shelf they know
  patch(g, -3.2, 9, Y0 - .55, Y0 + .55, C.lane); patch(g, TURN - .55, TURN + .55, -5.2, Y0 - .55, C.lane);
  outline(g, -4.6, -3.2, -.8, 5.2, C.accent, ss(seg(t, .3, 1.2)), 2.5);
  // order arrows: one grows ahead of each walker and fades once they arrive
  WHO.forEach(w => { const p = eio(seg(t, w.go - .25, w.arrive - .2)), a = (1 - ss(seg(t, w.arrive, w.arrive + .8))) * A; if (a > 0) arrow(g, w.path, p, w.known ? C.accent : C.soft, { a: a * (w.known ? .8 : .7), w: .1, hs: .36, dash: w.known ? null : [5, 5] }); });
  floorType(g, t, PH, L1, A); floorType(g, t, PH2, L2, A);
  // the shelf they know
  CAB.forEach(c => { solid(c.x, c.y, 0, 1.1, 1.1, 1.4, C.blue); for (const z of [.22, .7]) solid(c.x + 1.08, c.y + .16, z, .04, .78, .2, C.blueLt); });
  // the catalog: three long rows, pale, many drawers, none of them known
  ROWS.forEach((y, r) => { longSolid(-1.2, y, 0, 8, 1, 1.5 + r * .3, C.oat); for (const z of [.3, .88]) for (let i = 0; i < 10; i++) solid(-1 + i * .78, y + .98, z, .54, .04, .36, C.oatD); });
  // people, in order
  WHO.forEach(w => { const f = eio(seg(t, w.go, w.arrive)), c = alongW(w.path, f); person(c[0], c[1], w.p, { walking: f > 0 && f < 1, phase: f * w.len * 3.4, a: A }); });
  iso.flush();
}
