import type { InlineLink, NextHandoff, PageFact } from './types'
import { TINTS } from '@/lib/tint'

// The data catalog case study as layout 2 (9 Dec 2026, late evening). Of two clean-type layouts drawn on the real page
// she wrote: "layout 2 but I don;t want to see awkawardly cut prototypes please". Each question opens across the page
// (its name and question, then its problem and its result), and then its pictures, each with its words under it.
//
// The words are the mockup's (private/mockups/catalog-case-study/rewrite-draft-cohesive.md): version 2's, which she
// kept, trimmed where they repeated, so that each decision says why it was made and what came of it, and each
// question's headline figure is said once, in its result. Every figure is one the earlier versions carried.
//
// Every picture is a whole part of the prototype's screen (a page, a panel, a drawer or a popover), cut where the
// screen around it is empty in every frame it plays, so no edge runs through a word, a row or a control. The views are
// made by private/catalog-case-study/views.sh; w and h are a view's crop in the snippet's units, which give its shape
// and the widest the page draws it (one pixel a unit, the prototype's own size). The clips show sample data, so no
// number seen in a clip is quoted as a fact.

export interface CaseView {
  /** Its file in the views folder, and its card in analytics (catalog-<id>). */
  id: string
  w: number
  h: number
  /** The poster alone: nothing in the view moves. */
  still?: boolean
  /** A document rather than a clip: it opens full size in a new tab. */
  image?: string
  alt: string
}

export interface CaseDecision {
  title: string
  /** When it was decided, and whose work it was when it was not mine alone. */
  when?: string
  text: string
  links?: InlineLink[]
  view: CaseView
}

/** One picture across the page with its words under it; one beside its words, for a tall view; or two side by side. */
export type CaseRow = { one: string } | { beside: string } | { pair: [string, string] }

export interface CaseQuestion {
  id: string
  name: string
  question: string
  problem: string[]
  result?: { figure: string; text: string }
  rows: CaseRow[]
}

export interface CasePage {
  slug: string
  href: string
  title: string
  description: string
  crumb: string
  lead: string
  tint: string
  views: string
  /** Three whole views played one after another in one panel. */
  hero: { stages: CaseView[]; alt: string; caption: string }
  facts: PageFact[]
  intro: { title: string; text: string }[]
  places: {
    title: string
    text: string
    image: { src: string; width: number; height: number; alt: string }
    items: { name: string; text: string }[]
  }
  questionsLabel: string
  questions: CaseQuestion[]
  decisions: Record<string, CaseDecision>
  results: { id: string; title: string; text: string; links?: InlineLink[]; head: string[]; rows: string[][] }
  reflection: { title: string; text: string }
  next: NextHandoff
}

