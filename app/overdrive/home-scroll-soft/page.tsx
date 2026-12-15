import type { Metadata } from 'next'
import { CatalogPage } from '@/components/overdrive/catalog/catalog-page'
import { StoryCards } from '@/components/intro-story'

// The scroll story with softer caption cards, as an option (2 Dec 2026). She worked the card out a mockup at a time:
// "the card has a loud bold outline which doesn't sit well with rest of the screens" (no outline, a soft shadow), "its
// size of font relative to the rest of the card, it needs to be smaller in proportion to the card" (the words at two
// thirds, in the same card), "remove the *", "try yuyu for cards" (the smallest of three sizes) and "use 3b and use
// color for the font for number" (figures in the site's number font, in blue). Asked whether to build it, she said
// "build is as an option". So this page is the homepage's story with those cards, to compare with the live one; the
// homepage and /overdrive/home-scroll are unchanged. Not linked from the nav; kept out of search.

export const metadata: Metadata = {
  title: 'Homepage story with softer caption cards · Overdrive · Kanchi Bhawalkar',
  robots: { index: false, follow: false },
}

export default function Page() {
  return (
    <StoryCards look="soft">
      {/* `walk`: this page keeps her walk over to the Design work tab, which the homepage dropped on 15 Dec 2026. */}
      <CatalogPage option="scroll" walk />
    </StoryCards>
  )
}
