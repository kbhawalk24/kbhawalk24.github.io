'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { MotionConfig, useReducedMotion } from 'motion/react'
import { Pause, Play } from 'lucide-react'
import { event } from '@/lib/analytics'
import { cn } from '@/lib/utils'
import { Reveal } from '@/components/motion-primitives'
import { ContactFooter } from '@/components/contact-footer'
import { SiteHeader } from '@/components/site-header'
import { ScrollBox } from '@/components/question-page'
import { GALLERY, PAIR, PHONE_TILE, placeFigure, type FigurePage, type GalleryFigure, type GalleryRow } from '@/lib/pages/figure-page'

// A case study as a column of short notes that stays beside a gallery of numbered figures (9 Dec 2026: of four
// options drawn on the real page for the data catalog, she picked "Option 2"). The column holds the title, who did
// what, the challenge, how the work was done, the impact and a rail of the five questions. The gallery holds the
// figures, grouped under the questions, then the results, what did not go to plan, and the next case study.
//
// From 1280px the column stays in view while the gallery scrolls (a column taller than the window scrolls with the
// page until its foot is in view, then stays). Below that the column sits over the gallery, its notes in two columns
// from 768px. The gallery lays its tiles at the mockup's sizes, every size a share of its width, so a window shows the
// same part of its clip at any width; under 600px wide each tile is a phone tile a row (app/globals.css, "The
// catalog's figure page").
//
// Every tile on screen plays, silently, from the frame its poster shows. A round button in its corner stops and
// starts it; where there is a pointer it shows when the tile is pointed at or holds the focus. Readers who prefer
// reduced motion see the posters, each with a Play button.

const NOTE = 'font-sans text-[14.5px] leading-[1.46] text-muted-foreground'
const H2 = 'font-heading text-2xl font-semibold leading-[1.2] tracking-[-0.01em]'

type Size = [number, number]

/** The custom properties that place a tile's window and its media, in the wide layout and on a phone. */
function placeVars(f: GalleryFigure, size: Size): React.CSSProperties {
  const w = placeFigure(f.wide, f.media.crop, size[0], size[1])
  const p = placeFigure(f.phone, f.media.crop, PHONE_TILE[0], PHONE_TILE[1])
  return {
    '--w-ar': `${size[0]} / ${size[1]}`,
    '--w-basis': size[0],
    '--wx': w.window.left,
    '--wy': w.window.top,
    '--ww': w.window.width,
    '--wh': w.window.height,
    '--mx': w.media.left,
    '--my': w.media.top,
    '--mw': w.media.width,
    '--mh': w.media.height,
    '--px': p.window.left,
    '--py': p.window.top,
    '--pw': p.window.width,
    '--ph': p.window.height,
    '--qx': p.media.left,
    '--qy': p.media.top,
    '--qw': p.media.width,
    '--qh': p.media.height,
  } as React.CSSProperties
}

