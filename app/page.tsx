import { CatalogPage } from '@/components/overdrive/catalog/catalog-page'

// The landing page: the tabbed catalog page (14 Nov 2026), whose Overview is the story drawn vertically since 1 Dec
// 2026. Asked what she expected to see on the live homepage, she picked "The scroll story": the homepage's Overview
// becomes the story you scroll through, in place of the description and the film. So the homepage is the page she
// built on /overdrive/home-scroll: it opens on her name alone with no photo in the header ("also remove my photo from
// the header"), Resume and LinkedIn sit in the tab row, and the Overview is the story (components/intro-story.tsx).
// The description beside the film (option "band", the homepage until then) is kept in the code.

export default function Page() {
  return <CatalogPage option="scroll" />
}
