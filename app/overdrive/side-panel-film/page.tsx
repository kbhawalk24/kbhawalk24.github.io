import type { Metadata } from 'next'
import { SidePanelPage } from '@/components/overdrive/side-panel/side-panel-page'

// The side-panel layout with the intro film on its landing (20 Nov 2026), her note: "also a second version for the
// sidepanel layout". /overdrive/side-panel keeps the about-me cartoon. Not linked from the nav; kept out of search.

export const metadata: Metadata = {
  title: 'Side panel with the intro film · Overdrive · Kanchi Bhawalkar',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <SidePanelPage film />
}
