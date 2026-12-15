import type { InlineLink } from './types'
import { CATALOG_CASE, type CasePage, type CaseView } from './catalog-case'

// The data catalog case study as option 3 (10 Dec 2026). Of layout 2 as built she wrote: "No I want full screen i
// think with then focus on behavior maybe but only when necessary". Of four full-screen options drawn on the real page
// she asked: "build option 3 from before but make the impact and decisions extremely clear". Option 3 is the
// prototype's whole screen, held still, with a close-up of the behaviour beside it only where the behaviour is too
// small to read at full screen (results, quality on every column, the maturity score, trust flags).
//
// So every decision is said the same way: what I decided, why, and the option not taken where the sources name one
// (the quicker layout for the Data Map, forcing the map on everyone, keeping the warning inside the graph, the two
// onboarding designs before the one that shipped); then, where the sources have one, what came of it, with what the
// figure measures and whose result it is. The four headline results also sit under the lead, one for each of the
// first four questions, so a reader sees them before the hero. Every figure is one the earlier versions or the
// site's other pages carry (lib/pages/leading-the-team.ts, lib/timeline-data.ts); none is read off a clip, which
// shows sample data.
//
// The full-screen pictures are made by private/catalog-case-study/full.py, from stretches where the recorder's camera
// rests on the whole screen, with the photograph in the prototype's top bar blurred in every frame it shows; the
// close-ups are layout 2's whole views (views.sh), used as they are. Facts, intro, places, the reflection and the
// next case study are layout 2's (catalog-case.ts), so the two stay in step.

/** A full-screen picture of the prototype, 1675 by 913 in the snippet's units: a clip with its poster, or a still. */
export interface FullShot {
  /** Its files in the full folder, and its card in analytics (catalog-<id>). */
  id: string
  still?: boolean
  alt: string
}

/** What came of a decision: the figure, what it measures, and whose result it is. */
export interface Impact {
  figure: string
  text: string
  whose: string
}

export interface FullDecision {
  title: string
  /** When it was decided, and whose work it was when it was not mine alone. */
  when?: string
  /** What I decided and why, with the option not taken where the sources name one. */
  text: string
  links?: InlineLink[]
  impact?: Impact
  /** The whole screen. A document (the state map) has none and keeps its own window. */
  shot?: FullShot
  /** The behaviour up close, where it is too small to read at full screen: one of layout 2's whole views. */
  close?: CaseView
  /** A document that opens full size. */
  doc?: CaseView
}

export interface FullQuestion {
  id: string
  name: string
  question: string
  problem: string[]
  decisions: string[]
}

export interface FullPage extends Omit<CasePage, 'hero' | 'questions' | 'decisions' | 'results'> {
  /** The folder of full-screen pictures. */
  full: string
  hero: { shot: FullShot; caption: string }
  /** The headline results under the lead, each with the question it answers. */
  headline: (Impact & { label: string })[]
  questions: FullQuestion[]
  decisions: Record<string, FullDecision>
  /** Where the catalog stands now, after the questions. */
  now: { title: string; text: string }
}

const C = CATALOG_CASE
const view = (id: string) => {
  const d = C.decisions[id]
  if (!d) throw new Error(`no view ${id}`)
  return d.view
}

