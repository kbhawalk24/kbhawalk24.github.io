'use client'

// The catalog's architecture as a map that draws itself over the years (14 Dec 2026, a dev-only version of the catalog
// case study). Her words, over the section's heading: "you can replace this by the lemos obscuar skill, not as a video
// but animated progression over years, look for suitable style".
//
// The style is the Lemo-Opuscar library's Transit Map (`~/lemo-opuscar/styles/transit-map/STYLE.md`), taken into the
// page. Kept from it: a line's colour carries its identity and nothing else; straight runs; white stops ringed in the
// line's colour; growth is drawing, so a line exists only as far as its pen tip has travelled and a stop lights as the
// tip passes it; labels printed beside their stops; and dashes for what was never built. Left out, because this is
// drawn live on the case study's own ground and not filmed: the dark table, the camera, the paper, the enamel counter
// and the sound. The fonts are the site's.
//
// Each line is a layer of the catalog, top to bottom as on the page (the ways in, then workflows, trust, organisation,
// evidence and the data it holds). Each stop is a part, in the fiscal year it shipped, from `ARCHITECTURE` in
// lib/pages/catalog-arch.ts, where every part was checked against private/shipped.md. A stop of her design is white,
// ringed in its line's colour; one of her team's is filled; what was there before her is grey; Data 3.0's proposals
// are dashed. Every part's full detail is in its stop's tooltip and in the list a screen reader hears.
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { event } from '@/lib/analytics'
import { LAYER_COLOR, type ArchItem, type ArchOwner, type Architecture } from '@/lib/pages/catalog-arch'
import type { ARCH_FACTS, ArchSummaryData } from '@/lib/pages/catalog-arch-cs'
import { cn } from '@/lib/utils'
import { WhoseTag } from '@/components/whose-tag'

/* The map's own units: it is drawn 960 wide, its column's width at most, and scaled to fit. */
const W = 960
const X_BEFORE = 118 // where the stretch that was there before her begins
const X0 = 150 // August 2021, the start of fiscal 2022
const YEAR = 128 // one fiscal year
const MONTH = YEAR / 12
const X_END = X0 + 5 * YEAR // July 2026, the end of fiscal 2026
const X_SPLIT = 808 // the rule before Data 3.0
const X_PROP = 832 // Data 3.0's stops
const TOP = 140 // the first line
const LANE = 130 // from one line to the next
const H = TOP + 5 * LANE + 80
const GAP = 11 // from a line to its label
const ROW = 15 // a label's title line, 13 units
const NOTE_ROW = 14 // its lighter line, 11.5 units

/* The drawing, in seconds: the pen tips cross a fiscal year in 1.6 s, pause at the end of fiscal 2026, then draw Data
   3.0's dashed stretch. */
const T0 = 0.5
const SPEED = YEAR / 1.6
const T_DONE = T0 + (X_END - X0) / SPEED
const T_EXT = T_DONE + 0.35
const EXT_SPEED = 60
const T_PROP = T_EXT + (X_PROP - X_END) / EXT_SPEED
const END = T_PROP + 1

type Side = 'above' | 'below'

/**
 * Where a part stands and what its label says. `at` is the month it shipped, from its detail in ARCHITECTURE (Data
 * Copilot's is "2023", so it is drawn within 2023's part of fiscal 2024); a part with none stands evenly within its
 * fiscal year. `note` is the label's second, lighter line; `label` shortens a title the map has no room for; `side`
 * overrides the stops' alternation above and below their line, where two labels would meet.
 */
