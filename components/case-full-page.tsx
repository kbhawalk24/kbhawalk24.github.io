'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { MotionConfig, useReducedMotion } from 'motion/react'
import { event } from '@/lib/analytics'
import { cn } from '@/lib/utils'
import type { CaseView } from '@/lib/pages/catalog-case'
import type { FullDecision, FullPage, FullQuestion, FullShot, Impact } from '@/lib/pages/catalog-full'
import { Reveal } from '@/components/motion-primitives'
import { ContactFooter } from '@/components/contact-footer'
import { SiteHeader } from '@/components/site-header'
import { Linked } from '@/components/question-page'
import { ClipButton, Facts } from '@/components/case-page'

// The catalog case study as option 3 (10 Dec 2026): "build option 3 from before but make the impact and decisions
// extremely clear". Every picture is the prototype's whole screen, held still; where the behaviour is too small to
// read at that size, a close-up of it stands beside the screen (lib/pages/catalog-full.ts says which).
//
// The opening: the title and lead, then the four headline results (one for each of the first four questions), the
// product in use, the four facts, who uses it and where it started, the four places of the top bar and the five
// questions. Each question opens across the page with its problem; then its decisions, each a picture with its words
// under it: on the left the decision's name, when, and what came of it (the figure in the page's colour, what it
// measures, whose result it is); on the right what I decided and why. Then where the catalog stands, what did not go
// to plan, and the next case study.
//
// A clip plays while it is on screen, silently, from the frame its poster shows; the round button in its ground's
// corner stops and starts it. Readers who prefer reduced motion see the posters, each with a Play button. The grounds,
// windows and button are layout 2's (app/globals.css), with the full screen and its close-up in "The catalog case
// study as option 3".

const H1 = 'font-heading text-[30px] font-semibold leading-[1.14] tracking-[-0.018em] md:text-[38px]'
const H2 = 'font-heading text-[26px] font-semibold leading-[1.15] tracking-[-0.01em] md:text-[30px]'
const H3 = 'font-heading text-xl font-semibold leading-[1.25] tracking-[-0.01em]'
const BODY = 'font-sans text-[17px] leading-[1.6] text-foreground/[0.88]'
const TEXT = 'font-sans text-base leading-[1.6] text-foreground/[0.84]'
const NOTE = 'font-sans text-sm leading-[1.4] text-muted-foreground'
const SPLIT = 'grid grid-cols-1 gap-y-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-x-[72px]'
const FIGURE = 'font-heading font-semibold leading-[1.1] tracking-[-0.01em] text-accent-brand'

function shape(v: CaseView) {
  return { '--a': v.w / v.h, '--cw': `${v.w}px` } as React.CSSProperties
}

/** A clip that plays while its ground is on screen, unless the reader stopped it or prefers reduced motion. */
function useClip(ground: React.RefObject<HTMLElement | null>, on: boolean) {
  const video = useRef<HTMLVideoElement>(null)
  const reduce = useReducedMotion() === true
  // The reader's motion setting is read after mount: it must not change what the first render draws.
  const [still, setStill] = useState(false)
  useEffect(() => setStill(reduce), [reduce])
  const [playing, setPlaying] = useState(false)
  // The clip is laid over its poster only once it is showing a frame.
  const [shown, setShown] = useState(false)
  const [stopped, setStopped] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const el = ground.current
    const vid = video.current
    if (!on || !el || !vid) return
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
  }, [ground, on, reduce, stopped])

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

  const props = {
    ref: video,
    muted: true,
    playsInline: true,
    loop: true,
    preload: 'none' as const,
    disablePictureInPicture: true,
    disableRemotePlayback: true,
    'aria-hidden': true,
    tabIndex: -1,
    onPlay: () => setPlaying(true),
    onPause: () => setPlaying(false),
    onTimeUpdate: (e: React.SyntheticEvent<HTMLVideoElement>) => {
      const el = e.currentTarget
      if (!shown && !el.paused && el.readyState >= 2) setShown(true)
    },
    onError: () => {
      setFailed(true)
      setShown(false)
      setPlaying(false)
    },
    className: 'case-media',
    style: { opacity: shown ? 1 : 0 },
  }
  return { props, playing, held: stopped || (still && !playing), failed, toggle }
}

