import { ARCS } from './home-content'

// The Design work tab as a grid of tiles of mixed heights (8 Dec 2026). It began with her note of 7 Dec: "can we
// redesign the design work tab using this as inpisration? I need a random but very clean grid, grainy videos with
// backgrounds etc , mockup first", with a link to another designer's site. Of eight mocked arrangements she picked the
// eighth ("can we try option 8 but with a mininal or abstract pattern for the background of the card"): tiles in two
// columns of mixed heights, the name on a small white label on each tile and nothing under it. Of seven patterns for
// the tile's ground she picked "Pattern C", soft shapes, and of three finishes of it "Build C3", the quietest: one pale
// disc and one small dot behind each screen, in the prototype's own colour, with grain.
//
// It was built with six tiles, as mocked: the four case studies and one part of a case study each for two more (Data
// Copilot, Dynamic facets). Shown it, she wrote: "replace only for local and only show it for the actual case studies
// nothing extra." So the grid is the four case studies, and it is the homepage's Design work tab (app/page.tsx).
// With four tiles the catalog's tile became the tall one, so that the two columns end level. Shown it and asked "Keep
// the catalog as the tall tile?", she answered "Keep it tall".
//
// A tile shows one part of one of the site's own clips, cut by CSS to the part worth reading, on a window that floats
// on the tile's ground.

/** A prototype's colour as the mockup painted it: an OKLCH hue, how strong it is against the others, and a step
 *  lighter or darker. Blue is the 2026 platform, purple 605, grey the agent in Cursor until 13 Dec 2026, when the
 *  data agent's tile moved into the platform and took its quieter blue (the site's tint rule,
 *  lib/tint.ts); the two blues keep the two tiles of one product apart. */
const HUES = {
  blue: { h: 248, c: 1, l: 0 },
  blueDeep: { h: 256, c: 1.05, l: -0.055 },
  // the data agent, which lives in the same platform since 13 Dec 2026: its blue, made quieter, beside Search's
  blueGrey: { h: 242, c: 0.5, l: 0.01 },
  purple: { h: 303, c: 0.9, l: 0 },
  grey: { h: 250, c: 0.22, l: 0 },
} as const
export type Hue = keyof typeof HUES

export const tone = (hue: Hue, l: number, c: number, h = 0, alpha = 1) => {
  const { h: base, c: strength, l: step } = HUES[hue]
  const light = Math.min(0.985, Math.max(0.2, l + (l < 0.93 ? step : step * 0.3)))
  return `oklch(${light.toFixed(3)} ${(c * strength).toFixed(3)} ${base + h} / ${alpha})`
}

export interface GridTile {
  /** The `card` of the tile's events: the case study's slug. */
  id: string
  title: string
  /** After the title on the label: the case study's years. */
  note: string
  href: string
  /** Which of the two columns it stands in on a wide window; a narrow one reads them across, in this list's order. */
  column: 1 | 2
  /** The tile's own shape, width to height. */
  ratio: [number, number]
  hue: Hue
  /** The ground's gradient: its angle, and where its two colours sit along it (percent). */
  ground: [angle: number, from: number, to: number]
  /** The pale disc and the small dot behind the window: centre and radius, on a tile 612 wide and `high` tall. */
  disc: [x: number, y: number, r: number]
  dot: [x: number, y: number, r: number]
  high: number
  /** The clip, the size of its frame, and the part of the frame the window shows (fractions of the frame). */
  clip: string
  frame: [width: number, height: number]
  crop: [x: number, y: number, w: number, h: number]
  /** The second the tile rests on: its poster is that frame, and the clip starts there. */
  rest: number
  /** The stretches of the clip the crop suits, in order. Elsewhere the clip is on another screen (and, in 605's, one
   *  that names television networks), so the tile never shows it. None: the whole clip. A stretch may run past the
   *  clip's end, which means to its end. */
  plays?: [from: number, to: number][]
  /** The poster: the resting frame, already cut to the crop. */
  poster: { src: string; width: number; height: number }
  /** Where the window sits on the tile, in percent of the tile: its left edge, its top and its width. Its height
   *  follows from the crop. Past 100 it runs off the tile's right edge. */
  win: { x: number; y: number; w: number }
  /** The window's right edge fades to white over this share of its width (percent). For a crop that cuts lines of
   *  text short inside the tile: they run out softly there, not in the middle of a letter. */
  fade?: number
  /** What the clip shows, for a reader who cannot see it. */
  shows: string
}

const CARDS = ARCS.flatMap((arc) => arc.cards)
const card = (slug: string) => CARDS.find((c) => c.slug === slug)
const hrefOf = (slug: string) => card(slug)?.href ?? '/#work'
const yearsOf = (slug: string) => card(slug)?.period ?? ''

