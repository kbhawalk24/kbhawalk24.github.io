import type { Metadata } from 'next'
import { CatalogPage } from '@/components/overdrive/catalog/catalog-page'

// The homepage with the intro film as a runner (24 Nov 2026). Her note: "anyway we can make this continuous and
// interactive? Like the dino game that shows up when chrome is offline". The page is /overdrive/home-film (no photo,
// an opening of the name alone, the description beside the film) with the film as a runner the visitor plays: her
// figure runs across the stage while the captions tell the story, and space, the up arrow or a tap makes her jump the
// problems in her way (components/intro-run.tsx). /overdrive/home-film keeps the film that plays on its own, so the two
// can be compared, and the live homepage stays at /. Not linked from the nav; kept out of search.

export const metadata: Metadata = {
  title: 'Homepage with the intro runner · Overdrive · Kanchi Bhawalkar',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <CatalogPage option="run" />
}
