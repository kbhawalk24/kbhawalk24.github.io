import { textures } from './engine/toon.js';
import { setLook } from './engine/chars.js';
import { render, renderFigure, setHost, setGame, DUR, STILL, END, CAPTIONS, PARTS, setCaptionScale, TRANSCRIPT, SCROLL, FIGURE_SHADOW } from './film.js';
import { createRun } from './run.js';
import { createStory } from './story.js';
import { createHop } from './hop.js';
// Hosting (20 Nov 2026). A page embeds the film with:
//   clear=1     no white stage, grid or print grain: the page's own ground and grain show through
//   noscroll=1  no closing "Scroll to see my work", where her work is not under the film
//   hold=1      (23 Nov 2026) the first frame, held until the page sends {film:'play'}: the homepage version holds
//               the film while its opening plays, then starts it
//   game=1      (23 Nov 2026) the film as a game, a caption at a time, moved on by the page: see game() below
//               (off the page since the evening of 23 Nov 2026; kept)
//   wait=1      her figure off the stage and the clock stopped until the page sends {film:'play'}: on the homepage
//               version the page's own copy of her jumped into the frame and landed where she stands at 0:00
//               (unused since 23 Nov 2026, when the game replaced that version's film; kept with figure=)
//   figure=stand|leap (&k=scale)  her figure alone on a clear canvas, cropped, for tools/figure.mjs
//   run=1       (24 Nov 2026) the film as a runner, in run.js: see runner() below. With t=<seconds> it shows that moment
//               of a run she plays by herself (auto=0: one where she never jumps); auto=1 lets her play it live
//   story=1     (1 Dec 2026) the film as a vertical story that fills the screen, driven by the page's scroll, in
//               story.js: see story() below. With tau=<story clock> or p=<reading position> it shows that moment,
//               settled (top= and vh= place the stage as the page would)
//   cards=soft  (2 Dec 2026, with story=1 or poster=1) the story's caption cards drawn softer, as an option she asked
//               to have built beside the live story ("build is as an option"): no outline, a soft shadow, no stars,
//               the words in Yuyu at two thirds of the card's type size, figures in the site's number font in blue
//               (story.js, the soft cards). cards=clean is the same card with its words in the site's own fonts, as
//               in the picture she sent of the homepage with the work first. Without it the cards are the film's.
//   poster=1    (2 Dec 2026) the story's first moment, held, as a page's door into the story: the first card on its
//               two lines, her under it and the ruled floor, fitted to a column the page names: see poster() below
//   hop=1       (3 Dec 2026) her leap out of the story, over to the page's projects, alone on a clear frame the page
//               lays over the whole window: see hop() below
// The page sends {film:'hello'|'play'|'pause'|'replay'}; a play with auto: true is ignored under reduced motion.
// The film answers {film:'ready'}, {film:'drawn'} (the first frame with her on stage) and {film:'state', playing, ended}.
const Q = new URLSearchParams(location.search), LOOP = Q.get('loop') === '1';
// look=0|1|2|3: a build of the people (engine/chars.js, LOOKS). The film uses 3, the chibi she chose on 24 Nov 2026;
// 0 shows them as they were, 1 and 2 the other builds she was shown.
if (Q.has('look')) setLook(+Q.get('look'));
const flag = k => Q.get(k) === '1';
const FIGURE = Q.get('figure'), WAIT = flag('wait'), HOLD = flag('hold'), GAME = flag('game'), RUN = flag('run'), STORY = flag('story');
const POSTER = flag('poster'), HOP = flag('hop');
const NOSCROLL = flag('noscroll') || GAME || RUN || STORY || POSTER || HOP;
const CARDS = ['soft', 'clean'].includes(Q.get('cards')) ? Q.get('cards') : '';
setHost({ clear: flag('clear') || !!FIGURE, noScroll: NOSCROLL });
const cv = document.getElementById('c'), g = cv.getContext('2d');
document.getElementById('transcript').textContent = NOSCROLL ? TRANSCRIPT.slice(0, -(SCROLL.length + 2)) : TRANSCRIPT;
// the soft cards letter their words in Yuyu, which is loaded only where the page asks for them
await Promise.all(['700 80px Spartan', '600 40px Mulish', '500 24px Plex', ...(CARDS === 'soft' ? ['400 40px Yuyu'] : [])].map(f => document.fonts.load(f)));
textures();
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const post = m => { if (parent !== window) parent.postMessage(m, location.origin); };
const scaleCaps = () => { const r = cv.getBoundingClientRect(); setCaptionScale(760 / Math.max(1, Math.min(r.width, r.height * 16 / 9))); };

