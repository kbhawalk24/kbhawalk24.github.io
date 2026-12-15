import type { QuestionPage } from './question-page'

// A case study as a column of short notes that stays beside a gallery of numbered figures (9 Dec 2026, option 2 of
// the mockups she was sent for the data catalog page: "Option 2"). Each figure is a tile: a pale ground in the
// prototype's colour with a window on it onto one part of a clip of the prototype. The figures are grouped under the
// questions of the page they belong to, then come the results table, what did not go to plan, and the next case study.
// Rendered by components/figure-page.tsx.
//
// A tile is drawn at the mockup's sizes and scaled: from 768px the gallery is 960 units wide, a full-width tile is
// 960 wide and a pair is 568 + 20 + 372; below 768px every tile is 342 by 300. Each tile has a shape for each.

/** The part of a frame a window shows, and how the window sits on its tile (the mockup's place()). */
export interface FigureShape {
  /** x, y, width, height on the frame, in the frame's units. */
  box: [number, number, number, number]
  /** The whole box sits on the tile, inside margins: `mx` across (7% of the tile's width unless given), `my` down. */
  fit?: boolean
  mx?: number
  my?: number
  /** Otherwise the window is `k` times the tile's width, anchored to a side (`ax`, `ay`) and running off the far one,
   *  `m` from the anchored edges (30), `mt` from the top when anchored there. */
  k?: number
  ax?: 'l' | 'c' | 'r'
  ay?: 't' | 'c' | 'b'
  m?: number
  mt?: number
}

/** What a window shows: a clip cut to `crop`, or a still image. `crop` is the part of the frame the file covers, in the
 *  same units as the shapes' boxes. */
export type FigureMedia =
  | { kind: 'clip'; src: string; poster: string; width: number; height: number; crop: [number, number, number, number] }
  | { kind: 'still'; src: string; width: number; height: number; crop: [number, number, number, number]; alt: string }

export interface GalleryFigure {
  /** The decision it shows: the tile's anchor, and catalog-<id> in its clip's events. */
  id: string
  /** The caption: its title in the ink, then the rest, then when, lighter. */
  title: string
  gloss: string
  when?: string
  /** What the clip shows, for a reader who cannot see it. */
  shows: string
  media: FigureMedia
  wide: FigureShape
  phone: FigureShape
}

export type GalleryRow =
  | { one: string; height: number }
  /** Two tiles side by side: `wide` is the one that takes 568 of the 960. */
  | { pair: [string, string]; wide: 0 | 1; height: number }

export interface FigurePage {
  page: QuestionPage
  crumb: string
  /** The line under the title. */
  lead: string
  notes: { role: string; challenge: string; how: string; impact: { figure: string; text: string; when: string }[] }
  figures: Record<string, GalleryFigure>
  /** The figure across the top of the gallery, before the first question. */
  hero: { figure: string; height: number }
  /** Each question's rows, by the question's id. */
  groups: { question: string; rows: GalleryRow[] }[]
  reflection: { title: string; text: string }
}

export const GALLERY = 960
export const GALLERY_GAP = 20
export const PAIR = { wide: 568, narrow: 372 }
export const PHONE_TILE: [number, number] = [342, 300]

const pct = (v: number) => `${Math.round(v * 10000) / 10000}%`

/** Where a window sits on a tile `tw` by `th` units, and where its media sits inside it, all as percentages. */
export function placeFigure(shape: FigureShape, crop: [number, number, number, number], tw: number, th: number) {
  const [bx, by, bw, bh] = shape.box
  let w: number, h: number, x: number, y: number
  if (shape.fit) {
    const mx = shape.mx ?? Math.round(tw * 0.07)
    const my = shape.my ?? 28
    const s = Math.min((tw - 2 * mx) / bw, (th - 2 * my) / bh)
    w = bw * s
    h = bh * s
    x = (tw - w) / 2
    y = (th - h) / 2
  } else {
    const k = shape.k ?? 1
    const m = shape.m ?? 30
    w = tw * k
    h = (w * bh) / bw
    x = shape.ax === 'l' ? m : shape.ax === 'r' ? tw - m - w : (tw - w) / 2
    y = shape.ay === 't' ? (shape.mt ?? m) : shape.ay === 'b' ? th - m - h : (th - h) / 2
  }
  const [cx, cy, cw, ch] = crop
  return {
    window: { left: pct((x / tw) * 100), top: pct((y / th) * 100), width: pct((w / tw) * 100), height: pct((h / th) * 100) },
    media: { left: pct(((cx - bx) / bw) * 100), top: pct(((cy - by) / bh) * 100), width: pct((cw / bw) * 100), height: pct((ch / bh) * 100) },
  }
}
