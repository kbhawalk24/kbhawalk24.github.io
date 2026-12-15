'use client'

import Link from 'next/link'

import { event } from '@/lib/analytics'
import { useActiveSection } from '@/components/section-nav'
import { NO_REPEATS } from '@/lib/management-no-repeats'
import { Artifact, PART, PROSE, SHOW_SLOTS, Slides, Slot, type Row } from './how-i-manage'
import { Skim } from './how-i-manage-blueprint'
import { BlueprintScene } from './blueprint/blueprint-scene'

// The Management tab with nothing the landing story or the case studies already say, on the local site only (14 Dec
// 2026; how-i-manage.tsx switches to it, and a production build never loads this file). Her note: "can you make sure
// you don't repeat information that is in the landing narrative or inside case studies?" It is the blueprint version
// she picked, with its words cut to what only this tab tells (lib/management-no-repeats.ts lists what left and where
// it is told instead): no opening drawing of the seven areas, no drawing of the promotions and no Highlights graph,
// a lean drawing for two parts (blueprint/scenes.js: visibleLean, upstreamLean), and a link to the case study that
// tells a result where the tab stops short of it. The Contents card, its events and the links' events are the tab's.

const N = NO_REPEATS
const PARTS = [...N.parts.map((p) => ({ id: p.id, label: p.label })), { id: N.learned.id, label: N.learned.label }]
export const pictured = (r: Row) => !!(r.figure || r.figures || r.slides || (SHOW_SLOTS && r.slots?.length))

export function Para({ text }: { text: string }) {
  return (
    <p className={PROSE}>
      <Skim text={text} />
    </p>
  )
}

/** A stretch of a part: its paragraphs and its link, then its artifacts. */
export function PartRow({ row, paired }: { row: Row; paired: boolean }) {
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
      <div className={`flex-col gap-4 ${pictured(row) ? 'flex' : paired ? 'hidden md:flex' : 'hidden'}`}>
        {row.figure && <Artifact f={row.figure} />}
        {row.figures?.map((f) => <Artifact key={f.src} f={f} />)}
        {row.slides && <Slides steps={row.slides} />}
        {row.slots?.map((s) => <Slot key={s} label={s} />)}
      </div>
    </div>
  )
}

export function HowIManageNoRepeats() {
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
          {N.opening.map((t) => (
            <Para key={t} text={t} />
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-16 md:mt-16 md:gap-20">
          {N.parts.map((part) => (
            <section key={part.id} id={`manage-${part.id}`} aria-labelledby={`manage-${part.id}-h`} className="scroll-mt-24 border-t border-foreground/10 pt-10 md:pt-12">
              <h3 id={`manage-${part.id}-h`} className={PART}>
                {part.heading}
              </h3>
              <div className="mt-6">
                <BlueprintScene id={part.scene} />
              </div>
              <div className={`mt-8 grid gap-x-8 gap-y-10 ${part.rows.length > 1 ? 'md:grid-cols-2' : ''}`}>
                {part.rows.map((row) => (
                  <PartRow key={row.paras[0]} row={row} paired={part.rows.some(pictured)} />
                ))}
              </div>
            </section>
          ))}

          <section id={`manage-${N.learned.id}`} aria-labelledby="manage-learned-h" className="scroll-mt-24 border-t border-foreground/10 pt-10 md:pt-12">
            <h3 id="manage-learned-h" className={PART}>
              {N.learned.heading}
            </h3>
            <div className="mt-6 flex flex-col gap-4">
              {N.learned.paras.map((t) => (
                <Para key={t} text={t} />
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
