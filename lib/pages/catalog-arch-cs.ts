/**
 * The data catalog as its own, larger case study, in the layout of the 13 Dec page (14 Dec 2026, a version on the dev
 * server only). Her words: "I think we need to treat the catalog as a different case study since there is a ton of
 * work that has gone into it, I need you to show the architecture of the tool and how it evolved as i design it while
 * keeping the format of [?v=questions], I also need you to look at this overall impact of the work that data platform
 * has delivered over the years to answer the overarching question of so what?"
 *
 * It was first built in the five questions layout of 9 Dec (CATALOG_ARCH in catalog-arch.ts, still a version in the
 * dropdown). Over a screenshot of the 13 Dec page she then wrote "yeah I said this ui layout is better?", so this is
 * the same case in that page's layout: the timeline down the left, one column, the meta row, In 60 seconds and the
 * option dropped. The five questions are sections, and each decision is a heading inside its section, with a line
 * that says when it was made and whose it was.
 *
 * The architecture diagram, the chart of the time to data and the four figures are components the version page passes
 * in (`slot` blocks, `slots` on CsPageLayout), so their words stay out of the production pages that share the layout.
 * Every line was checked against private/shipped.md, and every figure is stated as the other pages state it.
 */
import type { CsPage, Whose } from './cs-types'
import { CATALOG_BUILD } from './catalog-build'
import { IMPACT, type Impact } from './catalog-arch'

const ART = '/work/catalog-data-map-lineage/artifacts'
const FULL = '/work/catalog-data-map-lineage/full'