export const CATALOG_CASE: CasePage = {
  slug: 'catalog-data-map-lineage',
  href: '/work/catalog-data-map-lineage',
  title: 'Replacing a commercial catalog with Intuit’s own, 2021 to 2026',
  description:
    'How Intuit’s data catalog answers the five questions people bring to it: where the data is, what is in it, whether to trust it, how to get it and how to look after it. I was its founding designer, from 2021.',
  crumb: 'Data catalog',
  lead: 'A data catalog is where people at a company look up its data. I was the founding designer of Intuit’s catalog, from 2021, and from August 2024 I managed the team that designs it.',
  tint: TINTS.platform2026,
  views: '/work/catalog-data-map-lineage/views',
  hero: {
    stages: [
      { id: 'hero-1', w: 1675, h: 785, alt: '' },
      { id: 'hero-2', w: 1453, h: 834, alt: '' },
      { id: 'hero-3', w: 1123, h: 878, alt: '' },
    ],
    alt: 'The catalog prototype in use, in three steps. Search results for “tax”, with a tab for each kind of data, move from data products to tables. Then the page of one data product with one of its tables open. Then a request for access to a table: a reason is typed, the request is submitted and access is granted.',
    caption: 'The catalog rebuilt as a prototype, with sample data: a search, one table’s details and a request for access.',
  },
  facts: [
    { label: 'Role', lines: [{ text: 'Founding designer', note: 'from 2021' }, { text: 'Principal designer', note: '2024' }, { text: 'Design manager', note: 'Aug 2024 to 2026' }] },
    { label: 'Scope', lines: [{ text: 'Intuit’s internal data catalog' }, { text: '320,000 tables' }, { text: '6,673 monthly users', note: 'Mar 2026' }] },
    { label: 'Research', lines: [{ text: 'About 20 feedback sessions', note: '2022' }, { text: 'State and edge-case maps' }, { text: 'Product analytics in Amplitude' }] },
    { label: 'Shipped', lines: [{ text: 'Catalog and Data Map', note: 'fiscal 2023' }, { text: 'Lineage', note: 'Dec 2023' }, { text: 'Self-service onboarding', note: 'Oct 2024' }] },
  ],
  intro: [
    {
      title: 'Who uses it',
      text: 'Analysts, data scientists and product managers come to find data and decide whether to use it. The people who own tables come to look after them.',
    },
    {
      title: 'Where it started, 2021',
      text: 'The catalog searched tables by name and said nothing about whether a table was live or stale. The brief was to retire the commercial catalog that ran beside it.',
    },
  ],
  places: {
    title: 'Four places in the top bar',
    text: 'In the catalog’s 2.0 redesign I designed the information architecture, and a designer on my team did the UX. The top bar puts everything into four places.',
    // Drawn at 160% of its box, so the box ends in the gap after Resources, before the search field begins.
    image: {
      src: '/work/catalog-data-map-lineage/top-bar.png',
      width: 2400,
      height: 147,
      alt: 'The catalog’s top bar: its logo, then Discover, Manage, Explore and Resources.',
    },
    items: [
      { name: 'Discover', text: 'Finding and understanding data.' },
      { name: 'Manage', text: 'Your own data, its ownership, and the requests you sent and received.' },
      { name: 'Explore', text: 'The tools where you work with the data.' },
      { name: 'Resources', text: 'Help, docs and walkthroughs.' },
    ],
  },
  questionsLabel: 'Five questions, in the order people ask them. The first four come from the person who needs data, the fifth from the person who owns it.',
  questions: [
    {
      id: 'find-it',
      name: 'Find it',
      question: 'Where is the data I need?',
      problem: [
        'An analyst had to ask a help channel which of two nearly identical customer tables to trust. One had not been refreshed in over a year, and the search results did not say so.',
      ],
      result: { figure: '68% → 96%', text: 'of clicks on search results were in the top five, from April 2022 to April 2023' },
      rows: [{ one: 'results' }, { one: 'data-map' }, { one: 'one-search' }],
    },
    {
      id: 'understand-it',
      name: 'Understand it',
      question: 'What is in it, and where does it come from?',
      problem: ['Late in 2023, before tax season, the organisation needed to trace where data came from and what depended on it. I had four weeks.'],
      result: { figure: '4 weeks', text: 'from the brief to lineage across about 30,000 tables and 7,000 pipelines, launched on December 6, 2023' },
      rows: [{ one: 'lineage-graph' }, { pair: ['lineage-table', 'column-quality'] }],
    },
    {
      id: 'trust-it',
      name: 'Trust it',
      question: 'Can I trust it?',
      problem: [
        'Thousands of tables had no description, and Intuit’s clean-data standard, which rates data on five levels, was coming to the catalog.',
        'AI could write the missing descriptions, but two of the first three reviewers in my 2024 study said unverified ones could not be trusted. So AI writes one only where none exists, says so, and the owner can edit it.',
      ],
      result: { figure: '1,600', text: 'data products reached the standard’s third level in fiscal 2024, a result shared with the platform organisation' },
      rows: [{ beside: 'maturity-score' }, { one: 'trust-flags' }],
    },
    {
      id: 'get-it',
      name: 'Get it',
      question: 'How do I get access to it?',
      problem: ['Access was requested by ticket, one table at a time. Data for marketing took one to two weeks to reach the store that campaigns draw on.'],
      result: { figure: 'Under 24 hours', text: 'to onboard marketing data since October 16, 2024, down from one to two weeks' },
      rows: [{ beside: 'check-access' }, { one: 'sensitive-data' }, { beside: 'onboarding' }, { one: 'state-map' }],
    },
    {
      id: 'look-after-it',
      name: 'Look after it',
      question: 'What does my data still need from me?',
      problem: ['Owners could not see where their tables fell short of the standard, and a table with no owner had nobody to fix it.'],
      rows: [{ one: 'fix-gaps' }, { one: 'claim' }],
    },
  ],
  decisions: {
    results: {
      title: 'Five lines to choose a table',
      when: '2021 to 2024',
      text: 'In my first year I gave tables their first signals, among them a description, an owner and trust flags, and in fiscal 2023 the commercial catalog was retired. Search 2.0, my 2024 redesign, put the evidence on the result itself.',
      links: [{ text: 'Search 2.0', href: '/work/search-2' }],
      view: {
        id: 'results',
        w: 1675,
        h: 493,
        alt: 'Two search results for tables. Each gives the table’s name, score, place in the data lake, description and tags, and on the right its owning team, when it was last refreshed, its columns and rows, how many queries ran against it, and how many tables sit upstream and downstream of it.',
      },
    },
    'data-map': {
      title: 'One data product, every copy under it',
      when: '2022',
      text: 'The same concept, a customer or an invoice, lived in a batch table, a real-time stream and a marketing copy with nothing connecting them. I designed the Data Map: one data product for each concept, with an owner and every copy under it. No catalog we evaluated organised data by meaning, and it took about 20 feedback sessions to land.',
      view: {
        id: 'data-map',
        w: 1453,
        h: 834,
        alt: 'The page of one data product, Customer Account. On the left, its copies grouped by where they live: the data lake, a marketing copy, CDC and Kafka topics. On the right, one table’s overview: its steward’s description, a summary written by AI, notes from the people who use it, and its columns.',
      },
    },
    'one-search': {
      title: 'One search, every kind of data',
      when: '2024',
      text: 'Data products, tables, real-time attributes and event streams come back from one search, each on its own tab. The Data Map is one tab among them.',
      view: {
        id: 'one-search',
        w: 1675,
        h: 562,
        alt: 'Search results with a tab for each kind of data: Data Map, Tables, CDC Attributes and Kafka Topics. The Data Map tab lists data products and the Tables tab lists tables, each tab with its own filters.',
      },
    },
    'lineage-graph': {
      title: 'Lineage as a graph',
      when: '2023',
      text: 'I designed lineage as a graph: what feeds a table on one side, what depends on it on the other. A warning about broken data upstream also shows on search results and table headers. By July 2024, 450 to 500 people a month used it.',
      view: {
        id: 'lineage-graph',
        w: 1330,
        h: 698,
        alt: 'A lineage graph: the table in the middle, the tables that feed it on the left and what depends on it on the right. The upstream side is collapsed and opened again, and a table’s menu offers its own lineage and a downstream impact report.',
      },
    },
    'lineage-table': {
      title: 'Lineage as a table',
      when: '2024, a designer on my team',
      text: 'In 2024 I handed lineage to a designer on my team. After six user visits and a one-week sprint of seven concepts, they added a table view: every table along the way, with its health, last run and owner. An incident investigation that took about four hours came down to minutes.',
      view: {
        id: 'lineage-table',
        w: 800,
        h: 294,
        alt: 'Upstream lineage as a table: each table that feeds this one, with its depth, tier, quality, health, last run and owner. Two of them are unhealthy. The first row is collapsed and opened again.',
      },
    },
    'column-quality': {
      title: 'Quality on every column',
      text: 'Each column has a thin bar for how much of it is filled in. Pointing at it gives the counts of values and blanks.',
      view: {
        id: 'column-quality',
        w: 427,
        h: 291,
        still: true,
        alt: 'The card that opens from a column’s quality bar: its count of values and of blanks, its lowest and highest value, its standard deviation and when it was last checked.',
      },
    },
    'maturity-score': {
      title: 'The maturity score',
      when: '2023 to 2024',
      text: 'I designed the scorecard that put the standard on every table. A table’s score is the lowest of six criteria, and opening it shows which one holds it back.',
      view: {
        id: 'maturity-score',
        w: 443,
        h: 627,
        alt: 'A table’s maturity score, opened: managed, level 3 of 5. Six criteria each have their own rating, and the score is the lowest of them. Data quality monitoring coverage is opened and shows the one check still missing for four stars.',
      },
    },
    'trust-flags': {
      title: 'Trust flags',
      when: '2021 to 2022',
      text: 'Trust flags were among the signals I added in my first year. A flag after a table’s name warns about it, marks it as no longer maintained, or endorses it.',
      view: {
        id: 'trust-flags',
        w: 1340,
        h: 690,
        alt: 'Search results for three tables. Pointing at the warning flag on one opens two comments, each with who wrote it and when. The same table is also flagged as deprecated.',
      },
    },
    'check-access': {
      title: 'Check access where you found it',
      when: 'Dec 2024 to Sep 2025, a designer on my team',
      text: 'In my April 2024 research sessions, one analyst said each new table still took two or three days to get into. A designer on my team then shipped six launches, among them one tracker for every request and rules that let an owner approve automatically. The design is the designer’s work, and I supported it as the team’s manager.',
      view: {
        id: 'check-access',
        w: 1123,
        h: 878,
        alt: 'The drawer for requesting access to a table. The role, project and kind of access are filled in, a reason is typed and the request is submitted. The table has no sensitive columns, so the request is approved automatically and access is granted.',
      },
    },
    'sensitive-data': {
      title: 'Sensitive data waits for a person',
      text: 'A request for restricted tax data or sensitive columns goes to the data’s steward, the person responsible for it. Stewards answer from Manage, which I designed for looking after data. My team launched access to restricted tax data in May 2025.',
      view: {
        id: 'sensitive-data',
        w: 1659,
        h: 443,
        alt: 'Received Requests, under Manage: the requests waiting for the data’s steward, each with the table, the requester, the access asked for, the project and its status. Then the same list after the steward approves one.',
      },
    },
    onboarding: {
      title: 'Onboarding data for marketing',
      when: '2024',
      text: 'In fiscal 2023 the wait to get data into the marketing store delayed campaigns by 7 days on average. My first design kept a manual approval. The second removed the approver and proved infeasible after months of engineering. The third shipped: data that qualifies needs no approver, and a ticket keeps the owner involved for the rest.',
      view: {
        id: 'onboarding',
        w: 837,
        h: 912,
        alt: 'The drawer for onboarding data to the marketing store. A data source is chosen and its attributes are ticked; one highly sensitive attribute cannot be. The next step offers to generate samples to check before the data reaches production.',
      },
    },
    'state-map': {
      title: 'One of my state maps for onboarding',
      text: 'Mapping every state and edge case showed that the fully automatic version could not work.',
      view: {
        id: 'state-map',
        w: 3144,
        h: 858,
        image: '/work/catalog-data-map-lineage/state-map-2024.jpg',
        alt: 'A state map of the onboarding request: checks on whether the data product is rated at least three stars, marked consumable and already onboarded, three entry points, and each step through to submission, with notes on edge cases such as the 24-hour review time.',
      },
    },
    'fix-gaps': {
      title: 'Fix the gaps, earn the star',
      text: 'Under Manage, My data lists what you own and the gaps that hold each score down. You fix them in place and the table moves up a star. In the product the score updates overnight.',
      view: {
        id: 'fix-gaps',
        w: 1650,
        h: 859,
        alt: 'My data, under Manage: four data assets with their scores, and the gaps that hold each one down highlighted. On one asset quality checks are switched on in a dialog, its last gap is fixed and its score moves up to three stars.',
      },
    },
    claim: {
      title: 'Claim what nobody owns',
      when: '2021 to 2022',
      text: 'Under Manage, a team sees the tables and schemas nobody owns and claims the ones that are theirs.',
      view: {
        id: 'claim',
        w: 1655,
        h: 849,
        alt: 'Claim ownership, under Manage: the team’s count of claimed resources, and a list of tables and schemas with no owner. Three are ticked and claimed for the team in a dialog.',
      },
    },
  },
  results: {
    id: 'what-changed',
    title: 'What changed',
    text: 'By March 2026 the catalog had 6,673 monthly users across 320,000 tables, a figure many teams share. Intuit showed it on stage at AWS re:Invent 2025, Amazon’s cloud conference.',
    head: ['When', 'What was measured', 'Change', 'Whose result'],
    rows: [
      ['Apr 2022 to Apr 2023', 'Of searches where someone clicked a result, the share that clicked one of the first five', '68% → 96%', 'My design; engineering built the catalog'],
      ['Fiscal 2023', 'The commercial catalog', 'Retired', 'My design; shared with the catalog team'],
      ['Dec 6, 2023', 'Lineage, 4 weeks from the brief', 'About 30,000 tables and 7,000 pipelines', 'My design'],
      ['Jul 2024', 'Monthly users of lineage', '450 to 500', 'My design'],
      ['Fiscal 2024', 'Data products newly certified and discoverable', '1,600', 'Shared with the platform organisation'],
      ['Fiscal 2024', 'Monthly users of the catalog', '1,886 → 2,664', 'Shared'],
      ['Oct 16, 2024', 'Time to onboard marketing data', '1 to 2 weeks → under 24 hours', 'My design; engineering built it'],
    ],
  },
  reflection: {
    title: 'What did not go to plan',
    text: 'The Data Map organises data by meaning. Research by my team in 2025 found that people still think in physical objects such as tables, and searched the Data Map less.',
  },
  next: {
    text: 'Before Intuit I designed three TV advertising analytics products at 605, from first concept to launch.',
    label: 'Designing three TV analytics products at 605',
    href: '/work/605-tv-analytics',
  },
}
