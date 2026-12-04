// The intro film as a vertical story (1 Dec 2026), on /overdrive/home-scroll. Her note: "can we draw the whole story
// vertically on the homepage and the character moves from down as the user scrolls. It will make it more interactive
// and sort of a mix with the text on the left". The first build put the drawing in a frame beside the page's text, with
// her riding a lift down its side. Her notes on that: "remove this, the scroll should fully take over, also let the
// character interact with the scene, its only on the side right now", "remove this" (the Overview's description), and,
// of the story's words set as page text, "this was so much better in the video version? can we bring it back? and have
// some fun with the lyaout and positioning of it". She saw the first stretch (who she is to 605) and said "love it, build
// the rest as i sleep".
// So the story takes the whole screen, and the scroll drives it. The film's ten parts are levels, one under the next,
// each its own set (the first two are the runner's, the third the story's own, the fourth the runner's with one change,
// the rest the film's own scenes drawn as sets). She is inside each one: she waves, points at what comes up, pulls the
// knot of hand-offs taut, types a back end into being and jumps to stick the last note on the board of her master's in
// HCI, turns the television on with a remote, pushes the costly commercial tool off the stage, rides her two
// promotions up as risers, throws the key that opens decryption access, types at her desk as a player-coach, points at
// the Collections as they give the agent its context, and points out what she brings next. Between levels she drops
// through a trap in the floor, or rides a platform down (on her risers, then at her desk). The words are the film's
// caption cards, word for word, each hung where it plays: flown in on two lines, hung under the floor on chains, tied
// to the knot as a tag, run in along a wire, raised through the floor, unrolled from a rod, rolled along the strategy
// line on wheels, carried in on a belt, taped up, dropped on a bungee, drafted.
//
// Her notes on the whole of it (1 Dec 2026): "can you add some affordance to show that it can be scrolled through and
// how much is left? Also, maybe leave only key interactions to scroll the rest can be auto loaded and user doesn't have
// to scroll too much", and of the cards, "fix the space in between the text and any lines" and "even here the text is
// too close to header". So each part plays by itself, at the film's pace, from where she lands to where she waits at
// its way down, and the scroll does only the key move: taking her down to the next part. The page's track is a screen
// a part and stops at each (scroll snapping), so one scroll is one part. A rail in the margin shows how far down the
// story is and how many parts are left, and says to scroll when a part has played out.
// The page tells the film where the reader is (s, screens down the track; the page's top is the first part) and where
// the pinned stage sits on screen (top, and the window's height vh). That sets the story's clock, tau: a part the page
// stops at plays through, and between stops the way down follows the scroll. Each level's scene runs at the film's
// times (T) as tau passes through it. A card's own movements (coming in, a swing, turning over for the next sentence)
// run on the real clock once the story reaches it, so no card is left half way in.
//
// Her notes of 4 Dec 2026, made here only (the film and the runner keep their words and pictures). Of the cards "One
// example: 80% of queries ... and my team designed the experience." and "Later, Collections gave our next data agent
// the trusted context ...": "I think we can make this even more consice, we can remove the part which says my team
// designed the experience but instead say that i architected collections which in turn was instrumental in improving
// accuracy. we can skip the part where my team designed it, it downplays that, also remove those visuals and combine
// these to be one slide." So the player-coach part ends at the roadmap, her designers finishing the Collections are
// out, and the part after it is the one slide: the 80%, the Collections, the agent and its accuracy, under one card.
// And of how she got here: "I also want different visual for developer and masters in hci, and they need to be
// different sections on the same panel and not one transforming to another." So that level is two sections side by
// side (set3, below), where her Java had flown into a phone and become an app. They were first an editor with its
// server, and a prototype on a phone; asked whether those were the pictures she wanted, she answered "Show me
// options", and of eight mockups picked two: "do option 1 and option 7" (services on a message bus with a database; a
// board of wireframes and notes on an easel).
import { ink, shape, plane, ellipse, rect, rrect, path, star, sparkle, text, measure, hash, clamp, lerp, seg, ss, eo, eio,
  back, TAU, setClock, dashed, xform } from './engine/toon.js';
import { drawOwner, legDepth, rig, LOOKS } from './engine/chars.js';
import { FLOOR, INK, PAPER, BLUE, SKY, MARGIN, GRAPH, RULE, CAPS, C, st, tw, pop, popAt, ui, flatP, pill, hair, ik, mono,
  layout, drawLayout, television, productCard, P4, C4, asSet, s5, sLead, s6w, sCoach, s8, s9, crate,
  dotAt, database, FAR } from './film.js';
import { SETS } from './run.js';

const HS = 0.5;                                   // her size on the story's stage
const BX0 = 120, BX1 = 1890, BY0 = -40, BY1 = 1070;   // a level's frame, in its own units: what a wide window shows
const BW = BX1 - BX0, BH = BY1 - BY0, BCX = (BX0 + BX1) / 2, BCY = (BY0 + BY1) / 2;
const NARROW = 700, PHONE_W = 1150;               // under 700 CSS px across, the window shows 1150 units and follows her
const STRIDE = 210;                               // how far her jog's two strides carry her
const HIP = LOOKS[3].hip;                         // her hips, about which a lean tips her
const KX = 330;                                   // level 1's knot of cable
// Level 2, how she got here, in two sections (her note, 4 Dec 2026: "I also want different visual for developer and
// masters in hci, and they need to be different sections on the same panel and not one transforming to another").
// They were first built as an editor with the server it runs on, and a prototype on a phone. Asked whether those were
// the pictures she wanted, she answered "Show me options", and of eight mockups, four for each section, picked two:
// "do option 1 and option 7". So, on the left, the back-end engineer: three services on a message bus with a database
// under it, which come up piece by piece as she types at a keyboard, and then run. On the right, her master's in HCI:
// a board on an easel with a user flow worked out on it, three screens joined by arrows over four notes, the last of
// which she jumps to stick on; and her degree on the wall. A drafted line stands between the two, and nothing passes
// from one to the other: she jogs across. The level keeps its own clock (T2), in the story's own seconds, counted
// from where the film's part begins.
const AX = 880, KB = AX - 75;                     // where she types, and her keyboard on its stand
// (the back end stands clear of x 740, where a narrow window's view of the right section begins)
const SV = { x: [182, 368, 554], y: 326, w: 164, h: 100 };   // the three services
const BUS = { x0: 174, x1: 726, y: 492 };         // the message bus under them
const NODE = SV.x.map(x => x + SV.w / 2);         // where each service's line meets the bus
const GAP = NODE[1] - NODE[0];                    // how far apart they are: the messages run that far apart too
const DB = { x: 450, y: 668, k: 0.62, top: 606 }; // the database under the bus (the film's, smaller)
const DIV = 1065;                                 // the line between the two sections
const BD = { x: 1112, y: 318, w: 376, h: 300 };   // the board on its easel
const WF = [26, 152, 278].map(d => BD.x + d), WFY = BD.y + 48, WFW = 72, WFH = 122;   // the three screens of its flow
// its four notes: each one's middle, and its tilt. The last is the one she sticks on
const NOTES = [[28, 196, -0.06], [116, 206, 0.05], [204, 194, -0.03], [292, 208, 0.07]].map(([x, y, a]) => [BD.x + x + 32, BD.y + y + 32, a]);
const HX = 1542, JUMP = 56;                       // where she stands to stick it on, and how high she jumps to
const SHOW = [WF[2] + WFW / 2 + 14, WFY + WFH / 2 + 3];   // where she points once the flow is done
const DEG = { x: 1512, y: 322, w: 168, h: 122 };  // her degree
const B2 = st(2);
const T2 = { code: B2 + 0.3 };                    // she starts typing: the bus is drafted, the services come up, then the database
T2.run = T2.code + 2.1;                           // it runs: each service's light comes on, and a message from each is on the bus
T2.go = T2.run + 1.25;                            // she leaves the keyboard
T2.easel = T2.go + 0.1;                           // she turns to go: the board comes up on its easel across the line, and three notes go on it
T2.board = T2.go + 2.1;                           // she is at the board, a fourth note in her hand
T2.slap = T2.board + 0.72;                        // the top of her jump: she sticks it on
T2.flow = T2.board + 1.3;                         // the flow is drafted: a screen, an arrow, the next
T2.back = T2.board + 1.5;                         // she steps back to where the trap is
T2.tick = T2.flow + 1.6;                          // its last screen is ticked
T2.degree = T2.tick + 0.5;                        // her degree is hung
T2.end = T2.degree + 1.0;
// the messages' pace along the bus (about 146 units a second): set so that, when the part has played out, each has
// come to rest 44 past a service's line (they set off 30 past it), as in the mockup she picked
const MV = (6 * GAP + 14) / (T2.end - T2.run);
// Level 8, the Collections' slide, keeps its own times too (Q8, passed to the film's scene): the 80% and its ten
// queries, the Collections coming up and their rows filling, the agent's window, the Collections slotting into its
// context, and its accuracy. Her note, 4 Dec 2026: "we can remove the part which says my team designed the experience
// but instead say that i architected collections which in turn was instrumental in improving accuracy. we can skip the
// part where my team designed it, it downplays that, also remove those visuals and combine these to be one slide."
const B8 = st(8), Q8 = { t80: B8 + 0.4, x80: 900, y80: 320, tc: B8 + 2.2, tfill: B8 + 2.7, ta: B8 + 3.9, ttr: B8 + 4.7, t99: B8 + 6.5 };
const CLICK = C('s4.lens') - 0.8, TV_ON = CLICK + 0.36;   // level 3: she clicks the remote, and the set comes on
const RX = 330;                                   // levels 5 to 8: where she stands on her risers, and at her desk
const STEPH = 40, STEPW = [260, 200];             // her two risers, Principal and Design Manager, at her size
// each level's way down to the next: a trap she drops through, or an opening a platform carries her down through (lift)
const TRAP = [{ x: 1500, w: 144 }, { x: AX, w: 144 }, { x: 1600, w: 144 }, { x: 1600, w: 144 }, { x: 330, w: 144 },
  { x: RX, w: 290, lift: true }, { x: RX, w: 290, lift: true }, { x: 410, w: 310, lift: true }, { x: 720, w: 144 }, null];
const LIFT = { lift: true, dlift: true };

// The film's later scenes, drawn as sets (asSet in film.js: without the stage, the lights, her, her risers or her desk):
// each scale k, and where its top left corner lands (on the floor's line unless y is given)
const FS = { 4: { f: s5, k: 0.86, x: 330 }, 5: { f: sLead, k: 0.84, x: 380 }, 6: { f: s6w, k: 0.92, x: 600, y: 16 },
  7: { f: sCoach, k: 0.9, x: 160 }, 8: { f: (ctx, T) => s8(ctx, T, Q8), k: 0.92, x: 100 }, 9: { f: s9, k: 1, x: -40 } };
Object.values(FS).forEach(s => { if (s.y == null) s.y = FLOOR * (1 - s.k); });
const pt = (L, X, Y) => [FS[L].x + FS[L].k * X, FS[L].y + FS[L].k * Y];   // a point of a film scene, in its level
const filmSet = L => (ctx, T) => {
  const s = FS[L];
  ctx.save(); ctx.beginPath(); ctx.rect(-3000, -3000, 9000, 3000 + FLOOR); ctx.clip();   // cut off at the floor
  ctx.translate(s.x, s.y); ctx.scale(s.k, s.k);
  asSet(() => s.f(ctx, T));
  ctx.restore();
};

// level 4: the film's crate, the costly commercial tool, which she pushes off the stage on "retiring"
const RETIRE = C('s5.retire'), CRATE = { x: pt(4, 720, 0)[0], k: FS[4].k };
const crateX = T => CRATE.x - 120 * eio(seg(T, RETIRE - 0.62, RETIRE - 0.02)) - 1760 * eio(seg(T, RETIRE, RETIRE + 1.0));
const PUSHX = CRATE.x + 345, SHOVEX = CRATE.x - 120 + 345 - 20, PUSH0 = RETIRE - 0.77;
// level 5: the cross-platform strategy line, which the cards ride along; the seven areas; her designers
const RAIL = pt(5, 0, 104)[1], RAIL_X = [pt(5, 150, 0)[0], pt(5, 1770, 0)[0]];
const AREA = ['ld.discovery', 'ld.access', 'ld.lineage', 'ld.observability', 'ld.maturity', 'ld.instrumentation', 'ld.pipeline'];
const AREA_AT = i => pt(5, 230 + i * 243, 212);
// level 6: the wins, and the belt under the floor the cards ride in on
const WALL6 = pt(6, 290, 428), G6 = [pt(6, 690, 250), pt(6, 690, 630), pt(6, 1050, 250), pt(6, 1050, 630)];
const LOCK6 = pt(6, 1050, 250 + 14 * 0.9), BELT_Y = FLOOR + 244;
// level 9: the three plumb lines' cards
const PLUMB = [['s9.systems', pt(9, 1130, 504)], ['s9.problem', pt(9, 1430, 504)], ['s9.people', pt(9, 1730, 504)]];
// her desk, at her size: its top as far above the floor as under her hands in the film (its 512 + 384 is the drawing's)
const DESKH = () => (FLOOR - (512 + 384 + rig().sh.q.F[1])) * HS;

