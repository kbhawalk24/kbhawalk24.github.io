import type { Metadata } from 'next'
import { QuestionPageLayout } from '@/components/question-page'
import { CatalogOpening } from '@/components/catalog-opening'
import { CATALOG_QUESTIONS } from '@/lib/pages/catalog-questions'
import { forReaders } from '@/lib/pages/question-page'

// The data catalog case study, redone on 9 Dec 2026: five questions people bring to the catalog, with a clip of the
// rebuilt prototype beside each decision (lib/pages/catalog-questions.ts).
//
// The page it replaces is kept whole. To bring it back, render it here again and take the metadata from its file:
//   import { ShortPageLayout } from '@/components/short-page'
//   import { CATALOG_DATA_MAP_LINEAGE } from '@/lib/pages/catalog-data-map-lineage'
//   return <ShortPageLayout page={CATALOG_DATA_MAP_LINEAGE} />

export const metadata: Metadata = {
  title: `${CATALOG_QUESTIONS.title} | Kanchi Bhawalkar`,
  description: CATALOG_QUESTIONS.description,
}

export default function Page() {
  // The questions marked for Kanchi in the page's file show on localhost only: a production build leaves them out.
  const page = forReaders(CATALOG_QUESTIONS)
  return (
    <QuestionPageLayout page={page}>
      <CatalogOpening page={page} />
    </QuestionPageLayout>
  )
}
