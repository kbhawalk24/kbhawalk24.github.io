// B2 · picture book. The agent reads every cabinet in the catalog. Then the team's collection is marked out, and it reads only those four.
import { iso, begin, C, ground, patch, outline, person, cast, solid, cart, floorText, floorLine, seam, seg, eio, ss, hex, mix, lerp } from '../pb.js';

export const DUR = 11.5;
export const POSTER = 9.6;
const COLS = 6, ROWS = 5, GAP = 2.1, X0 = -8.6, Y0 = -7.2, AG = [5.2, 3.6];
const CABS = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) CABS.push({ x: X0 + r * GAP, y: Y0 + c * GAP, mine: (r === 3 || r === 4) && (c === 2 || c === 3), i: r * COLS + c });
const T = { read: 1.0, per: .1, mark: 5.2, focus: 6.0 };
const TEAM = cast(3);

export function render(g, t, W, H) {
  begin(g, { x: .6, y: .6, z: .4, k: 33 }); iso.W = W; iso.H = H;
  const A = seam(t, DUR), f = eio(seg(t, T.mark, T.focus));   // 0: the whole catalog, 1: the collection
  ground(g, W, H);
  // the collection: a painted patch and an outline round four cabinets
  const cx0 = X0 + 3 * GAP - .5, cx1 = X0 + 4 * GAP + 1.5, cy0 = Y0 + 2 * GAP - .5, cy1 = Y0 + 3 * GAP + 1.5;
  patch(g, cx0, cx1, cy0, cy1, C.blueLt, .45 * f * A); outline(g, cx0, cx1, cy0, cy1, C.accent, ss(seg(t, T.mark - .1, T.mark + .8)) * A > 0 ? ss(seg(t, T.mark - .1, T.mark + .8)) : 0, 2.5);
  // reading lines on the floor: to every cabinet first, then only to the four
  let n = 0;
  CABS.forEach(c => {
    const r = eio(seg(t, T.read + c.i * T.per, T.read + c.i * T.per + .22)), keep = c.mine ? 1 : 1 - f;
    if (r >= 1 && keep > .5) n++;
    floorLine(g, AG, [c.x + .5, c.y + .5], r, c.mine && f > .5 ? C.accent : C.soft, c.mine && f > .5 ? 2.2 : 1.1, keep * A * (c.mine && f > .5 ? .9 : .55), c.mine && f > .5 ? null : [3, 4]);
  });
  floorText(g, 3.4, 10.6, String(n), 1.9, f > .5 ? C.accent : C.ink, A * ss(seg(t, T.read, T.read + .3)));
  floorText(g, 3.4, n > 9 ? 8.1 : 9.2, n === 1 ? 'table read' : 'tables read', .82, C.ink, A * ss(seg(t, T.read, T.read + .3)), 500);
  floorText(g, 4.9, 10.6, f < .5 ? 'the whole catalog' : 'the team’s collection', .7, C.soft, A * ss(seg(t, T.read, T.read + .3)) * Math.abs(f - .5) * 2, 500);
  // the cabinets: pale until read, blue once they belong to the collection
  CABS.forEach(c => {
    const r = seg(t, T.read + c.i * T.per, T.read + c.i * T.per + .2), col = c.mine ? hex(mix(mix(C.oat, C.blueLt, r * .5), C.blue, f)) : hex(mix(mix(C.oat, C.blueLt, r * .5 * (1 - f)), '#EEE7D9', f * .5));
    solid(c.x, c.y, 0, 1, 1, 1.15, col); for (const z of [.2, .62]) solid(c.x + .98, c.y + .16, z, .04, .68, .18, c.mine && f > .5 ? C.blueLt : C.oatD);
  });
  cart(AG[0], AG[1]);
  TEAM.forEach((p, i) => person(cx1 + .7, cy0 + .3 + i * 1.1, p, { a: A * f }));
  iso.flush();
}
