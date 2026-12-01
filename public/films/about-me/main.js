// Plays the film live on the canvas, looping. Contract for the render tools: window.READY, window.render(t), window.DUR.
// ?t=<seconds> draws one frame and holds (stills); reduced motion shows the closing card, still.
import { textures } from './engine/toon.js';
import { render, DUR, STILL, setCaptionScale } from './film.js';
const Q = new URLSearchParams(location.search);
const cv = document.getElementById('c'), g = cv.getContext('2d');
await Promise.all(['600 80px Spartan', '500 40px Mulish', '600 40px Mulish'].map(f => document.fonts.load(f)));
textures();
const scaleCaps = () => setCaptionScale(760 / Math.max(1, innerWidth));
scaleCaps(); addEventListener('resize', scaleCaps);
const draw = t => { g.setTransform(1, 0, 0, 1, 0, 0); render(g, t); };
// a render tool drawing frames itself stops the live loop
let manual = false;
window.DUR = DUR; window.render = async t => { manual = true; draw(t); }; window.READY = true;

const still = Q.has('t') ? +Q.get('t') : matchMedia('(prefers-reduced-motion: reduce)').matches ? STILL : null;
if (still !== null) draw(still);
else {
  // play only while on screen and the tab is visible; the clock pauses with it
  let on = true, acc = 0, last = performance.now();
  new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(cv);
  const loop = now => {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (manual) return;
    if (on && !document.hidden) { acc += dt; draw(acc); }
    requestAnimationFrame(loop);
  };
  draw(0); requestAnimationFrame(loop);
}
