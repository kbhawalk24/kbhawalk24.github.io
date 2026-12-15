import { ARCS } from './home-content'
import { tone, type Hue } from './work-grid'
import type { TilePattern } from './tile-patterns'

// The Design work tab as full-width tiles (13 Dec 2026). After the grid's tiles were cut again from the redone case
// studies she wrote "i think you messed up everything", picked the case study pages and the Design work tiles as what
// was wrong, and then: "i need you to keep current style of design work page but go back to doing full tile view of
// projects with not cropped videos of the protoypes along with brief blurb about what each project is about".
// So each project is a tile across the whole width, as the Design work cards were before the grid, in the grid's style
// (lib/work-grid.ts): a pale ground in the prototype's own colour with one disc and one dot on it and a fine grain, a
// white window floating on it, and a small white card. The window plays the case study's own opening recording whole,
// never cut by a crop, and the card holds the project's name, its years and two sentences about it, taken from the
// case study's own opening. The grid (components/work-grid.tsx) stays on /overdrive/home-grid.
//
// The card holds facts, not a blurb (13 Dec 2026). Of the blurbs she wrote: "give me variations of this page that
// don't write fluffy blurbs, i need only what the project is, its impact and anything that will pass a recruiters
// test". Of the versions drawn she picked option 5: a top line with the company, the title she held and the years, the
// project's name, and one sentence that says what she did and its result. Of ten ways to mark the result she picked
// the site's highlighter (option 2); of ten designs of the card, the words on the tile's colour with no card (option
// 1); and of ten variations of that: "option 2, white highlight, use alternate or mirror format for susequent case
// studies". So the card is half white, with no shadow, and the highlighter over the result is white. The tiles
// alternate: the recording is on the right of Search and the catalog and on the left of the data agent and 605, and
// each card is on the other side. The mockups are in private/mockups/design-work-card-copy/.
//
// A different pattern on each tile (14 Dec 2026). Of the disc and the dot she wrote "maybe remove the circles in
// batract pattern in the background and use something else?", and then "lets do G from the previous set of options",
// the grid's pattern G of 8 Dec: a drafting grid on Search, diagonal lines on the data agent, contour lines on the
// catalog and waves on 605, each in the tile's own colour (lib/tile-patterns.ts). Each tile's disc and dot before it
// are in its comment. The same evening she wrote "get rid of the graph background, only keep the diagonal lines,
// contour etc": the grid is off Search's tile, which has waves of its own seed, as 605 has at the other end of the
// list (with three patterns kept for four tiles, the waves are the one that repeats furthest apart).
//
// Keywords on each card (15 Dec 2026). Over the data agent card's top line she wrote: "call me design manager here ,
// also I need so eye catching keywords here on this page in general". Of eight treatments drawn on the tab she first
// asked for option 5's pills at the corners of the recording, then sent a picture of option 4 with "build this": white
// tags at the top of the small card, above the line with the company, her title and the years. The mockups are in
// private/mockups/design-work-keywords/.

export interface FullTile {
  /** The `card` of the tile's events: the case study's slug. */
  id: string
  title: string
  /** The card's top line: the company, the title she held there and the case study's years. */
  company: string
  role: string
  note: string
  /** Three keywords for the project, drawn as white tags at the top of the card. Each is a term her vocabulary map
   *  (private/vocabulary-map.md) marks as direct for that work, or one from her resume's skills line; she saw all
   *  fifteen on a sheet before asking for the build. */
  keywords: string[]
  href: string
  /** One sentence on what she did and its result. It reads `lead`, then `result` under the highlighter, then `tail`.
   *  Every figure in it is one the site already carries. */
  lead: string
  result: string
  tail: string
  /** On a wide window the recording sits on this side of the tile, the card on the other. */
  side: 'left' | 'right'
  hue: Hue
  /** The ground's gradient: its angle, and where its two colours sit along it (percent). */
  ground: [angle: number, from: number, to: number]
  /** The pattern drawn on the ground, in the tile's colour. A fade starts at the corner the card leaves open. */
  pattern: TilePattern
  /** The recording, played whole, and the size of its frame. */
  clip: string
  frame: [width: number, height: number]
  /** The second the tile rests on before it plays: its poster is that frame, and the clip starts there. */
  rest: number
  poster: string
  /** What the recording shows, for a reader who cannot see it. */
  shows: string
}

const CARDS = ARCS.flatMap((arc) => arc.cards)
const card = (slug: string) => CARDS.find((c) => c.slug === slug)
const hrefOf = (slug: string) => card(slug)?.href ?? '/#work'
const yearsOf = (slug: string) => card(slug)?.period ?? ''

/** The case studies, in her order: the data agent first since 15 Dec 2026, then the order of the Design work cards
 *  and the grid. The recordings and posters are made by
 *  private/home-grid/full-tiles.sh, except Search's and the catalog's, which are their case studies' own. */
