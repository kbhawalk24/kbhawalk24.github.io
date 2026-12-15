/**
 * The Search 2.0 case study in the format of the data catalog case study (11 Dec 2026; her words: "can you give the
 * same treatment to the search case study?"). Her case study skill's order: a meta row, "In 60 seconds", the problem
 * with its evidence, each decision with an "I chose X over Y because Z" block and one visual, the result, what happened
 * beyond the screen, and what was still missing. Rendered by components/cs-page.tsx; the types and the {{note}} rule
 * are in lib/pages/cs-types.ts.
 *
 * Its visuals are static, as the skill asks since 11 Dec 2026: two annotated stills with numbered notes, recordings that
 * play by themselves while on screen, and two illustrations that show everything at once.
 *
 * Every figure is one the earlier version of this page carried (lib/pages/search-2.ts), checked against
 * docs/FINDING-DATA-NARRATIVE.md and private/source-kit.md. Left out on purpose, because the sources disagree or do not
 * say: the count of business units in the research (seven or nine), a count of the searches built to the
 * specification, CDC attributes as a launch of its own, and re:Invent as the source of the time-to-discover figure. The
 * screens are the rebuilt prototype and a recreation of the old search, both with sample names; the real 2024 pictures
 * stay with the earlier version.
 */
import SHOTS from './search-cs-shots.json'
import type { CsPage } from './cs-types'