export const CATALOG_ARCH_CS: CsPage = {
  ...CATALOG_BUILD,
  title: 'Designing Intuit’s data catalog, 2021 to 2026',
  description:
    'How Intuit’s data catalog grew from a list of table names in 2021 to the source its data agent answers from in 2026, and what the data platform delivered over those years. I was its founding designer, and from August 2024 I managed the team that designs it.',
  dek: 'In 2021 Intuit’s data catalog listed table names and little else, beside a commercial catalog the company paid for. As its founding designer I designed it in layers, each built on the last, and by 2026 Intuit’s data agent answered questions about data from what the catalog knows.',
  summary: [
    {
      label: 'The problem.',
      text: 'People could not judge a table from the catalog, and finding a table, getting access to it and exploring it took 45 days.',
    },
    {
      label: 'What I did.',
      text: 'I designed the catalog in layers, around the questions people bring to it: where the data is, what is in it, whether to trust it, how to get it, and what their own data still needs. From August 2024 I managed the designers who carried it on.',
    },
    {
      label: 'Why it matters.',
      text: 'Intuit retired the commercial catalog in fiscal 2023. By March 2026 the catalog had 6,673 monthly users, and the share of Intuit’s data certified as clean, at three or more of five stars, had grown from under 1% to 80%. Both are results many teams share.',
    },
  ],
  blocks: [
    { kind: 'h2', id: 'the-problem', label: 'The problem · 2021', text: 'Table names and little else', nav: 'The problem', year: '2021' },
    {
      kind: 'p',
      text: 'When I joined in June 2021, the catalog listed tables, and only tables, by name and column. It had no owners, no descriptions and no trust flags, so to judge a table you asked someone. Finding a table, getting access to it and exploring it took 45 days. Intuit paid for a commercial catalog beside its own, and my brief was to retire it.',
    },
    {
      kind: 'p',
      text: 'Analysts, data scientists and product managers come to the catalog to find data and decide whether to use it. The people who own tables come to look after them.',
    },

    {
      kind: 'h2',
      id: 'architecture',
      label: 'Architecture · Fiscal 2022 to 2026',
      text: 'How the catalog grew, layer by layer',
      nav: 'Architecture',
      year: 'Fiscal 2022 to 2026',
    },
    {
      kind: 'p',
      text: 'I designed the catalog in layers. At the bottom is the data it holds, then the evidence on each table, then how tables are grouped into data products and how far to trust them, then what you can do from a table, and at the top the ways people reach all of it. Each layer draws on the ones under it: a table’s maturity score, for example, is built from the evidence on its page.',
    },
    {
      kind: 'p',
      text: 'For the catalog’s second version I designed its information architecture as four places in the top bar: Discover, Manage, Explore, which leads to the tools where you work with data, and Resources, for help and docs. A designer on my team did the UX.',
    },
    { kind: 'slot', id: 'architecture' },

    {
      kind: 'h2',
      id: 'find-it',
      label: 'Find it · Fiscal 2022 to 2025',
      text: 'Where is the data I need?',
      nav: 'Find it',
      year: 'Fiscal 2022 to 2025',
      result: { fig: '68% → 96%', what: 'of clicks on search results were in the top five, fiscal 2023' },
    },
    {
      kind: 'p',
      text: 'The same thing, a customer or an invoice, lived in a batch table, a real-time stream and a marketing copy, with nothing connecting them.',
    },
    { kind: 'h3', id: 'data-map', label: 'Fiscal 2022', text: 'One data product, every copy under it' },
    {
      kind: 'p',
      text: 'Over about 20 feedback sessions in fiscal 2022 we worked on those copies. I designed the Data Map: one data product for each business concept, with an owner and every copy of its data under it, and one view of where each copy lives, production and test side by side.',
    },
    {
      kind: 'clip',
      id: 'data-map',
      label: 'One data product and its copies',
      caption: 'The data product Customer Account, with its copies listed by where they live, and one of them opened under it. Sample data.',
    },
    {
      kind: 'chose',
      text: 'I chose one data product for each business concept over keeping the warehouse, schema and table layout and adding filters. Filters would have been quicker, but they would have left a customer’s three copies unconnected, and no catalog we evaluated organised data by meaning.',
    },
    {
      kind: 'p',
      text: 'With the catalog’s first version and the Data Map, the share of clicks on search results that were in the top five went from 68% to 96%, and in fiscal 2023 the catalog replaced the commercial catalog.',
    },
    { kind: 'h3', id: 'one-search', label: 'Nov 2024 to Aug 2025', text: 'One search for every kind of data' },
    {
      kind: 'p',
      text: 'In 2024 I redesigned search from research as [Search 2.0](/work/search-2): one search, with a tab for each kind of data. Tables launched in November 2024 and the Data Map in March 2025, and by August 2025 my team had added real-time streams and marketing’s attributes. The Data Map became one tab among them.',
    },
    {
      kind: 'clip',
      id: 'tabs',
      base: '/work/search-2/cs',
      label: 'One search, tab by tab',
      caption: 'One search for “tax”, tab by tab: Data Map, Tables, CDC Attributes and Kafka Topics, each with its own results. Sample data.',
    },

    {
      kind: 'h2',
      id: 'understand-it',
      label: 'Understand it · 2023 to 2026',
      text: 'What is in it, and where does it come from?',
      nav: 'Understand it',
      year: '2023 to 2026',
      result: { fig: '450 to 500', what: 'people a month used lineage by July 2024' },
    },
    {
      kind: 'p',
      text: 'Late in 2023, before tax season, the organisation needed to trace where data came from and what depended on it, across about 30,000 tables and 7,000 pipelines. I had four weeks.',
    },
    { kind: 'h3', id: 'lineage-graph', label: 'Dec 2023', text: 'Lineage as a graph' },
    {
      kind: 'p',
      text: 'I designed lineage as a graph, with what feeds a table on one side and what depends on it on the other, and an impact report you can download.',
    },
    {
      kind: 'img',
      src: `${ART}/lineage-launch-2023.jpg`,
      w: 1440,
      h: 1024,
      alt: 'The lineage tab in the 2023 design: one table in the middle, the tables that feed it on the left, the tables that depend on it on the right, and a button to download an impact report.',
      caption: 'My design for lineage, launched in December 2023.',
    },
    {
      kind: 'p',
      text: 'It launched on December 6, 2023, four weeks after the brief, and by July 2024, 450 to 500 people a month used it.',
    },
    { kind: 'h3', id: 'lineage-summary', label: 'Aug 2024 · A designer on my team', text: 'Lineage as a summary' },
    {
      kind: 'p',
      text: 'In 2024 I handed lineage to a designer on my team. After six user visits and a one-week sprint of seven concepts, they added a summary that lists the tables upstream and downstream, built on my graph. It reached 400 to 600 monthly users, and people used it to find the cause of 19 marketing data incidents in one tax season. Their later lineage down to each attribute cut an investigation from about four hours to minutes.',
    },
    {
      kind: 'clip',
      id: 'lineage-table',
      label: 'Lineage as a summary',
      caption: 'On the Lineage tab, a switch turns the graph into a summary of the tables upstream and downstream. Sample data.',
    },

    {
      kind: 'h2',
      id: 'trust-it',
      label: 'Trust it · Fiscal 2022 to 2024',
      text: 'Can I trust it?',
      nav: 'Trust it',
      year: 'Fiscal 2022 to 2024',
      result: { fig: '1,600', what: 'more data products at the standard’s third level, fiscal 2024' },
    },
    {
      kind: 'p',
      text: 'Intuit’s clean-data standard rates data on five levels, and people needed to see a table’s level where they choose data.',
    },
    { kind: 'h3', id: 'trust-flags', label: 'Fiscal 2022', text: 'Trust flags' },
    {
      kind: 'p',
      text: 'Trust flags were among the signals I added in my first year: a mark after a table’s name that tells you whether to rely on it.',
    },
    {
      kind: 'img',
      src: `${FULL}/trust-flags.jpg`,
      w: 3200,
      h: 1744,
      // Until 17 Dec 2026 this said another table had a green flag. None is in the picture: the green mark is a
      // three-star score.
      alt: 'Search results for “nebula” in the rebuilt catalog. One table, marked deprecated, has an orange warning flag and a red flag after its name. The other three have only their star scores.',
      caption: 'Trust flags after the tables’ names in search results. Sample data.',
    },
    { kind: 'h3', id: 'maturity-score', label: 'Fiscal 2024', text: 'The maturity score' },
    {
      kind: 'p',
      text: 'In fiscal 2024 I designed the maturity scorecard, which shows each table’s level on the standard where you look at the table. That year 1,600 more data products reached the third level and could be found in the catalog, a result shared with the platform organisation.',
    },
    {
      kind: 'img',
      src: `${FULL}/maturity-score.jpg`,
      w: 3200,
      h: 1744,
      alt: 'A table’s page in the rebuilt catalog, with its maturity score, three stars, beside its name.',
      caption: 'A table’s maturity score, beside its name. Sample data.',
    },

    {
      kind: 'h2',
      id: 'get-it',
      label: 'Get it · Fiscal 2025 to 2026',
      text: 'How do I get access to it?',
      nav: 'Get it',
      year: 'Fiscal 2025 to 2026',
      result: { fig: '3 days', what: 'to get access to a real-time stream, down from two to three weeks' },
    },
    {
      kind: 'p',
      text: 'The catalog’s name, Data Discovery & Exploration, says what it is for: you find data in it, then work with it in tools such as Databricks. Access sits between the two. In my April 2024 research sessions, one analyst said each new table still took two or three days to get into.',
    },
    // Access is not her design: "i didnt design access, i supported it" (14 Dec 2026).
    { kind: 'h3', id: 'check-access', label: 'Dec 2024 to Sep 2025 · A designer on my team', text: 'Access from the table you found' },
    {
      kind: 'p',
      text: 'From December 2024 to September 2025 the access designer on my team redesigned access end to end, in six launches. Access to a real-time stream went from two to three weeks to three days, and access to encrypted columns from nine days to three. The design is the designer’s work, and I supported it as the team’s manager. Access requests reused a workflow I had designed in fiscal 2023 for moving data, and certification later reused it too.',
    },
    {
      kind: 'clip',
      id: 'check-access',
      label: 'An access request, approved and tracked',
      caption: 'An access request, approved and tracked in Sent Requests. Sample data.',
    },
    { kind: 'h3', id: 'onboarding', label: 'Oct 2024', text: 'Onboarding data for marketing' },
    {
      kind: 'p',
      text: 'Getting data into the store that marketing campaigns draw on took one to two weeks, across engineers, marketers and data owners, and in fiscal 2023 the wait delayed campaigns by 7 days on average.',
    },
    {
      kind: 'p',
      text: 'My first design was a structured request that the data’s owner approved by hand. Leadership asked for less friction, so the second removed the approver and automated everything. After months of engineering it proved infeasible, because of access permissions and edge cases in moving the data. Drawing every state and edge case is what surfaced them.',
    },
    {
      kind: 'img',
      src: `${ART}/onboarding-state-map.jpg`,
      w: 1635,
      h: 858,
      alt: 'Part of a FigJam flow of the onboarding request: a decision diamond, three ways into the request marked as entry points, and yellow notes for the steps after each.',
      caption: 'One of my state maps for onboarding. Mapping every state and edge case is what showed the fully automatic version could not work.',
    },
    {
      kind: 'chose',
      text: 'I chose no approver for data that qualifies, with a ticket that keeps the owner involved for the rest, over full automation, which could not handle those cases.',
    },
    {
      kind: 'p',
      text: 'The third design shipped on October 16, 2024. AI fills in the request, and a test run against a staging copy comes before you submit. Onboarding takes under 24 hours, down from one to two weeks.',
    },
    {
      kind: 'clip',
      id: 'onboarding',
      label: 'Onboarding a data product’s attributes',
      // Until 17 Dec 2026: "Choosing a data product’s attributes to onboard for marketing, then the request, reviewed
      // and sent." The recording goes from the link on the product's page straight to the request in Sent Requests;
      // the attributes being chosen are in the part of the snippet it leaves out.
      caption: 'Starting an onboarding request from a data product’s page, then following it in Sent Requests. Sample data.',
    },

    {
      kind: 'h2',
      id: 'look-after-it',
      label: 'Look after it · Fiscal 2022 to 2026',
      text: 'What does my data still need from me?',
      nav: 'Look after it',
      year: 'Fiscal 2022 to 2026',
      result: { fig: 'Under 1% → 80%', what: 'of data certified as clean, at three or more of five stars, a shared result' },
    },
    {
      kind: 'p',
      text: 'A table with no owner had nobody to fix it, and owners could not see where their tables fell short of the standard.',
    },
    { kind: 'h3', id: 'claim', label: 'Fiscal 2022', text: 'Claim what nobody owns' },
    {
      kind: 'p',
      text: 'Claiming ownership dates from my first year: a team finds the tables nobody owns and claims the ones that are theirs.',
    },
    {
      kind: 'clip',
      id: 'claim',
      label: 'Claiming tables nobody owned',
      caption: 'Claiming tables nobody owned, in Manage. Sample data.',
    },
    { kind: 'h3', id: 'manage', label: 'Fiscal 2023, then designers on my team', text: 'One place to manage your data' },
    {
      kind: 'p',
      text: 'In fiscal 2023 I widened the catalog from finding data to managing it, with direct exploration of data and governance workflows. Manage gives owners one place for what is theirs: the data they own, tables to claim, and the requests they sent and received. Designers on my team designed its pages for the data you own and for requests.',
    },
    { kind: 'h3', id: 'promotion', label: 'Nov 2025 · My team, with partner designers', text: 'Fix the gaps, earn the next star' },
    {
      kind: 'p',
      text: 'Owners also needed a way to raise their score in the catalog itself. The standard rolled out in two stages, from two stars to three and then from three to four. With partner designers, my team designed the promotion path for each way data enters the platform, using the request and tracker from onboarding. Four stars launched in November 2025, and the share of data certified as clean, at three stars or more, went from under 1% to 80%, a result shared with many teams.',
    },
    {
      kind: 'clip',
      id: 'fix-gaps',
      label: 'An owner raises a table’s score',
      caption: 'An owner turns on the missing checks, and the table’s score goes from two stars to three. In the product it updates overnight. Sample data.',
    },

    {
      kind: 'h2',
      id: 'so-what',
      label: 'So what · 2021 to 2026',
      text: 'What the platform delivered',
      nav: 'So what',
      year: '2021 to 2026',
      result: { fig: '45 → 20 days', what: 'to find, get access to and explore a table, 2021 to 2023' },
    },
    {
      kind: 'p',
      text: 'In 2021, finding a table, getting access to it and exploring it took 45 days, and by 2023 it took 20. Finding the right data for a task took one person 14.2 hours on average in August 2024 and 9.4 by July 2025, and from March 2026 the data agent turned a question into a verified answer in four minutes, where it had taken 45.',
    },
    {
      kind: 'p',
      text: 'Over the same years Intuit retired the commercial catalog it paid for, and it showed the catalog at AWS re:Invent 2025, Amazon’s cloud conference.',
    },
    { kind: 'slot', id: 'time-chart' },
    { kind: 'slot', id: 'figures' },
    { kind: 'h3', id: 'what-the-agent-reads', text: IMPACT.agent.title },
    { kind: 'p', text: IMPACT.agent.text },
    { kind: 'h3', id: 'every-result', text: IMPACT.table.title },
    { kind: 'table', head: IMPACT.table.head, rows: IMPACT.table.rows },

    { kind: 'h2', id: 'what-was-still-missing', text: 'What was still missing' },
    {
      kind: 'list',
      items: [
        'The Data Map organises data by meaning, but my team’s research in 2025 found that people still think in tables, and they searched the Data Map less. Search 2.0 kept it as one tab beside the physical kinds of data.',
        'Moving fast to retire the commercial catalog left layout inconsistencies to fix later. A formal usability study waited while we tested features as they shipped.',
      ],
    },
    { kind: 'p', text: '**Looking back.** {{One or two lines.}}' },
  ],
}

