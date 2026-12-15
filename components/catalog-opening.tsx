import { event } from '@/lib/analytics'
import type { QuestionPage } from '@/lib/pages/question-page'

// The opening of the redone catalog case study (9 Dec 2026, her pick of the mockups, opening 3): the catalog's own
// top bar with a note hung from each of its four places, then the five questions as stations on one drawn line, with
// who asks each and the way back from the owner's work to trust. The stations are the page's contents: each is a link
// to its section.
//
// The drawing is in the Management tab's manner (flat shapes, a dark outline, the site's blue) and is still, as she
// picked it. It is built in HTML so that its words stay their own size at every width: stations across from 768px,
// and down one line on a phone.

const INK = '#1e2738'
const LINE = '#c9ced8'
const PALE = '#cfdff9'
const B = '#1f4a8a'

const H = 'font-heading text-[1.375rem] font-semibold leading-[1.24] tracking-[-0.01em]'
const BODY = 'text-pretty font-sans text-[17px] leading-[1.6] text-foreground/90'
// The page's own split (components/question-page.tsx): a narrow column of words, then the rest. One column below 1280px.
const SPLIT = 'grid items-start gap-x-12 gap-y-2.5 xl:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] 2xl:gap-x-14'

const S = { stroke: INK, strokeWidth: 2.2, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const
const GREY = { stroke: LINE, strokeWidth: 2.2, strokeLinecap: 'round' } as const
const TICK = { fill: 'none', stroke: B, strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

/** One small picture a question, each in a 64 by 64 box: a search and its results, a table between what feeds it and
 *  what it feeds, a score, a key, a list of things to fix. */
const ICONS = [
  <>
    <rect x="6" y="10" width="52" height="17" rx="5" fill="#fff" stroke={INK} strokeWidth="2.2" />
    <circle cx="16" cy="18" r="4" {...S} />
    <line x1="19" y1="21" x2="22" y2="24" {...S} />
    <rect x="6" y="34" width="52" height="9" rx="3" fill={PALE} />
    <line x1="8" y1="50" x2="34" y2="50" {...GREY} />
    <line x1="8" y1="57" x2="44" y2="57" {...GREY} />
  </>,
  <>
    <path d="M17 14 C 26 14, 24 32, 32 32 M17 32 H32 M17 50 C 26 50, 24 32, 32 32" stroke={LINE} strokeWidth="2" fill="none" />
    <path d="M32 32 C 42 32, 40 18, 48 18 M32 32 C 42 32, 40 46, 48 46" fill="none" stroke={B} strokeWidth="2.2" />
    <rect x="5" y="8" width="12" height="12" rx="3" fill="#fff" stroke={INK} strokeWidth="2" />
    <rect x="5" y="26" width="12" height="12" rx="3" fill="#fff" stroke={INK} strokeWidth="2" />
    <rect x="5" y="44" width="12" height="12" rx="3" fill="#fff" stroke={INK} strokeWidth="2" />
    <circle cx="32" cy="32" r="5.5" fill={INK} />
    <rect x="48" y="12" width="12" height="12" rx="3" fill={B} />
    <rect x="48" y="40" width="12" height="12" rx="3" fill={B} />
  </>,
  <>
    <rect x="8" y="8" width="48" height="48" rx="9" fill="#fff" stroke={INK} strokeWidth="2.2" />
    <path d="M32 15 l4.1 8.4 l9.2 1.3 l-6.7 6.5 l1.6 9.2 l-8.2 -4.3 l-8.2 4.3 l1.6 -9.2 l-6.7 -6.5 l9.2 -1.3 z" fill={B} />
    <rect x="15" y="45" width="6" height="6" rx="1.5" fill={B} />
    <rect x="24" y="45" width="6" height="6" rx="1.5" fill={B} />
    <rect x="33" y="45" width="6" height="6" rx="1.5" fill={B} />
    <rect x="42" y="45" width="6" height="6" rx="1.5" fill={PALE} />
  </>,
  <>
    <circle cx="19" cy="32" r="11" fill="#fff" stroke={INK} strokeWidth="2.2" />
    <circle cx="19" cy="32" r="3.6" fill={B} />
    <path d="M30 32 H58 M48 32 v8 M55 32 v6" {...S} />
  </>,
  <>
    <rect x="8" y="8" width="48" height="48" rx="9" fill="#fff" stroke={INK} strokeWidth="2.2" />
    <path d="M16 21 l3.5 3.8 l6.5 -7.2" {...TICK} />
    <line x1="32" y1="21" x2="48" y2="21" {...GREY} />
    <path d="M16 33 l3.5 3.8 l6.5 -7.2" {...TICK} />
    <line x1="32" y1="33" x2="44" y2="33" {...GREY} />
    <rect x="16" y="41" width="9" height="9" rx="2" fill="#fff" stroke={INK} strokeWidth="1.8" />
    <line x1="32" y1="45.5" x2="48" y2="45.5" {...GREY} />
  </>,
]

/** Where each of the four words sits on the top bar, as a share of the bar's width. */
const WORDS = [24.25, 34.83, 46.33, 56.5]

/** The catalog's own top bar, with a note hung from each of its four places. */
function Places({ page }: { page: QuestionPage }) {
  const { places } = page
  return (
    <section className="mt-[72px]">
      <div className={SPLIT}>
        <h2 className={H}>{places.title}</h2>
        <p className={BODY}>{places.text}</p>
      </div>
      {/* The bar is cut to its four words on a phone and to its left part on a tablet, so the words stay readable. */}
      <div className="relative mt-[26px] overflow-hidden rounded-[10px] bg-[#f4f5f8] shadow-[0_1px_2px_rgb(23_21_28/0.04),0_14px_34px_-18px_rgb(23_21_28/0.16),0_0_0_1px_rgb(30_39_56/0.08)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={places.image.src}
          width={places.image.width}
          height={places.image.height}
          alt={places.image.alt}
          decoding="async"
          className="-ml-[38%] block h-auto w-[216%] max-w-none sm:ml-0 sm:w-[140%] lg:w-full"
        />
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[6%] sm:hidden" style={{ background: 'linear-gradient(to left, rgb(244 245 248 / 0), #f4f5f8)' }} />
        <span aria-hidden="true" className="absolute inset-y-0 right-0 w-[6%] sm:w-[7%] lg:w-[22%]" style={{ background: 'linear-gradient(to right, rgb(244 245 248 / 0), #f4f5f8 96%)' }} />
      </div>
      {/* The leaders: from each word on the bar, down and across to its note. Only where the whole bar is shown. */}
      <div aria-hidden="true" className="relative hidden h-[54px] lg:block">
        <svg viewBox="0 0 100 54" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
          {WORDS.map((x, i) => (
            <path key={i} d={`M${x} 0 V22 H${i * 25 + 1} V54`} fill="none" stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
        {WORDS.map((x, i) => (
          <span key={i} className="absolute top-[2px] size-[6.4px] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ left: `${x}%`, background: page.tint }} />
        ))}
      </div>
      <ul className="grid gap-x-8 gap-y-5 pt-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:pt-0.5">
        {places.items.map((it) => (
          <li key={it.name} className="lg:pl-[4%] lg:pr-6">
            <b className="block font-sans text-base font-semibold text-foreground">{it.name}</b>
            <span className="mt-1 block font-sans text-sm leading-[1.6] text-muted-foreground">{it.text}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** A bracket over the stations one kind of person asks, with who they are above it. Stations are counted from 0. */
function Asks({ from, to, label }: { from: number; to: number; label: string }) {
  // A station sits at the middle of its fifth; the bracket reaches a little past the first and last of its stations.
  const left = from * 20 + 10 - 6.2
  const right = 100 - (to * 20 + 10 + 6.2)
  return (
    <span className="absolute inset-y-0" style={{ left: `${left}%`, right: `${right}%` }}>
      <span className="label-micro absolute left-1/2 top-0 -translate-x-1/2 whitespace-nowrap text-muted-foreground">{label}</span>
      <span className="absolute inset-x-0 bottom-0 h-2 rounded-t-[1px] border-x-[1.6px] border-t-[1.6px]" style={{ borderColor: LINE }} />
    </span>
  )
}

/** The five questions as stations on one line. */
function Loop({ page }: { page: QuestionPage }) {
  const { loop, questions } = page
  const last = questions.length - 1
  const link = (id: string) => ({ href: `#${id}`, ...event('contents', { page: page.slug, item: id }) })
  return (
    <section className="mt-[72px]">
      <div className={SPLIT}>
        <h2 className={H}>{loop.title}</h2>
        <p className={BODY}>{loop.text}</p>
      </div>
      <nav aria-label="The five questions" className="mt-6 rounded-2xl px-5 pb-6 pt-[26px] sm:px-8" style={{ background: `color-mix(in oklab, ${page.tint} 6%, transparent)` }}>
        {/* Across, from a tablet up. */}
        <div className="hidden md:block">
          <div aria-hidden="true" className="relative h-[30px]">
            <Asks from={0} to={last - 1} label={loop.asks[0]} />
            <Asks from={last} to={last} label={loop.asks[1]} />
          </div>
          <div className="relative mt-[34px]">
            <span aria-hidden="true" className="absolute top-0 h-[2.4px] -translate-y-1/2 rounded-full" style={{ left: '3.8%', right: '3.8%', background: INK }} />
            <ol className="grid grid-cols-5">
              {questions.map((q, i) => (
                <li key={q.id} className="relative flex justify-center">
                  <span aria-hidden="true" className="absolute left-1/2 top-0 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-[2.2px] bg-white" style={{ borderColor: INK }} />
                  <a {...link(q.id)} className="group flex flex-col items-center rounded-lg px-1.5 pb-1 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-brand focus-visible:ring-offset-4 focus-visible:ring-offset-transparent">
                    <span aria-hidden="true" className="h-[22px] w-[2.2px]" style={{ background: INK }} />
                    <svg viewBox="0 0 64 64" aria-hidden="true" className="mt-1 size-16">
                      {ICONS[i]}
                    </svg>
                    <span className="mt-3 font-sans text-[17px] font-semibold leading-tight text-foreground underline-offset-4 group-hover:underline">{q.name}</span>
                    <span className="mt-2 text-pretty font-sans text-[13.5px] font-medium leading-[19px] text-muted-foreground">
                      {/* A question's own line break holds from 1024px, where a station has room for it. */}
                      {q.lines
                        ? q.lines.map((l, k) => (
                            <span key={l} className="lg:block">
                              {k > 0 ? ' ' : ''}
                              {l}
                            </span>
                          ))
                        : q.question}
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
          {/* The way back: from the owner's station round to trust, the third. */}
          <div aria-hidden="true" className="relative mt-2 h-10">
            <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
              <path d="M90 0 V28 H50 V3" fill="none" stroke={page.tint} strokeWidth="2" strokeDasharray="2 7" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </svg>
            <svg viewBox="-8 -2 16 12" className="absolute left-1/2 top-0 h-3 w-4 -translate-x-1/2 overflow-visible">
              <path d="M-6 8 l6 -8 l6 8" fill="none" stroke={page.tint} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <p className="ml-[50%] w-[40%] text-pretty pt-2.5 text-center font-sans text-sm font-medium text-muted-foreground">{loop.back}</p>
        </div>

        {/* Down one line, on a phone. A station's dot is level with the middle of its picture. */}
        <div className="md:hidden">
          <ol>
            {questions.map((q, i) => {
              const label = i === 0 ? loop.asks[0] : i === last ? loop.asks[1] : null
              const dot = (label ? 32 : 0) + 36
              return (
                <li key={q.id} className="relative">
                  {label && <span className="label-micro flex h-8 items-end pb-1 pl-9 text-muted-foreground">{label}</span>}
                  {i > 0 && <span aria-hidden="true" className="absolute left-[5px] top-0 w-[2.4px]" style={{ height: dot, background: INK }} />}
                  {i < last && <span aria-hidden="true" className="absolute bottom-0 left-[5px] w-[2.4px]" style={{ top: dot, background: INK }} />}
                  <span aria-hidden="true" className="absolute left-[11px] h-[2.2px] w-5" style={{ top: dot - 1, background: INK }} />
                  <span aria-hidden="true" className="absolute left-0 size-3 rounded-full border-[2.2px] bg-white" style={{ top: dot - 6, borderColor: INK }} />
                  <a {...link(q.id)} className="flex items-start gap-4 rounded-lg py-3 pl-9 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-brand">
                    <svg viewBox="0 0 64 64" aria-hidden="true" className="size-12 shrink-0">
                      {ICONS[i]}
                    </svg>
                    <span className="pt-0.5">
                      <span className="block font-sans text-[17px] font-semibold leading-tight text-foreground">{q.name}</span>
                      <span className="mt-1 block font-sans text-sm leading-snug text-muted-foreground">{q.question}</span>
                    </span>
                  </a>
                </li>
              )
            })}
          </ol>
          <p className="mt-3 flex items-start gap-3 pl-9 font-sans text-sm font-medium leading-snug text-muted-foreground">
            <svg viewBox="0 0 20 24" aria-hidden="true" className="mt-0.5 h-5 w-4 shrink-0">
              <path d="M10 22 V5" fill="none" stroke={page.tint} strokeWidth="2" strokeDasharray="2 5" strokeLinecap="round" />
              <path d="M4 9 l6 -7 l6 7" fill="none" stroke={page.tint} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {loop.back}
          </p>
        </div>
      </nav>
    </section>
  )
}

export function CatalogOpening({ page }: { page: QuestionPage }) {
  return (
    <>
      <Places page={page} />
      <Loop page={page} />
    </>
  )
}