if (FIGURE) {
  const k = +(Q.get('k') || 1.6), cw = Math.round(1920 * k), ch = Math.round(1080 * k);
  cv.width = cw; cv.height = ch;
  g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, 1920, 1080);
  renderFigure(g, FIGURE);
  const a = g.getImageData(0, 0, cw, ch).data;
  let x0 = cw, y0 = ch, x1 = -1, y1 = -1;
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (a[(y * cw + x) * 4 + 3] > 1) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(cw - 1, x1 + 2); y1 = Math.min(ch - 1, y1 + 2);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, out = document.createElement('canvas');
  out.width = w; out.height = h; out.getContext('2d').drawImage(cv, x0, y0, w, h, 0, 0, w, h);
  window.FIGURE = { url: out.toDataURL('image/webp', 0.9), box: { x: x0 / k, y: y0 / k, w: w / k, h: h / k }, px: k, shadow: FIGURE_SHADOW };
  window.READY = true;
} else if (GAME) {
  game();
} else if (RUN) {
  runner();
} else if (HOP) {
  hop();
} else if (POSTER) {
  poster();
} else if (STORY) {
  story();
} else {
  let manual = false, shown = 0, acc = 0, playing = false, raf = 0, last = 0, inView = true;
  let hidden = WAIT && !reduce, drawn = false;
  const draw = t => {
    shown = t; g.setTransform(1, 0, 0, 1, 0, 0); render(g, t);
    if (!hidden && !drawn) { drawn = true; post({ film: 'drawn' }); }
  };
  scaleCaps(); addEventListener('resize', () => { scaleCaps(); if (!playing) draw(shown); });
  const ended = () => !LOOP && acc >= DUR;
  let done = false;   // played through to the end (the reduced-motion still is the last frame, but not "ended")
  const state = () => post({ film: 'state', playing, ended: done });
  const tick = now => {
    raf = 0; if (!playing || manual) return;
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (inView && !document.hidden) {
      acc += dt; if (LOOP) acc %= DUR; else acc = Math.min(acc, DUR);
      draw(acc);
      if (ended()) { playing = false; done = true; state(); return; }
    }
    raf = requestAnimationFrame(tick);
  };
  const play = from => {
    if (from !== undefined) acc = from; else if (ended()) acc = 0;
    done = false;
    if (hidden) { hidden = false; setHost({ hideHer: false }); }
    if (playing) return;
    playing = true; last = performance.now(); raf = requestAnimationFrame(tick); state();
  };
  const pause = () => { if (!playing) return; playing = false; cancelAnimationFrame(raf); raf = 0; state(); };
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; }).observe(cv);
  window.DUR = DUR; window.render = async t => { manual = true; draw(t); }; window.READY = true;
  if (Q.has('t')) { manual = true; draw(+Q.get('t')); }
  else if (reduce) { acc = STILL; draw(STILL); }   // the last frame; Play runs it from the start
  else if (hidden) { setHost({ hideHer: true }); draw(0); }
  else if (HOLD) draw(0);   // held on its first frame until the page says play
  else { draw(0); play(); }
  addEventListener('message', e => {
    const c = e.source === parent && e.origin === location.origin && e.data && e.data.film;
    if (!c || manual) return;
    if (c === 'hello') { post({ film: 'ready' }); if (drawn) post({ film: 'drawn' }); state(); }
    else if (c === 'play') { if (!(e.data.auto && reduce)) play(); }
    else if (c === 'pause') pause();
    else if (c === 'replay') play(0);
  });
  post({ film: 'ready' }); state();
}

