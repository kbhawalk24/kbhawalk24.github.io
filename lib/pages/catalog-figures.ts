import type { FigurePage, FigureShape, GalleryFigure } from './figure-page'
import { CATALOG_QUESTIONS } from './catalog-questions'

// The data catalog case study as a column of notes beside a gallery of figures (9 Dec 2026). She was sent four
// options drawn on the real page and picked "Option 2": the notes stay beside the gallery, and the figures are grouped
// under the five questions people bring to the catalog. The words are the mockup's, which are cut from the version
// before (catalog-questions.ts, still the source of the questions, the results table and the next case study).
// Every figure is one the older pages already carried; the clips show sample data, so no number seen in one is quoted.
//
// A tile's clip is one part of a snippet recorded in the prototype project, cut and looped by
// private/catalog-case-study/tiles.sh into public/work/catalog-data-map-lineage/tiles/. `crop` here must match the
// crop there. The hero is the page's 21-second loop (hero.sh), the state map a still.

const DIR = '/work/catalog-data-map-lineage'

function tile(id: string, width: number, height: number, crop: [number, number, number, number]) {
  return { kind: 'clip' as const, src: `${DIR}/tiles/${id}.mp4`, poster: `${DIR}/tiles/${id}.jpg`, width, height, crop }
}

/** A figure whose window has the same shape on a phone. */
function same(shape: FigureShape) {
  return { wide: shape, phone: shape }
}

