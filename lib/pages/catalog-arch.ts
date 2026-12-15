import type { QuestionPage } from './question-page'
import type { Whose } from './cs-types'
import { CATALOG_QUESTIONS } from './catalog-questions'

// The data catalog case study as its own, larger case (14 Dec 2026, a version on localhost only). Her words: "I think
// we need to treat the catalog as a different case study since there is a ton of work that has gone into it, I need
// you to show the architecture of the tool and how it evolved as i design it while keeping the format of
// [the five questions version], I also need you to look at this overall impact of the work that data platform has
// delivered over the years to answer the overarching question of so what?"
//
// So it keeps the five questions of 9 Dec (catalog-questions.ts, her "Yes, keep it"), with two sections added: the
// catalog's layers by fiscal year (ARCHITECTURE, drawn by components/catalog-architecture.tsx after the opening) and
// what the platform delivered over those years (IMPACT, in place of the results table).
//
// Every line was checked against private/shipped.md, which says what shipped, when and whose it was. Changes from the
// five questions version, for that reason:
//   - Where it started no longer says the catalog hid whether a table was refreshed (no source says so).
//   - Find it opens on the Data Map's problem; the two lookalike tables belong to the Search 2.0 case study.
//   - The results decision is gone (Search 2.0's), and so is quality on every column (column health is not settled).
//   - Lineage as a table is the summary view of August 2024; the four hours to minutes came later, from attribute-level
//     lineage, so it is told as that.
//   - The maturity score no longer says it is the lowest of its criteria (the prototype draws it so; no source does).
//   - Sensitive data waits for a person is gone: the steward's review in its clip is the prototype's, built from a
//     2025 talk, not the shipped design (private/shipped.md, section 2).
//   - My data, under Manage, is credited to a designer on her team.
//   - Every picture is the whole screen of the rebuilt catalog, recorded clean (full/ and the Search 2.0 tabs).
//   - Trust it no longer tells the choice about descriptions written by AI: it came from the reviewers of her Search 2.0
//     specification (private/source-kit.md), and on 11 Dec it was left to that case study.

const FULL = '/work/catalog-data-map-lineage/full'
const ART = '/work/catalog-data-map-lineage/artifacts'

/** A part of the catalog in the architecture: in which fiscal year (`col`, 0 is fiscal 2022) and whose. */
export type ArchOwner = 'mine' | 'team' | 'before' | 'proposed'
export interface ArchItem {
  col: number
  title: string
  detail?: string
  owner: ArchOwner
}
export interface ArchLayer {
  id: string
  name: string
  note: string
  items: ArchItem[]
}
export interface Architecture {
  id: string
  label: string
  title: string
  text: string
  columns: { title: string; sub: string; proposed?: boolean }[]
  /** Her role over the columns, `from` and `to` inclusive. */
  roles: { text: string; from: number; to: number }[]
  /** Drawn top to bottom: the ways in on top, what the catalog holds at the foot. */
  layers: ArchLayer[]
  legend: Record<ArchOwner, string>
  notes: string[]
}

/** Each layer's line colour on the map of the evening of 14 Dec 2026 (`components/catalog-arch-map.tsx`): the site's
 *  blue, the prototypes' teal, purple and blue, ink and graphite, one a line. In this order, top to bottom, neighbouring
 *  lines stay apart in normal and colour-blind vision (the dataviz validator: worst neighbours 13.9 in deuteranopia,
 *  16.3 in normal vision), and each line carries its name as well. */
export const LAYER_COLOR: Record<string, string> = {
  'ways-in': '#1f4a8a',
  workflows: '#008481',
  trust: '#8745c6',
  organisation: '#1e2738',
  evidence: '#006bbe',
  data: '#5f5f5b',
}

/** A time, in minutes, for the chart's scale. */
interface Point {
  min: number
  label: string
  when: string
}
export interface Impact {
  id: string
  label: string
  title: string
  text: string
  chart: { title: string; sub: string; rows: { name: string; what: string; from: Point; to: Point }[]; ticks: { min: number; label: string }[] }
  /** `tag`, where given, is drawn in place of `whose`: one of the three fixed owners. */
  figures: { fig: string; text: string; whose: string; tag?: Whose }[]
  agent: { title: string; text: string }
  table: { title: string; head: string[]; rows: string[][] }
}