/** One window: a poster, and the clip over it when this is the window that moves. */
function Win({ src, alt, style, className, clip, eager }: { src: string; alt: string; style: React.CSSProperties; className?: string; clip?: React.ComponentProps<'video'>; eager?: boolean }) {
  return (
    <div className={cn('case-win', className)} role="img" aria-label={alt} style={style}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${src}.jpg`} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" fetchPriority={eager ? 'high' : undefined} className="case-media" />
      {clip && <video src={`${src}.mp4`} {...clip} />}
    </div>
  )
}

/** A decision's picture: the whole screen, its close-up where it has one, or a document that opens full size. */
function Picture({ d, page }: { d: FullDecision; page: FullPage }) {
  const ground = useRef<HTMLDivElement>(null)
  const shot = d.shot
  const close = d.close
  // At most one window moves: the screen, or else its close-up.
  const moves: 'shot' | 'close' | null = shot && !shot.still ? 'shot' : close && !close.still && !close.image ? 'close' : null
  const id = moves === 'shot' ? shot!.id : moves === 'close' ? close!.id : ''
  const c = useClip(ground, moves !== null)

  if (d.doc) {
    const v = d.doc
    return (
      <div className="case-ground">
        <a
          href={v.image}
          target="_blank"
          rel="noopener noreferrer"
          {...event('figure', { page: page.slug, item: v.id })}
          className="case-win cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-brand focus-visible:ring-offset-2"
          style={shape(v)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={v.image} alt={v.alt} loading="lazy" decoding="async" className="case-media" />
          <span className="sr-only"> (opens full size in a new tab)</span>
        </a>
      </div>
    )
  }
  if (!shot) return null

  const screen = <Win src={`${page.full}/${shot.id}`} alt={shot.alt} style={{}} className="full-shot" clip={moves === 'shot' ? c.props : undefined} />
  return (
    <div ref={ground} className="case-ground">
      {close ? (
        // A close-up wider than the screen's own shape goes under it; the others stand beside it from 1280px.
        <div className={cn('full-focus', close.w / close.h > 1.8 && 'is-stacked')}>
          {screen}
          <Win src={`${page.views}/${close.id}`} alt={close.alt} style={shape(close)} clip={moves === 'close' ? c.props : undefined} />
        </div>
      ) : (
        screen
      )}
      {moves && !c.failed && <ClipButton playing={c.playing} held={c.held} onClick={c.toggle} label={d.title} card={`catalog-${id}`} />}
    </div>
  )
}

/** What came of a decision, or of a question in the headline: the figure, what it measures, whose result it is. */
function Result({ r, size }: { r: Impact; size: 'headline' | 'decision' }) {
  return (
    <>
      <p className={cn(FIGURE, size === 'headline' ? 'text-[28px] md:text-[30px]' : 'text-[24px]')}>{r.figure}</p>
      <p className={cn('mt-1.5 font-sans leading-[1.45] text-foreground/[0.82]', size === 'headline' ? 'text-[14.5px]' : 'text-[15px]')}>{r.text}</p>
      <p className="mt-1.5 font-sans text-[13.5px] leading-[1.4] text-muted-foreground">{r.whose}</p>
    </>
  )
}

/** A decision's words under its picture. From 768px: its name, when and result on the left, what I decided and why on
 *  the right. Below that, one column in reading order: name, the decision, then what came of it. */
function Words({ d }: { d: FullDecision }) {
  return (
    <div className="grid grid-cols-1 gap-y-3 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:grid-rows-[auto_1fr] md:gap-x-8 lg:gap-x-[72px]">
      <div className="md:col-start-1 md:row-start-1">
        <h3 className={H3}>{d.title}</h3>
        {d.when && <p className={cn(NOTE, 'mt-[3px]')}>{d.when}</p>}
      </div>
      <p className={cn(TEXT, 'md:col-start-2 md:row-span-2 md:row-start-1')}>
        <Linked text={d.text} links={d.links} />
      </p>
      {d.impact && (
        <div className="mt-2 border-t border-foreground/10 pt-3.5 md:col-start-1 md:row-start-2 md:mt-3">
          <Result r={d.impact} size="decision" />
        </div>
      )}
    </div>
  )
}

function Decision({ id, page }: { id: string; page: FullPage }) {
  const d = page.decisions[id]
  return (
    <Reveal>
      <figure>
        <Picture d={d} page={page} />
        <figcaption className="mt-[18px]">
          <Words d={d} />
        </figcaption>
      </figure>
    </Reveal>
  )
}

function Question({ q, index, page }: { q: FullQuestion; index: number; page: FullPage }) {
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
        <div className="space-y-3 lg:pt-6">
          {q.problem.map((p) => (
            <p key={p} className={BODY}>
              {p}
            </p>
          ))}
        </div>
      </Reveal>
      <div className="mt-12 grid gap-16">
        {q.decisions.map((id) => (
          <Decision key={id} id={id} page={page} />
        ))}
      </div>
    </section>
  )
}

/** The product in use, on its whole screen, round and round. */
function Hero({ shot, page }: { shot: FullShot; page: FullPage }) {
  const ground = useRef<HTMLDivElement>(null)
  const c = useClip(ground, true)
  return (
    <div ref={ground} className="case-ground">
      <Win src={`${page.full}/${shot.id}`} alt={shot.alt} style={{}} className="full-shot" clip={c.props} eager />
      {!c.failed && <ClipButton playing={c.playing} held={c.held} onClick={c.toggle} label="the catalog in use" card="catalog-hero" />}
    </div>
  )
}

export function CaseFullPageLayout({ page }: { page: FullPage }) {
  const { places, now, reflection, next } = page
  return (
    <MotionConfig reducedMotion="user">
      <SiteHeader onHome={false} />

      <main id="main" className="case-page case-full mx-auto max-w-[96rem] px-6 pb-24 pt-32 md:px-10 lg:px-14" style={{ '--accent-brand': page.tint } as React.CSSProperties}>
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

        <section aria-labelledby="headline-title" className="mt-10 border-t border-foreground/10 pt-6">
          <h2 id="headline-title" className="sr-only">
            Results
          </h2>
          <ul className="grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
            {page.headline.map((r) => (
              <li key={r.label} className="min-w-0">
                <p className="label-micro text-muted-foreground">{r.label}</p>
                <div className="mt-2.5">
                  <Result r={r} size="headline" />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <figure className="mt-12">
          <Hero shot={page.hero.shot} page={page} />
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

        <section aria-labelledby="now-title" className="mt-24 lg:mt-[136px]">
          <Reveal className={SPLIT}>
            <h2 id="now-title" className={H2}>
              {now.title}
            </h2>
            <p className={BODY}>{now.text}</p>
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