// ---------------------------------------------------------------- the story: a run of parts, each in one level
// act: what she does; L: the level; d: how much of the story's clock it takes; T: the film times its level's scene runs
// through meanwhile; x: where she stands, or where she goes from and to; focus: what a narrow window looks at, with her;
// look (narrow windows only): what it looks at instead, when what she points at is too far from her to show both
const SEG = [
  // 0. Who she is. She waves on "Hi", the platform drafts itself beside her, she points up at its title on "Intuit's",
  // and jogs under the drawing to the trap
  { act: 'hi', L: 0, d: 3.6, T: [0.45, 4.05], x: 560, focus: 800 },
  { act: 'intuit', L: 0, d: 4.2, T: [4.05, st(1) - 0.15], x: [560, 720], focus: 1050 },
  { act: 'walk', L: 0, d: 2.8, T: [st(1) - 0.15, st(1) - 0.05], x: [720, 1500] },
  { act: 'drop', L: 0, d: 1.6, T: [st(1) - 0.05, st(1) - 1e-3], x: 1500 },
  // 1. The platform and its users. She lands as its users come up and points to each; jogs over to the knot of
  // hand-offs, crouches and takes its end, and hauls it taut as the board turns from 45 days to seconds
  { act: 'users', L: 1, d: 4.4, T: [st(1), C('s2.find') - 0.25], x: 1500, focus: 1200 },
  { act: 'walk', L: 1, d: 2.8, T: [C('s2.find') - 0.25, C('s2.find') - 0.05], x: [1500, 560] },
  { act: 'pills', L: 1, d: 1.6, T: [C('s2.find') - 0.05, C('s2.joined') - 0.45], x: 560, focus: 900 },
  { act: 'grab', L: 1, d: 2.6, T: [C('s2.joined') - 0.45, C('s2.snap') - 0.3], x: 560, focus: 700 },
  { act: 'pull', L: 1, d: 1.4, T: [C('s2.snap') - 0.3, C('s2.snap') + 0.3], x: [560, 640], focus: 760 },
  { act: 'seconds', L: 1, d: 1.6, T: [C('s2.snap') + 0.3, C('s2.seconds') + 0.65], x: 640, focus: 920 },
  { act: 'walk', L: 1, d: 1.2, T: [C('s2.seconds') + 0.65, st(2) - 0.08], x: [640, AX] },
  { act: 'drop', L: 1, d: 1.6, T: [st(2) - 0.08, st(2) - 1e-3], x: AX },
  // 2. How she got here, in two sections (4 Dec 2026; until then the Java she typed between two braces flew into a
  // phone and became the app). She lands at the keyboard of the left one, the back-end engineer's, and types: a
  // message bus is drafted, three services come up on it and a database under it, and it runs, messages passing
  // along the bus, and she points at it. She jogs across to the right one, her master's in HCI, where a board has
  // come up on its easel with three notes on it; she jumps and sticks on a fourth, steps back, and follows the flow
  // along as its three screens are drafted, an arrow from each to the next; her degree is hung, and she cheers. The
  // level's times run at the story's own pace (each act's T is as long as its d), so what loops in it keeps time
  { act: 'code', L: 2, d: T2.go - B2, T: [B2, T2.go], x: AX, focus: 600, look: 695 },
  { act: 'walk', L: 2, d: T2.board - T2.go, T: [T2.go, T2.board], x: [AX, HX] },
  { act: 'post', L: 2, d: T2.back - T2.board, T: [T2.board, T2.back], x: HX, focus: 1400, look: 1315 },
  { act: 'walk', L: 2, d: 0.6, T: [T2.back, T2.back + 0.6], x: [HX, 1600] },
  { act: 'flow', L: 2, d: T2.end - T2.back - 0.6, T: [T2.back + 0.6, T2.end], x: 1600, focus: 1400, look: 1315 },
  { act: 'drop', L: 2, d: 1.6, T: [T2.end, T2.end + 0.05], x: 1600 },
  // 3. 605. She turns the television on with a remote; its viewing data streams into the three products, the beam
  // goes over her head, and she cheers as the revenue etches in
  { act: 'remote', L: 3, d: 3.6, T: [st(3), C('s4.lens') + 0.5], x: 1600, focus: 1120 },
  { act: 'beam', L: 3, d: 2.4, T: [C('s4.lens') + 0.5, C('s4.etch')], x: 1600, focus: 1450 },
  { act: 'cheer', L: 3, d: 3.0, T: [C('s4.etch'), C('s4.problem') + 0.55], x: 1600, focus: 1500 },
  { act: 'drop', L: 3, d: 1.6, T: [C('s4.problem') + 0.55, st(4) - 1e-3], x: 1600 },
  // 4. The catalog. She lands as it is drafted and points at it; jogs to the padlocked crate of the commercial tool,
  // leans into it and, on "retiring", shoves it off the stage; points at the click in the top five and at the chart as
  // it climbs, opens a hand to Data Copilot as it comes up and answers, and cheers at its answer. Her notes, 1 Dec 2026:
  // "this is launched intuits first ai data agent", "not ai sql writer, data copliot did much more", "500 people a month
  // a small metric I think". So the AI SQL assistant is Data Copilot, its reply shows what it did, its sentence is two
  // cards, and "twice as fast" and its badge are out; the film took the same words (1 Dec 2026, "Yes, update it"). The
  // part plays a little slower than the film here, so the two cards can be read.
  { act: 'catalog', L: 4, d: 2.4, T: [st(4), C('s5.designed') + 0.5], x: 1600, focus: 1250 },
  { act: 'walk', L: 4, d: 1.4, T: [C('s5.designed') + 0.5, PUSH0], x: [1600, PUSHX] },
  { act: 'push', L: 4, d: 3.0, T: [PUSH0, RETIRE + 1.1], x: PUSHX, focus: 850 },
  { act: 'walk', L: 4, d: 2.0, T: [RETIRE + 1.1, RETIRE + 1.4], x: [SHOVEX, 400] },
  { act: 'search', L: 4, d: 3.9, T: [RETIRE + 1.4, C('s5.96') + 0.5], x: 400, focus: 900, look: T => T >= C('s5.dial') - 0.25 ? 1560 : null },
  { act: 'sql', L: 4, d: 5.6, T: [C('s5.96') + 0.5, C('s5.explore') - 0.15], x: 400, focus: 850 },
  { act: 'answer', L: 4, d: 1.8, T: [C('s5.explore') - 0.15, C('s5.explore') + 0.75], x: 400, focus: 900 },
  { act: 'walk', L: 4, d: 0.8, T: [C('s5.explore') + 0.75, st(5) - 0.4], x: [400, RX] },
  { act: 'drop', L: 4, d: 1.6, T: [st(5) - 0.4, st(5) - 1e-3], x: RX },
  // 5. What she led. Her promotions come up under her as two risers, Principal then Design Manager; she points at the
  // cross-platform strategy and at each of the seven areas as she names it, opens a hand to her designers as they come
  // up, cheers as they step up on "promoted", then rides her risers down on a platform to the next level
  { act: 'risers', L: 5, d: 3.2, T: [st(5), C('ld.led') + 0.2], x: RX, focus: 620 },
  { act: 'strategy', L: 5, d: 2.4, T: [C('ld.led') + 0.2, C('ld.discovery') - 0.3], x: RX, focus: 900 },
  { act: 'areas', L: 5, d: 4.6, T: [C('ld.discovery') - 0.3, C('ld.pipeline') + 0.5], x: RX, focus: 1000,
    look: T => { const i = lastCue(AREA, T, 0.1); return i >= 3 ? AREA_AT(i)[0] - 420 : null; } },
  { act: 'people', L: 5, d: 3.4, T: [C('ld.pipeline') + 0.5, C('ld.promoted') - 0.2], x: RX, focus: 800 },
  { act: 'promoted', L: 5, d: 1.8, T: [C('ld.promoted') - 0.2, C('ld.promoted') + 0.95], x: RX, focus: 800 },
  { act: 'lift', L: 5, d: 2.0, T: [C('ld.promoted') + 0.95, st(6) - 1e-3], x: RX },
  // 6. The team's wins. Still on her risers, she points at the wall of tables as it turns certified, then at each
  // gauge; she throws a key to the lock of decryption access, which spins open as it lands; points at tax season
  { act: 'wall', L: 6, d: 4.2, T: [st(6), C('s6.80') + 0.5], x: RX, focus: 820 },
  { act: 'gauges', L: 6, d: 3.0, T: [C('s6.80') + 0.5, C('s6.decrypt') - 1.0], x: RX, focus: 1000, look: 1000 },
  { act: 'key', L: 6, d: 2.4, T: [C('s6.decrypt') - 1.0, C('s6.decrypt') + 0.7], x: RX, focus: 1100, look: T => T >= C('s6.decrypt') - 0.45 ? 1400 : null },
  { act: 'tax', L: 6, d: 3.0, T: [C('s6.decrypt') + 0.7, C('s6.tax') + 0.9], x: RX, focus: 1100, look: 1400 },
  { act: 'lift', L: 6, d: 2.0, T: [C('s6.tax') + 0.9, st(7) - 1e-3], x: RX },
  // 7. Hands-on, as a player-coach. Her risers sink into the floor on "hands-on" and her desk comes up on
  // "player-coach"; she types while the research windows fill and the roadmap fills, and rides down at her desk, still
  // typing. The part ends there since 4 Dec 2026: its example, Collections, is the next slide, and her designers
  // finishing the Collections are out ("we can skip the part where my team designed it ... also remove those visuals").
  // The scene's time stops short of "One example", so none of that is drawn
  { act: 'sink', L: 7, d: 1.8, T: [st(7), C('pc.hands') + 0.5], x: RX, focus: 600 },
  { act: 'desk', L: 7, d: 1.4, T: [C('pc.hands') + 0.5, C('pc.coach') + 0.45], x: RX, focus: 600 },
  { act: 'type', L: 7, d: 6.2, T: [C('pc.coach') + 0.45, C('ds.example') - 0.08], x: RX, focus: 900, look: T => T >= C('pc.pooled') - 0.3 ? 1240 : null },
  { act: 'dlift', L: 7, d: 2.0, T: [C('ds.example') - 0.08, C('ds.example') - 0.03], x: RX },
  // 8. Collections, the example, and what they did for the agent: one slide since 4 Dec 2026 ("combine these to be one
  // slide"), where it was the end of the part above and a part of its own (the agent, later). Still at her desk, she
  // points at the 80% as eight of ten queries fill in, at the Collections as they come up and their rows fill, then at
  // the agent as they slot into its context and its answers settle, and cheers at 99%; her desk sinks away and she
  // jogs to the last trap
  { act: 'reuse', L: 8, d: 2.6, T: [B8, Q8.tc - 0.25], x: RX, focus: 800, look: 695 },
  { act: 'curated', L: 8, d: 2.4, T: [Q8.tc - 0.25, Q8.ta - 0.15], x: RX, focus: 1000, look: 1150 },
  { act: 'context', L: 8, d: 3.2, T: [Q8.ta - 0.15, Q8.t99 - 0.3], x: RX, focus: 1000, look: 1315 },
  { act: 'win99', L: 8, d: 1.6, T: [Q8.t99 - 0.3, Q8.t99 + 0.9], x: RX, focus: 1000, look: 1315 },
  { act: 'away', L: 8, d: 1.2, T: [Q8.t99 + 0.9, Q8.t99 + 1.15], x: RX, focus: 600 },
  { act: 'walk', L: 8, d: 1.4, T: [Q8.t99 + 1.15, Q8.t99 + 1.5], x: [RX, 720] },
  // (a narrow window, while she waits at the trap: her, the 80% and the agent with its accuracy, all three)
  { act: 'drop', L: 8, d: 1.6, T: [Q8.t99 + 1.5, Q8.t99 + 1.6], x: 720, look: T => T <= Q8.t99 + 1.5 + 1e-6 ? 1240 : null },
  // 9. What's next. She points up at the drafting rule on "Next", at each plumb line's picture as it drops, and waves
  { act: 'next', L: 9, d: 3.4, T: [st(9), C('s9.systems') - 0.4], x: 720, focus: 1100, look: 1235 },
  { act: 'plumb', L: 9, d: 2.4, T: [C('s9.systems') - 0.4, C('s9.problem') - 0.4], x: 720, focus: 960, n: 0, look: 1235 },
  { act: 'plumb', L: 9, d: 2.2, T: [C('s9.problem') - 0.4, C('s9.people') - 0.4], x: 720, focus: 1100, n: 1, look: 1235 },
  { act: 'plumb', L: 9, d: 2.0, T: [C('s9.people') - 0.4, C('s9.people') + 0.8], x: 720, focus: 1240, n: 2, look: 1235 },
  { act: 'bow', L: 9, d: 2.2, T: [C('s9.people') + 0.8, C('s9.people') + 1.4], x: 720, focus: 1100, look: 1235 },
];
let T0 = 0; SEG.forEach(g => { g.t0 = T0; T0 += g.d; });
export const TOTAL = T0;
const FIRST = [], LAST = [];
SEG.forEach(g => { if (FIRST[g.L] == null) FIRST[g.L] = g.T[0]; LAST[g.L] = g.T[1]; });
const at = tau => {   // the part the story is in, and how far through it
  if (tau >= TOTAL) return { j: SEG.length - 1, u: 1 };
  for (let j = 0; j < SEG.length; j++) if (tau < SEG[j].t0 + SEG[j].d) return { j, u: Math.max(0, (tau - SEG[j].t0) / SEG[j].d) };
  return { j: SEG.length - 1, u: 1 };
};
const levelT = (L, tau) => { const { j, u } = at(tau), g = SEG[j]; return g.L === L ? lerp(g.T[0], g.T[1], u) : g.L > L ? LAST[L] : FIRST[L]; };
const tauOf = (L, T) => { for (const g of SEG) if (g.L === L && T <= g.T[1]) return g.t0 + g.d * clamp((T - g.T[0]) / (g.T[1] - g.T[0])); return TOTAL; };
const snapEnd = tau => { for (const g of SEG) if (tau <= g.t0 + g.d + 1e-6) return g.t0 + g.d; return TOTAL; };
const exitOf = L => SEG.find(g => g.L === L && (g.act === 'drop' || LIFT[g.act]));
const LEVELS = [SETS[0], SETS[1], set3, set4, filmSet(4), filmSet(5), filmSet(6), filmSet(7), filmSet(8), filmSet(9)];
// Each level is a part. START: where she lands in it; REST: where she waits at its way down, the part played out (the
// last part's is the end of the story). Between a part's REST and the next one's START is her way down.
const NP = LEVELS.length, START = [], REST = [];
SEG.forEach(g => { if (START[g.L] == null) START[g.L] = g.t0; });
for (let L = 0; L < NP; L++) REST[L] = L < NP - 1 ? exitOf(L).t0 : TOTAL;
/** How many parts the story has: the page's track is a screen for each after the first. */
export const PARTS = NP;

// ---------------------------------------------------------------- the caption cards
// Each is the film's card (the same face, the same words, a sentence a card), placed in its level and brought on its
// own way. Cards that share a slot share one place: where they hang, the next turns the card over; on the belt, the
// next rides in as the last rides out; taped up, the next goes on over the last. Each shows from its sentence's film
// time until the next sentence, or until she leaves the level (the last stays).
const COLLECTIONS = 'One example: 80% of queries reuse known sources, so I architected Collections, curated data domains, '
  + "which in turn were instrumental in improving our next data agent's accuracy.";
const CARD = [
  // who she is: flown in on two lines, over her shoulder; turned over for the second sentence
  { line: 0, L: 0, x: 495, y: 205, maxW: 560, how: 'ropes', slot: 'a' },
  { line: 1, L: 0, x: 495, y: 205, maxW: 560, how: 'ropes', slot: 'a', until: 'exit' },
  // the platform's users: hung under the floor on two chains
  { line: 2, L: 1, x: 900, y: 944, maxW: 1280, how: 'chains' },
  // how long it took: a tag on a string tied to the knot, turned over as the knot pulls taut
  { line: 3, L: 1, x: 300, y: 462, maxW: 260, px: 30, how: 'tag', slot: 'b' },
  { line: 4, L: 1, x: 300, y: 462, maxW: 260, px: 30, how: 'tag', slot: 'b', until: 'exit' },
  // how she got here: run in along a wire across the top of the set, over the line between its two sections
  { line: 5, L: 2, x: DIV, y: 150, maxW: 880, how: 'wire', at: [B2 + 0.3, 0], until: 'exit' },
  // 605: raised through the floor on a stage lift's two rods, to stand clear of it
  { line: 6, L: 3, x: 930, y: 657, maxW: 1000, how: 'rise', until: 'exit' },
  // the catalog: a banner on a rod, lowered from the flies and unrolled over the set, two lines across
  { line: 7, L: 4, x: 1005, y: 86, maxW: 1420, how: 'unroll', slot: 'c' },
  // (its second card names Data Copilot, and what it did is a card of its own, turned over as it answers)
  { line: 8, L: 4, x: 1005, y: 86, maxW: 1420, how: 'unroll', slot: 'c' },
  { line: 9, L: 4, x: 1005, y: 86, maxW: 1420, how: 'unroll', slot: 'c', until: 'exit' },
  // what she led: a car that rolls in along the cross-platform strategy line on two wheels
  { line: 10, L: 5, x: 1186, y: 0, maxW: 1100, how: 'trolley', slot: 'd' },
  { line: 11, L: 5, x: 1186, y: 0, maxW: 1100, how: 'trolley', slot: 'd' },
  { line: 12, L: 5, x: 1186, y: 0, maxW: 1100, how: 'trolley', slot: 'd', until: 'exit' },
  // the wins: carried in on a belt under the floor, one after the other, like goods
  { line: 13, L: 6, x: 1005, y: 0, maxW: 1300, how: 'conveyor', slot: 'e' },
  { line: 14, L: 6, x: 1005, y: 0, maxW: 1300, how: 'conveyor', slot: 'e' },
  { line: 15, L: 6, x: 1005, y: 0, maxW: 1300, how: 'conveyor', slot: 'e', until: 'exit' },
  // hands-on: slapped up on the wall over her desk with tape, each over the last, like notes
  { line: 16, L: 7, x: 430, y: 196, maxW: 560, px: 34, how: 'tape', slot: 'f', own: true, tilt: -0.03 },
  { line: 17, L: 7, x: 444, y: 204, maxW: 560, px: 34, how: 'tape', slot: 'f', own: true, tilt: 0.022, until: 'exit' },
  // Collections and the agent: dropped from the flies on a coiled cord, and bouncing. The story's own sentence (4 Dec
  // 2026), in place of the film's two: its "One example" with "and my team designed the experience" taken out, and
  // "which in turn was instrumental in improving accuracy" in her words, where the film has a sentence of its own
  // about the agent. "our next data agent": Data Copilot, earlier in the story, is Intuit's first
  { line: 19, L: 8, x: 600, y: 60, maxW: 1000, px: 38, how: 'bungee', until: 'exit', at: [Q8.t80 - 0.3, 0], text: COLLECTIONS },
  // what's next: drafted first, construction lines past its corners, then inked in, under the floor
  { line: 20, L: 9, x: 1005, y: 950, maxW: 1200, how: 'drafted', slot: 'h' },
  { line: 21, L: 9, x: 1005, y: 950, maxW: 1200, how: 'drafted', slot: 'h', until: 'end' },
];
const cardText = c => c.text || CAPS[c.line][2];   // a card's words: the film's, unless the story's own
CARD.forEach(c => {
  const [t0, t1] = c.at || CAPS[c.line];   // a card's film times: its sentence's, unless the story's own
  c.a = tauOf(c.L, t0);
  const ex = exitOf(c.L);
  c.b = c.until === 'end' ? Infinity : c.until === 'exit' ? ex.t0 + (LIFT[ex.act] ? 0.12 : 0.2) * ex.d : tauOf(c.L, t1);
});
/** The story's words, for the page: every sentence of its cards, in order. */
export const LINES = CARD.map(cardText);

export function createStory({ reduce = false, cards = '', poster = false } = {}) {
  SOFT = LOOK[cards] ? cards : '';   // the caption cards drawn softer, where the page asks for it (the soft cards, below)
  const S = { reduce, p: 0, s: NaN, top: 0, vh: 0, cw: 2, ch: 2, dpr: 1, played: false, playAt: -1e9, force: null,
    clk: 0, tau: 0, T: LEVELS.map((_, i) => FIRST[i]), D: 1200, cam: null, H: null, kick: -1e9, talk: 0, idleAt: 0,
    belt: 0, wait: false, waitAt: -1e9, changed: true,
    cards: CARD.map(c => ({ ...c, on: false, t: -1e9, flip: false, swap: false, g: null })) };
  S.play = () => { if (!S.played) { S.played = true; S.playAt = performance.now(); } };
  // a poster (below, posterCam): the column of the frame its card spans and where its floor line goes, in CSS pixels
  S.poster = poster ? { x: 0, w: 0, floor: 0 } : null; S.box = null;
  S.frame = (x, w, floor) => { if (S.poster) { S.poster = { x, w, floor }; S.changed = true; } };
  S.size = (cw, ch, dpr) => { S.cw = cw; S.ch = ch; S.dpr = dpr; };
  // Skipping to the projects (3 Dec 2026, "given option to skip to projects where the characters walks/jumps over to
  // that screen", then "walk over and it can happen at anypoint in the scroll"): wherever she is, she turns the way
  // out (tx, across this frame in CSS pixels) and comes to the first drawing of her jog by `at` (a time of day in ms),
  // and then is off this stage: the page draws her walk over to its projects on a frame of its own (hop.js), from that
  // same drawing. leave() answers where she stands, for that frame. back() has her here again.
  S.leaving = null; S.gone = false;
  S.leave = (at, tx) => {
    const sp = spot(S); if (!sp) return null;
    S.leaving = { at, t0: performance.timeOrigin + performance.now(), dir: Number.isFinite(tx) && tx < sp.x ? -1 : 1 };
    S.gone = false; S.changed = true;
    return { ...sp, dir: S.leaving.dir };
  };
  S.back = () => { S.leaving = null; S.gone = false; S.changed = true; };
  S.step = (dt, now) => step(S, dt, now);
  S.draw = (ctx, now) => draw(ctx, S, now);
  return S;
}

// where she stands in this frame: what her feet are on (the floor, her risers, a platform), in CSS pixels, and CSS
// pixels to a unit of her figure; floor: that is her level's floor line, which runs the width of the window; air: she
// is falling to the next part, with nothing under her
function spot(S) {
  if (!S.cam || !S.H) return null;
  const { cam, H } = S, dpr = S.dpr, cyW = cam.l * S.D + BCY, { j, u } = at(S.tau), g = SEG[j];
  const air = g.act === 'drop' && u >= 0.42 && u < 0.8, level = Math.round((H.base - FLOOR) / S.D);
  return { x: ((H.P.x - cam.cx) * cam.k + S.cw / 2) / dpr, y: ((H.base - cyW) * cam.k + cam.cyS) / dpr, s: cam.k * HS / dpr,
    air, floor: !air && !LIFT[g.act] && Math.abs(H.base - (level * S.D + FLOOR)) < 0.5 };
}