/**
 * The same case study with the section names of the evening of 14 Dec 2026 (a version on the dev server only). Her
 * note over the timeline down the left: "can we come up with better headers? , also make this smaller, all caps and
 * equidistant the variable lengths aren't great." Each section is named for the part of the catalog it covers: three
 * as on her resume's list of areas (discovery, lineage, access), one as the layer on the architecture map (trust). The
 * question each section answers stays its heading, so the line over a heading reads, for example, "Discovery · Fiscal
 * 2022 to 2025" over "Where is the data I need?".
 */
const NAMES: Record<string, string> = {
  'find-it': 'Discovery',
  'understand-it': 'Lineage',
  'trust-it': 'Trust',
  'get-it': 'Access',
  'look-after-it': 'Ownership',
  'so-what': 'Impact',
}

export const CATALOG_ARCH_CS2: CsPage = {
  ...CATALOG_ARCH_CS,
  blocks: CATALOG_ARCH_CS.blocks.map((b) => {
    if (b.kind !== 'h2' || !NAMES[b.id]) return b
    const name = NAMES[b.id]
    return { ...b, nav: name, label: b.year ? `${name} · ${b.year}` : name }
  }),
}

/**
 * The same case study without its Architecture section (14 Dec 2026, late night; a version on the dev server only).
 * After the map, eight cleaner maps, eight tours of the information architecture and seven barer ones, she wrote:
 * "maybe lets just remove it, it doesn't read that well". So the section's heading, its paragraph about layers and its
 * picture are out, and the page goes from the problem straight to the first question. The sentence that credits the
 * second version's information architecture is kept, where the 13 Dec page has it: under "One place to manage your
 * data".
 */
