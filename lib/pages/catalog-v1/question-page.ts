import type { InlineLink, NextHandoff, PageFact } from '@/lib/pages/types'

// A case study told as the questions people bring to a product (9 Dec 2026, the redone data catalog page). After an
// opening it has one section a question: the problem, then a row for each decision, the decision beside a clip of the
// prototype doing it. Rendered by components/question-page.tsx.

/** A clip of the prototype: `<clips>/<name>.mp4`, with its poster `<clips>/<name>.jpg`. */
export interface PageClip {
  name: string
  /** What happens in the clip, for a reader who cannot see it. */
  alt: string
  /** One line under the clip. */
  caption: string
  /** 'ask': a long clip that waits for Play and plays once. The others loop while they are the clip being read. */
  play?: 'ask'
}

export interface PageDecision {
  id: string
  /** When it was designed, and whose work it was where that is not mine: the small line over the title. */
  when?: string
  title: string
  /** Paragraphs. */
  text: string[]
  links?: InlineLink[]
  clip: PageClip
  /** A document shown under the row. It opens full size in a new tab. */
  figure?: { id: string; src: string; width: number; height: number; alt: string; caption: string }
  /** A question for Kanchi about this row. It shows on localhost only, never in a production build. */
  check?: string
}

export interface PageQuestion {
  id: string
  /** The short name, "Find it". */
  name: string
  /** The reader's question, "Where is the data I need?". */
  question: string
  /** The question as it is broken under its station on the opening's drawing, where a long one takes two lines. */
  lines?: string[]
  /** The problem, two or three sentences a paragraph. */
  problem: string[]
  decisions: PageDecision[]
}

/** The page as a build sends it to the browser. In a production build the questions for Kanchi (`check`) are left
 *  out, so they are in no page's source; on localhost they stay, and the page shows them. */
export function forReaders(page: QuestionPage): QuestionPage {
  if (process.env.NODE_ENV !== 'production') return page
  return {
    ...page,
    questions: page.questions.map((q) => ({
      ...q,
      decisions: q.decisions.map((d) => {
        const shown = { ...d }
        delete shown.check
        return shown
      }),
    })),
  }
}

export interface QuestionPage {
  slug: string
  href: string
  title: string
  roleTag: string
  period: string
  /** For the page's metadata. */
  description: string
  /** The paragraph under the title. */
  lead: string
  /** The prototype's own colour: the page's accent, its wash and the panel behind each clip. */
  tint: string
  /** The folder the clips and their posters are in. */
  clips: string
  facts: PageFact[]
  /** Two short pieces side by side under the facts. */
  start: { title: string; text: string }[]
  /** The product's places, each with a line on what it holds. */
  places: { title: string; text: string; image: { src: string; width: number; height: number; alt: string }; items: { name: string; text: string }[] }
  /** The questions as one line of stations: who asks them, and the way back from the last to an earlier one. */
  loop: { title: string; text: string; asks: [string, string]; back: string }
  questions: PageQuestion[]
  results: { id: string; label: string; title: string; text: string; links?: InlineLink[]; head: string[]; rows: string[][] }
  next: NextHandoff
}