// The game (her note, 23 Nov 2026: "for the home film version can you repurpose what you have as a game? That can be
// loaded and then press space to play and then it scrolls through everything per users control"). It opens on her in
// the spotlight with "Press space to play". Each step plays one caption's stretch of the film at the film's own pace
// and waits at its end, the caption up and a chevron in its card, until the visitor moves on; a step asked for while
// one is still playing finishes that one at once. Back returns to the caption before, held; a part starts that part's
// first caption, with the cut into it. After the last caption one more step lets the picture come to rest, and the
// card asks to play again. Under reduced motion every step cuts straight to its caption.
// The page turns the visitor's input (space, arrow keys, the scroll wheel, a tap, its buttons) into commands:
//   {film:'hello'} {film:'next'} {film:'back'} {film:'part', i} {film:'touch', on}
// The film answers {film:'ready'}, and on every change
//   {film:'game', phase: 'title'|'play'|'hold'|'end', beat, beats, part, parts, caption}
// where beat is the caption the step is on (-1 on the title, beats once past the last) and caption its words.
function game() {
  const TITLE = 0.45;   // her in the spotlight, before "Hi"
  const HOLDS = CAPTIONS.map(c => c[1] - 0.22);   // where each step waits: its caption fully up
  const FIRST = PARTS.map(p => CAPTIONS.findIndex(c => c[0] >= p - 1e-3));
  const N = HOLDS.length, IDLE = 40;   // seconds a held frame keeps boiling before it rests
  const partOf = b => { let p = 0; while (p + 1 < PARTS.length && FIRST[p + 1] <= b) p++; return p; };
  let phase = 'title', beat = -1, t = TITLE, target = TITLE, touch = false;
  let raf = 0, last = 0, inView = true, since = performance.now(), promptAt = since;
  const draw = (now, rest = false) => {
    const waiting = phase !== 'play', calm = reduce || rest;
    setGame({ prompt: phase === 'title' ? 'play' : phase === 'end' ? 'again' : null, touch, cue: waiting,
      cueT: calm ? 0 : (now - since) / 1000, promptT: reduce ? 1 : (now - promptAt) / 1000,
      boil: waiting && !calm ? now / 1000 : null });
    g.setTransform(1, 0, 0, 1, 0, 0); render(g, t);
  };
  const report = () => post({ film: 'game', phase, beat, beats: N, part: beat < 0 ? 0 : partOf(Math.min(beat, N - 1)), parts: PARTS.length,
    caption: beat >= 0 && beat < N ? CAPTIONS[beat][2] : '' });
  const loop = now => {
    raf = 0;
    if (!inView || document.hidden) return;   // kick() starts it again when the game is back in view
    if (phase === 'play') {
      t = Math.min(target, t + Math.min(0.1, (now - last) / 1000)); last = now;
      if (t >= target) arrive(now);
      draw(now);
      if (phase === 'play' || !reduce) raf = requestAnimationFrame(loop);
      return;
    }
    if (reduce) return;
    if ((now - since) / 1000 > IDLE) { draw(now, true); return; }   // rests, still, until the next input
    if (now - last >= 1000 / 12) { last = now; draw(now); }   // twelve drawings a second, as the film is drawn
    raf = requestAnimationFrame(loop);
  };
  const kick = () => { if (!raf && inView && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const settle = now => { since = now; report(); draw(now); kick(); };
  const arrive = now => {
    t = target;
    if (target >= END) { phase = 'end'; promptAt = now; } else phase = 'hold';
    since = now; report();
  };
  const go = (from, b, to) => {   // a step: play from `from` to `to`, as caption b
    const now = performance.now();
    beat = b; target = to;
    if (reduce) { arrive(now); draw(now); return; }
    t = from; phase = 'play'; since = now; report(); draw(now); kick();
  };
  const hold = b => { beat = b; t = target = HOLDS[b]; phase = 'hold'; settle(performance.now()); };
  const title = () => { beat = -1; t = target = TITLE; phase = 'title'; promptAt = performance.now(); settle(promptAt); };
  const next = () => {
    if (phase === 'title' || phase === 'end') go(TITLE, 0, HOLDS[0]);
    else if (phase === 'play') { const now = performance.now(); arrive(now); draw(now); kick(); }   // finish this step now
    else if (beat + 1 < N) go(HOLDS[beat], beat + 1, HOLDS[beat + 1]);
    else go(HOLDS[N - 1], N, END);
  };
  const back = () => {
    if (phase === 'title') return;
    if (beat - 1 >= 0) hold(Math.min(beat, N) - 1); else title();
  };
  const part = i => { const b = FIRST[i]; if (b >= 0) go(b === 0 ? TITLE : HOLDS[b - 1], b, HOLDS[b]); };

  scaleCaps(); addEventListener('resize', () => { scaleCaps(); draw(performance.now()); });
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) kick(); }).observe(cv);
  document.addEventListener('visibilitychange', kick);
  window.DUR = DUR; window.READY = true;
  draw(performance.now()); kick();
  addEventListener('message', e => {
    const c = e.source === parent && e.origin === location.origin && e.data && e.data.film;
    if (!c) return;
    if (c === 'hello') { post({ film: 'ready' }); report(); }
    else if (c === 'next') next();
    else if (c === 'back') back();
    else if (c === 'part' && Number.isInteger(e.data.i) && e.data.i >= 0 && e.data.i < PARTS.length) part(e.data.i);
    else if (c === 'touch') { touch = !!e.data.on; draw(performance.now()); }
  });
  post({ film: 'ready' }); report();
}