const withoutArchitecture = (blocks: CsPage['blocks']): CsPage['blocks'] => {
  const kept: CsPage['blocks'] = []
  const cut: CsPage['blocks'] = []
  let inside = false
  for (const b of blocks) {
    if (b.kind === 'h2') inside = b.id === 'architecture'
    ;(inside ? cut : kept).push(b)
  }
  const credit = cut.find((b) => b.kind === 'p' && b.text.includes('information architecture'))
  const manage = kept.findIndex((b) => b.kind === 'h3' && b.id === 'manage')
  // After the decision's own paragraph, which follows its heading.
  if (credit && manage >= 0) kept.splice(manage + 2, 0, credit)
  return kept
}

export const CATALOG_ARCH_CS3: CsPage = { ...CATALOG_ARCH_CS2, blocks: withoutArchitecture(CATALOG_ARCH_CS2.blocks) }

/**
 * The same page with the rebuilt catalog's recordings as its only pictures of the product (14 Dec 2026, late night).
 * After keeping the page without its Architecture section ("keep it"), she wrote: "one other thing, I need you to use
 * the new mocks only, no old lineage mocks please". The page had one old mock: her 2023 lineage design, a picture from
 * her design file. The recording of the same view in the rebuilt catalog takes its place, with the caption it had on
 * the 10 Dec page. The onboarding state map stays: it is a FigJam map of a request's states, not a mock of the product.
 */