const DAY = 60 * 24

export const ARCHITECTURE: Architecture = {
  id: 'architecture',
  label: 'Architecture',
  title: 'How the catalog grew, 2021 to 2026',
  text: 'I designed the catalog in layers, each resting on the ones below. It had to hold every kind of data before it could tell you anything about a table, and it needed that evidence before it could group tables into data products, rate them, or let you act on them.',
  columns: [
    { title: 'Fiscal 2022', sub: 'Aug 2021 to Jul 2022' },
    { title: 'Fiscal 2023', sub: 'Aug 2022 to Jul 2023' },
    { title: 'Fiscal 2024', sub: 'Aug 2023 to Jul 2024' },
    { title: 'Fiscal 2025', sub: 'Aug 2024 to Jul 2025' },
    { title: 'Fiscal 2026', sub: 'Aug 2025 to Jul 2026' },
    { title: 'Data 3.0', sub: 'proposed, not shipped', proposed: true },
  ],
  roles: [
    { text: 'Founding designer, then Principal', from: 0, to: 2 },
    { text: 'Design manager', from: 3, to: 4 },
  ],
  // One part per idea per year (14 Dec 2026): the access designer's six launches are one part, and so are a table's
  // first signals. Every part is in private/shipped.md; where the source kit and the Career Record give different
  // months, the source kit's is used, as that file says.
  layers: [
    {
      id: 'ways-in',
      name: 'Ways in',
      note: 'how people reach all of it',
      items: [
        { col: 0, title: 'Home, search and filters', detail: 'and a way to open a table in a notebook', owner: 'mine' },
        { col: 2, title: 'Data Copilot', detail: 'Intuit’s first AI data agent, 2023', owner: 'mine' },
        { col: 3, title: 'Search 2.0', detail: 'a tab for each kind of data, from Nov 2024', owner: 'mine' },
        { col: 4, title: 'The data agent', detail: 'in Cursor and Claude, Mar 2026; my interaction model', owner: 'mine' },
        { col: 5, title: 'The agent in Cursor, the command line, the catalog and Slack', owner: 'proposed' },
      ],
    },
    {
      id: 'workflows',
      name: 'Workflows',
      note: 'what people do from a table',
      items: [
        { col: 0, title: 'Claiming ownership', owner: 'mine' },
        { col: 1, title: 'A reusable workflow for moving data', detail: 'later reused for access requests and certification', owner: 'mine' },
        { col: 3, title: 'Self-service onboarding', detail: 'Oct 2024', owner: 'mine' },
        { col: 3, title: 'Access, redesigned end to end', detail: 'six launches, Dec 2024 to Sep 2025', owner: 'team' },
        { col: 4, title: 'Fine-grained access control, its foundation', detail: 'Mar 2026', owner: 'team' },
        { col: 5, title: 'Workflows an agent can run', owner: 'proposed' },
      ],
    },
    {
      id: 'trust',
      name: 'Trust',
      note: 'how far to rely on a table',
      items: [
        { col: 0, title: 'Trust flags', owner: 'mine' },
        { col: 2, title: 'The maturity scorecard', owner: 'mine' },
        { col: 2, title: 'Descriptions and tags written by AI', owner: 'mine' },
        { col: 4, title: 'Paths to promote data up to four stars', detail: 'Nov 2025, with partner designers', owner: 'team' },
      ],
    },
    {
      id: 'organisation',
      name: 'Organisation',
      note: 'how tables are grouped',
      items: [
        { col: 0, title: 'The Data Map', detail: 'data by business domain and data product', owner: 'mine' },
        { col: 1, title: 'Every copy of the same data in one view', owner: 'mine' },
        { col: 2, title: 'Data marts', detail: 'about 2,000 clean tables', owner: 'mine' },
        { col: 3, title: 'Business-unit tags', detail: 'Aug 2024, 295,000 unusable tables hidden', owner: 'mine' },
        { col: 4, title: 'Favorites and Collections', detail: 'Aug 2025, I architected Collections', owner: 'team' },
        { col: 5, title: 'A semantic layer the agent reads', owner: 'proposed' },
      ],
    },
    {
      id: 'evidence',
      name: 'Evidence',
      note: 'what a table’s page tells you',
      items: [
        { col: 0, title: 'Descriptions and SQL definitions', detail: 'with column popularity and nested columns', owner: 'mine' },
        { col: 1, title: 'Downstream lineage on the overview', owner: 'mine' },
        { col: 2, title: 'Lineage as a graph', detail: 'Dec 2023, in four weeks', owner: 'mine' },
        { col: 3, title: 'Lineage summary', detail: 'Aug 2024', owner: 'team' },
        { col: 3, title: 'Query Insights', detail: 'who uses a table, and how; May 2025', owner: 'team' },
        { col: 4, title: 'Lineage down to each attribute', owner: 'team' },
      ],
    },
    {
      id: 'data',
      name: 'Data',
      note: 'what the catalog holds',
      items: [
        { col: 0, title: 'Tables, listed by name', detail: 'there when I joined', owner: 'before' },
        { col: 0, title: 'Feature sets', owner: 'mine' },
        { col: 1, title: 'Real-time streams', detail: 'Kafka topics, a page each, Jul 2023', owner: 'mine' },
        { col: 3, title: 'A data dictionary for real-time streams', detail: 'Jun 2025', owner: 'team' },
        { col: 4, title: 'Marketing’s real-time attributes', detail: 'searchable, Aug 2025', owner: 'team' },
      ],
    },
  ],
  legend: {
    mine: 'My design',
    team: 'My team’s design',
    before: 'There before me',
    proposed: 'Proposed, not shipped',
  },
  notes: [
    'The Data Map, the clean-data standard and access control ended up as parts of one system: the standard set how a data product is made, the Data Map organised the products, and access control governed who could use them.',
    'Data 3.0, a multi-year vision for a semantic layer across the data platform, was a product and engineering initiative I was invited to shape from the start. I began its design vision and presented it to Intuit’s COO, and it did not ship while I was there.',
  ],
}

