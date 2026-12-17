// Every major version of the data catalog case study, newest first, for the dropdown in catalog-versions.tsx (14 Dec
// 2026). Only the dev server renders this file (see app/work/catalog-data-map-lineage/page.tsx).
// Its first entry is the live page (components/catalog-live-page.tsx), which is also what a production build renders.
//
// Each version is rendered by the layout and the words it had. Where a later change rewrote a file in place, the
// version shows that file as it last stood: the three Data Agent format entries share the words of 12 Dec and the
// one-column look of 11 Dec (its 720px column of 10 Dec was not kept), and every version that plays the recordings in
// full/ plays the clean ones of 14 Dec. The first build of 9 Dec comes from git (commit aa1ed1f, the branch
// catalog-case-study-v1), copied into components/catalog-v1/ and lib/pages/catalog-v1/ so later edits cannot reach it.
import { CatalogVersions, type CatalogVersion } from '@/components/catalog-versions'
import { CsPageLayout } from '@/components/cs-page'
import { CaseFullPageLayout } from '@/components/case-full-page'
import { CasePageLayout } from '@/components/case-page'
import { FigurePageLayout } from '@/components/figure-page'
import { QuestionPageLayout } from '@/components/question-page'
import { CatalogOpening } from '@/components/catalog-opening'
import { ArchDiagram, CatalogArchitecture, ImpactFigures, PlatformImpact, TimeChart } from '@/components/catalog-architecture'
import { ShortPageLayout } from '@/components/short-page'
import { QuestionPageLayout as QuestionPageLayoutV1 } from '@/components/catalog-v1/question-page'
import { CatalogOpening as CatalogOpeningV1 } from '@/components/catalog-v1/catalog-opening'
import { CATALOG_BUILD, publishable } from '@/lib/pages/catalog-build'
import { CATALOG_CS } from '@/lib/pages/catalog-cs'
import { CATALOG_FULL } from '@/lib/pages/catalog-full'
import { CATALOG_CASE } from '@/lib/pages/catalog-case'
import { CATALOG_FIGURES } from '@/lib/pages/catalog-figures'
import { CATALOG_QUESTIONS } from '@/lib/pages/catalog-questions'
import { ARCHITECTURE, ARCH_WORDS, CATALOG_ARCH, IMPACT } from '@/lib/pages/catalog-arch'
import {
  ARCH_FACTS,
  ARCH_FACTS2,
  ARCH_SUMMARY,
  ARCH_SUMMARY3,
  CATALOG_ARCH_CS,
  CATALOG_ARCH_CS2,
  CATALOG_ARCH_CS3,
  CATALOG_ARCH_CS4,
  CATALOG_ARCH_CS5,
} from '@/lib/pages/catalog-arch-cs'
import { ArchMap } from '@/components/catalog-arch-map'
import { ArchFacts, ArchSummary } from '@/components/catalog-arch-facts'
import { CatalogLivePage } from '@/components/catalog-live-page'
import { CATALOG_QUESTIONS as CATALOG_QUESTIONS_V1 } from '@/lib/pages/catalog-v1/catalog-questions'
import { forReaders } from '@/lib/pages/catalog-v1/question-page'
import { CATALOG_DATA_MAP_LINEAGE } from '@/lib/pages/catalog-data-map-lineage'

const VERSIONS: CatalogVersion[] = [
  {
    // The live page since 17 Dec 2026 ("Yes, publish it"), components/catalog-live-page.tsx. Until then: "14 Dec, late
    // night: the review, one item at a time. Items 1 to 4 kept. Item 5, proposed: one word, stars, for a table’s rating".
    id: 'arch-7',
    when: 'Live since 17 Dec',
    name: 'the page from the review: opens on the recording, five questions, whose result each number is, stars for a table’s rating',
  },
  {
    id: 'arch-6',
    when: '14 Dec, late night',
    name: 'the same, with the new recordings only: lineage plays in the rebuilt catalog',
  },
  {
    id: 'arch-5',
    when: '14 Dec, late night',
    name: 'the same, without the Architecture section and its map',
  },
  {
    id: 'arch-4',
    when: '14 Dec, night, later',
    name: 'the same, opening on the recording above the title',
  },
  {
    id: 'arch-3',
    when: '14 Dec, night',
    name: 'the evening version, with the facts row as my titles over the years and cards for who I worked with, status and impact',
  },
  {
    id: 'arch-2',
    when: '14 Dec, evening',
    name: 'its own case, with the architecture drawn as a map over the years, In 60 seconds as figures and the timeline in small capitals',
  },
  { id: 'arch', when: '14 Dec', name: 'its own case: the architecture, the five questions and what the platform delivered, timeline down the left' },
  { id: 'arch-questions', when: '14 Dec, first try', name: 'the same case in the five-questions layout of 9 Dec' },
  { id: 'now', when: '13 Dec', name: 'in the order I built it, timeline down the left (the live page until 17 Dec)' },
  { id: 'timeline', when: '12 Dec', name: 'Data Agent format, timeline down the left' },
  { id: 'line', when: '11 Dec', name: 'Data Agent format, line of sections down the left' },
  { id: 'agent', when: '10 and 11 Dec', name: 'Data Agent format, one column' },
  { id: 'full', when: '10 Dec', name: 'option 3, the whole screen with close-ups' },
  { id: 'layout2', when: '9 Dec, night', name: 'layout 2, whole views under each question' },
  { id: 'figures', when: '9 Dec, evening', name: 'option 2, notes beside numbered figures' },
  { id: 'questions', when: '9 Dec', name: 'five questions, a clip beside each decision' },
  { id: 'first', when: '9 Dec, morning', name: 'the first build of the redo' },
  { id: 'before', when: 'Before the redo', name: 'the page on the live site' },
]