const FIGURES: GalleryFigure[] = [
  {
    id: 'hero',
    title: 'The catalog, rebuilt as a prototype with sample data.',
    gloss: 'A search, one table’s page and a request for access.',
    shows: CATALOG_QUESTIONS.hero.alt,
    media: { kind: 'clip', src: `${DIR}/clips/hero.mp4`, poster: `${DIR}/clips/hero.jpg`, width: 1920, height: 1046, crop: [0, 0, 1600, 872] },
    wide: { box: [0, 0, 1600, 872], k: 0.86, ax: 'c', ay: 't', mt: 36 },
    phone: { box: [0, 0, 1600, 872], k: 2.2, ax: 'l', ay: 't', mt: 22, m: 18 },
  },
  {
    id: 'results',
    title: 'Five lines to choose a table.',
    gloss: 'Owner, freshness, size, usage and lineage, on the result itself.',
    when: '2021 to 2024',
    shows:
      'Two results of a search in the catalog prototype. Beside each are its owning team, when it was last refreshed, its columns and rows, how many queries ran against it and how many tables sit upstream and downstream of it.',
    media: tile('results', 2080, 564, [0, 162, 1600, 434]),
    wide: { box: [0, 178, 1600, 412], fit: true, mx: 36 },
    phone: { box: [1262, 168, 313, 386], fit: true },
  },
  {
    id: 'data-map',
    title: 'One data product, every copy under it.',
    gloss: 'The Data Map gives each concept, a customer or an invoice, one product with an owner.',
    when: '2022',
    shows:
      'The list on the page of one data product, Customer Account: two data lake tables, a marketing copy, a real-time entity and a Kafka topic, each chosen in turn.',
    media: tile('data-map', 484, 856, [0, 106, 312, 552]),
    ...same({ box: [0, 112, 306, 540], fit: true }),
  },
  {
    id: 'one-search',
    title: 'One search, every kind of data.',
    gloss: 'Data products, tables, real-time attributes and event streams, each on its own tab.',
    when: '2024',
    shows:
      'Search results with a tab for each kind of data: Data Map, Tables, CDC Attributes and Kafka Topics. The tabs are opened in turn, each with its own filters and its own kind of result.',
    media: tile('one-search', 1102, 700, [0, 44, 836, 532]),
    ...same({ box: [0, 50, 830, 520], fit: true }),
  },
  {
    id: 'lineage-graph',
    title: 'Lineage as a graph.',
    gloss: 'What feeds a table on one side, what depends on it on the other.',
    when: '2023',
    shows:
      'A table’s lineage drawn as a graph: the table in the middle, the tables that feed it on the left and what depends on it on the right, two levels deep. The upstream side is folded away and opened again, and a table’s menu offers its own lineage and a downstream impact report.',
    media: tile('lineage-graph', 1842, 922, [144, 94, 1302, 652]),
    wide: { box: [150, 100, 1290, 640], fit: true, my: 30 },
    phone: { box: [150, 100, 1290, 640], fit: true },
  },
  {
    id: 'lineage-table',
    title: 'Lineage as a table.',
    gloss: 'Every table along the way, with its health, last run and owner.',
    when: '2024, a designer on my team',
    shows:
      'The tables upstream of one table, listed with their depth, tier, quality and health. The sources of the first are folded away and shown again.',
    media: tile('lineage-table', 1120, 576, [38, 524, 586, 302]),
    wide: { box: [44, 530, 792, 290], k: 1.307, ax: 'l', ay: 'c' },
    phone: { box: [44, 530, 792, 290], k: 1.35, ax: 'l', ay: 'c' },
  },
  {
    id: 'column-quality',
    title: 'Quality on every column.',
    gloss: 'A bar for how much of each column is filled in.',
    shows:
      'The columns of a table, each with a thin bar under the heading Data profile. Pointing at the bar of a number column opens a card with its count of values and of blanks, its lowest and highest value and when it was last checked. A true-or-false column shows the share of each.',
    // In the snippet's own pixels: this crop reaches past the cut that keeps the top bar's photograph out, so its
    // stretch is one where the view is zoomed on the lower right and the top bar is not in the frame (tiles.sh).
    media: tile('column-quality', 722, 700, [2188, 658, 984, 954]),
    ...same({ box: [2200, 670, 960, 930], fit: true }),
  },
  {
    id: 'maturity-score',
    title: 'The maturity score.',
    gloss: 'A table’s score is the lowest of six criteria, and opening it shows which one holds it back.',
    when: '2023 to 2024',
    shows:
      'A table’s score, opened to list six criteria, each with its own rating: stewardship, documentation, data modeling, data quality monitoring, operational readiness and lineage. Data quality monitoring opens to show the one check still missing for the next level.',
    media: tile('maturity-score', 618, 862, [184, 119, 467, 652]),
    wide: { box: [190, 125, 455, 640], fit: true, my: 26 },
    phone: { box: [190, 125, 455, 640], fit: true },
  },
  {
    id: 'trust-flags',
    title: 'Trust flags.',
    gloss: 'A flag warns about a table, marks it as no longer maintained, or endorses it.',
    when: '2021 to 2022',
    shows:
      'Search results with flags after the tables’ names. Pointing at an orange warning flag opens two comments, each with who wrote it and when. A red flag says the table is no longer maintained and names the table to use instead.',
    media: tile('trust-flags', 966, 844, [274, 144, 832, 728]),
    ...same({ box: [280, 150, 820, 722], fit: true }),
  },
  {
    id: 'check-access',
    title: 'Check access where you found it.',
    gloss: 'A request starts on the table’s page. With no sensitive columns it is approved automatically.',
    when: '2023, then a designer on my team',
    shows:
      'A drawer for requesting access to a table. It shows the roles the person already has, a reason is typed and the request is submitted. The table has no sensitive columns, so the request is approved automatically and access is granted.',
    media: tile('check-access', 1266, 554, [556, 79, 1044, 457]),
    wide: { box: [562, 85, 1038, 445], fit: true, my: 30 },
    phone: { box: [562, 85, 1038, 445], k: 1.6, ax: 'l', ay: 'c' },
  },
  {
    id: 'sensitive-data',
    title: 'Sensitive data waits for a person.',
    gloss: 'A request for restricted tax data or sensitive columns goes to the data’s steward, the person responsible for it.',
    shows:
      'A request for a table with sensitive data. The drawer shows the person’s roles, a reason is entered and the request is submitted. It is sent to the data steward for approval.',
    media: tile('sensitive-data', 1224, 916, [556, 84, 740, 553]),
    wide: { box: [562, 90, 1038, 560], k: 1.35, ax: 'l', ay: 't' },
    phone: { box: [562, 90, 748, 640], k: 1.16, ax: 'l', ay: 't' },
  },
  {
    id: 'onboarding',
    title: 'Onboarding data for marketing.',
    gloss: 'Data that qualifies needs no approver, and onboarding takes under 24 hours.',
    when: '2024',
    shows:
      'Onboarding a data product’s attributes for marketing. Attributes are ticked in a list that shows each one’s type and classification, and the next step fills in the configuration and offers sample data to check.',
    media: tile('onboarding', 782, 914, [834, 14, 549, 641]),
    ...same({ box: [840, 20, 760, 800], k: 1.3, ax: 'l', ay: 't' }),
  },
  {
    id: 'state-map',
    title: 'One of my state maps for onboarding.',
    gloss: 'Mapping every state and edge case showed that the fully automatic version could not work.',
    shows: '',
    media: {
      kind: 'still',
      src: `${DIR}/state-map-2024.jpg`,
      width: 3144,
      height: 858,
      crop: [0, 0, 3144, 858],
      alt: 'A state map of the onboarding request: checks on whether the data product is rated at least three stars, marked consumable and already onboarded, three entry points, and each step through to submission, with notes on edge cases such as the 24-hour review time.',
    },
    wide: { box: [0, 0, 3144, 858], fit: true, mx: 30, my: 24 },
    phone: { box: [0, 0, 3144, 858], k: 1.6, ax: 'l', ay: 'c' },
  },
  {
    id: 'fix-gaps',
    title: 'Fix the gaps, earn the star.',
    gloss: 'Under Manage, My data lists the gaps that hold each score down. You fix them in place and the table moves up a star.',
    shows:
      'My data, under Manage: data assets with their scores and the gaps that hold them down. For one asset, quality checks and then operational alerts are switched on, and its score moves from two stars to three.',
    // From the snippet's 1080 copy until snippet 18 is recorded again (tiles.sh).
    media: tile('fix-gaps', 542, 414, [324, 339, 472, 362]),
    ...same({ box: [330, 345, 600, 350], k: 1.2, ax: 'l', ay: 'c' }),
  },
  {
    id: 'claim',
    title: 'Claim what nobody owns.',
    gloss: 'A team sees the tables and schemas nobody owns and claims the ones that are theirs.',
    when: '2021 to 2022',
    shows:
      'Claim ownership, under Manage: tables and schemas with no owner. Three are ticked and claimed for a team in a dialog, and the team’s count of claimed resources goes up by three.',
    media: tile('claim', 1226, 916, [14, 134, 707, 528]),
    wide: { box: [20, 140, 880, 732], k: 1.2, ax: 'l', ay: 't' },
    phone: { box: [20, 140, 640, 732], k: 1.25, ax: 'l', ay: 't' },
  },
]

