/**
 * The data catalog case study told in the order she built the catalog (13 Dec 2026). Her words: "from my pov here is
 * how I built dde, first got all the data in, so plain tables (without datamap), feature sets, then kafka, then cdc or
 * marketing data, features like usage statistics, column health, slack insights, lineage, then got it datamap for
 * better organization. then another part is integrating with exploration which is working with designer to launch
 * access to then manage it, then data maturity or showing it, allowing promotion through dde, then data management
 * where you could trakc whats happening with data and then the various iterations of search."
 *
 * It was mocked first, with her own artifacts ("use the artifacts that I have generated like figjams, sketches etc as
 * much as you can"), then cut to the pictures that show what their sentence says ("only keep things where relevant
 * man"), then without the hand-drawn sketches ("yeah remove sketches"); she answered "Build it". Search keeps one short
 * chapter that links to the Search 2.0 and data agent case studies ("actual search can be a separate case study yes").
 *
 * The format is the Data Agent one of 10 Dec (components/cs-page.tsx), with the timeline down the left. The meta row,
 * the recordings, the annotated maturity score and the next case study are the ones in lib/pages/catalog-cs.ts, the
 * version this replaces. Her artifacts are in public/work/catalog-data-map-lineage/artifacts/, cropped and blurred by
 * private/catalog-case-study/artifacts/prep.py from her files.
 *
 * Text marks: **bold**, [a link](/href), and {{a note for Kanchi}}. A note that is a paragraph of its own asks about a
 * sentence that stays; a note inside a sentence keeps that sentence off the live site until she answers it. Every
 * figure is from private/source-kit.md, the earlier versions of this page or her build story in the rebuilt-catalog
 * project.
 */
import { CATALOG_CS } from './catalog-cs'
import type { CsBlock, CsPage } from './cs-types'

export { publishable } from './cs-types'

const ART = '/work/catalog-data-map-lineage/artifacts'

// The annotated maturity score, as it is on the version before.
const MATURITY = CATALOG_CS.blocks.find((b): b is Extract<CsBlock, { kind: 'shot' }> => b.kind === 'shot' && b.id === 'maturity')!

