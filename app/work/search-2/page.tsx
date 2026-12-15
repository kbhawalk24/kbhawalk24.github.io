import type { Metadata } from 'next'
import { CsPageLayout } from '@/components/cs-page'
import { publishable } from '@/lib/pages/cs-types'
import { SEARCH_CS } from '@/lib/pages/search-cs'

// The Search 2.0 case study in the format of the data catalog case study, since 11 Dec 2026 ("can you give the same
// treatment to the search case study?"): her case study skill's order, decisions with the option dropped, and static
// pictures from the rebuilt prototype (lib/pages/search-cs.ts, components/cs-page.tsx).
//
// The version before it, led by decisions in eight sections with the real 2024 pictures, is kept whole. To bring it
// back, render it here again:
//   import { ShortPageLayout } from '@/components/short-page'
//   import { SEARCH_2 } from '@/lib/pages/search-2'
//   return <ShortPageLayout page={SEARCH_2} />

export const metadata: Metadata = {
  title: `${SEARCH_CS.title} | Kanchi Bhawalkar`,
  description: SEARCH_CS.description,
}

export default function Page() {
  // The timeline down the left, as on every case study since 15 Dec 2026 ("make sure all case studies on the portfolio
  // have same style and same left navbar").
  return <CsPageLayout page={publishable(SEARCH_CS)} timeline />
}
