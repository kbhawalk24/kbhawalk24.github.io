import type { QuestionPage } from './question-page'
import { TINTS } from '@/lib/tint'

// The data catalog case study, redone on 9 Dec 2026 from her hand-over in ~/Desktop/Rebuilding DDE
// (case-study-catalog-handoff.md): five questions people bring to the catalog, in the order they ask them, with a clip
// of the rebuilt prototype beside each decision. She picked opening 3 and layout 6 of the mockups.
//
// The words were cut to about half the same day, after she read the first build ("this is wayy to verbose and sounds
// excatly like an llm wrote it", then "we need to make the images larger and less text"): one short paragraph a
// decision, in her own plain first person, with "you" for the catalog's user as in her build story. A decision's clip
// has no caption. Keep it this short.
//
// The page it replaces is kept whole in catalog-data-map-lineage.ts, which the experimental pages still read.
//
// Every figure here is one the older page already carried (sources: private/source-kit.md, file 3 and file 4, and
// docs/FINDING-DATA-NARRATIVE.md for the April 2024 sessions). The clips show sample data, so no number seen in a clip
// is quoted as a fact. Seven points the sources do not settle are questions for her, kept outside the repo.
//
// The clips and the hero loop are made by private/catalog-case-study/encode.sh and hero.sh from the snippets recorded
// in the prototype project. Both start each snippet after its title card and cut the frame clear of the photograph in
// the prototype's top bar.