// ---------------------------------------------------------------- a tick
// Where the reader has the story: the part (j) the page stops at, or m (0..1) of the way from part j down to the next
// while the page moves between stops. The page's top is the first part, and each screen down its track the next.
function where(S) {
  let s = Number.isFinite(S.s) ? S.s : clamp(S.p) * (NP - 1);
  s = clamp(s, 0, NP - 1);
  const r = Math.round(s);
  if (Math.abs(s - r) < 0.02) s = r;   // at a stop, give or take a pixel
  const j = Math.min(NP - 1, Math.floor(s));
  return { j, m: s - j };
}
// where the story is going: want, the story's clock there; j, the part (-1 for a still); m, as above
function goal(S) {
  if (S.force != null) return { want: clamp(S.force, 0, TOTAL), j: -1, m: 0 };
  if (!S.played) return { want: 0, j: 0, m: 0 };
  const { j, m } = where(S);
  return { want: m > 0 ? lerp(REST[j], START[j + 1], m) : REST[j], j, m };
}
const partOf = tau => SEG[at(Math.min(tau, TOTAL - 1e-6)).j];
// The story's clock, a tick on toward where it is going. A part the page stops at plays by itself at the film's pace,
// from where she lands to where she waits at its way down. Between stops the way down follows the page, and catches up
// faster the further behind it is. Going on before a part has played out cuts to its last moment first, and going back
// above a part cuts to where she landed in it and takes her back up the way she came.
function advance(S, dt, G) {
  const W = G.want;
  let t = S.clk;
  if (Math.abs(W - t) <= 1e-4) return W;
  const k = partOf(t).L;
  const toward = (to, from) => { const gap = to - from, v = clamp(2.4 * Math.abs(gap), 1, 14); return from + Math.sign(gap) * Math.min(Math.abs(gap), v * dt); };
  if (G.m === 0 && G.j >= 0 && W > t) {   // stopped at a part
    const s0 = START[G.j];
    if (t >= s0 - 1e-6) return Math.min(W, t + dt);   // it plays
    if (s0 - t > 6) t = s0 - 1.6;                      // from far above: straight down into it
    else if (t < REST[k] - 0.3) t = REST[k] - 0.3;     // the part she is in, left before its end
    return toward(s0, t);
  }
  if (W > t) {
    if (t < REST[k] - 0.3 && W > REST[k]) t = REST[k] - 0.3;
    if (W - t > 14) t = W - 4;   // a long way: most of it at once
  } else {
    if (W < START[k] - 1e-6 && t > START[k] + 0.05) t = START[k] + 0.05;
    if (t - W > 14) t = W + 4;
  }
  return toward(W, t);
}
// one tick; true while anything is still on its way (the loop then draws every frame)
function step(S, dt, now) {
  let busy = false;
  const G = goal(S), was = S.tau;
  if (S.reduce) {
    // reduced motion: no in-betweens. A part the page stops at still plays through at the film's pace, as a run of
    // stills (each of its steps shown as it ends); between stops the story shows where it is going.
    if (G.m === 0 && G.j >= 0 && G.want > S.clk) S.clk = Math.min(G.want, Math.max(S.clk, START[G.j]) + dt);
    else S.clk = G.want;
    S.tau = snapEnd(S.clk);
    busy = Math.abs(G.want - S.clk) > 1e-4;
  } else {
    S.clk = advance(S, dt, G);
    S.tau = S.clk;
    busy = Math.abs(G.want - S.clk) > 1e-4;
  }
  // a part played out, waiting for the reader to scroll on (the last part: the end of the story, with the page's
  // buttons under it)
  const wait = S.played && G.j >= 0 && G.m === 0 && Math.abs(S.clk - REST[G.j]) <= 1e-4;
  if (wait !== S.wait) { S.wait = wait; S.waitAt = now; S.changed = true; }
  if (S.tau !== was) S.changed = true;
  LEVELS.forEach((_, i) => { S.T[i] = levelT(i, S.tau); });
  // the cards: which are up, and whether one gives way to the next in its slot
  const changed = [];
  S.cards.forEach((c, i) => { const on = S.played && S.tau >= c.a && S.tau < c.b; if (on !== c.on) { c.on = on; c.t = now; changed.push(i); } });
  if (changed.length) S.changed = true;
  changed.forEach(i => {
    const c = S.cards[i];
    c.swap = c.slot != null && changed.some(k => k !== i && S.cards[k].slot === c.slot && S.cards[k].on !== c.on);
    c.flip = c.swap && FLIPS.has(c.how);
    if (c.on && !S.reduce) S.talk = now + cardText(c).length / 22 * 1000;   // she says it, at the film's reading pace
  });
  if (!S.reduce && (S.cards.some(c => now - c.t < 2600) || now - S.kick < 2600)) busy = true;
  // the belt under the wins runs while a card rides it
  if (!S.reduce && S.cards.some(c => c.how === 'conveyor' && (p => p && (p.e < 1 || p.x > 0))(phase(S, c, now)))) S.belt += dt * 640;
  spacing(S);
  // skipping to the projects: she leaves this stage on the frame the page's own drawing of her begins (S.frameAt: the
  // time of the frame being drawn, which the two frames share), and every frame is drawn until she has, that one
  // included, so she is never left on it
  if (S.leaving && !S.gone) {
    busy = true;
    if ((S.frameAt ?? performance.timeOrigin + now) >= S.leaving.at) { S.gone = true; S.changed = true; }
  }
  S.H = herPose(S, now);
  return camera(S, dt) || busy;
}

// ---------------------------------------------------------------- the window
// The band of the canvas the level is fitted into, in CSS pixels (f0 to f1, about cy, at scale k): under the site's
// floating nav with room to spare ("even here the text is too close to header", 1 Dec 2026), off the window's foot, and
// on a wide window clear of a gutter each side, the right one holding the rail (rail(), below). While the page's
// header is still above the stage, or the page's buttons have come up under it at the end, the band is the part of the
// stage on screen. A wide window shows a level whole; a narrow one shows PHONE_W units of it across, following her,
// with room under the floor for the cards and the rail along the window's foot.
const NAV = [100, 128], GUT = 60, FOOT = 64;   // the nav and room under it (phones, wider), a wide window's gutters, a phone's rail
function band(S, pinned) {
  const dpr = S.dpr, cssW = S.cw / dpr, cssH = S.ch / dpr, narrow = cssW < NARROW, nav = cssW >= 768 ? NAV[1] : NAV[0];
  const vh = S.vh || cssH, top = pinned ? 0 : S.top;
  const f0 = Math.max(0, nav - top), f1 = Math.max(Math.min(cssH, vh - top) - (narrow ? FOOT : 14), f0 + 160);
  if (narrow) {
    const k = cssW / PHONE_W, m = Math.max(10, (f1 - f0 - (BH * k + 150)) / 2);
    return { k, cy: f0 + m + BH / 2 * k, narrow, f0, f1 };
  }
  return { k: Math.min((cssW - 2 * GUT) / BW, (f1 - f0) / BH), cy: (f0 + f1) / 2, narrow, f0, f1 };
}
// how far apart the levels are: far enough that, pinned, the window shows one level and none of the next or the last
function spacing(S) {
  if (S.poster) { S.D = 3000; return; }   // a poster shows one level, and its lines run up as far as its frame does
  const b = band(S, true);
  S.D = Math.max(1200, BCY + 90 + (S.ch / S.dpr - b.cy) / b.k, 1130 - BCY + b.cy / b.k);
}
// the level the window shows: down a level as she falls through a trap, or as her platform carries her down
const levelAt = (g, u) => g.act === 'drop' ? g.L + eio(seg(u, 0.45, 0.88)) : LIFT[g.act] ? g.L + eio(seg(u, 0.18, 0.82)) : g.L;
function camera(S, dt) {
  if (S.poster) return false;   // a poster is framed as it is drawn (posterCam)
  const b = band(S, false), { j, u } = at(S.tau), g = SEG[j], dpr = S.dpr;
  let cx = BCX;
  if (b.narrow) {
    const lk = typeof g.look === 'function' ? g.look(S.T[g.L]) : g.look;
    cx = clamp(lk ?? lerp(S.H.P.x, g.focus ?? S.H.P.x, 0.6), BX0 + PHONE_W / 2, BX1 - PHONE_W / 2);
  }
  const want = { k: b.k * dpr, cyS: b.cy * dpr, cx, l: levelAt(g, u), narrow: b.narrow };
  const c = S.cam;
  if (!c || S.reduce || c.narrow !== want.narrow) { S.cam = want; return false; }
  const a = 1 - Math.exp(-dt * 7);
  let busy = false;
  [['k', 1e-4], ['cyS', 0.4], ['cx', 0.4]].forEach(([key, eps]) => {
    const d = want[key] - c[key];
    if (Math.abs(d) > eps) { c[key] += d * a; busy = true; } else c[key] = want[key];
  });
  c.l = want.l;
  return busy;
}

// ---------------------------------------------------------------- drawing a frame
function draw(ctx, S, now) {
  if (S.poster) { if (!S.H) step(S, 0, now); posterCam(ctx, S); }
  else if (!S.cam || !S.H) step(S, 0, now);
  const cw = ctx.canvas.width, ch = ctx.canvas.height, cam = S.cam, k = cam.k;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cw, ch);
  setClock(S.reduce ? 0 : now / 1000);   // the drawing boils on the real clock, as the film's held frames do
  const cyW = cam.l * S.D + BCY;          // the world's point at the band's middle
  const v = { x0: cam.cx - cw / 2 / k, x1: cam.cx + cw / 2 / k, y0: cyW - cam.cyS / k, y1: cyW + (ch - cam.cyS) / k };
  ctx.setTransform(k, 0, 0, k, cw / 2 - cam.cx * k, cam.cyS - cyW * k);
  LEVELS.forEach((_, i) => {
    const y = i * S.D;
    if (y + 1100 < v.y0 || y + 1100 - S.D > v.y1) return;
    level(ctx, S, i, { x0: v.x0, x1: v.x1, y0: v.y0 - y, y1: v.y1 - y }, now);
  });
  her(ctx, S, now);
  if (S.poster) return;   // a poster has no rail, and the page fades its lines itself
  if (cam.narrow) foot(ctx, S, now, cyW);
  else underNav(ctx, S);
  rail(ctx, S, now);
}
// A poster: the story's first moment, held, as a page's door into the story (2 Dec 2026). Of the homepage with the work
// first she wrote "i like option 5 but with no border for the story playing on left", and of its mockup, "no build
// this as option". The page gives the film a frame that runs from the window's left edge to a little past its story
// column, names that column (x and w, across the frame) and where the floor's line goes (floor, down it), all in CSS
// pixels, and the first card is fitted across the column with the floor on the line: the card on its two lines, her
// under it, the ruled floor, and nothing else of the level. S.box is where the card came to rest in the frame.
function posterCam(ctx, S) {
  const p = S.poster, dpr = S.dpr, c = S.cards[0], W = S.cw / dpr, H = S.ch / dpr;
  const B = geo(ctx, c, c.maxW, c.x, c.y, c.px || 40).B;
  const w = p.w > 0 ? p.w : Math.max(120, W - 96), x = p.w > 0 ? p.x : (W - w) / 2, fl = p.floor > 0 ? p.floor : H - 24;
  const k = w / B.w;   // CSS pixels to a unit: the card as wide as the column
  S.cam = { k: k * dpr, cx: B.x - (x - W / 2) / k, cyS: (fl - (FLOOR - BCY) * k) * dpr, l: 0, narrow: false };
  S.box = { x, y: fl - (FLOOR - B.y) * k, w, h: B.h * k, floor: fl };
}
// On a wide window, whatever reaches up past the band's top (the lines the cards hang from, a level leaving by the top
// between parts) fades out before the site's floating nav, so no line runs up beside its words. Before the stage is
// pinned the band's top is the stage's own, under the page's header, and nothing fades.
function underNav(ctx, S) {
  const b = band(S, false), dpr = S.dpr, y1 = (b.f0 - 8) * dpr, y0 = Math.max(0, b.f0 - 78) * dpr;
  if (y1 <= 0) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = g; ctx.fillRect(0, 0, ctx.canvas.width, y1);
  ctx.restore();
}

// A level: its scene at its own film time, what she uses there, its floor, and (on a wide window) its cards. Clipped to
// its band, so nothing of it reaches the level above or the one below.
function level(ctx, S, i, v, now) {
  const T = S.T[i];
  ctx.save(); ctx.translate(0, i * S.D);
  ctx.beginPath(); ctx.rect(v.x0 - 80, 1100 - S.D, v.x1 - v.x0 + 160, S.D); ctx.clip();
  if (!S.poster) LEVELS[i](ctx, T);   // a poster is her, her card and the floor
  floor(ctx, S, i, v);
  if (i === 1) knot(ctx, S, T);
  if (i === 2) stand(ctx, T);
  if (i === 4) crateIn(ctx, T, v);
  if (!S.cam.narrow) {
    if (i === 5) track(ctx, T, v);
    if (i === 6) belt(ctx, S, v);
    S.cards.forEach(c => { if (c.L === i) card(ctx, S, c, now, v); });
  }
  ctx.restore();
}

// A level's floor: the film's drafting rule, an ink line with Ledger Blue ticks (a long one every fifth), across the
// window. Its trap is marked by two small notches; it opens as she drops, its flap hanging from the left edge. A lift's
// opening is wider and has no flap: the platform is a piece of the floor.
function floor(ctx, S, i, v) {
  const y = FLOOR, xa = v.x0 - 40, xb = v.x1 + 40, tr = TRAP[i], a = tr ? trap(S, i) : 0, hw = tr ? tr.w / 2 : 0;
  const gap = a > 0 ? [tr.x - hw, tr.x + hw] : null;
  const rule = (p, q, sd) => { if (q > p) ink(ctx, [[p, y], [q, y]], 3.2, { color: INK, seed: sd, taper: false, wob: 0.1 }); };
  if (gap) { rule(xa, gap[0], 4201 + i * 7); rule(gap[1], xb, 4202 + i * 7); } else rule(xa, xb, 4201 + i * 7);
  ctx.save(); ctx.fillStyle = BLUE;
  for (let n = Math.ceil(xa / 48); n * 48 < xb; n++) {
    const x = n * 48; if (gap && x > gap[0] - 6 && x < gap[1] + 6) continue;
    ctx.fillRect(x - 1.2, y + 9, 2.4, n % 5 === 0 ? 20 : 9);
  }
  ctx.restore();
  if (!tr) return;
  if (!gap) [tr.x - hw, tr.x + hw].forEach((x, s) => hair(ctx, [[x, y + 3], [x, y + 15]], 2.4, INK, 4210 + i * 3 + s));
  else if (tr.lift) [tr.x - hw, tr.x + hw].forEach((x, s) => hair(ctx, [[x, y - 1], [x, y + 20]], 3, INK, 4214 + i * 3 + s));
  else { const ang = a * 1.48; hair(ctx, [[tr.x - hw, y], [tr.x - hw + tr.w * Math.cos(ang), y + tr.w * Math.sin(ang)]], 5, INK, 4212 + i * 3); }
}
const trap = (S, i) => {   // how far open level i's way down is: open under her as she goes, and shut once she is through
  const { j, u } = at(S.tau), g = SEG[j];
  if (g.L !== i) return 0;
  if (g.act === 'drop') return ss(seg(u, 0.12, 0.22)) * (1 - ss(seg(u, 0.64, 0.8)));
  if (LIFT[g.act]) return ss(seg(u, 0.06, 0.16)) * (1 - ss(seg(u, 0.86, 0.96)));
  return 0;
};

// ---------------------------------------------------------------- level 1: the knot of hand-offs
// A tangle of cable on the floor, as the runner's hurdle: its left plug lies on the floor, its right end is the one
// she picks up. As she hauls it, it pulls into one straight blue line, as the cables in the set behind her snap taut.
// Once the board says seconds she lets it drop, and it lies straight on the floor.
const PLUG = [KX + 137, FLOOR - 8];
function plugAt(S, T) {
  if (T >= C('s2.seconds') - 0.05) return [600, FLOOR - 8];
  const H = S.H;
  if (H && H.hold > 0 && H.level === 1) { const h = H.hand; return [lerp(PLUG[0], h[0], H.hold), lerp(PLUG[1], h[1] - S.D, H.hold)]; }
  return PLUG;
}
function knot(ctx, S, T) {
  const u = seg(T, C('s2.snap') - 0.25, C('s2.snap')), e = eio(u), c = u > 0.5 ? BLUE : GRAPH, x = KX, F = FLOOR, sd = 4400;
  const p = plugAt(S, T);
  hair(ctx, [[x - 128, F - 6], [x - 50, lerp(F - 22, F - 6, e)]], 3, c, sd);
  const a = [x + 50, lerp(F - 26, F - 6, e)], m = [(a[0] + p[0]) / 2, Math.max(a[1], p[1]) + lerp(30, 0, e)];
  hair(ctx, bez(a, m, m, [p[0] - 9, p[1] + 2]), 3, c, sd + 1);
  ui(ctx, rrect(x - 150, F - 13, 22, 13, 4), PAPER, 2.2, sd + 2);
  for (let i = 0; i < 6; i++) {
    const rx = lerp(30 + 26 * hash(sd, i), 52, e), ry = lerp(24 + 18 * hash(sd, i + 3), 0.6, e);
    const ox = lerp((hash(sd, i + 9) - 0.5) * 44, 0, e), oy = lerp((hash(sd, i + 12) - 0.5) * 28, 0, e), rot = lerp(hash(sd, i + 6) * Math.PI, 0, e);
    ink(ctx, ellipse(x + ox, lerp(F - 48 + oy, F - 6, e), rx, ry, 32, 0, TAU, rot), 3, { closed: true, color: c, taper: false, wob: 0.12, seed: sd + 10 + i });
  }
  ui(ctx, rrect(p[0] - 11, p[1] - 6, 22, 13, 4), PAPER, 2.2, sd + 3);
}