export function CatalogVersionsPage() {
  const v1 = forReaders(CATALOG_QUESTIONS_V1)
  // metaView and summaryView carry a key: they are made here, on the server, and the layout places them among its own
  // children, where React's dev build otherwise logs "Each child in a list should have a unique key" for them.
  const archSlots = {
    // The map from 1024px; on a tablet held upright and a phone it would be drawn too small to read, so the list of
    // layers takes its place there.
    architecture: (
      <>
        <div className="max-lg:hidden">
          <ArchMap arch={ARCHITECTURE} />
        </div>
        <div className="lg:hidden">
          <ArchDiagram arch={ARCHITECTURE} />
        </div>
      </>
    ),
    'time-chart': <TimeChart chart={IMPACT.chart} />,
    figures: <ImpactFigures figures={IMPACT.figures} />,
  }
  return (
    <CatalogVersions
      versions={VERSIONS}
      pages={{
        // The live page since 17 Dec 2026, the same component the route renders in a production build.
        'arch-7': <CatalogLivePage />,
        // Her note of 14 Dec, late night: "maybe lets just remove it, it doesn't read that well". No Architecture section,
        // so no map; In 60 seconds lists the page's five parts where it listed the map's six layers. (The live page,
        // arch-6 and arch-5.)
        'arch-6': (
          <CsPageLayout
            page={publishable(CATALOG_ARCH_CS4)}
            timeline="caps"
            leadFirst
            metaView={<ArchFacts key="meta" facts={ARCH_FACTS} />}
            summaryView={<ArchSummary key="summary" arch={ARCHITECTURE} summary={ARCH_SUMMARY3} />}
            slots={{ 'time-chart': archSlots['time-chart'], figures: archSlots.figures }}
          />
        ),
        'arch-5': (
          <CsPageLayout
            page={publishable(CATALOG_ARCH_CS3)}
            timeline="caps"
            leadFirst
            metaView={<ArchFacts key="meta" facts={ARCH_FACTS} />}
            summaryView={<ArchSummary key="summary" arch={ARCHITECTURE} summary={ARCH_SUMMARY3} />}
            slots={{ 'time-chart': archSlots['time-chart'], figures: archSlots.figures }}
          />
        ),
        'arch-4': (
          <CsPageLayout
            page={publishable(CATALOG_ARCH_CS2)}
            timeline="caps"
            leadFirst
            metaView={<ArchFacts key="meta" facts={ARCH_FACTS} />}
            summaryView={<ArchSummary key="summary" arch={ARCHITECTURE} summary={ARCH_SUMMARY} />}
            slots={archSlots}
          />
        ),
        'arch-3': (
          <CsPageLayout
            page={publishable(CATALOG_ARCH_CS2)}
            timeline="caps"
            metaView={<ArchFacts key="meta" facts={ARCH_FACTS} />}
            summaryView={<ArchSummary key="summary" arch={ARCHITECTURE} summary={ARCH_SUMMARY} />}
            slots={archSlots}
          />
        ),
        'arch-2': (
          <CsPageLayout
            page={publishable(CATALOG_ARCH_CS2)}
            timeline="caps"
            summaryView={<ArchSummary key="summary" arch={ARCHITECTURE} summary={ARCH_SUMMARY} />}
            slots={archSlots}
          />
        ),
        arch: (
          <CsPageLayout
            page={publishable(CATALOG_ARCH_CS)}
            timeline
            slots={{
              architecture: <ArchDiagram arch={ARCHITECTURE} />,
              'time-chart': <TimeChart chart={IMPACT.chart} />,
              figures: <ImpactFigures figures={IMPACT.figures} />,
            }}
          />
        ),
        'arch-questions': (
          <QuestionPageLayout page={CATALOG_ARCH} outcome={<PlatformImpact impact={IMPACT} />} words={ARCH_WORDS}>
            <CatalogArchitecture arch={ARCHITECTURE} />
            <CatalogOpening page={CATALOG_ARCH} />
          </QuestionPageLayout>
        ),
        now: <CsPageLayout page={publishable(CATALOG_BUILD)} timeline />,
        timeline: <CsPageLayout page={publishable(CATALOG_CS)} timeline />,
        line: <CsPageLayout page={publishable(CATALOG_CS)} contents />,
        agent: <CsPageLayout page={publishable(CATALOG_CS)} />,
        full: <CaseFullPageLayout page={CATALOG_FULL} />,
        layout2: <CasePageLayout page={CATALOG_CASE} />,
        figures: <FigurePageLayout fp={CATALOG_FIGURES} />,
        questions: (
          <QuestionPageLayout page={CATALOG_QUESTIONS}>
            <CatalogOpening page={CATALOG_QUESTIONS} />
          </QuestionPageLayout>
        ),
        first: (
          <QuestionPageLayoutV1 page={v1}>
            <CatalogOpeningV1 page={v1} />
          </QuestionPageLayoutV1>
        ),
        before: <ShortPageLayout page={CATALOG_DATA_MAP_LINEAGE} />,
      }}
    />
  )
}
