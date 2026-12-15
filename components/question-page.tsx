'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { MotionConfig } from 'motion/react'
import { event } from '@/lib/analytics'
import { cn } from '@/lib/utils'
import type { InlineLink } from '@/lib/pages/types'
import type { PageDecision, QuestionPage } from '@/lib/pages/question-page'
import { Reveal } from '@/components/motion-primitives'
import { ContactFooter } from '@/components/contact-footer'
import { SiteHeader } from '@/components/site-header'
import { Facts } from '@/components/short-page'
import { DecisionClip } from '@/components/decision-clip'

// A case study told as the questions people bring to a product (9 Dec 2026, the redone data catalog page; her pick of
// the mockups, layout 6). Under the title a clip shows the product in use. Then each question is a section: who asks
// and the problem, then one row a decision, across the full width with no Contents card.
//
// The pictures lead and the words are few (her notes on the first build: "this is wayy to verbose" and "we need to
// make the images larger and less text"). From 1280px a row is a narrow column of words beside a clip that takes the
// rest of the row; below that the words sit over a clip as wide as the page. The page is wider than the other case
// studies (96rem against 82rem) so the clips have the room. The page's opening drawing is passed in as children.
//
// Type steps down from a semibold 44px title: question 32, decision 22, the problem 20, text 16, captions 14. Nothing
// is heavier than semibold, and every heading and paragraph runs the width of its column.

const H2 = 'font-heading text-[1.75rem] font-semibold leading-[1.12] tracking-[-0.015em] md:text-[2rem]'
const H3 = 'font-heading text-[1.375rem] font-semibold leading-[1.24] tracking-[-0.01em]'
const BODY = 'text-pretty font-sans text-[17px] leading-[1.6] text-foreground/90'
/** The words beside a clip. */
const WORDS = 'text-pretty font-sans text-base leading-[1.6] text-foreground/90'
/** A question's problem, and the text beside the results' heading. */
const LEDE = 'text-pretty font-sans text-lg leading-[1.5] text-foreground/90 md:text-xl md:leading-[1.5]'
/** A narrow column of words, then a picture across the rest. One column below 1280px. */
const SPLIT = 'grid gap-x-12 xl:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] 2xl:gap-x-14'

/** Text with its inline links to other case studies, each phrase linked at its first occurrence. */
export function Linked({ text, links }: { text: string; links?: InlineLink[] }) {
  if (!links?.length) return <>{text}</>
  const out: React.ReactNode[] = []
  let rest = text
  links.forEach((l, i) => {
    const at = rest.indexOf(l.text)
    if (at < 0) return
    out.push(rest.slice(0, at))
    out.push(
      <Link
        key={i}
        href={l.href}
        {...event('work-card', { card: l.href.split('/').filter(Boolean).pop() ?? l.href, via: 'text' })}
        className="font-medium text-foreground underline decoration-foreground/40 underline-offset-[3px] hover:decoration-foreground"
      >
        {l.text}
      </Link>,
    )
    rest = rest.slice(at + l.text.length)
  })
  out.push(rest)
  return <>{out}</>
}

function readMinutes(page: QuestionPage, words: string[] = []) {
  const parts = [
    page.lead,
    ...page.start.map((s) => s.text),
    page.places.text,
    page.loop.text,
    ...page.questions.flatMap((q) => [...q.problem, ...q.decisions.flatMap((d) => d.text)]),
    page.results.text,
    ...words,
  ]
  return Math.max(2, Math.round(parts.join(' ').split(/\s+/).length / 220))
}

/** A box that scrolls sideways when its content is wider than the window, as the results table is on a phone. Only
 *  while it does scroll is it a stop for the keyboard, with a name, so the arrow keys can move it; where the content
 *  fits it is no stop at all. It is measured after mount, so the server's HTML and the first render agree. */
