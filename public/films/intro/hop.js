// Her walk out of the story, over to the page's projects (3 Dec 2026). Shown the homepage with the work first and asked
// whether it should replace the live one, she answered: "actually, keep current homepage, maybe just use the new font,
// and given option to skip to projects where the characters walks/jumps over to that screen maybe?" It was first built
// as a leap (kept in backup/hop-leap-3dec.js); asked whether the leap was right or she should walk over, she answered:
// "walk over and it can happen at anypoint in the scroll". So opening the page's projects from the story sends her over
// on foot, from wherever she is (the story had a Skip to projects button for it until 5 Dec 2026; the Design work tab
// does it since: "remove I think, also let the character stay as is if user moves to work tab"). She turns and jogs to the right at the
// height she stands at, the story fades behind her, and the page's projects come up under her feet, their first
// project's top edge arriving as the ground she is jogging on. That edge then rises to its place with her on it, as a
// level of the story rises when she goes down to the next, and she jogs on a little, stops, opens her hands to the work
// and stays.
// The story's frame is only the story's stage, so the walk is drawn here, on a clear frame the page lays over the whole
// window (main.js, hop()). The page says where she sets off from and where she stops, in CSS pixels of this frame, with
// the scale of her figure at each end (CSS pixels to a unit of it), and when she sets off (a time of day in ms, which
// the story's frame shares, so the two hand her over on the same drawing); then, once its projects are laid out, when
// and for how long their edge rises. The page moves the projects on the same clock and the same curve (RISE), so her
// feet stay on the edge. Only she is drawn here, with her shadow, and the line she sets off on until the edge is there.
import { ellipse, clamp, lerp, TAU, setClock } from './engine/toon.js';
import { drawOwner, legDepth } from './engine/chars.js';
import { BLUE, INK, flatP, hair } from './film.js';

const HS = 0.5;                       // her size on the story's stage, which her shadow is drawn to
const STRIDE = 420;                   // how far her jog's two strides carry her, in units of her figure (story.js: 210 at HS)
const PACE = 1260;                    // her jog: units of her figure a second (three cycles)
const SHOW = 1.9;                     // after she stops: how long her hands stay open to the work
const BOIL = 20;                      // seconds the drawing goes on boiling after she stops, before it rests
// The time of day of the frame being drawn: the frame's own time where the loop has it (H.frameAt, which this frame and
// the story's share, so she leaves one and is on the other in the same drawing), or the clock's.
const epoch = (H, now) => H.frameAt ?? performance.timeOrigin + now;
/** The curve the projects' edge rises on, and she with it. The page uses the same one (catalog-page.tsx). */
export const RISE = u => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
// her jog: at her pace from the first step, slowing to a stop (the page uses the same curve to tell when she is clear
// of its header: catalog-page.tsx)
const ease = u => 1 - Math.pow(1 - clamp(u), 1.6);
// her jog, by how far she has come: six drawings a cycle, as on the story's stage
const runLegs = w => [Math.PI, 0].map(o => [0.62 * Math.sin(w + o), 0.32 + 1.42 * Math.max(0, Math.cos(w + o))]);
const runArms = w => { const s = 0.8 * Math.sin(w);
  return { armF: { a1: Math.PI / 2 + s, a2: Math.PI / 2 + s - 1.45 }, armB: { a1: Math.PI / 2 - s, a2: Math.PI / 2 - s - 1.45 } }; };

