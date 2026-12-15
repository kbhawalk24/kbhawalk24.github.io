// The Management tab with nothing the landing story or the case studies already say: a version on the local site only
// (14 Dec 2026), drawn in blueprint like the version she picked (components/management/how-i-manage-no-repeats.tsx).
// Her note: "can you make sure you don't repeat information that is in the landing narrative or inside case studies?"
// Every sentence is a cut or a join of the tab's own sentences (HOW_I_MANAGE in lib/home-content.ts). Left out, and
// where each is told instead:
//  - the scroll story (STORY_LINES in lib/intro-film.ts): the seven product areas as one connected product; the share of data certified, under 1% to 80%, and the tax season with no
//    severe incidents; her path from founding designer of the catalog to design manager; framing problems before
//    anyone designed a screen; research pooled from SQL, Amplitude and Slack into the roadmap; the Collections finding;
//  - Search 2.0 (lib/pages/search-cs.ts): the twenty sessions of April 2024, table search shipping in November 2024,
//    the specification her designers extended, Collections shipping in August 2025, and engineering's veto of columns
//    as results (her second lesson);
//  - the data agent (lib/pages/agent-cs.ts): the rules she wrote for the agent, and Collections as its starting point;
//  - the catalog (lib/pages/catalog-build.ts): the access designer's six launches and the lineage redesign's research
//    (its table view after six user visits, and incidents found in minutes);
//  - the Highlights graph, whose figures are all on those pages but one.
// Brought back from the tab's full text because nothing else says them: the resolution sessions, the 1:1 template, who
// used the research base, Query insights, the developer portal screens, rough concepts, the design sign-off, the intern.
// Only the local switch reads this file.
import type { Fig, Row } from '@/components/management/how-i-manage'
import type { SceneId } from '@/components/management/blueprint/blueprint-scene'
import { HOW_I_MANAGE } from '@/lib/home-content'

const ROWS: readonly Row[] = HOW_I_MANAGE.parts.flatMap((p) => p.rows as readonly Row[])

/** One of the tab's own artifacts, found by its file, with a shorter caption where it repeated the paragraph. */
function fig(src: string, caption?: string): Fig {
  for (const r of ROWS) for (const f of [r.figure, ...(r.figures ?? [])]) if (f?.src === src) return caption ? { ...f, caption } : f
  throw new Error(`No artifact ${src} on the Management tab`)
}

export type NoRepeatsPart = { id: string; label: string; heading: string; scene: SceneId; rows: readonly Row[] }