/** The four tiles, in the order a narrow window shows them, which is the order of the Design work cards. The titles
 *  are the shorter ones of the work-first page (lib/home-work.ts), which she has seen. On a wide window a short tile
 *  stands over a tall one in the left column and a tall one over a short one in the right, and the two columns end
 *  level. */
export const WORK_GRID: GridTile[] = [
  {
    id: 'search-2',
    title: 'Search in Intuit’s data catalog',
    note: yearsOf('search-2'),
    href: hrefOf('search-2'),
    column: 1,
    ratio: [4, 3],
    hue: 'blue',
    ground: [141, 10.6, 90.2],
    disc: [30, 60, 235],
    dot: [43, 318, 11],
    high: 459,
    // Since 13 Dec 2026 ("redo the thumnail videos for all as well") the tile plays a stretch of the Search 2.0 case
    // study's own opening recording, in the shipped state, already cut to the left of the screen
    // (private/home-grid/tiles.py), so it shows the clip whole. Until then it played /work/search-2/recreated/card.mp4,
    // frame [2560, 1396], crop [0, 0, 0.66, 0.663], rest 2.7, poster /work/home-grid/search.jpg (1400 by 767),
    // win { x: 14, y: 9, w: 100 }, which showed the Columns pill the shipped search did not have.
    clip: '/work/home-grid/search-results.mp4',
    frame: [1440, 680],
    crop: [0, 0, 1, 1],
    rest: 0,
    poster: { src: '/work/home-grid/search-results.jpg', width: 1440, height: 680 },
    win: { x: 12, y: 11, w: 106 },
    shows:
      'A screen recording of the redesigned search, rebuilt as a prototype with sample data: results for “tax” on the Data Map tab, then on the Tables tab, where “Show clean tables” narrows them.',
  },
  {
    id: 'agentic-discovery',
    title: 'Intuit’s data agent',
    note: yearsOf('agentic-discovery'),
    href: hrefOf('agentic-discovery'),
    column: 2,
    ratio: [5, 6],
    // Since 13 Dec 2026 the case study is her data agent in the catalog (Rebuilding DDE), so the tile plays one answer
    // from its recording, cut to the chat's column (private/home-grid/tiles.py), on the platform's blue made quieter.
    // Until then it showed the agent inside Cursor on grey: clip /work/agentic-discovery/hero.mp4, frame [1340, 994],
    // crop [0.155, 0, 0.565, 0.56], rest 12, poster /work/home-grid/agent.jpg (757 by 557), win { x: 7, y: 20, w: 86 },
    // fade 5, hue 'grey', dot [548, 588, 11].
    hue: 'blueGrey',
    ground: [153.8, 1.1, 89.2],
    disc: [500, 80, 190],
    dot: [566, 668, 11],
    high: 734,
    clip: '/work/home-grid/data-agent.mp4',
    frame: [940, 900],
    crop: [0, 0, 1, 1],
    rest: 0,
    poster: { src: '/work/home-grid/data-agent.jpg', width: 940, height: 900 },
    win: { x: 6, y: 13, w: 88 },
    shows:
      'A screen recording of the data agent in the data catalog, rebuilt as a prototype with sample data: asked to find tables about filer engagement, it names the five tables it matched and how it ranked them, then the columns people use, a query someone already ran, and a note that you do not have access yet, with a link to check.',
  },
  {
    id: 'catalog-data-map-lineage',
    title: 'Intuit’s data catalog',
    note: yearsOf('catalog-data-map-lineage'),
    href: hrefOf('catalog-data-map-lineage'),
    column: 1,
    ratio: [5, 6],
    hue: 'blueDeep',
    ground: [133.4, 12.1, 99.9],
    disc: [440, 610, 230],
    dot: [536, 58, 11],
    high: 734,
    // One data product with every copy of its data listed under its name, and beside the list the copy that is open: a
    // table in the data lake, then the same data as a change-data-capture entity, then as a Kafka topic. Until 10 Dec
    // the tile showed one table's lineage graph, and she wrote of it: "this is by far the hardest to read as it has no
    // vertical or information hierarchy at all". The clip is already cut to this view (private/catalog-case-study/
    // tile.py, from the recording of the rebuilt catalog that the case study's pictures come from), so the tile shows
    // it whole and loops it. Its window runs off the tile's right edge, as the search tile's does.
    // The lineage version, to bring it back: clip /work/dde-rebuild/1-search-lineage.mp4, frame [3200, 1744], crop
    // [0.058, 0.08, 0.565, 0.785], rest 17.4, plays [[15, 21.4]] (a damaged frame near 22.6 s stops the clip in Chrome
    // on a Mac), poster /work/home-grid/catalog.jpg (1200 by 909), win { x: 7, y: 17, w: 86 }.
    clip: '/work/home-grid/catalog-data-map.mp4',
    frame: [1400, 1078],
    crop: [0, 0, 1, 1],
    rest: 0,
    poster: { src: '/work/home-grid/catalog-data-map.jpg', width: 1400, height: 1078 },
    win: { x: 8, y: 12, w: 120 },
    shows:
      'A screen recording of one data product in the data catalog, rebuilt as a prototype with sample data. The product, Customer Account, lists the copies of its data under its name, and the recording opens three of them in turn: a table in the data lake, a change-data-capture entity and a Kafka topic.',
  },
  {
    id: '605-tv-analytics',
    title: '605 TV analytics',
    note: yearsOf('605-tv-analytics'),
    href: hrefOf('605-tv-analytics'),
    column: 2,
    ratio: [4, 3],
    hue: 'purple',
    ground: [148.3, 15.4, 91.1],
    disc: [430, 170, 190],
    dot: [540, 392, 11],
    high: 459,
    // Since 13 Dec 2026 the clip is cut to the dashboard's right column already, from the two stretches where the page
    // is at rest (private/home-grid/tiles.py): between them the recording scrolls past charts that name television
    // networks, and client names stay off the homepage. Until then the tile played /work/605-tv-analytics/hero.mp4
    // itself, frame [1440, 820], crop [0.545, 0.25, 0.44, 0.69], rest 2, plays [[0, 3], [20, 22.8]], poster
    // /work/home-grid/tv.jpg (634 by 566), win { x: 25, y: 12, w: 50 }.
    clip: '/work/home-grid/tv-dashboard.mp4',
    frame: [628, 536],
    crop: [0, 0, 1, 1],
    rest: 0,
    poster: { src: '/work/home-grid/tv-dashboard.jpg', width: 628, height: 536 },
    win: { x: 19, y: 8, w: 62 },
    shows:
      'A screen recording of part of the 605 Platform dashboard: household reach, viewing seconds and a chart of time-shifted playback by week, with one week’s figure called up.',
  },
]

