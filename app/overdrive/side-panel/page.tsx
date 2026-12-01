import type { Metadata } from 'next'
import { SidePanelPage } from '@/components/overdrive/side-panel/side-panel-page'

// A landing-page option (18 Nov 2026): the portfolio in the manner of a
// slide-led personal site, with each case study as a horizontal row of
// slides, adapted to a fixed side panel on the left in place of a
// fullscreen layout. Same colours, fonts and copy as the live site. Not
// linked from the nav; kept out of search. The live homepage is /.

export const metadata: Metadata = {
  title: 'Side panel · Overdrive · Kanchi Bhawalkar',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <SidePanelPage />
}
