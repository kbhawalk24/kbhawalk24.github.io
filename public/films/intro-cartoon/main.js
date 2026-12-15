// Plays the film once on the canvas and holds the last frame (?loop=1 plays it again and again).
// Contract for the render tools: window.READY, window.render(t), window.DUR. ?t=<seconds> draws one frame
// and holds (stills); reduced motion shows the last frame, still.
import { textures } from './engine/toon.js';
import { render, DUR, STILL, setCaptionScale, TRANSCRIPT } from './film.js';
const Q = new URLSearchParams(location.search), LOOP = Q.get('loop') === '1';
const cv = document.getElementById('c'), g = cv.getContext('2d');
document.getElementById('transcript').textContent = TRANSCRIPT;
await Promise.all(['700 80px Spartan', '600 40px Mulish', '500 24px Plex'].map(f => document.fonts.load(f)));
textures();
// captions grow when the film is shown small, so they stay readable on a phone
const scaleCaps = () => { const r = cv.getBoundingClientRect(); setCaptionScale(760 / Math.max(1, Math.min(r.width, r.height * 16 / 9))); };
scaleCaps(); addEventListener('resize', scaleCaps);
const draw = t => { g.setTransform(1, 0, 0, 1, 0, 0); render(g, t); };
let manual = false;   // a render tool drawing frames itself stops the live clock
window.DUR = DUR; window.render = async t => { manual = true; draw(t); }; window.READY = true;

const still = Q.has('t') ? +Q.get('t') : matchMedia('(prefers-reduced-motion: reduce)').matches ? STILL : null;
if (still !== null) draw(still);
else {
  // plays only while on screen and the tab is visible; the clock pauses with it
  let on = true, acc = 0, last = performance.now();
  new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(cv);
  const loop = now => {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (manual) return;
    if (on && !document.hidden) { acc += dt; if (LOOP) acc %= DUR; else acc = Math.min(acc, DUR); draw(acc); }
    requestAnimationFrame(loop);
  };
  draw(0); requestAnimationFrame(loop);
}