const newMocksOnly = (blocks: CsPage['blocks']): CsPage['blocks'] =>
  blocks.map((b) =>
    b.kind === 'img' && b.src.endsWith('/lineage-launch-2023.jpg')
      ? {
          kind: 'clip',
          id: 'lineage-graph',
          label: 'One table’s lineage as a graph',
          caption: 'One table’s lineage: what feeds it on the left, what depends on it on the right. Sample data.',
        }
      : b,
  )

export const CATALOG_ARCH_CS4: CsPage = { ...CATALOG_ARCH_CS3, blocks: newMocksOnly(CATALOG_ARCH_CS3.blocks) }

/**
 * In 60 seconds drawn as figures (14 Dec 2026, evening; her note over it: "visualize this better"). The same facts as
 * the summary above, from the page's own sections: the problem in 2021, the six layers she designed, and three results.
 */
export type ArchSummaryData = {
  problem: { label: string; fig: string; what: string; text: string }
  /** `parts`, where given, are listed in place of the architecture's six layers, in the site's one blue. */
  did: { label: string; text: string; parts?: string[] }
  /** `whose` puts the owner's tag beside a figure; with it the note that said which results are shared is not needed. */
  matters: { label: string; figures: { fig: string; what: string; whose?: Whose }[]; note?: string }
}

export const ARCH_SUMMARY: ArchSummaryData = {
  problem: {
    label: 'The problem',
    fig: '45 days',
    what: 'to find a table, get access to it and explore it, in 2021',
    text: 'People could not judge a table from the catalog. Intuit paid for a commercial catalog beside its own, and my brief was to retire it.',
  },
  did: {
    label: 'What I did',
    text: 'I designed the catalog in six layers, around the questions people bring to it. From August 2024 I managed the designers who carried it on.',
  },
  matters: {
    label: 'Why it matters',
    figures: [
      { fig: 'Retired', what: 'the commercial catalog, in fiscal 2023' },
      { fig: '6,673', what: 'monthly users in March 2026' },
      { fig: 'Under 1% → 80%', what: 'of Intuit’s data certified as clean, at three or more of five stars' },
    ],
    note: 'The last two are results many teams share.',
  },
}

