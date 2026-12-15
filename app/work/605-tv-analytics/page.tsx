import type { Metadata } from 'next'
import { CsPageLayout } from '@/components/cs-page'
import { SIX05_CS, publishable } from '@/lib/pages/605-cs'

// The 605 case study, redone on 13 Dec 2026 ("also redo 605 case study"), in the format the other case studies took
// (components/cs-page.tsx): the problem, five decisions each with what was chosen, the result, beyond the screen and
// what was still missing (lib/pages/605-cs.ts). Three of its pictures are frames of her design file for the
// five-audience reports, drawn from its saved data; the rest were on the page before.
//
// The page before it is kept whole. To bring it back, render it here again:
//   import { ShortPageLayout } from '@/components/short-page'
//   import { SIX_O_FIVE } from '@/lib/pages/605-tv-analytics'
//   return <ShortPageLayout page={SIX_O_FIVE} />

export const metadata: Metadata = {
  title: `${SIX05_CS.title} | Kanchi Bhawalkar`,
  description: SIX05_CS.description,
}

export default function Page() {
  // The timeline down the left, as on every case study since 15 Dec 2026 ("make sure all case studies on the portfolio
  // have same style and same left navbar").
  return <CsPageLayout page={publishable(SIX05_CS)} timeline />
}
