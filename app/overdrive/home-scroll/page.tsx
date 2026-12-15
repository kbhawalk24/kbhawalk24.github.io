import type { Metadata } from 'next'
import { CatalogPage } from '@/components/overdrive/catalog/catalog-page'

// The homepage with the story drawn vertically (1 Dec 2026). Her note: "can we draw the whole story vertically on the
// homepage and the character moves from down as the user scrolls. It will make it more interactive and sort of a mix
// with the text on the left", and the plan she approved ("Yes, build it"): a copy of the homepage, so it can be
// compared with the film in the live homepage's Overview. It opens on her name alone, with no photo in the header (her
// note the same night: "also remove my photo from the header"). Since later on 1 Dec 2026 the live homepage is this
// same page (app/page.tsx); this address stays as it was. Not linked from the nav; kept out of search.

export const metadata: Metadata = {
  title: 'Homepage with the story drawn vertically · Overdrive · Kanchi Bhawalkar',
  robots: { index: false, follow: false },
}

export default function Page() {
  // `walk`: this page keeps her walk over to the Design work tab, which the homepage dropped on 15 Dec 2026.
  return <CatalogPage option="scroll" walk />
}