export const CATALOG_QUESTIONS: QuestionPage = {
  slug: 'catalog-data-map-lineage',
  href: '/work/catalog-data-map-lineage',
  title: 'Replacing a commercial catalog with Intuit’s own, 2021 to 2026',
  roleTag: 'Founding Product Designer → Principal → Design Manager',
  period: '2021–2026',
  description:
    'How Intuit’s data catalog answers the five questions people bring to it: where the data is, what is in it, whether to trust it, how to get it and how to look after it. I was its founding designer, from 2021.',
  lead:
    'A data catalog is where people at a company look up its data. Before anyone uses a table, the catalog has to tell them whether they can trust it. I was the founding designer of Intuit’s catalog, from 2021, and from August 2024 I managed the team that designs it.',
  tint: TINTS.platform2026,
  clips: '/work/catalog-data-map-lineage/clips',
  // Cut from three of the snippets, which follow one table: a search, that table's page, a request for access.
  hero: {
    name: 'hero',
    label: 'a search, a table’s page and a request for access',
    width: 1920,
    height: 1046,
    alt: 'The catalog prototype in use. A search for “tax” returns its results in stages. Then the page of one table: its description and columns, then its owners and usage. Check Access opens a drawer that checks what the person can already reach, takes a typed reason and submits the request, and the request is granted.',
    caption: 'The clips show the catalog rebuilt as a prototype, with sample data. This one searches for a table, opens its page and requests access.',
  },
  facts: [
    { label: 'Role', lines: [{ text: 'Founding designer', note: 'from 2021' }, { text: 'Principal designer', note: '2024' }, { text: 'Design manager', note: 'Aug 2024 to 2026' }] },
    { label: 'Scope', lines: [{ text: 'Intuit’s internal data catalog' }, { text: '320,000 tables' }, { text: '6,673 monthly users', note: 'Mar 2026' }] },
    { label: 'Research', lines: [{ text: 'About 20 feedback sessions', note: '2022' }, { text: 'State and edge-case maps' }, { text: 'Amplitude' }] },
    { label: 'Shipped', lines: [{ text: 'Catalog and Data Map', note: 'fiscal 2023' }, { text: 'Lineage', note: 'Dec 2023' }, { text: 'Self-service onboarding', note: 'Oct 2024' }] },
  ],
  start: [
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
    // The prototype's top bar from its left edge to the start of the search field: no profile picture is in it.
    image: {
      src: '/work/catalog-data-map-lineage/top-bar.png',
      width: 2400,
      height: 147,
      alt: 'The catalog’s top bar: its logo, then Discover, Manage, Explore and Resources, then the start of the search field.',
    },
    items: [
      { name: 'Discover', text: 'Finding and understanding data.' },
      { name: 'Manage', text: 'Your own data, its ownership, and the requests you sent and received.' },
      { name: 'Explore', text: 'The tools where you work with the data.' },
      { name: 'Resources', text: 'Help, docs and walkthroughs.' },
    ],
  },
  loop: {
    title: 'Five questions, in the order people ask them',
    text: 'The first four come from the person who needs data, the fifth from the person who owns it. Both read the same signals: owner, freshness, usage and a maturity score.',
    asks: ['The person who needs data', 'The person who owns it'],
    back: 'What an owner fixes raises the score the next person sees.',
  },
  questions: [
    {
      id: 'find-it',
      name: 'Find it',
      question: 'Where is the data I need?',
      problem: [
        'An analyst had to ask a help channel which of two nearly identical customer tables to trust. One of them had not been refreshed in over a year, and the search results did not say so.',
      ],
      decisions: [
        {
          id: 'results',
          when: '2021 to 2024',
          title: 'Five lines to choose a table',
          text: [
            'In my first year I gave tables their first signals, among them a description, an owner and trust flags. By April 2023, 96% of clicks on search results were in the top five, up from 68%, and the commercial catalog was retired. Search 2.0, my 2024 redesign, put the evidence on the result itself.',
          ],
          links: [{ text: 'Search 2.0', href: '/work/search-2' }],
          clip: {
            name: 'results',
            alt: 'Search results in the catalog prototype. The view moves in on one result: its owning team, when it was last refreshed, its columns and rows, how many queries ran against it, and how many tables sit upstream and downstream of it. Then its three-star score is pointed at and opens to list the six criteria behind it.',
          },
        },
        {
          id: 'data-map',
          when: '2022',
          title: 'One data product, every copy under it',
          text: [
            'The same concept, a customer or an invoice, lived in a batch table, a real-time stream and a marketing copy with nothing connecting them. I designed the Data Map: one data product for each concept, with an owner and every copy under it. No catalog we evaluated organised data by meaning, and it took about 20 feedback sessions to land.',
          ],
          clip: {
            name: 'data-map',
            alt: 'The page of one data product, Customer Account. Its left column lists two data lake tables, a marketing copy, a real-time entity and a Kafka topic. Each is chosen in turn and opens in the panel beside the list, while the product’s header stays.',
          },
        },
        {
          id: 'one-search',
          when: '2024',
          title: 'One search, every kind of data',
          text: [
            'Data products, tables, real-time attributes and event streams come back from one search, each on its own tab. The Data Map is one tab among them. Research by my team in 2025 found that people still think in physical objects such as tables, and searched the Data Map less.',
          ],
          clip: {
            name: 'one-search',
            alt: 'Search results for “tax”. The tabs are opened in turn: Data Map with 11 results, Tables with 5, CDC Attributes with 5 and Kafka Topics with 3. Each tab has its own filters and its own kind of result.',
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
          when: '2023',
          title: 'Lineage as a graph',
          text: [
            'I designed lineage as a graph: what feeds a table on one side, what depends on it on the other. A warning about broken data upstream also shows on search results and table headers. It launched on December 6, 2023 across about 30,000 tables and 7,000 pipelines, and by July 2024, 450 to 500 people a month used it.',
          ],
          clip: {
            name: 'lineage-graph',
            alt: 'A table’s page. Its Lineage tab opens and a graph draws: the table in the middle, the tables that feed it on the left and what depends on it on the right, two levels deep. The upstream side is collapsed and opened again, and a table’s menu offers its own lineage and a downstream impact report.',
          },
        },
        {
          id: 'lineage-table',
          when: '2024, a designer on my team',
          title: 'Lineage as a table',
          text: [
            'In 2024 I handed lineage to a designer on my team. After six user visits and a one-week sprint of seven concepts, they added a table view: every table along the way, with its health, last run and owner. An incident investigation that took about four hours came down to minutes.',
          ],
          clip: {
            name: 'lineage-table',
            alt: 'On the Lineage tab a switch changes the graph to a summary. Three cards count the tables directly upstream, the tables directly downstream and the ones that need attention. Under them, upstream and downstream tables are listed with their depth, tier, quality, health, last run and owner, and a dialog lists the two that need attention.',
          },
        },
        {
          id: 'column-quality',
          title: 'Quality on every column',
          text: [
            'Each column has a thin bar for how much of it is filled in. Point at the bar for the counts of values and blanks, the range of a number, or the split of a true-or-false column.',
          ],
          clip: {
            name: 'column-quality',
            alt: 'The columns of a table. Each has a thin bar under the heading Data profile. Pointing at the bar of a number column opens a card with its count of values and of blanks, its lowest and highest value and when it was last checked. A true-or-false column shows the share of each.',
          },
        },
      ],
    },
    {
      id: 'trust-it',
      name: 'Trust it',
      question: 'Can I trust it?',
      problem: [
        'Thousands of tables had no description, and Intuit’s clean-data standard, which rates data on five levels, was coming to the catalog.',
        'AI could write the missing descriptions, but two of the first three reviewers in my 2024 study said unverified ones could not be trusted. So AI writes one only where none exists, says so, and the owner can edit it.',
      ],
      decisions: [
        {
          id: 'maturity-score',
          when: '2023 to 2024',
          title: 'The maturity score',
          text: [
            'I designed the scorecard that put the standard on every table. A table’s score is the lowest of six criteria, and opening it shows which one holds it back. In fiscal 2024, 1,600 data products reached the third level, a result shared with the platform organisation.',
          ],
          clip: {
            name: 'maturity-score',
            alt: 'A table’s page. Its three-star score, beside the table’s name, is pointed at and opens a list of six criteria, each with its own rating: stewardship, documentation, data modeling, data quality monitoring, operational readiness and lineage. Data quality monitoring is opened and shows the one check still missing for four stars.',
          },
        },
        {
          id: 'trust-flags',
          when: '2021 to 2022',
          title: 'Trust flags',
          text: [
            'Trust flags were among the signals I added in my first year. A flag after a table’s name warns about it, marks it as no longer maintained, or endorses it. Point at a flag for the comments behind a warning, the table to use instead, or the people who vouch for it.',
          ],
          clip: {
            name: 'trust-flags',
            alt: 'A search for “nebula”. One table has an orange warning flag and a red deprecated flag after its name. Pointing at the warning opens two comments, each with who wrote it and when. The deprecated flag says the table is no longer maintained and names the table to use instead. On another table a green flag lists the three people who endorse it.',
          },
        },
      ],
    },
    {
      id: 'get-it',
      name: 'Get it',
      question: 'How do I get access to it?',
      problem: ['Access was requested by ticket, one table at a time. Data for marketing took one to two weeks to reach the store that campaigns draw on.'],
      decisions: [
        {
          id: 'check-access',
          when: 'Dec 2024 to Sep 2025, a designer on my team',
          title: 'Check access where you found it',
          text: [
            'In my April 2024 research sessions, one analyst said each new table still took two or three days to get into. A designer on my team then shipped six launches, among them one tracker for every request and rules that let an owner approve automatically. The design is the designer’s work, and I supported it as the team’s manager.',
          ],
          clip: {
            name: 'check-access',
            alt: 'On a table’s page, Check Access opens a drawer. It checks what the person can already reach, takes a typed reason and submits the request. Because the table has no sensitive columns the request is approved automatically, and it is then listed under Sent Requests with its details.',
          },
        },
        {
          id: 'sensitive-data',
          title: 'Sensitive data waits for a person',
          text: [
            'A request for restricted tax data or sensitive columns goes to the data’s steward, the person responsible for it. Stewards answer from Manage, which I designed for looking after data, with sent and received requests in one place. My team launched access to restricted tax data in May 2025.',
          ],
          clip: {
            name: 'sensitive-data',
            alt: 'A request for a table tagged 7216. The drawer says the request will go to the data steward and to expect an answer in one to three business days, and its status reads waiting for approval. Then, under Manage, Received Requests lists the requests waiting for a steward, and a different request is approved there.',
          },
        },
        {
          id: 'onboarding',
          when: '2024',
          title: 'Onboarding data for marketing',
          text: [
            'In fiscal 2023 the wait to get data into the marketing store delayed campaigns by 7 days on average. My first design kept a manual approval. The second removed the approver and proved infeasible after months of engineering. The third shipped on October 16, 2024: data that qualifies needs no approver, a ticket keeps the owner involved for the rest, and onboarding takes under 24 hours.',
          ],
          clip: {
            name: 'onboarding',
            play: 'ask',
            alt: 'From a data product’s page, a link opens a drawer for onboarding its attributes. A data source is chosen and attributes are ticked, with one highly sensitive attribute unavailable. Samples are generated to check, a purpose and a start date are entered, the request is reviewed and submitted, and a message says the data will be onboarded within 24 hours. The request then appears under Sent Requests with its status.',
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
      problem: ['Owners could not see where their tables fell short of the standard, and a table with no owner had nobody to fix it.'],
      decisions: [
        {
          id: 'fix-gaps',
          title: 'Fix the gaps, earn the star',
          text: [
            'Under Manage, My data lists what you own and the gaps that hold each score down. You fix them in place and the table moves up a star. In the product the score updates overnight. The prototype shows it at once.',
          ],
          clip: {
            name: 'fix-gaps',
            alt: 'My data, under Manage: a table of four data assets, each with a score and columns for intent, description, compliance, ownership, quality and operations, the gaps highlighted. For one asset, quality checks and then operational alerts are switched on, a message says all gaps are fixed, and its score moves from two stars to three.',
          },
        },
        {
          id: 'claim',
          when: '2021 to 2022',
          title: 'Claim what nobody owns',
          text: [
            'Claiming ownership also dates from my first year. Under Manage, a team sees the tables and schemas nobody owns and claims the ones that are theirs.',
          ],
          clip: {
            name: 'claim',
            alt: 'Claim ownership, under Manage: a list of tables and schemas with no owner. Three are ticked and claimed for a team in a dialog. The list shortens, the team’s count of claimed resources goes up by three and the count of unowned ones goes down by three.',
          },
        },
      ],
    },
  ],
  results: {
    id: 'what-changed',
    label: 'Results',
    title: 'What changed',
    text: 'By March 2026 the catalog had 6,673 monthly users across 320,000 tables, a figure many teams share. Intuit showed it on stage at AWS re:Invent 2025, Amazon’s cloud conference. How long it takes to get to data is covered on the Search 2.0 page.',
    links: [{ text: 'the Search 2.0 page', href: '/work/search-2' }],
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
  next: {
    text: 'Before Intuit I designed three TV advertising analytics products at 605, from first concept to launch.',
    label: 'Designing three TV analytics products at 605',
    href: '/work/605-tv-analytics',
  },
}