/**
 * In 60 seconds for the version without the Architecture section. Its middle column listed the map's six layers in the
 * map's colours; with the map gone it lists the five parts of the catalog the page goes through, in the timeline's
 * names, and its sentence no longer counts layers.
 */
export const ARCH_SUMMARY3: ArchSummaryData = {
  ...ARCH_SUMMARY,
  did: {
    label: ARCH_SUMMARY.did.label,
    text: 'I designed the catalog around the questions people bring to it. From August 2024 I managed the designers who carried it on.',
    parts: ['find-it', 'understand-it', 'trust-it', 'get-it', 'look-after-it'].map((id) => NAMES[id]),
  },
}

/**
 * The facts row of the night version of 14 Dec (`?v=arch-3`), her mix of two of the twenty options drawn that day:
 * "do a mix of this but remove intern and second designer part, keep only section on top and do worked with and
 * status, impact as second screenshot". So her titles stand as a bar over her years on the catalog (option 13, without
 * the marks for the intern and the second designer), and under it three white cards (option 5's): who she worked with,
 * the status and the impact. The titles and their months are from private/source-kit.md: Senior Product Designer from
 * June 2021 to January 2024 (the page calls it founding designer), Principal from January to August 2024, Product
 * Design Manager from August 2024 to July 2026. The impact lines are this page's own section results, worded as they
 * are there.
 */
export type ArchFactLine = { fig?: string; text: string; note?: string; whose?: Whose }
export const ARCH_FACTS: {
  roles: { title: string; dates: string; from: string; to: string }[]
  /** `more` is a link under a card's lines, to a section of the page (`item` is that section's id). */
  cards: { label: string; lines: ArchFactLine[]; more?: { text: string; href: string; item: string } }[]
  /** One sentence under the bar of titles, ending on a link to the homepage's Management tab. */
  note?: { text: string; link: { text: string; href: string } }
} = {
  roles: [
    { title: 'Founding designer', dates: 'Jun 2021 to Jan 2024', from: '2021-06', to: '2024-01' },
    { title: 'Principal', dates: 'Jan to Aug 2024', from: '2024-01', to: '2024-08' },
    { title: 'Design manager', dates: 'Aug 2024 to Jul 2026', from: '2024-08', to: '2026-07' },
  ],
  cards: [
    {
      label: 'Worked with',
      lines: [{ text: 'Product managers' }, { text: 'Platform architects' }, { text: 'Catalog, access and data-movement engineers' }],
    },
    { label: 'Status', lines: [{ text: 'Shipped' }, { text: 'Replaced a commercial catalog', note: 'fiscal 2023' }] },
    {
      label: 'Impact',
      lines: [
        { fig: '68% → 96%', text: 'of clicks on search results were in the top five', note: 'fiscal 2023' },
        { fig: '45 → 20 days', text: 'to find, get access to and explore a table', note: '2021 to 2023' },
        { fig: '6,673', text: 'monthly users', note: 'Mar 2026' },
      ],
    },
  ],
}

/**
 * The review of 14 Dec 2026, one item at a time (a version on the dev server only, `?v=arch-7`). After five reads of
 * the page (a recruiter, a hiring manager, and the impeccable, emil and taste skills), asked whether to build a
 * version with the fixes that needed nothing from her, she answered "One at a time". This version holds what she has
 * approved so far and the item being proposed.
 *
 * Item 2, proposed: whose result each figure is, at a glance. The readers could not tell until the table near the
 * foot, which said it in 14 wordings over 16 rows. So every result carries one of three tags, My design, My team or
 * Shared: in the facts row's Impact card, in In 60 seconds, in the timeline, on the four platform figures and in the
 * table's last column, where the rest of the old wording follows as a second line. The Impact card links to the
 * table. Each tag follows the table's own wording, which was checked against
 * private/shipped.md; the agent's four minutes is tagged My team, on her interaction model.
 */
const RESULT: Record<string, { fig?: string; what?: string; whose: Whose }> = {
  'find-it': { whose: 'mine' },
  'understand-it': { whose: 'mine' },
  'trust-it': { whose: 'shared' },
  // The Access stop keeps the access designer's three days. For an hour it led with onboarding's under 24 hours, to
  // "lead with hers"; she asked "what does access have to do with under 24 hours", and it has nothing to do with it.
  'get-it': { whose: 'team' },
  'look-after-it': { what: 'of data certified as clean, at three or more of five stars', whose: 'shared' },
  'so-what': { whose: 'shared' },
}