// The runner (her note, 24 Nov 2026: "anyway we can make this continuous and interactive? Like the dino game that shows
// up when chrome is offline,"). It opens on her in the light with "Press space to run". The page turns the visitor's
// input (space, the up arrow, a click or a tap on the stage, its button) into one command, and the film does the rest:
//   {film:'hello'} {film:'jump'} (which also starts the run, and runs it again at the end) {film:'touch', on}
// The film answers {film:'ready'}, and on every change {film:'run', phase: 'title'|'run'|'end', cleared, hurdles}.
// Opened on its own (no page around it) it listens to the keys and taps itself. Its clock runs only while it is on
// screen; on the title and at the end it draws twelve times a second, as the film is drawn, and rests after 40 s.
function runner() {
  cv.setAttribute('aria-label', 'A running game drawn as a cartoon with captions and no sound: Kanchi Bhawalkar runs across a stage of drafting lines while the story of her work plays in captions, and space, the up arrow or a tap makes her jump the problems in her way. The captions\' full text follows.');
  const touch = parent === window && matchMedia('(hover: none) and (pointer: coarse)').matches;
  const R = createRun({ auto: Q.get('auto') === '1', touch });
  let raf = 0, last = 0, inView = true, drew = -1e9, seen = '';
  const draw = now => { g.setTransform(1, 0, 0, 1, 0, 0); R.draw(g, now); drew = now; };
  const report = () => { const s = R.phase + '|' + R.cleared(); if (s === seen) return; seen = s; post({ film: 'run', phase: R.phase, cleared: R.cleared(), hurdles: R.hurdles }); };
  scaleCaps(); addEventListener('resize', () => { scaleCaps(); draw(performance.now()); });
  if (Q.has('t')) { R.simulate(+Q.get('t'), performance.now(), Q.get('auto') !== '0'); draw(performance.now()); window.READY = true; return; }
  // The loop keeps time on performance.now(), the clock every other time here is taken on, and not on the frame's own
  // timestamp: in an iframe that has just loaded, Chrome can hand the first frames a timestamp a second behind it, which
  // held back the first drawings and the start card's pop by that second.
  const loop = () => {
    raf = 0;
    const now = performance.now();
    if (!inView || document.hidden) return;   // kick() starts it again when the runner is back in view
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    R.step(dt, now); report();
    if (R.phase === 'run') draw(now);
    else { if (now - R.idleAt > 40000) return; if (now - drew >= 1000 / 12) draw(now); }
    raf = requestAnimationFrame(loop);
  };
  const kick = () => { if (!raf && inView && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const press = () => { R.press(performance.now()); report(); draw(performance.now()); kick(); };
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) kick(); }).observe(cv);
  document.addEventListener('visibilitychange', kick);
  if (parent === window) {
    addEventListener('keydown', e => { if ((e.code === 'Space' || e.key === 'ArrowUp') && !e.repeat && !e.metaKey && !e.ctrlKey) { e.preventDefault(); press(); } });
    cv.addEventListener('pointerdown', e => { if (e.button === 0) { e.preventDefault(); press(); } });
  }
  addEventListener('message', e => {
    const c = e.source === parent && e.origin === location.origin && e.data && e.data.film;
    if (!c) return;
    if (c === 'hello') { post({ film: 'ready' }); seen = ''; report(); }
    else if (c === 'jump') press();
    else if (c === 'touch') { R.touch = !!e.data.on; draw(performance.now()); }
  });
  window.DUR = DUR; window.READY = true; window.RUN = R;
  R.shownAt = R.idleAt = performance.now(); draw(R.shownAt); kick();
  post({ film: 'ready' }); report();
}