// The time to data, as the site states it elsewhere (docs/FINDING-DATA-NARRATIVE.md, "each number labelled with the
// stage it measures"): 45 days for the whole path in 2021 (her Career Record) and 20 in 2023 (Intuit's public figure at
// AWS re:Invent 2025); 14.2 to 9.4 hours, the average time one person took to find the right data for a task (her
// answer of 15 Dec 2026), August 2024 to July 2025, as on the Search 2.0 pages; and 45 minutes to 4 from a question to a verified answer with the data agent, as on its case study. The Career
// Record reads the days and hours as one chain; the site keeps them apart, so the chart draws three rows.
export const IMPACT: Impact = {
  id: 'what-it-delivered',
  label: 'So what',
  title: 'What the platform delivered, 2021 to 2026',
  text: 'In 2021, finding a table, getting access to it and exploring it took 45 days, and by 2023 it took 20. Finding the right data for a task took one person 14.2 hours on average in August 2024 and 9.4 by July 2025, and from March 2026 the data agent turned a question into a verified answer in four minutes, where it had taken 45. Over the same years Intuit retired the commercial catalog it paid for, and the share of its data certified as clean, at three or more of five stars, grew from under 1% to 80%.',
  chart: {
    title: 'How long it took to get to data',
    sub: 'Three measures, each of a different step, from its own source.',
    rows: [
      {
        name: 'Finding, getting and exploring a table',
        what: 'the whole path',
        from: { min: 45 * DAY, label: '45 days', when: 'Jun 2021' },
        to: { min: 20 * DAY, label: '20 days', when: '2023' },
      },
      {
        name: 'Finding the right data for a task',
        what: 'one person, on average',
        from: { min: 14.2 * 60, label: '14.2 hours', when: 'Aug 2024' },
        to: { min: 9.4 * 60, label: '9.4 hours', when: 'Jul 2025' },
      },
      {
        name: 'From a question to a verified answer',
        what: 'without the data agent, then with it',
        from: { min: 45, label: '45 minutes', when: 'without' },
        to: { min: 4, label: '4 minutes', when: 'Mar 2026' },
      },
    ],
    ticks: [
      { min: 1, label: '1 minute' },
      { min: 60, label: '1 hour' },
      { min: DAY, label: '1 day' },
      { min: 7 * DAY, label: '1 week' },
      { min: 30 * DAY, label: '1 month' },
    ],
  },
  figures: [
    { fig: 'Under 1% → 80%', text: 'of Intuit’s data certified as clean, at three or more of five stars, by November 2025', whose: 'Shared with many teams' },
    { fig: '17 → 0', text: 'most severe data incidents in tax season, tax year 2025', whose: 'Shared with many teams' },
    { fig: '1,886 → 6,673', text: 'monthly users of the catalog, July 2023 to March 2026', whose: 'A figure many teams share' },
    { fig: '$4.5 million', text: 'in direct productivity savings in 2025, with 22,000 developer hours saved', whose: 'The platform’s 2025 year-end review' },
  ],
  agent: {
    title: 'What the data agent reads',
    text: 'Ask the data agent about a table and it answers from what the catalog knows: its data product and maturity level, when it was last refreshed, who owns it and who uses it most, what depends on it, and whether you have access. Each of those comes from a layer of the catalog. Collections, the sets of tables people save, gave it trusted context, and its answers passed 99% accuracy.',
  },
  table: {
    title: 'Every result, and whose it was',
    head: ['When', 'What was measured', 'Change', 'Whose result'],
    rows: [
      ['Jun 2021 to 2023', 'Time to find a table, get access to it and explore it, the whole path', '45 days → 20 days', 'Shared; 45 days was measured in 2021, and 20 days is Intuit’s public figure'],
      ['Apr 2022 to Apr 2023', 'Of searches where someone clicked a result, the share that clicked one of the first five', '68% → 96%', 'My design; engineering built the catalog'],
      ['Fiscal 2023', 'The commercial catalog Intuit paid for', 'Retired', 'My design, with the catalog team'],
      ['Dec 2023', 'Lineage, four weeks after the brief', 'About 30,000 tables and 7,000 pipelines', 'My design'],
      ['Fiscal 2024', 'Data products newly at the standard’s third level, and discoverable', '1,600', 'Shared with the platform organisation'],
      ['Jul 2023 to Mar 2026', 'Monthly users of the catalog', '1,886 → 6,673', 'A figure many teams share'],
      ['Jan 2024 to Jan 2026', 'Of all search sessions, the share that ended in a click', '32% → 63%', 'Across the platform, measured in Amplitude, a product analytics tool'],
      ['Aug 2024 to Jul 2025', 'Average time one person took to find the right data for a task', '14.2 hours → 9.4 hours', 'Across the platform; Intuit’s public figure'],
      ['Oct 2024', 'Time to onboard data for marketing', '1 to 2 weeks → under 24 hours', 'My design; engineering built it'],
      ['Mar 2025', 'Data Map searches with the right first result', '81.31% → 89.24%', 'My design, taken to launch by a designer on my team'],
      ['Mar 2025', 'Time to get access to a real-time stream', '2 to 3 weeks → 3 days', 'A designer on my team'],
      ['Aug 2025', 'Time to get access to encrypted columns', '9 days → 3 days', 'A designer on my team'],
      ['Nov 2025', 'Share of Intuit’s data certified as clean, at three or more of the standard’s five stars', 'Under 1% → 80%', 'Shared with many teams'],
      ['Tax year 2025', 'Most severe data incidents in tax season', '17 → 0', 'Shared with many teams'],
      ['2025', 'Direct productivity savings, and developer hours saved', '$4.5 million; 22,000 hours', 'The platform’s 2025 year-end review'],
      ['Mar 2026', 'Time from a question to a verified answer, with the data agent', '45 minutes → 4 minutes', 'My interaction model; a designer on my team and engineering built the agent'],
    ],
  },
}