// On a wide window the grid is two columns, each 49 hundredths of the list's width with 2 between them, laid on rows a
// quarter of a hundredth high (the CSS is in app/globals.css, "The Design work grid"). A tile's height is its width
// by its shape, in those rows, and a column's tiles stand 14 rows apart: 44 px on a list 1248 px wide, as mocked.
const ROW = 0.25
const COLUMN = 49
const APART = 14

/** Where the top edge of the grid breaks between its two columns, as fractions of the list's width, and the width from
 *  which the list is two columns (px). Her walk over from the story ends on that edge (catalog-page.tsx), and must not
 *  end on the break. */
export const GRID_GAP = { from: COLUMN / 100, to: 1 - COLUMN / 100, wide: 640 }

/** Each tile's place on the wide grid: its first row and how many rows it spans. */
export function gridPlaces(tiles: GridTile[]) {
  const next = { 1: 1, 2: 1 }
  return tiles.map((t) => {
    const span = Math.round((COLUMN * t.ratio[1]) / t.ratio[0] / ROW)
    const row = next[t.column]
    next[t.column] = row + span + APART
    return { row, span }
  })
}

/** The colours and places of a tile's ground, as CSS. */
export function gridGround(t: GridTile) {
  const [angle, from, to] = t.ground
  const at = ([x, y, r]: [number, number, number]) => ({
    left: `${((x / 612) * 100).toFixed(3)}%`,
    top: `${((y / t.high) * 100).toFixed(3)}%`,
    width: `${(((2 * r) / 612) * 100).toFixed(3)}%`,
  })
  return {
    ground: `linear-gradient(${angle}deg, ${tone(t.hue, 0.905, 0.04)} ${from}%, ${tone(t.hue, 0.85, 0.066, 5)} ${to}%)`,
    disc: { ...at(t.disc), backgroundColor: 'rgb(255 255 255 / 0.44)' },
    dot: { ...at(t.dot), backgroundColor: tone(t.hue, 0.52, 0.13, 0, 0.66) },
  }
}

/** The window on the tile, and the clip inside it, placed so that only the crop shows. */
export function gridWindow(t: GridTile) {
  const [cx, cy, cw, ch] = t.crop
  const [W, H] = t.frame
  return {
    window: { left: `${t.win.x}%`, top: `${t.win.y}%`, width: `${t.win.w}%`, aspectRatio: `${(cw * W).toFixed(1)} / ${(ch * H).toFixed(1)}` },
    clip: { width: `${(100 / cw).toFixed(4)}%`, left: `${((-cx / cw) * 100).toFixed(4)}%`, top: `${((-cy / ch) * 100).toFixed(4)}%` },
  }
}