const PLACE: Record<string, { at?: string; note?: string; label?: string; side?: Side }> = {
  'Data Copilot': { at: '2023-10', note: 'Intuit’s first AI data agent' },
  'Search 2.0': { at: '2024-11', note: 'a tab for each kind of data' },
  'The data agent': { at: '2026-03', note: 'my interaction model' },
  'A reusable workflow for moving data': { label: 'A workflow for moving data', note: 'later reused for access' },
  'Self-service onboarding': { at: '2024-10' },
  'Access, redesigned end to end': { at: '2024-12', note: 'six launches' },
  'Fine-grained access control, its foundation': { at: '2026-03' },
  'Paths to promote data up to four stars': { at: '2025-11', label: 'Promotion up to four stars', note: 'with partner designers' },
  'The Data Map': { note: 'data by business domain' },
  'Data marts': { note: 'about 2,000 clean tables' },
  'Business-unit tags': { at: '2024-08', note: '295,000 unusable tables hidden' },
  'Favorites and Collections': { at: '2025-08', note: 'I architected Collections' },
  'Descriptions and SQL definitions': { note: 'with column popularity' },
  'Lineage as a graph': { at: '2023-12', note: 'in four weeks' },
  'Lineage summary': { at: '2024-08' },
  'Query Insights': { at: '2025-05', note: 'who uses a table, and how' },
  'Tables, listed by name': { note: 'there when I joined' },
  'Real-time streams': { at: '2023-07', note: 'Kafka topics' },
  'A data dictionary for real-time streams': { at: '2025-06' },
  'Marketing’s real-time attributes': { at: '2025-08', note: 'searchable' },
}

/** Months from August 2021. */
const monthOf = (ym: string) => {
  const [y, m] = ym.split('-').map(Number)
  return (y - 2021) * 12 + (m - 8)
}

/** Words into lines of at most `max` characters. */
function wrap(text: string, max: number) {
  const lines: string[] = []
  let line = ''
  for (const w of text.split(' ')) {
    if (line && `${line} ${w}`.length > max) {
      lines.push(line)
      line = w
    } else line = line ? `${line} ${w}` : w
  }
  if (line) lines.push(line)
  return lines
}

interface Stop {
  key: string
  item: ArchItem
  x: number
  y: number
  side: Side
  title: string[]
  note: string[]
  color: string
  tip: string
}

interface Lane {
  id: string
  name: string
  note: string[]
  y: number
  color: string
  proposed: boolean
  before: boolean
}