// ---------------------------------------------------------------- level 2: two sections on one panel
// The back-end engineer, on the left, and her master's in HCI, on the right, with a drafted line between them (her
// note, 4 Dec 2026: "different sections on the same panel and not one transforming to another"). Each has its own
// picture, which she picked from mockups ("do option 1 and option 7"), and its own label under the floor.
const small = (ctx, s, x, y, o = {}) => mono(ctx, s, x, y, { px: 15, fill: GRAPH, track: 2, ...o });   // a label inside a picture
function set3(ctx, T) {
  const ud = eo(seg(T, B2 + 0.05, B2 + 0.75));   // the line between the two, drafted as she lands
  if (ud > 0) dashed(ctx, [[DIV, 292], [DIV, lerp(292, FLOOR - 16, ud)]], 1.8, 10, 10, 0, GRAPH);
  backend(ctx, T);
  popAt(ctx, pop(T, B2 + 0.35), DB.x, 840, () => mono(ctx, 'JAVA BACK-END ENGINEER', DB.x, 846, {}));
  board(ctx, T);
  degree(ctx, T);
  popAt(ctx, pop(T, T2.easel + 0.3), 1280, 840, () => mono(ctx, 'HCI: HUMAN-COMPUTER INTERACTION', 1280, 846, {}));
}
// The back end, which comes up as she types: a message bus drafted across, then three services, one after another,
// each with its line down to the bus, then a database under it. Then it runs: each service's light comes on and it
// puts a message on the bus, and from then on messages pass along the bus, left to right, a service apart. A
// service's light swells as one passes under it, and each that passes the middle sends a record down to the
// database, whose lights are busy. The words in it name its parts; nothing in it is a claim.
function backend(ctx, T) {
  const { x0, x1, y: by } = BUS, live = T >= T2.run, up = i => T2.code + 0.35 + i * 0.4, tdb = T2.code + 1.5;
  // how far the messages have come since it began to run (each sets off 30 past its service's line), and how long
  // since one last passed under a service
  const run = MV * Math.max(0, T - T2.run), past = (30 + run) % GAP / MV;
  NODE.forEach((cx, i) => {   // each service's line down to the bus, drawn once the service is up
    const u = eo(seg(T, up(i) + 0.2, up(i) + 0.38));
    if (u > 0) hair(ctx, [[cx, SV.y + SV.h], [cx, lerp(SV.y + SV.h, by - 8, u)]], 2.6, INK, 7400 + i);
  });
  SV.x.forEach((x, i) => {   // the services: a card each, its light off until it runs
    const on = T >= T2.run + i * 0.12, lx = x + SV.w - 26, ly = SV.y + 26;
    popAt(ctx, pop(T, up(i), 0.28), x + SV.w / 2, SV.y + SV.h / 2, () => {
      flatP(ctx, rrect(x + 7, SV.y + 7, SV.w, SV.h, 14), SKY);
      ui(ctx, rrect(x, SV.y, SV.w, SV.h, 14), PAPER, 2.8, 7403 + i);
      text(ctx, '{ }', x + 20, SV.y + 50, { font: '500 32px Plex', fill: BLUE });
      dotAt(ctx, lx, ly, on && past < 0.16 ? 7.6 : 6, on ? BLUE : RULE);
      pill(ctx, x + 20, SV.y + 68, SV.w - 64, 8, GRAPH); pill(ctx, x + 20, SV.y + 82, SV.w - 96, 7, RULE);
    });
    const r = seg(T, T2.run + i * 0.12, T2.run + i * 0.12 + 0.45);   // its light comes on: a ring spreads from it, and is gone
    if (r > 0 && r < 1) { ctx.save(); ctx.globalAlpha *= 1 - ss(r);
      ink(ctx, ellipse(lx, ly, 8 + 24 * eo(r), 8 + 24 * eo(r), 24), 2.4, { closed: true, color: BLUE, taper: false, seed: 7440 + i }); ctx.restore(); }
  });
  // the bus: a Ledger Blue pipe with a white core, capped at each end, drafted from the left as she starts to type
  const ub = eo(seg(T, T2.code, T2.code + 0.5));
  if (ub > 0) {
    const xe = lerp(x0, x1, ub);
    ink(ctx, [[x0, by], [xe, by]], 18, { color: BLUE, taper: false, wob: 0, seed: 7410 });
    ink(ctx, [[x0, by], [xe, by]], 5, { color: PAPER, taper: false, wob: 0, seed: 7411 });
    ui(ctx, rrect(x0 - 7, by - 16, 14, 32, 5), BLUE, 2, 7412);
    popAt(ctx, pop(T, T2.code + 0.46, 0.2), x1, by, () => ui(ctx, rrect(x1 - 7, by - 16, 14, 32, 5), BLUE, 2, 7413));
  }
  NODE.forEach((cx, i) => popAt(ctx, pop(T, up(i) + 0.34, 0.2), cx, by, () => ui(ctx, ellipse(cx, by, 9, 9, 16), PAPER, 2.6, 7414 + i)));
  // the messages on it: one from each service as it begins to run, then a steady run, in at the left end and out at the right
  if (live) for (let k = 0; k < 3; k++) {
    const born = T2.run + k * 0.12, d = (NODE[0] - x0 + 30 + run + k * GAP) % (3 * GAP);
    if (T < born || d > x1 - x0) continue;
    envelope(ctx, x0 + d, by - 30.5, Math.min(pop(T, born, 0.22), clamp(d / 22), clamp((x1 - x0 - d) / 22)), 7420 + k * 2);
  }
  // the database, on its own line from the middle of the bus, and the record each message that passes sends down to it
  const us = eo(seg(T, tdb, tdb + 0.18));
  if (us > 0) hair(ctx, [[DB.x, by + 9], [DB.x, lerp(by + 9, DB.top, us)]], 2.6, INK, 7430);
  popAt(ctx, pop(T, tdb + 0.12, 0.28), DB.x, DB.top, () => { ctx.save(); ctx.translate(DB.x, DB.y); ctx.scale(DB.k, DB.k); database(ctx, 0, 0, T, live); ctx.restore(); });
  const q = (run + 30) / GAP - 1, v = q >= 0 ? (q - Math.floor(q)) * GAP / MV / 0.26 : 2;
  if (v < 1) ui(ctx, ellipse(DB.x, lerp(by + 14, DB.top - 8, v), 6.5, 6.5, 12), PAPER, 2.2, 7431, BLUE);
  popAt(ctx, pop(T, up(0) + 0.1), SV.x[0] + 44, 305, () => small(ctx, 'SERVICES', SV.x[0], 310, { align: 'left' }));
  popAt(ctx, pop(T, T2.code + 0.5), x1 - 56, by + 33, () => small(ctx, 'MESSAGE BUS', x1, by + 38, { align: 'right' }));
  popAt(ctx, pop(T, tdb + 0.3), DB.x + 136, 671, () => small(ctx, 'DATABASE', DB.x + 92, 676, { align: 'left' }));
}
// a message on the bus: a small letter, its flap shut
function envelope(ctx, x, y, k, sd) {
  popAt(ctx, k, x, y, () => {
    ui(ctx, rrect(x - 14, y - 9.5, 28, 19, 4), PAPER, 2, sd, BLUE);
    hair(ctx, [[x - 14, y - 9.5], [x, y + 0.5], [x + 14, y - 9.5]], 1.6, BLUE, sd + 1);
  });
}
// The board of her master's, which comes up on its easel as she comes across: USER FLOW, and under it three notes that
// go on one after another. The fourth is hers: she jumps and sticks it on (herPose, 'post'). Then the flow is worked
// out above them: each screen drafted in blue and inked in, an arrow drawn from it to the next, and a tick on the
// last. The screens' bars stand for words, as on the site's own drawings; nothing in it is a claim.
function board(ctx, T) {
  const { x, y, w, h } = BD;
  popAt(ctx, pop(T, T2.easel, 0.32), x + w / 2, FLOOR, () => {
    [x + 50, x + w - 50].forEach((lx, i) => hair(ctx, [[lx, y + h], [lx + (i ? 18 : -18), FLOOR]], 4.4, INK, 7800 + i));
    flatP(ctx, rrect(x + 8, y + 8, w, h, 10), SKY); ui(ctx, rrect(x, y, w, h, 10), PAPER, 3, 7802);
    small(ctx, 'USER FLOW', x + 20, y + 30, { align: 'left' });
  });
  NOTES.forEach(([nx, ny, a], i) => {
    if (i < 3) return note(ctx, nx, ny, a, i, pop(T, T2.easel + 0.3 + i * 0.1, 0.2));
    if (T < T2.slap) return;   // until then it is in her hand
    note(ctx, nx, ny, a, i, 1 + 0.14 * (1 - eo(seg(T, T2.slap, T2.slap + 0.22))));
    const r = seg(T, T2.slap, T2.slap + 0.4);   // it is on: a ring spreads from it, and is gone
    if (r < 1) { ctx.save(); ctx.globalAlpha *= 1 - ss(r);
      ink(ctx, ellipse(nx, ny, 36 + 26 * eo(r), 36 + 26 * eo(r), 30), 2.6, { closed: true, color: BLUE, taper: false, seed: 7828 }); ctx.restore(); }
  });
  WF.forEach((sx, i) => {
    const t0 = T2.flow + i * 0.5, d = eo(seg(T, t0, t0 + 0.3)), land = ss(seg(T, t0 + 0.24, t0 + 0.46));
    if (d > 0 && land < 1) { const R = rrect(sx, WFY, WFW, WFH, 10);   // drafted in blue,
      ctx.save(); ctx.globalAlpha *= 1 - land;
      ink(ctx, [...R, R[0]], 1.8, { color: BLUE, upto: d, taper: false, wob: 0.12, seed: 7830 + i, breaks: 0.03 }); ctx.restore(); }
    if (land > 0) { ctx.save(); ctx.globalAlpha *= land; screen(ctx, T, i, sx); ctx.restore(); }   // then inked in
    if (i < 2) flowArrow(ctx, [sx + WFW + 8, WFY + 62], [WF[i + 1] - 10, WFY + 62], eo(seg(T, t0 + 0.42, t0 + 0.66)), 7812 + i * 2);
  });
  const r = seg(T, T2.tick + 0.08, T2.tick + 0.55), cx = WF[2] + WFW / 2, cy = WFY + 56;   // the tick's ring
  if (r > 0 && r < 1) { ctx.save(); ctx.globalAlpha *= 1 - ss(r);
    ink(ctx, ellipse(cx, cy, 18 + 26 * eo(r), 18 + 26 * eo(r), 30), 2.4, { closed: true, color: BLUE, taper: false, seed: 7829 }); ctx.restore(); }
}
// a note on the board, or in her hand: a tilted square of Sky Wash with two or three lines on it
function note(ctx, x, y, a, i, k = 1) {
  if (k <= 0.001) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(k, k);
  ui(ctx, rect(-32, -32, 64, 64), i % 2 ? FAR : SKY, 1.8, 7820 + i); pill(ctx, -22, -14, 40, 6, GRAPH); pill(ctx, -22, 0, 30, 6, RULE);
  if (i === 1) pill(ctx, -22, 14, 36, 6, RULE);
  ctx.restore();
}
// a screen of the flow: a picture and a button, a list and a button, then a tick, drawn once the flow is whole
function screen(ctx, T, i, sx) {
  const sy = WFY, sw = WFW, sh = WFH;
  ui(ctx, rrect(sx, sy, sw, sh, 10), PAPER, 2.2, 7803 + i); pill(ctx, sx + 10, sy + 14, 34, 6, GRAPH);
  if (i === 0) { flatP(ctx, rrect(sx + 10, sy + 30, sw - 20, 36, 5), SKY); pill(ctx, sx + 10, sy + 76, 40, 6, RULE); }
  if (i === 1) [0, 1, 2].forEach(r => { flatP(ctx, rrect(sx + 10, sy + 30 + r * 20, 14, 14, 3), SKY); pill(ctx, sx + 30, sy + 34 + r * 20, 30, 6, RULE); });
  if (i === 2) { const cx = sx + sw / 2, cy = sy + 56, ut = eo(seg(T, T2.tick, T2.tick + 0.25));
    ui(ctx, ellipse(cx, cy, 17, 17, 20), SKY, 2, 7806, BLUE);
    if (ut > 0) ink(ctx, [[cx - 8, cy], [cx - 2, cy + 6], [cx + 9, cy - 7]], 2.6, { color: BLUE, upto: ut, taper: false, wob: 0.06, seed: 7807, breaks: 0 }); }
  ui(ctx, rrect(sx + 10, sy + sh - 26, sw - 20, 16, 8), i === 2 ? PAPER : BLUE, 1.8, 7808 + i, i === 2 ? INK : BLUE);
}
// an arrow of the flow, drawn from its tail as far as u, with its head once the line is nearly there
function flowArrow(ctx, a, b, u, seed) {
  if (u <= 0) return;
  const e = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], an = Math.atan2(b[1] - a[1], b[0] - a[0]), L = 12;
  hair(ctx, [a, e], 2.6, BLUE, seed);
  if (u > 0.8) hair(ctx, [[e[0] - L * Math.cos(an - 0.5), e[1] - L * Math.sin(an - 0.5)], e, [e[0] - L * Math.cos(an + 0.5), e[1] - L * Math.sin(an + 0.5)]], 2.6, BLUE, seed + 1);
}
// her degree, hung on the wall by the board, over where she ends up: a mortarboard, two lines of lettering, and a
// seal with its ribbons
function degree(ctx, T) {
  const k = pop(T, T2.degree, 0.3); if (k <= 0) return;
  const { x, y, w, h } = DEG, cx = x + w / 2, sx = x + w - 38, sy = y + h - 30;
  popAt(ctx, k, cx, y - 30, () => {
    hair(ctx, [[x + 36, y + 2], [cx, y - 32], [x + w - 36, y + 2]], 2, INK, 7140);   // its string, on a nail
    dotAt(ctx, cx, y - 32, 4.5, INK);
    flatP(ctx, rrect(x + 7, y + 7, w, h, 8), SKY);
    ui(ctx, rrect(x, y, w, h, 8), PAPER, 2.6, 7141);
    ink(ctx, rrect(x + 9, y + 9, w - 18, h - 18, 4), 1.3, { closed: true, color: RULE, taper: false, wob: 0, seed: 7142 });
    // the mortarboard: its board, its cap, and a tassel
    const my = y + 36;
    flatP(ctx, [[cx - 15, my + 3], [cx + 15, my + 3], [cx + 13, my + 17], [cx - 13, my + 17]], INK);
    flatP(ctx, [[cx - 30, my], [cx, my - 11], [cx + 30, my], [cx, my + 11]], INK);
    hair(ctx, [[cx, my], [cx + 24, my + 3], [cx + 24, my + 17]], 1.8, BLUE, 7143);
    flatP(ctx, rect(cx + 21, my + 16, 6, 8), BLUE);
    pill(ctx, x + 22, y + 70, 78, 8, GRAPH); pill(ctx, x + 22, y + 86, 56, 7, RULE);
    [-1, 1].forEach(d => flatP(ctx, [[sx + d * 2, sy + 6], [sx + d * 13, sy + 6], [sx + d * 16, sy + 30], [sx + d * 9, sy + 25], [sx + d * 4, sy + 31]], BLUE));
    star(ctx, sx, sy, 15, { n: 12, inner: 0.78, fill: BLUE, off: [0, 0] });
    dotAt(ctx, sx, sy, 6, PAPER);
  });
}
// Her keyboard on its stand comes up out of the floor in front of her as she lands, and stays: it is part of her section
function stand(ctx, T) {
  const up = eo(seg(T, B2, B2 + 0.3));
  if (up <= 0.002) return;
  ctx.save(); ctx.beginPath(); ctx.rect(KB - 140, FLOOR - 200, 280, 198.4); ctx.clip(); ctx.translate(0, (1 - up) * 150);
  hair(ctx, [[KB, FLOOR], [KB, FLOOR - 98]], 5, INK, 4600);
  hair(ctx, [[KB - 32, FLOOR - 2], [KB + 32, FLOOR - 2]], 5, INK, 4601);
  ctx.translate(KB, FLOOR - 106); ctx.rotate(-0.12);
  ui(ctx, rrect(-58, -12, 116, 22, 6), PAPER, 2.6, 4602);
  for (let r = 0; r < 2; r++) for (let q = 0; q < 7; q++) flatP(ctx, rect(-50 + q * 15, -7 + r * 8, 11, 5), r === 1 && q > 1 && q < 5 ? BLUE : GRAPH);
  ctx.restore();
}

// ---------------------------------------------------------------- level 3: 605, with the set off until she turns it on
// The runner's set (run.js, r4) with one change: the television is dark until she clicks the remote at it; then its
// picture opens from a line across the middle, and only then do its viewing signals stream out into the three products.
const TV = [640, 280], K4 = 0.82, X4 = 990, Y4 = 6;   // the set 50 higher than the runner's, so its card clears the floor
const cardY = i => Y4 + (C4.ys[i] - 150) * K4, CARD_H = C4.h * K4, CARD_R = X4 + C4.w * K4, CY_R = Y4 + (461 - 150) * K4;
function set4(ctx, T) {
  const tl = C('s4.lens'), tb = C('s4.beam'), te = C('s4.etch'), tp = C('s4.problem'), f = Math.floor(T * 12 + 1e-6);
  if (T > TV_ON) for (let i = 0; i < 120; i++) {
    const sp = 0.5 + hash(i, 1) * 0.6, run = (T - TV_ON) * sp + hash(i, 2);
    if (run < 1) continue;   // not out of the set yet: the signals start as it comes on
    const v = run % 1, c = i % 3, y0 = TV[1] - 70 + hash(i, 3) * 140, y1 = cardY(c) + CARD_H / 2 + (hash(i, 6) - 0.5) * 90;
    const x = lerp(TV[0] + 160, X4 - 8, v), y = lerp(y0, y1, ss(v));
    if (hash(f, i) < 0.25) continue;
    const s = 5 + hash(i, 4) * 9;
    ctx.fillStyle = [GRAPH, RULE, BLUE, SKY, GRAPH][Math.floor(hash(f >> 1, i, 5) * 5)]; ctx.fillRect(x - s / 2, y - s / 2, s, s);
  }
  television(ctx, T, TV[0], TV[1]);
  tvOff(ctx, T);
  ctx.save(); ctx.translate(X4, Y4); ctx.scale(K4, K4); ctx.translate(-C4.x, -150);
  P4.forEach((p, i) => productCard(ctx, i, T, tl + i * 0.14));
  ctx.restore();
  const ub = eo(seg(T, tb, tb + 0.4)), glow = 1 + 0.5 * ss(seg(T, tp, tp + 0.3)), BXb = CARD_R + 60;
  if (ub > 0) {
    const uc = clamp(ub / 0.3), ux = clamp((ub - 0.3) / 0.7);
    [0, 1, 2].forEach(i => ink(ctx, [[CARD_R + 2, cardY(i) + CARD_H / 2], [BXb, CY_R]], 4 * glow, { color: BLUE, upto: uc, taper: false, wob: 0, seed: 1745 + i }));
    if (ux > 0) { const x1 = lerp(BXb, 1900, ux);
      ink(ctx, [[BXb, CY_R], [x1, CY_R]], 20 * glow, { color: BLUE, taper: false, wob: 0, seed: 1748 });
      ink(ctx, [[BXb, CY_R], [x1, CY_R]], 6 * glow, { color: PAPER, taper: false, wob: 0, seed: 1749 }); }
  }
  const ue = seg(T, te, te + 0.7);
  if (ue > 0) {
    const a = BXb + 24, b = 1866, xe = lerp(a, b, ue);
    ctx.save(); ctx.beginPath(); ctx.rect(0, -400, xe, 1600); ctx.clip();
    text(ctx, '$20M+ revenue', (a + b) / 2, CY_R - 58, { font: '600 62px Spartan', fill: INK, plate: SKY, off: [4, 4], align: 'center' });
    ctx.restore();
    if (ue < 1) { ink(ctx, [[xe, CY_R], [xe, CY_R - 84]], 3, { color: BLUE, taper: false, seed: 1750 }); sparkle(ctx, xe, CY_R - 84, 22, { fill: BLUE, rot: tw(T) * 3 }); }
  }
}
function tvOff(ctx, T) {   // the screen dark, with a standby light; turned on, the picture opens from a line
  const u = ss(seg(T, TV_ON, TV_ON + 0.16)); if (u >= 1) return;
  const sx = TV[0] - 132, sy = TV[1] - 108, sw = 200, sh = 176, open = u * sh;
  ctx.save(); path(ctx, rrect(sx, sy, sw, sh, 24)); ctx.clip();
  flatP(ctx, rect(sx, sy, sw, (sh - open) / 2 + 1), INK); flatP(ctx, rect(sx, sy + (sh + open) / 2 - 1, sw, (sh - open) / 2 + 1), INK);
  if (u > 0) { flatP(ctx, rect(sx, sy + (sh - open) / 2 - 2, sw, 4), PAPER); flatP(ctx, rect(sx, sy + (sh + open) / 2 - 2, sw, 4), PAPER); }
  else flatP(ctx, ellipse(sx + sw - 22, sy + sh - 20, 5, 5, 10), GRAPH);
  ctx.restore();
}

