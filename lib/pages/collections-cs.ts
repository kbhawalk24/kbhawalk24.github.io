/**
 * The semantic layer case study (15 Dec 2026), from her page in the rebuilt-catalog project: ~/Desktop/Rebuilding DDE/
 * public/case-study/keeps-going.html, whose words are in case-study-b-compact-draft.md there. Until that day it was the
 * Collections case study ("Collections: a context layer, before it had a name"); the slug, route and card stay
 * `collections`. She asked for it to be rewritten "either as building semantic data layer or knowledge graph", in
 * industry terms ("you can stick to industry terms and reporting facts"), gave her role as "I led the design for the UI
 * of the next stage of the data platform", asked for the engineering backend diagram to be referred to "as simplified",
 * and then: "please push the rewritten semantic layer draft as well". Rendered by components/cs-page.tsx.
 *
 * Section 4 and its figure simplify engineering's design document: signal categories only, with no weights, service
 * names or table names. Her figures and loops are drawn by her own code (components/cs-embed.tsx); the annotated
 * stills are drawn in this site's way. The top bar's photograph is blurred in the recordings and stills. Terms are
 * explained once at first use (MCP, golden dataset, contextual inquiry).
 *
 * Changed from her draft: "I designed how that feels" in the access section reads "The prototype shows how that could
 * work", because CLAUDE.md records that she supported the access work and did not design it.
 *
 * Still open, from a review of the draft that day: the trade-off behind collections-first ranking, who aggregates the
 * team's terms, the risk in agent-drafted annotations, and how catalog context reaches the editor.
 */
import SHOTS from './collections-cs-shots.json'
import type { CsPage } from './cs-types'