export const WORK_FULL: FullTile[] = [
  // The data agent is first since 15 Dec 2026 ("make data agent case study the first"), ahead of Search. The tiles still
  // alternate from a recording on the right, so the two swapped sides: the agent's recording is on the right (left
  // before, its hatch fading from the top right) and Search's on the left (right before).
  {
    id: 'agentic-discovery',
    // "Intuit’s data agent" until 15 Dec 2026, when she wrote over the card's name: "call this data agent instead of
    // intuit's data agent". The card's top line still gives the company.
    title: 'Data agent',
    company: 'Intuit',
    // "Design lead" until 15 Dec 2026, when she wrote over this card's top line: "call me design manager here". Her
    // title from August 2024 was Product Design Manager. The Collections card said Design lead too and changed with it.
    role: 'Design manager',
    note: yearsOf('agentic-discovery'),
    keywords: ['Agentic AI', 'Human-AI trust', 'Grounded answers'],
    href: hrefOf('agentic-discovery'),
    lead: 'I wrote the rules for an AI agent that finds data in Intuit’s catalog and shows the proof behind each answer; by March 2026 a question took ',
    result: '4 minutes to a verified answer',
    tail: ', down from 45.',
    side: 'right',
    hue: 'blueGrey',
    ground: [153.8, 1.1, 89.2],
    // Until 14 Dec 2026: disc [84, 22, 28], dot [70, 90].
    pattern: { kind: 'hatch', from: 'top-left' },
    // Since 15 Dec 2026 the tile plays the opening recording of the case study's new page ("use first recordings on case
    // study page in thumbnails"): her page's own recording, 1920 by 1046, resting on the answer and its proof at 15 s.
    // Until then: the one-card recording (now /work/agentic-discovery/cs/card.mp4), frame [3200, 1744], rest 6.2,
    // poster /work/home-grid/full/agent.jpg.
    // Later that day she wrote: "when you do the thumbnail video, dont zoom and crop if not necessary, it looks bad".
    // The page's opening recording moves its camera in, so the tile plays the same scene recorded again with the camera
    // held on the whole screen (her recorder with NOZOOM=1, in ~/Desktop/Rebuilding DDE/scripts/case-study-clips.js).
    clip: '/work/home-grid/full/agent-check-full.mp4',
    frame: [3200, 1744],
    rest: 14,
    poster: '/work/home-grid/full/agent-check.jpg',
    shows:
      'A screen recording of the data agent in the data catalog, rebuilt as a prototype with sample data: a question asked from the home page, the answer in a panel beside it with the number, the columns and the query behind it, then the table it used, opened beside the chat.',
  },
  // Collections has its own case study since 15 Dec 2026 ("remove the current data agent case study and keep these two
  // separate"), so it has its own tile, between the data agent and the catalog. Its years and address are written here:
  // it has no card in ARCS (lib/home-content.ts). Both figures in its sentence are on its page.
  // Second since 15 Dec 2026, after the data agent ("make this case study second"), and presented as the semantic layer
  // behind the agent: she wrote "we need to rewrite collections either as building semantic data layer or knowledge
  // graph", and of her role, "I led the design for the UI of the next stage of the data platform". The tiles still
  // alternate, so this one's recording is on the left and Search's moved to the right. The keywords are her words for
  // the work that day, not terms from the vocabulary map.
  {
    id: 'collections',
    title: 'Semantic layer for the data agent',
    company: 'Intuit',
    role: 'Design manager',
    note: '2023–2026',
    keywords: ['Semantic layer', 'Knowledge graph', 'Product strategy'],
    href: '/work/collections',
    lead: 'I led design for the interface to the semantic layer behind Intuit’s data agent: team-curated collections of tables, each with a note on why it is there; with a collection as its context, the agent’s ',
    result: 'search accuracy went over 99%',
    tail: ' on engineering’s test set.',
    side: 'left',
    hue: 'blue',
    ground: [146, 6, 92],
    pattern: { kind: 'waves', seed: 23 },
    // "make thr gif start from the graph view" (15 Dec 2026): the case study's "one question, start to finish" scene,
    // which opens on a collection's Graph tab, recorded with the camera held on the whole screen (no zoom or crop).
    // Until then: the opening scene, /work/home-grid/full/collections-full.mp4, rest 13, poster collections.jpg.
    clip: '/work/home-grid/full/semantic-layer-full.mp4',
    frame: [3200, 1744],
    rest: 1.5,
    poster: '/work/home-grid/full/semantic-layer.jpg',
    shows:
      'A screen recording of the data catalog, rebuilt as a prototype with sample data: a collection drawn as a graph of its tables and joins with the data agent beside it. A question needs a table outside the collection; the table is added with one line on why, its join appears on the graph, and the same thread requests access.',
  },
  {
    id: 'search-2',
    title: 'Search in Intuit’s data catalog',
    company: 'Intuit',
    role: 'Principal Product Designer',
    note: yearsOf('search-2'),
    keywords: ['Search and discovery', 'Information architecture', 'Research-led'],
    href: hrefOf('search-2'),
    lead: 'I led the research and wrote the specification for search in Intuit’s internal data catalog; at launch, searches on its Data Map tab put ',
    result: 'the right result first 89.24% of the time',
    tail: ', up from 81.31%.',
    side: 'right',
    hue: 'blue',
    ground: [141, 10.6, 90.2],
    // Until 14 Dec 2026: disc [17, 24, 30], dot [33, 9]; then, that day, the drafting grid,
    // { kind: 'grid', seed: 11, from: 'top-left' }, until "get rid of the graph background".
    pattern: { kind: 'waves', seed: 11 },
    clip: '/work/search-2/cs/hero.mp4',
    // Since 14 Dec 2026 the recording is 3200 by 1744 (2400 by 1308 before, the same shape), made again at full size,
    // and its moves keep the pace the scene sets, so the results for "tax" it rests on come at 5.2 s (6 before).
    frame: [3200, 1744],
    rest: 5.2,
    poster: '/work/home-grid/full/search.jpg',
    shows:
      'A screen recording of the redesigned search, rebuilt as a prototype with sample data: a search for “tax” from the home page, its results on the Data Map tab, then the Tables tab, where “Show clean tables” narrows them.',
  },
  {
    id: 'catalog-data-map-lineage',
    title: 'Intuit’s data catalog',
    company: 'Intuit',
    role: 'Founding designer',
    note: yearsOf('catalog-data-map-lineage'),
    keywords: ['Zero to one', 'Object model', 'Data lineage'],
    href: hrefOf('catalog-data-map-lineage'),
    lead: 'As the founding designer of Intuit’s internal data catalog I designed it from 2021, and by March 2026 it had ',
    result: '6,673 monthly users',
    tail: ' across 320,000 tables.',
    side: 'left',
    hue: 'blueDeep',
    ground: [133.4, 12.1, 99.9],
    // Until 14 Dec 2026: disc [14, 30, 26], dot [30, 88].
    pattern: { kind: 'contour', seed: 37 },
    clip: '/work/catalog-data-map-lineage/full/hero.mp4',
    // 3200 by 1744 since 14 Dec 2026, when the case study's clips were made again from clean recordings (2400 by 1308
    // before); the shape is the same.
    frame: [3200, 1744],
    rest: 6.5,
    poster: '/work/home-grid/full/catalog.jpg',
    shows:
      'A screen recording of the data catalog, rebuilt as a prototype with sample data: the Data Map’s front page, a search for “tax”, one table’s page, then access to that table checked and granted.',
  },
  {
    id: '605-tv-analytics',
    title: '605 TV analytics',
    company: '605',
    role: 'First design hire',
    note: yearsOf('605-tv-analytics'),
    keywords: ['Data visualization', 'B2B SaaS analytics', 'Zero to one'],
    href: hrefOf('605-tv-analytics'),
    lead: 'As 605’s first design hire I led design for three TV analytics products, and pitches that used the new designs booked ',
    result: '$2M in additional revenue',
    tail: '.',
    side: 'right',
    hue: 'purple',
    ground: [148.3, 15.4, 91.1],
    // Until 14 Dec 2026: disc [86, 70, 26], dot [66, 10].
    pattern: { kind: 'waves', seed: 41 },
    // Since 15 Dec 2026 the tile plays the case study's own opening recording, whole (24 s). Until then it played a
    // 7.6 s cut of the same recording, /work/home-grid/full/605-dashboard.mp4, poster /work/home-grid/full/605.jpg.
    clip: '/work/605-tv-analytics/hero.mp4',
    // 1728 by 984 since 14 Dec 2026, cut from her original recording at its own size (1440 by 820 before, scaled
    // down); the shape is the same.
    frame: [1728, 984],
    rest: 0.4,
    poster: '/work/home-grid/full/605-hero.jpg',
    shows:
      'A screen recording of the 605 Platform’s main dashboard in 2020: networks ranked by rating, their names blurred, household reach and viewing seconds, and a chart of time-shifted viewing.',
  },
]

/** The tile's ground as CSS: the grid's colours (lib/work-grid.ts, gridGround). The disc was white at 0.44 and the
 *  dot tone(hue, 0.52, 0.13, 0, 0.66), 11px across. */
export function fullGround(t: FullTile) {
  const [angle, from, to] = t.ground
  return `linear-gradient(${angle}deg, ${tone(t.hue, 0.905, 0.04)} ${from}%, ${tone(t.hue, 0.85, 0.066, 5)} ${to}%)`
}