// The vertical story (her note, 1 Dec 2026: "can we draw the whole story vertically on the homepage and the character
// moves from down as the user scrolls. It will make it more interactive and sort of a mix with the text on the left";
// then "the scroll should fully take over, also let the character interact with the scene"). The page pins this frame
// to the whole screen over a scroll track that stops at each part (a screen a part) and tells it where the reader is:
//   {film:'hello'} {film:'story', s, p, top, vh} (s: screens down the track, the page's top being the first part and
//   each stop the next; p: the same as 0..1 of the track; top: where the pinned stage sits on screen; vh: the window's
//   height) {film:'play'} (the first part plays by itself, held until the page's own opening is over)
// The film answers {film:'ready'}. story.js draws the film's ten parts as levels, one under the next, and her in them,
// from "Hi" to what she wants to build next, with every sentence of the film as a caption card hung in its part. A part
// the page stops at plays by itself; the scroll takes her down to the next (her note, 1 Dec 2026: "leave only key
// interactions to scroll the rest can be auto loaded"), and a rail shows how many parts are left. It draws every frame
// while she moves or a card comes in, twelve times a second otherwise (the drawing boils, as the film's held frames do),
// and rests after 40 s; under reduced motion a part plays as a run of stills, drawn only on a change.
// The words are also the page's (a list for screen readers), so the canvas is decorative here and the transcript empty.
function story() {
  cv.setAttribute('aria-hidden', 'true'); document.getElementById('transcript').textContent = '';
  const St = createStory({ reduce, cards: CARDS });
  let raf = 0, last = 0, inView = true, drew = -1e9, dirty = true;
  // the canvas at the screen's pixel density (up to 2), and the story told its size in CSS pixels
  const size = () => {
    const r = cv.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1);
    const w = Math.max(2, Math.round(r.width * k)), h = Math.max(2, Math.round(r.height * k));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; dirty = true; }
    St.size(cv.width, cv.height, k);
  };
  const draw = now => { St.draw(g, now); St.changed = false; drew = now; dirty = false; };
  const loop = ts => {
    raf = 0;
    const now = performance.now();
    if (!inView || document.hidden) return;   // kick() starts it again when the frame is back in view
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    St.frameAt = performance.timeOrigin + ts;   // the frame's own time, shared with the hop's frame (a skip, below)
    // under reduced motion a part still plays through, as a run of stills: drawn only when one changes
    if (St.step(dt, now)) { St.idleAt = now; if (!reduce || St.changed || dirty) draw(now); }
    else if (reduce) { if (dirty || St.changed) draw(now); return; }
    // at rest: the drawing still boils, she blinks and waves, at the film's twelve drawings a second, for a while
    else { if (now - St.idleAt > 40000 && !dirty) return; if (dirty || now - drew >= 1000 / 12) draw(now); }
    raf = requestAnimationFrame(loop);
  };
  let still = false;   // a still for checking holds its one frame
  const kick = () => { if (!still && !raf && inView && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  size();
  addEventListener('resize', () => { size(); dirty = true; St.idleAt = performance.now(); kick(); });
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) { St.idleAt = performance.now(); kick(); } }).observe(cv);
  document.addEventListener('visibilitychange', kick);
  // A still, for checking: tau=<story clock>, or s=<screens down the page's track> (p=<0..1 of it>) with the part there
  // played out, settled, on a clock of its own so every card has come to rest. top= and vh= say where the page would
  // have the stage (the default: pinned, filling the window).
  if (Q.has('p') || Q.has('s') || Q.has('tau')) {
    still = true;
    St.top = +(Q.get('top') || 0); St.vh = +(Q.get('vh') || 0);
    if (Q.has('tau')) St.force = +Q.get('tau'); else if (Q.has('s')) St.s = Math.max(0, +Q.get('s')); else St.p = Math.max(0, +Q.get('p'));
    St.play(); St.playAt = -1e9;
    let now = 1000;
    for (let i = 0; i < 6000 && St.step(1 / 30, now); i++) now += 1000 / 30;
    now += +(Q.get('settle') || 6000); St.step(0, now);
    draw(now); window.READY = true; window.STORY = St; return;
  }
  addEventListener('message', e => {
    const c = e.source === parent && e.origin === location.origin && e.data && e.data.film;
    if (!c) return;
    if (c === 'hello') post({ film: 'ready' });
    // the reader's place (s, screens down the track; p, 0..1 of it), and where the stage is on screen; dirty: under
    // reduced motion nothing eases, so a new position is drawn once, at once
    else if (c === 'story' && (Number.isFinite(e.data.s) || Number.isFinite(e.data.p))) {
      if (Number.isFinite(e.data.s)) St.s = Math.max(0, e.data.s);
      if (Number.isFinite(e.data.p)) St.p = Math.max(0, e.data.p);
      if (Number.isFinite(e.data.top)) St.top = e.data.top;
      if (Number.isFinite(e.data.vh)) St.vh = e.data.vh;
      St.idleAt = performance.now(); dirty = true; kick();
    }
    else if (c === 'play') { St.play(); St.idleAt = performance.now(); dirty = true; kick(); }
    // Skip to the projects (3 Dec 2026): she turns to go where she is until `at` (a time of day in ms), then is off
    // this stage, and the page draws her walk from there on a frame of its own (hop(), below). The film answers
    // {film:'spot', at, x, y, s, dir, air, floor}: what her feet are on, in CSS pixels of this frame, CSS pixels to a unit
    // of her figure, the way she faces, whether she is in mid air, and whether she is on the floor's own line; with no x, it could not say (nothing drawn yet).
    // {film:'back'} has her on the stage again.
    else if (c === 'skip') {
      const at = Number.isFinite(e.data.at) ? e.data.at : Date.now() + 150;
      post({ film: 'spot', at, ...(reduce ? null : St.leave(at, e.data.tx)) });
      St.idleAt = performance.now(); dirty = true; kick();
    }
    else if (c === 'back') { St.back(); St.idleAt = performance.now(); dirty = true; kick(); }
  });
  if (parent === window) St.play();   // opened on its own, the story starts at once
  window.DUR = DUR; window.READY = true; window.STORY = St;
  St.idleAt = performance.now(); draw(St.idleAt); kick();
  post({ film: 'ready' });
}

