import { cn } from '@/lib/utils'
import { Reveal } from '@/components/motion-primitives'
import { ScrollBox } from '@/components/question-page'
import { WhoseTag } from '@/components/whose-tag'
import type { Architecture, ArchOwner, Impact } from '@/lib/pages/catalog-arch'

// Two sections of the catalog case study as its own, larger case (14 Dec 2026, localhost only; words and sources in
// lib/pages/catalog-arch.ts). Her request: "show the architecture of the tool and how it evolved as i design it", and
// "look at this overall impact of the work that data platform has delivered over the years to answer the overarching
// question of so what?"
//
// The architecture is a stack of layers, the ways in on top and what the catalog holds at the foot, each a band with
// the parts it gained in each fiscal year. From 1280px the parts stand in the columns of their years, under her role
// at the time; below that each band lists its parts in order, each with its year. The fill says whose design a part
// was: mine, my team's, there before me, or proposed and not built. Nothing is heavier than semibold, and no block is
// filled with a strong colour: the bands are white, a part of mine is a pale wash of the page's blue.
//
// What it delivered opens on the answer, then a chart of the three ways the time to data was measured, the figures
// the platform reported, what the data agent reads, and every result with whose it was. The chart is the one place
// with a scale: log time, a minute to over a month, so that days, hours and minutes fit on one line; each row is a
// separate measure with its own source, and every point is labelled, so it needs no hover.

/** As in components/question-page.tsx. */
const H2 = 'font-heading text-[1.75rem] font-semibold leading-[1.12] tracking-[-0.015em] md:text-[2rem]'
const H3 = 'font-heading text-[1.375rem] font-semibold leading-[1.24] tracking-[-0.01em]'
const BODY = 'text-pretty font-sans text-[17px] leading-[1.6] text-foreground/90'
const LEDE = 'text-pretty font-sans text-lg leading-[1.5] text-foreground/90 md:text-xl md:leading-[1.5]'
const SPLIT = 'grid gap-x-12 xl:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] 2xl:gap-x-14'

const WASH = 'color-mix(in oklab, var(--accent-brand) 11%, white)'
const EDGE = 'color-mix(in oklab, var(--accent-brand) 62%, white)'

// Her parts and her team's are filled, with no border (her rule: no card borders). Only a part that was not her team's
// design, there before her, or that did not ship, is drawn as an outline, the diagram's mark for "not ours" or "not real".
const PART: Record<ArchOwner, string> = {
  mine: 'border border-transparent bg-[var(--wash)]',
  team: 'border border-transparent bg-foreground/[5.5%]',
  before: 'border border-dotted border-foreground/35',
  proposed: 'border border-dashed border-[var(--edge)]',
}

function Heading({ id, label, title, text }: { id: string; label: string; title: string; text: string }) {
  return (
    <div id={id} className={cn(SPLIT, 'scroll-mt-28 items-start gap-y-4')}>
      <div>
        <p className="label-micro text-accent-brand">{label}</p>
        <h2 className={cn(H2, 'mt-2.5')}>{title}</h2>
      </div>
      <p className={cn(LEDE, 'xl:pt-[26px]')}>{text}</p>
    </div>
  )
}

function Swatch({ owner }: { owner: ArchOwner }) {
  return <span aria-hidden="true" className={cn('inline-block h-3.5 w-6 shrink-0 rounded-[4px]', PART[owner])} />
}

