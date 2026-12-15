/**
 * The Collections case study (15 Dec 2026), from her page in the rebuilt-catalog project: ~/Desktop/Rebuilding DDE/
 * public/case-study/keeps-going.html, "Case study B", whose words are in case-study-b-compact-draft.md there. She
 * wrote: "remove the current data agent case study and keep these two separate", so this is a page of its own, next to
 * the data agent's (lib/pages/agent-cs.ts). Rendered by components/cs-page.tsx.
 *
 * Her words are kept, with these changes for the site's rules: the dek says what a collection is and whose catalog it
 * is in, Intuit Assist is explained at its first use, the summary is under the layout's "In 60 seconds" (her heading
 * reads "In 30 seconds"), and the opening caption says the prototype uses sample data. Her figures and loops are drawn
 * by her own code (components/cs-embed.tsx); the annotated stills are drawn in this site's way. The prototype's top
 * bar has a photograph of a face, which is blurred in the recordings and stills (see lib/pages/agent-cs.ts). The
 * recordings are her page's, 1920 wide.
 *
 * Still for her to confirm: "I designed how that feels" in "Access that comes with the collection" is her sentence
 * about a concept in her prototype. CLAUDE.md records that she did not design access requests and supported that
 * work, so this sentence may need her wording.
 */
import SHOTS from './collections-cs-shots.json'
import type { CsPage } from './cs-types'