// The poster (2 Dec 2026): a page's door into the story, for the homepage with the work first. Of its mockup she wrote
// "i like option 5 but with no border for the story playing on left", then "no build this as option". The page stands
// this frame in its story column, running out to the window's left edge so the floor does, and says where things go:
//   {film:'hello'} {film:'frame', x, w, floor} (the column of this frame the card spans, and the floor's line, in CSS
//   pixels) {film:'wave'} (she waves again: the page sends it when its Play button is pointed at or focused)
// The film answers {film:'ready'} and, whenever the card comes to rest somewhere new, {film:'poster', card: {x, y, w,
// h}, floor} (CSS pixels of this frame). story.js draws the story's first moment and holds it (posterCam): the first card
// flies in on its two lines, she waves for a few seconds and then stands, blinking, and the drawing boils at the film's
// twelve drawings a second for a while before it rests. Under reduced motion it is one still, her hand up. Nothing in
// it is clickable: the page's own button, hung from the card, opens the story. Opened on its own it frames itself.
function poster() {
  cv.setAttribute('aria-hidden', 'true'); document.getElementById('transcript').textContent = '';
  const St = createStory({ reduce, cards: CARDS, poster: true });
  const WAVE = 1.2, STAND = 1.8;   // the story's clock: where she waves on "Hi", and where she stands after it
  let raf = 0, last = 0, inView = true, drew = -1e9, dirty = true, waveUntil = 0, begun = false;
  const still = Q.has('t');   // a still for checking holds its one frame
  const size = () => {
    const r = cv.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1);
    const w = Math.max(2, Math.round(r.width * k)), h = Math.max(2, Math.round(r.height * k));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; dirty = true; }
    St.size(cv.width, cv.height, k);
  };
  let said = '';
  const tell = () => {   // where the card is, for the page's button
    const b = St.box; if (!b) return;
    const s = [b.x, b.y, b.w, b.h, b.floor].map(v => v.toFixed(1)).join('|');
    if (s !== said) { said = s; post({ film: 'poster', card: { x: b.x, y: b.y, w: b.w, h: b.h }, floor: b.floor }); }
  };
  const draw = now => { St.draw(g, now); St.changed = false; drew = now; dirty = false; tell(); };
  const loop = () => {
    raf = 0;
    const now = performance.now();
    if (!inView || document.hidden) return;   // kick() starts it again when the frame is back in view
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    St.force = reduce || now < waveUntil ? WAVE : STAND;
    if (St.step(dt, now)) { St.idleAt = now; if (!reduce || St.changed || dirty) draw(now); }
    else if (reduce) { if (dirty || St.changed) draw(now); return; }
    else { if (now - St.idleAt > 40000 && now > waveUntil && !dirty) return; if (dirty || now - drew >= 1000 / 12) draw(now); }
    raf = requestAnimationFrame(loop);
  };
  const kick = () => { if (!still && !raf && inView && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const begin = () => {   // the card flies in and she waves, once the page has said where they go
    if (begun) return;
    begun = true; St.force = WAVE; St.play(); waveUntil = performance.now() + 3400;
  };
  size();
  addEventListener('resize', () => { size(); dirty = true; St.idleAt = performance.now(); kick(); });
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) { St.idleAt = performance.now(); kick(); } }).observe(cv);
  document.addEventListener('visibilitychange', kick);
  addEventListener('message', e => {
    const c = e.source === parent && e.origin === location.origin && e.data && e.data.film;
    if (!c) return;
    if (c === 'hello') { post({ film: 'ready' }); said = ''; tell(); }
    else if (c === 'frame' && [e.data.x, e.data.w, e.data.floor].every(Number.isFinite)) {
      St.frame(e.data.x, e.data.w, e.data.floor); begin();
      St.idleAt = performance.now(); dirty = true; kick();
    }
    else if (c === 'wave') { if (!reduce) waveUntil = performance.now() + 2200; St.idleAt = performance.now(); kick(); }
  });
  // a still, for checking: t=<ms since it began> draws that moment (fx, fw, ff: the frame the page would name)
  if (still) {
    if (Q.has('fw')) St.frame(+(Q.get('fx') || 0), +Q.get('fw'), +(Q.get('ff') || 0));
    St.force = WAVE; St.play(); St.playAt = -1e9;
    let now = 1000; const end = now + +Q.get('t');
    St.step(0, now);
    for (; now < end; now += 1000 / 30) { St.force = reduce || now - 1000 < 3400 ? WAVE : STAND; St.step(1 / 30, now); }
    draw(now); window.READY = true; window.STORY = St; return;
  }
  if (parent === window) begin();   // opened on its own, it frames itself and starts at once
  window.DUR = DUR; window.READY = true; window.STORY = St;
  St.idleAt = performance.now(); draw(St.idleAt); kick();
  post({ film: 'ready' });
}

