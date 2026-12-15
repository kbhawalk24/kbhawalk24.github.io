'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { MotionConfig } from 'motion/react'
import { event } from '@/lib/analytics'
import { cn } from '@/lib/utils'
import type { InlineLink } from '@/lib/pages/types'
import type { PageDecision, QuestionPage } from '@/lib/pages/catalog-v1/question-page'
import { Reveal } from '@/components/motion-primitives'
import { ContactFooter } from '@/components/contact-footer'
import { SiteHeader } from '@/components/site-header'
import { Facts } from '@/components/short-page'
import { DecisionClip } from '@/components/catalog-v1/decision-clip'

// A case study told as the questions people bring to a product (9 Dec 2026, the redone data catalog page; her pick of
// the mockups, layout 6). Each question is a section: who asks, the problem beside it, then one row a decision, the
// decision on the left and a clip of the prototype doing it on the right, across the full width with no Contents
// card. Below 1024px a row stacks, the words over their clip. The page's opening drawing is passed in as children.
//
// Type steps down from a semibold 44px title: question 32, decision 22, text 17, captions 14. Nothing is heavier than
// semibold, and every heading and paragraph runs the width of its column.

const H2 = 'font-heading text-[1.75rem] font-semibold leading-[1.12] tracking-[-0.015em] md:text-[2rem]'
const H3 = 'font-heading text-[1.375rem] font-semibold leading-[1.24] tracking-[-0.01em]'
const BODY = 'text-pretty font-sans text-[17px] leading-[1.65] text-foreground/90'
const SPLIT = 'grid gap-x-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]'

/** Text with its inline links to other case studies, each phrase linked at its first occurrence. */
function Linked({ text, links }: { text: string; links?: InlineLink[] }) {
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

function readMinutes(page: QuestionPage) {
  const parts = [
    page.lead,
    ...page.start.map((s) => s.text),
    page.places.text,
    page.loop.text,
    ...page.questions.flatMap((q) => [...q.problem, ...q.decisions.flatMap((d) => d.text)]),
    page.results.text,
  ]
  return Math.max(3, Math.round(parts.join(' ').split(/\s+/).length / 220))
}

/** A box that scrolls sideways when its content is wider than the window, as the results table is on a phone. Only
 *  while it does scroll is it a stop for the keyboard, with a name, so the arrow keys can move it; where the content
 *  fits it is no stop at all. It is measured after mount, so the server's HTML and the first render agree. */
function ScrollBox({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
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

/** One decision: its words beside its clip, and under them any document that belongs to it. */
function Row({ d, page }: { d: PageDecision; page: QuestionPage }) {
  return (
    <div>
      <div className={cn(SPLIT, 'items-center gap-y-5')}>
        <div>
          {d.when && <p className="label-micro text-accent-brand">{d.when}</p>}
          <h3 className={cn(H3, d.when && 'mt-2.5')}>{d.title}</h3>
          {d.text.map((t) => (
            <p key={t} className={cn(BODY, 'mt-3')}>
              <Linked text={t} links={d.links} />
            </p>
          ))}
          {/* A question the sources do not settle. It is for Kanchi and never leaves localhost. */}
          {process.env.NODE_ENV !== 'production' && d.check && (
            <p className="mt-4 rounded-lg border border-dashed border-foreground/25 px-3 py-2 font-sans text-[13px] leading-snug text-muted-foreground">
              <span className="font-semibold text-foreground">To confirm (shown on localhost only).</span> {d.check}
            </p>
          )}
        </div>
        <DecisionClip clip={d.clip} base={page.clips} card={`catalog-${d.id}`} label={d.title} tint={page.tint} />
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

export function QuestionPageLayout({ page, children }: { page: QuestionPage; children?: React.ReactNode }) {
  const { results } = page
  return (
    <MotionConfig reducedMotion="user">
      <SiteHeader onHome={false} />

      <main id="main" className="mx-auto max-w-[82rem] px-6 pb-24 pt-32 md:px-10 lg:px-14" style={{ '--accent-brand': page.tint } as React.CSSProperties}>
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
            {page.roleTag} <span className="text-muted-foreground">· {page.period} · {readMinutes(page)} min read</span>
          </p>
          <h1 className="mt-4 font-heading text-[2rem] font-semibold leading-[1.1] tracking-[-0.02em] md:text-[2.75rem]">{page.title}</h1>
          <p className="mt-4 text-pretty font-sans text-lg leading-[1.6] text-muted-foreground">{page.lead}</p>
        </header>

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
                <p className="mt-1.5 font-sans text-lg leading-normal text-muted-foreground">{q.question}</p>
              </div>
              <div className="grid gap-3">
                {q.problem.map((t) => (
                  <p key={t} className={BODY}>
                    {t}
                  </p>
                ))}
              </div>
            </div>
            <div className="mt-10 grid gap-12 lg:mt-14 lg:gap-16">
              {q.decisions.map((d) => (
                <Row key={d.id} d={d} page={page} />
              ))}
            </div>
          </Reveal>
        ))}

        <Reveal as="section" className="mt-24 md:mt-32">
          <div id={results.id} className={cn(SPLIT, 'scroll-mt-28 items-start gap-y-4')}>
            <div>
              <p className="label-micro text-accent-brand">{results.label}</p>
              <h2 className={cn(H2, 'mt-2.5')}>{results.title}</h2>
            </div>
            <p className={BODY}>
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

        <Reveal as="section" className="mt-24">
          <aside aria-label="What this unlocked next" className="rounded-[14px] bg-card p-6 shadow-soft">
            <p className="label-micro text-muted-foreground">What this unlocked next</p>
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