export function ScrollBox({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const [scrolls, setScrolls] = useState(false)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const measure = () => setScrolls(el.scrollWidth > el.clientWidth + 1)
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  return (
    <div
      ref={box}
      className={cn('min-w-0 max-w-full overflow-x-auto rounded-sm [scrollbar-width:thin] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-brand focus-visible:ring-offset-4', className)}
      {...(scrolls ? { tabIndex: 0, role: 'region', 'aria-label': label } : {})}
    >
      {children}
    </div>
  )
}

/** One decision: a few lines of words beside its clip, and under them any document that belongs to it. */
function Row({ d, page }: { d: PageDecision; page: QuestionPage }) {
  return (
    <div>
      <div className={cn(SPLIT, 'items-center gap-y-5')}>
        <div>
          {d.when && <p className="label-micro text-accent-brand">{d.when}</p>}
          <h3 className={cn(H3, d.when && 'mt-2.5')}>{d.title}</h3>
          {d.text.map((t) => (
            <p key={t} className={cn(WORDS, 'mt-3')}>
              <Linked text={t} links={d.links} />
            </p>
          ))}
        </div>
        <DecisionClip clip={d.clip} base={d.clip.base ?? page.clips} card={`catalog-${d.id}`} label={d.title} tint={page.tint} />
      </div>
      {d.figure && (
        <figure className="mt-10 rounded-[14px] bg-card p-2 shadow-soft">
          <a
            href={d.figure.src}
            target="_blank"
            rel="noopener noreferrer"
            {...event('figure', { page: page.slug, item: d.figure.id })}
            className="block cursor-zoom-in rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-brand"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={d.figure.src} width={d.figure.width} height={d.figure.height} alt={d.figure.alt} loading="lazy" decoding="async" className="h-auto w-full rounded-[10px] bg-card-soft" />
            <span className="sr-only"> (opens full size in a new tab)</span>
          </a>
          <figcaption className="px-4 pb-3 pt-4 text-pretty font-sans text-sm leading-relaxed text-muted-foreground">{d.figure.caption}</figcaption>
        </figure>
      )}
    </div>
  )
}

export function QuestionPageLayout({
  page,
  children,
  outcome,
  words,
}: {
  page: QuestionPage
  /** The opening's drawing, between the two pieces under the facts and the first question. */
  children?: React.ReactNode
  /** A section that takes the place of the results table after the last question. */
  outcome?: React.ReactNode
  /** The words of the sections passed in, so the read time counts them. */
  words?: string[]
}) {
  const { results } = page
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

        <header>
          <p className="label-micro text-accent-brand">
            {page.roleTag} <span className="text-muted-foreground">· {page.period} · {readMinutes(page, words)} min read</span>
          </p>
          <h1 className="mt-4 font-heading text-[2rem] font-semibold leading-[1.1] tracking-[-0.02em] md:text-[2.75rem]">{page.title}</h1>
          <p className="mt-4 text-pretty font-sans text-lg leading-[1.6] text-muted-foreground">{page.lead}</p>
        </header>

        {/* The product in use, before anything is explained. */}
        <DecisionClip clip={page.hero} base={page.hero.base ?? page.clips} card="catalog-hero" label={page.hero.label} tint={page.tint} eager className="mt-9" />

        <Facts facts={page.facts} className="mt-11" />

        <div className="mt-14 grid gap-x-14 gap-y-9 md:grid-cols-2">
          {page.start.map((s) => (
            <div key={s.title}>
              <h2 className={H3}>{s.title}</h2>
              <p className={cn(BODY, 'mt-2.5')}>{s.text}</p>
            </div>
          ))}
        </div>

        {children}

        {page.questions.map((q, i) => (
          <Reveal key={q.id} as="section" className="mt-24 md:mt-32">
            <div id={q.id} className={cn(SPLIT, 'scroll-mt-28 items-start gap-y-4')}>
              <div>
                <p className="label-micro text-accent-brand">
                  Question {i + 1} of {page.questions.length}
                </p>
                <h2 className={cn(H2, 'mt-2.5')}>{q.name}</h2>
                <p className="mt-1.5 font-sans text-lg leading-snug text-muted-foreground">{q.question}</p>
              </div>
              {/* Beside the heading, the problem starts level with the question's name. */}
              <div className="grid gap-3 xl:pt-[26px]">
                {q.problem.map((t) => (
                  <p key={t} className={LEDE}>
                    {t}
                  </p>
                ))}
              </div>
            </div>
            <div className="mt-10 grid gap-14 xl:mt-14 xl:gap-20">
              {q.decisions.map((d) => (
                <Row key={d.id} d={d} page={page} />
              ))}
            </div>
          </Reveal>
        ))}

        {outcome ?? (
        <Reveal as="section" className="mt-24 md:mt-32">
          <div id={results.id} className={cn(SPLIT, 'scroll-mt-28 items-start gap-y-4')}>
            <div>
              <p className="label-micro text-accent-brand">{results.label}</p>
              <h2 className={cn(H2, 'mt-2.5')}>{results.title}</h2>
            </div>
            <p className={cn(LEDE, 'xl:pt-[26px]')}>
              <Linked text={results.text} links={results.links} />
            </p>
          </div>
          <ScrollBox label="Results, with whose work each was" className="mt-8">
            <table className="w-full min-w-[640px] border-collapse text-left font-sans text-[15px] leading-[1.45]">
              <thead>
                <tr>
                  {results.head.map((h) => (
                    <th key={h} scope="col" className="label-micro border-b border-foreground/20 pb-3 pr-5 align-bottom text-muted-foreground">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {results.rows.map((row) => (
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
        )}

        <Reveal as="section" className="mt-24">
          <aside aria-label="Next case study" className="rounded-[14px] bg-card p-6 shadow-soft">
            <p className="label-micro text-muted-foreground">Next case study</p>
            <p className={cn(BODY, 'mt-3')}>{page.next.text}</p>
            {page.next.href && (
              <Link
                href={page.next.href}
                {...event('next-case', { from: page.slug })}
                className="mt-4 inline-flex min-h-11 items-center gap-2 font-sans text-base font-semibold text-accent-brand transition-colors hover:underline"
              >
                {page.next.label} <span aria-hidden="true">→</span>
              </Link>
            )}
          </aside>
        </Reveal>
      </main>

      <ContactFooter />
    </MotionConfig>
  )
}