const WHOSE_CELL: Record<string, string> = {
  'Shared; 45 days was measured in 2021, and 20 days is Intuit’s public figure': '((shared)) 45 days was measured in 2021; 20 days is Intuit’s public figure',
  'My design; engineering built the catalog': '((mine)) Engineering built the catalog',
  'My design, with the catalog team': '((mine)) With the catalog team',
  'My design': '((mine))',
  'Shared with the platform organisation': '((shared)) With the platform organisation',
  'A figure many teams share': '((shared))',
  'Across the platform, measured in Amplitude, a product analytics tool': '((shared)) Measured in Amplitude, a product analytics tool',
  'Across the platform; Intuit’s public figure': '((shared)) Intuit’s public figure',
  'My design; engineering built it': '((mine)) Engineering built it',
  'My design, taken to launch by a designer on my team': '((mine)) Taken to launch by a designer on my team',
  'A designer on my team': '((team)) The access designer',
  'Shared with many teams': '((shared))',
  'The platform’s 2025 year-end review': '((shared)) From the platform’s 2025 year-end review',
  'My interaction model; a designer on my team and engineering built the agent': '((team)) On my interaction model, built with engineering',
}

const withOwners = (blocks: CsPage['blocks']): CsPage['blocks'] =>
  blocks.map((b) => {
    if (b.kind === 'h2' && b.result && RESULT[b.id]) {
      const { whose, ...words } = RESULT[b.id]
      return { ...b, result: { ...b.result, ...words, whose } }
    }
    if (b.kind === 'table' && b.head[b.head.length - 1] === 'Whose result') {
      return { ...b, rows: b.rows.map((r) => r.map((c, i) => (i === r.length - 1 ? (WHOSE_CELL[c] ?? c) : c))) }
    }
    return b
  })

export const CATALOG_ARCH_CS5: CsPage = { ...CATALOG_ARCH_CS4, blocks: withOwners(CATALOG_ARCH_CS4.blocks) }

const CARD_WHOSE: Record<string, Whose> = { '68% → 96%': 'mine', '45 → 20 days': 'shared', '6,673': 'shared' }

export const ARCH_FACTS2: typeof ARCH_FACTS = {
  ...ARCH_FACTS,
  cards: ARCH_FACTS.cards.map((c) =>
    c.label === 'Impact'
      ? {
          ...c,
          lines: c.lines.map((l) => (l.fig && CARD_WHOSE[l.fig] ? { ...l, whose: CARD_WHOSE[l.fig] } : l)),
          more: { text: 'Every result, and whose it was', href: '#every-result', item: 'every-result' },
        }
      : c,
  ),
}

/**
 * Item 3, proposed (14 Dec 2026, late night): her level and role on the first screens. The recruiter's read left the
 * top of the page without a level ("Founding designer / Jun 2021 to Jan 2024: not a title"), without the size of the
 * team she managed and without a sign that she kept designing as its manager. So the bar carries her job titles as
 * private/source-kit.md, the resume and her Career Record give them: Senior Product Designer, Principal Product
 * Designer (the bar says Principal, as the source kit does: seven months leave room for one word) and Product Design
 * Manager. "Founding designer" stays in the opening sentence over the bar. One sentence under the bar says what she
 * managed, in the site's own words (the homepage's "As a manager, I led three designers", the Management tab's
 * "three designers directly and two more indirectly" and "kept designing myself"), and links to that tab. It gives no date, since the bar over it does and In 60 seconds says
 * "From August 2024 I managed the designers" a screen below. The third part of the item is in the layout:
 * `leadFirst="fit"`.
 */
export const ARCH_FACTS3: typeof ARCH_FACTS = {
  ...ARCH_FACTS2,
  roles: [
    { title: 'Senior Product Designer', dates: 'Jun 2021 to Jan 2024', from: '2021-06', to: '2024-01' },
    { title: 'Principal', dates: 'Jan to Aug 2024', from: '2024-01', to: '2024-08' },
    { title: 'Product Design Manager', dates: 'Aug 2024 to Jul 2026', from: '2024-08', to: '2026-07' },
  ],
  note: {
    text: 'As a manager, I led three designers directly and two more indirectly, and kept designing myself.',
    link: { text: 'How I managed the team', href: '/#management' },
  },
}

