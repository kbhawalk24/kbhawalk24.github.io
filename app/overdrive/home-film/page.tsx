import type { Metadata } from 'next'
import { CatalogPage } from '@/components/overdrive/catalog/catalog-page'

// The homepage with the intro film (20 Nov 2026). On 23 Nov 2026 she asked to "reove the loading part where the
// character jumps, onlt keep the name" and to make the film a game; then, of the game, "never mind just auto play
// video and bring back the text, dont bring back the loading character jump though". So: no photo, an opening of the
// name alone, and the Overview's description beside the film, which plays on its own. The live homepage, with the
// wheel, stays at /. Not linked from the nav; kept out of search.

export const metadata: Metadata = {
  title: 'Homepage with the intro film · Overdrive · Kanchi Bhawalkar',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <CatalogPage option="film" />
}
