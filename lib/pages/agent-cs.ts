/**
 * The data agent case study, from her page in the rebuilt-catalog project: ~/Desktop/Rebuilding DDE/public/case-study/
 * data-agent.html, "Case study A", whose words are in case-study-a-compact-draft.md there. Rendered by
 * components/cs-page.tsx; the types and the {{note}} rule are in lib/pages/cs-types.ts.
 *
 * This is the page of 15 Dec 2026. She wrote: "remove the current data agent case study and keep these two separate".
 * The page before it (pulled on 13 Dec, "From a chat assistant to a data agent") is replaced, and her case study B,
 * Collections, is a page of its own (lib/pages/collections-cs.ts). The two point to each other.
 *
 * Her words are kept, with these changes for the site's rules: the dek and the role say whose catalog it is, the
 * summary is under the layout's "In 60 seconds" (her heading reads "In 30 seconds"), and her numbered steps are a
 * list. Her figures and loops are drawn by her own code (components/cs-embed.tsx). The annotated stills are drawn in
 * this site's way, as a plain numbered list. The prototype's top bar has a photograph of a face, which is blurred in
 * the recordings and stills (private/agent-case-study/media.py, run for both pages by a script in the session's
 * scratchpad on 15 Dec 2026). The one-card and access recordings are the clean 3200-wide ones of 14 Dec; the opening,
 * the panel and the status line are her page's 1920-wide recordings.
 */
import SHOTS from './agent-cs-shots.json'
import type { CsPage } from './cs-types'