export const ARCH_SUMMARY4: ArchSummaryData = {
  ...ARCH_SUMMARY3,
  matters: {
    label: ARCH_SUMMARY3.matters.label,
    figures: [
      { fig: 'Retired', what: 'the commercial catalog, in fiscal 2023', whose: 'mine' },
      { fig: '6,673', what: 'monthly users in March 2026', whose: 'shared' },
      { fig: 'Under 1% → 80%', what: 'of Intuit’s data certified as clean, at three or more of five stars', whose: 'shared' },
    ],
  },
}

/*
 * Item 4, kept (15 Dec 2026, "Keep it"): figures that clashed or did not say what they measure. Three facts are hers,
 * each asked on its own and recorded in private/shipped.md:
 *   - 68% to 96% counts, of the searches where someone clicked a result, the share that clicked one of the first five
 *     ("Yes, that's right"). A reader had set it beside the 63% of search sessions that end in a click and taken the
 *     two to contradict each other.
 *   - 14.2 and 9.4 hours are the average time one person took to find the right data for a task ("Yes, that's right").
 *   - "Certified" in under 1% to 80% means three stars or more on the standard's five levels ("Three stars or more").
 * The fourth is in the sources: 45 days was measured in 2021 (her Career Record) and 20 days is Intuit's public figure
 * for 2023. It was first built as a rewording of ?v=arch-7 alone. Once she kept it, the words went into the data every
 * version of 14 Dec reads (above, and IMPACT in catalog-arch.ts) and into every other page that states these figures,
 * as corrections of fact made in place.
 */

/** The four platform figures, each tagged Shared; the last one's source moves from the owner's line into its words. */
export const IMPACT_FIGURES2: Impact['figures'] = IMPACT.figures.map((f) => ({
  ...f,
  tag: 'shared' as const,
  text: f.whose.startsWith('The platform') ? `${f.text}, from the platform’s year-end review` : f.text,
}))

/**
 * Item 5, proposed (15 Dec 2026): one word for a table's rating. Two readers counted six or seven names on the page
 * for what they took to be one idea (trust flags, maturity score, maturity scorecard, levels, stars, certified,
 * certification), and one could not tell a trust flag from a maturity score. They are two things, so the section's
 * first sentence now names both. A level of the clean-data standard is said once to be shown as stars (her answer of
 * 16 Nov 2026: the standard has five levels; her Career Record counts them in stars, "2→3 star, then 3→4 star", and
 * her answer of 15 Dec was "Three stars or more"), and after that the page says stars. The mark that shows them has
 * one name, the maturity score. Each pair is the page's old wording and its new one; `reworded` fails on the dev
 * server if a pair no longer finds its words. Dropping the item means pointing `arch-7` back to `CATALOG_ARCH_CS5`.
 */
const ONE_WORD: [string, string][] = [
  // The timeline's result for the section, and the same result in the table.
  ['more data products at the standard’s third level, fiscal 2024', 'more data products at three stars, fiscal 2024'],
  ['Data products newly at the standard’s third level, and discoverable', 'Data products newly at three stars, and discoverable'],
  // The section's first sentence said what the standard is, right over "Trust flags", which are not the standard.
  [
    'Intuit’s clean-data standard rates data on five levels, and people needed to see a table’s level where they choose data.',
    'The catalog shows how far to trust a table in two ways: trust flags, and stars.',
  ],
  // The standard is explained where its mark is, a level is said to be a star once, and "scorecard" gives way.
  [
    'In fiscal 2024 I designed the maturity scorecard, which shows each table’s level on the standard where you look at the table. That year 1,600 more data products reached the third level and could be found in the catalog',
    'Intuit’s clean-data standard rates data on five levels, and the catalog shows a table’s level as stars. In fiscal 2024 I designed the maturity score, which shows those stars where you look at the table. That year 1,600 more data products reached three stars and could be found in the catalog',
  ],
  ['A table’s maturity score, beside its name. Sample data.', 'A table’s maturity score, three stars, beside its name. Sample data.'],
  // "Certification" stood two sections before the page says what certified means.
  ['and certification later reused it too.', 'and promoting a table to its next star later reused it too.'],
  ['its data product and maturity level,', 'its data product and maturity score,'],
]
const reworded = <T,>(value: T, pairs: [string, string][]): T => {
  let json = JSON.stringify(value)
  for (const [from, to] of pairs) {
    if (!json.includes(from)) {
      if (process.env.NODE_ENV !== 'production') throw new Error(`The review's rewording: "${from}" is no longer on the page`)
      continue
    }
    json = json.split(from).join(to)
  }
  return JSON.parse(json) as T
}

export const CATALOG_ARCH_CS7: CsPage = { ...CATALOG_ARCH_CS5, blocks: reworded(CATALOG_ARCH_CS5.blocks, ONE_WORD) }