function layout(arch: Architecture) {
  const lanes: Lane[] = []
  const stops: Stop[] = []
  arch.layers.forEach((layer, li) => {
    const y = TOP + li * LANE
    const color = LAYER_COLOR[layer.id] ?? '#1e2738'
    lanes.push({
      id: layer.id,
      name: layer.name,
      note: wrap(layer.note, 17),
      y,
      color,
      proposed: layer.items.some((it) => it.owner === 'proposed'),
      before: layer.items.some((it) => it.owner === 'before'),
    })
    // Parts with no month share their fiscal year evenly.
    const loose = new Map<number, ArchItem[]>()
    for (const it of layer.items) {
      if (it.owner === 'before' || it.owner === 'proposed' || PLACE[it.title]?.at) continue
      loose.set(it.col, [...(loose.get(it.col) ?? []), it])
    }
    const xOf = (it: ArchItem) => {
      const at = PLACE[it.title]?.at
      if (it.owner === 'before') return X_BEFORE + 12
      if (it.owner === 'proposed') return X_PROP
      if (at) return X0 + (monthOf(at) + 0.5) * MONTH
      const group = loose.get(it.col) ?? [it]
      return X0 + it.col * YEAR + ((group.indexOf(it) + 1) / (group.length + 1)) * YEAR
    }
    const placed = layer.items.map((it) => ({ it, x: xOf(it) })).sort((a, b) => a.x - b.x)
    placed.forEach(({ it, x }, k) => {
      const p = PLACE[it.title] ?? {}
      stops.push({
        key: `${layer.id}-${it.title}`,
        item: it,
        x,
        y,
        side: p.side ?? (k % 2 === 0 ? 'above' : 'below'),
        title: wrap(p.label ?? it.title, 19),
        note: p.note ? wrap(p.note, 23) : [],
        color,
        tip: `${it.title}${it.detail ? `, ${it.detail}` : ''}. ${arch.columns[it.col]?.title ?? ''}. ${arch.legend[it.owner]}.`,
      })
    })
  })
  return { lanes, stops }
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
/** A stop's size as it lights: up past its size, then back. */
const pop = (age: number) => (age < 0 ? 0 : age < 0.22 ? (age / 0.22) * 1.3 : age < 0.42 ? 1.3 - ((age - 0.22) / 0.2) * 0.3 : 1)

type Phase = 'still' | 'armed' | 'playing' | 'paused' | 'done'

export function ArchMap({ arch }: { arch: Architecture }) {
  const { lanes, stops } = useMemo(() => layout(arch), [arch])
  const root = useRef<HTMLElement>(null)
  // The server draws the finished map, so the page reads the same without its script; the drawing starts only once the
  // reader's motion setting is known and the map is in view.
  const [t, setT] = useState(END)
  const [phase, setPhase] = useState<Phase>('still')
  const seen = useRef(false)
  const visible = useRef(false)
  const phaseRef = useRef<Phase>('still')
  phaseRef.current = phase

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase('done')
      return
    }
    setT(0)
    setPhase('armed')
  }, [])

  useEffect(() => {
    const el = root.current
    if (!el) return
    // It starts once most of it is in the window (or as much as a short window can hold), so the reader sees the lines
    // set off together.
    const io = new IntersectionObserver(
      ([e]) => {
        visible.current = e.isIntersecting
        const fits = window.innerHeight / Math.max(1, e.boundingClientRect.height)
        if (e.intersectionRatio >= Math.min(0.55, fits * 0.85) && !seen.current && phaseRef.current === 'armed') {
          seen.current = true
          setPhase('playing')
        }
      },
      { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (phase !== 'playing') return
    let raf = 0
    let last = performance.now()
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      // Out of view, the drawing waits for the reader.
      if (visible.current) {
        setT((v) => {
          const n = v + dt
          if (n >= END) {
            setPhase('done')
            return END
          }
          return n
        })
      }
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [phase])

  const press = () => {
    seen.current = true
    if (phase === 'playing') setPhase('paused')
    else if (phase === 'paused' || phase === 'armed') setPhase('playing')
    else {
      setT(0)
      setPhase('playing')
    }
  }
  // Under reduced motion the finished map shows from the start, and the button offers its drawing as a first play.
  const again = (phase === 'done' || phase === 'still') && seen.current
  const action = phase === 'playing' ? 'pause' : again ? 'replay' : 'play'
  const buttonText = phase === 'playing' ? 'Pause' : phase === 'paused' ? 'Play' : again ? 'Draw it again' : 'Draw the years'

  // Where the pen tips are.
  const penX = X0 + clamp(t - T0, 0, T_DONE - T0) * SPEED
  const extX = X_END + clamp(t - T_EXT, 0, T_PROP - T_EXT) * EXT_SPEED
  const drawing = t >= T0 && t < T_DONE
  const extending = t >= T_EXT && t < T_PROP
  const year = drawing ? Math.min(4, Math.floor((penX - X0) / YEAR)) : -1

  const ageOf = (s: Stop) => {
    if (s.item.owner === 'before') return t - 0.1
    if (s.item.owner === 'proposed') return t - T_PROP
    return (penX - s.x) / SPEED - (t < T0 ? 1 : 0)
  }

  return (
    <figure ref={root} className="arch-map" aria-labelledby="arch-map-title">
      <figcaption className="arch-map-head">
        <p id="arch-map-title">Each line is a layer of the catalog, and each stop a part, in the fiscal year it shipped.</p>
        <ul aria-label="Whose design each stop was">
          {(['mine', 'team', 'before', 'proposed'] as ArchOwner[]).map((o) => (
            <li key={o}>
              <svg viewBox="0 0 34 14" width="34" height="14" aria-hidden="true">
                {o === 'proposed' ? (
                  <line x1="1" y1="7" x2="33" y2="7" stroke="#1f4a8a" strokeOpacity="0.55" strokeWidth="3" strokeDasharray="5 4" />
                ) : (
                  <line x1="1" y1="7" x2="33" y2="7" stroke={o === 'before' ? '#c3c8cf' : '#1f4a8a'} strokeWidth="3" strokeLinecap="round" />
                )}
                <StopMark owner={o} color="#1f4a8a" x={17} y={7} />
              </svg>
              {arch.legend[o]}
            </li>
          ))}
        </ul>
      </figcaption>

      <svg className="arch-map-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="A map of the catalog’s six layers across fiscal 2022 to 2026, drawn as lines with a stop for each part; the full list follows.">
        <defs>
          {lanes.map((l) => (
            <radialGradient key={l.id} id={`arch-tip-${l.id}`}>
              <stop offset="0" stopColor={l.color} stopOpacity="0.38" />
              <stop offset="1" stopColor={l.color} stopOpacity="0" />
            </radialGradient>
          ))}
        </defs>

        {/* The years, her role over them, and Data 3.0 beyond. */}
        {arch.columns.slice(0, 5).map((c, i) => {
          const cx = X0 + (i + 0.5) * YEAR
          return (
            <g key={c.title} className={cn('arch-map-year', year === i && 'is-on')}>
              <text x={cx} y={22} textAnchor="middle" className="am-mono">
                {c.title.toUpperCase()}
              </text>
              <text x={cx} y={37} textAnchor="middle" className="am-sub">
                {c.sub}
              </text>
            </g>
          )
        })}
        <text x={(X_SPLIT + W) / 2} y={22} textAnchor="middle" className="am-mono am-quiet">
          DATA 3.0
        </text>
        <text x={(X_SPLIT + W) / 2} y={37} textAnchor="middle" className="am-sub">
          proposed, not shipped
        </text>
        {arch.roles.map((r) => {
          const a = X0 + r.from * YEAR + 4
          const b = X0 + (r.to + 1) * YEAR - 4
          const shown = r.from === 0 || penX >= X0 + r.from * YEAR || t >= T_DONE
          return (
            <g key={r.text} className="arch-map-role" style={{ opacity: shown ? 1 : 0 }}>
              <text x={a} y={60} className="am-role">
                {r.text}
              </text>
              <path d={`M${a} 74V68H${b}V74`} fill="none" stroke="#1e2738" strokeOpacity="0.28" strokeWidth="1" />
            </g>
          )
        })}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line key={i} x1={X0 + i * YEAR} x2={X0 + i * YEAR} y1={84} y2={H - 6} stroke="#1e2738" strokeOpacity="0.07" strokeWidth="1" />
        ))}
        <line x1={X_SPLIT} x2={X_SPLIT} y1={8} y2={H - 6} stroke="#1e2738" strokeOpacity="0.2" strokeWidth="1" strokeDasharray="3 4" />

        {/* The lines, each as far as its pen tip has travelled. */}
        {lanes.map((l) => (
          <g key={l.id}>
            <circle cx={14} cy={l.y} r={6} fill={l.color} />
            <text x={30} y={l.y + 3.5} className="am-mono am-lane">
              {l.name.toUpperCase()}
            </text>
            {l.note.map((n, i) => (
              <text key={n} x={30} y={l.y + 19 + i * 12} className="am-sub">
                {n}
              </text>
            ))}
            {l.before && <line x1={X_BEFORE} x2={X0} y1={l.y} y2={l.y} stroke="#c3c8cf" strokeWidth="4.5" strokeLinecap="round" />}
            {penX > X0 && <line x1={X0} x2={penX} y1={l.y} y2={l.y} stroke={l.color} strokeWidth="4.5" strokeLinecap="round" />}
            {l.proposed && extX > X_END && (
              <line x1={X_END + 6} x2={extX} y1={l.y} y2={l.y} stroke={l.color} strokeOpacity="0.55" strokeWidth="4.5" strokeDasharray="7 6" />
            )}
            {(drawing || (extending && l.proposed)) && (
              <g transform={`translate(${extending ? extX : penX} ${l.y})`} aria-hidden="true">
                <circle r={15} fill={`url(#arch-tip-${l.id})`} />
                <circle r={4.4} fill="#fff" stroke={l.color} strokeWidth="2.2" />
              </g>
            )}
          </g>
        ))}

        {/* The stops and their labels, lit as the tips pass. */}
        {stops.map((s) => {
          const age = ageOf(s)
          const k = pop(age)
          const ink = clamp((age - 0.08) / 0.35)
          const quiet = s.item.owner === 'proposed' || s.item.owner === 'before'
          const h = s.title.length * ROW + s.note.length * NOTE_ROW
          const top = s.side === 'above' ? s.y - GAP - h : s.y + GAP
          const lx = s.x - 4
          return (
            <g key={s.key}>
              {k > 0 && (
                <g transform={`translate(${s.x} ${s.y}) scale(${k})`}>
                  <title>{s.tip}</title>
                  <StopMark owner={s.item.owner} color={s.color} x={0} y={0} big />
                </g>
              )}
              {ink > 0 && (
                <g className="arch-map-label" style={{ opacity: ink, transform: `translateX(${(1 - ink) * -5}px)` }}>
                  {s.title.map((line, i) => (
                    <text key={line} x={lx} y={top + (i + 1) * ROW - 3.5} className={cn('am-title', quiet && 'am-quiet')}>
                      {line}
                    </text>
                  ))}
                  {s.note.map((line, i) => (
                    <text key={line} x={lx} y={top + s.title.length * ROW + (i + 1) * NOTE_ROW - 3} className="am-note">
                      {line}
                    </text>
                  ))}
                </g>
              )}
            </g>
          )
        })}
      </svg>

      <div className="arch-map-foot">
        <button type="button" className="arch-map-play" onClick={press} {...event('clip', { card: 'catalog-architecture', action })}>
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            {phase === 'playing' ? (
              <path d="M4.5 3h2.4v10H4.5zM9.1 3h2.4v10H9.1z" fill="currentColor" />
            ) : action === 'replay' ? (
              <path d="M8 2.6a5.4 5.4 0 1 1-5.1 7.1l1.5-.5A3.8 3.8 0 1 0 8 4.2v2.2L4.8 3.4 8 .4z" fill="currentColor" />
            ) : (
              <path d="M4.5 2.6v10.8L13 8z" fill="currentColor" />
            )}
          </svg>
          {buttonText}
        </button>
        <div className="arch-map-notes">
          {arch.notes.map((n) => (
            <p key={n}>{n}</p>
          ))}
        </div>
      </div>

      {/* Everything the map shows, for a screen reader. */}
      <div className="sr-only">
        {arch.layers.map((layer) => (
          <div key={layer.id}>
            <p>
              {layer.name}, {layer.note}:
            </p>
            <ul>
              {layer.items.map((it) => (
                <li key={it.title}>
                  {it.title}
                  {it.detail ? `, ${it.detail}` : ''}. {arch.columns[it.col]?.title}. {arch.legend[it.owner]}.
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </figure>
  )
}

/** A stop: white and ringed in the line's colour for her design, filled for her team's, grey for what was there before
 *  her, dashed for a proposal. */
function StopMark({ owner, color, x, y, big = false }: { owner: ArchOwner; color: string; x: number; y: number; big?: boolean }) {
  const r = big ? 5.4 : 4.6
  if (owner === 'team') return <circle cx={x} cy={y} r={r + 0.4} fill={color} stroke="#fff" strokeWidth="1.8" />
  if (owner === 'before') return <circle cx={x} cy={y} r={r} fill="#fff" stroke="#9aa1ab" strokeWidth="2" />
  if (owner === 'proposed') return <circle cx={x} cy={y} r={r} fill="#fff" stroke={color} strokeOpacity="0.7" strokeWidth="2" strokeDasharray="2.6 2" />
  return <circle cx={x} cy={y} r={r} fill="#fff" stroke={color} strokeWidth="2.6" />
}

/**
 * In 60 seconds as three columns of figures (14 Dec 2026, evening; her note over the list it replaces: "visualize this
 * better"): the problem in 2021 as its one figure, what she did as the six layers of the map below in their colours,
 * and three results. The words are `ARCH_SUMMARY` in lib/pages/catalog-arch-cs.ts.
 */
export function ArchSummary({ arch, summary }: { arch: Architecture; summary: ArchSummaryData }) {
  const { parts } = summary.did
  return (
    <ul className="arch-sum">
      <li>
        <p className="arch-sum-k">{summary.problem.label}</p>
        <p className="arch-sum-fig">{summary.problem.fig}</p>
        <p className="arch-sum-what">{summary.problem.what}</p>
        <p className="arch-sum-text">{summary.problem.text}</p>
      </li>
      <li>
        <p className="arch-sum-k">{summary.did.label}</p>
        {parts ? (
          // The version without the Architecture section: the parts of the catalog the page goes through, in one blue.
          <ol className="arch-sum-stack" aria-label="The parts of the catalog this page goes through">
            {parts.map((name) => (
              <li key={name}>
                <svg viewBox="0 0 34 12" width="34" height="12" aria-hidden="true" style={{ stroke: 'var(--accent-brand)' }}>
                  <line x1="2" y1="6" x2="32" y2="6" strokeWidth="3.5" strokeLinecap="round" />
                  <circle cx="9" cy="6" r="3.5" fill="#fff" strokeWidth="2" />
                </svg>
                {name}
              </li>
            ))}
          </ol>
        ) : (
          <ol className="arch-sum-stack" aria-label="The catalog’s six layers, from the ways in at the top to the data at the foot">
            {arch.layers.map((l) => (
              <li key={l.id}>
                <svg viewBox="0 0 34 12" width="34" height="12" aria-hidden="true">
                  <line x1="2" y1="6" x2="32" y2="6" stroke={LAYER_COLOR[l.id]} strokeWidth="3.5" strokeLinecap="round" />
                  <circle cx="9" cy="6" r="3.5" fill="#fff" stroke={LAYER_COLOR[l.id]} strokeWidth="2" />
                </svg>
                {l.name}
              </li>
            ))}
          </ol>
        )}
        <p className="arch-sum-text">{summary.did.text}</p>
      </li>
      <li>
        <p className="arch-sum-k">{summary.matters.label}</p>
        <dl className="arch-sum-figs">
          {summary.matters.figures.map((f) => (
            <div key={f.fig}>
              <dt className={cn('arch-sum-fig is-small', f.whose && 'has-whose')}>
                {f.fig}
                {f.whose && <WhoseTag whose={f.whose} />}
              </dt>
              <dd className="arch-sum-what">{f.what}</dd>
            </div>
          ))}
        </dl>
        {summary.matters.note && <p className="arch-sum-note">{summary.matters.note}</p>}
      </li>
    </ul>
  )
}

/* The facts row of the night version (`?v=arch-3`): her titles as a bar over her years on the catalog, each as long as
   she held it, then three cards. Where the column is too narrow for Principal's seven months to hold its dates (under
   940px), each title takes a line of its own over the whole span, its stretch marked on it. */
const month = (s: string) => {
  const [y, m] = s.split('-').map(Number)
  return y * 12 + m
}

export function ArchFacts({ facts }: { facts: typeof ARCH_FACTS }) {
  const start = month(facts.roles[0].from)
  const span = month(facts.roles[facts.roles.length - 1].to) - start
  return (
    <div className="arch-facts">
      <ol className="arch-roles" aria-label="Role">
        {facts.roles.map((r, i) => (
          <li
            key={r.title}
            className={`r${i}`}
            style={{ '--at': (month(r.from) - start) / span, '--w': (month(r.to) - month(r.from)) / span } as CSSProperties}
          >
            <p className="arch-role-t">{r.title}</p>
            <p className="arch-role-d">{r.dates}</p>
            <i aria-hidden="true" />
          </li>
        ))}
      </ol>
      {facts.note && (
        <p className="arch-role-note">
          {facts.note.text}{' '}
          <Link href={facts.note.link.href} {...event('nav', { item: 'Management', via: 'facts' })}>
            {facts.note.link.text}
          </Link>
        </p>
      )}
      <dl className="arch-cards">
        {facts.cards.map((c) => (
          <div key={c.label}>
            <dt>{c.label}</dt>
            {c.lines.map((l) => {
              const line = (
                <>
                  {l.fig && <strong>{l.fig} </strong>}
                  {l.text}
                  {l.note && (
                    <>
                      {' '}
                      <span>({l.note})</span>
                    </>
                  )}
                </>
              )
              // A result with its owner: the words on the left, the tag in a column of its own on the right.
              return l.whose ? (
                <dd key={l.text} className="has-whose">
                  <div>{line}</div>
                  <WhoseTag whose={l.whose} />
                </dd>
              ) : (
                <dd key={l.text}>{line}</dd>
              )
            })}
            {c.more && (
              <dd className="arch-more">
                <a href={c.more.href} {...event('contents', { page: 'catalog-data-map-lineage', item: c.more.item, via: 'facts' })}>
                  {c.more.text}
                </a>
              </dd>
            )}
          </div>
        ))}
      </dl>
    </div>
  )
}
