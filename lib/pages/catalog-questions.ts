import type { QuestionPage } from './question-page'
import { TINTS } from '@/lib/tint'

// The data catalog case study, redone on 9 Dec 2026 from her hand-over in ~/Desktop/Rebuilding DDE
// (case-study-catalog-handoff.md): five questions people bring to the catalog, in the order they ask them, with a clip
// of the rebuilt prototype beside each decision. She picked opening 3 and layout 6 of the mockups.
//
// The page it replaces is kept whole in catalog-data-map-lineage.ts, which the experimental pages still read.
//
// Every figure here is one the older page already carried (sources: private/source-kit.md, file 3 and file 4, and
// docs/FINDING-DATA-NARRATIVE.md for the April 2024 sessions). The clips show sample data, so no number seen in a clip
// is quoted as a fact. Seven points the sources do not settle are
// questions for her, kept outside the repo.
//
// The clips are encoded by private/catalog-case-study/encode.sh from the snippets recorded in the prototype project.
// Until those are recorded again, each opens on a title card and its full-page frames show a photograph in the
// prototype's top bar: the page must not go live with them.

export const CATALOG_QUESTIONS: QuestionPage = {
  slug: 'catalog-data-map-lineage',
  href: '/work/catalog-data-map-lineage',
  title: 'Replacing a commercial catalog with Intuit’s own, 2021 to 2026',
  roleTag: 'Founding Product Designer → Principal → Design Manager',
  period: '2021–2026',
  description:
    'How Intuit’s data catalog answers the five questions people bring to it: where the data is, what is in it, whether to trust it, how to get it and how to look after it. I was its founding designer, from 2021.',
  lead:
    'A data catalog is where people at a company look up the data it holds. It has one job: to answer “can I trust this data?” before someone uses it. I was the founding designer of Intuit’s catalog, from 2021. This page follows the five questions people bring to it. Each clip is the product answering one of them, rebuilt as a prototype with sample data.',
  tint: TINTS.platform2026,
  clips: '/work/catalog-data-map-lineage/clips',
  facts: [
    { label: 'Role', lines: [{ text: 'Founding designer', note: 'from 2021' }, { text: 'Principal designer', note: '2024' }, { text: 'Design manager', note: 'Aug 2024 to 2026' }] },
    { label: 'Scope', lines: [{ text: 'Intuit’s internal data catalog' }, { text: '320,000 tables' }, { text: '6,673 monthly users', note: 'Mar 2026' }] },
    { label: 'Research', lines: [{ text: 'About 20 feedback sessions', note: '2022' }, { text: 'State and edge-case maps' }, { text: 'Amplitude' }] },
    { label: 'Shipped', lines: [{ text: 'Catalog and Data Map', note: 'fiscal 2023' }, { text: 'Lineage', note: 'Dec 2023' }, { text: 'Self-service onboarding', note: 'Oct 2024' }] },
  ],
  start: [
    {
      title: 'Who uses it',
      text: 'Analysts, data scientists and product managers come to the catalog to find data and decide whether to use it. The people who own tables come to it to look after them.',
    },
    {
      title: 'Where it started, 2021',
      text: 'I joined in June 2021 as the catalog’s first designer. It searched tables by name and said nothing about whether a table was live or stale. The mandate was to retire the commercial catalog running beside it, and nobody would switch to a tool that returned a name with nothing to judge it by.',
    },
  ],
  places: {
    title: 'Four places in the top bar',
    text: 'In the catalog’s 2.0 redesign I designed its information architecture, and a designer on my team did the interface. Everything the catalog does sits in four places.',
    // The prototype's top bar from its left edge to the start of the search field: no profile picture is in it.
    image: {
      src: '/work/catalog-data-map-lineage/top-bar.png',
      width: 2400,
      height: 147,
      alt: 'The catalog’s top bar: its logo, then Discover, Manage, Explore and Resources, then the start of the search field.',
    },
    items: [
      { name: 'Discover', text: 'Finding and understanding data, including the Data Map.' },
      { name: 'Manage', text: 'Your own data, ownership, and the requests you sent and received.' },
      { name: 'Explore', text: 'The tools where you work with the data.' },
      { name: 'Resources', text: 'Help, documentation and walkthroughs.' },
    ],
  },
  loop: {
    title: 'Five questions, in the order people ask them',
    text: 'The first four belong to the person who needs data. The fifth belongs to the person who owns it. Both read the same signals, and the rest of this page takes the questions one at a time.',
    asks: ['The person who needs data', 'The person who owns it'],
    back: 'What an owner fixes raises the score the next person sees.',
  },
  questions: [
    {
      id: 'find-it',
      name: 'Find it',
      question: 'Where is the data I need?',
      problem: [
        'One analyst had to ask in a help channel which of two nearly identical customer tables to trust. One of the two had not been refreshed in over a year, and nothing in the search results said so.',
      ],
      decisions: [
        {
          id: 'results',
          when: '2021 to 2024',
          title: 'Enough on every result to choose without opening it',
          text: [
            'In my first year I added the signals a person needs to judge a table without asking anyone, among them a description, an owner, and flags that warn about a table or vouch for it. By April 2023, 96% of searches had a click in the top five results, up from 68% a year earlier, and the commercial catalog was retired.',
            'When I redesigned search in 2024, I put the evidence on the result itself: who owns the table, when it was last refreshed, how big it is, how many people query it and what it is connected to. A person can rule a table out from the list. That redesign has its own page, Search 2.0.',
          ],
          links: [{ text: 'Search 2.0', href: '/work/search-2' }],
          clip: {
            name: 'results',
            alt: 'Search results in the catalog prototype. The view moves in on one result: its owning team, when it was last refreshed, its columns and rows, how many queries ran against it, and how many tables sit upstream and downstream of it. Then its three-star score is pointed at and opens to list the six criteria behind it.',
            caption: 'Results for a search. Each one carries its owning team, last refresh, size, queries and connections.',
          },
        },
        {
          id: 'data-map',
          when: '2022',
          title: 'One entry for each data product, with every copy under it',
          text: [
            'The same business concept, a customer or an invoice, existed as a batch table, a real-time stream and a copy for marketing, with nothing connecting them. I designed the Data Map: one data product, with an owner, and every physical copy listed beneath it.',
            'No catalog we evaluated organised data by meaning, and keeping the layout of warehouse, schema and table would have been quicker. Reworking the home page, browsing, search, results and detail pages around the data product took about 20 feedback sessions to land.',
          ],
          clip: {
            name: 'data-map',
            alt: 'The page of one data product, Customer Account. Its left column lists two data lake tables, a marketing copy, a real-time entity and a Kafka topic. Each is chosen in turn and opens in the panel beside the list, while the product’s header stays.',
            caption: 'One data product. Its lake tables, its real-time entity and its Kafka topic are listed on the left, and each opens without leaving the product.',
          },
        },
        {
          id: 'one-search',
          when: '2024',
          title: 'One search for every kind of data',
          text: [
            'Data products, tables, real-time attributes and streams of events come back from one search, each kind on its own tab. The redesign kept the Data Map as one tab beside the physical kinds instead of forcing it on everyone.',
            'Research in 2025, by the team I then managed, found that people still think in physical objects and searched the map less than tables.',
          ],
          clip: {
            name: 'one-search',
            alt: 'Search results for “tax”. The tabs are opened in turn: Data Map with 11 results, Tables with 5, CDC Attributes with 5 and Kafka Topics with 3. Each tab has its own filters and its own kind of result.',
            caption: 'One search for “tax”. Each kind of data has its own tab, with its own filters and its own kind of result.',
          },
        },
      ],
    },
    {
      id: 'understand-it',
      name: 'Understand it',
      question: 'What is in it, and where does it come from?',
      lines: ['What is in it, and', 'where does it come from?'],
      problem: [
        'Once a person has found a table, they need to know what is in it and where its data comes from. Late in 2023, before tax season, the organisation needed to trace where data came from and what depended on it, and I had four weeks.',
      ],
      decisions: [
        {
          id: 'lineage-graph',
          when: '2023',
          title: 'Where a table comes from, drawn as a graph',
          text: [
            'I designed lineage as a graph: what feeds a table on one side, what depends on it on the other, and an impact report to download. The warning about broken data upstream also appears on search results and table headers, so it reaches people who never open the graph.',
            'It launched on December 6, 2023, covering about 30,000 tables and the 7,000 pipelines that move data between them. By July 2024, 450 to 500 people a month were using it.',
          ],
          clip: {
            name: 'lineage-graph',
            alt: 'A table’s page. Its Lineage tab opens and a graph draws: the table in the middle, the tables that feed it on the left and what depends on it on the right, two levels deep. The upstream side is collapsed and opened again, and a table’s menu offers its own lineage and a downstream impact report.',
            caption: 'A table’s lineage: what feeds it on the left, what depends on it on the right.',
          },
        },
        {
          id: 'lineage-table',
          when: 'From 2024, a designer on my team',
          title: 'The same lineage as a table, for tracing a fault',
          text: [
            'In 2024 I handed lineage to a second designer, who was on the team I managed from that August. After six visits with users and a one-week sprint of seven concepts, the designer added a summary: the same lineage as a list, with the health, last run and owner of every table along the way.',
            'An incident investigation that took about four hours came down to minutes. The graph is for exploring. The table is for checking.',
          ],
          clip: {
            name: 'lineage-table',
            alt: 'On the Lineage tab a switch changes the graph to a summary. Three cards count the tables directly upstream, the tables directly downstream and the ones that need attention. Under them, upstream and downstream tables are listed with their depth, tier, quality, health, last run and owner, and a dialog lists the two that need attention.',
            caption: 'One switch changes the graph into a table: every table upstream and downstream, with its health, last run and owner.',
          },
        },
        {
          id: 'column-quality',
          title: 'The quality of each column, on the column',
          text: [
            'A column’s name does not say whether its values can be relied on. In a table’s list of columns, each one has a thin bar for how much of it is filled in. Pointing at the bar opens the numbers behind it: how many values and how many blanks, the range for a number, and the split for a column that is true or false.',
          ],
          clip: {
            name: 'column-quality',
            alt: 'The columns of a table. Each has a thin bar under the heading Data profile. Pointing at the bar of a number column opens a card with its count of values and of blanks, its lowest and highest value and when it was last checked. A true-or-false column shows the share of each.',
            caption: 'The columns of a table. Each has one bar, and pointing at it shows the numbers behind it.',
          },
        },
      ],
    },
    {
      id: 'trust-it',
      name: 'Trust it',
      question: 'Can I trust it?',
      problem: [
        'Thousands of tables had no description, and Intuit’s clean-data standard, which rates data on five levels, was arriving in the catalog.',
        'AI could write the missing descriptions, but two of the first three reviewers in my 2024 study said unverified ones could not be trusted. So AI writes a description only where none exists and says so, and the table’s owner can edit it in place.',
      ],
      decisions: [
        {
          id: 'maturity-score',
          when: '2023 to 2024',
          title: 'One score, and what is holding it back',
          text: [
            'I designed the maturity scorecard that put the standard on every table. A table’s score is the lowest of six criteria, from stewardship to lineage, and opening the score names the criterion holding it back and what the next star needs.',
            'In fiscal 2024, 1,600 data products reached the third level. That result is shared with the platform organisation, which defined the standard.',
          ],
          clip: {
            name: 'maturity-score',
            alt: 'A table’s page. Its three-star score, beside the table’s name, is pointed at and opens a list of six criteria, each with its own rating: stewardship, documentation, data modeling, data quality monitoring, operational readiness and lineage. Data quality monitoring is opened and shows the one check still missing for four stars.',
            caption: 'A table’s score, opened. The lowest of six criteria sets it, and the open one shows the check still missing for four stars.',
          },
        },
        {
          id: 'trust-flags',
          when: '2021 to 2022',
          title: 'Warnings and endorsements, beside the table’s name',
          text: [
            'Trust flags were among the signals I added in my first year, so that a person could judge a table without asking anyone. A flag sits beside a table’s name: a warning, a mark that the table is no longer maintained, or an endorsement.',
            'Pointing at a flag shows the comments behind a warning, the table to use instead, or the people who vouch for it, each with a name and a date.',
          ],
          clip: {
            name: 'trust-flags',
            alt: 'A search for “nebula”. One table has an orange warning flag and a red deprecated flag after its name. Pointing at the warning opens two comments, each with who wrote it and when. The deprecated flag says the table is no longer maintained and names the table to use instead. On another table a green flag lists the three people who endorse it.',
            caption: 'Three kinds of flag after a table’s name: a warning, deprecated and endorsed. Each opens to show who said so, and when.',
          },
        },
      ],
    },
    {
      id: 'get-it',
      name: 'Get it',
      question: 'How do I get access to it?',
      problem: [
        'Finding the right table did not mean a person could use it. Access was requested by ticket, one table at a time, and data meant for marketing took one to two weeks to reach the store that campaigns draw on.',
      ],
      decisions: [
        {
          id: 'check-access',
          when: '2023, then a designer on my team',
          title: 'Access is requested on the table’s own page',
          text: [
            'In 2023 I designed the way into access requests from the catalog, so that a person could ask for data on the page where they found it. In the twenty sessions I led with catalog users in April 2024, one analyst said each new table still took two or three days to get into, and only then could they check whether it was the right one.',
            'From 2024 a designer on my team carried access on and shipped six launches between December 2024 and September 2025, among them one tracker for every request and rules that let an owner approve requests automatically.',
          ],
          clip: {
            name: 'check-access',
            alt: 'On a table’s page, Check Access opens a drawer. It checks what the person can already reach, takes a typed reason and submits the request. Because the table has no sensitive columns the request is approved automatically, and it is then listed under Sent Requests with its details.',
            caption: 'Check Access on a table’s page. The request is sent from a drawer, approved by rule because the table has no sensitive columns, and listed under Sent Requests.',
          },
        },
        {
          id: 'sensitive-data',
          title: 'Sensitive data waits for a person',
          text: [
            'Not every request can be approved by rule. A request for restricted tax data, or for columns marked sensitive, goes to the data’s steward, the person responsible for it. Access to restricted tax data was one of my team’s six launches, in May 2025.',
            'Stewards answer from Manage, the part of the catalog I designed for looking after data, where the requests a person has sent and the ones they have received sit in one place.',
          ],
          clip: {
            name: 'sensitive-data',
            alt: 'A request for a table tagged 7216. The drawer says the request will go to the data steward and to expect an answer in one to three business days, and its status reads waiting for approval. Then, under Manage, Received Requests lists the requests waiting for a steward, and a different request is approved there.',
            caption: 'First, a request for a table tagged 7216 goes to its steward. Then a steward’s side: Received Requests under Manage, where a different request is approved.',
          },
        },
        {
          id: 'onboarding',
          when: '2024',
          title: 'Onboarding data for marketing, on the third design',
          text: [
            'Getting clean data into the marketing store took one to two weeks and several engineers, marketers and data owners. In fiscal 2023 it delayed campaigns by 7 days on average. I mapped the journey with marketers and data owners, and it took three designs.',
            'The first was a structured request with the owner’s manual approval. The second removed the approver, and after months of engineering it proved infeasible: access permissions and edge cases in how data moves got in the way. The third shipped on October 16, 2024. Data that qualifies needs no approver, a ticket keeps the owner involved for the rest, AI fills in the request, a test run checks it against a staging copy, and a page tracks it. One to two weeks became under 24 hours.',
          ],
          clip: {
            name: 'onboarding',
            play: 'ask',
            alt: 'From a data product’s page, a link opens a drawer for onboarding its attributes. A data source is chosen and attributes are ticked, with one highly sensitive attribute unavailable. Samples are generated to check, a purpose and a start date are entered, the request is reviewed and submitted, and a message says the data will be onboarded within 24 hours. The request then appears under Sent Requests with its status.',
            caption: 'The whole request in 45 seconds: choosing attributes, a sample to check, the purpose, a review, and the request’s status afterwards.',
          },
          figure: {
            id: 'state-map',
            src: '/work/catalog-data-map-lineage/state-map-2024.jpg',
            width: 3144,
            height: 858,
            alt: 'A state map of the onboarding request: checks on whether the data product is rated at least three stars, marked consumable and already onboarded, three entry points, and each step through to submission, with notes on edge cases such as the 24-hour review time.',
            caption: 'One of my state maps for onboarding. Mapping every state and edge case is what showed the fully automatic version could not work.',
          },
        },
      ],
    },
    {
      id: 'look-after-it',
      name: 'Look after it',
      question: 'What does my data still need from me?',
      lines: ['What does my data', 'still need from me?'],
      problem: [
        'The people who own data read the same signals as the people who use it, from the other side. They could not see where their tables fell short of the standard, and a table with no owner had nobody to fix it.',
      ],
      decisions: [
        {
          id: 'fix-gaps',
          title: 'An owner sees what is missing and fixes it there',
          text: [
            'Under Manage, My data lists everything a person owns and highlights the gaps that hold each score down: a missing description, quality checks not set up, alerts not configured. Each gap is fixed in place, and when the last one closes the table moves up a star.',
            'The score the next person sees is the one the owner just changed. In the product the score is recalculated overnight. The prototype shows it at once.',
          ],
          clip: {
            name: 'fix-gaps',
            alt: 'My data, under Manage: a table of four data assets, each with a score and columns for intent, description, compliance, ownership, quality and operations, the gaps highlighted. For one asset, quality checks and then operational alerts are switched on, a message says all gaps are fixed, and its score moves from two stars to three.',
            caption: 'My data, under Manage. Quality checks and alerts are switched on for one table, and its score moves from two stars to three.',
          },
        },
        {
          id: 'claim',
          when: '2021 to 2022',
          title: 'Claiming data that nobody owns',
          text: [
            'Unowned data is the start of untrusted data. Claiming ownership was among the signals I added in my first year. Under Manage, a team sees the tables and schemas that have no owner, claims the ones that are theirs, and can follow the claim like any other request.',
          ],
          clip: {
            name: 'claim',
            alt: 'Claim ownership, under Manage: a list of tables and schemas with no owner. Three are ticked and claimed for a team in a dialog. The list shortens, the team’s count of claimed resources goes up by three and the count of unowned ones goes down by three.',
            caption: 'Claim ownership, under Manage. Three unowned resources are claimed for a team, and the count of unowned data goes down.',
          },
        },
      ],
    },
  ],
  results: {
    id: 'what-changed',
    label: 'Results',
    title: 'What changed',
    text: 'By March 2026 the catalog had 6,673 monthly users across 320,000 tables, a platform figure many teams share. At AWS re:Invent 2025, Amazon’s cloud conference, Intuit showed it on stage with owners, quality rating, lineage and self-service access on one screen. Each result below names whose work it was, and the time-to-data figures are on the Search 2.0 page.',
    links: [{ text: 'the Search 2.0 page', href: '/work/search-2' }],
    head: ['When', 'What was measured', 'Change', 'Whose result'],
    rows: [
      ['Apr 2022 to Apr 2023', 'Searches with a click in the top five results', '68% → 96%', 'My design; engineering built the catalog'],
      ['Fiscal 2023', 'The commercial catalog', 'Retired', 'My design; shared with the catalog team'],
      ['Dec 6, 2023', 'Lineage, 4 weeks from the brief', 'About 30,000 tables and 7,000 pipelines', 'My design'],
      ['Jul 2024', 'Monthly users of lineage', '450–500', 'My design'],
      ['Fiscal 2024', 'Data products newly certified and discoverable', '1,600', 'Shared with the platform organisation'],
      ['Fiscal 2024', 'Monthly users of the catalog', '1,886 → 2,664', 'Shared'],
      ['Oct 16, 2024', 'Time to onboard marketing data', '1–2 weeks → under 24 hours', 'My design; engineering built it'],
    ],
  },
  next: {
    text: 'Before Intuit, the same method at a smaller company: three TV advertising analytics products designed from first concept to launch, under render and privacy constraints.',
    label: 'Designing three TV analytics products at 605',
    href: '/work/605-tv-analytics',
  },
}
