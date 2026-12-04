import type { Metadata } from 'next'
import { HomeWorkPage } from '@/components/overdrive/home-work/home-work-page'

// The homepage with the work first, an option (2 Dec 2026). It is option 5 of the concept she asked for on 1 Dec, as
// she changed it ("no border for the story playing on left and some description for the projects on the right", then
// "remove this" of the introduction lines), and of its finished picture she wrote "no build this as option". The page
// opens on the four case studies beside the story's first moment, which opens the scroll story full screen. The live
// homepage is unchanged. Not linked from the nav; kept out of search.

export const metadata: Metadata = {
  title: 'Homepage with the work first · Overdrive · Kanchi Bhawalkar',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <HomeWorkPage />
}