// The hop (3 Dec 2026): her walk out of the story, over to the page's projects. Shown the homepage with the work first
// and asked whether it should replace the live one, she answered: "actually, keep current homepage, maybe just use the
// new font, and given option to skip to projects where the characters walks/jumps over to that screen maybe?"; of the
// leap it was first built as, "walk over and it can happen at anypoint in the scroll". The page lays this frame over
// the whole window, clear and taking no input, and keeps it empty until the reader opens its projects from the story
// (by a Skip to projects button until 5 Dec 2026, by the Design work tab since). Then
// it says where she goes, in CSS pixels of this frame, each end with her figure's scale:
//   {film:'hello'} {film:'walk', from: {x, y, s, floor}, to: {x, y, s}, at, T} (she sets off from `from` at `at`, a time
//   of day in ms, jogging level toward to.x for T ms; the story's frame draws her turning to go until then) {film:'rise', to, at, T}
//   (the ground under her, the first project's top edge, rises to `to` from `at` for T ms, and she stops there; the
//   page moves its projects on the same clock and curve) {film:'stand', to} (no walk: she is standing there; also after
//   a resize) {film:'clear'} (she is not on this page)
// The film answers {film:'ready'} and, once she has stopped, {film:'landed'}. hop.js draws her: the jog, six drawings a
// cycle by how far she has come, her shadow, her hands open to the work as she stops, and then standing, the drawing
// boiling at the film's twelve drawings a second for a while before it rests. Under reduced motion she is one still.
// The canvas is the window's size only while she is on it.
function hop() {
  cv.setAttribute('aria-hidden', 'true'); document.getElementById('transcript').textContent = '';
  const Hp = createHop({ reduce });
  let raf = 0, drew = -1e9, dirty = true, on = false, told = false;
  const size = () => {
    const r = cv.getBoundingClientRect(), k = Math.min(3, devicePixelRatio || 1);
    const w = on ? Math.max(2, Math.round(r.width * k)) : 2, h = on ? Math.max(2, Math.round(r.height * k)) : 2;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; dirty = true; }
    Hp.size(cv.width, cv.height, k);
  };
  const draw = now => { Hp.draw(g, now); Hp.changed = false; drew = now; dirty = false; };
  const loop = ts => {
    raf = 0;
    const now = performance.now();
    if (document.hidden || !on) return;
    Hp.frameAt = performance.timeOrigin + ts;   // the frame's own time, shared with the story's frame
    const need = Hp.step(now);
    if (Hp.down && !told) { told = true; post({ film: 'landed' }); }
    if (need === 2 || dirty || Hp.changed || (need === 1 && now - drew >= 1000 / 12)) draw(now);
    // until she leaves the story's stage nothing is drawn here, but the loop keeps watch for that moment
    if (need > 0 || (Hp.plan && Hp.frameAt < Hp.plan.at)) raf = requestAnimationFrame(loop);
  };
  const still = Q.has('t');   // a still for checking holds its one frame
  const kick = () => { if (!still && !raf && on && !document.hidden) raf = requestAnimationFrame(loop); };
  const begin = () => { on = true; told = false; size(); dirty = true; };
  size();
  addEventListener('resize', () => { size(); kick(); });
  document.addEventListener('visibilitychange', kick);
  const spot = o => !!o && [o.x, o.y, o.s].every(Number.isFinite);
  addEventListener('message', e => {
    const c = e.source === parent && e.origin === location.origin && e.data && e.data.film;
    if (!c) return;
    const d = e.data;
    if (c === 'hello') post({ film: 'ready' });
    else if (c === 'walk' && spot(d.from) && spot(d.to) && Number.isFinite(d.at)) { begin(); Hp.walk(d.from, d.to, d.at, d.T); kick(); }
    else if (c === 'rise' && spot(d.to) && Number.isFinite(d.at) && d.T > 0) { Hp.rise(d.to, d.at, d.T); dirty = true; kick(); }
    else if (c === 'stand' && spot(d.to)) { begin(); Hp.stand(d.to); kick(); }
    else if (c === 'clear') { Hp.clear(); on = false; size(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); }
  });
  // a still, for checking: t=<ms since she set off> of a walk from (fx, fy, fs) to (tx, ty, ts), the ground rising
  // from rise=<ms after she set off> (190) for 520 ms; floor=0: she set off from her risers, a platform or mid air
  if (still) {
    const n = (k, v) => +(Q.get(k) ?? v), r = cv.getBoundingClientRect();
    begin();
    const now = performance.now(), at = performance.timeOrigin + now - +Q.get('t');
    const to = { x: n('tx', r.width * 0.85), y: n('ty', r.height * 0.25), s: n('ts', 0.25) };
    Hp.walk({ x: n('fx', r.width * 0.3), y: n('fy', r.height * 0.8), s: n('fs', 0.34), floor: Q.get('floor') !== '0' }, to, at);
    if (+Q.get('t') >= n('rise', 190)) Hp.rise(to, at + n('rise', 190), 520);
    Hp.step(now); draw(now); window.READY = true; window.HOP = Hp; return;
  }
  window.DUR = DUR; window.READY = true; window.HOP = Hp;
  post({ film: 'ready' });
}