function Tile({ f, num, size, slug, strip, eager }: { f: GalleryFigure; num: number; size: Size; slug: string; strip?: boolean; eager?: boolean }) {
  const box = useRef<HTMLElement>(null)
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
  // A clip the browser could not play: the tile stays on its poster, with no button.
  const [failed, setFailed] = useState(false)
  const media = f.media

  useEffect(() => {
    const el = box.current
    const v = video.current
    if (!el || !v) return
    const auto = !reduce && !stopped
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) v.pause()
        else if (auto) v.play().catch(() => {})
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [reduce, stopped])

  const toggle = () => {
    const v = video.current
    if (!v) return
    if (v.paused) {
      setStopped(false)
      v.play().catch(() => {})
    } else {
      setStopped(true)
      v.pause()
    }
  }

  const held = stopped || (still && !playing)
  const label = `FIG ${String(num).padStart(2, '0')}`

  return (
    // A link to a tile (the timeline's to #onboarding) arrives before its row has risen the 24px of its entrance, so
    // the tile keeps that much more room above it than a heading does.
    <figure ref={box} id={f.id} className={cn('fig-tile scroll-mt-[136px]', strip && 'fig-strip')} style={placeVars(f, size)}>
      <div className="fig-ground">
        {media.kind === 'clip' ? (
          <div className="fig-win">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={media.poster} width={media.width} height={media.height} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" className="fig-media" />
            <video
              ref={video}
              src={media.src}
              width={media.width}
              height={media.height}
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
                const v = e.currentTarget
                if (!shown && !v.paused && v.readyState >= 2) setShown(true)
              }}
              onError={() => {
                setFailed(true)
                setShown(false)
                setPlaying(false)
              }}
              className="fig-media"
              style={{ opacity: shown ? 1 : 0 }}
            />
          </div>
        ) : (
          <a
            href={media.src}
            target="_blank"
            rel="noopener noreferrer"
            {...event('figure', { page: slug, item: f.id })}
            className="absolute inset-0 block cursor-zoom-in rounded-[16px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-brand"
          >
            <span className="fig-win block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={media.src} width={media.width} height={media.height} alt={media.alt} loading="lazy" decoding="async" className="fig-media" />
            </span>
            <span className="sr-only"> (opens full size in a new tab)</span>
          </a>
        )}
        {media.kind === 'clip' && !failed && (
          <button
            type="button"
            onClick={toggle}
            aria-label={`${playing ? 'Pause' : 'Play'} ${label}: ${f.title.replace(/\.$/, '')}`}
            data-held={held ? '' : undefined}
            {...event('clip', { card: `catalog-${f.id}`, action: playing ? 'pause' : 'play', via: 'tile' })}
            className="fig-pp absolute bottom-2.5 right-2.5 inline-flex size-7 items-center justify-center rounded-full bg-[rgb(30_39_56/0.74)] text-white transition-[background-color,transform,opacity] duration-200 ease-out after:absolute after:-inset-1.5 hover:bg-[rgb(30_39_56/0.9)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-accent-brand active:scale-95"
          >
            {playing ? <Pause aria-hidden="true" className="size-3 fill-current" strokeWidth={0} /> : <Play aria-hidden="true" className="size-3 translate-x-px fill-current" strokeWidth={0} />}
          </button>
        )}
      </div>
      <figcaption className="fig-cap mt-2.5 px-0.5">
        <span className="label-micro shrink-0 text-muted-foreground">{label}</span>
        <p className="fig-text font-sans text-[14.5px] leading-normal text-muted-foreground">
          <span className="font-semibold text-foreground">{f.title}</span> {f.gloss}
          {f.when && (
            <>
              {' '}
              <span className="whitespace-nowrap text-muted-foreground/70">{f.when}</span>
            </>
          )}
        </p>
      </figcaption>
      {media.kind === 'clip' && f.shows && <p className="sr-only">The clip: {f.shows}</p>}
    </figure>
  )
}

function Row({ row, fp, nums }: { row: GalleryRow; fp: FigurePage; nums: Record<string, number> }) {
  const slug = fp.page.slug
  if ('one' in row) {
    const f = fp.figures[row.one]
    return (
      <Reveal className="fig-row">
        <Tile f={f} num={nums[f.id]} size={[GALLERY, row.height]} slug={slug} strip />
      </Reveal>
    )
  }
  return (
    <Reveal className="fig-row">
      {row.pair.map((id, i) => (
        <Tile key={id} f={fp.figures[id]} num={nums[id]} size={[row.wide === i ? PAIR.wide : PAIR.narrow, row.height]} slug={slug} />
      ))}
    </Reveal>
  )
}