// ---------------------------------------------------------------- level 4: the crate
// The film's padlocked crate of the commercial catalog, on its wheels, in front of the drafted catalog. She leans into
// it, it gives a little, and on "retiring" she shoves it and it rolls off the stage, its wheels turning as it goes.
function crateIn(ctx, T, v) {
  const x = crateX(T); if (x + 270 < v.x0 - 20) return;
  const m = (CRATE.x - x) / CRATE.k / 1700;   // how far it has come, as the film's crate counts it (its wheels turn by it)
  ctx.save(); ctx.translate(x, FLOOR); ctx.scale(CRATE.k, CRATE.k); ctx.translate(-x, -FLOOR);
  crate(ctx, x, T, m);
  ctx.restore();
}

// ---------------------------------------------------------------- level 5: the strategy line's track
// Past the set's ends the cross-platform strategy line runs on as a dashed track, so the cards' car has a line to roll
// in and out along. Drafted with the line itself.
function track(ctx, T, v) {
  const u = eo(seg(T, st(5) + 0.35, st(5) + 1.05)); if (u <= 0) return;
  dashed(ctx, [[RAIL_X[0], RAIL], [lerp(RAIL_X[0], v.x0 - 60, u), RAIL]], 1.8, 12, 10, 0, GRAPH);
  dashed(ctx, [[RAIL_X[1], RAIL], [lerp(RAIL_X[1], v.x1 + 60, u), RAIL]], 1.8, 12, 10, 0, GRAPH);
}

// ---------------------------------------------------------------- level 6: the belt
// A conveyor slung under the floor for the team's wins: two ink lines, rollers that turn, and Ledger Blue marks along
// its top that move left while a card rides it
function belt(ctx, S, v) {
  const y = BELT_Y, xa = v.x0 - 80, xb = v.x1 + 80, off = ((S.belt % 48) + 48) % 48, a = -S.belt / 10;
  const tr = TRAP[6], cut = trap(S, 6) > 0 ? [tr.x - tr.w / 2 - 8, tr.x + tr.w / 2 + 8] : null;   // her lift's shaft
  const spans = cut ? [[xa, cut[0]], [cut[1], xb]] : [[xa, xb]], on = x => spans.some(([p, q]) => x > p + 10 && x < q - 10);
  spans.forEach(([p, q], i) => { if (q - p < 20) return;
    hair(ctx, [[p, y], [q, y]], 3, INK, 4920 + i * 2); hair(ctx, [[p, y + 26], [q, y + 26]], 3, INK, 4921 + i * 2);
    if (cut) [p, q].forEach(x => { if (x > xa && x < xb) hair(ctx, [[x, y], [x, y + 26]], 3, INK, 4926 + i); }); });
  for (let x = Math.ceil(xa / 130) * 130; x < xb; x += 130) {
    if (!on(x)) continue;
    ui(ctx, ellipse(x, y + 13, 9, 9, 16), PAPER, 2.2, 4922);
    hair(ctx, [[x, y + 13], [x + Math.cos(a) * 7, y + 13 + Math.sin(a) * 7]], 2, INK, 4923);
  }
  ctx.save(); ctx.fillStyle = BLUE;
  for (let x = Math.floor(xa / 48) * 48 - off; x < xb; x += 48) if (on(x) && on(x + 14)) ctx.fillRect(x, y - 5, 14, 3);
  ctx.restore();
}

// ---------------------------------------------------------------- her
const runLegs = w => [Math.PI, 0].map(o => [0.62 * Math.sin(w + o), 0.32 + 1.42 * Math.max(0, Math.cos(w + o))]);
const runArms = w => { const s = 0.8 * Math.sin(w);
  return { armF: { a1: Math.PI / 2 + s, a2: Math.PI / 2 + s - 1.45 }, armB: { a1: Math.PI / 2 - s, a2: Math.PI / 2 - s - 1.45 } }; };
function jog(P, dist) {   // her jog, by how far she has come: six drawings a cycle, so it holds still when the story does
  const w = TAU * Math.floor(dist / STRIDE * 6 + 1e-6) / 6;
  P.legs = runLegs(w); Object.assign(P, runArms(w)); P.handF = P.handB = 'grip'; P.lean = 0.08;
  return 7 * Math.max(0, Math.sin(w) ** 2 - 0.5) * 2;
}
// two-bone reach to a point on the stage, allowing for how far she leans
function reach(P, which, X, Y) {
  let lx = (X - P.x) / (P.s * P.dir), ly = (Y - P.y) / P.s;
  const ln = P.lean || 0;
  if (ln) { const c = Math.cos(-ln), s = Math.sin(-ln), y = ly - HIP; [lx, ly] = [c * lx - s * y, s * lx + c * y + HIP]; }
  return ik({ x: 0, y: 0, s: 1, dir: 1, view: P.view }, which, lx, ly);
}
// where her hand is on the stage (reach: a little further along the forearm), and the forearm's direction there
function handAt(P, which, ext = 0) {
  const R = rig(), v = P.view === 'front' ? 'front' : 'q', sh = R.sh[v][which], a = (which === 'F' ? P.armF : P.armB) || R.rest[v][which];
  let lx = sh[0] + Math.cos(a.a1) * R.ua + Math.cos(a.a2) * (R.fa + ext), ly = sh[1] + Math.sin(a.a1) * R.ua + Math.sin(a.a2) * (R.fa + ext);
  const ln = P.lean || 0;
  if (ln) { const c = Math.cos(ln), s = Math.sin(ln), y = ly - HIP; [lx, ly] = [c * lx - s * y, s * lx + c * y + HIP]; }
  return { x: P.x + lx * P.s * P.dir, y: P.y + ly * P.s, ang: Math.atan2(Math.sin(a.a2 + ln), P.dir * Math.cos(a.a2 + ln)) };
}
// the latest of a list of cues that has passed (with a little lead), or -1
const lastCue = (cues, T, lead = 0.1) => { for (let i = cues.length - 1; i >= 0; i--) if (T >= C(cues[i]) - lead) return i; return -1; };

// her risers at level L's time T: how far each is up (a little over as it settles), and how far they have sunk
function riserState(L, T) {
  if (L === 5) return { h: [back(seg(T, C('ld.principal') - 0.1, C('ld.principal') + 0.22), 1.8), back(seg(T, C('ld.manager') - 0.1, C('ld.manager') + 0.22), 1.8)], sink: 0 };
  if (L === 6) return { h: [1, 1], sink: 0 };
  if (L === 7) { const sink = eio(seg(T, C('pc.hands') - 0.1, C('pc.hands') + 0.45)); return sink >= 1 ? null : { h: [1, 1], sink }; }
  return null;
}
// her desk: up out of the floor on "player-coach", and back down into it once the agent's part is told
const AWAY = [Q8.t99 + 0.93, Q8.t99 + 1.12];
function deskState(L, T) {
  if (L === 7) { const up = back(seg(T, C('pc.coach') - 0.05, C('pc.coach') + 0.35), 1.2); return up > 0 ? { up } : null; }
  if (L === 8) { const up = 1 - eio(seg(T, AWAY[0], AWAY[1])); return up > 0 ? { up } : null; }
  return null;
}

