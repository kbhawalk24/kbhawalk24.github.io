'use client'

import Link from 'next/link'

import { event } from '@/lib/analytics'
import { useActiveSection } from '@/components/section-nav'
import { HOW_I_MANAGE } from '@/lib/home-content'
import { FIGURES, SHORT, SHORT_CAPTIONS } from '@/lib/management-short'
import { StageGraph } from './stage-graph'
import { AreaIcon } from './visuals'
import { Artifact, Marked, PART, PARTS, PROSE, SHOW_SLOTS, SUB, Slides, Slot, type Fig, type Row } from './how-i-manage'
import { BlueprintScene, type SceneId } from './blueprint/blueprint-scene'

// The Management tab as she picked it from the mockups of 14 Dec 2026, on the local site only (how-i-manage.tsx
// switches to it; a production build never loads this file). Three answers made it:
//  - of six cartoon layouts, option 1: each part's picture is a drawing in the same place, with her chibi from the
//    scroll story in it;
//  - "i need less walls of text and better scanning though", then "do c but less words": each paragraph opens on its
//    point in ink with the rest in grey and the figures highlighted, and keeps only the sentences that carry its facts
//    (lib/management-short.ts, cuts and joins of the tab's own sentences);
//  - "can we visualize diagram in another style while keeping the character", then "Style 1, blueprint": the drawings
//    are fine line work in Ledger Blue, captioned as a drawing names its figures (blueprint/scenes.js).
// Everything else is the tab as it is: the Contents card and its events, the artifacts, the Highlights graph.

const H = HOW_I_MANAGE
const INK = '#141414'
const REST = '#6b6b66' // the grey of the rest of a paragraph, 5.4:1 on white

const plain = (t: string) => t.replace(/\[\[|\]\]/g, '')

/** A paragraph's shorter version; the paragraph itself where it has none; null where it is left out. */
function shorter(t: string): string | null {
  const s = plain(t).trim()
  const k = Object.keys(SHORT).find((key) => s.startsWith(key))
  return k === undefined ? t : SHORT[k]
}

function caption(f: Fig): Fig {
  const k = Object.keys(SHORT_CAPTIONS).find((key) => f.caption.startsWith(key))
  return k ? { ...f, caption: SHORT_CAPTIONS[k] } : f
}

/** The first sentence in ink and the rest in grey; the figures highlighted, unless the paragraph marks its own. Also
 *  used by the version with no repeats (how-i-manage-no-repeats.tsx). */
export function Skim({ text }: { text: string }) {
  const own = text.includes('[[')
  const mark = (s: string) => (own ? s : FIGURES.reduce((acc, f) => acc.split(f).join(`[[${f}]]`), s))
  const m = text.match(/^(.+?[.!?](?:\]\])?)\s+(?=[A-Z‘“[])/)
  const first = m ? m[1] : text
  const rest = m ? text.slice(m[0].length) : ''
  return (
    <>
      <span style={{ color: INK }}>
        <Marked text={mark(first)} />
      </span>
      {rest && (
        <>
          {' '}
          <span style={{ color: REST }}>
            <Marked text={mark(rest)} />
          </span>
        </>
      )}
    </>
  )
}

function Para({ text, className = '' }: { text: string; className?: string }) {
  const t = shorter(text)
  if (t === null) return null
  return (
    <p className={`${PROSE} ${className}`}>
      <Skim text={t} />
    </p>
  )
}

/** The seven areas as the tab lists them, where the opening's drawing would be too small to read. */
function Areas() {
  return (
    <ol className="relative grid gap-x-6 gap-y-4 sm:grid-cols-2">
      {H.areas.map((a) => (
        <li key={a.name} className="flex items-center gap-3.5">
          <AreaIcon name={a.name} className="size-12 flex-none" />
          <span className="flex flex-col gap-0.5">
            <span className="font-sans text-[15px] font-semibold leading-[1.3] text-foreground">{a.name}</span>
            <span className="font-sans text-sm leading-[1.35] text-muted-foreground">{a.gloss}</span>
          </span>
        </li>
      ))}
    </ol>
  )
}

