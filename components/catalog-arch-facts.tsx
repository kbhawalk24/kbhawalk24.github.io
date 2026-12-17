// In 60 seconds and the facts row of the data catalog case study: `ArchSummary` and `ArchFacts`.
//
// They were written on 14 Dec 2026 in catalog-arch-map.tsx, beside the architecture map. Since 17 Dec 2026 the live page
// uses them (components/catalog-live-page.tsx) and the map is on no live page, so they have this file of their own, with
// no 'use client': they render on the server, and the live page's scripts carry neither the map nor its data.
import Link from 'next/link'
import type { CSSProperties } from 'react'
import { event } from '@/lib/analytics'
import type { Architecture } from '@/lib/pages/catalog-arch'
import type { ARCH_FACTS, ArchSummaryData } from '@/lib/pages/catalog-arch-cs'
import { LAYER_COLOR } from '@/lib/pages/catalog-arch-colors'
import { cn } from '@/lib/utils'
import { WhoseTag } from '@/components/whose-tag'

/**
 * In 60 seconds as three columns of figures (14 Dec 2026, evening; her note over the list it replaces: "visualize this
 * better"): the problem in 2021 as its one figure, what she did as the six layers of the map below in their colours,
 * and three results. The words are `ARCH_SUMMARY` in lib/pages/catalog-arch-cs.ts. A summary that lists its own `parts`
 * needs no `arch`; the live page (components/catalog-live-page.tsx) leaves it out.
 */
export function ArchSummary({ arch, summary }: { arch?: Architecture; summary: ArchSummaryData }) {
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
            {(arch?.layers ?? []).map((l) => (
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
