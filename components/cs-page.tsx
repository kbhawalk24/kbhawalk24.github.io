'use client'

/**
 * A case study in the format of the Data Agent case study in the rebuilt-catalog project (10 Dec 2026): one reading
 * column of 720px, recordings and illustrations that step out to 1040px, a meta row, "In 60 seconds", decisions with
 * the option dropped, annotated real screens and light keynote illustrations. Words in lib/pages/catalog-cs.ts, styles
 * in app/globals.css ("The catalog case study in the Data Agent format").
 *
 * The illustrations follow her case study skill: a light grey stage with a faint grid, one accent (the app blue), red
 * only while a problem exists, one focal element, nothing that moves until the reader does something, and every one
 * answers hover, focus or a tap. The reader's motion setting is read after mount, so the first render matches the
 * server's HTML.
 *
 * Since 11 Dec 2026 the page has her picks 3 and 4 of the mockups drawn from five reference sites she sent: the
 * contents as a line of segments down the left (Contents), and the ground easing to a pale blue while a screen is in
 * the middle of the window (useGroundBehindScreens). The words and pictures share one column, and each decision has a
 * small line with its years over a heading that states it. Later that day she wrote "i also don't like the left nav bar
 * as much i thought i would", so the line is off the page: Contents is kept, and renders only with `contents` on the
 * layout. The same day the Search 2.0 case study took this format (lib/pages/search-cs.ts), with static pictures, as
 * her skill now asks (`still` on the page). On 12 Dec, of six mockups of a left section with years and results, she
 * picked 5 for the catalog alone (Timeline, `timeline` on the layout).
 */

import { Fragment, useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { event } from '@/lib/analytics'
import { cn } from '@/lib/utils'
import { useRecordingFor } from '@/lib/recordings'
import { ContactFooter } from '@/components/contact-footer'
import { SiteHeader } from '@/components/site-header'
import { WhoseTag } from '@/components/whose-tag'
import { CsKeynote, CsLoop } from '@/components/cs-embed'
import type { CsBlock, CsIlloId, CsPage, CsText, Whose } from '@/lib/pages/cs-types'

/** Notes for Kanchi ({{…}}) show on the dev server only. In a production build a paragraph, list item or dropped
 *  option that carries one is left out whole, so nothing she has not confirmed reaches the live site. */
const DRAFT = process.env.NODE_ENV !== 'production'
const NOTE = /\{\{[^}]+\}\}/
const unconfirmed = (t: CsText) => !DRAFT && NOTE.test(t)

const TOKEN = /(\*\*[^*]+\*\*|\{\{[^}]+\}\}|\[[^\]]+\]\([^)\s]+\)|\(\((?:mine|team|shared)\)\))/g