export const CATALOG_FIGURES: FigurePage = {
  page: CATALOG_QUESTIONS,
  crumb: 'Data catalog',
  lead: 'A data catalog is where people at a company look up its data.',
  notes: {
    role: 'Founding designer from 2021, principal designer in 2024, design manager from August 2024. Engineering built the catalog. From 2024 my team carried lineage and access forward.',
    challenge:
      'In 2021 the catalog searched tables by name and said nothing about whether a table was live or stale. The brief was to retire the commercial catalog that ran beside it.',
    how: 'About 20 feedback sessions in 2022, research sessions in April 2024, state and edge-case maps, and product analytics in Amplitude.',
    impact: [
      { figure: '68% to 96%', text: 'of clicks on search results were in the top five', when: 'Apr 2022 to Apr 2023' },
      { figure: 'Retired', text: 'the commercial catalog', when: 'fiscal 2023' },
      { figure: 'Under 24 hours', text: 'to onboard marketing data, from 1 to 2 weeks', when: 'Oct 2024' },
      { figure: '6,673', text: 'monthly users across 320,000 tables, shared with many teams', when: 'Mar 2026' },
    ],
  },
  figures: Object.fromEntries(FIGURES.map((f) => [f.id, f])),
  hero: { figure: 'hero', height: 460 },
  groups: [
    { question: 'find-it', rows: [{ one: 'results', height: 301 }, { pair: ['data-map', 'one-search'], wide: 1, height: 430 }] },
    { question: 'understand-it', rows: [{ one: 'lineage-graph', height: 464 }, { pair: ['lineage-table', 'column-quality'], wide: 0, height: 361 }] },
    { question: 'trust-it', rows: [{ pair: ['maturity-score', 'trust-flags'], wide: 1, height: 430 }] },
    {
      question: 'get-it',
      rows: [
        { one: 'check-access', height: 301 },
        { pair: ['sensitive-data', 'onboarding'], wide: 0, height: 430 },
        { one: 'state-map', height: 267 },
      ],
    },
    { question: 'look-after-it', rows: [{ pair: ['fix-gaps', 'claim'], wide: 1, height: 430 }] },
  ],
  reflection: {
    title: 'What did not go to plan',
    text: 'The Data Map organises data by meaning. Research by my team in 2025 found that people still think in physical objects such as tables, and searched the Data Map less. My second onboarding design removed the approver and proved infeasible after months of engineering. The one that shipped needs no approver for data that qualifies and keeps a ticket for the rest.',
  },
}