export const NO_REPEATS: {
  opening: readonly string[]
  parts: readonly NoRepeatsPart[]
  learned: { id: string; label: string; heading: string; paras: readonly string[] }
} = {
  opening: [
    'From August 2024 to July 2026 I managed three designers directly and two more indirectly on Intuit’s enterprise data platform. The platform’s wider design group, which included my team, shipped [[24 launches]] from 2024 to 2026.',
  ],
  parts: [
    {
      id: 'situation',
      label: 'The situation',
      heading: 'The product management team grew faster than the design team',
      scene: 'situation',
      rows: [
        { paras: ['The product management team had grown quickly to sixteen people, and the design team had not grown with it.'] },
        {
          paras: [
            'Design was brought in after a problem had already been framed, and what we knew about the platform’s users sat in scattered notes. So I changed how work reached the designers, and when.',
          ],
        },
      ],
    },
    {
      id: 'visible',
      label: 'Making the work visible',
      heading: 'First, I made the work visible',
      scene: 'visibleLean',
      rows: [
        {
          paras: [
            'I replaced case-by-case coordination with a few fixed routines, starting with intake. Every design request went into one tracker that every product manager could see, so priority and staffing were weighed in the open. Every weekly 1:1 followed one template: blockers, shipping status, growth goals and career.',
            'Each designer owned several product areas: the designer for data access also led instrumentation. When a decision stalled, I ran a resolution session, with the product managers and the engineering leads in one room until it was made.',
          ],
          link: { label: 'Read the catalog case study, which covers access', href: '/work/catalog-data-map-lineage/', card: 'catalog-data-map-lineage' },
          figure: fig('/work/leading-the-team/tracker-2025.jpg'),
          slots: ['The 1:1 template, with the names removed'],
        },
        {
          paras: [
            'Technical users rarely sit for repeated interviews, so I had the team gather six months of research into one searchable research base of [[2,890 tagged notes]], from user visits, eight surveys and Slack help channels. Engineers and product managers pulled from it directly for their requirements and pitch decks.',
            'That evidence put Query insights, a view of the queries other people run against a table, onto the roadmap, and it shipped in 2025.',
          ],
          figure: fig('/work/leading-the-team/marvin-2025.jpg', 'The shared research base in 2026, kept in Marvin, a research repository tool.'),
        },
      ],
    },
    {
      id: 'upstream',
      label: 'Moving design upstream',
      heading: 'Then I moved design upstream',
      scene: 'upstreamLean',
      rows: [
        {
          paras: [
            // "seven product areas and" is cut: this version has no list of the seven, and the site never gives the count alone.
            'With three designers, I had to settle the open questions early, so I wrote the strategy the designers worked from. That included the design strategy for access to data, and the strategy for the next version of Collections, a person’s saved working set of data.',
          ],
          link: { label: 'Read the Collections case study', href: '/work/collections/', card: 'collections' },
          figure: fig(
            '/work/leading-the-team/collections-strategy.jpg',
            'The strategy document I wrote for the next version of Collections: how a collection connects to access control and to a tool for asking questions in plain language.',
          ),
        },
        {
          paras: [
            'I kept designing as well. When a partner team lost its designer, I designed the screens for creating tables and schemas in Intuit’s developer portal, where engineers author pipelines and create services, and that design shipped.',
          ],
        },
      ],
    },
    {
      id: 'practices',
      label: 'How the team worked',
      heading: 'I changed how the team worked',
      scene: 'practices',
      rows: [
        {
          paras: [
            'A small team has to choose the right problems, so I pushed the designers to check a problem before building and to measure the outcome after shipping. Before designing, they sized the problem themselves, without waiting for an analyst, and after launch they tracked how the feature was used and iterated on what they saw.',
          ],
          slots: ['A dashboard or a query one of the designers wrote'],
        },
        {
          paras: [
            'I went first on new tools. I built coded prototypes with Claude, Cursor, v0 and Figma and used AI to synthesise research before I asked anyone else to, and every designer then adopted both. I also coached the designers to test rough concepts before engineering committed to building one.',
            'On the redesign of lineage, the view of what feeds a table, a designer prototyped in code alongside the developers, and [[development took 90% less time]]. The designers added a practice of their own: a design sign-off before each release.',
          ],
          link: { label: 'Read the catalog case study, which covers lineage', href: '/work/catalog-data-map-lineage/', card: 'catalog-data-map-lineage' },
          slots: ['A coded prototype beside the screen that shipped'],
        },
      ],
    },
    {
      id: 'understood',
      label: 'Explaining the work',
      heading: 'I made sure the work was understood',
      scene: 'understood',
      rows: [
        {
          paras: [
            'Internal infrastructure is funded only when executives agree on the long-term architecture, so I wrote the decks that made the case. Data 3.0 was a multi-year vision for the data platform, presented to Intuit’s COO.',
          ],
          figures: [fig('/work/leading-the-team/data-3-0-deck.jpg', 'The title slide of the Data 3.0 deck.')],
        },
        {
          paras: [
            'The people using the platform needed more than a release note. I started making a short AI-made video of what was new for each launch, and [[engineering later copied the format]] for its own launches.',
            'For a change to a workflow that is hard to explain in words, we made a walkthrough video before it arrived, as when the tools for requesting access to data were merged into one.',
          ],
          figures: [fig('/work/leading-the-team/access-walkthrough-deck.jpg', 'A slide from the walkthrough deck for a change to how access to data is granted.')],
        },
        {
          paras: [
            // The promotion sentence is the one repeat of the story kept on purpose (her answer, 14 Dec: "keep it"): without
            // it the promotion case has no result. Skim highlights it, as it is one of the tab's FIGURES.
            'I asked the designers to make the case for their own work as well. I wrote one six-slide format for a promotion case, and each of them used it. One of the three had been my intern in summer 2023 and joined the team full time. Every designer who reported to me was promoted.',
          ],
          slides: ROWS.find((r) => r.slides)?.slides,
        },
      ],
    },
  ],
  // The part keeps the tab's id, so its Contents entry sends the same event as before (management, story-impact).
  learned: {
    id: 'impact',
    label: 'What I learned',
    heading: 'What I learned',
    paras: [
      'Arguing against low-return work earned trust with engineering, but some of those debates ran long enough to slow decisions. I learned when to hold the line on the evidence and when to disagree and commit.',
    ],
  },
}
