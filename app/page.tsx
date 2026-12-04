import { CatalogPage } from '@/components/overdrive/catalog/catalog-page'
import { StoryCards } from '@/components/intro-story'

// The landing page: the tabbed catalog page (14 Nov 2026), whose Overview is the story drawn vertically since 1 Dec
// 2026. Asked what she expected to see on the live homepage, she picked "The scroll story": the homepage's Overview
// becomes the story you scroll through, in place of the description and the film. So the homepage is the page she
// built on /overdrive/home-scroll: it opens on her name alone with no photo in the header ("also remove my photo from
// the header"), Resume and LinkedIn sit in the tab row, and the Overview is the story (components/intro-story.tsx).
// The description beside the film (option "band", the homepage until then) is kept in the code.
// Its caption cards are the handwriting cards since 3 Dec 2026. Shown the homepage with the work first
// (/overdrive/home-work) and asked whether it should replace this page, she answered: "actually, keep current homepage,
// maybe just use the new font, and given option to skip to projects where the characters walks/jumps over to that screen
// maybe?" So the story is as it was, with its cards in the Yuyu hand (StoryCards look="soft": no outline, a soft shadow,
// figures in the site's number font in blue), and it offers a way to skip to the projects (catalog-page.tsx).
// /overdrive/home-scroll keeps the film's own cards.

export default function Page() {
  return (
    <StoryCards look="soft">
      <CatalogPage option="scroll" />
    </StoryCards>
  )
}