export const CATALOG_FULL: FullPage = {
  slug: C.slug,
  href: C.href,
  title: C.title,
  description: C.description,
  crumb: C.crumb,
  lead: C.lead,
  tint: C.tint,
  views: C.views,
  full: '/work/catalog-data-map-lineage/full',
  hero: {
    shot: {
      id: 'hero',
      alt: 'The catalog prototype in use, on its whole screen: its front page, then a search for “tax” whose results arrive in stages, then the page of one table, where access is checked and, after a request, granted.',
    },
    caption: 'The catalog rebuilt as a prototype, with sample data: a search, one table’s details and a request for access.',
  },
  headline: [
    {
      label: 'Search',
      figure: '68% → 96%',
      text: 'of clicks on search results were in the top five, from April 2022 to April 2023',
      whose: 'My design; engineering built the catalog',
    },
    {
      label: 'Lineage',
      figure: '4 weeks',
      text: 'from the brief to lineage, a map of where each table’s data comes from and what depends on it, across about 30,000 tables',
      whose: 'My design',
    },
    {
      label: 'Data maturity',
      figure: '1,600',
      text: 'data products reached the third of five levels of Intuit’s clean-data standard in fiscal 2024',
      whose: 'Shared with the platform organisation',
    },
    {
      label: 'Onboarding',
      figure: 'Under 24 hours',
      text: 'to onboard data for marketing campaigns since October 2024, down from one to two weeks',
      whose: 'My design; engineering built it',
    },
  ],
  facts: C.facts,
  intro: C.intro,
  places: C.places,
  questionsLabel: C.questionsLabel,
  questions: [
    {
      id: 'find-it',
      name: 'Find it',
      question: 'Where is the data I need?',
      problem: [
        'An analyst had to ask a help channel which of two nearly identical customer tables to trust. One had not been refreshed in over a year, and the search results did not say so.',
      ],
      decisions: ['results', 'data-map', 'one-search'],
    },
    {
      id: 'understand-it',
      name: 'Understand it',
      question: 'What is in it, and where does it come from?',
      problem: ['Late in 2023, before tax season, the organisation needed to trace where data came from and what depended on it. I had four weeks.'],
      decisions: ['lineage-graph', 'lineage-table', 'column-quality'],
    },
    {
      id: 'trust-it',
      name: 'Trust it',
      question: 'Can I trust it?',
      problem: [
        'Thousands of tables had no description, and Intuit’s clean-data standard, which rates data on five levels, was coming to the catalog.',
        'AI could write the missing descriptions, but two of the first three reviewers in my 2024 study said unverified ones could not be trusted. So AI writes one only where none exists, says so, and the owner can edit it.',
      ],
      decisions: ['maturity-score', 'trust-flags'],
    },
    {
      id: 'get-it',
      name: 'Get it',
      question: 'How do I get access to it?',
      problem: ['Access was requested by ticket, one table at a time. Data for marketing took one to two weeks to reach the store that campaigns draw on.'],
      decisions: ['check-access', 'sensitive-data', 'onboarding', 'state-map'],
    },
    {
      id: 'look-after-it',
      name: 'Look after it',
      question: 'What does my data still need from me?',
      problem: ['Owners could not see where their tables fell short of the standard, and a table with no owner had nobody to fix it.'],
      decisions: ['fix-gaps', 'claim'],
    },
  ],
  decisions: {
    results: {
      title: 'Evidence on every result',
      when: '2021 to 2024',
      text: 'In my first year I gave tables their first signals, among them a description, an owner and trust flags. In fiscal 2023 the first version of the catalog, with the Data Map, replaced the commercial catalog. Search 2.0, my 2024 redesign, put that evidence on the result itself, so everything you need to choose between two similar tables is on the card.',
      links: [{ text: 'Search 2.0', href: '/work/search-2' }],
      impact: {
        figure: '68% → 96%',
        text: 'of clicks on search results were in the top five, from April 2022 to April 2023, with the first version of the catalog and the Data Map.',
        whose: 'My design; engineering built the catalog.',
      },
      shot: {
        id: 'results',
        still: true,
        alt: 'Search results for “tax” on the Tables tab, with filters on the left. Each result gives the table’s name, score, description and tags, and on the right its owner, when it was last refreshed and how much it is used.',
      },
      close: view('results'),
    },
    'data-map': {
      title: 'One data product, every copy under it',
      when: '2022',
      text: 'The same concept, a customer or an invoice, lived in a batch table, a real-time stream and a marketing copy with nothing connecting them. Keeping the warehouse, schema and table layout and adding filters would have been quicker, and no catalog we evaluated organised data by meaning. I designed the Data Map to do that: one data product for each concept, with an owner and every copy under it. It took about 20 feedback sessions to land.',
      shot: {
        id: 'data-map',
        alt: 'The page of one data product, Customer Account, with its copies listed on the left by where they live and its tables in the middle. Then one of those copies, a Kafka topic, open under the same product.',
      },
    },
    'one-search': {
      title: 'One search, every kind of data',
      when: '2024',
      text: 'Data products, tables, real-time attributes and event streams come back from one search, each kind on its own tab, and the tabs keep your query. Search 2.0 kept the Data Map as one of those tabs, beside the physical kinds of data, instead of forcing it on everyone.',
      shot: {
        id: 'one-search',
        still: true,
        alt: 'Search results for “tax” with a tab for each kind of data: Data Map, Tables, CDC Attributes and Kafka Topics, each with a count. The Data Map tab lists data products, each with where its copies live.',
      },
    },
    'lineage-graph': {
      title: 'Lineage as a graph',
      when: '2023',
      text: 'I designed lineage as a graph: what feeds a table on one side, what depends on it on the other. A warning about broken data upstream shows wherever that data appears, on search results and table headers, not only inside the graph.',
      impact: {
        figure: '4 weeks',
        text: 'from the brief to lineage across about 30,000 tables and 7,000 pipelines, launched on December 6, 2023. By July 2024, 450 to 500 people a month used it.',
        whose: 'My design.',
      },
      shot: {
        id: 'lineage-graph',
        alt: 'A table’s page. Its Lineage tab opens a graph: the table in the middle, the tables that feed it on the left and what depends on it on the right.',
      },
    },
    'lineage-table': {
      title: 'Lineage as a table',
      when: '2024, a designer on my team',
      text: 'In 2024 I handed lineage to a designer on my team. After six user visits and a one-week sprint of seven concepts, they added a table view: every table along the way, with its health, last run and owner. The graph is for exploring, and the table is for checking.',
      impact: {
        figure: 'About 4 hours → minutes',
        text: 'for an incident investigation, in tax year 2025.',
        whose: 'The lineage designer on my team.',
      },
      shot: {
        id: 'lineage-table',
        alt: 'Lineage as a table: how many assets sit upstream and downstream and how many need attention, then each table upstream and downstream with its depth, quality, health, last run and owner. Rows are collapsed and opened, and the list of assets that need attention opens.',
      },
    },
    'column-quality': {
      title: 'Quality on every column',
      text: 'Each column has a thin bar for how much of it is filled in, blue for values and grey for blanks. Pointing at it opens a card that changes with the type of data: a number column shows its range and spread, and every card says when the column was last checked.',
      shot: {
        id: 'column-quality',
        still: true,
        alt: 'A table’s page: its description and owners, and its columns, each with a thin quality bar at the right.',
      },
      close: view('column-quality'),
    },
    'maturity-score': {
      title: 'A score set by the weakest of six criteria',
      when: '2023 to 2024',
      text: 'I designed the scorecard that put the clean-data standard on every table. A table’s score is the lowest of six criteria, and opening it shows which one holds it back and what it takes to reach the next star.',
      impact: {
        figure: '1,600',
        text: 'data products reached the standard’s third level in fiscal 2024 and became discoverable.',
        whose: 'A result shared with the platform organisation.',
      },
      shot: {
        id: 'maturity-score',
        still: true,
        alt: 'A table’s page, with its maturity score, three stars, after its name.',
      },
      close: view('maturity-score'),
    },
    'trust-flags': {
      title: 'Trust flags that say who and why',
      when: '2021 to 2022',
      text: 'Trust flags were among the signals I added in my first year. A small icon after a table’s name warns about it, marks it as no longer maintained, or endorses it, and pointing at it shows who flagged it, when, and what they said.',
      shot: {
        id: 'trust-flags',
        still: true,
        alt: 'Search results for “nebula” on the Tables tab. Small icons after two tables’ names warn about them, and one is also marked as deprecated.',
      },
      close: view('trust-flags'),
    },
    'check-access': {
      title: 'Check access where you found it',
      when: 'Dec 2024 to Sep 2025, a designer on my team',
      text: 'In my April 2024 research sessions, one analyst said each new table still took two or three days to get into. A designer on my team then shipped six launches, among them one tracker for every request and rules that let an owner approve automatically. The design is the designer’s work, and I supported it as the team’s manager.',
      impact: {
        figure: '2 to 3 weeks → 3 days',
        text: 'to get access to a data stream of real-time data, after my team launched stream access in March 2025. 61% of requests are approved automatically.',
        whose: 'The access designer on my team.',
      },
      shot: {
        id: 'check-access',
        alt: 'A table’s page. Check Access is pressed and the catalog checks the reader’s access. Then, under Sent Requests, the request shows access granted, approved automatically.',
      },
    },
    'sensitive-data': {
      title: 'Sensitive data waits for a person',
      text: 'A request for a table with no sensitive columns can be approved automatically. A request for restricted tax data or sensitive columns goes to the data’s steward, the person responsible for it. Stewards answer from Manage, which I designed for looking after data. My team launched access to restricted tax data in May 2025.',
      impact: {
        figure: '9 days → 3',
        text: 'to get access to encrypted columns, once a table and its encrypted columns could be requested together, in August 2025.',
        whose: 'The access designer on my team.',
      },
      shot: {
        id: 'sensitive-data',
        alt: 'A request for access to a table with sensitive columns is submitted and waits for the data’s steward. Then the steward’s Received Requests, under Manage, where the request is approved.',
      },
    },
    onboarding: {
      title: 'No approver for data that qualifies',
      when: '2024',
      text: 'In fiscal 2023 the wait to get data into the marketing store delayed campaigns by 7 days on average. My first design kept a manual approval. Leadership asked for less friction, so the second removed the approver, and after months of engineering it proved infeasible because of access permissions and edge cases in moving the data. The third shipped: data that qualifies needs no approver, and a ticket keeps the owner involved for the rest.',
      impact: {
        figure: 'Under 24 hours',
        text: 'to onboard marketing data since October 16, 2024, down from one to two weeks. Its request and tracker became the pattern for access requests and certification.',
        whose: 'My design; engineering built it.',
      },
      shot: {
        id: 'onboarding',
        alt: 'A data product’s page, where the link to onboard its attributes to the marketing store is pressed. Then Sent Requests, where the onboarding request opens with its status.',
      },
    },
    'state-map': {
      title: 'One of my state maps for onboarding',
      text: 'Mapping every state and edge case showed that the fully automatic version could not work.',
      doc: view('state-map'),
    },
    'fix-gaps': {
      title: 'Fix the gaps, earn the star',
      text: 'Under Manage, My data lists what you own and the gaps that hold each score down. You fix them in place and the table moves up a star. In the product the score updates overnight.',
      shot: {
        id: 'fix-gaps',
        alt: 'My data, under Manage: four data assets with their scores, and the gaps that hold each one down highlighted. Then the same list after two gaps on one asset are fixed, and its score is three stars where it was two.',
      },
    },
    claim: {
      title: 'Claim what nobody owns',
      when: '2021 to 2022',
      text: 'Under Manage, a team sees the tables and schemas nobody owns and claims the ones that are theirs.',
      shot: {
        id: 'claim',
        alt: 'Claim ownership, under Manage: the team’s count of claimed resources, and a list of tables and schemas with no owner. Three are ticked and claimed for the team in a dialog, and they leave the list.',
      },
    },
  },
  now: {
    title: 'The catalog in 2026',
    text: 'By March 2026 the catalog had 6,673 monthly users across 320,000 tables, a figure many teams share. Intuit showed it on stage at AWS re:Invent 2025, Amazon’s cloud conference.',
  },
  reflection: {
    title: 'What did not go to plan',
    text: 'The Data Map organises data by meaning. Research by my team in 2025 found that people still think in physical objects such as tables, and searched the Data Map less. Retiring the commercial catalog quickly also left layout inconsistencies to fix later, and a formal usability study waited while we tested features as they shipped.',
  },
  next: C.next,
}