export function createHop({ reduce = false } = {}) {
  const H = { reduce, cw: 2, ch: 2, dpr: 1, plan: null, changed: true, down: false };
  H.size = (cw, ch, dpr) => { H.cw = cw; H.ch = ch; H.dpr = dpr; };
  /** She sets off from `from` at `at` and jogs to `to.x`, level, until the page says the ground rises. `from` and `to`
   *  are {x, y, s}: her feet, and her figure's scale; from.floor: she set off from the story's floor line. */
  H.walk = (from, to, at, T) => {
    const far = Math.abs(to.x - from.x);
    // how long she jogs for: the page's word (it times the ground's rise by it), or by how far it is at her pace
    H.plan = { from, to: { ...to, y: from.y, s: from.s }, at, T: T > 0 ? T : clamp(2000 * far / (PACE * from.s), 950, 1100), dir: to.x < from.x ? -1 : 1, rise: null };
    H.down = false; H.changed = true;
  };
  /** The ground she is on rises to `to` (where she stops), from `at` for `T` ms: the first project's top edge. */
  H.rise = (to, at, T) => { if (H.plan && H.plan.from) { H.plan.to = to; H.plan.rise = { at, T }; H.changed = true; } };
  /** No walk (reduced motion, a resize, or a page that could not show one): she is standing there. */
  H.stand = to => { H.plan = { from: null, to, at: -1e15, T: 0, dir: 1, rise: null }; H.down = false; H.changed = true; };
  H.clear = () => { H.plan = null; H.down = false; H.changed = true; };
  // What a tick needs drawn: 2, every frame (jogging, the ground rising, her hands opening); 1, the film's twelve
  // drawings a second (standing, the drawing boiling); 0, nothing new (not here yet, or at rest).
  H.step = now => {
    const p = H.plan; if (!p) return 0;
    const e = epoch(H, now), t = (e - p.at - p.T) / 1000;   // seconds since she stopped
    if (t >= 0 && !H.down) { H.down = true; H.changed = true; }
    if (e < p.at || H.reduce) return 0;
    const rising = p.rise && e < p.rise.at + p.rise.T;
    return t < SHOW + 0.4 || rising ? 2 : t < BOIL ? 1 : 0;
  };
  H.draw = (ctx, now) => draw(ctx, H, now);
  return H;
}

function draw(ctx, H, now) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  const p = H.plan; if (!p) return;
  const e = epoch(H, now), real = H.reduce ? 0 : now / 1000;
  if (e < p.at) return;   // still on the story's stage, which draws her turning to go
  setClock(real);
  ctx.setTransform(H.dpr, 0, 0, H.dpr, 0, 0);
  const a = p.from || p.to, b = p.to;
  const v = p.T > 0 ? clamp((e - p.at) / p.T) : 1, t = H.reduce ? 99 : (e - p.at - p.T) / 1000;
  const r = !p.from ? 1 : p.rise ? RISE((e - p.rise.at) / p.rise.T) : 0;   // how far the ground has risen to its place
  const went = (b.x - a.x) * ease(v), x = a.x + went, y = lerp(a.y, b.y, r), s = lerp(a.s, b.s, r), k = s / HS;
  const P = { view: 'q', dir: p.dir, full: true, shadow: false, x, s };
  let face = 'smile', bob = 0;
  if (v < 1) {   // jogging
    const w = TAU * Math.floor(Math.abs(went) / (STRIDE * s) * 6 + 1e-6) / 6;
    P.legs = runLegs(w); Object.assign(P, runArms(w)); P.handF = P.handB = 'grip'; P.lean = 0.08;
    bob = 7 * Math.max(0, Math.sin(w) ** 2 - 0.5) * 2 * k;
  } else {   // stopped: she turns to us, her hands open to the work under her for a moment, and stays
    P.view = 'front';
    if (t < SHOW) { P.armF = { a1: 0.62, a2: 0.4 }; P.armB = { a1: Math.PI - 0.62, a2: Math.PI - 0.4 }; P.handF = P.handB = 'open'; face = t < SHOW - 0.5 ? 'happy' : 'smile'; }
  }
  // The ground she sets off on, ruled under her feet until the projects' edge is there: the story's floor is fading by
  // then. Where she set off from the floor it is the floor's own line, the width of the window, coming in as the
  // story's goes; from her risers, a platform or mid air, a length of line under her and a little ahead.
  if (p.from) {
    const on = clamp((e - p.at) / 150) * (p.rise ? 1 - clamp((e - p.rise.at + 60) / 110) : 1);
    if (on > 0) {
      const k0 = a.s / HS, y0 = a.y;   // the floor's own weight (story.js, floor())
      ctx.save(); ctx.globalAlpha *= on;
      hair(ctx, a.floor ? [[-40, y0], [H.cw / H.dpr + 40, y0]] : [[a.x - 70 * k0, y0], [x + 150 * k0, y0]], 3.2 * k0, INK, 9100);
      ctx.restore();
    }
  }
  P.y = y - bob - (P.legs ? legDepth(P.legs, P.view, true) : 0) * s;
  flatP(ctx, ellipse(x + 6 * s * P.dir, y + 2 * k, 92 * s, 11 * s, 30), BLUE);   // her shadow, as on the stage
  const blink = !H.reduce && (real % 4.1) > 3.96 && face !== 'happy' ? 1 : 0;
  drawOwner(ctx, { ...P, blink, face }, real);
}