export const SEARCH_CS: CsPage = {
  slug: 'search-2',
  href: '/work/search-2',
  card: 'search',
  still: true,
  shots: SHOTS,
  title: 'Rebuilding search in Intuit’s data catalog',
  description:
    'In 2024 a search in Intuit’s data catalog returned row after row with the same name and nothing to tell them apart. I led the research for the rebuild, Search 2.0, wrote its specification and designed its first two searches. On Data Map search the first result was the right one 89.24% of the time at launch, up from 81.31%.',
  kicker: 'Case study · Shipped',
  dek: 'In 2024 a search in Intuit’s data catalog returned row after row with the same name and nothing to tell them apart. I led the research for the rebuild, called Search 2.0, wrote its specification and designed its first two searches, then managed the designers who extended it.',
  meta: [
    {
      label: 'My role',
      lines: [
        { text: 'Principal Product Designer', note: 'Jan to Aug 2024' },
        { text: 'Product Design Manager', note: 'Aug 2024 to 2026' },
        { text: 'I led the research and wrote the specification' },
        { text: 'Engineering built it' },
      ],
    },
    {
      label: 'Team',
      lines: [
        { text: 'The catalog’s product manager' },
        { text: 'Catalog engineering' },
        { text: 'The search-model team' },
        { text: 'A designer on my team', note: 'Data Map search' },
        { text: 'My team', note: 'later searches' },
      ],
    },
    {
      label: 'Timeline',
      lines: [
        { text: 'Research', note: 'Apr 2024' },
        { text: 'Specification', note: 'Jun 2024' },
        { text: 'Launches', note: 'Nov 2024 to Aug 2025' },
      ],
    },
    {
      label: 'Status',
      lines: [{ text: 'Shipped' }, { text: 'Replaced the old search', note: 'Sep 2025' }],
    },
  ],
  media: { clips: '/work/search-2/cs', shots: '/work/search-2/cs' },
  lead: {
    id: 'hero',
    label: 'A search in the rebuilt catalog: results on a tab for each kind of data, then a filter',
    caption: 'A search for “tax”, its results on a tab for each kind of data, and a filter narrowing them, in the search rebuilt as a prototype with sample data.',
  },
  summary: [
    {
      label: 'The problem.',
      text: 'A search in Intuit’s data catalog returned row after row with the same name and description, and nothing on a row told them apart. To find a dataset and check it, people used six tools on average.',
    },
    {
      label: 'What I did.',
      text: 'I led 20 research sessions and wrote the specification for the rebuild: a tab for each kind of data, a result you can judge without opening it, and every filter in view. My team built the later searches to the same specification.',
    },
    {
      label: 'Why it matters.',
      text: 'On Data Map search, the first result was the right one 89.24% of the time at launch, up from 81.31%. Across the platform, search sessions that ended in a click went from 32% to 63% in two years.',
    },
  ],
  blocks: [
    { kind: 'h2', id: 'the-problem', label: 'The problem', text: '1,838,670 results for one search', nav: 'The problem', year: '' },
    {
      kind: 'p',
      text: 'Finding data was the longest phase of the projects our users ran, and the catalog served some of them far better than others. In early 2024 it reached 61% of the analysts who could use it, 13% of software developers and 5% of technical marketers. One machine-learning engineer spent three months finding 7 of the 11 attributes a model needed.',
    },
    {
      kind: 'p',
      text: 'People used six tools on average to find a dataset and check it, because no single tool held what they needed to trust a result. Inside the catalog, a search for “company status” returned 1,838,670 results, and columns named company_status from nine schemas, each with the same description, came before the first table.',
    },
    {
      kind: 'shot',
      id: 'before',
      title: 'The old search, recreated',
      alt: 'The old search results for “company status”, recreated with sample names: the Data Catalog tab with 1,838,670 results, a row of filter pills and dropdowns, and columns named company_status from six schemas, each with the same description, above the first table.',
      notes: [
        { k: 'count', pin: 'top', text: '**One search, 1,838,670 results.** Tables and columns came back in one list.' },
        { k: 'pills', text: '**Filters in pills and dropdowns.** There was no way to pick a schema, a product or a domain, and the rest sat two clicks deep.' },
        { k: 'same', text: '**One name, one description.** Nothing on a row said which company_status to use.' },
      ],
    },
    {
      kind: 'p',
      text: 'People asked the data help channel instead. Of 666 questions sent there in one year, 43% came from people who could not find the data, and 73% were answered only because a particular person knew where it was.',
    },
    {
      kind: 'p',
      text: 'In April 2024 I led twenty sessions with catalog users at their own work, with the catalog’s product manager, while the catalog’s engineers sat in. Each person walked us through a recent time they had found data at Intuit. Three findings shaped the rebuild:',
    },
    {
      kind: 'list',
      items: [
        '**Too many results looked the same.** The same name and the same description gave no way to tell which one to open.',
        '**People did not use the filters.** The useful ones were missing, and the rest were nested, hidden or named in the catalog’s terms.',
        '**Trust came from people.** People started in Slack with someone they trusted, and messaged an expert again before believing a result.',
      ],
    },

    { kind: 'h2', id: 'decision-1', label: 'Decision 1 · 2024', text: 'A tab for each kind of data', nav: 'A tab for each kind', year: '2024' },
    {
      kind: 'p',
      text: 'The old search split results two ways, Data Catalog and Data Map, and under Data Catalog it listed tables and columns together. People knew broadly what they were looking for before they searched: a table, a stream of real-time data or a data product. So I gave each kind of data its own tab, with its own count and its own filters.',
    },
    {
      kind: 'p',
      text: 'That made my own Data Map one tab among several. In 2022 I had designed it to organise data by business concept, such as a customer or an invoice, and made it the catalog’s organising idea. In Search 2.0 it sits beside the tables and streams that people query.',
    },
    {
      kind: 'clip',
      id: 'tabs',
      label: 'The same search on each tab',
      caption: 'One search for “tax”, tab by tab, each with its own count and its own kind of result. Sample data.',
    },
    {
      kind: 'chose',
      text: 'I chose a tab for each kind of data over one ranked list of everything, because people already knew which kind they wanted, and in one list the columns buried the tables. It cost the Data Map its place as the way into the catalog.',
    },
    {
      kind: 'p',
      text: 'Research in 2025, by the team I then managed, bore the choice out: people still think in the table or the stream they will query, and they searched the Data Map less than tables.',
    },

    { kind: 'h2', id: 'decision-2', label: 'Decision 2 · 2024', text: 'A result you can judge without opening it', nav: 'A result you can judge', year: '2024' },
    {
      kind: 'p',
      text: 'In every session I asked what a person needed to see to choose between two similar results. I capped a result at five lines and gave each one a question to answer: is it clean, which of the same-named ones is it, can I rule it out, is it still alive, and does anyone rely on it.',
    },
    {
      kind: 'shot',
      id: 'result',
      title: 'Two similar results for “tax”',
      alt: 'Two table results for “tax” from the same schema, in the rebuilt prototype with sample data. Each shows its name with maturity stars, its path, a two-line description and badges on the left, and its owning team, last refresh and queries in the last 30 days on the right.',
      notes: [
        { k: 'stars', pin: 'right', text: '**Stars beside the name.** The table’s rating against Intuit’s clean-data standard answers “is it clean?” first.' },
        { k: 'path', pin: 'right', text: '**The path under the name.** It tells same-named tables apart, and analysts trusted data-mart schemas over raw ones.' },
        { k: 'badges', pin: 'right', text: '**Badges to rule it out.** A view, a compliance restriction or an internal table can be set aside without opening it.' },
        { k: 'side', text: '**Evidence on the right.** The owning team, the last refresh and the queries in the last 30 days say who to ask, whether it is alive and whether anyone relies on it.' },
      ],
    },
    {
      kind: 'p',
      text: 'Two small rules did the rest. Labels came off, so “Last refreshed: May 17, 2024” became “Last refreshed on May 17, 2024”, which gave the width back to the name and description. And a missing signal is said, never left blank: “No queries run in the last 30 days”.',
    },
    {
      kind: 'chose',
      text: 'I chose to show the owner’s description, with one written by AI only where the owner had written none, over AI descriptions on every result, because two of the first three reviewers said descriptions written by AI felt untrustworthy, and next to the owner’s they lowered trust in AI descriptions overall.',
    },

    { kind: 'h2', id: 'decision-3', label: 'Decision 3 · 2024 to 2025', text: 'Every filter in view', nav: 'Every filter in view', year: '2024 to 2025' },
    {
      kind: 'p',
      text: 'The first piece shipped in August 2024, before the rebuild: tags I designed for each business unit, 13 in all, on 74% of the tables in the data lake. They hid 295,000 tables nobody could use from the results, and precision in the first 20 results, the share of them that were right, rose 4%.',
    },
    {
      kind: 'p',
      text: 'For the rebuild I took the filters out of their dropdowns. Every filter sits in the left column with its values in view, and the values change with the tab, the query and each other, so a few choices show quickly whether the data is there. The specification gave filters four behaviours by how many values they hold: a single value applies itself, a few stay in view, many get a search box, and nested ones are searched.',
    },
    {
      kind: 'clip',
      id: 'filters',
      label: 'Filters narrowing a search',
      caption: 'Clean tables ticked, then a schema typed into its filter, and the results narrowing each time. Sample data.',
    },
    {
      kind: 'p',
      text: 'The schema filter, with about a thousand values, got its own search box and shipped with table search on November 14, 2024. The Data Map’s folders became a filter you can type into, matching a folder at any level, and shipped with Data Map search on March 26, 2025.',
    },
    {
      kind: 'chose',
      text: 'I chose to show every filter with its values over keeping them in dropdowns, because in the sessions people did not use filters they could not see.',
    },

    { kind: 'h2', id: 'decision-4', label: 'Decision 4 · 2024 to 2025', text: 'One specification for every search', nav: 'One specification', year: '2024 to 2025' },
    {
      kind: 'p',
      text: 'Table search was the template: a tab, filters on the left, and a result with what the thing is on the left and the evidence on the right. A later search changed only the evidence its kind of data needs. I designed table search and Data Map search. In August 2024 I became the team’s manager, and a designer on my team carried Data Map search to launch.',
    },
    { kind: 'illo', id: 'searches' },
    {
      kind: 'p',
      text: 'My team built the searches that followed to the same specification. On real-time streams and on marketing attributes, the first result was the right one 99.99% of the time.',
    },
    {
      kind: 'chose',
      text: 'I chose one specification for every kind of data over designing each search on its own, so that a person who learned one tab could read the next, and my team could add a search without starting over. {{Confirm this is the option you dropped, and the reason.}}',
    },

    { kind: 'h2', id: 'the-result', text: 'The result', year: '' },
    { kind: 'illo', id: 'search-figures' },
    {
      kind: 'p',
      text: 'Rollout was a toggle in the header, so people could move between the old search and the new one while both ran. About 70% of users had made the new search their main one by September 2025, when the old one was switched off.',
    },

    { kind: 'h2', id: 'beyond-the-screen', text: 'Beyond the screen' },
    {
      kind: 'list',
      items: [
        '**The research set a year’s plan.** The group product manager called the sessions “a major contributor to our FY25 roadmap”, the plan for the fiscal year that began in August 2024.',
        '**The bigger ideas waited for the data agent.** A design workshop after the sessions ranked ideas such as an AI assistant that searches for you. I kept Search 2.0 to what search itself could fix, and the questions it could not answer, about what data means, became the work of the [data agent](/work/agentic-discovery).',
        '**An open question became Collections.** The specification left open whether people would group data with tags or with collections, after a reviewer said tags would turn subjective. That question became Collections, saved working sets of data, which my team shipped in August 2025.',
      ],
    },

    { kind: 'h2', id: 'what-was-still-missing', text: 'What was still missing' },
    {
      kind: 'list',
      items: [
        'I designed columns as results of their own, and engineering vetoed them, because one column name matches across thousands of tables. They have not come back. Of 726 questions to the help channel from January to July 2025, 48% needed a human expert, and 45% of those asked for the column definitions of a single table.',
        'Two lines on the right of the designed result were cut before launch: a table’s size, and its lineage counts, the number of tables that feed it and depend on it.',
        'When someone searched for an exact table name, results close in meaning could rank above it. The share of clicks on search results that were in the top five fell from 96% on the old search to 94% in July 2025. A fast path for exact names fixed the ranking, and the figure was 95% by January 2026.',
        'The search service cannot change a group of filter values once it is applied, so a person clears the group and picks again. I accepted that rather than ask for a custom backend.',
      ],
    },
    { kind: 'p', text: '**Looking back.** I left measurement out of the first scope, and that was my miss. We saw the dip in top-five clicks only after launch.' },
  ],
  next: {
    small: 'Next · Case study',
    title: 'From a chat assistant to a data agent',
    text: 'Our 2023 chat assistant in Intuit’s data catalog found tables but never said why, and people stopped trusting it. The data agent that followed learned to use context and to show its proof.',
    href: '/work/agentic-discovery',
  },
}
