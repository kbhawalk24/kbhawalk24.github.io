/**
 * The data catalog case study in the format of the Data Agent case study in the rebuilt-catalog project
 * (10 Dec 2026; her words: "rewrite case study using this [her case study skill] and in this format
 * http://localhost:5173/case-study/data-agent.html", then "just build with best assumptions, do not wait").
 *
 * The skill's order: a meta row (My role, Team, Timeline, Status), "In 60 seconds" in three bullets, the problem with
 * its evidence, each decision with an "I chose X over Y because Z" block and one visual, the result, what happened
 * beyond the screen, and what was still missing. Rendered by components/cs-page.tsx.
 *
 * Text marks: **bold**, [a link](/href), and {{a note for Kanchi}}. A note asks what only she can confirm (the skill's
 * [You] mark). It is highlighted on the dev server. In a production build the paragraph, list item or dropped option
 * that carries it is left out whole, like the Management tab's placeholders, so nothing unconfirmed reaches the live
 * site. When she confirms one, delete its note.
 *
 * The meta row keeps the site's rule for opening facts: stacked short lines, a date set lighter in brackets.
 *
 * Every figure is one the earlier versions of this page carried, from private/source-kit.md. The screens, recordings
 * and illustrations use the prototype's sample data only.
 */
import SHOTS from './catalog-cs-shots.json'
import type { CsPage } from './cs-types'

// The types and publishable() are shared with the Search 2.0 case study since 11 Dec 2026 (lib/pages/cs-types.ts).
export { publishable } from './cs-types'
export type { CsBlock, CsIlloId, CsPage, CsText } from './cs-types'