function Rich({ text }: { text: CsText }) {
  return (
    <>
      {text.split(TOKEN).map((s, i) => {
        if (!s) return null
        if (s.startsWith('**') && s.endsWith('**')) return <b key={i}>{s.slice(2, -2)}</b>
        if (s.startsWith('{{') && s.endsWith('}}')) return DRAFT ? <mark key={i}>{s.slice(2, -2)}</mark> : null
        const whose = /^\(\((mine|team|shared)\)\)$/.exec(s)
        if (whose) return <WhoseTag key={i} whose={whose[1] as Whose} />
        const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(s)
        // A link to another site (a source in the Collections case study, 15 Dec 2026) opens in a new tab.
        if (link && /^https?:\/\//.test(link[2])) {
          return (
            <a key={i} href={link[2]} target="_blank" rel="noopener noreferrer" {...event('source', { site: new URL(link[2]).hostname })}>
              {link[1]}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )
        }
        if (link) {
          const card = link[2].replace(/^\/work\//, '').replace(/\/$/, '')
          return (
            <Link key={i} href={link[2]} {...event('work-card', { card, via: 'text' })}>
              {link[1]}
            </Link>
          )
        }
        return <Fragment key={i}>{s}</Fragment>
      })}
    </>
  )
}

function useReducedMotion() {
  const [reduce, setReduce] = useState(false)
  useEffect(() => {
    const m = matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setReduce(m.matches)
    on()
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return reduce
}

/* ---------- Recordings ---------- */

/** A recording plays while 40% of it is on screen. Its button stops it for good, until pressed again. Under reduced
 *  motion nothing plays until Play. */
function Clip({ src, poster, label, card, shape }: { src: string; poster: string; label: string; card: string; shape?: [number, number] }) {
  const frame = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const held = useRef(false)
  const reduce = useReducedMotion()
  const [playing, setPlaying] = useState(false)
  // The copy sized for the picture as it is drawn on this screen (lib/recordings.ts). Until it is chosen the video has
  // no file, and nothing loads: it shows its poster.
  const file = useRecordingFor(frame, src)

  useEffect(() => {
    const el = frame.current
    const v = video.current
    if (!el || !v || reduce || !file) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (held.current) return
        if (e.intersectionRatio >= 0.4) v.play().catch(() => {})
        else v.pause()
      },
      { threshold: [0, 0.4] },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [reduce, file])

  const toggle = () => {
    const v = video.current
    if (!v) return
    if (v.paused) {
      held.current = false
      v.play().catch(() => {})
    } else {
      held.current = true
      v.pause()
    }
  }

  return (
    <div className="cs-frame" ref={frame}>
      <video
        ref={video}
        src={file}
        poster={poster}
        muted
        loop
        playsInline
        preload="none"
        aria-label={label}
        style={shape ? { aspectRatio: `${shape[0]} / ${shape[1]}` } : undefined}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        className={cn('cs-play', !playing && 'paused')}
        onClick={toggle}
        aria-label={`${playing ? 'Pause' : 'Play'} the recording: ${label}`}
        {...event('clip', { card, action: playing ? 'pause' : 'play' })}
      >
        {playing ? (
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <rect x="3" y="2" width="3" height="10" rx="1" />
            <rect x="8" y="2" width="3" height="10" rx="1" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M4 2.2v9.6a.6.6 0 0 0 .9.5l7.6-4.8a.6.6 0 0 0 0-1L4.9 1.7a.6.6 0 0 0-.9.5z" />
          </svg>
        )}
      </button>
    </div>
  )
}

/* ---------- One focal element ---------- */

/** Hover (with a mouse), focus or a tap on an element with `data-p` puts it in focus; the rest of the stage steps
 *  back. A tap on the element already in focus clears it. */
function useFocusOne() {
  const [f, setF] = useState<string | null>(null)
  // The last press, and what was in focus before it. A tap toggles the part it lands on, judged from before the tap,
  // since a tap can also focus a button and set the focus first. A mouse has already set it by hovering, and a key
  // (no press) by focusing.
  const press = useRef<{ kind: string; before: string | null }>({ kind: '', before: null })
  const pick = (e: React.SyntheticEvent) => (e.target as HTMLElement).closest<HTMLElement>('[data-p]')?.dataset.p ?? null
  const handlers = {
    onPointerDown: (e: React.PointerEvent) => {
      press.current = { kind: e.pointerType, before: f }
    },
    onPointerOver: (e: React.PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const p = pick(e)
      if (p) setF(p)
    },
    onPointerLeave: (e: React.PointerEvent) => {
      if (e.pointerType === 'mouse') setF(null)
    },
    onFocus: (e: React.FocusEvent) => {
      const p = pick(e)
      if (p) setF(p)
    },
    onBlur: (e: React.FocusEvent<HTMLElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setF(null)
    },
    onClick: (e: React.MouseEvent) => {
      const p = pick(e)
      const { kind, before } = press.current
      press.current = { kind: '', before: null }
      if (p && kind && kind !== 'mouse') setF(before === p ? null : p)
    },
  }
  return { f, handlers }
}

/* ---------- Annotated real screens ---------- */

function Shot({ block, page }: { block: Extract<CsBlock, { kind: 'shot' }>; page: CsPage }) {
  const d = page.shots[block.id]
  const notes = block.notes.filter((n) => d.boxes[n.k])
  const { f: focused, handlers } = useFocusOne()
  // A still page shows every note at once, with nothing that answers a point or a tap.
  const still = !!page.still
  const f = still ? null : focused
  const tall = d.h > d.w
  const pc = (v: number, of: number) => `${((100 * v) / of).toFixed(3)}%`

  // The screen is never larger than the real UI, and a tall one is drawn smaller to fit the window rather than
  // scrolling inside its frame. The pins sit in their own layer outside the frame's clip, beside their boxes, so they
  // never cover the words they point at.
  return (
    <figure
      className={cn('kn', still && 'kn-still', f && 'has-f')}
      role="group"
      aria-label={block.title}
      data-screen=""
      {...(still ? {} : handlers)}
    >
      <div className="kn-head">
        <p className="kn-eyebrow">{block.title}</p>
      </div>
      <div className={cn('kn-shot', tall && 'tall')} style={{ '--w': `${d.w}px`, '--ar': d.w / d.h } as React.CSSProperties}>
        <div className="kn-shot-fig">
          <div className="kn-shot-img">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${page.media.shots}/${block.id}.jpg`} alt={block.alt} width={d.w} height={d.h} loading="lazy" />
            {notes.map((n, i) => {
              const [x, y, w, h] = d.boxes[n.k]
              const p = String(i + 1)
              return (
                <span
                  key={n.k}
                  className={cn('kn-box', f === p && 'on')}
                  data-p={p}
                  style={{ left: pc(x, d.w), top: pc(y, d.h), width: pc(w, d.w), height: pc(h, d.h) }}
                />
              )
            })}
          </div>
          {notes.map((n, i) => {
            const [x, y, w, h] = d.boxes[n.k]
            const p = String(i + 1)
            const mid = y + Math.min(h, 24) / 2
            const [cx, cy] = n.pin === 'top' ? [x + w / 2, y - 15] : n.pin === 'right' ? [x + w + 16, mid] : [x - 16, mid]
            return (
              <span key={n.k} className={cn('kn-pin', f === p && 'on')} data-p={p} style={{ left: pc(cx, d.w), top: pc(cy, d.h) }} aria-hidden="true">
                {p}
              </span>
            )
          })}
        </div>
        <ol className="kn-shot-notes">
          {notes.map((n, i) => {
            const p = String(i + 1)
            const body = (
              <>
                <span className="kn-n">{p}</span>
                <span>
                  <Rich text={n.text} />
                </span>
              </>
            )
            return (
              <li key={n.k}>
                {still ? (
                  <div className="kn-note-still">{body}</div>
                ) : (
                  <button
                    type="button"
                    data-p={p}
                    className={cn(f === p && 'on')}
                    {...event('illustration', { page: page.slug, illustration: block.id, item: n.k })}
                  >
                    {body}
                  </button>
                )}
              </li>
            )
          })}
        </ol>
      </div>
    </figure>
  )
}

/* ---------- Illustrations ---------- */

/** The problem: one customer kept in three copies with nothing connecting them, and the same three under one data
 *  product. Sample names, from the rebuilt catalog's sample data. */
const COPIES = [
  { kind: 'Batch table', where: 'Data lake', name: 'customer_account_profile' },
  { kind: 'Real-time stream', where: 'Kafka topic', name: 'customer-account-updates' },
  { kind: 'Marketing copy', where: 'Marketing data lake', name: 'mkt_customer_account' },
]

function Copies({ slug }: { slug: string }) {
  const [mode, setMode] = useState<'2021' | 'product'>('2021')
  // Nothing moves until the reader does something: the snap-in motion is switched on by the first change.
  const [live, setLive] = useState(false)
  const { f, handlers } = useFocusOne()
  const product = mode === 'product'
  const choose = (v: '2021' | 'product') => {
    if (v === mode) return
    setLive(true)
    setMode(v)
  }
  return (
    <figure
      className={cn('kn', live && 'is-live', f && 'has-f')}
      role="group"
      aria-label="Illustration with sample names. In 2021 one customer’s data sat in three copies, a batch table, a real-time stream and a marketing copy, with no owner and nothing connecting them. As a data product, all three sit under Customer Account, which has one owner."
      {...handlers}
    >
      <div className="kn-head">
        <p className="kn-eyebrow">One customer, three copies</p>
        <div className="kn-seg" role="group" aria-label="Show the catalog">
          {(
            [
              ['2021', 'In 2021'],
              ['product', 'As a data product'],
            ] as const
          ).map(([v, t]) => (
            <button
              key={v}
              type="button"
              aria-pressed={mode === v}
              onClick={() => choose(v)}
              {...event('illustration', { page: slug, illustration: 'copies', item: v })}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      <div className={cn('kn-cp', product && 'is-product')}>
        <div className="kn-cp-top">
          {product ? (
            <div className="kn-tile kn-cp-parent" key="parent">
              <p className="kn-mono">Data product</p>
              <strong>Customer Account</strong>
              <p className="kn-sub">
                <i className="kn-dot ok" aria-hidden="true" />
                One owner: Account Data Pipelines
              </p>
            </div>
          ) : (
            <div className="kn-cp-slot" key="slot">
              <p className="kn-mono">Data product</p>
              <strong>None</strong>
              <p className="kn-sub">Nothing says the three copies belong together</p>
            </div>
          )}
        </div>
        <ul className="kn-cp-copies">
          {COPIES.map((c, i) => (
            <li key={c.name} data-p={String(i + 1)} tabIndex={0} className={cn('kn-tile kn-cp-copy', f === String(i + 1) && 'on')}>
              <p className="kn-mono">
                {c.kind} · {c.where}
              </p>
              <code>{c.name}</code>
              {product ? (
                <p className="kn-cp-st ok" key="ok">
                  <i className="kn-dot accent" aria-hidden="true" />
                  Under Customer Account
                </p>
              ) : (
                <p className="kn-cp-st bad" key="bad">
                  <i className="kn-dot bad" aria-hidden="true" />
                  No owner, linked to nothing
                </p>
              )}
            </li>
          ))}
        </ul>
      </div>
      <p className="kn-note">Sample names, from the rebuilt catalog.</p>
    </figure>
  )
}

/** Decision 5: the three designs for onboarding data to marketing, and what happened to each. */
const DESIGNS = [
  {
    n: '1',
    title: 'The owner approves each request',
    what: 'A structured request, approved by the data’s owner by hand.',
    verdict: 'Dropped',
    why: 'Leadership asked for less friction.',
    tone: 'off',
  },
  {
    n: '2',
    title: 'No approver for any data',
    what: 'The approver removed, and every request automated.',
    verdict: 'Stalled',
    why: 'After months of engineering it proved infeasible, because of access permissions and edge cases in moving the data.',
    tone: 'bad',
  },
  {
    n: '3',
    title: 'No approver when the data qualifies',
    what: 'A ticket keeps the owner involved for the rest. AI fills in the request, and a test run on a staging copy comes before you submit.',
    verdict: 'Shipped October 16, 2024',
    why: '',
    tone: 'ok',
  },
] as const

function Onboarding({ slug }: { slug: string }) {
  const [sel, setSel] = useState('3')
  const [live, setLive] = useState(false)
  const d = DESIGNS.find((x) => x.n === sel)!
  const choose = (n: string) => {
    if (n === sel) return
    setLive(true)
    setSel(n)
  }
  return (
    <figure
      className={cn('kn', live && 'is-live')}
      role="group"
      aria-label="Three designs for onboarding data to marketing. Design 1, the owner approves each request: dropped, because leadership asked for less friction. Design 2, no approver for any data: stalled after months of engineering, because of access permissions and edge cases in moving the data. Design 3, no approver when the data qualifies, with a ticket for the rest: shipped on October 16, 2024. Onboarding takes under 24 hours, down from one to two weeks."
    >
      <div className="kn-head">
        <p className="kn-eyebrow">Three designs for onboarding</p>
      </div>
      <ol className="kn-ob">
        {DESIGNS.map((x) => (
          <li key={x.n}>
            <button
              type="button"
              aria-pressed={sel === x.n}
              className={cn('kn-tile kn-ob-step', x.tone, sel === x.n && 'sel')}
              onClick={() => choose(x.n)}
              onFocus={() => choose(x.n)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && choose(x.n)}
              {...event('illustration', { page: slug, illustration: 'onboarding', item: `design-${x.n}` })}
            >
              <span className="kn-mono">Design {x.n}</span>
              <strong>{x.title}</strong>
              <span className={cn('kn-ob-tag', x.tone)}>
                <i className={cn('kn-dot', x.tone)} aria-hidden="true" />
                {x.verdict}
              </span>
            </button>
            {x.n !== '3' && <span className="kn-link" aria-hidden="true" />}
          </li>
        ))}
      </ol>
      <div className="kn-ob-out" key={sel} aria-hidden="true">
        <div className="kn-tile kn-ob-say">
          <p className="kn-mono">Design {d.n}</p>
          <p className="kn-ob-what">{d.what}</p>
          {d.why && <p className={cn('kn-ob-why', d.tone)}>{d.why}</p>}
        </div>
        <div className={cn('kn-tile kn-ob-big', d.tone)}>
          <p className="kn-mono">Time to onboard</p>
          {d.tone === 'ok' ? (
            <>
              <p className="kn-big">Under 24 hours</p>
              <p className="kn-sub">down from one to two weeks</p>
            </>
          ) : (
            <>
              <p className="kn-big muted">1 to 2 weeks</p>
              <p className="kn-sub">{d.tone === 'bad' ? 'unchanged while it stalled' : 'where it started'}</p>
            </>
          )}
        </div>
      </div>
    </figure>
  )
}

/** The result: four figures, one in focus at a time, each with what it measures and whose result it is. */
const OUTCOMES = [
  {
    k: 'search',
    label: 'Search',
    figure: '68% → 96%',
    text: 'of clicks on search results were in the top five, from April 2022 to April 2023',
    whose: 'My design; engineering built the catalog',
  },
  {
    k: 'lineage',
    label: 'Lineage',
    figure: '4 weeks',
    text: 'from the brief to launch, across about 30,000 tables and 7,000 pipelines',
    whose: 'My design',
  },
  {
    k: 'maturity',
    label: 'Data maturity',
    figure: '1,600',
    text: 'data products reached the third of the standard’s five levels in fiscal 2024',
    whose: 'Shared with the platform organisation',
  },
  {
    k: 'onboarding',
    label: 'Onboarding',
    figure: 'Under 24 hours',
    text: 'to onboard data for marketing since October 2024, down from one to two weeks',
    whose: 'My design; engineering built it',
  },
]

function Outcomes({ slug }: { slug: string }) {
  const [sel, setSel] = useState(OUTCOMES[0].k)
  const [live, setLive] = useState(false)
  const o = OUTCOMES.find((x) => x.k === sel)!
  const choose = (k: string) => {
    if (k === sel) return
    setLive(true)
    setSel(k)
  }
  const label = OUTCOMES.map((x) => `${x.label}: ${x.figure.replace('→', 'to')} ${x.text}. ${x.whose}.`).join(' ')
  return (
    <figure className={cn('kn', live && 'is-live')} role="group" aria-label={`What changed. ${label}`}>
      <div className="kn-head">
        <p className="kn-eyebrow">What changed</p>
      </div>
      <div className="kn-oc">
        <ul className="kn-oc-rows">
          {OUTCOMES.map((x) => (
            <li key={x.k}>
              <button
                type="button"
                aria-pressed={sel === x.k}
                className={cn('kn-oc-row', sel === x.k && 'on')}
                onClick={() => choose(x.k)}
                onFocus={() => choose(x.k)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && choose(x.k)}
                {...event('illustration', { page: slug, illustration: 'outcomes', item: x.k })}
              >
                <span className="kn-mono">{x.label}</span>
                <b>{x.figure}</b>
              </button>
            </li>
          ))}
        </ul>
        <div className="kn-tile kn-oc-focus" key={sel} aria-hidden="true">
          <p className="kn-mono">{o.label}</p>
          <p className="kn-giant">{o.figure}</p>
          <p className="kn-sub">{o.text}</p>
          <p className="kn-oc-who">{o.whose}</p>
        </div>
      </div>
    </figure>
  )
}

/* ---------- Search 2.0's illustrations, static (her skill since 11 Dec 2026: everything shows at once) ---------- */

/** Decision 4: table search was the template, and each later search changed only the evidence on a result's right. */
const SEARCHES = [
  { name: 'Tables', when: 'Nov 2024', who: 'My design', evidence: ['Owner', 'Last refreshed', 'Queries in 30 days', 'Maturity stars'] },
  { name: 'Data Map', when: 'Mar 2025', who: 'My design, taken to launch by a designer on my team', evidence: ['Owner', 'Where its data lives', 'What matched'] },
  { name: 'Real-time streams', when: 'Jun 2025', who: 'My team, to the same specification', evidence: ['Producer', 'Consumers', 'Schema'] },
  { name: 'Marketing attributes', when: 'Aug 2025', who: 'My team, to the same specification', evidence: ['Owner', 'Freshness'] },
]

function Searches() {
  const label = SEARCHES.map((s) => `${s.name}, ${s.when}, ${s.who}: ${s.evidence.join(', ')}.`).join(' ')
  return (
    <figure
      className="kn kn-tp"
      role="group"
      aria-label={`One specification, four searches. A result shows what it is on the left, its name, path, description and badges, the same on every search, and its evidence on the right, which changes with the kind of data. ${label}`}
    >
      <div className="kn-head">
        <p className="kn-eyebrow">One specification, four searches</p>
      </div>
      <div className="kn-tp-shape" aria-hidden="true">
        <div className="kn-tile kn-tp-what">
          <p className="kn-mono">What it is</p>
          <p className="kn-tp-big">Name, path, description, badges</p>
          <p className="kn-sub">The same on every search</p>
        </div>
        <div className="kn-tile kn-tp-ev">
          <p className="kn-mono">The evidence</p>
          <p className="kn-tp-big">What this kind of data needs</p>
          <p className="kn-sub">The one part that changes</p>
        </div>
      </div>
      <ol className="kn-tp-rows" aria-hidden="true">
        {SEARCHES.map((s) => (
          <li key={s.name} className="kn-tile kn-tp-row">
            <div className="kn-tp-name">
              <strong>{s.name}</strong>
              <span className="kn-mono">{s.when}</span>
            </div>
            <ul className="kn-tp-chips">
              {s.evidence.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
            <p className="kn-tp-who">{s.who}</p>
          </li>
        ))}
      </ol>
    </figure>
  )
}

/** The result: four figures, each with what it measures and whose result it is. */
const FIGURES = [
  {
    label: 'Data Map search',
    figure: '81.31% → 89.24%',
    text: 'of searches had the right first result, at launch in March 2025',
    whose: 'My design, taken to launch by a designer on my team; search engineering built the ranking',
  },
  {
    label: 'Table search',
    figure: '+58%',
    text: 'more precise results for searches phrased by meaning, and +12.5% for keyword searches, November 2024',
    whose: 'My design; the search-model team built the ranking',
  },
  {
    label: 'Search sessions',
    figure: '32% → 63%',
    text: 'ended in a click, January 2024 to January 2026',
    whose: 'Across the platform, measured in Amplitude, a product analytics tool',
  },
  {
    label: 'Time to find the right data',
    figure: '14.2 h → 9.4 h',
    text: 'on average for one person on one task, August 2024 to July 2025',
    whose: 'Across the platform',
  },
]

function SearchFigures() {
  const label = FIGURES.map((x) => `${x.label}: ${x.figure.replace('→', 'to')} ${x.text}. ${x.whose}.`).join(' ')
  return (
    <figure className="kn kn-fg" role="group" aria-label={`What changed. ${label}`}>
      <div className="kn-head">
        <p className="kn-eyebrow">What changed</p>
      </div>
      <ul className="kn-fg-grid" aria-hidden="true">
        {FIGURES.map((x) => (
          <li key={x.label} className="kn-tile kn-fg-tile">
            <p className="kn-mono">{x.label}</p>
            <p className="kn-fg-big">{x.figure}</p>
            <p className="kn-sub">{x.text}</p>
            <p className="kn-oc-who">{x.whose}</p>
          </li>
        ))}
      </ul>
    </figure>
  )
}

/* ---------- The data agent's three figures (13 Dec 2026), as on her page in the rebuilt-catalog project ---------- */

/** Seven months of the data support channel, 726 questions, sorted by what each person needed. */
const QUESTIONS: [number, number, string][] = [
  [68, 494, 'What does this column or value mean?'],
  [16, 116, 'Where is the data for this?'],
  [6, 44, 'How do I join these?'],
  [4, 29, 'Can I get access?'],
  [4, 29, 'Is this right? Is it up to date?'],
  [2, 14, 'Why does this tool not work?'],
]

function AgentQuestions() {
  const label = QUESTIONS.map(([pc, n, t]) => `${pc}%, ${n} questions: ${t}`).join(' ')
  return (
    <figure className="kn" role="group" aria-label={`Seven months of support questions. 726 questions in our data support channel, sorted by what each person needed. ${label}`}>
      <div className="kn-head">
        <p className="kn-eyebrow">Seven months of support questions</p>
      </div>
      <div className="kn-qm" aria-hidden="true">
        <div>
          <p className="kn-giant kn-ink">726</p>
          <p className="kn-sub">questions in our data support channel, sorted by what each person needed.</p>
          <ol className="kn-qrows">
            {QUESTIONS.map(([pc, n, t], i) => (
              <li key={t} className={cn('kn-qrow', i === 0 && 'on')}>
                <b>{pc}%</b>
                <span>{t}</span>
                <em className="kn-mono">{n}</em>
              </li>
            ))}
          </ol>
        </div>
        <div className="kn-tile kn-qtile">
          <div className="kn-dots">
            {QUESTIONS.flatMap(([, n], i) => Array.from({ length: n }, (_, k) => <i key={`${i}-${k}`} className={i === 0 ? 'on' : undefined} />))}
          </div>
          <div className="kn-dotcap">
            <span className="kn-mono">One square, one question</span>
            <span className="kn-mono">494 of 726</span>
          </div>
        </div>
      </div>
    </figure>
  )
}

/** One question answered at each stage, from the 2023 assistant to the second version of the rules. Redrawn with
 *  fictional data; the rule lines are quoted from the two versions of the rules. */
const TABLE = 'tax_dm.tax_filer_engagement_v2'
const ROUNDS: { n: string; who: string; does: string; answer: React.ReactNode; rule?: string; out: string; now?: boolean }[] = [
  {
    n: '01',
    who: 'The 2023 assistant',
    does: 'Finds a table, writes SQL',
    answer: (
      <>
        <p className="kn-rd-say">Here is a SQL query you can use to answer this question:</p>
        <pre className="kn-sql">{`SELECT COUNT(*)\nFROM ${TABLE}\nWHERE bank_linked = 1;`}</pre>
        <p className="kn-rd-say">This query counts the filers in {TABLE} with a linked bank.</p>
      </>
    ),
    out: 'It explained the query, not why this table. The column was a guess, and you ran it yourself.',
  },
  {
    n: '02',
    who: 'The agent, before rules',
    does: 'Runs it, answers with a report',
    answer: (
      <>
        <p className="kn-lbl">Summary</p>
        <p className="kn-big">18,420 filers</p>
        <p className="kn-lbl">Distribution</p>
        <div className="kn-rd-bars">
          <i style={{ width: '82%' }} />
          <i style={{ width: '56%' }} />
          <i style={{ width: '31%' }} />
        </div>
        <p className="kn-lbl">Implications</p>
        <div className="kn-rd-lines">
          <i />
          <i />
          <i style={{ width: '64%' }} />
        </div>
        <p className="kn-rd-src">Source: filer engagement data</p>
      </>
    ),
    out: 'The proof is one line at the bottom. Checking it took three more questions.',
  },
  {
    n: '03',
    who: 'Rules, version one',
    does: 'Shapes the reply by a guessed role',
    answer: (
      <>
        <p className="kn-rd-guess">
          Guessed: analyst <span>not shown to you</span>
        </p>
        <p className="kn-big">18,420 filers</p>
        <p className="kn-rd-flag">One line, only if something is badly wrong</p>
        <p className="kn-rd-trust">
          Trust ★★★★☆ · one-line source <span>collapsed</span>
        </p>
      </>
    ),
    rule: 'Infer from language: never ask for role directly.',
    out: 'A wrong guess gave the wrong shape. Nothing on access until a query failed.',
  },
  {
    n: '04',
    who: 'Rules, version two',
    does: 'Access picks the reply. One card.',
    answer: (
      <>
        <p className="kn-big">18,420 filers</p>
        <p className="kn-tbl">{TABLE}</p>
        <p className="kn-col">
          <code>bank_link_added_90d</code>
        </p>
        <ul className="kn-sig">
          <li>
            <i />
            <b>Access</b>
          </li>
          <li>
            <i />
            <b>Quality</b>
          </li>
          <li>
            <i />
            <b>Fresh</b>
          </li>
        </ul>
        <p className="kn-past">
          Engaged filers by channel, Priya Nair<span>Yours adds the bank link filter.</span>
        </p>
      </>
    ),
    rule: 'The tables used are always shown. Always.',
    out: 'The tables, three signals and a past query on every answer.',
    now: true,
  },
]

function AgentRounds() {
  const label = ROUNDS.map((r) => `${r.n}, ${r.who}: ${r.does}. ${r.rule ? `The rule said: ${r.rule} ` : ''}${r.out}`).join(' ')
  return (
    <figure className="kn" role="group" aria-label={`One question, four answers. The question: How many filers linked a bank in the last 90 days? ${label}`}>
      <div className="kn-head">
        <p className="kn-eyebrow">One question, four answers</p>
      </div>
      <div aria-hidden="true">
        <p className="kn-me kn-me-top">How many filers linked a bank in the last 90 days?</p>
        <ol className="kn-rd">
          {ROUNDS.map((r) => (
            <li key={r.n} className={cn('kn-rd-col', r.now && 'now')}>
              <p className="kn-mono">
                {r.n} · {r.who}
              </p>
              <p className="kn-rd-d">{r.does}</p>
              <div className="kn-win">
                <div className="kn-rd-ans">{r.answer}</div>
              </div>
              {r.rule && (
                <p className="kn-rd-rule">
                  <span className="kn-mono">The rule said</span>“{r.rule}”
                </p>
              )}
              <p className={cn('kn-out', r.now && 'ok')}>
                <i />
                <span>{r.out}</span>
              </p>
            </li>
          ))}
        </ol>
        <p className="kn-note">Redrawn with fictional data. The rule lines are quoted from the two versions of the rules.</p>
      </div>
    </figure>
  )
}

/** The evaluation: the data agent and a general agent with the same catalog tools, on 17 questions in four sets. A set
 *  passes at 0.7. */
const SETS: [string, number, number][] = [
  ['Finding one table', 0.56, 1],
  ['Finding tables by meaning', 0.57, 0.56],
  ['Real user questions', 0.62, 0.81],
  ['Finding attributes', 0.59, 0.88],
]
const STATS: [string, string, string][] = [
  ['Right table ranked first', '0.24', '0.53'],
  ['Factual accuracy', '0.56', '0.78'],
  ['Average time to answer', '44.5 s', '83.7 s'],
]
const PASS = 0.7

function AgentEvaluation() {
  const passed = (c: 1 | 2) => SETS.filter((s) => s[c] >= PASS).length
  const meter = (x: number, who: string) => (
    <div className="kn-mrow">
      <span className="kn-mono">{who}</span>
      <div className="kn-meter">
        <i className={cn(x >= PASS && who === 'Data agent' && 'ok')} style={{ transform: `scaleX(${x})` }} />
        <s />
      </div>
      <b>{x.toFixed(2)}</b>
    </div>
  )
  const label =
    `Sets passed: the general agent ${passed(1)} of 4, the data agent ${passed(2)} of 4. ` +
    STATS.map(([t, a, b]) => `${t}: ${b}, was ${a}.`).join(' ') +
    ' ' +
    SETS.map(([t, g, d]) => `${t}: general agent ${g.toFixed(2)}, data agent ${d.toFixed(2)}, ${d >= PASS ? 'pass' : 'fail'}.`).join(' ')
  return (
    <figure className="kn" role="group" aria-label={`Evaluation, 17 questions in 4 sets. ${label} A set passes at 0.7 or more.`}>
      <div className="kn-head">
        <p className="kn-eyebrow">Evaluation · 17 questions in 4 sets</p>
      </div>
      <div aria-hidden="true">
        <div className="kn-ev">
          <div>
            <p className="kn-mono">Sets passed</p>
            <div className="kn-pair">
              <div>
                <p className="kn-giant kn-was">
                  {passed(1)}
                  <small> of 4</small>
                </p>
                <p className="kn-sub">General agent</p>
              </div>
              <div>
                <p className="kn-giant">
                  {passed(2)}
                  <small> of 4</small>
                </p>
                <p className="kn-sub">Data agent</p>
              </div>
            </div>
            <div className="kn-stats">
              {STATS.map(([t, a, b], i) => (
                <div key={t} className="kn-tile kn-stat">
                  <p className="kn-mono">{t}</p>
                  <b>{b}</b>
                  <span>{i === 2 ? `was ${a}. Slower, so a status line says what it’s doing` : `was ${a}`}</span>
                </div>
              ))}
            </div>
          </div>
          <ol className="kn-sets">
            {SETS.map(([t, g, d]) => (
              <li key={t} className="kn-tile kn-set">
                <header>
                  <strong>{t}</strong>
                  <em className={cn(d >= PASS && 'ok')}>{d >= PASS ? 'Pass' : 'Fail'}</em>
                </header>
                {meter(g, 'General')}
                {meter(d, 'Data agent')}
              </li>
            ))}
          </ol>
        </div>
        <p className="kn-note">A set passes at 0.7 or more, the black line. Engineering ran the evaluation and called the results preliminary.</p>
      </div>
    </figure>
  )
}

const ILLOS: Record<CsIlloId, (p: { slug: string }) => React.ReactElement> = {
  copies: Copies,
  onboarding: Onboarding,
  outcomes: Outcomes,
  searches: Searches,
  'search-figures': SearchFigures,
  'agent-questions': AgentQuestions,
  'agent-rounds': AgentRounds,
  'agent-evaluation': AgentEvaluation,
}

/* ---------- The page ---------- */

function Block({ b, page, slots }: { b: CsBlock; page: CsPage; slots?: Record<string, ReactNode> }) {
  const slug = page.slug
  switch (b.kind) {
    case 'h2':
      return b.label ? (
        <hgroup id={b.id} className="cs-sec">
          <p className="cs-label">
            <Rich text={b.label} />
          </p>
          <h2>{b.text}</h2>
        </hgroup>
      ) : (
        <h2 id={b.id}>{b.text}</h2>
      )
    case 'p':
      if (unconfirmed(b.text)) return null
      return (
        <p>
          <Rich text={b.text} />
        </p>
      )
    case 'list': {
      const items = b.items.filter((t) => !unconfirmed(t))
      if (!items.length) return null
      return (
        <ul>
          {items.map((t) => (
            <li key={t}>
              <Rich text={t} />
            </li>
          ))}
        </ul>
      )
    }
    case 'chose':
      if (unconfirmed(b.text)) return null
      return (
        <aside className="cs-chose">
          <p className="cs-chose-k">The option I dropped</p>
          <p>
            <Rich text={b.text} />
          </p>
        </aside>
      )
    case 'clip': {
      const base = b.base ?? page.media.clips
      return (
        <figure className="cs-fig" data-screen="">
          <Clip src={`${base}/${b.id}.mp4`} poster={`${base}/${b.id}.jpg`} label={b.label} card={`${page.card}-${b.id}`} />
          <figcaption>
            <Rich text={b.caption} />
          </figcaption>
        </figure>
      )
    }
    case 'shot':
      return <Shot block={b} page={page} />
    case 'illo': {
      const Illo = ILLOS[b.id]
      return <Illo slug={slug} />
    }
    case 'img':
      return (
        <figure className="cs-fig" data-screen="">
          <div className="cs-frame">
            {/* A static export: the file is served as it is, at its own size. */}
            <img src={b.src} width={b.w} height={b.h} alt={b.alt} loading="lazy" decoding="async" />
          </div>
          <figcaption>
            <Rich text={b.caption} />
          </figcaption>
        </figure>
      )
    case 'h3':
      return b.label ? (
        <hgroup id={b.id} className="cs-h3 cs-sub">
          <p className="cs-label">
            <Rich text={b.label} />
          </p>
          <h3>{b.text}</h3>
        </hgroup>
      ) : (
        <h3 id={b.id} className="cs-h3">
          {b.text}
        </h3>
      )
    case 'quote':
      if (unconfirmed(b.text)) return null
      return (
        <blockquote className="cs-quote">
          <p>
            <Rich text={b.text} />
          </p>
        </blockquote>
      )
    case 'table': {
      const rows = b.rows.filter((r) => !r.some(unconfirmed))
      return (
        <div className="cs-table">
          <table>
            <thead>
              <tr>
                {b.head.map((h, i) => (
                  <th key={i} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) =>
                    j === 0 ? (
                      <th key={j} scope="row">
                        <Rich text={c} />
                      </th>
                    ) : (
                      <td key={j}>
                        <Rich text={c} />
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    }
    case 'pair':
      return (
        <figure className="cs-fig cs-pair" data-screen="">
          <div className="cs-pair-grid">
            {b.clips.map((c) => (
              <div key={c.id} className="cs-pair-one">
                <p className="cs-vlabel">{c.label}</p>
                <Clip src={`${page.media.clips}/${c.id}.mp4`} poster={`${page.media.clips}/${c.id}.jpg`} label={c.label} card={`${page.card}-${c.id}`} />
              </div>
            ))}
          </div>
          <figcaption>
            <Rich text={b.caption} />
          </figcaption>
        </figure>
      )
    case 'keynote':
      return <CsKeynote id={b.id} label={b.label} />
    case 'loop':
      return <CsLoop id={b.id} caption={b.caption} />
    case 'slot':
      return slots?.[b.id] ? <div className="cs-slot">{slots[b.id]}</div> : null
  }
}

/* ---------- The contents and the ground behind screens (11 Dec 2026) ---------- */

/** A section is the one being read once its top has passed this share of the window's height. */
const READ_LINE = 0.35

const two = (n: number) => String(n).padStart(2, '0')

/**
 * The contents, her pick 3 (after the contents of andreas.vision): from 1280px wide, a line down the left with a
 * segment for each section, as long as the section, which fills as you read, with a link back to Design work above it.
 * Narrower windows have no room beside the words, so once the title has scrolled away a bar under the header names the
 * section being read, carries the same segments along its foot, and opens the list. The segments' lengths and fills are
 * written straight to the elements, so scrolling re-renders nothing but a change of section.
 */
function Contents({ page }: { page: CsPage }) {
  const sections = useMemo(() => page.blocks.flatMap((b) => (b.kind === 'h2' ? [{ id: b.id, name: b.nav ?? b.text }] : [])), [page])
  const [cur, setCur] = useState(-1)
  const [shown, setShown] = useState(false)
  const [open, setOpen] = useState(false)
  const rail = useRef<HTMLElement>(null)
  const bar = useRef<HTMLElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const listId = useId()
  const slug = page.slug

  useEffect(() => {
    const heads = sections.map((s) => document.getElementById(s.id))
    const hero = document.querySelector<HTMLElement>('.cs-hero')
    const foot = document.querySelector<HTMLElement>('.cs-foot')
    const main = document.getElementById('main')
    const segs = () => [
      ...(rail.current?.querySelectorAll<HTMLElement>('[data-seg]') ?? []),
      ...(bar.current?.querySelectorAll<HTMLElement>('[data-seg]') ?? []),
    ]
    let tops: number[] = []
    let spans: number[] = []
    let heroEnd = 0
    let frame = 0

    const read = () => {
      frame = 0
      const y = window.scrollY
      const vh = window.innerHeight
      const line = y + vh * READ_LINE
      // At the foot of the page the last section counts as read, though it is too short to reach the line.
      const atEnd = y + vh >= document.documentElement.scrollHeight - 2
      let c = -1
      tops.forEach((t, i) => {
        if (t <= line) c = i
      })
      if (atEnd) c = tops.length - 1
      for (const el of segs()) {
        const i = Number(el.dataset.seg)
        const p = atEnd || i < c ? 1 : i > c ? 0 : Math.min(1, Math.max(0, (line - tops[i]) / spans[i]))
        el.style.setProperty('--p', p.toFixed(4))
      }
      const past = heroEnd - y < 150
      setCur(c)
      setShown(past)
      if (!past) setOpen(false)
    }
    const measure = () => {
      const y = window.scrollY
      tops = heads.map((h) => (h ? h.getBoundingClientRect().top + y : 0))
      const end = foot ? foot.getBoundingClientRect().top + y : document.documentElement.scrollHeight
      spans = tops.map((t, i) => Math.max(1, (i < tops.length - 1 ? tops[i + 1] : end) - t))
      const total = spans.reduce((a, b) => a + b, 0)
      heroEnd = hero ? hero.getBoundingClientRect().bottom + y : 0
      for (const el of segs()) el.style.flexGrow = (spans[Number(el.dataset.seg)] / total).toFixed(4)
      read()
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read)
    }
    measure()
    // Pictures load and illustrations change height after the first measure.
    const ro = new ResizeObserver(() => measure())
    if (main) ro.observe(main)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', measure)
    }
  }, [sections])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    const onDown = (e: PointerEvent) => {
      if (!bar.current?.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  const now = cur >= 0 ? sections[cur] : null
  return (
    <>
      <nav ref={rail} className="cs-rail" aria-label="Contents">
        <Link className="cs-rail-back" href="/#work" {...event('nav', { item: 'Design work', via: 'rail' })}>
          <span aria-hidden="true">←</span>
          Design work
        </Link>
        <ol className="cs-rail-lines">
          {sections.map((s, i) => (
            <li key={s.id} data-seg={i} className={cn('cs-seg', i === cur && 'on')}>
              <span className="cs-seg-bar" aria-hidden="true">
                <span />
              </span>
              <a
                href={`#${s.id}`}
                aria-current={i === cur ? 'location' : undefined}
                {...event('contents', { page: slug, item: s.id, via: 'rail' })}
              >
                {s.name}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <nav ref={bar} className={cn('cs-bar', shown && 'shown', open && 'open')} aria-label="Contents">
        <button
          ref={button}
          type="button"
          className="cs-bar-btn"
          aria-expanded={open}
          aria-controls={listId}
          aria-label={now ? `Contents. Section ${cur + 1} of ${sections.length}: ${now.name}` : 'Contents'}
          onClick={() => setOpen((o) => !o)}
          {...event('contents', { page: slug, item: 'list', action: open ? 'close' : 'open', via: 'bar' })}
        >
          {now ? (
            <>
              <span className="cs-bar-n">
                {two(cur + 1)} / {two(sections.length)}
              </span>
              <span className="cs-bar-t">{now.name}</span>
            </>
          ) : (
            <span className="cs-bar-t">Contents</span>
          )}
          <span className="cs-bar-chev" aria-hidden="true" />
          <span className="cs-bar-line" aria-hidden="true">
            {sections.map((s, i) => (
              <span key={s.id} data-seg={i} className={cn(i === cur && 'on')}>
                <span />
              </span>
            ))}
          </span>
        </button>
        <ol id={listId} className="cs-bar-list" hidden={!open}>
          {sections.map((s, i) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={i === cur ? 'location' : undefined}
                onClick={() => setOpen(false)}
                {...event('contents', { page: slug, item: s.id, via: 'bar' })}
              >
                <span className="n">{two(i + 1)}</span>
                {s.name}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </>
  )
}

/** The index of the section being read: the last whose heading has passed READ_LINE, or the last section once the
 *  page is at its foot. -1 above the first. Scrolling re-renders nothing but a change of section. `onLayout`, if given,
 *  is handed each section's length on the page (from its heading to the next, the last to the footer) whenever the
 *  page is measured. */
function useSectionBeingRead(ids: string[], onLayout?: (spans: number[]) => void) {
  const [cur, setCur] = useState(-1)
  useEffect(() => {
    const heads = ids.map((id) => document.getElementById(id))
    const main = document.getElementById('main')
    const foot = document.querySelector<HTMLElement>('.cs-foot')
    let tops: number[] = []
    let frame = 0
    const read = () => {
      frame = 0
      const y = window.scrollY
      const vh = window.innerHeight
      let c = -1
      tops.forEach((t, i) => {
        if (t <= y + vh * READ_LINE) c = i
      })
      if (y + vh >= document.documentElement.scrollHeight - 2) c = tops.length - 1
      setCur(c)
    }
    const measure = () => {
      const y = window.scrollY
      tops = heads.map((h) => (h ? h.getBoundingClientRect().top + y : 0))
      if (onLayout) {
        const end = foot ? foot.getBoundingClientRect().top + y : document.documentElement.scrollHeight
        onLayout(tops.map((t, i) => Math.max(1, (i < tops.length - 1 ? tops[i + 1] : end) - t)))
      }
      read()
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read)
    }
    measure()
    // Pictures load and illustrations change height after the first measure.
    const ro = new ResizeObserver(() => measure())
    if (main) ro.observe(main)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', measure)
    }
  }, [ids, onLayout])
  return cur
}

/**
 * The timeline down the left, her pick 5 of 12 Dec 2026 ("sure build 5 but only show impact when user navigates to
 * that section just for the catalog use case"): from 1280px wide, each section's name, the ones read marked in grey and
 * the one being read in blue. Its years show beside the name only while it is pointed at or reached by the keyboard
 * (her note the same day: "remove the years till on hover, build 3"); each decision's heading carries them too. A section's result opens under its name only while that section
 * is being read, and closes as the reader moves on. The sections with no years follow under a hairline. Narrower
 * windows have no room beside the words, so it is not shown there. Only the catalog case study has it (`timeline` on
 * the layout); the years and results are on its sections (`year`, `result` in lib/pages/catalog-cs.ts).
 *
 * Its line runs the height of the window, and each section's stretch of it is as long as that section is on the page,
 * as the line of sections of 11 Dec was (her note the same day: "keep 2 and mayve vertically space out the left nav
 * please like it is here", over a picture of that line). The lengths are written straight to the items' flex-grow, so
 * a scroll re-renders nothing; in a short window the items keep their own height and the line is as compact as before.
 */
function Timeline({ page, caps = false }: { page: CsPage; caps?: boolean }) {
  const sections = useMemo(
    () => page.blocks.flatMap((b) => (b.kind === 'h2' ? [{ id: b.id, name: b.nav ?? b.text, year: b.year, result: b.result }] : [])),
    [page],
  )
  const ids = useMemo(() => sections.map((s) => s.id), [sections])
  const line = useRef<HTMLOListElement>(null)
  const layout = useCallback((spans: number[]) => {
    const items = [...(line.current?.querySelectorAll<HTMLElement>('li[data-i]') ?? [])]
    const lengths = items.map((li) => spans[Number(li.dataset.i)] ?? 1)
    const total = lengths.reduce((a, b) => a + b, 0) || 1
    // Scaled so the factors sum to the number of items: every pixel of room is shared out, in proportion.
    items.forEach((li, k) => (li.style.flexGrow = ((lengths[k] / total) * items.length).toFixed(4)))
  }, [])
  // In capitals (14 Dec 2026, evening, a version on the dev server only: "make this smaller, all caps and equidistant the
  // variable lengths aren't great") every section has an equal stretch of the line, so nothing is measured for it.
  const cur = useSectionBeingRead(ids, caps ? undefined : layout)
  const slug = page.slug
  const state = (i: number) => (i < cur ? 'read' : i === cur ? 'on' : undefined)
  const link = (s: (typeof sections)[number], i: number, children: React.ReactNode) => (
    <a href={`#${s.id}`} aria-current={i === cur ? 'location' : undefined} {...event('contents', { page: slug, item: s.id, via: 'rail' })}>
      {children}
    </a>
  )
  // A section with years is on the line, even while its years are still to confirm (an empty string in a production
  // build); the sections with none at all follow under the hairline.
  const dated = sections.flatMap((s, i) => (s.year !== undefined ? [{ s, i }] : []))
  const rest = sections.flatMap((s, i) => (s.year !== undefined ? [] : [{ s, i }]))
  return (
    <nav className={cn('cs-tl', caps && 'is-caps')} aria-label="Contents">
      <Link className="cs-tl-back" href="/#work" {...event('nav', { item: 'Design work', via: 'rail' })}>
        <span aria-hidden="true">←</span>
        Design work
      </Link>
      <ol ref={line} className="cs-tl-line">
        {dated.map(({ s, i }) => (
          <li key={s.id} data-i={i} className={state(i)}>
            <span className="cs-tl-dot" aria-hidden="true" />
            {link(
              s,
              i,
              <>
                <span className="cs-tl-n">{s.name}</span>
                {s.year && (
                  <span className="cs-tl-y">
                    <Rich text={s.year} />
                  </span>
                )}
              </>,
            )}
            {s.result && (
              <div className="cs-tl-res" aria-hidden={i !== cur}>
                <div>
                  <b>
                    {s.result.fig}
                    {s.result.whose && <WhoseTag whose={s.result.whose} />}
                  </b>
                  <span>{s.result.what}</span>
                </div>
              </div>
            )}
          </li>
        ))}
      </ol>
      {rest.length > 0 && (
        <ol className="cs-tl-rest">
          {rest.map(({ s, i }) => (
            <li key={s.id} className={state(i)}>
              {link(s, i, s.name)}
            </li>
          ))}
        </ol>
      )}
    </nav>
  )
}

/**
 * The ground behind screens, her pick 4 (after mahersinjary.com): while a recording or an annotated screen crosses the
 * middle of the window, the ground eases to a pale blue, and back to white for the words. The illustrations keep their
 * own grey stage and do not change it. The state is on <html>, so the floating header's fade follows it (.site-fade in
 * components/site-header.tsx).
 */
function useGroundBehindScreens() {
  useEffect(() => {
    const root = document.documentElement
    const across = new Set<Element>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) across.add(e.target)
          else across.delete(e.target)
        }
        root.dataset.csGround = across.size ? 'screen' : 'text'
      },
      { rootMargin: '-50% 0px -50% 0px' },
    )
    root.dataset.csGround = 'text'
    document.querySelectorAll('[data-screen]').forEach((el) => io.observe(el))
    return () => {
      io.disconnect()
      delete root.dataset.csGround
    }
  }, [])
}

