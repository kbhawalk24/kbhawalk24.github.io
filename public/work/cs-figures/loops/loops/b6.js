// B6 · picture book. Six teams build a data agent, each on its own plot. Each ends up putting a person's note beside the data. So did a catalog team.
import { iso, begin, C, ground, patch, outline, person, cast, solid, cart, floorText, phraseLayout, floorType, seam, seg, eo, ss } from '../pb.js';

export const DUR = 12.5;
export const POSTER = 11;
const PLOT = [[-8.5, -6], [-3.5, -6], [1.5, -6], [-8.5, -1], [-3.5, -1], [1.5, -1], [-3.5, 4]], OURS = 6;
const ORDER = [2, 0, 4, 1, 6, 3, 5], CAST = cast(7);
const drop = i => 1.4 + ORDER[i] * .85;
const PH = { x: 8.6, y: 3.4, z: 0, t0: 8.2, t1: DUR - .9, step: .2, lines: [[['6', 'B'], [' teams, and ours', 's']], [['one answer:', 'sa']], [['a person’s note beside the data', 'm']]] };
const L = phraseLayout(PH);

export function render(g, t, W, H) {
  begin(g, { x: .2, y: .2, z: .3, k: 38 }); iso.W = W; iso.H = H;
  const A = seam(t, DUR);
  ground(g, W, H);
  PLOT.forEach(([x, y], i) => { const on = ss(seg(t, drop(i) + .4, drop(i) + .9)) * A; patch(g, x, x + 3.4, y, y + 3.4, C.paper, .85); if (on > 0) outline(g, x, x + 3.4, y, y + 3.4, i === OURS ? C.accent : C.ghost, on, i === OURS ? 2.6 : 1.6); });
  floorText(g, PLOT[OURS][0] + 4.0, PLOT[OURS][1] + 3.4, 'a catalog team', .5, C.soft, A * ss(seg(t, .4, 1)), 500);
  floorType(g, t, PH, L, A);
  PLOT.forEach(([x, y], i) => {
    solid(x + .35, y + .35, 0, 1, 1, 1.3, C.oat); solid(x + .35, y + 1.45, 0, 1, 1, .9, C.oat);          // their data
    solid(x + 2.2, y + .5, 0, .8, .8, .5, C.oatD); person(x + 1.9, y + 2.6, CAST[i], { a: A });
    const a = seg(t, drop(i), drop(i) + .45) * A; if (a > 0) solid(x + .5, y + 1.6, .9 + (1 - eo(a)) * 2.4, .7, .7, .16, C.blue, { bias: .6 });   // the note
  });
  iso.flush();
}
