'use client'

import { event } from '@/lib/analytics'
import { useActiveSection } from '@/components/section-nav'
import { NO_REPEATS } from '@/lib/management-no-repeats'
import { PART } from './how-i-manage'
import { Para, PartRow, pictured } from './how-i-manage-no-repeats'
import { CartoonScene, type CartoonId } from './cartoon/cartoon-scene'

// The Management tab's no-repeats version with its pictures as a Mid-century Cartoon, on the local site only (14 Dec
// 2026; how-i-manage.tsx switches to it, and a production build never loads this file). Of ten styles drawn for the
// version's six pictures she answered "Use 10, cartoon". So the words, the artifacts, the links and the Contents card are
// the no-repeats version's (how-i-manage-no-repeats.tsx, lib/management-no-repeats.ts), each part's picture is drawn by
// cartoon/scenes.js, and, as on her mockup sheet, the last part is headed "What changed, and what I learned" and opens on
// the picture of the promotions. The Contents card, its events and the links' events are the tab's, so it adds no event.

const N = NO_REPEATS
const PICTURE: Record<string, CartoonId> = { situation: 'situation', visible: 'visible', upstream: 'upstream', practices: 'practices', understood: 'understood' }
const LAST = { ...N.learned, label: 'What changed', heading: 'What changed, and what I learned' }
const PARTS = [...N.parts.map((p) => ({ id: p.id, label: p.label })), { id: LAST.id, label: LAST.label }]

export function HowIManageCartoon() {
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
                <CartoonScene id={PICTURE[part.id]} />
              </div>
              <div className={`mt-8 grid gap-x-8 gap-y-10 ${part.rows.length > 1 ? 'md:grid-cols-2' : ''}`}>
                {part.rows.map((row) => (
                  <PartRow key={row.paras[0]} row={row} paired={part.rows.some(pictured)} />
                ))}
              </div>
            </section>
          ))}

          <section id={`manage-${LAST.id}`} aria-labelledby="manage-learned-h" className="scroll-mt-24 border-t border-foreground/10 pt-10 md:pt-12">
            <h3 id="manage-learned-h" className={PART}>
              {LAST.heading}
            </h3>
            <div className="mt-6">
              <CartoonScene id="promoted" />
            </div>
            <div className="mt-8 flex flex-col gap-4">
              {LAST.paras.map((t) => (
                <Para key={t} text={t} />
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