export const CATALOG_BUILD: CsPage = {
  ...CATALOG_CS,
  description:
    'In 2021 Intuit’s data catalog listed table names and little else. As its founding designer I designed it in layers, each built on the last, and from 2024 I led the designers who carried it on.',
  dek: 'In 2021 Intuit’s data catalog listed table names and little else, beside a commercial catalog the company paid for. As its founding designer I designed it in layers, each built on the last, and from 2024 I led the designers who carried it on.',
  summary: [
    {
      label: 'The problem.',
      text: 'People could not judge a table from the catalog, so they asked around, and Intuit paid for a commercial catalog beside it.',
    },
    {
      label: 'What I did.',
      text: 'I designed the catalog in layers: every kind of data in one place, the evidence to judge each table, the Data Map, the clean-data scorecard and the workflows to manage data. From 2024 my team redesigned access end to end and designed the path to certify data, and search was redone along the way.',
    },
    {
      label: 'Why it matters.',
      text: 'The commercial catalog was retired in fiscal 2023. Onboarding data for marketing went from one to two weeks to under 24 hours, and by March 2026 the catalog had 6,673 monthly users, a figure many teams share.',
    },
  ],
  blocks: [
    { kind: 'h2', id: 'the-problem', label: 'The problem · 2021', text: 'Table names and little else', nav: 'The problem', year: '2021' },
    {
      kind: 'p',
      text: 'In June 2021 the catalog listed tables, and only tables, by name and column. It had no owners, no descriptions and no trust flags, so to judge a table you asked someone. Intuit paid for a commercial catalog beside its own, and the brief was to retire it.',
    },

    {
      kind: 'h2',
      id: 'every-kind-of-data',
      label: 'Layer 1 · 2021 to 2024',
      text: 'Every kind of data in one place',
      nav: 'Every kind of data',
      year: '2021 to 2024',
      result: { fig: 'Under 24 hours', what: 'to onboard data for marketing, down from one to two weeks' },
    },
    {
      kind: 'p',
      // Dates and the C360 outcome from her Career Record (private/shipped.md): feature sets in fiscal 2022, the Kafka
      // topic page shipping in July 2023, and her page and search for marketing's attributes not shipped in fiscal 2023,
      // with her team's version shipped in 2025. Until 14 Dec 2026 this said she brought the CDC attributes in.
      text: 'I started with the tables that were there, then in fiscal 2022 brought in feature sets, the data prepared for machine-learning models, then Kafka topics, the real-time streams, each with a page of its own by July 2023. I also designed a page and a search for CDC attributes, the customer fields copied in real time for marketing, but they did not ship in fiscal 2023: priorities changed before the fields were brought in. My team’s version shipped in 2025.',
    },
    // A picture titled Browse Entities stood here until 14 Dec 2026: eight types of data, pasted into her Figma file "DDE
    // MVP". It is not her design ("its not, so take it off"), and its types are not the ones the catalog brought in (the
    // sentence above, her own list). What the catalog actually shipped is in private/shipped.md.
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
      // Her state map (private/source-kit.md lists it among her artifacts). It maps the second, fully automatic design,
      // which did not ship, so the caption is the page before's, which says so; until 14 Dec 2026 it read as the request
      // that shipped. No source dates it.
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
      kind: 'h2',
      id: 'evidence-on-every-table',
      label: 'Layer 2 · 2021 to 2024',
      text: 'Evidence on every table',
      year: '2021 to 2024',
      result: { fig: '450 to 500', what: 'people a month used lineage by July 2024' },
    },
    {
      kind: 'p',
      text: 'In my first two years I gave every table the signals to judge it without asking: a description, an owner, trust flags, the SQL behind a view, column popularity, a way to open it in a notebook, and search inside its schema.',
    },
    {
      kind: 'p',
      text: 'Then came usage statistics, the health of each column, and Slack insights, which put the conversations about a table, from the channels people already used, on its page.',
    },
    { kind: 'p', text: '{{Usage statistics came with the Kafka topic page in fiscal 2023. When did column health and Slack insights ship, and which were your designs?}}' },
    {
      kind: 'img',
      src: '/work/catalog-data-map-lineage/full/column-quality.jpg',
      w: 2400,
      h: 1308,
      alt: 'One table’s page in the rebuilt catalog, with sample data: its description, its owners, how much it is used, and the health of each of its columns.',
      caption: 'One table’s page: its description, owners, usage and the health of each column. Sample data.',
    },
    {
      kind: 'p',
      text: 'Late in 2023, before tax season, the organisation needed to trace where data came from and what depended on it, across about 30,000 tables and 7,000 pipelines. I had four weeks. I designed lineage as a graph, with what feeds a table on one side and what depends on it on the other, and an impact report you can download.',
    },
    {
      kind: 'img',
      src: `${ART}/lineage-launch-2023.jpg`,
      w: 1440,
      h: 1024,
      // A picture from her design file, not of the product: the caption is the page before's ("My lineage design,
      // launched in December 2023"), and the launch date is in private/source-kit.md.
      alt: 'The lineage tab in the 2023 design: one table in the middle, the tables that feed it on the left, the tables that depend on it on the right, and a button to download an impact report.',
      caption: 'My design for lineage, launched in December 2023.',
    },
    {
      kind: 'p',
      text: 'It launched on December 6, 2023, four weeks after the brief, and by July 2024, 450 to 500 people a month used it. In 2024 I handed lineage to a designer on my team, who added a table view after six user visits, and an incident investigation that took about four hours now takes minutes.',
    },

    {
      kind: 'h2',
      id: 'the-data-map',
      label: 'Layer 3 · Fiscal 2022 to 2023',
      text: 'The Data Map',
      year: 'Fiscal 2022 to 2023',
      result: { fig: 'Commercial catalog retired', what: 'in fiscal 2023' },
    },
    {
      kind: 'p',
      text: 'One business concept, such as a customer or an invoice, existed as a batch table, a real-time stream and a marketing copy, with nothing connecting them.',
    },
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
    { kind: 'p', text: 'In fiscal 2023 the catalog, with the Data Map, replaced the commercial catalog.' },

    {
      kind: 'h2',
      id: 'access',
      label: 'Layer 4 · 2024 to 2025',
      text: 'Access where you find the data',
      nav: 'Access',
      year: '2024 to 2025',
      result: { fig: '3 days', what: 'to get access to a real-time stream, down from two to three weeks' },
    },
    {
      kind: 'p',
      text: 'The catalog’s name, Data Discovery & Exploration, says what it is for: you find data in it, then work with it in tools such as Databricks. Access sits between the two, and that is where people lost days.',
    },
    {
      kind: 'p',
      // Access is not her design: "i didnt design access, i supported it" (14 Dec 2026). For some hours that day this
      // paragraph had credited her with the way into access from a table's page, on the word of the source kit.
      text: 'From 2024 the access designer on my team redesigned access end to end and gathered the requests you sent and received in one tracker. The design is the designer’s work, and I supported it as the team’s manager.',
    },
    {
      kind: 'clip',
      id: 'check-access',
      label: 'An access request, approved and tracked',
      caption: 'An access request, approved and tracked in Sent Requests. Sample data.',
    },
    {
      kind: 'p',
      text: 'The access designer’s work went out in six launches from December 2024 to September 2025. Access to a real-time stream went from two to three weeks to three days, and access to encrypted columns from nine days to three.',
    },

    {
      kind: 'h2',
      id: 'data-maturity',
      label: 'Layer 5 · 2023 to 2025',
      text: 'The clean-data standard, shown and earned',
      nav: 'Data maturity',
      year: '2023 to 2025',
      result: { fig: 'Under 1% → 80%', what: 'of data certified as clean, at three or more of five stars, a shared result' },
    },
    {
      kind: 'p',
      text: 'Intuit’s clean-data standard rates data on five levels, and people needed to see a table’s level where they choose data. In fiscal 2024 I designed a scorecard on every table that rates it on six criteria.',
    },
    MATURITY,
    {
      kind: 'chose',
      text: 'I chose to let the weakest criterion set the score over an average of the six. {{Confirm an average was the option you dropped.}}',
    },
    {
      kind: 'p',
      text: 'In fiscal 2024, 1,600 data products reached the standard’s third level and became discoverable, a result shared with the platform organisation.',
    },
    {
      kind: 'p',
      // The two stages are in her Career Record; the fourth level's launch and the partner designers in the source kit.
      text: 'Owners also needed a way to raise their score in the catalog itself. The standard rolled out in two stages, from two stars to three and then from three to four. With partner designers, my team designed the promotion path for each way data enters the platform, using the request and tracker from onboarding. Four stars launched in November 2025, and the share of data certified as clean, at three stars or more, went from under 1% to 80%, a result shared with many teams.',
    },
    {
      kind: 'p',
      text: '{{Were the flows in your FigJam for promoting a table to two and three stars yours, and when did that stage launch?}}',
    },
    {
      kind: 'clip',
      id: 'fix-gaps',
      label: 'An owner raises a table’s score',
      caption: 'An owner turns on the missing checks, and the table’s score goes from two stars to three. In the product it updates overnight. Sample data.',
    },

    // Fiscal 2023 and the reusable workflow are from her Career Record. Manage's pages for the data you own and for requests
    // were designed by designers on her team (My Data was one designer's area, the requests the access designer's). The
    // second version, with its top bar, shipped: her answer on 14 Dec 2026 ("Yes, it shipped"). When is not in the
    // sources, so the page gives no date.
    { kind: 'h2', id: 'data-management', label: 'Layer 6 · From fiscal 2023', text: 'One place to manage your data', nav: 'Data management', year: 'From fiscal 2023' },
    {
      kind: 'p',
      text: 'In fiscal 2023 I widened the catalog from finding data to managing it, with direct exploration of data and governance workflows. I designed one reusable workflow for moving data, and it was later reused for access requests and for promoting data to certified levels.',
    },
    {
      kind: 'p',
      text: 'For the catalog’s second version I designed its information architecture as the four places in the top bar: Discover, Manage, Explore, for the tools where you work with data, and Resources, for help and docs. A designer on my team did the UX.',
    },
    {
      kind: 'p',
      text: 'Manage gives owners one place for what is theirs: the data they own, tables to claim, and the requests they sent and received. Designers on my team designed its pages for the data you own and for requests.',
    },
    // A picture of My Data stood here until 14 Dec 2026, from her file "Data Lake Ownership Rejection & Orphaning
    // Workflow". My Data was a designer on her team's area, and nothing says whose that picture is or that it shipped.
    {
      kind: 'clip',
      id: 'claim',
      label: 'Claiming tables nobody owned',
      caption: 'Claiming tables nobody owned, in Manage. Sample data.',
    },
    { kind: 'chose', text: '{{What did you choose here, and what did you drop?}}' },

    {
      kind: 'h2',
      id: 'search',
      label: 'Along the way · 2021 to 2026',
      text: 'Search, redone as the catalog grew',
      nav: 'Search',
      year: '2021 to 2026',
      result: { fig: '68% → 96%', what: 'of clicks on search results were in the top five, fiscal 2023' },
    },
    {
      kind: 'p',
      text: 'With the catalog’s first version and the Data Map, the share of clicks on search results that were in the top five went from 68% to 96%. In 2023 I led the design of Data Copilot, Intuit’s first AI data agent, which found tables, wrote and explained SQL, and let people explore data by asking questions. In 2024 I redesigned search from research as [Search 2.0](/work/search-2), and in 2026 the catalog moved into the tools engineers work in, as [a data agent](/work/agentic-discovery).',
    },

    { kind: 'h2', id: 'the-result', text: 'The result', year: 'March 2026', result: { fig: '6,673', what: 'monthly users, a figure many teams share' } },
    {
      kind: 'p',
      text: 'By March 2026 the catalog had 6,673 monthly users across 320,000 tables, a figure many teams share. Intuit showed it at AWS re:Invent 2025, Amazon’s cloud conference.',
    },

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