/** `timeline` puts the timeline of years and results down the left (the catalog case study, since 12 Dec 2026).
 *  `contents` brings back the line of sections down the left (and the bar under the header below 1280px), off since she
 *  wrote, on 11 Dec 2026, "i also don't like the left nav bar as much i thought i would". */
export function CsPageLayout({
  page,
  contents = false,
  timeline = false,
  slots,
  summaryView,
  metaView,
  leadFirst = false,
}: {
  page: CsPage
  contents?: boolean
  /** The timeline down the left; 'caps' sets its names in small capitals at equal steps. */
  timeline?: boolean | 'caps'
  /** What fills the page's `slot` blocks, by id. */
  slots?: Record<string, ReactNode>
  /** Drawn in place of the In 60 seconds list, which `page.summary` still words for the plain versions. */
  summaryView?: ReactNode
  /** Drawn in place of the facts row under the title, which `page.meta` still words for the plain versions. */
  metaView?: ReactNode
  /** Opens the page on its opening recording, above the title (the catalog's version of the night of 14 Dec). With
   *  'fit', the recording also narrows in a short window, so the title under it stays on the first screen. */
  leadFirst?: boolean | 'fit'
}) {
  const notes = DRAFT && JSON.stringify(page).includes('{{')
  useGroundBehindScreens()
  const lead = (
    <figure className="cs-fig lead" data-screen="">
      <Clip src={`${page.media.clips}/${page.lead.id}.mp4`} poster={`${page.media.clips}/${page.lead.id}.jpg`} label={page.lead.label} card={`${page.card}-${page.lead.id}`} shape={page.lead.frame} />
      <figcaption>
        <Rich text={page.lead.caption} />
      </figcaption>
    </figure>
  )
  return (
    <>
      <SiteHeader onHome={false} />
      <div className="cs-ground" aria-hidden="true" />
      <div className={cn('cs-wrap', (contents || timeline) && 'has-rail')}>
        {timeline ? <Timeline page={page} caps={timeline === 'caps'} /> : contents && <Contents page={page} />}
        <main id="main" className={cn('cs-doc', leadFirst && 'is-lead-first', leadFirst === 'fit' && 'is-lead-fit')}>
          {notes && <p className="cs-draft">Draft. The highlighted notes need your input. Until you answer them, those sentences are left out of the live site.</p>}
          {leadFirst && lead}
          <header className="cs-hero">
            <p className="cs-kicker">{page.kicker}</p>
            <h1>{page.title}</h1>
            <p className="cs-dek">{page.dek}</p>
            {metaView ?? (
            <dl className="cs-meta">
              {page.meta.map((m) => (
                <div key={m.label}>
                  <dt>{m.label}</dt>
                  {m.lines.map((l) => (
                    <dd key={l.text}>
                      {l.text}
                      {l.note && (
                        <>
                          {' '}
                          <span>({l.note})</span>
                        </>
                      )}
                    </dd>
                  ))}
                </div>
              ))}
            </dl>
            )}
          </header>
          {!leadFirst && lead}
          <article className="cs-body">
            <h2 id="in-60-seconds">In 60 seconds</h2>
            {summaryView ?? (
              <ul className="cs-sum">
                {page.summary.map((s) => (
                  <li key={s.label}>
                    <b>{s.label}</b> <Rich text={s.text} />
                  </li>
                ))}
              </ul>
            )}
            {page.blocks.map((b, i) => (
              <Block key={i} b={b} page={page} slots={slots} />
            ))}
          </article>
          <footer className="cs-foot">
            <Link className="cs-next" href={page.next.href} {...event('next-case', { from: page.slug, via: 'end' })}>
              <small>{page.next.small}</small>
              <b>{page.next.title}</b>
              <span>{page.next.text}</span>
            </Link>
          </footer>
        </main>
      </div>
      <ContactFooter />
    </>
  )
}
