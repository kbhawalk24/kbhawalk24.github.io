'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { MotionConfig, useReducedMotion } from 'motion/react'
import { Pause, Play } from 'lucide-react'
import { event } from '@/lib/analytics'
import { cn } from '@/lib/utils'
import type { PageFact } from '@/lib/pages/types'
import type { CaseDecision, CasePage, CaseQuestion, CaseRow, CaseView } from '@/lib/pages/catalog-case'
import { Reveal } from '@/components/motion-primitives'
import { ContactFooter } from '@/components/contact-footer'
import { SiteHeader } from '@/components/site-header'
import { Linked, ScrollBox } from '@/components/question-page'

// A case study in clean type, each question opening across the page and then its pictures (9 Dec 2026, late evening:
// of two layouts drawn on the real page she picked "layout 2", with "I don't want to see awkawardly cut prototypes").
//
// The opening: the title, the product in use, the four facts, who uses it and where it started, the four places of the
// top bar and the five questions. Then each question: its number, name and question on the left; its problem and its
// result on the right; then its pictures, each with its words under it. A tall view stands beside its words from
// 1400px (87.5rem: in rem, so Tailwind orders it after the other breakpoints), and two small ones share a row from
// 1280px. Then what changed, what did not go to plan, and the next case study.
//
// Every picture is a whole view of the prototype in a white window on a pale ground in the page's colour (app/
// globals.css, "The catalog case study as layout 2"). A clip plays while it is on screen, silently, from the frame its
// poster shows, and a round button in the ground's corner stops and starts it; where there is a pointer the button
// shows when the picture is pointed at or holds the focus. Readers who prefer reduced motion see the posters, each with
// a Play button. The hero plays its three views one after another.
//
// Type: League Spartan semibold for headings (title 38px, question 30px, decision 20px), Mulish for text (17px, 16px
// under a picture), mono only for the facts' and the table's labels, the result figures in the page's colour. Nothing
// is heavier than semibold, and every heading and paragraph runs the width of its column.

const H1 = 'font-heading text-[30px] font-semibold leading-[1.14] tracking-[-0.018em] md:text-[38px]'
const H2 = 'font-heading text-[26px] font-semibold leading-[1.15] tracking-[-0.01em] md:text-[30px]'
const H3 = 'font-heading text-xl font-semibold leading-[1.25] tracking-[-0.01em]'
const BODY = 'font-sans text-[17px] leading-[1.6] text-foreground/[0.88]'
const TEXT = 'font-sans text-base leading-[1.6] text-foreground/[0.84]'
const NOTE = 'font-sans text-sm leading-[1.4] text-muted-foreground'
/** A name on the left and its words on the right, from 1024px; one column below. Every grid names its one column
 *  (grid-cols-1) so a wide child, such as the results table, scrolls inside it instead of widening the page. */
const SPLIT = 'grid grid-cols-1 gap-y-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-[72px]'

