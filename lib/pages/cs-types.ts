/**
 * The shape of a case study in the format of the Data Agent case study (10 Dec 2026), shared by the data catalog
 * (lib/pages/catalog-cs.ts) and Search 2.0 (lib/pages/search-cs.ts), and rendered by components/cs-page.tsx.
 *
 * Text marks: **bold**, [a link](/href), and {{a note for Kanchi}}. A note asks what only she can confirm (her case
 * study skill's [You] mark). It is highlighted on the dev server. In a production build the paragraph, list item or
 * dropped option that carries it is left out whole, so nothing unconfirmed reaches the live site.
 */

/** Text with **bold**, [link](/href) and {{note}} marks, and ((mine)), ((team)) or ((shared)) for whose a result is. */
export type CsText = string

/** Whose result a figure is: hers, her team's, or one that many teams share (the catalog review's item 2, 14 Dec
 *  2026). In text, ((mine)), ((team)) and ((shared)) draw the same tag (components/whose-tag.tsx). */
export type Whose = 'mine' | 'team' | 'shared'
export const WHOSE: Record<Whose, string> = { mine: 'My design', team: 'My team', shared: 'Shared' }

/** An annotated still: its size in CSS pixels (the file is twice that) and a box [x, y, w, h] for each note. */
export type CsShot = { w: number; h: number; boxes: Record<string, number[]> }

export type CsIlloId =
  | 'copies'
  | 'onboarding'
  | 'outcomes'
  | 'searches'
  | 'search-figures'
  /** The data agent case study's three figures, as drawn on her page in the rebuilt-catalog project (13 Dec 2026). */
  | 'agent-questions'
  | 'agent-rounds'
  | 'agent-evaluation'

export type CsBlock =
  /** A section. `label` is the small line over its heading (a decision's number and years); `nav` is its name in the
   *  contents, where the heading is longer. `year` and `result` are what the timeline down the left shows for it (the
   *  catalog case study, since 12 Dec 2026): its years, and its result, which opens only while the section is read. */
  | { kind: 'h2'; id: string; text: string; label?: string; nav?: string; year?: string; result?: { fig: string; what: string; whose?: Whose } }
  | { kind: 'p'; text: CsText }
  | { kind: 'list'; items: CsText[] }
  | { kind: 'chose'; text: CsText }
  /** A recording, `<id>.mp4` with its poster `<id>.jpg`, in the page's `media.clips`, or in `base` where it belongs to
   *  another case study (the catalog of 14 Dec 2026 shows the Search 2.0 tabs). */
  | { kind: 'clip'; id: string; label: string; caption: CsText; base?: string }
  /** A note's numbered pin sits left of its box, or above or right of it where the left is taken by the screen's own
   *  words. */
  | { kind: 'shot'; id: string; title: string; alt: string; notes: { k: string; text: CsText; pin?: 'left' | 'top' | 'right' }[] }
  | { kind: 'illo'; id: CsIlloId }
  /** A still picture with no notes and nothing to press (13 Dec 2026): one of her own artifacts, such as a design, a
   *  FigJam board or a screen at launch, or a still of the rebuilt prototype. `src` is the file's path; `w` and `h`
   *  are its size in pixels. */
  | { kind: 'img'; src: string; w: number; h: number; alt: string; caption: CsText }
  /** The data agent case study (13 Dec 2026), pulled from her page in the rebuilt-catalog project, adds four kinds: a
   *  heading inside a section, a quote from her research, a table, and two recordings side by side, each with its
   *  label (`id` as for `clip`). */
  | { kind: 'h3'; id: string; text: string; label?: string }
  | { kind: 'quote'; text: CsText }
  | { kind: 'table'; head: string[]; rows: CsText[][] }
  | { kind: 'pair'; clips: { id: string; label: string }[]; caption: CsText }
  /** A part drawn by a component the page passes to the layout (`slots` on CsPageLayout), such as the catalog's
   *  architecture diagram and its chart of the platform's results (14 Dec 2026, a version on the dev server only). The
   *  component is passed in rather than named here, so its words stay out of the pages that share this layout. */
  | { kind: 'slot'; id: string }
  /** The data agent and Collections case studies (15 Dec 2026) bring two kinds of figure from her pages in the
   *  rebuilt-catalog project, drawn by her own code (components/cs-embed.tsx): a static keynote figure, named by its
   *  id in her illos.js, with `label` saying what it shows; and a looping drawing on a canvas, with its caption. */
  | { kind: 'keynote'; id: string; label: string }
  | { kind: 'loop'; id: string; caption: string }

export interface CsPage {
  slug: string
  href: string
  /** The first part of the `clip` event's card name: `<card>-<recording>`. */
  card: string
  /** Her case study skill asks since 11 Dec 2026 for visuals that are static: an annotated still shows its notes as a
   *  plain numbered list, with nothing that answers a point or a tap. */
  still?: boolean
  title: string
  description: string
  kicker: string
  dek: string
  /** My role, Team, Timeline and Status, each as stacked short lines with a date or count set lighter in brackets. */
  meta: { label: string; lines: { text: string; note?: string }[] }[]
  /** Where the recordings (`<id>.mp4` and `<id>.jpg`) and the stills (`<id>.jpg`) are. */
  media: { clips: string; shots: string }
  shots: Record<string, CsShot>
  /** The opening recording. `frame` is its width and height when its shape is not the prototype recordings' (2400 by
   *  1308), so its window takes its own shape and nothing of it is cut. */
  lead: { id: string; label: string; caption: CsText; frame?: [width: number, height: number] }
  summary: { label: string; text: CsText }[]
  blocks: CsBlock[]
  next: { small: string; title: string; text: string; href: string }
}

const NOTE = /\{\{[^}]+\}\}/

/** A heading's line or a timeline's years with any note taken out, and the separator before it: "Layer 6 · {{years?}}"
 *  becomes "Layer 6", and "{{to confirm}}" an empty string, which keeps the section in the timeline's line. */
const bare = (t: string) => t.replace(/\s*·?\s*\{\{[^}]+\}\}/g, '').trim()

/** In a production build, every paragraph, list item, note and dropped option that still carries a note for Kanchi is
 *  taken out on the server, before the page reaches the browser, so an unconfirmed sentence is in neither the page nor
 *  its source. A note in a heading's line or a section's years is taken out on its own. On the dev server the page is
 *  whole, with the notes highlighted. */
export function publishable(page: CsPage): CsPage {
  if (process.env.NODE_ENV !== 'production') return page
  const open = (t: CsText) => !NOTE.test(t)
  return {
    ...page,
    blocks: page.blocks.flatMap((b): CsBlock[] => {
      if (b.kind === 'h2') return [{ ...b, label: b.label === undefined ? undefined : bare(b.label), year: b.year === undefined ? undefined : bare(b.year) }]
      if (b.kind === 'p' || b.kind === 'chose' || b.kind === 'quote') return open(b.text) ? [b] : []
      if (b.kind === 'table') return [{ ...b, rows: b.rows.filter((r) => r.every(open)) }]
      if (b.kind === 'list') {
        const items = b.items.filter(open)
        return items.length ? [{ ...b, items }] : []
      }
      if (b.kind === 'shot') return [{ ...b, notes: b.notes.filter((n) => open(n.text)) }]
      return [b]
    }),
  }
}