/** A stretch of a part, as on the tab: its paragraphs, then its artifacts. */
function BlueprintRow({ row, paired }: { row: Row; paired: boolean }) {
  const pictures = !!(row.figure || row.figures || row.slides || (SHOW_SLOTS && row.slots?.length))
  return (
    <div className={`flex flex-col gap-5 ${paired ? 'md:row-span-2 md:grid md:grid-rows-subgrid md:gap-y-6' : ''}`}>
      <div className="flex flex-col gap-4">
        {row.paras.map((t) => (
          <Para key={t} text={t} />
        ))}
        {row.link && (
          <Link
            href={row.link.href}
            {...event('work-card', { card: row.link.card, via: 'read' })}
            className="inline-flex min-h-11 items-center gap-2 self-start font-sans text-base font-semibold text-accent-brand hover:underline"
          >
            {row.link.label} <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
      <div className={`flex-col gap-4 ${pictures ? 'flex' : paired ? 'hidden md:flex' : 'hidden'}`}>
        {row.figure && <Artifact f={caption(row.figure)} />}
        {row.figures?.map((f) => <Artifact key={f.src} f={caption(f)} />)}
        {row.slides && <Slides steps={row.slides} />}
        {row.slots?.map((s) => <Slot key={s} label={s} />)}
      </div>
    </div>
  )
}

export function HowIManageBlueprint() {
  const current = useActiveSection(PARTS.map((p) => `manage-${p.id}`)).replace('manage-', '')

  const go = (id: string) => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(`manage-${id}`)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_10rem] lg:gap-8 xl:gap-10">
      <aside className="mb-8 lg:col-start-2 lg:row-start-1 lg:mb-0">
        <div className="lg:sticky lg:top-28 lg:rounded-[14px] lg:bg-card lg:p-5 lg:shadow-soft">
          <nav aria-label="Contents" className="w-full max-w-full overflow-x-auto overflow-y-hidden [scrollbar-width:none] lg:overflow-visible">
            <p className="label-micro hidden text-muted-foreground lg:block">Contents</p>
            <ol className="flex w-max gap-2 lg:mt-3 lg:block lg:w-auto lg:border-l lg:border-foreground/10">
              {PARTS.map((p) => {
                const on = p.id === current
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      aria-current={on ? 'location' : undefined}
                      onClick={() => go(p.id)}
                      {...event('management', { item: `story-${p.id}` })}
                      className={`inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-3.5 py-1.5 text-left font-sans text-sm transition-colors lg:-ml-px lg:flex lg:w-full lg:whitespace-normal lg:rounded-none lg:border-l-2 lg:bg-transparent lg:py-1.5 lg:pl-4 lg:pr-2 lg:leading-snug lg:hover:bg-transparent ${
                        on
                          ? 'bg-primary font-semibold text-primary-foreground lg:border-accent-brand lg:text-foreground'
                          : 'bg-card-soft text-foreground hover:bg-card lg:border-transparent lg:text-muted-foreground lg:hover:border-foreground/25 lg:hover:text-foreground'
                      }`}
                    >
                      {p.label}
                    </button>
                  </li>
                )
              })}
            </ol>
          </nav>
        </div>
      </aside>

      <div className="min-w-0 lg:col-start-1 lg:row-start-1">
        <h2 className="sr-only">Management</h2>
        <div className="flex flex-col gap-4">
          {H.opening.map((t) => (
            <Para key={t} text={t} />
          ))}
        </div>
        <div className="mt-10">
          <BlueprintScene id="opening" fallback={<Areas />} />
        </div>

        <div className="mt-16 flex flex-col gap-16 md:mt-20 md:gap-20">
          {H.parts.map((part) => (
            <section key={part.id} id={`manage-${part.id}`} aria-labelledby={`manage-${part.id}-h`} className="scroll-mt-24 border-t border-foreground/10 pt-10 md:pt-12">
              <h3 id={`manage-${part.id}-h`} className={PART}>
                {part.heading}
              </h3>
              <div className="mt-6">
                <BlueprintScene id={part.id as SceneId} />
              </div>
              <div className={`mt-8 grid gap-x-8 gap-y-10 ${part.rows.length > 1 ? 'md:grid-cols-2' : ''}`}>
                {part.rows.map((row) => (
                  <BlueprintRow key={row.paras[0]} row={row} paired={part.rows.some((r: Row) => !!(r.figure || r.figures || r.slides || (SHOW_SLOTS && r.slots?.length)))} />
                ))}
              </div>
            </section>
          ))}

          <section id={`manage-${H.impact.id}`} aria-labelledby="manage-impact-h" className="scroll-mt-24 border-t border-foreground/10 pt-10 md:pt-12">
            <h3 id="manage-impact-h" className={PART}>
              {H.impact.heading}
            </h3>
            <div className="mt-6">
              <BlueprintScene id="promoted" />
            </div>
            <Para text={H.impact.statement} className="mt-8" />
            <div className="mt-10">
              <StageGraph />
            </div>
            <h4 className={`mt-14 ${SUB}`}>{H.impact.learnedHeading}</h4>
            <div className="mt-4 grid gap-x-12 gap-y-4 md:grid-cols-2">
              {H.impact.learned.map((t) => (
                <Para key={t} text={t} />
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