export const CATALOG_CS: CsPage = {
  slug: 'catalog-data-map-lineage',
  href: '/work/catalog-data-map-lineage',
  card: 'catalog',
  shots: SHOTS,
  title: 'Designing Intuit’s data catalog',
  description:
    'In 2021 Intuit’s data catalog listed table names and little else. As its founding designer I gave every table the evidence to judge it, organised data by what it means, and designed lineage and self-service onboarding.',
  kicker: 'Case study · Shipped',
  dek: 'In 2021 Intuit’s data catalog listed table names and little else, so people asked in help channels which table to trust. As its founding designer, I gave every table the evidence to judge it and organised the data by what it means.',
  meta: [
    {
      label: 'My role',
      lines: [
        { text: 'Founding designer' },
        { text: 'Its only designer', note: 'to 2023' },
        { text: 'I designed it, engineering built it' },
        { text: 'Then managed its designers' },
      ],
    },
    {
      label: 'Team',
      lines: [
        { text: 'Product managers' },
        { text: 'Platform architects' },
        { text: 'Catalog, access and data-movement engineering' },
        { text: 'An intern', note: 'summer 2023' },
        { text: 'A second designer', note: 'from 2024' },
      ],
    },
    {
      label: 'Timeline',
      lines: [
        { text: 'Designer', note: '2021 to 2024' },
        { text: 'Design manager', note: '2024 to 2026' },
      ],
    },
    {
      label: 'Status',
      lines: [{ text: 'Shipped' }, { text: 'Replaced a commercial catalog', note: 'fiscal 2023' }],
    },
  ],
  media: { clips: '/work/catalog-data-map-lineage/full', shots: '/work/catalog-data-map-lineage/shots' },
  lead: {
    id: 'hero',
    label: 'The catalog in use: a search, one table’s page and an access request',
    caption: 'A search for “tax”, one table’s page, and access checked and granted, in the catalog rebuilt as a prototype with sample data.',
  },
  summary: [
    {
      label: 'The problem.',
      text: 'Intuit’s catalog listed table names and little else. People asked in a help channel which of two lookalike tables to trust, and Intuit paid for a commercial catalog beside its own.',
    },
    {
      label: 'What I did.',
      text: 'I put the evidence to judge a table on every search result and gathered every copy of the same data under one data product. Later I designed lineage in four weeks, and an onboarding flow with no approver for data that qualifies.',
    },
    {
      label: 'Why it matters.',
      text: 'The share of clicks on search results that were in the top five went from 68% to 96%, and the commercial catalog was retired. Onboarding data for marketing went from one to two weeks to under 24 hours.',
    },
  ],
  blocks: [
    { kind: 'h2', id: 'the-problem', label: 'The problem', text: 'Two tables that looked the same', nav: 'The problem', year: '2021' },
    {
      kind: 'p',
      text: 'An analyst asked a help channel which of two nearly identical customer tables to trust. One had not been refreshed in over a year, and the search results did not say so.',
    },
    {
      kind: 'p',
      text: 'The catalog showed table and column names, with no owner, no description and no sign of whether a table was live. One business concept, such as a customer or an invoice, lived in a batch table, a real-time stream and a marketing copy, with nothing connecting them. Intuit paid for a commercial catalog beside its own, and the brief was to retire it.',
    },
    { kind: 'illo', id: 'copies' },

    {
      kind: 'h2',
      id: 'decision-1',
      label: 'Decision 1 · 2021 to 2024',
      text: 'The evidence is on the result',
      nav: 'Evidence on the result',
      year: '2021 to 2024',
      result: { fig: '68% → 96%', what: 'of clicks on search results were in the top five' },
    },
    {
      kind: 'p',
      text: 'In my first year I gave every table the signals needed to judge it without asking anyone: a description, an owner, trust flags, and a way for a team to claim the tables nobody owned. In 2024 my redesign of search, [Search 2.0](/work/search-2), put that evidence on each result, so you can tell two similar tables apart without opening either.',
    },
    {
      kind: 'shot',
      id: 'results',
      title: 'Search results for “nebula”',
      alt: 'Three search results for “nebula” in the rebuilt catalog, with sample data. The first and the last have the same description. The last is flagged with a warning and as deprecated, has one star, has not been refreshed in 120 days and has had no queries in 30 days.',
      notes: [
        { k: 'twin', text: '**Evidence beside the description.** This table and the first one describe themselves in the same words, so the words alone cannot settle which to use.' },
        { k: 'flags', pin: 'top', text: '**Flags from people.** A warning or a deprecation comes from someone who knows the table, and pointing at one shows who raised it and why.' },
        { k: 'owner', text: '**Who owns it.** The owner is named on the result, so the next question goes to them, not to a help channel.' },
        { k: 'fresh', text: '**When it last refreshed.** The stale table in the help channel looked like its twin because no result gave its date.' },
        { k: 'used', text: '**How much it is used.** A table nobody has queried in 30 days is a reason to look at its twin.' },
      ],
    },
    {
      kind: 'chose',
      text: 'I chose to put the evidence on the result over sending people into each table to check it, because the question in the help channel was which of two tables to use, and you answer that by comparing them. {{Confirm this is the option you dropped.}}',
    },

    {
      kind: 'h2',
      id: 'decision-2',
      label: 'Decision 2 · Fiscal 2022',
      text: 'Data organised by what it means',
      nav: 'Data by what it means',
      year: 'Fiscal 2022',
      result: { fig: 'Commercial catalog retired', what: 'in fiscal 2023' },
    },
    {
      kind: 'p',
      text: 'Over about 20 feedback sessions in fiscal 2022 we worked on those unconnected copies. I designed the Data Map: one data product for each business concept, with an owner and every copy of its data under it, and one view of where each copy lives, production and test side by side.',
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
      kind: 'h2',
      id: 'decision-3',
      label: 'Decision 3 · 2023',
      text: 'Lineage in four weeks',
      year: '2023',
      result: { fig: '450 to 500', what: 'people a month used it by July 2024' },
    },
    {
      kind: 'p',
      text: 'Late in 2023, before tax season, the organisation needed to trace where data came from and what depended on it, across about 30,000 tables and 7,000 pipelines. I had four weeks. I designed lineage as a graph, with what feeds a table on one side and what depends on it on the other, and an impact report you can download.',
    },
    {
      kind: 'clip',
      id: 'lineage-graph',
      label: 'One table’s lineage as a graph',
      caption: 'One table’s lineage: what feeds it on the left, what depends on it on the right. Sample data.',
    },
    {
      kind: 'chose',
      text: 'I chose to show a warning about broken data upstream wherever that data appears, on search results and table headers, over keeping it inside the graph, because most people decide on a table from its search result or its page, before they open lineage. {{Confirm the reason.}}',
    },
    { kind: 'p', text: 'It launched on December 6, 2023, four weeks after the brief. By July 2024, 450 to 500 people a month used it.' },

    {
      kind: 'h2',
      id: 'decision-4',
      label: 'Decision 4 · Fiscal 2024',
      text: 'The clean-data standard on every table',
      nav: 'Clean data on every table',
      year: 'Fiscal 2024',
      result: { fig: '1,600', what: 'data products at level 3 of 5, a shared result' },
    },
    {
      kind: 'p',
      text: 'Intuit’s clean-data standard rates data on five levels. I designed the scorecard that put it on every table. A table’s score is the lowest of six criteria, and opening it shows which one holds the table back and what it needs for the next star.',
    },
    {
      kind: 'shot',
      id: 'maturity',
      title: 'One table’s score, opened',
      alt: 'The maturity score of one table in the rebuilt catalog, opened: managed, level 3 of 5, set by the lowest-rated of six criteria. The lowest criterion is open and shows the one check it is missing for four stars.',
      notes: [
        { k: 'rule', text: '**The weakest criterion sets the score.** Strong documentation cannot hide missing quality checks.' },
        { k: 'criteria', text: '**Every criterion shows its own stars.** You can see which ones hold the table back without opening anything.' },
        { k: 'gap', text: '**The gap is spelled out.** Opening a criterion lists the checks the next star needs, with the missing one in red.' },
        { k: 'when', text: '**It says when it was scored.** Scores are worked out overnight, so the card dates the score and lets you ask for a new one.' },
      ],
    },
    { kind: 'p', text: 'Thousands of tables also had no description, and AI could write them.' },
    {
      kind: 'chose',
      text: 'I chose to have AI write a description only where none exists, labelled as written by AI and editable by the owner, over letting AI fill in every description, because two of the first three reviewers in my 2024 study said they could not trust unverified ones. Anyone can also report a wrong tag.',
    },
    {
      kind: 'p',
      text: 'In fiscal 2024, 1,600 data products reached the standard’s third level and became discoverable. That result is shared with the platform organisation.',
    },

    {
      kind: 'h2',
      id: 'decision-5',
      label: 'Decision 5 · 2024',
      text: 'No approver for data that qualifies',
      nav: 'No approver',
      year: '2024',
      result: { fig: 'Under 24 hours', what: 'to onboard data for marketing, down from one to two weeks' },
    },
    {
      kind: 'p',
      text: 'Getting data into the store that marketing campaigns draw on took one to two weeks, across engineers, marketers and data owners. In fiscal 2023 the wait delayed campaigns by 7 days on average.',
    },
    {
      kind: 'p',
      text: 'My first design was a structured request that the data’s owner approved by hand. Leadership asked for less friction, so the second removed the approver and automated everything. After months of engineering it proved infeasible, because of access permissions and edge cases in moving the data. Drawing every state and edge case is what surfaced them.',
    },
    { kind: 'illo', id: 'onboarding' },
    {
      kind: 'chose',
      text: 'I chose no approver for data that qualifies, and a ticket that keeps the owner involved for the rest, over full automation, which months of engineering had shown could not handle access permissions or the edge cases in moving data.',
    },
    {
      kind: 'p',
      text: 'The third design shipped on October 16, 2024. AI fills in the request, and a test run against a staging copy comes before you submit. Onboarding takes under 24 hours, down from one to two weeks.',
    },

    {
      kind: 'h2',
      id: 'the-result',
      text: 'The result',
      year: 'March 2026',
      result: { fig: '6,673', what: 'monthly users, a figure many teams share' },
    },
    { kind: 'p', text: 'In fiscal 2023 the first version of the catalog, with the Data Map, replaced the commercial catalog.' },
    { kind: 'illo', id: 'outcomes' },
    {
      kind: 'p',
      text: 'By March 2026 the catalog had 6,673 monthly users across 320,000 tables, a figure many teams share. Intuit showed it at AWS re:Invent 2025, Amazon’s cloud conference.',
    },

    { kind: 'h2', id: 'beyond-the-screen', text: 'Beyond the screen' },
    {
      kind: 'list',
      items: [
        '**The onboarding request became a pattern.** Its request and tracker became the pattern for access requests and for certification to the clean-data standard.',
        '**My designers took lineage and access further.** In 2024 I handed lineage to a designer on my team, who added a table view after six user visits, and an incident investigation that took about four hours now takes minutes. The access designer on my team shipped six launches, and access to a stream of real-time data went from two to three weeks to three days.',
      ],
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
  next: {
    small: 'Next · Case study',
    title: 'Designing three TV analytics products at 605',
    text: 'Before Intuit I designed three TV advertising analytics products at 605, from first concept to launch.',
    href: '/work/605-tv-analytics',
  },
}