// What she is doing at this point of the story: her pose, where her feet are, her face, and what she holds, stands on
// or works at.
function herPose(S, now) {
  const { j, u } = at(S.tau), g = SEG[j], T = S.T[g.L], real = S.reduce ? 0 : now / 1000;
  const [xa, xb] = Array.isArray(g.x) ? g.x : [g.x, g.x];
  const oy = g.L * S.D, floorY = oy + FLOOR;
  const P = { x: xa, s: HS, view: 'q', dir: xb < xa ? -1 : 1, full: true, shadow: false };
  const H = { P, level: g.L, base: floorY, ground: floorY, lift: 0, face: 'smile', shadow: true, hold: 0, puff: -1, remote: false,
    ris: null, desk: null, slab: null, key: null, note: null };
  // what she stands on: the floor, her risers, or (on a lift) a platform carrying her and them down to the next level
  let base = floorY;
  const lifting = !!LIFT[g.act];
  if (lifting) {
    base = lerp(floorY, floorY + S.D, eio(seg(u, 0.18, 0.82)));
    // the plate shows once the floor opens round it: until then (she waits at the part's end, u = 0) it is the floor
    if (u >= 0.06 && u < 0.84) H.slab = { x: TRAP[g.L].x, w: TRAP[g.L].w - 12, base, rails: [floorY, floorY + S.D], k: ss(seg(u, 0.12, 0.22)) * (1 - ss(seg(u, 0.74, 0.84))) };
    if (u >= 0.82) H.level = g.L + 1;
  }
  const R = riserState(g.L, T);
  if (R) H.ris = { x: RX, base, h: R.h, sink: R.sink, clip: lifting ? null : floorY };
  const Dk = deskState(g.L, T);
  if (Dk) H.desk = { x: RX, base, up: Dk.up, clip: lifting ? null : floorY };
  H.base = H.ground = R ? base - STEPH * (R.h[0] + R.h[1]) + 2 * STEPH * R.sink : base;
  const fix = () => { P.y = H.base - H.lift - (P.legs ? legDepth(P.legs, P.view, true) : 0) * HS; };
  const aimW = (which, X, Y) => { fix(); P['arm' + which] = reach(P, which, X, Y); };   // a point in the world
  const aim = (which, X, Y) => aimW(which, X, oy + Y);                                  // a point of her level
  const point = (X, Y) => { P.dir = X < P.x ? -1 : 1; aim('F', X, Y); P.handF = 'point'; };
  const wave = () => { P.armF = { a1: -0.45, a2: -1.2 + 0.32 * Math.sin(tw(real) * 14) }; P.handF = 'open'; H.face = 'happy'; };
  const open = () => { P.armF = { a1: 0.05, a2: -0.3 }; P.handF = 'open'; };   // a hand open toward what is happening
  const balance = () => { P.view = 'front'; P.armF = { a1: -0.25, a2: -0.6 }; P.armB = { a1: -2.89, a2: -2.54 }; P.handF = P.handB = 'open'; };
  const cheer = t0 => {   // arms up, to us, with a hop
    P.view = 'front'; P.armF = { a1: -0.95, a2: -1.25 }; P.armB = { a1: -2.19, a2: -1.89 }; P.handF = P.handB = 'open'; H.face = 'happy';
    const h = seg(T, t0, t0 + 0.45); if (h > 0 && h < 1) H.lift = 30 * Math.sin(Math.PI * h);
  };
  const typing = () => {   // at level 2's keyboard
    P.dir = -1; H.face = 'focus';
    const b = S.reduce ? [0, 0] : [0, 1.9].map(o => 5 * Math.abs(Math.sin(tw(real) * 17 + o)));
    aimW('F', KB + 6, floorY - 112 - b[0]); aimW('B', KB + 34, floorY - 116 - b[1]); P.handF = P.handB = 'flat';
  };
  const atDesk = busy => {   // at her desk, her hands on the laptop's keys; pecking, on twos, while she types
    P.dir = 1; H.face = 'focus';
    const d = H.desk, top = (d ? d.base + (1 - d.up) * 160 : floorY) - DESKH(), f = Math.floor(real * 12);
    const on = busy && !S.reduce, dF = on && f % 2 === 0 ? 4 : 0, dB = on && f % 2 === 1 ? 4 : 0, jx = on ? (hash(f >> 1, 1) - 0.5) * 9 : 0;
    aimW('F', P.x + 74 + jx, top - 7 - dF); aimW('B', P.x + 54, top - 5.5 - dB); P.handF = P.handB = 'flat';
  };
  switch (g.act) {
    case 'hi':
      if (T >= C('s1.hi') && T < C('s1.kanchi') + 0.9) wave();
      else if (T >= C('s1.builds')) open();
      break;
    case 'intuit': {
      const w = seg(u, 0, 0.26); P.x = lerp(xa, xb, eio(w));
      if (w > 0 && w < 1) H.lift = jog(P, P.x - xa);
      else if (T >= C('s1.intuit') - 0.15 && T < C('s1.intuit') + 1.5) { point(1220, 236); if (T < C('s1.intuit') + 0.6) H.face = 'happy'; }
      else if (w <= 0) open();
      break;
    }
    case 'walk': {
      const w = seg(u, 0.04, 0.96); P.x = lerp(xa, xb, w);
      if (w > 0 && w < 1) H.lift = jog(P, Math.abs(P.x - xa));
      break;
    }
    case 'drop': {
      if (g.L === 2 && u < 0.15) { point(...SHOW); break; }   // level 2, played out: she is still showing us the board
      const y1 = H.base + S.D;
      if (u >= 0.15 && u < 0.42) {   // the trap has dropped open under her and she has not fallen yet: she looks at us
        P.view = 'front'; H.face = 'wow'; P.armF = { a1: -0.25, a2: -0.6 }; P.armB = { a1: -2.89, a2: -2.54 }; P.handF = P.handB = 'open'; H.shadow = false;
        if (u > 0.3 && !S.reduce) P.x += Math.sin(tw(real) * 40) * 1.5;
      } else if (u >= 0.42 && u < 0.8) {   // and down she goes
        const f = (u - 0.42) / 0.38; H.base = lerp(H.base, y1, f * f);
        P.view = 'front'; H.face = 'wow'; P.armF = { a1: -1.2, a2: -1.45 }; P.armB = { a1: -1.94, a2: -1.69 }; P.handF = P.handB = 'open';
        P.legs = [[0.35, 0.7], [-0.25, 0.5]]; H.shadow = false;
      } else if (u >= 0.8) {   // landed: she gives at the knees, and a puff of dust goes up either side
        H.base = H.ground = y1; H.level = g.L + 1; const e = (u - 0.8) * g.d;
        if (e < 0.16) { P.legs = [[-0.2, 0.8], [0.4, 1.0]]; P.armF = { a1: 0.5, a2: 0.1 }; P.armB = { a1: 2.6, a2: 3.0 }; P.handF = P.handB = 'open'; P.lean = 0.12; H.face = 'happy'; }
        H.puff = e;
      }
      break;
    }
    case 'lift':   // she rides her risers down on the platform: a look at us as the floor opens, then a wave
      P.view = 'front';
      if (u < 0.18) { balance(); H.face = 'wow'; } else if (u < 0.86) wave();
      break;
    case 'dlift':   // and rides down at her desk, still typing
      atDesk(true);
      break;
    // ---- 1
    case 'users': {   // she points to each kind of user as it comes up
      const R1 = [['s2.analysts', 700, 216], ['s2.scientists', 1680, 216], ['s2.engineers', 700, 486], ['s2.platform', 1680, 486]];
      for (let i = R1.length - 1; i >= 0; i--) { const t = C(R1[i][0]); if (T >= t - 0.05) { point(R1[i][1], R1[i][2]); if (T < t + 0.35) H.face = 'happy'; break; } }
      break;
    }
    case 'pills': P.dir = 1; aim('F', 1000, 640); P.handF = 'open'; break;
    case 'grab': {   // she turns to the knot, crouches and takes its end
      P.dir = -1;
      const c = ss(seg(u, 0.2, 0.5));
      P.legs = [[1.15 * c, 1.45 * c], [0.85 * c, 1.25 * c]]; P.lean = 0.5 * c;
      if (c > 0) { aimW('F', PLUG[0], floorY - 8); P.handF = c > 0.6 ? 'grip' : 'open'; }
      H.face = c > 0.5 ? 'focus' : 'smile';
      H.hold = ss(seg(u, 0.42, 0.55));
      break;
    }
    case 'pull': {   // and hauls it, stepping back, leaning back
      P.dir = -1; P.x = lerp(xa, xb, eio(seg(u, 0.08, 0.6)));
      const b = ss(seg(u, 0, 0.25));
      P.legs = [[lerp(1.15, -0.3, b), lerp(1.45, 0.12, b)], [lerp(0.85, 0.5, b), lerp(1.25, 0.3, b)]]; P.lean = lerp(0.5, -0.2, b);
      aimW('F', KX + 190, floorY - 58); aimW('B', KX + 215, floorY - 66); P.handF = P.handB = 'grip';
      H.face = T >= C('s2.snap') ? 'wow' : 'focus'; H.hold = 1;
      break;
    }
    case 'seconds':
      if (T < C('s2.seconds') - 0.05) {   // holding it taut, as the board rolls
        P.dir = -1; P.legs = [[-0.3, 0.12], [0.5, 0.3]]; P.lean = -0.2;
        aimW('F', KX + 190, floorY - 58); aimW('B', KX + 215, floorY - 66); P.handF = P.handB = 'grip'; H.hold = 1;
      } else cheer(C('s2.seconds'));   // seconds: she lets go and cheers
      break;
    // ---- 2
    case 'code':   // at the engineer's keyboard: she types, and the back end comes up piece by piece; it runs, and she points at it
      if (T < B2 + 0.25) P.dir = -1;
      else if (T < T2.run - 0.05) typing();
      else { point(DB.x + 40, BUS.y); if (T < T2.run + 0.7) H.face = 'happy'; }
      break;
    case 'post': {   // at the board, a note in her hand: she gathers herself, jumps, and sticks it on at the top of her jump
      P.dir = -1;
      const ts = T2.slap, [nx, ny, na] = NOTES[3];
      const c = ss(seg(T, ts - 0.46, ts - 0.3)) * (1 - ss(seg(T, ts - 0.26, ts - 0.2)));   // gathering herself
      const a = seg(T, ts - 0.22, ts + 0.22);                                              // in the air
      const dn = a >= 1 ? 0.7 * (1 - ss(seg(T, ts + 0.22, ts + 0.42))) : 0;                // giving at the knees as she lands
      const bend = Math.max(c, dn);
      if (bend > 0.01) { P.legs = [[0.5 * bend, 0.95 * bend], [0.36 * bend, 0.8 * bend]]; P.lean = 0.16 * bend; }
      if (a > 0 && a < 1) { H.lift = JUMP * Math.sin(Math.PI * a); P.lean = 0.14; }
      if (T < ts + 0.1) {   // the note: held up in front of her, then reached out to its place on the board
        const r = eo(seg(T, ts - 0.2, ts - 0.02));
        aimW('F', lerp(P.x - 50, nx + 26, r), lerp(H.base - 112 + 16 * c, oy + ny + 10, r)); P.handF = 'grip';
        if (T < ts) H.note = { k: pop(T, T2.board + 0.05, 0.2), a: lerp(-0.14, na, r) };
        H.face = T >= ts ? 'happy' : T >= ts - 0.46 ? 'focus' : 'smile';
      } else { open(); if (T < ts + 0.75) H.face = 'happy'; }
      break;
    }
    case 'flow':   // back by the trap: she follows the flow along as it is drafted, and cheers as her degree is hung over her
      if (T >= T2.degree + 0.05 && T < T2.degree + 0.85) cheer(T2.degree + 0.1);
      else if (T < T2.degree + 0.05) {
        const k = ss(seg(T, T2.flow + 1.0, T2.flow + 1.45));
        point(lerp(WF[1], WF[2], k) + WFW / 2, WFY + WFH / 2); if (T >= T2.tick && T < T2.tick + 0.5) H.face = 'happy';
      } else point(...SHOW);
      break;
    // ---- 3
    case 'remote': {   // she points the remote at the set and clicks
      P.dir = -1;
      const up = ss(seg(T, CLICK - 0.35, CLICK - 0.08));
      if (up > 0) {
        const dip = !S.reduce && T >= CLICK && T < CLICK + 0.12 ? 6 : 0;
        aimW('F', lerp(P.x - 30, P.x - 150, up), lerp(floorY - 70, floorY - 222, up) + dip); P.handF = 'grip'; H.remote = true;
        H.face = T >= TV_ON ? 'happy' : 'focus';
      }
      break;
    }
    case 'beam':   // the beam goes over her head
      P.dir = 1;
      if (T >= C('s4.beam') - 0.1 && T < C('s4.beam') + 0.9) { H.face = 'wow'; P.lean = -0.14; }
      break;
    case 'cheer': {
      const te = C('s4.etch');
      if (T < te + 1.1) { cheer(te); const h = seg(T, te + 0.5, te + 0.95); if (h > 0 && h < 1) H.lift = 30 * Math.sin(Math.PI * h); }
      else P.view = 'front';
      break;
    }
    // ---- 4
    case 'catalog': {   // she points at the catalog as it is drafted from scratch
      const td = C('s5.designed');
      if (T >= td - 0.25) { point(1100, 300); if (T < td + 0.5) H.face = 'happy'; } else P.dir = -1;
      break;
    }
    case 'push': {   // she leans into the crate, it gives a little, and on "retiring" she shoves it off the stage
      P.dir = -1;
      const cx = crateX(T);
      if (T < RETIRE) {
        P.x = Math.min(PUSHX, cx + 345);
        const w = TAU * Math.floor((PUSHX - P.x) / 64 * 6 + 1e-6) / 6;   // short, heavy steps, by how far it has gone
        P.legs = [Math.PI, 0].map(o => [0.3 * Math.sin(w + o) + 0.1, 0.25 + 0.75 * Math.max(0, Math.cos(w + o))]);
        P.lean = 0.26 * ss(seg(T, PUSH0, PUSH0 + 0.12));
        aimW('F', cx + 262, floorY - 118); aimW('B', cx + 266, floorY - 136); P.handF = P.handB = 'open';
        H.face = 'focus';
      } else {
        const k = seg(T, RETIRE, RETIRE + 0.25);
        P.x = PUSHX - 120 - 20 * eo(k);
        if (T < RETIRE + 0.45) {   // the shove: a step after it, arms out
          P.lean = 0.26 * (1 - ss(seg(T, RETIRE + 0.2, RETIRE + 0.45))); P.legs = [[0.45, 0.3], [-0.5, 0.1]];
          P.armF = { a1: -0.05, a2: -0.12 }; P.armB = { a1: 0.08, a2: -0.02 }; P.handF = P.handB = 'open'; H.face = 'wow';
        } else {   // and she dusts off her hands
          const rub = S.reduce ? 0 : Math.sin(tw(real) * 30) * 5;
          aimW('F', P.x - 34 + rub, H.base - 92); aimW('B', P.x - 30 - rub, H.base - 96); P.handF = P.handB = 'flat'; H.face = 'happy';
        }
      }
      break;
    }
    case 'search': {   // she points at the click in the top five, then at the chart as it climbs
      const tp = C('s5.pin'), td = C('s5.dial'), t96 = C('s5.96');
      if (T >= td - 0.25) { point(...pt(4, 1550, 250)); if (T >= t96 && T < t96 + 0.6) H.face = 'happy'; }
      else if (T >= tp - 0.45) { point(...pt(4, 440, 292)); if (T >= tp && T < tp + 0.5) H.face = 'happy'; }
      else { P.dir = 1; open(); }
      break;
    }
    case 'sql':   // a hand open to Data Copilot as it finds the tables and writes the query
      P.dir = 1; aim('F', ...pt(4, 715, 480)); P.handF = 'open'; if (T > C('s5.wrote')) H.face = 'focus';
      break;
    case 'answer': if (T < C('s5.explore') + 0.6) cheer(C('s5.explore')); else P.view = 'front'; break;   // at its answer
    // ---- 5
    case 'risers': {   // each promotion comes up under her as a riser; she rides it up, arms out
      P.view = 'front';
      const ts = [C('ld.principal'), C('ld.manager')];
      if (ts.some(t => T >= t - 0.1 && T < t + 0.3)) { balance(); H.face = 'wow'; }
      else if (ts.some(t => T >= t + 0.3 && T < t + 0.8)) H.face = 'happy';
      break;
    }
    case 'strategy': {   // she points at the strategy line as it is inked in
      const ts = C('ld.strategy');
      if (T >= ts - 0.35) { point(1186, RAIL); if (T < ts + 0.5) H.face = 'happy'; } else P.view = 'front';
      break;
    }
    case 'areas': {   // and at each of the seven areas as she names it
      const i = lastCue(AREA, T, 0.1), [ax, ay] = AREA_AT(Math.max(0, i));
      point(ax, ay); if (i >= 0 && T < C(AREA[i]) + 0.3) H.face = 'happy';
      break;
    }
    case 'people': {   // a hand open to her designers as they come up
      const tp = C('ld.people');
      if (T >= tp - 0.3) { P.dir = 1; aim('F', ...pt(5, 640, 560)); P.handF = 'open'; if (T >= tp + 0.3) H.face = 'happy'; }
      else P.view = 'front';
      break;
    }
    case 'promoted': if (T < C('ld.promoted') + 0.8) cheer(C('ld.promoted')); else P.view = 'front'; break;
    // ---- 6
    case 'wall': {   // she points at the wall of tables as four in five turn certified
      const tc = C('s6.clean'), t80 = C('s6.80');
      if (T >= tc - 0.3) { point(...WALL6); if (T >= t80 && T < t80 + 0.6) H.face = 'happy'; } else P.view = 'front';
      break;
    }
    case 'gauges': {   // then at time to insight, and at onboarding
      const to = C('s6.onboard');
      point(...G6[T >= to - 0.35 ? 1 : 0]);
      if ((T >= C('s6.under4') && T < C('s6.under4') + 0.5) || (T >= to + 0.2 && T < to + 0.7)) H.face = 'happy';
      break;
    }
    case 'key': {   // she takes out a key, winds up and throws it to the lock of decryption access, which spins open
      const td = C('s6.decrypt'), t0 = td - 0.95, tt = td - 0.45;
      P.dir = 1;
      if (T < t0) { P.view = 'front'; break; }
      if (T < tt) {
        const wind = ss(seg(T, td - 0.65, tt));
        P.armF = { a1: lerp(-0.7, -2.45, wind), a2: lerp(-1.35, -2.85, wind) }; P.handF = 'grip';
        P.lean = -0.12 * wind; H.face = 'focus';
        H.key = { at: 'hand', k: back(seg(T, t0, t0 + 0.2), 2) };
      } else {
        const f = eo(seg(T, tt, tt + 0.12));
        if (T >= td + 0.5) cheer(td + 0.5);
        else {
          P.armF = { a1: lerp(-2.45, -0.3, f), a2: lerp(-2.85, -0.15, f) }; P.handF = 'open';
          P.lean = lerp(-0.12, 0.16, f) * (1 - ss(seg(T, tt + 0.3, tt + 0.6)));
          H.face = T >= td + 0.4 ? 'happy' : 'wow';
        }
        const from = [RX + 44, H.base - 214];
        H.key = { at: 'fly', from, to: [LOCK6[0], oy + LOCK6[1]], u: seg(T, tt + 0.03, td), spin: TAU * 1.4 * eio(seg(T, td, td + 0.45)), gone: seg(T, td + 0.45, td + 0.62) };
      }
      break;
    }
    case 'tax': {   // and at tax season's gauge, then cheers
      const tx = C('s6.tax');
      if (T >= tx + 0.4) { if (T < tx + 1.2) cheer(tx + 0.4); else P.view = 'front'; }
      else if (T >= tx - 0.35) point(...G6[3]);
      else P.view = 'front';
      break;
    }
    // ---- 7
    case 'sink': {   // her risers sink into the floor on "hands-on", and she rides them down
      P.view = 'front';
      const th = C('pc.hands');
      if (T >= th - 0.1 && T < th + 0.45) { balance(); H.face = 'wow'; } else if (T >= th + 0.45) H.face = 'happy';
      break;
    }
    case 'desk': {   // her desk comes up out of the floor on "player-coach"
      const tc = C('pc.coach');
      if (T >= tc + 0.2) atDesk(false); else { P.dir = 1; if (T >= tc - 0.05) H.face = 'happy'; }
      break;
    }
    case 'type': atDesk(true); break;
    // ---- 8
    case 'reuse':   // she looks up from her desk and points at the 80%, as eight of the ten queries fill in
      if (T >= Q8.t80 - 0.1) { point(...pt(8, Q8.x80 - 40, Q8.y80 + 70)); if (T >= Q8.t80 + 0.5 && T < Q8.t80 + 1.3) H.face = 'happy'; }
      else atDesk(true);
      break;
    case 'curated':   // at the Collections as they come up and their rows fill
      if (T >= Q8.tc - 0.05) { point(...pt(8, 1210, 378)); if (T < Q8.tc + 0.6) H.face = 'happy'; }
      else point(...pt(8, Q8.x80 - 40, Q8.y80 + 70));
      break;
    case 'context':   // then at the agent, as they slot into its context and its answers settle
      if (T >= Q8.ttr - 0.1) { point(...pt(8, 1605, 390)); if (T >= Q8.ttr + 1.2) H.face = 'happy'; }
      else point(...pt(8, 1210, 378));
      break;
    case 'win99': if (T >= Q8.t99 - 0.05) { if (T < Q8.t99 + 0.8) cheer(Q8.t99); else P.view = 'front'; } else { point(...pt(8, 1605, 390)); H.face = 'happy'; } break;
    case 'away': P.view = 'front'; H.face = 'happy'; break;
    // ---- 9
    case 'next': {   // she points up at the drafting rule as it draws across on "Next"
      const tn = C('s9.next');
      if (T >= tn - 0.1 && T < tn + 1.6) { point(...pt(9, 1430, 170)); if (T < tn + 0.6) H.face = 'happy'; } else P.view = 'front';
      break;
    }
    case 'plumb': {   // and at each plumb line's picture as it drops
      const [cue, at9] = PLUMB[g.n], tc = C(cue);
      if (T >= tc - 0.1) { point(...at9); if (T >= tc + 0.2 && T < tc + 0.8) H.face = 'happy'; } else P.view = 'front';
      break;
    }
    case 'bow': P.view = 'front'; wave(); break;
  }
  if (S.leaving) {   // skipping to the projects: whatever she was doing, she turns the way out and comes to the first
    // drawing of her jog (the one hop.js takes her on from), then is off this stage
    const L = S.leaving, c = ss(clamp((performance.timeOrigin + now - L.t0) / Math.max(1, L.at - L.t0)));
    const j0 = runLegs(0), a0 = runArms(0);
    H.hidden = S.gone; H.lift = 0; H.hold = 0; H.remote = false; H.key = null; H.note = null; H.puff = -1;
    P.view = 'q'; P.dir = L.dir; P.lean = 0.08 * c; H.face = 'smile';
    P.legs = j0.map(([a, b]) => [a * c, b * c]);
    P.armF = { a1: a0.armF.a1, a2: lerp(Math.PI / 2, a0.armF.a2, c) }; P.armB = { a1: a0.armB.a1, a2: lerp(Math.PI / 2, a0.armB.a2, c) };
    P.handF = P.handB = 'grip';
  }
  fix();
  // she says each card's sentence as it comes up, at the film's reading pace
  if (H.face === 'smile' && !S.reduce && now < S.talk) H.face = hash(Math.floor(real * 6), 7) > 0.45 ? 'talk' : 'smile';
  if (H.hold > 0) { const h = handAt(P, 'F', 6); H.hand = [h.x, h.y]; }
  if (H.remote) H.rem = handAt(P, 'F', 2);
  if (H.key && H.key.at === 'hand') { const h = handAt(P, 'F', 4); H.key.x = h.x; H.key.y = h.y; H.key.ang = h.ang; }
  if (H.note) { const h = handAt(P, 'F', 6); H.note.x = h.x - 24; H.note.y = h.y - 12; }   // the note she holds, by its edge
  return H;
}

function her(ctx, S, now) {
  const H = S.H, P = H.P, real = S.reduce ? 0 : now / 1000;
  if (H.slab) slab(ctx, H.slab);
  if (H.ris) risers(ctx, H.ris);
  if (H.desk) desk(ctx, H.desk);
  if (H.hidden) return;   // she has leapt off this stage, to the page's projects
  if (H.shadow) { const k = 1 - 0.45 * clamp(H.lift / 120); flatP(ctx, ellipse(P.x + 6 * HS * P.dir, H.ground + 2, 92 * HS * k, 11 * HS * k, 30), BLUE); }
  const blink = !S.reduce && (real % 4.1) > 3.96 && H.face !== 'happy' ? 1 : 0;
  drawOwner(ctx, { ...P, blink, face: H.face }, real);
  if (H.remote) remote(ctx, S, H.rem, S.T[3]);
  if (H.key) keyIn(ctx, H.key);
  if (H.note) note(ctx, H.note.x, H.note.y, H.note.a, 3, H.note.k);
  if (H.puff >= 0 && H.puff < 0.32) {   // the dust of her landing
    const k = eo(H.puff / 0.32);
    ctx.save(); ctx.globalAlpha *= 1 - k;
    [-1, 1].forEach(s => flatP(ctx, ellipse(P.x + s * (18 + 34 * k), H.ground - 7 - 6 * k, 9 + 8 * k, 6 + 4 * k, 16), SKY));
    ctx.restore();
  }
}
// the remote in her hand, and, as she clicks it, three arcs of signal that fly to the set
function remote(ctx, S, h, T) {
  ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.ang);
  ui(ctx, rrect(-4, -9, 46, 18, 6), INK, 2.4, 4700); flatP(ctx, ellipse(33, 0, 4, 4, 10), BLUE); flatP(ctx, ellipse(20, 0, 3, 3, 8), PAPER);
  ctx.restore();
  const from = [h.x + Math.cos(h.ang) * 46, h.y + Math.sin(h.ang) * 46], to = [TV[0] + 20, 3 * S.D + TV[1] - 20];
  const a = Math.atan2(to[1] - from[1], to[0] - from[0]);
  [0, 0.09, 0.18].forEach((o, i) => {
    const v = seg(T, CLICK + o, CLICK + o + 0.36); if (v <= 0 || v >= 1) return;
    const px = lerp(from[0], to[0], v), py = lerp(from[1], to[1], v), r = 22 + 46 * v;
    ctx.save(); ctx.globalAlpha *= 1 - ss(seg(v, 0.75, 1));
    hair(ctx, ellipse(px - Math.cos(a) * r, py - Math.sin(a) * r, r, r, 16, a - 0.8, a + 0.8), 5.5, BLUE, 4710 + i);
    ctx.restore();
  });
}
// the key: in her hand, in the air (a high arc, turning over and over), then in the lock's dial, which it turns with;
// as the shackle springs open it pops away in a burst of the captions' stars
function keyIn(ctx, K) {
  if (K.at === 'hand') { if (K.k > 0.01) keyShape(ctx, K.x, K.y, K.ang, K.k); return; }
  if (K.gone >= 1 || K.u <= 0) return;
  const [x0, y0] = K.from, [x1, y1] = K.to;
  if (K.u < 1) {
    const u = K.u, hgt = Math.max(160, (y0 + y1) / 2 - (Math.min(y0, y1) - 240));
    keyShape(ctx, lerp(x0, x1, u) - 22, lerp(y0, y1, u) - 4 * hgt * u * (1 - u), -TAU * 2.2 * u, 1);
    return;
  }
  if (K.gone > 0) {
    const k = eo(K.gone);
    [0, 1, 2, 3].forEach(i => { const a = i * TAU / 4 + 0.4, r = 26 + 40 * k;
      star(ctx, x1 + Math.cos(a) * r, y1 + Math.sin(a) * r, 9 * Math.sin(Math.PI * k), { n: 8, inner: 0.42, fill: BLUE, off: [0, 0] }); });
    if (k < 0.5) keyShape(ctx, x1 - 22, y1, K.spin, 1 - 2 * k, x1, y1);
    return;
  }
  keyShape(ctx, x1 - 22, y1, K.spin, 1, x1, y1);
}
// a small Ledger Blue key, its bow at (x, y) and its teeth pointing along ang; about (px, py) when it turns in the lock
function keyShape(ctx, x, y, ang, k = 1, px, py) {
  ctx.save();
  if (px != null) { ctx.translate(px, py); ctx.rotate(ang); ctx.translate(-px, -py); ctx.translate(x, y); }
  else { ctx.translate(x, y); ctx.rotate(ang); }
  ctx.scale(k, k);
  ui(ctx, rect(6, -3, 24, 6), BLUE, 2, 4964);
  ui(ctx, rect(18, 3, 4, 6), BLUE, 1.6, 4965); ui(ctx, rect(25, 3, 4, 8), BLUE, 1.6, 4966);
  ui(ctx, ellipse(0, 0, 9, 9, 18), BLUE, 2.2, 4967);
  flatP(ctx, ellipse(0, 0, 3.4, 3.4, 10), PAPER);
  ctx.restore();
}

