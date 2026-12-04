import { ARCS } from './home-content'
import { TINTS } from './tint'

// The homepage with the work first, an option (2 Dec 2026), on /overdrive/home-work. It began as option 5 of the
// concept she asked for on 1 Dec ("can you come with a concept that retains what we have so far but in this format?
// Mockup only please first"). Her notes on its mockup: "i like option 5 but with no border for the story playing on
// left and some description for the projects on the right", then, of the two lines of introduction under the header,
// "remove this"; and of the finished picture, "no build this as option". So the page opens on the work: the four case
// studies as tiles beside the story's first moment, which opens the story full screen.
// The words here are the mockup's, each figure the site's own (the stats on ARCS in lib/home-content.ts): shorter
// titles than the Design work cards, the role as a pill, and two sentences a project.

export type HomeWorkTab = 'story' | 'work' | 'management'

/** The tab row, in the header. Design work is the page as it opens; the story and Management open in its place. */
export const HOME_WORK_TABS: { id: HomeWorkTab; label: string }[] = [
  { id: 'story', label: 'The story' },
  { id: 'work', label: 'Design work' },
  { id: 'management', label: 'Management' },
]

/** Resume and LinkedIn, at the header's right, as in the floating nav. */
export const HOME_WORK_LINKS = [
  { label: 'Resume', href: '/kanchi-bhawalkar-resume.pdf' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/kanchib' },
]

export type WorkTile = {
  slug: string
  href: string
  title: string
  role: string
  years: string
  text: string
  /** The prototype's own colour (lib/tint.ts): the tile's panel and the role's pill. */
  tint: string
  image: { src: string; width: number; height: number; alt: string }
}

const CARDS = ARCS.flatMap((arc) => arc.cards)
const hrefOf = (slug: string) => CARDS.find((c) => c.slug === slug)?.href ?? '/#work'

/** The four case studies, newest first, as on the Design work tab. The catalog's picture is its lineage view cut below
 *  the top bar, and 605's is its reach figures and time-shift chart, so no name, avatar or network is in either. */
export const HOME_WORK: WorkTile[] = [
  {
    slug: 'search-2',
    href: hrefOf('search-2'),
    title: 'Search in Intuit’s data catalog',
    role: 'Principal designer',
    years: '2024–2025',
    text: 'Search returned millions of unranked results. I redesigned it, and the precision of the first result rose from 81.31% to 89.24%.',
    tint: TINTS.platform2026,
    image: {
      src: '/work/search-2/recreated/card-poster.jpg',
      width: 2560,
      height: 1396,
      alt: 'The redesigned search, rebuilt as a prototype with sample data: results for “tax” on the Data Map tab, with filters down the left.',
    },
  },
  {
    slug: 'agentic-discovery',
    href: hrefOf('agentic-discovery'),
    title: 'Intuit’s data agent',
    role: 'Principal, then manager',
    years: '2023–2026',
    text: 'From Data Copilot, Intuit’s first AI data agent, to one in Cursor and Claude. A question to a verified answer went from 45 minutes to 4.',
    tint: TINTS.neutral,
    image: {
      src: '/work/agentic-discovery/hero-poster.jpg',
      width: 1340,
      height: 994,
      alt: 'The agent inside Cursor, showing the query it wrote before running it.',
    },
  },
  {
    slug: 'catalog-data-map-lineage',
    href: hrefOf('catalog-data-map-lineage'),
    title: 'Intuit’s data catalog',
    role: 'Founding designer',
    years: '2021–2024',
    text: 'From a list of tables to the place people judge data, trace it and get it. Monthly users grew from 1,886 in July 2023 to 6,673 in March 2026.',
    tint: TINTS.platform2026,
    image: {
      src: '/work/home-work/catalog-lineage.jpg',
      width: 1292,
      height: 685,
      alt: 'A table’s lineage graph in the data catalog: the tables it is built from on its left, and the tables built from it on its right.',
    },
  },
  {
    slug: '605-tv-analytics',
    href: hrefOf('605-tv-analytics'),
    title: '605 TV analytics',
    role: 'First designer',
    years: '2017–2021',
    text: 'Three analytics products for a TV advertising company. Pitches that used the new designs brought $2M in additional booked revenue.',
    tint: TINTS.platform605,
    image: {
      src: '/work/home-work/605-reach.jpg',
      width: 626,
      height: 536,
      alt: 'Part of the 605 Platform dashboard: household reach, viewing seconds and a chart of time-shifted playback by week.',
    },
  },
]

/** The lines under the story's first moment, set like a project's. The sentence is not hers: it is made from the names
 *  of the story's parts, and she saw it in the mockup. */
export const HOME_WORK_STORY = {
  title: 'My story',
  pill: 'Ten parts',
  length: '2 min',
  text: 'Who I am, how I got here, what I led and what’s next. A scroll moves it on, a part at a time.',
  play: 'Play my story',
}
