// The intro film (20 Nov 2026): a silent Mid-century Cartoon with captions, about two minutes, in public/films/intro/
// (source private/films/intro-stage/). Pages embed it in an iframe on a clear background, so the page's own ground
// and grain show through ("can you also make the video with a transparent backgorund? I like the grainy background
// we have on the current site"). Query flags the film reads: clear=1 (no white stage), noscroll=1 (no closing "Scroll
// to see my work"), hold=1 (the first frame held until the page sends play), game=1 (the film as a game, a caption at
// a time, moved on by the page: components/film-game.tsx, off the page since the evening of 23 Nov 2026 and kept).
// run=1 (24 Nov 2026) is the film as a runner: her figure runs across the stage while the captions play, and the
// visitor makes her jump the problems in her way (components/intro-run.tsx, on /overdrive/home-run).
// story=1 (1 Dec 2026) is the film as the vertical story the homepage scrolls through (components/intro-story.tsx), and
// with it cards=soft (2 Dec 2026) draws the story's caption cards softer, an option on /overdrive/home-scroll-soft and,
// since 3 Dec 2026, the homepage's cards. hop=1 (3 Dec 2026) is her leap out of the story, over to the page's
// projects, alone on a clear frame over the whole window (components/story-hop.tsx).

import { FILM_VERSION } from './intro-film-version'

export const FILM_SRC = '/films/intro/index.html'

/** The film's address with its flags and its version. FILM_VERSION is a hash of the film's files, written by the
 *  film's build.sh, so each deploy's film has new addresses and a browser loads it at once instead of a copy it saved
 *  (GitHub Pages lets a browser keep a file for 10 minutes; 1 Dec 2026, "not showing on github", "Yes, set it up"). */
export const filmSrc = (flags: string) => `${FILM_SRC}?${flags}&v=${FILM_VERSION}`

/** What a screen reader hears for the frame; the film's full text is inside it. */
export const FILM_TITLE = 'Kanchi introduces her work: a two-minute cartoon with captions and no sound'

/** The runner's frame (/overdrive/home-run, 24 Nov 2026). */
export const RUN_TITLE =
  'Kanchi introduces her work as a running game: a cartoon with captions and no sound, where space, the up arrow or a tap makes her jump'

/** The game's frame (/overdrive/home-film for part of 23 Nov 2026; the game is kept, unrendered). */
export const GAME_TITLE = 'Kanchi introduces her work: a cartoon with captions and no sound, moved on a line at a time'

/** The film's ten parts, in order, as the game's part line names them (the scene plan in TREATMENT.md). */
export const FILM_PARTS = [
  'Who I am',
  'The platform and its users',
  'How I got here',
  'Finding my problem space',
  'The catalog and Data Copilot',
  'What I led',
  "The team's wins",
  'Hands-on, as a player-coach',
  'The AI agent',
  "What's next",
] as const

/** The vertical story's frame (/overdrive/home-scroll, 1 Dec 2026). Decorative: its words are also in the page, for
 *  screen readers (STORY_LINES). */
export const STORY_TITLE = 'A drawing of the story: Kanchi drops through the parts of her work as the page scrolls'

/** How many screens of scrolling the vertical story takes: one for each part after the first, which plays at the
 *  page's top. Each part plays by itself and the scroll takes her down to the next, a stop a screen (her note, 1 Dec
 *  2026: "maybe leave only key interactions to scroll the rest can be auto loaded and user doesn't have to scroll too
 *  much"; it was 23 screens, the whole story driven by the scroll). The film's PARTS in story.js is this plus one. */
export const STORY_SCREENS = 9

/** The story's sentences, in order, for screen readers: the film's caption cards, word for word
 *  (private/films/intro-stage/lines.json), with typographic apostrophes, apart from the Collections' sentence, which is
 *  the story's own since 4 Dec 2026 (CARD in the film's story.js). In the drawing each is a caption card hung in
 *  its part of the story (her notes, 1 Dec 2026: "the scroll should fully take over" and, of the story set as page
 *  text, "this was so much better in the video version? can we bring it back? and have some fun with the lyaout and
 *  positioning of it"), from who she is to what she wants to build next. */
export const STORY_LINES = [
  'Hi, I’m Kanchi, a product design leader who builds AI and data platforms.',
  'Most recently, I led the design team for Intuit’s internal data platform.',
  'Every month, over 6,000 analysts, data scientists, and engineers used our platform to find, access, and explore data.',
  'When I joined in 2021, that took about 45 days.',
  'When I left, it took seconds.',
  'I started as a Java back-end engineer at TIBCO and earned my master’s in HCI at Michigan.',
  'At 605, I led design for three TV analytics products that brought in over $20M, and that’s where data became my problem space.',
  'Joining Intuit in 2021, I designed our data catalog from scratch, retiring a costly commercial tool within two years',
  // Data Copilot, as she put it (1 Dec 2026): "this is launched intuits first ai data agent", "not ai sql writer, data
  // copliot did much more", "500 people a month a small metric I think". The film took the same words that day.
  'and lifting top-5 search clicks from 68% to 96%, before launching Data Copilot, Intuit’s first AI data agent.',
  'It found tables, wrote and explained SQL, and let people explore data by asking questions.',
  'After promotions to Principal and Design Manager, I led design and a cross-platform strategy',
  'across discovery, access, lineage, observability, data maturity, instrumentation and pipeline authoring.',
  'I prioritized growing the people doing the work, and every designer who reported to me was promoted.',
  'Together, my team helped lift the share of data certified to Intuit’s clean-data standard from under 1% to 80%,',
  'cut time-to-insight from 45 minutes to under 4, shortened data onboarding to under 24 hours,',
  'cut decryption access from 9 days to 3, and built the data-quality tooling behind a zero-incident tax season.',
  'I also stayed hands-on as a player-coach, framing problems before anyone designed a screen.',
  'I pooled research into the roadmap: SQL on the platform’s logs, product analytics in Amplitude and the questions people asked in Slack.',
  // One sentence since 4 Dec 2026, where the film has two ("One example ... and my team designed the experience." and
  // "Later, Collections gave our next data agent the trusted context that made its precision easy to improve."). Her
  // note: "we can remove the part which says my team designed the experience but instead say that i architected
  // collections which in turn was instrumental in improving accuracy. we can skip the part where my team designed it,
  // it downplays that, also remove those visuals and combine these to be one slide." The film and the runner keep
  // their two sentences. "next": Data Copilot, earlier in the story, is Intuit's first AI data agent; this is the
  // agent that came after it.
  'One example: 80% of queries reuse known sources, so I architected Collections, curated data domains, which in turn were instrumental in improving our next data agent’s accuracy.',
  'Next, I want to build complex AI, data, and developer platforms, bringing an engineer’s systems thinking,',
  'a designer’s focus on the real problem, and a manager’s commitment to growing people.',
] as const