// her two risers, at her size: Principal, and Design Manager on top of it, in Ledger Blue with their names. The first
// comes up out of the floor; the second comes up out of the first. They sink into the floor together.
function risers(ctx, R) {
  ctx.save();
  if (R.clip != null) { ctx.beginPath(); ctx.rect(R.x - 400, R.clip - 4000, 800, 4001.6); ctx.clip(); }
  const y = R.base + 2 * STEPH * R.sink, t0 = y - STEPH * R.h[0], t1 = t0 - STEPH * R.h[1];
  if (R.h[1] > 0.001) riser(ctx, R.x, t1, STEPW[1], 'DESIGN MANAGER', 13, 4990);
  if (R.h[0] > 0.001) riser(ctx, R.x, t0, STEPW[0], 'PRINCIPAL', 15, 4993);
  ctx.restore();
  // the slot in the floor they come up out of, or go down into, while they move
  const moving = (R.sink > 0 && R.sink < 1) || R.h.some(h => h > 0.001 && Math.abs(h - 1) > 0.03);
  if (R.clip != null && moving) hair(ctx, [[R.x - STEPW[0] / 2 - 8, R.clip + 2], [R.x + STEPW[0] / 2 + 8, R.clip + 2]], 7, INK, 4996);
}
function riser(ctx, x, top, w, lab, px, seed) {
  shape(ctx, rect(x - w / 2, top, w, STEPH), { fill: BLUE, line: 3, seed, grain: 0.15 });
  mono(ctx, lab, x, top + STEPH / 2 + px * 0.36, { px, fill: PAPER, track: 2 });
}
// her desk, at her size: the film's desk (Ledger Blue top, ink legs and a crossbar) and her laptop on it
function desk(ctx, D) {
  const x = D.x, b = D.base, top = b - DESKH();
  ctx.save();
  if (D.clip != null) { ctx.beginPath(); ctx.rect(x - 200, D.clip - 4000, 700, 4001.6); ctx.clip(); }
  ctx.translate(0, (1 - D.up) * 160);
  [39, 192].forEach(o => flatP(ctx, rect(x + o, top + 8, 7, b - top - 8), INK));
  hair(ctx, [[x + 42, b - 42], [x + 196, b - 42]], 3, INK, 4950);
  shape(ctx, rect(x + 31, top, 175, 9), { fill: BLUE, line: 2.2, seed: 4951, grain: 0.15 });
  ui(ctx, rrect(x + 50, top - 7, 90, 7, 2), RULE, 1.8, 4952);
  ui(ctx, [[x + 132, top - 4.5], [x + 141, top - 4.5], [x + 129, top - 59], [x + 120, top - 59]], GRAPH, 1.8, 4953);
  ctx.restore();
  if (D.clip != null && D.up > 0.001 && D.up < 0.999) hair(ctx, [[x + 22, D.clip + 2], [x + 216, D.clip + 2]], 7, INK, 4954);
}
// the platform that carries her down between levels: a plate of the floor (its rule on top, its ticks under it), between
// two guide rails that run from the floor she leaves to the one she lands on
function slab(ctx, B) {
  const x0 = B.x - B.w / 2, x1 = B.x + B.w / 2;
  if (B.k > 0.01) { ctx.save(); ctx.globalAlpha *= B.k;
    [x0 - 10, x1 + 10].forEach((x, i) => hair(ctx, [[x, B.rails[0]], [x, B.rails[1]]], 2.4, GRAPH, 4980 + i));
    ctx.restore(); }
  shape(ctx, rect(x0, B.base, B.w, 18), { fill: PAPER, line: 2.6, seed: 4982, grain: 0, off: [0, 0] });
  ink(ctx, [[x0, B.base], [x1, B.base]], 3.2, { color: INK, seed: 4983, taper: false, wob: 0.1 });
  ctx.save(); ctx.fillStyle = BLUE;
  for (let n = Math.ceil((x0 + 8) / 48); n * 48 < x1 - 8; n++) ctx.fillRect(n * 48 - 1.2, B.base + 5, 2.4, n % 5 === 0 ? 10 : 5);
  ctx.restore();
}

// ---------------------------------------------------------------- the cards
const IN = { ropes: 0.8, chains: 0.75, tag: 0.5, wire: 0.75, rise: 0.65, unroll: 0.8, trolley: 0.95, conveyor: 0.85, tape: 0.5, bungee: 1.1, drafted: 1.0 };
const OUT = { ropes: 0.45, chains: 0.4, tag: 0.3, wire: 0.45, rise: 0.4, unroll: 0.5, trolley: 0.6, conveyor: 0.85, tape: 0.6, bungee: 0.4, drafted: 0.35 };
const FLIPS = new Set(['ropes', 'chains', 'tag', 'wire', 'rise', 'unroll', 'trolley', 'bungee', 'drafted']);   // turned over for the next
const FLIP = 0.17;
const swing = t => t < 0 || t > 3 ? 0 : 0.07 * Math.exp(-2.6 * t) * Math.sin(9 * t);
const kicked = t => t < 0 || t > 3 ? 0 : 0.1 * Math.exp(-2.2 * t) * Math.sin(8 * t);
// where a card is in its coming and going: e (0..1) on its way in, x (0..1) on its way out, f (0..1) its height as it
// turns over (where a slot turns one card over: the first turns away, then the next turns to face us), under: taped
// over by the next, and since: seconds since it came to rest
function phase(S, c, now) {
  if (S.reduce) return c.on ? { e: 1, f: 1, x: 0, since: 9 } : null;
  const t = (now - c.t) / 1000;
  if (c.on) {
    if (c.flip) return { e: 1, f: seg(t, FLIP, 2 * FLIP), x: 0, since: t - 2 * FLIP };
    return { e: clamp(t / IN[c.how]), f: 1, x: 0, since: t - IN[c.how] };
  }
  if (c.flip) return t >= FLIP ? null : { e: 1, f: 1 - t / FLIP, x: 0, since: 9 };
  if (c.swap && c.how === 'tape') return t >= IN.tape ? null : { e: 1, f: 1, x: 0, since: 9, under: true };
  return t >= OUT[c.how] ? null : { e: 1, f: 1, x: t / OUT[c.how], since: 9 };
}
// a card's words and size: cards that share a slot keep the size of the largest, so turning one over does not resize it
function geo(ctx, c, maxW, x, y, px) {
  const key = `${maxW}|${px}`;
  if (!c.g || c.g.key !== key) {
    const mates = c.slot != null && !c.own ? CARD.filter(d => d.slot === c.slot) : [c];
    const q = px / 40, Ls = mates.map(d => layout(ctx, cardText(d), px, maxW)), L = layout(ctx, cardText(c), px, maxW);
    const nl = Math.max(2, ...Ls.map(l => l.lines.length)), w = Math.max(...Ls.map(l => l.w)) + 150 * q, h = 44 * q + nl * px * 1.24;
    c.g = { key, L, px, q, nl, w, h };
  }
  const { w, h } = c.g;
  return { ...c.g, B: { x: x - w / 2, y: y - h / 2, w, h } };
}
// the film's card face (cardFace in film.js), at any size: a pale blue print under a white card, an ink star at each end
function face(ctx, B, q) {
  if (SOFT) return softFace(ctx, B, q);
  plane(ctx, rrect(B.x + 8 * q, B.y + 8 * q, B.w, B.h, 16 * q), SKY, { grain: 0 });
  shape(ctx, rrect(B.x, B.y, B.w, B.h, 16 * q), { fill: PAPER, line: 3.2 * Math.max(0.8, q), seed: 901, grain: 0, breaks: 0.06, off: [0, 0] });
  [B.x + 40 * q, B.x + B.w - 40 * q].forEach(x => star(ctx, x, B.y + B.h / 2, 13 * q, { n: 8, inner: 0.42, fill: INK, off: [0, 0] }));
}
// a card's words; `fit` is only the soft cards' (below): their words' share of the card's own type size
function words(ctx, G, fit) {
  if (SOFT === 'soft') return softWords(ctx, G, fit);
  if (SOFT === 'clean') return cleanWords(ctx, G, fit);
  const { L, px, q, nl, B } = G;
  drawLayout(ctx, L, B.x + B.w / 2, B.y + 22 * q + px * 0.95 + (nl - L.lines.length) * px * 1.24 / 2);
}