export function FigurePageLayout({ fp }: { fp: FigurePage }) {
  const { page, notes } = fp
  const questions = new Map(page.questions.map((q) => [q.id, q]))
  const order = [fp.hero.figure, ...fp.groups.flatMap((g) => g.rows.flatMap((r) => ('one' in r ? [r.one] : r.pair)))]
  const nums = Object.fromEntries(order.map((id, i) => [id, i + 1]))
  const hero = fp.figures[fp.hero.figure]

  // The column stays 104px from the top, under the floating nav, or, when it is taller than the window allows, as far
  // up as keeps its foot 20px above the window's.
  const col = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = col.current
    if (!el) return
    const fit = () => el.style.setProperty('--stick', `${Math.min(104, window.innerHeight - el.offsetHeight - 20)}px`)
    fit()
    const watch = new ResizeObserver(fit)
    watch.observe(el)
    window.addEventListener('resize', fit)
    return () => {
      watch.disconnect()
      window.removeEventListener('resize', fit)
    }
  }, [])

  // The rail: the question whose heading has passed 40% of the way down the window.
  const [at, setAt] = useState(-1)
  useEffect(() => {
    const ids = fp.groups.map((g) => g.question)
    let frame = 0
    const read = () => {
      frame = 0
      const line = window.innerHeight * 0.4
      let now = -1
      ids.forEach((id, i) => {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) now = i
      })
      setAt(now)
    }
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', ask, { passive: true })
    window.addEventListener('resize', ask)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', ask)
      window.removeEventListener('resize', ask)
    }
  }, [fp.groups])
  const current = at >= 0 ? questions.get(fp.groups[at].question) : undefined

  return (
    <MotionConfig reducedMotion="user">
      <SiteHeader onHome={false} />

      <main id="main" className="mx-auto max-w-[96rem] px-6 pb-24 pt-32 md:px-10 lg:px-14" style={{ '--accent-brand': page.tint } as React.CSSProperties}>
        {/* The wash takes the page's colour, as on the other case studies. */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10"
          style={{
            background: `radial-gradient(circle 1100px at 0% 100%, color-mix(in oklab, ${page.tint} 16%, var(--card)) 0%, transparent 72%), radial-gradient(circle 900px at 100% 0%, color-mix(in oklab, ${page.tint} 8%, var(--card)) 0%, transparent 70%), var(--background)`,
          }}
        />

        <div className="xl:grid xl:grid-cols-[320px_minmax(0,1fr)] xl:gap-x-12">
          <div>
            <header ref={col} className="xl:sticky xl:top-[var(--stick,104px)]">
              <nav aria-label="Breadcrumb" className="flex items-baseline justify-between gap-4">
                <p className="label-micro text-muted-foreground">
                  <Link
                    href="/#work"
                    {...event('nav', { item: 'Design work', via: 'crumb' })}
                    className="-my-1.5 inline-block py-1.5 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-brand"
                  >
                    Design work
                  </Link>
                  <span aria-hidden="true"> / </span>
                  <span aria-current="page" className="text-foreground">
                    {fp.crumb}
                  </span>
                </p>
                {page.next.href && (
                  <Link
                    href={page.next.href}
                    {...event('next-case', { from: page.slug, via: 'crumb' })}
                    className="label-micro -my-1.5 inline-block shrink-0 py-1.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-brand"
                  >
                    Next <span aria-hidden="true">↳</span>
                    <span className="sr-only">case study: {page.next.label}</span>
                  </Link>
                )}
              </nav>

              <h1 className="mt-4 font-heading text-[22px] font-semibold leading-[1.17] tracking-[-0.01em]">{page.title}</h1>
              <p className="mt-2.5 font-sans text-[15px] leading-normal text-foreground">{fp.lead}</p>

              <dl className="mt-5 grid gap-3.5 md:max-xl:grid-cols-2 md:max-xl:gap-x-10">
                {(
                  [
                    ['Role and team', notes.role],
                    ['The challenge', notes.challenge],
                    ['How I worked', notes.how],
                  ] as const
                ).map(([term, text]) => (
                  <div key={term}>
                    <dt className="font-sans text-[14.5px] font-semibold leading-[1.3] text-foreground">{term}</dt>
                    <dd className={cn(NOTE, 'mt-[3px]')}>{text}</dd>
                  </div>
                ))}
                <div>
                  <dt className="font-sans text-[14.5px] font-semibold leading-[1.3] text-foreground">Impact</dt>
                  <dd>
                    <ul className="mt-[5px] grid gap-[5px]">
                      {notes.impact.map((i) => (
                        <li key={i.figure} className="font-sans text-[14.5px] leading-[1.38] text-muted-foreground">
                          <span className="font-semibold text-foreground">{i.figure}</span> {i.text}{' '}
                          <span className="whitespace-nowrap text-muted-foreground/70">{i.when}</span>
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              </dl>

              {/* The five questions, each a link to its figures; filled as they are passed. Only where the column
                  stays beside the gallery. */}
              <nav aria-label="Questions" className="hidden xl:block">
                <div aria-hidden="true" className="mb-[13px] mt-4 border-t border-dashed border-foreground/25" />
                <div className="flex items-center gap-3.5">
                  <ol className="fig-rail">
                    {fp.groups.map((g, i) => {
                      const q = questions.get(g.question)
                      if (!q) return null
                      return (
                        <li key={q.id}>
                          <a
                            href={`#${q.id}`}
                            aria-label={`${q.name}: ${q.question}`}
                            aria-current={i === at ? 'location' : undefined}
                            data-state={i < at ? 'done' : i === at ? 'on' : undefined}
                            {...event('contents', { page: page.slug, item: q.id })}
                            className="fig-dot"
                          />
                        </li>
                      )
                    })}
                  </ol>
                  <p aria-hidden="true" className="font-sans text-[13.5px] leading-[1.3] text-muted-foreground">
                    {current ? (
                      <>
                        <span className="mr-1.5 font-semibold text-foreground">{current.name}</span>
                        {at + 1} of {fp.groups.length}
                      </>
                    ) : (
                      'Five questions'
                    )}
                  </p>
                </div>
              </nav>
            </header>
          </div>

          <div className="fig-gallery mt-9 xl:mt-0">
            <Reveal className="fig-row">
              <Tile f={hero} num={nums[hero.id]} size={[GALLERY, fp.hero.height]} slug={page.slug} strip eager />
            </Reveal>

            {fp.groups.map((g) => {
              const q = questions.get(g.question)
              if (!q) return null
              return (
                <section key={q.id} aria-labelledby={`${q.id}-title`}>
                  <div id={q.id} className="fig-gh scroll-mt-28">
                    <h2 id={`${q.id}-title`} className={H2}>
                      {q.name}
                    </h2>
                    <p className="font-sans text-base leading-[1.4] text-muted-foreground">{q.question}</p>
                  </div>
                  {g.rows.map((row, i) => (
                    <Row key={i} row={row} fp={fp} nums={nums} />
                  ))}
                </section>
              )
            })}

            <section aria-labelledby={`${page.results.id}-title`}>
              <div id={page.results.id} className="fig-gh scroll-mt-28">
                <h2 id={`${page.results.id}-title`} className={H2}>
                  {page.results.title}
                </h2>
              </div>
              <Reveal>
                <ScrollBox label="Results, with whose work each was">
                  <table className="w-full min-w-[560px] border-collapse text-left font-sans text-[14.5px] leading-[1.45]">
                    <thead>
                      <tr>
                        {page.results.head.map((h) => (
                          <th key={h} scope="col" className="label-micro pb-2.5 pr-4 align-bottom font-medium text-muted-foreground">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {page.results.rows.map((row) => (
                        <tr key={row.join('|')} className="border-t border-foreground/10">
                          {row.map((cell, j) => (
                            <td key={j} className={cn('py-[11px] pr-4 align-top', j === 1 ? 'text-foreground' : j === 2 ? 'font-semibold tabular-nums text-foreground' : 'text-muted-foreground')}>
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </ScrollBox>
              </Reveal>
            </section>

            <section aria-labelledby="reflection-title">
              <div className="fig-gh">
                <h2 id="reflection-title" className={H2}>
                  {fp.reflection.title}
                </h2>
              </div>
              <p className="-mt-1 font-sans text-base leading-[1.6] text-foreground/[0.88]">{fp.reflection.text}</p>
            </section>

            {page.next.href && (
              <div className="mt-14 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-foreground/10 pt-[18px]">
                <p className="label-micro text-muted-foreground">Next case study</p>
                <Link
                  href={page.next.href}
                  {...event('next-case', { from: page.slug, via: 'end' })}
                  className="inline-block py-2.5 font-sans text-base font-semibold text-accent-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-brand"
                >
                  {page.next.label}&nbsp;<span aria-hidden="true">→</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>

      <ContactFooter />
    </MotionConfig>
  )
}