/** The round button in a picture's corner. */
export function ClipButton({ playing, held, onClick, label, card }: { playing: boolean; held: boolean; onClick: () => void; label: string; card: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${playing ? 'Pause' : 'Play'} the clip: ${label}`}
      data-held={held ? '' : undefined}
      {...event('clip', { card, action: playing ? 'pause' : 'play', via: 'tile' })}
      className="case-pp absolute bottom-2.5 right-2.5 z-10 inline-flex size-8 items-center justify-center rounded-full bg-[rgb(30_39_56/0.74)] text-white transition-[background-color,transform,opacity] duration-200 ease-out after:absolute after:-inset-1.5 hover:bg-[rgb(30_39_56/0.9)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-accent-brand active:scale-95"
    >
      {playing ? <Pause aria-hidden="true" className="size-3.5 fill-current" strokeWidth={0} /> : <Play aria-hidden="true" className="size-3.5 translate-x-px fill-current" strokeWidth={0} />}
    </button>
  )
}

function shape(v: CaseView) {
  return { '--a': v.w / v.h, '--cw': `${v.w}px` } as React.CSSProperties
}

/** One view on its ground: a clip that plays while on screen, a still, or a document that opens full size. */
function View({ v, base, slug, title }: { v: CaseView; base: string; slug: string; title: string }) {
  const ground = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const reduce = useReducedMotion() === true
  // The reader's motion setting is read after mount: it must not change what the first render draws.
  const [still, setStill] = useState(false)
  useEffect(() => setStill(reduce), [reduce])
  const [playing, setPlaying] = useState(false)
  // The clip is laid over its poster only once it is showing a frame.
  const [shown, setShown] = useState(false)
  // Stopped by the reader: it stays stopped until they start it again.
  const [stopped, setStopped] = useState(false)
  // A clip the browser could not play: the picture stays on its poster, with no button.
  const [failed, setFailed] = useState(false)
  const clip = !v.still && !v.image

  useEffect(() => {
    const el = ground.current
    const vid = video.current
    if (!clip || !el || !vid) return
    const auto = !reduce && !stopped
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) vid.pause()
        else if (auto) vid.play().catch(() => {})
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [clip, reduce, stopped])

  const toggle = () => {
    const vid = video.current
    if (!vid) return
    if (vid.paused) {
      setStopped(false)
      vid.play().catch(() => {})
    } else {
      setStopped(true)
      vid.pause()
    }
  }

  return (
    <div ref={ground} className="case-ground">
      {v.image ? (
        <a
          href={v.image}
          target="_blank"
          rel="noopener noreferrer"
          {...event('figure', { page: slug, item: v.id })}
          className="case-win cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-brand focus-visible:ring-offset-2"
          style={shape(v)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={v.image} alt={v.alt} loading="lazy" decoding="async" className="case-media" />
          <span className="sr-only"> (opens full size in a new tab)</span>
        </a>
      ) : (
        <div className="case-win" role="img" aria-label={v.alt} style={shape(v)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${base}/${v.id}.jpg`} alt="" loading="lazy" decoding="async" className="case-media" />
          {clip && (
            <video
              ref={video}
              src={`${base}/${v.id}.mp4`}
              muted
              playsInline
              loop
              preload="none"
              disablePictureInPicture
              disableRemotePlayback
              aria-hidden="true"
              tabIndex={-1}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onTimeUpdate={(e) => {
                const el = e.currentTarget
                if (!shown && !el.paused && el.readyState >= 2) setShown(true)
              }}
              onError={() => {
                setFailed(true)
                setShown(false)
                setPlaying(false)
              }}
              className="case-media"
              style={{ opacity: shown ? 1 : 0 }}
            />
          )}
        </div>
      )}
      {clip && !failed && <ClipButton playing={playing} held={stopped || (still && !playing)} onClick={toggle} label={title} card={`catalog-${v.id}`} />}
    </div>
  )
}