/** The words of the two added sections, for the page's read time. */
export const ARCH_WORDS = [
  ARCHITECTURE.text,
  ...ARCHITECTURE.notes,
  IMPACT.text,
  ...IMPACT.figures.map((f) => `${f.fig} ${f.text}`),
  IMPACT.agent.text,
]

export const CATALOG_ARCH: QuestionPage = {
  ...CATALOG_QUESTIONS,
  title: 'Designing Intuit’s data catalog, layer by layer, 2021 to 2026',
  description:
    'How Intuit’s data catalog grew, layer by layer, from a list of table names in 2021 to what the company’s data agent reads in 2026, and what the data platform delivered over those years. I was its founding designer, from 2021.',
  lead: 'A data catalog is where people at a company look up its data. I was the founding designer of Intuit’s catalog, from 2021, and from August 2024 I managed the team that designs it. In five years it grew from a list of table names into what Intuit’s data agent reads to answer a question about data.',
  clips: FULL,
  hero: {
    name: 'hero',
    sized: true,
    width: 3200,
    height: 1744,
    label: 'a search, a table’s page and a request for access',
    alt: 'The catalog prototype in use, on its whole screen: its front page, then a search for “tax” whose results arrive in stages, then the page of one table, where access is checked and, after a request, granted.',
    caption: 'The pictures show the catalog rebuilt as a prototype, with sample data. This one goes from the front page to a search, opens one table’s page and requests access.',
  },
  facts: [
    { label: 'Role', lines: [{ text: 'Founding designer', note: 'from 2021' }, { text: 'Principal designer', note: '2024' }, { text: 'Design manager', note: 'Aug 2024 to 2026' }] },
    { label: 'Scope', lines: [{ text: 'Intuit’s internal data catalog' }, { text: '320,000 tables' }, { text: '6,673 monthly users', note: 'Mar 2026' }] },
    { label: 'Research', lines: [{ text: 'About 20 feedback sessions', note: 'fiscal 2022' }, { text: 'State and edge-case maps' }, { text: 'Amplitude' }] },
    { label: 'Shipped', lines: [{ text: 'The Data Map', note: 'fiscal 2022' }, { text: 'Lineage', note: 'Dec 2023' }, { text: 'Self-service onboarding', note: 'Oct 2024' }] },
  ],
  start: [
    {
      title: 'Who uses it',
      text: 'Analysts, data scientists and product managers come to find data and decide whether to use it. The people who own tables come to look after them.',
    },
    {
      title: 'Where it started, 2021',
      text: 'When I joined in June 2021, the catalog listed bare table and column names, beside a commercial catalog the company paid for. Finding a table, getting access to it and exploring it took 45 days. My brief was to replace the commercial catalog.',
    },
  ],
  questions: [
    {
      id: 'find-it',
      name: 'Find it',
      question: 'Where is the data I need?',
      problem: [
        'The same thing, a customer or an invoice, lived in a batch table, a real-time stream and a marketing copy, with nothing connecting them.',
      ],
      decisions: [
        {
          id: 'data-map',
          when: 'Fiscal 2022',
          title: 'One data product, every copy under it',
          text: [
            'I designed the Data Map: one entry for each data product, such as Customer Account, with every copy of its data under it and one view of where each copy lives. No catalog we evaluated organised data by meaning, and it took about 20 feedback sessions to get right. Moving fast to retire the commercial catalog left some inconsistent layouts to tidy up later.',
          ],
          clip: {
            name: 'data-map',
            sized: true,
            width: 3200,
            height: 1744,
            alt: 'The page of one data product, Customer Account, with its copies listed on the left by where they live and its tables in the middle. Then one of those copies, a Kafka topic, open under the same product.',
          },
        },
        {
          id: 'one-search',
          when: 'Nov 2024 and Mar 2025',
          title: 'One search, every kind of data',
          text: [
            'Search 2.0, my redesign of 2024, brings data products, tables, real-time attributes and event streams back from one search, each on its own tab, so the Data Map became one tab among them. Research by my team in 2025 found that people still think in the table they will query, and searched the Data Map less.',
          ],
          links: [{ text: 'Search 2.0', href: '/work/search-2' }],
          clip: {
            name: 'tabs',
            base: '/work/search-2/cs',
            sized: true,
            width: 3200,
            height: 1744,
            alt: 'One search for “tax”, tab by tab: Data Map, Tables, CDC Attributes and Kafka Topics, each with its own count, its own filters and its own kind of result.',
          },
        },
      ],
    },
    {
      id: 'understand-it',
      name: 'Understand it',
      question: 'What is in it, and where does it come from?',
      lines: ['What is in it, and', 'where does it come from?'],
      problem: ['Late in 2023, before tax season, the organisation needed to trace where data came from and what depended on it. I had four weeks.'],
      decisions: [
        {
          id: 'lineage-graph',
          when: 'Dec 2023',
          title: 'Lineage as a graph',
          text: [
            'I designed lineage as a graph: what feeds a table on one side, what depends on it on the other, and an impact report you can download. A warning about broken data upstream also shows on search results and table headers. It launched on December 6, 2023 across about 30,000 tables and 7,000 pipelines, and by July 2024, 450 to 500 people a month used it.',
          ],
          clip: {
            name: 'lineage-graph',
            sized: true,
            width: 3200,
            height: 1744,
            alt: 'A table’s page. Its Lineage tab opens and a graph draws: the table in the middle, the tables that feed it on the left and what depends on it on the right.',
          },
          figure: {
            id: 'lineage-2023',
            src: `${ART}/lineage-launch-2023.jpg`,
            width: 1440,
            height: 1024,
            alt: 'The lineage tab in the 2023 design: one table in the middle, the tables that feed it on the left, the tables that depend on it on the right, and a button to download an impact report.',
            caption: 'My design for lineage, launched in December 2023.',
          },
        },
        {
          id: 'lineage-table',
          when: 'Aug 2024, a designer on my team',
          title: 'Lineage as a summary',
          text: [
            'In 2024 I handed lineage to a designer on my team. After six user visits and a one-week sprint of seven concepts, they added a summary that lists the tables upstream and downstream, built on my graph. It reached 400 to 600 monthly users, and people used it to find the cause of 19 marketing data incidents in one tax season. Their later lineage down to each attribute cut an investigation from about four hours to minutes.',
          ],
          clip: {
            name: 'lineage-table',
            sized: true,
            width: 3200,
            height: 1744,
            alt: 'On the Lineage tab a switch changes the graph to a summary: counts of the tables directly upstream, directly downstream and needing attention, then the tables listed with their depth, tier, quality, health, last run and owner.',
          },
        },
      ],
    },
    {
      id: 'trust-it',
      name: 'Trust it',
      question: 'Can I trust it?',
      problem: [
        'Intuit’s clean-data standard rates data on five levels, and people needed to see a table’s level where they choose data.',
      ],
      decisions: [
        {
          id: 'maturity-score',
          when: 'Fiscal 2024',
          title: 'The maturity score',
          text: [
            'In fiscal 2024 I designed the maturity scorecard, which shows each table’s level on the standard where you look at the table. That year 1,600 more data products reached the third level and could be found in the catalog, a result shared with the platform organisation.',
          ],
          clip: {
            name: 'maturity-score',
            play: 'still',
            width: 3200,
            height: 1744,
            alt: 'A table’s page in the catalog prototype, with its maturity score, three stars, beside the table’s name.',
          },
        },
        {
          id: 'trust-flags',
          when: 'Fiscal 2022',
          title: 'Trust flags',
          text: [
            'Trust flags were among the signals I added in my first year: a mark after a table’s name that tells you whether to rely on it.',
          ],
          clip: {
            name: 'trust-flags',
            play: 'still',
            width: 3200,
            height: 1744,
            alt: 'Search results for “nebula” in the catalog prototype. One table has an orange warning flag and a red flag that marks it as no longer maintained, after its name; another has a green flag.',
          },
        },
      ],
    },
    {
      id: 'get-it',
      name: 'Get it',
      question: 'How do I get access to it?',
      problem: [
        'In my April 2024 research sessions, one analyst said each new table still took two or three days to get into. Data for marketing took one to two weeks to reach the store that campaigns draw on.',
      ],
      decisions: [
        {
          id: 'check-access',
          when: 'Dec 2024 to Sep 2025, a designer on my team',
          title: 'Check access where you found it',
          text: [
            'From December 2024 to September 2025 the access designer on my team redesigned access end to end, in six launches. Access to an event stream went from two to three weeks to three days, and access to encrypted columns from nine days to three. The design is the designer’s work, and I supported it as the team’s manager. Access requests reused a workflow I had designed in fiscal 2023 for moving data, and certification later reused it too.',
          ],
          clip: {
            name: 'check-access',
            sized: true,
            width: 3200,
            height: 1744,
            alt: 'On a table’s page, Check Access opens a drawer. It checks what the person can already reach, takes a typed reason and submits the request. Because the table has no sensitive columns the request is approved automatically, and it is then listed under Sent Requests.',
          },
        },
        {
          id: 'onboarding',
          when: 'Oct 2024',
          title: 'Onboarding data for marketing',
          text: [
            'In fiscal 2023 the wait to get data into the marketing store delayed campaigns by 7 days on average. My first design kept a manual approval. The second removed the approver and proved infeasible after months of engineering. The third shipped on October 16, 2024: data that qualifies needs no approver, a ticket keeps the owner involved for the rest, and onboarding takes under 24 hours. Its request and tracker became the pattern for access requests and certification.',
          ],
          clip: {
            name: 'onboarding',
            sized: true,
            width: 3200,
            height: 1744,
            alt: 'From a data product’s page, a drawer for onboarding its attributes. Attributes are ticked, the request is reviewed and submitted, and a message says the data will be onboarded within 24 hours.',
          },
          figure: {
            id: 'state-map',
            src: '/work/catalog-data-map-lineage/state-map-2024.jpg',
            width: 3144,
            height: 858,
            alt: 'A state map of the onboarding request: checks on whether the data product is rated at least three stars, marked consumable and already onboarded, three entry points, and each step through to submission, with notes on edge cases such as the 24-hour review time.',
            caption: 'One of my state maps for onboarding. Mapping every state and edge case showed that the fully automatic version could not work.',
          },
        },
      ],
    },
    {
      id: 'look-after-it',
      name: 'Look after it',
      question: 'What does my data still need from me?',
      lines: ['What does my data', 'still need from me?'],
      problem: ['A table with no owner had nobody to fix it, and owners could not see where their tables fell short of the standard.'],
      decisions: [
        {
          id: 'claim',
          when: 'Fiscal 2022',
          title: 'Claim what nobody owns',
          text: ['Claiming ownership dates from my first year. A team sees the tables and schemas nobody owns and claims the ones that are theirs.'],
          clip: {
            name: 'claim',
            sized: true,
            width: 3200,
            height: 1744,
            alt: 'Claim ownership, under Manage: a list of tables and schemas with no owner. Three are ticked and claimed for a team in a dialog, and the list shortens.',
          },
        },
        {
          id: 'fix-gaps',
          when: 'A designer on my team',
          title: 'Fix the gaps, earn the star',
          text: [
            'My data, under Manage, was a designer on my team’s area. It lists what you own and the gaps that hold each score down, and you fix them in place to move a table up a star; in the product the score updates overnight. With partner designers my team also designed the paths that promote data up to four stars, open to every team from November 2025.',
          ],
          clip: {
            name: 'fix-gaps',
            sized: true,
            width: 3200,
            height: 1744,
            alt: 'My data, under Manage: four data assets, each with a score and its gaps highlighted. For one, quality checks and alerts are switched on, and its score moves from two stars to three.',
          },
        },
      ],
    },
  ],
}