export const AGENT_CS: CsPage = {
  slug: 'agentic-discovery',
  href: '/work/agentic-discovery',
  card: 'agent',
  still: true,
  shots: SHOTS,
  title: 'The agent had the answer. It couldn’t prove it.',
  description:
    'The data agent in Intuit’s data catalog could find the tables, write the query and answer with a number. Nobody could check the number without asking again. I made the first answer carry its proof.',
  kicker: 'Case study · Shipped',
  dek: 'The data agent in Intuit’s data catalog could find the tables, write the query and answer with a number. Nobody could check the number without asking again. I made the first answer carry its proof.',
  meta: [
    {
      label: 'My role',
      lines: [
        // One line since 15 Dec 2026. Of the five "I ..." lines that stood here she wrote "this looks juvenille", then
        // "just write one thing". Until then: I lead design for the catalog / I ran the research / I wrote the rules
        // (where the chat lives, what an answer must show) / I defined what a good answer is / I asked for collections
        // to be searched first.
        { text: 'Design manager', note: 'research and interaction design for the data agent' },
      ],
    },
    {
      label: 'Team',
      lines: [{ text: 'Engineering', note: 'built the agent' }, { text: 'A designer on my team', note: 'the scored evaluation, with engineering' }],
    },
    { label: 'Timeline', lines: [{ text: '2023 to 2026' }] },
    { label: 'Status', lines: [{ text: 'Shipped' }] },
  ],
  media: { clips: '/work/agentic-discovery/cs', shots: '/work/agentic-discovery/cs/shots' },
  lead: {
    id: 'hero',
    label: 'One question from Home, checked on the table page',
    caption: 'One question from Home, checked on the table page. Nobody typed a second question. The prototype uses sample data.',
    frame: [1920, 1046],
  },
  summary: [
    { label: 'What the agent does.', text: 'You ask a question in plain words. It finds the tables, writes the query, runs it and answers with a number.' },
    { label: 'The problem.', text: 'A number is not an answer until you can check it. In an early demo it took three follow-up questions to trust one.' },
    { label: 'What I did.', text: 'I made the first answer carry its own proof, and I made sure you can check that proof without losing your place.' },
  ],
  blocks: [
    { kind: 'h2', id: 'where-it-started', text: 'Where it started', year: '2023' },
    {
      kind: 'p',
      text: 'In 2023 I designed a chat assistant inside the catalog. You could ask for a table in plain words and get SQL back. About 500 people used it each month, and analysts wrote SQL 2× faster.',
    },
    { kind: 'p', text: 'Then use faded. It never said why it picked a table. By spring 2024, 1 of 20 people I interviewed used the AI search.' },
    {
      kind: 'shot',
      id: 'y23',
      title: 'The 2023 assistant, on a table page',
      alt: 'The 2023 chat assistant open beside a table page, redrawn with sample data: a link above the columns, the SQL it wrote and its explanation of the query.',
      notes: [
        { k: 'entry', text: '**A way in on every table.** A link above the columns opened the chat about that table.', pin: 'top' },
        { k: 'sql', text: '**SQL for the table you were on.** You copied it and ran it yourself.' },
        { k: 'explain', text: '**It explained the query.** It never said why this table, or if the column was the right one.' },
      ],
    },
    { kind: 'p', text: 'The agent that came next did far more. It had the same flaw.' },

    { kind: 'h2', id: 'what-the-agent-does', text: '1. What the agent does', nav: 'What the agent does', year: '' },
    { kind: 'p', text: 'The clip at the top of this page, step by step:' },
    {
      kind: 'list',
      items: [
        'On Home, someone asks: "How many filers linked a bank in the last 90 days and uploaded on mobile?"',
        'The answer opens in a panel beside the page. It starts with the number.',
        'Under the number is the proof: the two columns it used and what each one means, the table they come from, the query it ran, and whether the table is fresh and open to you.',
        'They click the table. The page beside the chat changes to that table, on its columns. The chat stays where it was.',
        'They open one column and read its profile. The number holds.',
      ],
    },
    { kind: 'p', text: 'Nobody typed a second question.' },
    { kind: 'keynote', id: 'twoanswers', label: 'The same question, side by side: on the left a number, on the right the number with its proof.' },

    { kind: 'h2', id: 'three-follow-ups', text: '2. Three follow-ups to trust one number', nav: 'Three follow-ups', year: '' },
    {
      kind: 'p',
      text: 'The first version of the agent did the whole job and answered with a long report. In a demo, an engineer asked it for a count. The answer came back in about a minute. Then the checking started:',
    },
    { kind: 'loop', id: 'a1', caption: 'Three extra questions to trust one answer.' },
    { kind: 'keynote', id: 'followups', label: 'The three follow-up questions the engineer asked, and what each one found.' },
    {
      kind: 'p',
      text: 'The second follow-up found a real problem. The column’s name said it was a count. It held amounts. The agent only saw this once it was asked.',
    },
    { kind: 'p', text: 'That transcript became the brief. Every follow-up was something the first answer should have shown already.' },

    { kind: 'h2', id: 'how-i-helped', text: '3. How I helped it get there', nav: 'How I helped', year: '' },
    { kind: 'p', text: 'Each rule below came from something that went wrong.' },
    { kind: 'h3', id: 'rules-for-the-chat', text: 'Rules for where the chat lives' },
    { kind: 'p', text: 'In those 2024 interviews, people told me the assistant was not visible and needed a clearer way in.' },
    { kind: 'p', text: 'I wrote the ground rules for chat in the catalog. Three of them carry the demo above:' },
    {
      kind: 'list',
      items: [
        '**The chat is already there.** A table page opens with the chat beside it, and a label always says which table it is talking about.',
        '**You never lose your place.** A link in an answer changes the page beside the chat. The thread is never reset.',
        '**Going deeper is one step.** You can widen the chat from anywhere, and the conversation comes with you.',
      ],
    },
    {
      kind: 'clip',
      id: 'panel',
      label: 'The chat is already there',
      caption: 'A table page opens with the chat beside it. Ask, widen the chat, and come back. The thread stays.',
    },
    {
      kind: 'shot',
      id: 'panel',
      title: 'A table page, with the chat already there',
      alt: 'A table page in the prototype with the data agent open in a panel on the right: a label naming the table, the question field and the control that widens the chat.',
      notes: [
        { k: 'scope', text: '**It says what it is talking about.** The label names the table, and you can change it.' },
        { k: 'field', text: '**The chat is already there.** No button to find first.' },
        { k: 'wide', text: '**One step to go deeper.** Widen the chat, and the conversation comes with you.', pin: 'top' },
      ],
    },
    { kind: 'h3', id: 'context', text: 'Context: start from what the person already trusts' },
    {
      kind: 'p',
      text: 'A data science lead told us the agent "gets overwhelmed with context" and that they were constantly correcting it. The lake has too many tables with similar names.',
    },
    {
      kind: 'p',
      text: 'I asked for the agent to read your collections first. A collection is the set of tables you or your team chose. The rules now say to check collections before anything else, and a table in your collection ranks first. Engineering measured the effect: relevance improved by over 40%.',
    },
    { kind: 'h3', id: 'evals', text: 'Evals: define what a good answer is' },
    {
      kind: 'p',
      text: 'Engineering’s test questions covered finding tables, writing SQL, lineage and follow-up turns. I had sorted 726 real questions from our data support channel. Most of them asked what something means. The test questions had no such category.',
    },
    { kind: 'keynote', id: 'qmix', label: 'What the 726 support questions asked, by kind, beside the categories the test questions covered.' },
    {
      kind: 'p',
      text: 'So I did two things. I wrote each rule as a check that an answer passes or fails. And I recruited people to put real questions to the agent, then refined the rules from what I saw. Engineering and a designer on my team ran the scored evaluation. The agent went from passing 0 of 4 test sets to 3 of 4.',
    },
    { kind: 'h3', id: 'trust', text: 'Trust: show the signals people already check' },
    {
      kind: 'p',
      text: 'In 2023 I tested AI-written table descriptions with 10 people. All 10 said they would not trust one at face value. All 10 wanted a person to approve it.',
    },
    {
      kind: 'p',
      text: 'In 2024 I asked 20 people how they decide a table is safe to use. They check the same short list by hand: when it was last refreshed, whether the row count is steady, who owns it, and who else has queried it.',
    },
    {
      kind: 'p',
      text: 'Those signals are now on every answer. Freshness, quality and access sit on each table. The closest query someone already ran is on the card. If you can’t read a table, the answer says so first, names the owner and opens the request. And the agent asks before it runs anything.',
    },
    {
      kind: 'clip',
      id: 'card',
      label: 'One question, one card',
      caption: 'The tables it found, the columns people use, and a query someone already ran.',
    },
    {
      kind: 'pair',
      clips: [
        { id: 'no-access', label: 'No access: the query first' },
        { id: 'access', label: 'Access: the answer first' },
      ],
      caption: 'The same question, asked twice. Without access, the answer leads with the query and the blocked table.',
    },
    {
      kind: 'shot',
      id: 'card',
      title: 'One answer card, from the catalog',
      alt: 'One answer card from the data agent in the prototype: the tables it used with freshness and compliance tags, the columns people use, a query someone already ran, and a table that needs access.',
      notes: [
        { k: 'tables', text: '**The tables it used, always.** Freshness and compliance tags sit on every row.' },
        { k: 'columns', text: '**The columns people use.** The meaning sits at the column.' },
        { k: 'past', text: '**A query someone already ran.** The closest one, on the card.' },
        { k: 'blocked', text: '**No dead end.** A table you can’t query says so, with the way to ask for it.' },
      ],
    },

    { kind: 'h2', id: 'still-wrong-and-next', text: '4. Still wrong, and what is next', nav: 'Still wrong, and next', year: '' },
    {
      kind: 'p',
      text: '**Still wrong.** The agent waits over a minute to answer. A question that needs two tables joined can still end in an error. And it stops at a locked table instead of picking the work back up once access is approved.',
    },
    {
      kind: 'clip',
      id: 'status',
      label: 'While you wait',
      caption: 'One status line says what the agent is doing, the steps open on a click, and you can stop it.',
    },
    {
      kind: 'p',
      text: '**Next: the collection becomes what the agent watches.** People have asked for the same proof on harder questions. A producer wants to know what broke upstream. An auditor wants to ask "is this report compliant?" and get a yes with a path they can follow. A consumer wants only the path from one table to another, not the whole graph.',
    },
    {
      kind: 'p',
      text: 'A collection already holds the tables you care about. The next step is for the agent to trace lineage across that set, tell you when something upstream changes, and answer "where did this number come from?" the same way it answers everything else: with the path, the code behind each step, and when it was last checked.',
    },
    { kind: 'loop', id: 'a5', caption: 'A concept, not built: one number, and the path behind it, traced across your collection.' },
    { kind: 'p', text: '**Looking back.** I would make the assistant say why from the first day. The proof turned out to be the product.' },
  ],
  next: {
    small: 'Next · Case study · Shipped, then a concept',
    title: 'A semantic context layer for Intuit’s data agent',
    text: 'A why-it’s-here note on every table, shipped in 2025. Then the agent’s scope, its proof and its access boundary.',
    href: '/work/collections',
  },
}
