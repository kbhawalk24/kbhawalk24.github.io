// Plays the film live on the canvas, looping. Contract for the render tools: window.READY, window.render(t), window.DUR.
// ?t=<seconds> draws one frame and holds (stills); reduced motion shows the closing card, still.
import { render, DUR, STILL, setCaptionScale, setImage } from './film.js';
const Q = new URLSearchParams(location.search);
const cv = document.getElementById('c'), g = cv.getContext('2d');
const img = new Image(); img.src = 'kanchi.jpg';
await Promise.all([img.decode(), ...['500 80px Spartan', '500 40px Mulish', '600 40px Mulish', '500 22px Plex'].map(f => document.fonts.load(f))]);
setImage(img);
const scaleCaps = () => setCaptionScale(760 / Math.max(1, innerWidth));
scaleCaps(); addEventListener('resize', scaleCaps);
const draw = t => { g.setTransform(1, 0, 0, 1, 0, 0); render(g, t); };
let manual = false;
window.DUR = DUR; window.render = async t => { manual = true; draw(t); }; window.READY = true;
const still = Q.has('t') ? +Q.get('t') : matchMedia('(prefers-reduced-motion: reduce)').matches ? STILL : null;
if (still !== null) draw(still);
else {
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
