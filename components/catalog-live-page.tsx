import { CsPageLayout } from '@/components/cs-page'
import { ArchFacts, ArchSummary } from '@/components/catalog-arch-facts'
import { ImpactFigures, TimeChart } from '@/components/catalog-architecture'
import { IMPACT } from '@/lib/pages/catalog-arch'
import { ARCH_FACTS3, ARCH_SUMMARY4, CATALOG_ARCH_CS7, IMPACT_FIGURES2 } from '@/lib/pages/catalog-arch-cs'
import { publishable } from '@/lib/pages/cs-types'

/**
 * The data catalog case study as the live site shows it, since 17 Dec 2026.
 *
 * It is the version she went through in the review of 14 and 15 Dec: it opens on the recording, her job titles stand as
 * a bar over the years, the story is told as five questions, every result says whose it was, and it ends on what the
 * platform delivered. Until 17 Dec the live site showed the page of 13 Dec, and this one only on the dev server (as
 * `?v=arch-7`). That day she asked "did you not push latest version of data catalog project to github? show me whats
 * local", was shown the two side by side and asked "Make the local version the live catalog page?", and answered "Yes,
 * publish it".
 *
 * The dev server's Version menu renders this same component as its first entry (components/catalog-versions-page.tsx),
 * so what she sees there is what a build ships. One difference: on the dev server a sentence that still waits for her
 * is highlighted, and a production build leaves it out (`publishable`). On 17 Dec that is the "Looking back" line.
 *
 * In 60 seconds lists the page's own five parts, so it is given no `arch`: the architecture map's data stays out of
 * the page.
 */
export const CATALOG_LIVE = CATALOG_ARCH_CS7

export function CatalogLivePage() {
  return (
    <CsPageLayout
      page={publishable(CATALOG_LIVE)}
      timeline="caps"
      leadFirst="fit"
      metaView={<ArchFacts key="meta" facts={ARCH_FACTS3} />}
      summaryView={<ArchSummary key="summary" summary={ARCH_SUMMARY4} />}
      slots={{ 'time-chart': <TimeChart chart={IMPACT.chart} />, figures: <ImpactFigures figures={IMPACT_FIGURES2} /> }}
    />
  )
}