// ---------------------------------------------------------------- the soft cards, an option (cards=soft)
// Her notes on the story's caption cards, 2 Dec 2026, a mockup at a time: "the card has a loud bold outline which
// doesn't sit well with rest of the screens" (she picked the card with no outline, on a soft shadow); "its size of font
// relative to the rest of the card, it needs to be smaller in proportion to the card" (she picked the words at two
// thirds, in the same card); "remove the *"; "try yuyu for cards" (she picked the smallest of three sizes); and, since
// Yuyu's figures are easy to misread (605 reads as 6O5), "use 3b and use color for the font for number": a word with a
// digit in it stays in the site's number font, in Ledger Blue. Then: "build is as an option". So this look is drawn
// only where the page asks for it (cards=soft in the film's address, /overdrive/home-scroll-soft); without the flag the
// cards are the film's, as on the live homepage.
// A soft card keeps the film card's size and place, and its lines break where the film's do: only its face and its
// lettering change. The wires, rods, chains and tape it hangs from, and the labels inside the scenes, are as they were.
let SOFT = '';   // '' the film's cards; 'soft' the hand (Yuyu) with blue figures; 'clean' the site's own fonts
//   font   Yuyu (SIL OFL 1.1, fonts/OFL-yuyu.txt), a light pen hand; Mulish stands in if it cannot load
//   k      its size against the card's own type size: its letters are narrow and sit low
//   base   the first baseline, as a share of its size        lh  its line height
//   fit    the words' share of the card's type size: two thirds
//   least  the smallest the words get on screen, in CSS px (a small window, or the small tag), by taking a larger
//          share of the card's size, up to `most`
//   foot   the share on a narrow window, where a card lies at the window's foot and is read at arm's length
const HAND = { font: 'Yuyu, Mulish', k: 1.35, base: 0.92, lh: 1.12, fit: 0.67, least: 16, most: 0.85, foot: 0.85 };
// 'clean' (2 Dec 2026): the card in the picture she sent with "no build this as option", the homepage with the work
// first. The same soft card, with its words in the site's own fonts and ink, as the film letters them, at two thirds.
const CLEAN = { k: 1, fit: 0.67, least: 14, most: 0.85, foot: 0.9 };
const LOOK = { soft: HAND, clean: CLEAN };
// a white card with no outline and no stars, on a soft shadow with a faint ring, as the product screens sit in the
// page's tiles. A canvas shadow is set in pixels, whatever the drawing's scale, so it is sized by the scale here.
function softFace(ctx, B, q) {
  const m = ctx.getTransform(), k = Math.hypot(m.a, m.b), P = rrect(B.x, B.y, B.w, B.h, 16 * q);
  ctx.save(); path(ctx, P);
  ctx.shadowColor = 'rgba(23,21,28,0.20)'; ctx.shadowBlur = 46 * q * k; ctx.shadowOffsetY = 18 * q * k;
  ctx.fillStyle = PAPER; ctx.fill(); ctx.restore();
  ctx.save(); path(ctx, P); ctx.strokeStyle = 'rgba(30,39,56,0.13)'; ctx.lineWidth = 1.6 * q; ctx.stroke(); ctx.restore();
}
// The card's own lines (the film's layout), as pieces to letter: a word in the hand; a word with a digit in it as a
// figure, with any stop after it (the comma of "605,") split off, so the stop stays in the hand and in ink. Measured
// once, at the card's full size; softWords() scales the widths by its fit.
const SOFT_LINES = new WeakMap();
function softLines(ctx, L, px) {
  let ls = SOFT_LINES.get(L);
  if (!ls) {
    const fw = `400 ${px * HAND.k}px ${HAND.font}`, fn = `500 ${Math.round(px * 1.08)}px Spartan`, sp = measure(ctx, ' ', fw);
    ls = L.lines.map(ln => {
      const bits = [];
      ln.runs.forEach(r => {
        const gap = bits.length ? sp : 0;
        if (!/\d/.test(r.w)) { bits.push({ w: r.w, num: false, gap }); return; }
        const [, fig, stop] = r.w.match(/^(.*?)([,.;:!?]*)$/);
        bits.push({ w: fig, num: true, gap });
        if (stop) bits.push({ w: stop, num: false, gap: 0 });
      });
      bits.forEach(b => { b.wd = measure(ctx, b.w, b.num ? fn : fw); });
      return { bits, w: bits.reduce((a, b) => a + b.gap + b.wd, 0) };
    });
    SOFT_LINES.set(L, ls);
  }
  return ls;
}
// the clean look's words: the film's own lettering, smaller about the card's middle, so its lines and their breaks hold
function cleanWords(ctx, G, fit = CLEAN.fit) {
  const { L, px, q, nl, B } = G, cx = B.x + B.w / 2, cy = B.y + B.h / 2;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(fit, fit); ctx.translate(-cx, -cy);
  drawLayout(ctx, L, cx, B.y + 22 * q + px * 0.95 + (nl - L.lines.length) * px * 1.24 / 2);
  ctx.restore();
}
// the words, centred in the card: Yuyu in ink, figures in League Spartan in Ledger Blue
function softWords(ctx, G, fit = HAND.fit) {
  const { L, px, B } = G, ph = px * HAND.k * fit, pitch = ph * HAND.lh, ls = softLines(ctx, L, px);
  const fw = `400 ${+ph.toFixed(2)}px ${HAND.font}`, fn = `500 ${+(Math.round(px * 1.08) * fit).toFixed(2)}px Spartan`;
  const y0 = B.y + (B.h - ls.length * pitch) / 2 + ph * HAND.base;
  ls.forEach((ln, i) => {
    let x = B.x + B.w / 2 - ln.w * fit / 2;
    for (const b of ln.bits) {
      x += b.gap * fit;
      text(ctx, b.w, x, y0 + i * pitch, { font: b.num ? fn : fw, fill: b.num ? BLUE : INK });
      x += b.wd * fit;
    }
  });
}
function card(ctx, S, c, now, v) {
  const ph = phase(S, c, now); if (!ph) return;
  const G = geo(ctx, c, c.maxW, c.x, c.y, c.px || 40), B = G.B, q = G.q, real = S.reduce ? 0 : now / 1000;
  if (c.how === 'trolley') B.y = RAIL - 62 - B.h;        // riding the strategy line
  if (c.how === 'conveyor') B.y = BELT_Y - 36 - B.h;     // on two posts standing on the belt, clear of its line
  const sw = S.reduce ? 0 : swing(ph.since) + 0.012 * Math.sin(real * 1.1 + c.line * 1.7);
  // a soft card's words: two thirds of the card's type size, or more of it where that would be under HAND.least on screen
  const LK = LOOK[SOFT], fit = LK ? clamp(LK.least / (G.px * LK.k * S.cam.k / S.dpr), LK.fit, LK.most) : 1;
  const body = () => {   // the card, at its height as it turns over
    const sy = Math.max(0.02, Math.sin(ph.f * Math.PI / 2)), my = B.y + B.h / 2;
    ctx.save(); ctx.translate(0, my); ctx.scale(1, sy); ctx.translate(0, -my); face(ctx, B, q); words(ctx, G, fit); ctx.restore();
  };
  const top = Math.max(v.y0, 1100 - S.D) - 20;   // the top of what the window shows of the level
  ctx.save();
  if (c.how === 'ropes') {   // flown in from above on two lines, with a bounce, and swaying a little after
    const far = B.y + B.h - top + 40;
    const dy = ph.x > 0 ? -eio(ph.x) * far : -(1 - back(ph.e, 1.25)) * far;
    const dx = Math.sin(sw) * Math.max(240, B.y - top);
    [B.x + 80 * q, B.x + B.w - 80 * q].forEach((x, i) => hair(ctx, [[x, top], [x + dx, B.y + dy + 6]], 2.6, INK, 4800 + i));
    ctx.translate(dx, dy); ctx.translate(c.x, B.y); ctx.rotate(sw * 0.35); ctx.translate(-c.x, -B.y);
    body();
  } else if (c.how === 'chains') {   // hung under the floor on two chains: it drops from behind the floor and swings
    const far = B.y + B.h - FLOOR + 16;
    const dy = ph.x > 0 ? -eio(ph.x) * far : -(1 - back(ph.e, 1.2)) * far;
    ctx.beginPath(); ctx.rect(v.x0 - 100, FLOOR + 1.8, v.x1 - v.x0 + 200, 2000); ctx.clip();
    ctx.translate(c.x, FLOOR); ctx.rotate(sw * 1.1); ctx.translate(-c.x, -FLOOR);
    [B.x + 100 * q, B.x + B.w - 100 * q].forEach((x, i) => chain(ctx, x, FLOOR + 3, B.y + dy + 8, 4810 + i * 40));
    ctx.translate(0, dy); body();
  } else if (c.how === 'tag') {   // a tag on a string tied to the knot: it springs up out of the knot and bobs
    // tied to the knot, and once the knot is pulled straight, to the cable on the floor
    const e = eio(seg(S.T[1], C('s2.snap') - 0.25, C('s2.snap'))), kx = KX + 4, ky = lerp(FLOOR - 62, FLOOR - 9, e);
    const k = ph.x > 0 ? 1 - eo(ph.x) : back(ph.e, 1.6);
    if (k > 0.01) {
      const bob = S.reduce ? 0 : 5 * Math.sin(real * 1.7 + 0.6);
      ctx.translate(kx, ky); ctx.scale(k, k); ctx.rotate(S.reduce ? 0 : sw * 1.4 + 0.035 * Math.sin(real * 1.25)); ctx.translate(-kx, -ky);
      const end = [c.x, B.y + B.h + bob - 4];
      hair(ctx, bez([kx, ky], [kx - 14, ky - 70], [end[0] + 24, end[1] + 70], end), 2.2, INK, 4830);
      ctx.translate(0, bob); body();
    }
  } else if (c.how === 'wire') {   // a wire draws itself across the top of the set, and the card runs in along it
    const wy = B.y - 44, xa = v.x0 - 60, xb = v.x1 + 60;
    const wu = ph.x > 0 ? 1 : eo(seg(ph.e, 0, 0.35));
    ctx.save(); ctx.globalAlpha *= ph.x > 0 ? 1 - ph.x : 1; hair(ctx, [[xb, wy], [xa, wy]], 2.4, INK, 4840, { upto: wu }); ctx.restore();
    const run = ph.x > 0 ? -eio(ph.x) * (B.x + B.w - xa + 40) : (1 - back(seg(ph.e, 0.25, 1), 1.15)) * (xb - B.x + 40);
    const kick = S.reduce ? 0 : kicked((now - S.kick) / 1000);
    ctx.translate(run, 0); ctx.translate(c.x, wy); ctx.rotate(sw * 1.2 + kick); ctx.translate(-c.x, -wy);
    [B.x + 90 * q, B.x + B.w - 90 * q].forEach((x, i) => { hair(ctx, [[x, wy + 9], [x, B.y + 6]], 2.6, INK, 4844 + i); ui(ctx, ellipse(x, wy, 9, 9, 14), PAPER, 2.2, 4842 + i); });
    body();
  } else if (c.how === 'rise') {   // raised through the floor like a stage lift, from a slot marked in the floor
    const far = FLOOR - B.y + 16;
    const dy = ph.x > 0 ? eio(ph.x) * far : (1 - back(ph.e, 1.25)) * far;
    [B.x + 30, B.x + B.w - 30].forEach((x, i) => hair(ctx, [[x, FLOOR + 3], [x, FLOOR + 15]], 2.4, INK, 4850 + i));
    ctx.beginPath(); ctx.rect(v.x0 - 100, -2000, v.x1 - v.x0 + 200, 2000 + FLOOR - 1.8); ctx.clip();
    // the lift's two rods, up out of the slots to the card, which stands clear of the floor
    [B.x + 30, B.x + B.w - 30].forEach((x, i) => hair(ctx, [[x, FLOOR], [x, B.y + B.h + dy - 3]], 3, INK, 4852 + i));
    ctx.translate(0, dy); body();
  } else if (c.how === 'unroll') {   // a banner on a rod: lowered from the flies on two lines, then unrolled down its length
    const rod = B.y - 18, far = rod - top + 60;
    let drop, open;
    if (ph.x > 0) { open = 1 - eio(seg(ph.x, 0, 0.55)); drop = eio(seg(ph.x, 0.5, 1)) * far; }
    else { drop = (1 - back(seg(ph.e, 0, 0.4), 1.3)) * far; open = eo(seg(ph.e, 0.34, 1)); }
    const ry = rod - drop, by = B.y - drop, shown = (B.h + 10 * q) * open;
    [B.x + 70 * q, B.x + B.w - 70 * q].forEach((x, i) => hair(ctx, [[x, top - 80], [x, ry - 6]], 2.4, INK, 4860 + i));
    // a soft card's shadow falls past the banner's foot and sides: let it out as the banner comes to its full length
    const out = SOFT ? 110 * q * ss(seg(open, 0.9, 1)) : 0;
    if (shown > 1) { ctx.save(); ctx.beginPath(); ctx.rect(B.x - 40 - out, ry, B.w + 80 + 2 * out, by - ry + shown + out); ctx.clip(); ctx.translate(0, -drop); body(); ctx.restore(); }
    if (open < 0.995) {   // the rest of it, still rolled up, at its foot
      const yy = by + shown;
      ui(ctx, rrect(B.x - 4, yy - 10, B.w + 8, 20, 10), PAPER, 2.4, 4864); hair(ctx, [[B.x + 12, yy], [B.x + B.w - 12, yy]], 1.6, RULE, 4865);
    }
    ui(ctx, rrect(B.x - 28, ry - 7, B.w + 56, 14, 7), BLUE, 2.4, 4866);
    [B.x - 28, B.x + B.w + 28].forEach((x, i) => ui(ctx, ellipse(x, ry, 10, 10, 16), BLUE, 2.4, 4867 + i));
  } else if (c.how === 'trolley') {   // a car on the strategy line: it rolls in on two wheels, and on along it at the end
    const dx = ph.x > 0 ? eio(ph.x) * (v.x1 - B.x + 80) : -(1 - back(ph.e, 1.15)) * (B.x + B.w - v.x0 + 80);
    const r = 15, cx = B.x + B.w / 2, rock = S.reduce ? 0 : swing(ph.since) * 0.5;
    ctx.translate(dx, 0);
    [B.x + 120 * q, B.x + B.w - 120 * q].forEach((x, i) => {
      hair(ctx, [[x, RAIL - r], [x, B.y + B.h - 6]], 3, INK, 4870 + i);   // its posts
      ui(ctx, ellipse(x, RAIL - r, r, r, 18), PAPER, 2.6, 4872 + i);      // its wheels, which turn as it rolls
      [0, 1, 2].forEach(s => { const b = dx / r + s * TAU / 3; hair(ctx, [[x, RAIL - r], [x + Math.cos(b) * (r - 4), RAIL - r + Math.sin(b) * (r - 4)]], 2, BLUE, 4874 + s); });
    });
    ctx.translate(cx, RAIL); ctx.rotate(rock); ctx.translate(-cx, -RAIL);
    body();
  } else if (c.how === 'conveyor') {   // on the belt under the floor: in from the right, and out to the left for the next
    const dx = ph.x > 0 ? -eio(ph.x) * (B.x + B.w - v.x0 + 80) : (1 - eio(ph.e)) * (v.x1 - B.x + 80);
    ctx.translate(dx, 0);
    [B.x + 110 * q, B.x + B.w - 110 * q].forEach((x, i) => {   // its two posts, each with a foot on the belt
      hair(ctx, [[x, BELT_Y - 8], [x, B.y + B.h - 6]], 3, INK, 4934 + i);
      hair(ctx, [[x - 18, BELT_Y - 8], [x + 18, BELT_Y - 8]], 3, INK, 4936 + i);
    });
    body();
  } else if (c.how === 'tape') {   // thrown on from the lower left and slapped flat, with a strip of tape at each top corner
    const tilt = c.tilt || 0, cx = B.x + B.w / 2, cy = B.y + B.h / 2;
    let dx = 0, dy = 0, rot = tilt, sc = 1, al = 1;
    if (ph.x > 0) {   // peeled off at the end, from its top left corner, up and away
      const k = eio(ph.x); rot = tilt - 0.6 * k; dx = -140 * k; dy = -(B.y + B.h - top + 60) * k; al = 1 - ss(seg(ph.x, 0.7, 1));
    } else if (ph.e < 1) {
      const k = eo(seg(ph.e, 0, 0.6)); dx = (1 - k) * -620; dy = (1 - k) * 380; rot = lerp(-0.4, tilt, k);
      sc = ph.e < 0.6 ? lerp(1.16, 1, k) : 1 - 0.05 * Math.sin(Math.PI * seg(ph.e, 0.6, 1));
    }
    ctx.globalAlpha *= al;
    ctx.translate(cx + dx, cy + dy); ctx.rotate(rot); ctx.scale(sc, sc); ctx.translate(-cx, -cy);
    body();
    const kt = ph.x > 0 || ph.under ? 1 : back(seg(ph.e, 0.58, 0.85), 2);
    if (kt > 0.01) [[B.x + 30 * q, B.y + 4 * q, -0.62], [B.x + B.w - 30 * q, B.y + 4 * q, 0.62]].forEach(([x, y, a]) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(kt, kt); ctx.globalAlpha *= 0.9;
      flatP(ctx, rect(-46 * q, -13 * q, 92 * q, 26 * q), SKY); ctx.restore();
    });
  } else if (c.how === 'bungee') {   // dropped from the flies on a coiled cord: it falls, stretches the cord and bounces
    const ct = top - 60, far = B.y + B.h - ct + 40;
    let dy;
    if (ph.x > 0) dy = -(ph.x * ph.x) * far;   // yanked back up
    else { const t = ph.e * IN.bungee, tf = 0.36; dy = t < tf ? -far + (far + 34) * (t / tf) ** 2 : 34 * Math.exp(-4.2 * (t - tf)) * Math.cos(11 * (t - tf)); }
    const ay = B.y + dy + 4, n = 15, pts = [];
    for (let s = 0; s <= n * 8; s++) { const k = s / (n * 8); pts.push([c.x + 7 * Math.sin(k * n * TAU), lerp(ct, ay, k)]); }
    hair(ctx, pts, 2, INK, 4890);
    ctx.translate(0, dy); ctx.translate(c.x, B.y); ctx.rotate(sw * 0.6); ctx.translate(-c.x, -B.y);
    body();
  } else if (c.how === 'drafted') {   // drafted first: construction lines run past its corners, then the card inks in
    const ext = 36, dr = ph.x > 0 ? 1 : eo(seg(ph.e, 0, 0.5)), inked = ph.x > 0 ? 1 - ss(ph.x) : ss(seg(ph.e, 0.35, 0.9));
    const la = ph.x > 0 ? 0.4 * (1 - ph.x) : lerp(1, 0.4, ss(seg(ph.e, 0.7, 1)));
    const lines = [[[B.x - ext, B.y], [B.x + B.w + ext, B.y]], [[B.x + B.w, B.y - ext], [B.x + B.w, B.y + B.h + ext]],
      [[B.x + B.w + ext, B.y + B.h], [B.x - ext, B.y + B.h]], [[B.x, B.y + B.h + ext], [B.x, B.y - ext]]];
    ctx.save(); ctx.globalAlpha *= la;
    lines.forEach((p, i) => { const k = clamp(dr * 1.6 - i * 0.2); if (k > 0) ink(ctx, p, 1.8, { color: BLUE, upto: k, taper: false, wob: 0.1, seed: 4895 + i, breaks: 0.03 }); });
    ctx.restore();
    if (inked > 0.01) { ctx.save(); ctx.globalAlpha *= inked; body(); ctx.restore(); }
  }
  ctx.restore();
}
function chain(ctx, x, y0, y1, seed) {   // links, alternately face on and edge on
  for (let y = y0, n = 0; y < y1 - 4; y += 12, n++) {
    if (n % 2 === 0) hair(ctx, ellipse(x, y + 6, 4.5, 7.5, 14), 2.2, INK, seed + n, { closed: true });
    else hair(ctx, [[x, y + 1], [x, y + 11]], 2.6, INK, seed + n);
  }
}
// On a narrow window there is no room around the scene, so each card sits at the foot of the window, under its level's
// floor, the width of the screen, at a size made to be read there; it comes in with a small pop and gives way to the
// next in its slot by turning over, or by the next going on over it.
function foot(ctx, S, now, cyW) {
  const cw = ctx.canvas.width, dpr = S.dpr, cam = S.cam, q = 0.42 * dpr, maxW = Math.max(320, (cw / dpr - 36) / 0.42 - 150);
  S.cards.forEach(c => {
    const ph = phase(S, c, now); if (!ph) return;
    const G = geo(ctx, c, Math.round(maxW), 0, 0, 40);
    const fy = (c.L * S.D + FLOOR - cyW) * cam.k + cam.cyS, cy = fy + 26 * dpr + G.h / 2 * q;
    const a = ph.x > 0 ? 1 - clamp(ph.x * (c.swap ? 2.5 : 1)) : c.flip || ph.under ? 1 : clamp(ph.e * 2.5);
    const sc = ph.x > 0 || c.flip || ph.under ? 1 : lerp(0.9, 1, back(ph.e, 1.6));
    const sy = Math.max(0.02, Math.sin(ph.f * Math.PI / 2));
    ctx.save(); ctx.globalAlpha = a; ctx.setTransform(q * sc, 0, 0, q * sc * sy, cw / 2, cy);
    face(ctx, G.B, 1); words(ctx, G, SOFT ? LOOK[SOFT].foot : 1);
    ctx.restore();
  });
}

// ---------------------------------------------------------------- the reader's place
// How far down the story is, and how much is left ("can you add some affordance to show that it can be scrolled through
// and how much is left?", 1 Dec 2026): a drafting line in the right-hand gutter with a station for each part, and a
// plumb bob that comes down it as she goes down through the parts; under it, which part of the ten this is; and once a
// part has played out, "Scroll" over a chevron that nods down. On a narrow window the line lies along the window's
// foot, the count at its left and the cue at its right. Drawn on the screen, not the stage, so it never moves with her.
const BOB = [[0, -50], [22, -34], [15, 4], [0, 44], [-15, 4], [-22, -34]], CAP_ = [[0, -50], [22, -34], [-22, -34]];
function rail(ctx, S, now) {
  if (!S.played || !S.cam) return;
  const on = S.reduce ? 1 : ss(seg((now - S.playAt) / 1000, 0.3, 1.1));
  if (on <= 0) return;
  const b = band(S, false), dpr = S.dpr, cssW = S.cw / dpr;
  const pr = clamp(S.cam.l, 0, NP - 1), count = `${Math.min(NP, Math.floor(pr + 0.5) + 1)} / ${NP}`;
  const ws = (now - S.waitAt) / 1000, cue = S.wait ? (S.reduce ? 1 : ss(seg(ws, 0.6, 1.0))) : 0;
  const nod = S.reduce ? 0 : 4 * Math.max(0, Math.sin(TAU * 1.2 * Math.max(0, ws - 1.0)));
  const station = (x, y, done, across) => {   // a tick across the line: blue where she has been, faint ahead
    const h = done ? 6 : 4, pts = across ? [[x - h, y], [x + h, y]] : [[x, y - h], [x, y + h]];
    ink(ctx, pts, done ? 2.2 : 1.6, { color: done ? BLUE : GRAPH, alpha: done ? 1 : 0.5, taper: false, wob: 0.05, seed: 7110 + Math.round(x + y) });
  };
  const bob = (x, y) => {   // the plumb bob, hung from (x, y)
    shape(ctx, xform(BOB, x, y + 10, 0, 0.2), { fill: SKY, line: 1.6, seed: 7120, grain: 0, off: [0, 0], wob: 0.1 });
    shape(ctx, xform(CAP_, x, y + 10, 0, 0.2), { fill: BLUE, line: 0, seed: 7121, grain: 0, off: [0, 0] });
  };
  const chevron = (x, y) => hair(ctx, [[x - 7, y], [x, y + 6.5], [x + 7, y]], 2.4, BLUE, 7130);
  ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = on;
  if (!b.narrow) {
    // from the top down, all of it between the strategy line's track (level 5's, which runs on into the gutter, as
    // the floors do) and the floor: the line with its stations and the bob, the count, then the cue
    const fl = b.cy + (FLOOR - BCY) * b.k, x = cssW - GUT / 2;
    const y1 = fl - 104, y0 = Math.min(y1 - 120, Math.max(b.f0 + 24, b.cy + (300 - BCY) * b.k));
    const yAt = i => lerp(y0, y1, i / (NP - 1)), yb = yAt(pr);
    if (y1 - yb > 2) { ctx.save(); ctx.globalAlpha *= 0.5; dashed(ctx, [[x, yb], [x, y1]], 1.4, 3, 4, 0, GRAPH); ctx.restore(); }
    if (yb - y0 > 1) ink(ctx, [[x, y0], [x, yb]], 2.2, { color: BLUE, taper: false, wob: 0.03, seed: 7101 });
    for (let i = 0; i < NP; i++) station(x, yAt(i), i <= pr + 1e-3, true);
    bob(x, yb);
    mono(ctx, count, x, y1 + 40, { px: 11, fill: GRAPH, track: 1 });
    if (cue > 0) {
      ctx.save(); ctx.globalAlpha *= cue;
      text(ctx, 'Scroll', x, y1 + 64, { font: '600 13px Mulish', fill: INK, align: 'center' });
      chevron(x, y1 + 73 + nod);
      ctx.restore();
    }
  } else {
    const y = b.f1 + FOOT / 2 + 2, len = Math.min(200, cssW - 190), x0 = cssW / 2 - len / 2, x1 = x0 + len;
    const xAt = i => lerp(x0, x1, i / (NP - 1)), xb = xAt(pr);
    if (x1 - xb > 2) { ctx.save(); ctx.globalAlpha *= 0.5; dashed(ctx, [[xb, y], [x1, y]], 1.4, 3, 4, 0, GRAPH); ctx.restore(); }
    if (xb - x0 > 1) ink(ctx, [[x0, y], [xb, y]], 2.2, { color: BLUE, taper: false, wob: 0.03, seed: 7102 });
    for (let i = 0; i < NP; i++) station(xAt(i), y, i <= pr + 1e-3, false);
    bob(xb, y);
    mono(ctx, count, x0 - 18, y + 4, { px: 11, fill: GRAPH, align: 'right', track: 1 });
    if (cue > 0) {
      ctx.save(); ctx.globalAlpha *= cue;
      text(ctx, 'Scroll', x1 + 20, y + 5, { font: '600 13px Mulish', fill: INK, align: 'left' });
      chevron(x1 + 72, y - 4 + nod);
      ctx.restore();
    }
  }
  ctx.restore();
}

const bez = (a, b, c, d, n = 18) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, s = 1 - t;
  return [s * s * s * a[0] + 3 * s * s * t * b[0] + 3 * s * t * t * c[0] + t * t * t * d[0], s * s * s * a[1] + 3 * s * s * t * b[1] + 3 * s * t * t * c[1] + t * t * t * d[1]];
});