export const COLLECTIONS_CS: CsPage = {
  slug: 'collections',
  href: '/work/collections',
  card: 'collections',
  still: true,
  shots: SHOTS,
  title: 'A semantic context layer for Intuit’s data agent',
  description:
    'The interface to the semantic layer behind Intuit’s data agent: team-curated collections with annotations, shipped in 2025 and ranked first at retrieval, and a prototype of a team-scoped knowledge graph.',
  kicker: 'Case study · Shipped, then a prototype',
  dek: 'I led design for the interface to the semantic layer behind Intuit’s data agent: what the agent retrieves before it writes a query. Engineering’s agent had 711 active users in the 90 days before March 2026. Shipped: team-curated collections of tables with a per-asset annotation (August 2025), which the agent ranks first at retrieval (February 2026). Prototype: a team-scoped graph of business definitions and join relationships, with provenance on every join.',
  meta: [
    {
      label: 'My role',
      lines: [
        // One line since 15 Dec 2026, as on the data agent's page ("this looks juvenille", "just write one thing").
        // Until then: I set the collections strategy (from my research) / I pushed it into the roadmap (against
        // pushback) / I proposed collections as the agent's context and its access boundary / I built a working
        // prototype of that.
        { text: 'Design manager', note: 'strategy, research and the prototype of the next stage' },
      ],
    },
    {
      label: 'Team',
      lines: [
        { text: 'A designer on my team', note: 'the shipped collection screens' },
        { text: 'Engineering', note: 'the agent, its retrieval and its knowledge graph' },
      ],
    },
    { label: 'Timeline', lines: [{ text: '2023 to 2026' }] },
    {
      label: 'Status',
      lines: [
        { text: 'Annotated collections', note: 'shipped August 2025' },
        { text: 'Collections-first retrieval', note: 'live February 2026' },
        { text: 'Knowledge graph interface', note: 'prototype, April 2026' },
      ],
    },
  ],
  media: { clips: '/work/collections/cs', shots: '/work/collections/cs/shots' },
  lead: {
    id: 'hero',
    label: 'Curating a table into a collection, with an annotation',
    caption: 'Curating an asset into a collection with an annotation. The prototype uses sample data.',
    frame: [1920, 1046],
  },
  summary: [
    { label: 'Problem.', text: 'A text-to-SQL agent, one that turns a question into a database query, retrieves across the whole catalog. Without team-level semantics (which tables a team trusts, how it defines its terms, which join paths are valid) it selects tables that are plausible and wrong.' },
    { label: 'Backend.', text: 'Engineering’s agent ranks candidate tables by fusing evidence from catalog search, query history, memory and a knowledge graph derived from production traces. A table in the user’s collections carries the highest weight.' },
    { label: 'Gap.', text: 'Apart from collections, none of that context had an interface. A user could not inspect why a table was ranked, see a team’s definitions, or see the provenance of a join.' },
    { label: 'My work.', text: 'The human-facing layer. Stage 1 captures annotations at the point of curation. Stage 2 exposes a collection’s entities, definitions and relationships as a graph that people author and inspect, and the agent reads.' },
  ],
  blocks: [
    { kind: 'keynote', id: 'layers', label: 'The semantic context layer in three stages, bottom first: collections with annotations (shipped August 2025, ranked first at retrieval February 2026), a semantic layer of team definitions (concept, in the prototype), and a knowledge graph of entities and joins (concept, in the prototype).' },

    { kind: 'h2', id: 'research-basis', text: '1. Research basis: most lookups are for known data', nav: 'Research basis', year: '2023 to 2024' },
    { kind: 'p', text: 'I first saw the pattern in my 2023 research. In 2024 I ran 20 contextual inquiries, sessions at people’s desks while they worked, and a cross-team workshop. About four in five data lookups were for data the person had used before. Discovery of new data was the minority case.' },
    { kind: 'loop', id: 'b1', caption: 'Four lookups in five return to data the person already knows.' },
    { kind: 'p', text: 'The design implication was a persistent, curated set per person and per team. The first sketch already included an annotation: add a table to a list, and "maybe add context to why you are adding it to this list".' },
    { kind: 'p', text: 'The same workshop board asked: "Could Intuit Assist within playlists help?" Intuit Assist is Intuit’s AI assistant. That is agent retrieval scoped to a curated set, noted in 2024.' },
    { kind: 'h3', id: 'getting-it-on-the-roadmap', text: 'Getting it onto the roadmap' },
    { kind: 'p', text: 'From 2023 to 2025 it did not get prioritised. So I asked a designer on my team to design collections and collect user feedback on the design. I took that feedback to engineering, and it is what got collections built.' },

    { kind: 'h2', id: 'stage-1-annotations', text: '2. Stage 1, shipped: curated sets with a per-asset annotation', nav: 'Shipped: annotations', year: 'August 2025' },
    { kind: 'p', text: 'Collections launched in August 2025. A collection is a shareable set of tables. Every asset in it takes an optional free-text annotation: why it belongs in the set.' },
    {
      kind: 'shot',
      id: 'addtable',
      title: 'Adding a table, with one line of context',
      alt: 'The dialog that adds a table to a collection, redrawn with sample data: the collection it goes into, an optional Asset Context line, and one button.',
      notes: [
        { k: 'coll', text: '**Target collection.** One of the user’s collections.' },
        { k: 'ctx', text: '**Asset Context, optional.** The annotation field. This field is the part I asked for.' },
        { k: 'ok', text: '**Single step.** No second screen, so the annotation costs one sentence.' },
      ],
    },
    { kind: 'clip', id: 'why', label: 'Annotating an asset', caption: 'An asset with no annotation prompts for one.' },
    {
      kind: 'shot',
      id: 'why',
      title: 'Annotations in a collection',
      alt: 'A collection’s list of tables, redrawn with sample data: each row carries a note on what the table is for, who wrote it and when.',
      notes: [
        { k: 'note', text: '**Semantics.** What the table is used for in this team’s work.' },
        { k: 'who', text: '**Attribution.** Author and date, so a reader can judge the source.' },
        { k: 'rule', text: '**Business rules.** "Count only complete orders" is a filter an agent omits unless it is written down.' },
      ],
    },
    { kind: 'p', text: 'Both screens are redrawn with fictional data. Two weeks after launch, the analytics community had published collections as starting points for each business line.' },

    { kind: 'h2', id: 'stage-1-retrieval', text: '3. Stage 1, shipped: collections-first retrieval', nav: 'Shipped: retrieval', year: 'February 2026' },
    { kind: 'p', text: 'By early 2026 most data work had moved into code editors, with the catalog connected as an MCP tool. MCP, the Model Context Protocol, lets an agent in an editor call another system’s functions. One data scientist described the retrieval problem: "they give the AI too much context and I need it to know specifically about the tables I use."' },
    { kind: 'loop', id: 'b2', caption: 'Retrieval ran over the whole catalog on every question. Tables in the user’s collections now rank first, without being asked.' },
    {
      kind: 'list',
      items: [
        '**Usage.** 711 active users and 56,560 tool calls in the 90 days before March 2026.',
        '**Question to insight.** From 45 minutes to 4, in the team’s launch post.',
        '**Accuracy.** Search accuracy exceeded 99% on engineering’s golden dataset, a fixed set of questions with known correct tables, when the agent used a collection as its context.',
        '**Adoption.** A data science lead called it "immediately useful" and added it to the onboarding guide for a team of more than 150.',
      ],
    },
    { kind: 'p', text: 'Engineering built the tool and measured these results. Usage and time to insight describe the whole tool, not collections alone. My contribution was the curated set with an annotation field on every asset, and the request that the agent rank it first.' },
    { kind: 'p', text: 'Not measured: annotation coverage and the number of collections created. Those are the metrics the annotation field itself owns, and I do not have them.' },

    { kind: 'h2', id: 'the-backend', text: '4. The backend: evidence fusion over a knowledge graph', nav: 'The backend', year: '' },
    { kind: 'p', text: 'The agent’s backend resolves a question in three steps: classify the intent, retrieve from several sources in parallel, then fuse the evidence into one ranking of candidate tables. The figure simplifies engineering’s design.' },
    { kind: 'keynote', id: 'arch', label: 'How the agent resolves a question, simplified from engineering’s design: intent classification, then parallel retrieval of derived signals (catalog search, query history, per-user memory, a knowledge graph of themes to tables, business-unit usage, lineage) and authored signals (collections, which carry the highest weight, and feedback on answers), then evidence fusion into ranked tables and a response. Traces and feedback are promoted back into memory and the knowledge graph.' },
    { kind: 'p', text: 'Two kinds of signal feed the ranking:' },
    {
      kind: 'list',
      items: [
        '**Derived.** Catalog search scores, SQL patterns from query history, per-user memory, lineage, usage by the same business unit, and a knowledge graph that links business themes to tables. The graph is promoted from production traces, so it reflects what people actually queried.',
        '**Authored.** The user’s collections and explicit feedback on answers. Collections carry the highest weight in fusion.',
      ],
    },
    { kind: 'p', text: 'In February 2026 I proposed that a collection also hold the documents a team relies on. Engineering’s design lists that as a planned extension, bring your own context: documents, wiki pages and repositories in a collection as retrievable context, each with the annotation the user gave it.' },
    { kind: 'p', text: 'The backend had a knowledge graph and no interface to it. Collections were the only signal a person could see and edit. The design problem for the next stage follows from that:' },
    {
      kind: 'list',
      items: [
        '**Inspect.** Show which evidence ranked a table, in the answer.',
        '**Traverse.** Let a person follow entities and joins without knowing table names.',
        '**Author.** Give authored context a place to be written once and shared, because derived signals repeat whatever people did before, including their mistakes.',
      ],
    },

    { kind: 'h2', id: 'industry-parallels', text: '5. Industry parallels', nav: 'Industry parallels', year: '' },
    { kind: 'p', text: 'Other teams building data agents describe the same components: curated assets, human-authored semantics, and relationships.' },
    { kind: 'loop', id: 'b6', caption: 'Six teams, building separately, describe the same components.' },
    {
      kind: 'table',
      head: ['Who', 'What they built', 'The human-authored part', 'Closest part of collections'],
      rows: [
        ['OpenAI, in-house data agent (Jan 2026)', 'Six layers of context for a data agent used by 3,500+ employees', '"Human Annotations": curated descriptions from domain experts, with intent and known caveats', 'The annotation on every asset (shipped)'],
        ['LinkedIn, SQL Bot (Dec 2024)', 'Text to SQL inside its data science platform', 'Certified tables with descriptions from domain experts. Users add knowledge in the bot’s UI', 'Annotations written in the catalog (shipped)'],
        ['Uber, QueryGPT (Sep 2024)', 'Text to SQL with "workspaces"', 'Curated sets of tables and SQL samples for each business area, plus your own', 'A collection (shipped) and its saved queries (prototype)'],
        ['Databricks, Genie', 'A space an author sets up for one dataset', 'Plain-text instructions, curated descriptions, joins and trusted example queries', 'The collection the March 2026 plan linked to each space (planned)'],
        ['Microsoft, Fabric IQ (2025)', 'An ontology item for agents', 'Business entities, how they relate, and their rules', 'The graph of a collection (prototype)'],
        ['Snowflake, Salesforce, dbt and others, Open Semantic Interchange (Sep 2025)', 'An open standard for sharing semantic definitions', 'Meaning defined once, read by every tool', 'My proposal: carry context "wherever else the collection is referenced" (proposed)'],
      ],
    },
    { kind: 'p', text: 'This is not a claim of being first. A catalog team reached the same architecture as teams building agents at larger scale, and had the authored part in production by August 2025.' },

    { kind: 'h2', id: 'why-the-catalog', text: '6. Why the catalog, in addition to the editor', nav: 'Why the catalog', year: 'March 2026' },
    { kind: 'p', text: 'In March 2026 our researcher asked people whether they wanted an agent inside the catalog as well. Ten of 14 chose the editor, and the agent stayed there. I still pushed for a thread in the catalog, because the editor left four needs unmet:' },
    {
      kind: 'list',
      items: [
        '**Resuming after an access request.** A question blocked on access had no way to resume. People built workarounds, such as an instruction in a project’s init file telling the agent to check whether a pending request had been approved.',
        '**Tracking access against the work.** The editor has no record that links an access request to the project and thread that raised it.',
        '**Tool proficiency.** Not everyone who needs data was fluent with an agent in a code editor at that point.',
        '**Evidence beside the answer.** People in non-technical roles, such as marketing and finance, preferred to read the evidence side by side with the answer. A chat transcript gives it in sequence.',
      ],
    },
    { kind: 'p', text: 'The first two are state problems: a request, its approval and the question that depends on it have to persist somewhere outside a chat session. The catalog already holds identity, access grants and the assets themselves, so it is where that state can live. The last two are surface problems: a page can show a table, its annotation and a join next to the answer, and it needs no setup.' },
    { kind: 'p', text: 'So the two surfaces have different jobs. The editor is where analysis runs. The catalog is where context is authored and inspected, where access is tracked, and where a blocked question waits.' },
    { kind: 'loop', id: 'b4', caption: 'A correction made in an editor chat stays in one person’s session. A correction made in a collection is shared.' },
    { kind: 'p', text: 'A data science lead stated the requirement: "when I fix something, everyone on my team should benefit from that correction."' },
    { kind: 'p', text: 'One question, end to end, in the prototype (a concept, fictional data). It starts inside a collection. The table it needs is outside it.' },
    { kind: 'clip', id: 'flow', label: 'One question, end to end', caption: 'The agent reports that the collection lacks the table and searches the full catalog. I open the table and add it to the collection with an annotation. The new relationship appears on the graph. The same thread files the access request. Later, Home shows it was approved and answered.' },
    { kind: 'keynote', id: 'screenvs', label: 'One question at four moments, in a code editor and on the catalog’s screen.' },

    { kind: 'h2', id: 'stage-2-prototype', text: '7. Stage 2, prototype: a team-scoped relationship graph', nav: 'Prototype: the graph', year: 'April 2026' },
    { kind: 'p', text: 'I built the next stage in April 2026 as a working prototype of the catalog, with fictional data, to propose it. Some users had seen an earlier version of these collection screens designed by my team. This version was not tested with users. Every part below is a concept unless marked shipped.' },
    { kind: 'p', text: 'It is a different structure from engineering’s knowledge graph. Theirs is derived from production traces and shared across the organisation. This one is authored by a team and scoped to its collection.' },
    { kind: 'p', text: 'The sections follow the structure of a knowledge graph: entities, semantics, relationships. Then retrieval, and access control.' },
    { kind: 'h3', id: 'entities', text: 'Entities: tables, queries and documents share one curation flow' },
    { kind: 'p', text: 'A team’s semantics are not only in its tables. They are in the queries it runs every week and the documents it treats as reference. The same dialog, with the same annotation field, takes a query or a document. In research, people called seeing how others queried a table "the most valuable part".' },
    {
      kind: 'clip',
      id: 'add-query',
      label: 'A query goes in the same way',
      caption: 'From a table’s Queries tab, into the collection, with the reason above the SQL.',
    },
    {
      kind: 'shot',
      id: 'addquery',
      title: 'A query goes in with its reason',
      alt: 'The same dialog adding a saved query to a collection in the prototype: the query, one line on why this one, and the same button.',
      notes: [
        { k: 'asset', text: '**A saved query.** Added from the table’s Queries tab, where people already find each other’s SQL.' },
        { k: 'ctx', text: '**Why this one.** The line that tells a new teammate, and the agent, which query to copy.' },
        { k: 'ok', text: '**Same action.** The control is unchanged from adding a table.' },
      ],
    },
    {
      kind: 'shot',
      id: 'queries',
      title: 'The team’s queries, in the collection',
      alt: 'A collection’s Queries tab in the prototype: each query with its note above the SQL, who added it and how many times it has run, a bar that uses the selected queries in the chat, and a button to save a query.',
      notes: [
        { k: 'tab', text: '**Beside the tables.** Queries are part of the collection, not a separate tool.', pin: 'top' },
        { k: 'sql', text: '**The SQL and its reason.** The note sits above the query it explains.' },
        { k: 'by', text: '**Attribution.** The person who added it.', pin: 'top' },
        { k: 'runs', text: '**Usage.** Run count, as a trust signal.', pin: 'top' },
        { k: 'ask', text: '**Use it in the chat.** Select a query and the agent starts from it.' },
        { k: 'save', text: '**Add your own.** With the same optional line.' },
      ],
    },
    { kind: 'clip', id: 'add-doc', label: 'A document goes in the same way', caption: 'A name and one line on why the team works from it.' },
    {
      kind: 'shot',
      id: 'docs',
      title: 'The documents the team works from',
      alt: 'A collection’s Docs tab in the prototype: wiki pages, dashboards and runbooks, each with a line on why the team works from it, who added it and when, and a button to add a document.',
      notes: [
        { k: 'tab', text: '**Docs, in the same collection.** Wiki pages, dashboards and runbooks the team already uses.', pin: 'top' },
        { k: 'ctx', text: '**Why the team works from it.** "Our numbers have to match it" is a rule no table description holds.' },
        { k: 'who', text: '**Attribution.** Author and date.', pin: 'top' },
        { k: 'add', text: '**Add a document.** A link, a name and the same line of context.', pin: 'top' },
      ],
    },
    { kind: 'h3', id: 'semantics', text: 'Semantics: annotations aggregate into a team-scoped semantic layer' },
    { kind: 'p', text: 'Annotations on tables, queries and documents aggregate into the team’s term definitions. Nobody authors this page directly.' },
    {
      kind: 'clip',
      id: 'team-context',
      label: 'The team’s context grows',
      caption: 'Two tables go in with one note. The Team context tab gains a term, and shows what it stands on.',
    },
    {
      kind: 'shot',
      id: 'teamctx',
      title: 'Team context, built from the notes',
      alt: 'A collection’s Team context tab in the prototype: a list of the team’s terms, what the team means by each, and the table, query and document each one stands on.',
      notes: [
        { k: 'tab', text: '**A tab, not a project.** It sits next to Assets, Queries and Docs.', pin: 'top' },
        { k: 'lede', text: '**Where it comes from.** A count of the notes it is built from.' },
        { k: 'term', text: '**What the team means.** In the team’s words, not the owner’s.' },
        { k: 'src', text: '**What it stands on.** A table, a query and a doc. Each opens the source and its note.', pin: 'right' },
        { k: 'rule', text: '**The rule an agent would miss.** Refunds do not count as orders here.' },
        { k: 'fresh', text: '**It grew a minute ago.** Two tables went in with a note, and a new term appeared.' },
      ],
    },
    { kind: 'p', text: 'This is a semantic layer built bottom-up. No central team models the whole company first. Two teams can define "order" differently, and each definition is valid within its own collection.' },
    { kind: 'loop', id: 'b3', caption: 'Two teams, one term. Each definition is valid within its own collection.' },
    { kind: 'h3', id: 'relationships', text: 'Relationships: provenance on every join' },
    { kind: 'p', text: 'The Graph tab renders a collection as an entity-relationship graph. Each table appears under its business name (Filer, Tax return, Order) and each edge is a join.' },
    { kind: 'p', text: 'Every edge carries its provenance:' },
    {
      kind: 'list',
      items: [
        '**Observed.** The join appears in queries the team runs. The edge shows the run count and who ran them.',
        '**Declared.** A key set by the table’s owner.',
        '**Inferred.** Proposed by the agent and never run. The edge is dashed, and the agent does not use it in a query.',
      ],
    },
    { kind: 'p', text: 'Selecting an edge shows the join condition and its cardinality.' },
    { kind: 'chose', text: 'I chose to render an inferred join as unverified over hiding it or treating it as valid. A wrong join returns a wrong number with no error.' },
    { kind: 'p', text: 'With definitions, queries and edges in one structure, the agent can resolve a team’s term to a table, traverse to the join it needs, and cite each step.' },
    { kind: 'h3', id: 'retrieval', text: 'Retrieval: context selected from the screen' },
    { kind: 'p', text: 'In an editor chat, a user supplies context by typing a fully qualified table name or pasting a path. That requires knowing the name.' },
    { kind: 'p', text: 'The catalog already holds the user’s current context: the table, the column, the collection. Any asset on screen can be attached to the question. Select rows in a collection’s lists or in search results, then "Add to chat" from the bar above them.' },
    {
      kind: 'clip',
      id: 'add-ctx',
      label: 'Context, added from the screen',
      caption: 'Select two tables, add them to the chat, switch tabs, and ask a short question.',
    },
    {
      kind: 'shot',
      id: 'addctx',
      title: 'Context added from the screen',
      alt: 'A collection’s Queries tab in the prototype with the chat beside it: a bar above the list that adds the selected rows to the chat, the two tables already added, and a short question.',
      notes: [
        {
          k: 'button',
          text: '**Select, then add.** The same checkbox and bar on a collection’s lists and on search results, so you add tables and queries while you look at them, one or many at once.',
          pin: 'top',
        },
        { k: 'tray', text: '**Each one is named.** Two tables added from Assets, still there on Queries. You never type a table’s full name.' },
        { k: 'field', text: '**The question gets shorter.** It already knows which tables, so "How do these connect?" is enough.' },
        {
          k: 'scope',
          text: '**The scope stays put.** It still asks inside Filer Retention Review. What you add narrows it further. It is the same thread on the Assets, Queries and Graph tabs.',
        },
      ],
    },
    { kind: 'chose', text: 'I chose one thread per collection, in the same place on every tab, over two chats. My first version had two: the side chat on the lists and a second one beside the graph, each with its own history. Switching tabs swapped one for the other. Now the tab changes and the thread stays.' },
    { kind: 'h3', id: 'explainability', text: 'Explainability: the annotation as evidence' },
    { kind: 'p', text: 'When the agent answers inside a collection, annotations are part of its evidence. "Why this table" lists the team’s annotation with the other evidence: a dashboard that uses the table, the closest saved query, a declared join. For a table outside the collection it states that the team has no annotation.' },
    { kind: 'clip', id: 'proof', label: 'Why this table', caption: 'One line of evidence on the answer. "Why this table" opens the rest: dashboards, the closest query, the join.' },
    {
      kind: 'shot',
      id: 'proof',
      title: 'One line of evidence, opened',
      alt: 'An answer from the agent in the prototype with its proof opened: one line of the strongest proof, then the dashboard, the closest query, the join and whether the team has a note.',
      notes: [
        { k: 'proof', text: '**One line, the strongest evidence.** Here it is weak, and it says so: no dashboard your team uses.' },
        { k: 'more', text: '**The remaining evidence, on request.** Dashboard, closest query, join, and whether your team has a note on it.' },
        { k: 'why', text: '**Evidence on request.** "Why this table" opens it. "Hide proof" closes it.' },
      ],
    },
    { kind: 'h3', id: 'access-control', text: 'Access control: the collection as the boundary' },
    { kind: 'p', text: 'The March 2026 plan linked each collection to the project that governs access, and to a query space of its own. The prototype shows how that could work:' },
    {
      kind: 'list',
      items: [
        '**Members are approved once.** Everyone on the project sees the collection and can query its tables right away. Nobody asks table by table.',
        '**New tables come in bulk.** Add tables to a collection: the ones you can already use go in at once. The rest go to the data steward as one request. The reason you give goes in as the annotation.',
      ],
    },
    { kind: 'loop', id: 'b5', caption: 'Seeing is not querying. Anyone can find and read a public collection. Querying it needs membership.' },
    { kind: 'chose', text: 'I chose to keep who can see a collection separate from who can query it. A public collection should show everyone what data exists, without giving anyone access they didn’t get.' },
    {
      kind: 'clip',
      id: 'access',
      label: 'Tables go in together',
      caption: 'The ones you can use go in now. The rest go to the data steward as one request.',
    },
    {
      kind: 'shot',
      id: 'access',
      title: 'Adding tables to a collection',
      alt: 'The dialog that adds several tables to a collection in the prototype: the project that grants access, tables marked ready or locked, one request for the locked ones, and one optional line of why.',
      notes: [
        { k: 'project', text: '**Access comes with the collection.** One line says which project grants it and how many people can query.' },
        { k: 'ready', text: '**Tables you can use go in now.** No request, no wait.', pin: 'right' },
        { k: 'lock', text: '**The rest are marked before you commit.** You see what needs access while you choose.', pin: 'right' },
        { k: 'sum', text: '**One request, not four.** The locked tables go to the data steward together.' },
        { k: 'why', text: '**The reason travels with them.** One optional line becomes the note on every table you add.' },
        { k: 'ok', text: '**One step to finish.** The button says how many tables go in.' },
      ],
    },
    { kind: 'p', text: 'When a table is still locked, the agent answers what it can and names the gap.' },
    {
      kind: 'clip',
      id: 'finish',
      label: 'Finish the job',
      caption: 'A locked table. The agent answers what it can, sends the request with you, and finishes the same thread when access lands.',
    },
    {
      kind: 'shot',
      id: 'locked',
      title: 'A locked table, in a collection',
      alt: 'An answer from the agent in the prototype, asked inside a collection, where one table is locked: a partial answer, the table that blocks the rest, and two ways to go on.',
      notes: [
        { k: 'scope', text: '**It starts where you work.** The question is asked inside your team’s collection, so it looks there first.' },
        { k: 'partial', text: '**A partial answer, said plainly.** What it could count, and what it could not.' },
        { k: 'gap', text: '**The gap is named.** Which table blocks the rest, who approves it, and the usual wait.' },
        { k: 'finish', text: '**The agent can keep going.** It sends the request with you and finishes this thread when access lands.' },
        { k: 'take', text: '**Or you take it.** You get the query, the owner and everything it had.', pin: 'right' },
      ],
    },
    { kind: 'h3', id: 'persistence', text: 'Persistence: a thread resumes when access is granted' },
    { kind: 'p', text: 'A thread belongs to its collection, and its state persists with it. If access is pending when the user leaves, the thread holds the question. When access is granted, the agent completes that question and takes no other action. This replaces the init-file workaround described in section 6.' },
    { kind: 'keynote', id: 'thread', label: 'One thread over two days: the question, the request for access, the approval, and the answer finished in the same thread.' },
    { kind: 'h3', id: 'limits', text: 'Limits of the prototype' },
    {
      kind: 'list',
      items: [
        '**Not connected to the backend graph.** The prototype does not define how a team’s authored graph feeds engineering’s derived one.',
        '**Thread placement is not validated.** The reasons for a thread in the catalog (section 6) come from observed workarounds and stated preferences. The prototype’s version of it was not tested.',
        '**Team scope only.** Each graph belongs to one collection. There is no entity resolution across teams.',
        '**Table-level edges.** No column-level relationships. Lineage is a separate view.',
        '**No correction flow.** An inferred edge is marked and excluded from queries, but there is no step for a person to confirm or reject it, so it stays excluded. There is also no step to flag an annotation that is stale or wrong.',
        '**Not evaluated.** The results in section 3 measure retrieval with a collection as a set. Nothing yet measures retrieval over the edges.',
      ],
    },

    { kind: 'h2', id: 'where-things-stood', text: 'Where things stood when I left', nav: 'Where things stood' },
    { kind: 'p', text: 'Three of the nine parts were shipped or live. The rest were planned, proposed or concept.' },
    {
      kind: 'table',
      head: ['Part', 'Status'],
      rows: [
        ['Collections, shared publicly', 'Shipped, Aug 2025'],
        ['An optional annotation on every asset: why it is here', 'Shipped, Aug 2025'],
        ['The agent in the editor ranks your collections first', 'Live by Feb 2026'],
        ['Collections linked to access and a query space', 'Planned, Mar 2026. In progress when I left'],
        ['Queries and documents with the same annotation, and the Team context tab', 'Concept, in the prototype'],
        ['Docs linked to a collection, so context travels with it', 'Proposed by me, Feb 2026'],
        ['Others can add; shared and derived collections', 'Planned'],
        ['Queries saved in a collection, the annotation as evidence', 'Concept, in the prototype'],
        ['The graph of a collection, with provenance on each edge', 'Concept, in the prototype'],
      ],
    },
    { kind: 'p', text: 'In February 2026 I suggested that a collection hold "datasets you add to it, documentation that you care about", learn relationships from the queries people run, and build the context from there. Datasets, documents, the relationships between them and the context on top: a knowledge graph scoped to, and maintained by, the team that uses it.' },

    { kind: 'h2', id: 'how-i-built-the-prototype', text: 'How I built the prototype, and how I checked it', nav: 'How I built the prototype' },
    { kind: 'p', text: 'The prototype is a rebuild of the catalog with fictional data. I built it by directing an AI coding assistant, one reference at a time. The assistant wrote the code. I set the references, the limits and the bar, and I decided what stayed. Most of my corrections were subtractions.' },
    { kind: 'h3', id: 'the-reviewer', text: 'A rubric-based visual reviewer' },
    { kind: 'p', text: 'I could not look at every page after every change. So I wrote a reviewer agent with a rubric: alignment, spacing, type, hierarchy, contrast, components and states. It scores a page from screenshots and measured styles, and fails it until it meets the bar.' },
    { kind: 'keynote', id: 'reviewer', label: 'The reviewer’s loop of build, capture, score and fix, and one page’s scores over two rounds.' },
    { kind: 'chose', text: 'I chose a reviewer that may not touch content over one that could suggest anything, because an AI reviewer left free adds things. Content is my call. The reviewer judges how things are sized, spaced and aligned.' },
    { kind: 'p', text: 'Automated review catches inconsistency. It does not catch "this feels cluttered". I still reviewed every page with my own eyes.' },

    { kind: 'h2', id: 'what-i-would-test-first', text: 'What I would test first', nav: 'What I would test first' },
    { kind: 'p', text: 'Annotation rate when the agent drafts the annotation. The workshop’s first concern was authoring effort. If the agent drafts the annotation from the user’s question and the user only edits it, the cost per annotation drops to seconds. The test is whether that raises coverage without lowering quality.' },

    { kind: 'h2', id: 'sources', text: 'Sources' },
    {
      kind: 'list',
      items: [
        'OpenAI, [Inside OpenAI’s in-house data agent](https://openai.com/index/inside-our-in-house-data-agent/), Jan 29, 2026.',
        'LinkedIn Engineering, [Practical text-to-SQL for data analytics](https://www.linkedin.com/blog/engineering/ai/practical-text-to-sql-for-data-analytics), Dec 9, 2024.',
        'Uber Engineering, [QueryGPT: natural language to SQL using generative AI](https://www.uber.com/blog/query-gpt/), Sep 19, 2024.',
        'Databricks, [Genie documentation](https://docs.databricks.com/aws/en/genie/).',
        'Microsoft, [Introducing Microsoft Fabric IQ](https://blog.fabric.microsoft.com/en-US/blog/from-data-platform-to-intelligence-platform-introducing-microsoft-fabric-iq/).',
        'Salesforce, [The agentic future demands an open semantic layer](https://www.salesforce.com/blog/agentic-future-demands-open-semantic-layer/), Sep 23, 2025.',
      ],
    },
  ],
  next: {
    small: 'Back to · Case study · Shipped',
    title: 'The agent had the answer. It couldn’t prove it.',
    text: 'An answer is not an answer until you can check it. Rules, context, evals and trust signals. 0 of 4 test sets passed before, 3 of 4 after.',
    href: '/work/agentic-discovery',
  },
}
