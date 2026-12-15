import type { Metadata } from 'next'
import { CsPageLayout } from '@/components/cs-page'
import { CATALOG_BUILD, publishable } from '@/lib/pages/catalog-build'

// The data catalog case study, redone on 9 Dec 2026. Since the evening of 10 Dec it follows her case study skill, in the
// format of the Data Agent case study in the rebuilt-catalog project ("rewrite case study using this and in this format
// http://localhost:5173/case-study/data-agent.html"), components/cs-page.tsx. Since 13 Dec it tells the catalog in the
// order she built it, a layer a chapter, with her own artifacts where they show what the text says
// (lib/pages/catalog-build.ts).
//
// The versions before it are kept whole. To bring one back, render it here again:
//   the Data Agent format of 10 to 12 Dec, five decisions with the option dropped and one picture each:
//     import { CATALOG_CS } from '@/lib/pages/catalog-cs'
//     return <CsPageLayout page={publishable(CATALOG_CS)} timeline />
//   option 3 of 10 Dec, the prototype's whole screen, with a close-up beside it where the behaviour is small:
//     import { CaseFullPageLayout } from '@/components/case-full-page'
//     import { CATALOG_FULL } from '@/lib/pages/catalog-full'
//     return <CaseFullPageLayout page={CATALOG_FULL} />
//   layout 2 of 9 Dec, each question opening across the page, then whole views of the prototype with their words:
//     import { CasePageLayout } from '@/components/case-page'
//     import { CATALOG_CASE } from '@/lib/pages/catalog-case'
//     return <CasePageLayout page={CATALOG_CASE} />
//   option 2 of that evening, a column of notes beside a gallery of numbered figures:
//     import { FigurePageLayout } from '@/components/figure-page'
//     import { CATALOG_FIGURES } from '@/lib/pages/catalog-figures'
//     return <FigurePageLayout fp={CATALOG_FIGURES} />
//   the version of earlier on 9 Dec, the questions with a clip beside each decision (she had said "Yes, keep it"):
//     import { QuestionPageLayout } from '@/components/question-page'
//     import { CatalogOpening } from '@/components/catalog-opening'
//     import { CATALOG_QUESTIONS } from '@/lib/pages/catalog-questions'
//     return <QuestionPageLayout page={CATALOG_QUESTIONS}><CatalogOpening page={CATALOG_QUESTIONS} /></QuestionPageLayout>
//   the page before the redo:
//     import { ShortPageLayout } from '@/components/short-page'
//     import { CATALOG_DATA_MAP_LINEAGE } from '@/lib/pages/catalog-data-map-lineage'
//     return <ShortPageLayout page={CATALOG_DATA_MAP_LINEAGE} />

export const metadata: Metadata = {
  title: `${CATALOG_BUILD.title} | Kanchi Bhawalkar`,
  description: CATALOG_BUILD.description,
}

// Since 12 Dec 2026 it has the timeline down the left, her pick 5 ("sure build 5 but only show impact when user
// navigates to that section just for the catalog use case"). Without `timeline` the page is one column again.
//
// On the dev server only, the page carries every major version of itself, with a dropdown at the bottom right to
// switch between them (14 Dec 2026: "i need to see all previous major iterations of this page ... add them as versions
// I can look at from a dropbox please"; components/catalog-versions-page.tsx). A production build never takes that
// branch, so the live site gets the current version alone.
export default async function Page() {
  if (process.env.NODE_ENV !== 'production') {
    const { CatalogVersionsPage } = await import('@/components/catalog-versions-page')
    return <CatalogVersionsPage />
  }
  return <CsPageLayout page={publishable(CATALOG_BUILD)} timeline />
}