export const COLLECTIONS_CS: CsPage = {
  slug: 'collections',
  href: '/work/collections',
  card: 'collections',
  still: true,
  shots: SHOTS,
  // Until 15 Dec 2026: 'Collections: a context layer, before it had a name'. She asked for the semantic layer framing
  // that day; the body below is still the 14 Dec text.
  title: 'A semantic context layer for Intuit’s data agent',
  description:
    'Collections, saved sets of tables in Intuit’s data catalog, shipped in 2025 with one small ask: say why you added each table. That note is what the industry now calls human annotations, part of an agent’s context layer.',
  kicker: 'Case study · Shipped, then a concept',
  dek: 'I led design for the interface to the semantic layer behind Intuit’s data agent: what the agent reads before it writes a query. Shipped: collections, team-curated sets of tables in Intuit’s data catalog with an optional note on why each table is there (August 2025), which the agent ranks first when it searches (February 2026). Concept: queries, documents, a team’s own definitions and access on the same collection, in a working prototype.',
  meta: [
    {
      label: 'My role',
      lines: [
        // One line since 15 Dec 2026, as on the data agent's page ("this looks juvenille", "just write one thing").
        // Until then: I set the collections strategy (from my research) / I pushed it into the roadmap (against
        // pushback) / I proposed collections as the agent's context and its access boundary / I built a working
        // prototype of that.
        { text: 'Design manager', note: 'strategy, research and the prototype' },
      ],
    },
    { label: 'Team', lines: [{ text: 'A designer on my team', note: 'designed the screens' }, { text: 'Engineering', note: 'built the agent’s tool' }] },
    { label: 'Timeline', lines: [{ text: '2023 to 2026' }] },
    {
      label: 'Status',
      lines: [{ text: 'Collections, with the note', note: 'shipped August 2025' }, { text: 'The agent reads your collections first', note: 'by February 2026' }],
    },
  ],
  media: { clips: '/work/collections/cs', shots: '/work/collections/cs/shots' },
  lead: {
    id: 'hero',
    label: 'Adding a table to a collection, with one line of context',
    caption: 'Bookmark a table, pick the collection, write one line. The note is on the table’s row straight away. The prototype uses sample data.',
    frame: [1920, 1046],
  },
  summary: [
    { label: 'The problem.', text: 'Data agents could see every table in the company and knew nothing about which ones your team trusts, or why.' },
    { label: 'What I did.', text: 'I asked for one small thing: when you add a table to a collection, say why. Then I made the collection the agent’s scope.' },
    { label: 'Why it matters.', text: 'The industry now calls this a context layer. We had the human part in people’s hands by August 2025.' },
  ],
  blocks: [
    { kind: 'h2', id: 'the-bet', text: '1. The bet: people go back to the same data', nav: 'The bet', year: '2024' },
    {
      kind: 'p',
      text: 'In 2024 I ran 20 visits with people at their desks and a workshop across teams. People look for new data only about one time in five.',
    },
    { kind: 'loop', id: 'b1', caption: 'Four trips in five go back to data people already know.' },
    {
      kind: 'p',
      text: 'So I pushed for a place to keep the data you go back to. The first sketch already had the note: add a table to a list, and "maybe add context to why you are adding it to this list".',
    },
    {
      kind: 'p',
      text: 'The same board asked: "Could Intuit Assist within playlists help?" Intuit Assist is Intuit’s AI assistant. That is an agent working from a collection, written down months before the agent existed.',
    },

    { kind: 'h2', id: 'what-shipped', text: '2. What shipped: a list, and a reason on every item', nav: 'What shipped', year: 'August 2025' },
    {
      kind: 'p',
      text: 'Collections launched in August 2025. You could save tables, share a collection, and leave a note on every item saying why it was there.',
    },
    {
      kind: 'shot',
      id: 'addtable',
      title: 'Adding a table, with one line of context',
      alt: 'The dialog that adds a table to a collection, redrawn with sample data: the collection it goes into, an optional Asset Context line, and one button.',
      notes: [
        { k: 'coll', text: '**Where it goes.** One of your collections.' },
        { k: 'ctx', text: '**Asset Context, optional.** One line on why it is going in. This field is the part I asked for.' },
        { k: 'ok', text: '**One step.** No second screen, so the note costs a sentence.' },
      ],
    },
    { kind: 'clip', id: 'why', label: 'A note, in a sentence', caption: 'A table with no note asks for one. Saving it takes a sentence.' },
    {
      kind: 'shot',
      id: 'why',
      title: 'Why each table is here',
      alt: 'A collection’s list of tables, redrawn with sample data: each row carries a note on what the table is for, who wrote it and when.',
      notes: [
        { k: 'note', text: '**Meaning, in a sentence.** What the table is for in this work.' },
        { k: 'who', text: '**Who said so, and when.** A note from a colleague you know is proof you can judge.' },
        { k: 'rule', text: '**The rules people forget.** "Count only complete orders" is the kind of thing an agent gets wrong without it.' },
      ],
    },
    {
      kind: 'p',
      text: 'Both are redrawn with fictional data. Two weeks after launch, the analytics community had built public collections as starting points for each business line.',
    },

    { kind: 'h2', id: 'the-agent-read-collections', text: '3. The agent started reading collections', nav: 'The agent reads collections', year: 'Early 2026' },
    {
      kind: 'p',
      text: 'By early 2026, most data work had moved into code editors, with the catalog connected to them as a tool. One data scientist put the problem plainly: "they give the AI too much context and I need it to know specifically about the tables I use."',
    },
    { kind: 'loop', id: 'b2', caption: 'The agent searched the whole catalog every time. Now the tables in your collections rank first, without being asked.' },
    {
      kind: 'list',
      items: [
        '**Use.** 711 active users and 56,560 tool calls in the 90 days before March 2026.',
        '**Question to insight.** From 45 minutes to 4, in the team’s launch post. In 2021, finding data and getting access took 45 days.',
        '**Accuracy.** Search accuracy went over 99% when the agent used a collection as its context.',
        '**Adoption.** A data science lead called it "immediately useful" and added it to the onboarding guide for their team of more than 150.',
      ],
    },
    {
      kind: 'p',
      text: 'Engineering built the tool and ran these numbers. My part was the bet that made them possible: a team’s own list, with a reason on every item.',
    },

    { kind: 'h2', id: 'what-the-industry-calls-it', text: '4. What the industry calls it now', nav: 'What the industry calls it', year: '' },
    { kind: 'p', text: 'Leading teams reached the same answer: an agent needs human meaning, kept close to the data.' },
    { kind: 'loop', id: 'b6', caption: 'Six teams, each building alone, reached the same answer. So did a catalog team.' },
    {
      kind: 'table',
      head: ['Who', 'What they built', 'The human part', 'In collections'],
      rows: [
        [
          'OpenAI, in-house data agent (Jan 2026)',
          'Six layers of context for a data agent used by 3,500+ employees',
          '"Human Annotations": curated descriptions from domain experts, with intent and known caveats',
          'The note on every item',
        ],
        [
          'LinkedIn, SQL Bot (Dec 2024)',
          'Text to SQL inside its data science platform',
          'Certified tables with descriptions from domain experts. Users add knowledge in the bot’s UI',
          'Notes, written where you work',
        ],
        [
          'Uber, QueryGPT (Sep 2024)',
          'Text to SQL with "workspaces"',
          'Curated sets of tables and SQL samples for each business area, plus your own',
          'A collection and its saved queries',
        ],
        [
          'Databricks, Genie',
          'A space an author sets up for one dataset',
          'Plain-text instructions, curated descriptions, joins and trusted example queries',
          'The collection the March 2026 plan linked to each space',
        ],
        ['Microsoft, Fabric IQ (2025)', 'An ontology item for agents', 'Business entities, how they relate, and their rules', 'The graph of a collection'],
        [
          'Snowflake, Salesforce, dbt and others, Open Semantic Interchange (Sep 2025)',
          'An open standard for sharing semantic definitions',
          'Meaning defined once, read by every tool',
          'My proposal: carry context "wherever else the collection is referenced"',
        ],
      ],
    },
    {
      kind: 'p',
      text: 'I am not claiming we were first. A catalog team, with no AI budget for it, made the same call as teams building agents at scale, and put it in front of people early.',
    },

    { kind: 'h2', id: 'why-a-screen', text: '5. Why a screen, and not only the editor', nav: 'Why a screen', year: 'March 2026' },
    {
      kind: 'p',
      text: 'In March 2026 our researcher asked people whether they wanted an agent inside the catalog too. Ten of 14 chose the editor. So the agent stayed in the editor, and the catalog became the place where its context is seen, written and fixed.',
    },
    { kind: 'loop', id: 'b4', caption: 'In an editor, a correction lives in one person’s chat. In a collection, it is written once for everyone.' },
    { kind: 'p', text: 'A data science lead said it best: "when I fix something, everyone on my team should benefit from that correction."' },
    {
      kind: 'p',
      text: 'Here is one question, start to finish, in the prototype (a concept, fictional data). It starts inside a collection. The table it needs is somewhere else.',
    },
    {
      kind: 'clip',
      id: 'flow',
      label: 'One question, start to finish',
      caption:
        'The agent says the collection does not have it and looks across all of the catalog. I open the table, add it to the collection with one line of why, and its line draws in on the graph. The same thread asks for access. Later, Home says it was approved and answered.',
    },
    { kind: 'keynote', id: 'screenvs', label: 'One question at four moments, in a code editor and on the catalog’s screen.' },

    { kind: 'h2', id: 'where-it-was-heading', text: '6. Where it was heading, in a working prototype', nav: 'Where it was heading', year: '' },
    {
      kind: 'p',
      text: 'I built the next steps as a working prototype of the catalog, with fictional data. Each part below is a concept unless it says shipped.',
    },
    { kind: 'h3', id: 'context-on-the-screen', text: 'Context is already on the screen' },
    {
      kind: 'p',
      text: 'In a chat in a code editor, you give the agent context by typing a table’s full name or pasting a path. If you don’t know the name, you can’t ask.',
    },
    {
      kind: 'p',
      text: 'The catalog already knows what you are looking at: the table, the column, the collection. So anything it shows can go into the question in one step. Select rows in a collection’s lists or in search results, then "Add to chat" from the bar above them.',
    },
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
    {
      kind: 'chose',
      text: 'I chose one thread per collection, in the same place on every tab, over two chats. My first version had two: the side chat on the lists and a second one beside the graph, each with its own history. Switching tabs swapped one for the other. Now the tab changes and the thread stays.',
    },
    { kind: 'h3', id: 'the-note-is-proof', text: 'The note is part of the proof' },
    {
      kind: 'p',
      text: 'When the agent answers inside a collection, it reads the notes too. "Why this table" shows the team’s note next to the other proof: a dashboard that uses the table, a query someone ran, a declared join. If the table is not in the collection, it says there is no note from your team.',
    },
    {
      kind: 'clip',
      id: 'proof',
      label: 'Why this table',
      caption: 'One line of proof on the answer. "Why this table" opens the rest: dashboards, the closest query, the join.',
    },
    {
      kind: 'shot',
      id: 'proof',
      title: 'One line of proof, opened',
      alt: 'An answer from the agent in the prototype with its proof opened: one line of the strongest proof, then the dashboard, the closest query, the join and whether the team has a note.',
      notes: [
        { k: 'proof', text: '**One line, the strongest proof.** Here it is weak, and it says so: no dashboard your team uses.' },
        { k: 'more', text: '**The rest is one click away.** Dashboard, closest query, join, and whether your team has a note on it.' },
        { k: 'why', text: '**Proof is asked for, not pushed.** "Why this table" opens it. "Hide proof" closes it.' },
      ],
    },
    { kind: 'h3', id: 'tables-queries-and-docs', text: 'Tables, queries and docs go in the same way' },
    {
      kind: 'p',
      text: 'A team’s meaning is not only in its tables. It is in the queries people run every week and the documents they agree on. So the same dialog, with the same one line of context, takes a query or a document. People called seeing how others queried a table "the most valuable part". In a collection, those queries have a home.',
    },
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
        { k: 'ok', text: '**Same button.** Nothing new to learn.' },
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
        { k: 'by', text: '**Who added it.** A name you know.', pin: 'top' },
        { k: 'runs', text: '**How much it is used.** 52 runs is a query the team trusts.', pin: 'top' },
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
        { k: 'who', text: '**Who added it, and when.**', pin: 'top' },
        { k: 'add', text: '**Add a document.** A link, a name and the same line of context.', pin: 'top' },
      ],
    },
    { kind: 'h3', id: 'the-teams-semantic-layer', text: 'The notes add up to the team’s own semantic layer' },
    { kind: 'p', text: 'Each note is small. Together they say what this team means by its words. Nobody writes this page.' },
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
    {
      kind: 'p',
      text: 'This is a semantic layer built from the bottom up. No central team models the whole company first. Another team can mean something different by "order", and both are right inside their own collection.',
    },
    { kind: 'loop', id: 'b3', caption: 'Two teams, one word. Each is right inside its own collection.' },
    { kind: 'h3', id: 'access-with-the-collection', text: 'Access that comes with the collection' },
    {
      kind: 'p',
      text: 'The March 2026 plan linked each collection to the project that governs access, and to a query space of its own. I designed how that feels:',
    },
    {
      kind: 'list',
      items: [
        '**Members are approved once.** Everyone on the project sees the collection and can query its tables right away. Nobody asks table by table.',
        '**New tables come in bulk.** Add tables to a collection: the ones you can already use go in at once. The rest go to the data steward as one request. The reason you give goes in as the note.',
      ],
    },
    { kind: 'loop', id: 'b5', caption: 'Seeing is not querying. Anyone can find and read a public collection. Querying it needs membership.' },
    {
      kind: 'chose',
      text: 'I chose to keep who can see a collection separate from who can query it. A public collection should show everyone what data exists, without giving anyone access they didn’t get.',
    },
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
    { kind: 'h3', id: 'pick-up-where-you-left-off', text: 'Pick up where you left off' },
    {
      kind: 'p',
      text: 'A thread belongs to its collection. Leave while access is pending, and the thread waits. When access lands, the agent finishes the question you already asked, and nothing new.',
    },
    { kind: 'keynote', id: 'thread', label: 'One thread over two days: the question, the request for access, the approval, and the answer finished in the same thread.' },

    { kind: 'h2', id: 'where-things-stood', text: 'Where things stood when I left', nav: 'Where things stood' },
    { kind: 'p', text: 'Most of the blocks were in place.' },
    {
      kind: 'table',
      head: ['Block', 'Status'],
      rows: [
        ['Collections, shared publicly', 'Shipped, Aug 2025'],
        ['A note on every item: why it is here', 'Shipped, Aug 2025'],
        ['The agent in the editor ranks your collections first', 'Live by Feb 2026'],
        ['Collections linked to access and a query space', 'Planned, Mar 2026. In progress when I left'],
        ['Queries and documents with the same note, and the Team context tab', 'Concept, in the prototype'],
        ['Docs linked to a collection, so context travels with it', 'Proposed by me, Feb 2026'],
        ['Others can add; shared and derived collections', 'Planned'],
        ['Queries saved in a collection, the note as proof', 'Concept, in the prototype'],
      ],
    },
    {
      kind: 'p',
      text: 'The last proposal was the one the industry later named. In February 2026 I suggested that a collection hold "datasets you add to it, documentation that you care about", learn relationships from the queries people run, and build the context from there. That is a context layer, owned by the team that uses it.',
    },

    { kind: 'h2', id: 'how-i-built-the-prototype', text: 'How I built the prototype, and how I checked it', nav: 'How I built the prototype' },
    {
      kind: 'p',
      text: 'The prototype is a rebuild of the catalog with fictional data. I built it by directing an AI coding assistant, one reference at a time. The assistant wrote the code. I set the references, the limits and the bar, and I decided what stayed. Most of my corrections were subtractions.',
    },
    { kind: 'h3', id: 'the-reviewer', text: 'The reviewer is an eval I wrote' },
    {
      kind: 'p',
      text: 'I could not look at every page after every change. So I wrote a reviewer agent with a rubric: alignment, spacing, type, hierarchy, contrast, components and states. It scores a page from screenshots and measured styles, and fails it until it meets the bar.',
    },
    { kind: 'keynote', id: 'reviewer', label: 'The reviewer’s loop of build, capture, score and fix, and one page’s scores over two rounds.' },
    {
      kind: 'chose',
      text: 'I chose a reviewer that may not touch content over one that could suggest anything, because an AI reviewer left free adds things. Content is my call. The reviewer judges how things are sized, spaced and aligned.',
    },
    {
      kind: 'p',
      text: 'Automated review catches inconsistency. It does not catch "this feels cluttered". I still reviewed every page with my own eyes.',
    },

    { kind: 'h2', id: 'what-i-would-test-first', text: 'What I would test first', nav: 'What I would test first' },
    {
      kind: 'p',
      text: 'Whether people write the note when the agent drafts it for them. The board’s first worry was effort. If the agent drafts the reason from your question and you only edit it, the note costs a few seconds, and every answer after it gets better.',
    },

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