/** The hero: three whole views in one ground, each played through once in turn, then round again. */
function Hero({ page }: { page: CasePage }) {
  const { stages } = page.hero
  const n = stages.length
  const box = useRef<HTMLDivElement>(null)
  const vids = useRef<(HTMLVideoElement | null)[]>([])
  const wait = useRef(0)
  const reduce = useReducedMotion() === true
  const [still, setStill] = useState(false)
  useEffect(() => setStill(reduce), [reduce])
  const [at, setAt] = useState(0)
  const [seen, setSeen] = useState(false)
  // The reader's own play or pause, which wins over playing by itself.
  const [choice, setChoice] = useState<'play' | 'pause' | null>(null)
  const [shown, setShown] = useState<Record<number, boolean>>({})
  const run = seen && (choice === 'play' || (choice === null && !still))

  useEffect(() => {
    const el = box.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const advance = (from: number) => {
    const next = (from + 1) % n
    const v = vids.current[next]
    if (v) v.currentTime = 0
    setAt(next)
  }

  useEffect(() => {
    vids.current.forEach((v, i) => {
      if (v && i !== at) v.pause()
    })
    const v = vids.current[at]
    window.clearTimeout(wait.current)
    if (!v) return
    if (!run) {
      v.pause()
      return
    }
    // The next views load once the first has started.
    vids.current.forEach((w) => {
      if (w && w.preload !== 'auto') w.preload = 'auto'
    })
    if (v.ended) wait.current = window.setTimeout(() => advance(at), 600)
    else v.play().catch(() => {})
    return () => window.clearTimeout(wait.current)
    // advance reads only refs and the stage count
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, run])

  return (
    <div className="case-ground">
      <div ref={box} className="case-hero" role="img" aria-label={page.hero.alt}>
        {stages.map((s, i) => (
          <div key={s.id} className="case-win" style={{ ...shape(s), opacity: i === at ? 1 : 0 }} aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${page.views}/${s.id}.jpg`} alt="" loading={i === 0 ? 'eager' : 'lazy'} decoding="async" fetchPriority={i === 0 ? 'high' : undefined} className="case-media" />
            <video
              ref={(el) => {
                vids.current[i] = el
              }}
              src={`${page.views}/${s.id}.mp4`}
              muted
              playsInline
              preload={i === 0 ? 'auto' : 'metadata'}
              disablePictureInPicture
              disableRemotePlayback
              tabIndex={-1}
              onTimeUpdate={(e) => {
                const el = e.currentTarget
                if (!shown[i] && !el.paused && el.readyState >= 2) setShown((m) => ({ ...m, [i]: true }))
              }}
              onEnded={() => {
                if (i !== at) return
                window.clearTimeout(wait.current)
                // The last view, the access granted, holds a little longer before the search comes round again.
                wait.current = window.setTimeout(() => advance(i), i === n - 1 ? 1600 : 0)
              }}
              className="case-media"
              style={{ opacity: shown[i] ? 1 : 0 }}
            />
          </div>
        ))}
      </div>
      <ClipButton
        playing={run}
        held={choice === 'pause' || (still && choice !== 'play')}
        onClick={() => setChoice(run ? 'pause' : 'play')}
        label="the catalog in use"
        card="catalog-hero"
      />
    </div>
  )
}

export function Facts({ facts }: { facts: PageFact[] }) {
  return (
    <dl className="mt-14 grid grid-cols-2 gap-x-8 gap-y-7 border-y border-foreground/10 pb-6 pt-[22px] lg:grid-cols-4">
      {facts.map((f) => (
        <div key={f.label} className="min-w-0">
          <dt className="label-micro text-muted-foreground">{f.label}</dt>
          <dd className="mt-3 grid gap-1.5">
            {f.lines?.map((line) => (
              <p key={line.text} className="font-sans text-[15px] leading-[1.4] text-foreground">
                {line.text}
                {line.note && <span className="text-muted-foreground"> ({line.note})</span>}
              </p>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** A decision's words under its picture: the title and when on the left, the text on the right, from 768px. Where
 *  two pictures share a row (from 1280px) or a tall one stands beside its words (from 1400px), they stack. */
function Words({ d, stack }: { d: CaseDecision; stack?: 'pair' | 'beside' }) {
  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-y-2 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-x-8 lg:gap-x-[72px]',
        stack === 'pair' && 'xl:grid-cols-1 xl:gap-y-0',
        stack === 'beside' && 'min-[87.5rem]:grid-cols-1 min-[87.5rem]:gap-y-0',
      )}
    >
      <div>
        <h3 className={H3}>{d.title}</h3>
        {d.when && <p className={cn(NOTE, 'mt-[3px]')}>{d.when}</p>}
      </div>
      <p className={cn(TEXT, stack === 'pair' && 'xl:mt-2.5', stack === 'beside' && 'min-[87.5rem]:mt-2.5')}>
        <Linked text={d.text} links={d.links} />
      </p>
    </div>
  )
}

function WorkRow({ row, page }: { row: CaseRow; page: CasePage }) {
  const view = (d: CaseDecision) => <View v={d.view} base={page.views} slug={page.slug} title={d.title} />
  if ('one' in row) {
    const d = page.decisions[row.one]
    return (
      <Reveal>
        <figure>
          {view(d)}
          <figcaption className="mt-[18px]">
            <Words d={d} />
          </figcaption>
        </figure>
      </Reveal>
    )
  }
  if ('beside' in row) {
    // A tall view stands beside its words only from 1400px: narrower, its column would draw it too small to read.
    const d = page.decisions[row.beside]
    return (
      <Reveal>
        <figure className="grid grid-cols-1 gap-y-[18px] min-[87.5rem]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] min-[87.5rem]:gap-x-[72px]">
          <div className="min-[87.5rem]:order-2">{view(d)}</div>
          <figcaption className="min-[87.5rem]:order-1 min-[87.5rem]:pt-10">
            <Words d={d} stack="beside" />
          </figcaption>
        </figure>
      </Reveal>
    )
  }
  return (
    <Reveal className="case-pair">
      {row.pair.map((id) => {
        const d = page.decisions[id]
        return (
          <figure key={id} style={{ '--a': d.view.w / d.view.h } as React.CSSProperties}>
            {view(d)}
            <figcaption className="mt-[18px]">
              <Words d={d} stack="pair" />
            </figcaption>
          </figure>
        )
      })}
    </Reveal>
  )
}

function Question({ q, index, page }: { q: CaseQuestion; index: number; page: CasePage }) {
  return (
    <section id={q.id} aria-labelledby={`${q.id}-title`} className="mt-24 scroll-mt-28 lg:mt-[136px]">
      <Reveal className={SPLIT}>
        <div>
          <p className="font-sans text-sm tabular-nums text-muted-foreground">{String(index + 1).padStart(2, '0')}</p>
          <h2 id={`${q.id}-title`} className={cn(H2, 'mt-1.5')}>
            {q.name}
          </h2>
          <p className="mt-1.5 font-sans text-lg leading-[1.4] text-muted-foreground md:text-[19px]">{q.question}</p>
        </div>
        <div className="lg:pt-6">
          <div className="space-y-3">
            {q.problem.map((p) => (
              <p key={p} className={BODY}>
                {p}
              </p>
            ))}
          </div>
          {q.result && (
            <div className="mt-6 border-t border-foreground/10 pt-[18px]">
              <p className="font-heading text-[30px] font-semibold leading-[1.1] tracking-[-0.01em] text-accent-brand">{q.result.figure}</p>
              <p className="mt-1.5 font-sans text-[14.5px] leading-[1.45] text-muted-foreground">{q.result.text}</p>
            </div>
          )}
        </div>
      </Reveal>
      <div className="mt-12 grid gap-16">
        {q.rows.map((row, k) => (
          <WorkRow key={k} row={row} page={page} />
        ))}
      </div>
    </section>
  )
}

export function CasePageLayout({ page }: { page: CasePage }) {
  const { places, results, reflection, next } = page
  return (
    <MotionConfig reducedMotion="user">
      <SiteHeader onHome={false} />

      <main id="main" className="case-page mx-auto max-w-[96rem] px-6 pb-24 pt-32 md:px-10 lg:px-14" style={{ '--accent-brand': page.tint } as React.CSSProperties}>
        {/* The wash takes the page's colour, as on the other case studies. */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10"
          style={{
            background: `radial-gradient(circle 1100px at 0% 100%, color-mix(in oklab, ${page.tint} 16%, var(--card)) 0%, transparent 72%), radial-gradient(circle 900px at 100% 0%, color-mix(in oklab, ${page.tint} 8%, var(--card)) 0%, transparent 70%), var(--background)`,
          }}
        />

        <header>
          <nav aria-label="Breadcrumb">
            <p className="font-sans text-sm leading-[1.4] text-muted-foreground">
              <Link
                href="/#work"
                {...event('nav', { item: 'Design work', via: 'crumb' })}
                className="-my-1.5 inline-block py-1.5 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-brand"
              >
                Design work
              </Link>
              <span aria-hidden="true" className="mx-1 opacity-60">
                /
              </span>
              <span aria-current="page" className="font-medium text-foreground">
                {page.crumb}
              </span>
            </p>
          </nav>
          <h1 className={cn(H1, 'mt-[18px]')}>{page.title}</h1>
          <p className="mt-3.5 font-sans text-[17px] leading-[1.55] text-foreground/[0.86] md:text-[19px]">{page.lead}</p>
        </header>

        <figure className="mt-10">
          <Hero page={page} />
          <figcaption className="mt-3 font-sans text-sm leading-normal text-muted-foreground">{page.hero.caption}</figcaption>
        </figure>

        <Facts facts={page.facts} />

        <div className="mt-16 grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-x-[72px]">
          {page.intro.map((s) => (
            <section key={s.title}>
              <h2 className={H3}>{s.title}</h2>
              <p className={cn(BODY, 'mt-2')}>{s.text}</p>
            </section>
          ))}
        </div>

        <section aria-labelledby="places-title" className="mt-16 grid grid-cols-1 items-start gap-8 md:grid-cols-2 md:gap-x-[72px]">
          <div>
            <h2 id="places-title" className={H3}>
              {places.title}
            </h2>
            <p className={cn(BODY, 'mt-2')}>{places.text}</p>
          </div>
          <div>
            {/* The bar from its logo to just after Resources: the box ends in the gap before the search field. */}
            <div className="mt-1.5 overflow-hidden rounded-[10px] bg-white shadow-[0_0_0_1px_rgb(30_39_56/0.09),0_14px_30px_-20px_rgb(16_28_54/0.35)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={places.image.src} width={places.image.width} height={places.image.height} alt={places.image.alt} loading="lazy" decoding="async" className="block h-auto w-[160%] max-w-none" />
            </div>
            <ul className="mt-5 grid grid-cols-2 gap-x-8 gap-y-3.5">
              {places.items.map((it) => (
                <li key={it.name}>
                  <p className="font-sans text-[15px] font-semibold leading-[1.4] text-foreground">{it.name}</p>
                  <p className="mt-0.5 font-sans text-[15px] leading-[1.45] text-muted-foreground">{it.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <nav aria-label="The five questions" className="mt-20 lg:mt-[88px]">
          <p className={NOTE}>{page.questionsLabel}</p>
          <ol className="mt-3.5 grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-5 lg:border-t lg:border-foreground/10">
            {page.questions.map((q, i) => (
              <li key={q.id} className="border-t border-foreground/10 lg:border-t-0">
                <a
                  href={`#${q.id}`}
                  {...event('contents', { page: page.slug, item: q.id })}
                  className="group block pb-3 pt-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-brand"
                >
                  <span className="block font-sans text-[13px] tabular-nums text-muted-foreground">{String(i + 1).padStart(2, '0')}</span>
                  <span className="mt-1.5 block font-heading text-[19px] font-semibold leading-[1.2] tracking-[-0.01em] text-foreground transition-colors group-hover:text-accent-brand">{q.name}</span>
                  <span className="mt-1 block font-sans text-[14.5px] leading-[1.4] text-muted-foreground">{q.question}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {page.questions.map((q, i) => (
          <Question key={q.id} q={q} index={i} page={page} />
        ))}

        <section id={results.id} aria-labelledby={`${results.id}-title`} className="mt-24 scroll-mt-28 lg:mt-[136px]">
          <Reveal className={SPLIT}>
            <h2 id={`${results.id}-title`} className={H2}>
              {results.title}
            </h2>
            <div>
              <p className={BODY}>
                <Linked text={results.text} links={results.links} />
              </p>
              <ScrollBox label="Results, with whose work each was" className="mt-7">
                <table className="w-full min-w-[560px] border-collapse text-left font-sans text-[15px] leading-[1.45]">
                  <thead>
                    <tr>
                      {results.head.map((h) => (
                        <th key={h} scope="col" className="label-micro pb-2.5 pr-4 align-bottom font-medium text-muted-foreground">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {results.rows.map((row) => (
                      <tr key={row.join('|')} className="border-t border-foreground/10">
                        {row.map((cell, j) => (
                          <td key={j} className={cn('py-3 pr-4 align-top', j === 1 ? 'text-foreground' : j === 2 ? 'font-semibold tabular-nums text-foreground' : 'text-muted-foreground')}>
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </ScrollBox>
            </div>
          </Reveal>
        </section>

        <section aria-labelledby="reflection-title" className="mt-20 lg:mt-24">
          <Reveal className={SPLIT}>
            <h2 id="reflection-title" className={H2}>
              {reflection.title}
            </h2>
            <p className={BODY}>{reflection.text}</p>
          </Reveal>
        </section>

        {next.href && (
          <div className="mt-20 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-foreground/10 pt-5 lg:mt-24">
            <p className={NOTE}>Next case study</p>
            <Link
              href={next.href}
              {...event('next-case', { from: page.slug, via: 'end' })}
              className="inline-block py-2 font-sans text-[17px] font-semibold text-accent-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-brand"
            >
              {next.label}&nbsp;<span aria-hidden="true">→</span>
            </Link>
          </div>
        )}
      </main>

      <ContactFooter />
    </MotionConfig>
  )
}
