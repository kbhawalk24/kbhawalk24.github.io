import type { Metadata } from 'next'
import { CatalogPage } from '@/components/overdrive/catalog/catalog-page'
import { StoryCards } from '@/components/intro-story'

// The homepage with its Design work tab as a grid of tiles of mixed heights, as an option (8 Dec 2026). She asked on
// 7 Dec: "can we redesign the design work tab using this as inpisration? I need a random but very clean grid, grainy
// videos with backgrounds etc , mockup first". Of eight mocked arrangements she picked the eighth ("can we try option 8
// but with a mininal or abstract pattern for the background of the card"), of seven patterns "Pattern C", and of three
// finishes of it "Build C3". So this page is the homepage (the scroll story, with the handwriting cards) with that grid
// on its Design work tab. It was built here first, with six tiles. Shown it, she wrote: "replace only for local and
// only show it for the actual case studies nothing extra." So the grid is the four case studies, and the homepage has
// it too (app/page.tsx): the two pages are now the same. /overdrive/home-scroll keeps the cards, to compare. Not linked
// from the nav; kept out of search.

export const metadata: Metadata = {
  title: 'Homepage with the Design work tab as a grid · Overdrive · Kanchi Bhawalkar',
  robots: { index: false, follow: false },
}

export default function Page() {
  return (
    <StoryCards look="soft">
      {/* `walk`: this page keeps her walk over to the Design work tab, which the homepage dropped on 15 Dec 2026. */}
      <CatalogPage option="scroll" work="grid" walk />
    </StoryCards>
  )
}