/** The diagram alone: the legend, her role and the years over the columns, the layers, and the notes. */
export function ArchDiagram({ arch, className }: { arch: Architecture; className?: string }) {
  const cols = arch.columns.length
  const owners = Object.keys(arch.legend) as ArchOwner[]
  return (
      <figure className={className} style={{ '--wash': WASH, '--edge': EDGE } as React.CSSProperties}>
        <ul aria-label="Whose design each part was" className="flex flex-wrap gap-x-6 gap-y-2.5 font-sans text-[13px] text-muted-foreground">
          {owners.map((o) => (
            <li key={o} className="flex items-center gap-2">
              <Swatch owner={o} />
              {arch.legend[o]}
            </li>
          ))}
        </ul>

        {/* From 1280px: her role, then the years, over the columns the parts stand in. */}
        <div aria-hidden="true" className="mt-8 hidden gap-x-2 xl:grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {arch.roles.map((r) => (
            <div key={r.text} style={{ gridColumn: `${r.from + 1} / ${r.to + 2}` }}>
              <p className="font-sans text-[13px] font-medium text-foreground/80">{r.text}</p>
              <div className="mt-1.5 h-2 rounded-t-[3px] border-x border-t border-foreground/25" />
            </div>
          ))}
        </div>
        <div aria-hidden="true" className="mt-3 hidden gap-x-2 xl:grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {arch.columns.map((c) => (
            <div key={c.title}>
              <p className={cn('label-micro', c.proposed ? 'text-muted-foreground' : 'text-foreground')}>{c.title}</p>
              <p className="mt-0.5 font-sans text-[12px] text-muted-foreground">{c.sub}</p>
            </div>
          ))}
        </div>

        <ol className="mt-3 border-b border-foreground/[12%] max-xl:mt-6" aria-label="The catalog’s layers, from the ways in down to what it holds">
          {arch.layers.map((layer) => (
            <li key={layer.id} className="border-t border-foreground/[12%] pb-4 pt-3">
              <p className="flex flex-wrap items-baseline gap-x-2.5">
                <span className="label-micro text-foreground">{layer.name}</span>
                <span className="font-sans text-[13px] text-muted-foreground">{layer.note}</span>
              </p>
              <ul className="mt-2.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-flow-row-dense xl:[grid-template-columns:repeat(var(--cols),minmax(0,1fr))]" style={{ '--cols': cols } as React.CSSProperties}>
                {layer.items.map((item) => (
                  <li
                    key={item.title}
                    className={cn('rounded-[8px] px-2.5 py-1.5 xl:[grid-column:var(--col)]', PART[item.owner])}
                    style={{ '--col': item.col + 1 } as React.CSSProperties}
                  >
                    <span className="label-micro block text-muted-foreground xl:sr-only">{arch.columns[item.col].title}</span>
                    <span className={cn('block font-sans text-[13px] font-medium leading-[1.3]', item.owner === 'proposed' || item.owner === 'before' ? 'text-foreground/75' : 'text-foreground')}>
                      {item.title}
                    </span>
                    {item.detail && <span className="mt-0.5 block font-sans text-[12px] leading-[1.35] text-muted-foreground">{item.detail}</span>}
                    <span className="sr-only">. {arch.legend[item.owner]}.</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <figcaption className="mt-6 grid gap-x-12 gap-y-3 md:grid-cols-2">
          <p className="font-sans text-[15px] leading-[1.55] text-muted-foreground xl:hidden">Intuit’s fiscal year runs from August to July.</p>
          {arch.notes.map((n) => (
            <p key={n} className="text-pretty font-sans text-[15px] leading-[1.55] text-muted-foreground">
              {n}
            </p>
          ))}
        </figcaption>
      </figure>
  )
}

/** The diagram as a section of the five questions layout, under its own heading. */
export function CatalogArchitecture({ arch }: { arch: Architecture }) {
  return (
    <Reveal as="section" className="mt-24 md:mt-32">
      <Heading id={arch.id} label={arch.label} title={arch.title} text={arch.text} />
      <ArchDiagram arch={arch} className="mt-10" />
    </Reveal>
  )
}

/** Log time, from about 20 seconds to about five months, so a minute, an hour, a day and a month share one line, with
 *  room right of 45 days for its label on a phone. */
const LO = -0.5
const HI = 5.75
const at = (min: number) => ((Math.log10(min) - LO) / (HI - LO)) * 100

export function TimeChart({ chart }: { chart: Impact['chart'] }) {
  return (
    <figure>
      <figcaption>
        <h3 className={H3}>{chart.title}</h3>
        <p className="mt-1.5 font-sans text-[15px] text-muted-foreground">{chart.sub}</p>
        <p aria-hidden="true" className="mt-3 flex gap-5 font-sans text-[13px] text-muted-foreground">
          <span className="flex items-center gap-2">
            <span className="size-3 rounded-full border-2 border-accent-brand bg-background" />
            Before
          </span>
          <span className="flex items-center gap-2">
            <span className="size-3 rounded-full bg-accent-brand" />
            After
          </span>
        </p>
      </figcaption>
      {/* Under 640px the three measures are a list of before and after: plotted, the first row's points sat past the
          screen's edge until the reader swiped. */}
      <ul className="mt-6 grid gap-5 sm:hidden">
        {chart.rows.map((r) => (
          <li key={r.name} className="border-t border-foreground/10 pt-3">
            <p className="font-sans text-[15px] leading-snug">
              <span className="font-semibold text-foreground">{r.name}</span> <span className="text-muted-foreground">· {r.what}</span>
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-x-6">
              {[
                { key: 'Before', v: r.from, dot: 'border-2 border-accent-brand bg-background', ink: 'text-foreground/70' },
                { key: 'After', v: r.to, dot: 'bg-accent-brand', ink: 'text-foreground' },
              ].map((c) => (
                <p key={c.key} className="flex items-start gap-2">
                  <span aria-hidden="true" className={cn('mt-[5px] size-3 shrink-0 rounded-full', c.dot)} />
                  <span>
                    <span className="sr-only">{c.key}: </span>
                    <span className={cn('block font-sans text-[15px] font-semibold leading-tight', c.ink)}>{c.v.label}</span>
                    <span className="block font-sans text-[12px] leading-tight text-muted-foreground">{c.v.when}</span>
                  </span>
                </p>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <ScrollBox label={chart.title} className="mt-7 max-sm:hidden">
        <div className="min-w-[560px]">
          <ul className="grid gap-5">
            {chart.rows.map((r) => {
              const a = at(r.to.min)
              const b = at(r.from.min)
              return (
                <li key={r.name}>
                  <p className="font-sans text-[15px] leading-snug">
                    <span className="font-semibold text-foreground">{r.name}</span> <span className="text-muted-foreground">· {r.what}</span>
                  </p>
                  <div className="relative mt-1 h-12" title={`${r.from.label} (${r.from.when}) to ${r.to.label} (${r.to.when})`}>
                    {chart.ticks.map((t) => (
                      <span key={t.label} aria-hidden="true" className="absolute inset-y-0 w-px bg-foreground/10" style={{ left: `${at(t.min)}%` }} />
                    ))}
                    {/* The line from the earlier time, a hollow dot, to the later, a filled one. */}
                    <span aria-hidden="true" className="absolute top-1/2 h-[2px] -translate-y-1/2 bg-accent-brand" style={{ left: `${a}%`, width: `${b - a}%` }} />
                    <span
                      aria-hidden="true"
                      className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-accent-brand bg-background ring-2 ring-background"
                      style={{ left: `${b}%` }}
                    />
                    <span aria-hidden="true" className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-brand ring-2 ring-background" style={{ left: `${a}%` }} />
                    <span className="absolute top-1/2 -translate-y-1/2 text-right" style={{ right: `calc(${100 - a}% + 14px)` }}>
                      <span className="block whitespace-nowrap font-sans text-[15px] font-semibold leading-tight text-foreground">{r.to.label}</span>
                      <span className="block whitespace-nowrap font-sans text-[12px] leading-tight text-muted-foreground">{r.to.when}</span>
                    </span>
                    <span className="absolute top-1/2 -translate-y-1/2" style={{ left: `calc(${b}% + 14px)` }}>
                      <span className="block whitespace-nowrap font-sans text-[15px] font-semibold leading-tight text-foreground/70">{r.from.label}</span>
                      <span className="block whitespace-nowrap font-sans text-[12px] leading-tight text-muted-foreground">{r.from.when}</span>
                    </span>
                    <span className="sr-only">
                      {r.from.label} ({r.from.when}) to {r.to.label} ({r.to.when}).
                    </span>
                  </div>
                </li>
              )
            })}
          </ul>
          <div aria-hidden="true" className="relative mt-2 h-7 border-t border-foreground/15">
            {chart.ticks.map((t) => (
              <span key={t.label} className="absolute top-1.5 -translate-x-1/2 whitespace-nowrap font-sans text-[12px] text-muted-foreground" style={{ left: `${at(t.min)}%` }}>
                {t.label}
              </span>
            ))}
          </div>
        </div>
      </ScrollBox>
    </figure>
  )
}

/** The platform's headline figures, each with what it measures and whose result it is. */
export function ImpactFigures({ figures, className }: { figures: Impact['figures']; className?: string }) {
  return (
    <ul className={cn('grid gap-x-10 gap-y-8 md:grid-cols-2', className)}>
      {figures.map((f) => (
        <li key={f.fig} className="border-t border-foreground/15 pt-4">
          <p className="font-heading text-[1.75rem] font-semibold leading-none tracking-[-0.01em] text-accent-brand">{f.fig}</p>
          <p className="mt-2.5 text-pretty font-sans text-[15px] leading-[1.5] text-foreground/90">{f.text}</p>
          {f.tag ? (
            <p className="mt-2 leading-none">
              <WhoseTag whose={f.tag} />
            </p>
          ) : (
            <p className="mt-1.5 font-sans text-[13px] text-muted-foreground">{f.whose}</p>
          )}
        </li>
      ))}
    </ul>
  )
}

export function PlatformImpact({ impact }: { impact: Impact }) {
  const { table } = impact
  return (
    <Reveal as="section" className="mt-24 md:mt-32">
      <Heading id={impact.id} label={impact.label} title={impact.title} text={impact.text} />

      <div className="mt-12">
        <TimeChart chart={impact.chart} />
      </div>

      <ImpactFigures figures={impact.figures} className="mt-14 xl:grid-cols-4" />

      <div className={cn(SPLIT, 'mt-16 items-start gap-y-3')}>
        <h3 className={H3}>{impact.agent.title}</h3>
        <p className={BODY}>{impact.agent.text}</p>
      </div>

      <h3 className={cn(H3, 'mt-16')}>{table.title}</h3>
      <ScrollBox label="Every result, with whose work each was" className="mt-6">
        <table className="w-full min-w-[640px] border-collapse text-left font-sans text-[15px] leading-[1.45]">
          <thead>
            <tr>
              {table.head.map((h) => (
                <th key={h} scope="col" className="label-micro border-b border-foreground/20 pb-3 pr-5 align-bottom text-muted-foreground">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <tr key={row.join('|')} className="border-b border-foreground/[8%]">
                {row.map((cell, j) => (
                  <td key={j} className={cn('py-3.5 pr-5 align-top', j === 2 ? 'font-semibold tabular-nums text-foreground' : j === 1 ? 'text-foreground/90' : 'text-muted-foreground')}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollBox>
    </Reveal>
  )
}
