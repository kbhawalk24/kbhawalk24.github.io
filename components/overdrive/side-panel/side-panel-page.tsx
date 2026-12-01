'use client'

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { event } from '@/lib/analytics'
import { ARCS, EXPERIENCE, HERO, HOW_I_MANAGE } from '@/lib/home-content'
import { SEARCH_2 } from '@/lib/pages/search-2'
import { AGENTIC_DISCOVERY } from '@/lib/pages/agentic-discovery'
import { CATALOG_DATA_MAP_LINEAGE } from '@/lib/pages/catalog-data-map-lineage'
import { SIX_O_FIVE } from '@/lib/pages/605-tv-analytics'
import type { ShortPage } from '@/lib/pages/types'
import { TINTS } from '@/lib/tint'
import { AreaIcon, PartVisual } from '@/components/management/visuals'
import { useIntroFilm } from '@/components/intro-film'
import { FILM_SRC, FILM_TITLE } from '@/lib/intro-film'

// /overdrive/side-panel (18 Nov 2026). Her brief: the portfolio in the style
// of a slide-led personal site, with her colours and fonts, and a side panel
// on the left in place of that site's fullscreen layout. What is borrowed:
// a display-size opening line; each project as a horizontal row of large
// rounded slides, snapping one at a time, the neighbours peeking in and
// dimmed; a title slide with mono tags, a very large name and one line; a
// counter, dots and round arrow buttons under the row. What is hers: ink
// #1e2738 for the panel, cool paper #f6f7fa for the ground, the deep blue
// accent, a white side panel, League Spartan, Mulish and Plex Mono, and the copy
// from lib/home-content.ts and lib/pages/*.ts. Every control carries
// event('overdrive', { page: 'side-panel', item }).

const PAGE = 'side-panel'
const ev = (item: string, extra?: Record<string, string>) => event('overdrive', { page: PAGE, item, ...extra })

const INK = '#1e2738'
const PAPER = '#f6f7fa'
const BLUE = '#1f4a8a'
/** The side panel: white, a step lighter than the paper ground. */
const PANEL = '#ffffff'

const CONTACT = [
  { id: 'resume', label: 'Resume', href: '/kanchi-bhawalkar-resume.pdf' },
  { id: 'linkedin', label: 'LinkedIn', href: 'https://linkedin.com/in/kanchib' },
] as const

// ---------------------------------------------------------------- icons

/** Drawn icons in one 1.75 stroke, in place of text arrows. */
function Icon({ name, className = 'size-[18px]' }: { name: 'left' | 'right' | 'out' | 'play' | 'pause' | 'replay'; className?: string }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={className}>
      {name === 'left' && <path d="M16 10H4m5-5-5 5 5 5" {...common} />}
      {name === 'right' && <path d="M4 10h12m-5-5 5 5-5 5" {...common} />}
      {name === 'out' && <path d="M7 13 13.5 6.5M8 6h6v6" {...common} />}
      {name === 'play' && <path d="M7 5.5v9l7.5-4.5z" fill="currentColor" stroke="currentColor" strokeWidth={1.25} strokeLinejoin="round" />}
      {name === 'pause' && <path d="M7.5 5.5v9m5-9v9" {...common} strokeWidth={2.25} />}
      {name === 'replay' && <path d="M4.6 10a5.4 5.4 0 1 0 1.7-3.9L4.6 7.7M4.6 4.2v3.5h3.5" {...common} />}
    </svg>
  )
}

// ---------------------------------------------------------------- slides

interface Media {
  src: string
  poster?: string
  video?: boolean
  width: number
  height: number
  alt: string
}

type Slide =
  | { kind: 'title'; tags: string[]; title: string; role: string; text: string; media?: Media }
  /** A Management part's own animated drawing (components/management/visuals.tsx), with its first paragraph. */
  | { kind: 'visual'; heading: string; part: string; paras: string[] }
  | { kind: 'media'; heading: string; paras: string[]; media: Media; caption: string }
  | { kind: 'text'; heading: string; paras: string[]; list?: { name: string; gloss: string }[] }
  | { kind: 'end'; heading: string; stats: { value: string; label: string }[]; href: string; link: string; read: string }

interface Row {
  id: string
  /** The short name in the side panel. */
  nav: string
  period: string
  tint: string
  slides: Slide[]
}

/** The first paragraph of a case study section, for the slide that shows its picture. */
function firstPara(page: ShortPage, sectionId: string): string[] {
  const section = page.sections.find((s) => s.id === sectionId)
  const p = section?.blocks.find((b) => b.type === 'p')
  return p && p.type === 'p' ? [p.text] : []
}

function caseRow(page: ShortPage, nav: string): Row {
  const card = ARCS.flatMap((a) => a.cards).find((c) => c.slug === page.slug)!
  const slides: Slide[] = [
    {
      kind: 'title',
      tags: [card.org, card.period, card.role],
      title: card.title,
      role: page.roleTag,
      text: card.line,
      // The case study's landing mock, the work card's cover, on its first slide.
      media: card.cover
        ? {
            src: card.cover.video ?? card.cover.src,
            poster: card.cover.video ? card.cover.src : undefined,
            video: !!card.cover.video,
            width: card.cover.width ?? 1600,
            height: card.cover.height ?? 1000,
            alt: card.cover.alt,
          }
        : undefined,
    },
  ]
  if (page.hero && !card.cover) {
    slides.push({
      kind: 'media',
      heading: page.title,
      paras: [page.description],
      media: {
        src: page.hero.still ? page.hero.src : page.hero.src,
        poster: page.hero.poster,
        video: !page.hero.still,
        width: page.hero.width,
        height: page.hero.height,
        alt: page.hero.alt,
      },
      caption: page.hero.caption,
    })
  }
  // One picture per section, in the page's order, five at most.
  const seen = new Set<string>()
  for (const section of page.sections) {
    const v = page.visuals?.find((x) => x.after === section.id && x.src && !seen.has(section.id))
    if (!v || !v.src || seen.size >= 5) continue
    seen.add(section.id)
    slides.push({
      kind: 'media',
      heading: section.heading,
      paras: firstPara(page, section.id),
      media: {
        src: v.src,
        video: v.kind === 'video' || v.src.endsWith('.mp4'),
        poster: v.src.endsWith('.mp4') ? v.src.replace(/\.mp4$/, '-poster.jpg') : undefined,
        width: v.width ?? 1600,
        height: v.height ?? 1000,
        alt: v.alt,
      },
      caption: v.caption,
    })
  }
  slides.push({
    kind: 'end',
    heading: 'Results',
    stats: page.stats,
    href: page.href + '/',
    link: 'Read the case study',
    read: page.slug,
  })
  return { id: page.slug, nav, period: card.period, tint: card.cover?.tint ?? TINTS.neutral, slides }
}

const plain = (s: string) => s.replace(/\[\[|\]\]/g, '')

function managementRow(): Row {
  const m = HOW_I_MANAGE
  const slides: Slide[] = [
    {
      kind: 'title',
      tags: ['Intuit', '2024–2026', 'Product Design Manager'],
      title: m.heading,
      role: m.role,
      text: plain(m.opening[0]),
    },
    {
      kind: 'text',
      heading: plain(m.opening[2]).replace(/\.$/, ''),
      paras: [plain(m.opening[1])],
      list: [...m.areas],
    },
  ]
  for (const part of m.parts) {
    // The part opens on its drawing, as on the Management tab.
    // Its text is the paragraphs that have no artifact; those with one get their own slide.
    const bare = part.rows.filter((r) => !('figure' in r && r.figure) && !('figures' in r && r.figures))
    slides.push({ kind: 'visual', heading: part.heading, part: part.id, paras: bare.flatMap((r) => [...r.paras]).slice(0, 2) })
    for (const row of part.rows) {
      const figs = [
        ...('figure' in row && row.figure ? [row.figure] : []),
        ...('figures' in row && row.figures ? row.figures : []),
      ]
      const fig = figs[0]
      if (fig) {
        slides.push({
          kind: 'media',
          heading: part.heading,
          paras: [...row.paras],
          media: { src: fig.src, width: fig.width, height: fig.height, alt: fig.alt },
          caption: fig.caption,
        })
      }
    }
  }
  slides.push({
    kind: 'text',
    heading: m.impact.learnedHeading,
    paras: [...m.impact.learned],
  })
  slides.push({
    kind: 'end',
    heading: 'The full account',
    stats: [
      { value: '24 launches', label: 'From the platform’s wider design group, which included my team, 2024 to 2026' },
      { value: 'Under 1% → 80%', label: 'Share of the company’s data certified to its clean-data standard, by November 2025, a shared result' },
      { value: '17 → 0', label: 'Most severe data incidents during tax season, tax year 2025, a shared result' },
    ],
    href: '/#management',
    link: 'Read how I manage',
    read: 'management',
  })
  return { id: 'management', nav: 'How I manage', period: '2024–2026', tint: BLUE, slides }
}

const WORK: Row[] = [
  caseRow(SEARCH_2, 'Search 2.0'),
  caseRow(AGENTIC_DISCOVERY, 'The data agent'),
  caseRow(CATALOG_DATA_MAP_LINEAGE, 'The data catalog'),
  caseRow(SIX_O_FIVE, '605'),
]
const MANAGE = managementRow()

// The opening line is the first sentence of the site's intro; the rest of
// the intro runs under it, in one style.
const INTRO = HERO.intro.map((p) => p.map((s) => s.text).join(''))
const OPENING = INTRO[0].slice(0, INTRO[0].indexOf('.') + 1)
const INTRO_REST = [INTRO[0].slice(OPENING.length).trim(), ...INTRO.slice(1)]

// ---------------------------------------------------------------- page

/** `film`: the second version (/overdrive/side-panel-film, 20 Nov 2026), with the intro film on the landing. */
export function SidePanelPage({ film = false }: { film?: boolean } = {}) {
  const ids = ['intro', ...WORK.map((r) => r.id), 'management', 'experience']
  const [active, setActive] = useState('intro')
  const [menu, setMenu] = useState(false)

  // Scroll spy for the panel.
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Each row settles into view, as on the reference, but softly.
  useEffect(() => {
    const html = document.documentElement
    const before = html.style.scrollSnapType
    html.style.scrollSnapType = 'y proximity'
    return () => {
      html.style.scrollSnapType = before
    }
  }, [])

  return (
    <div className="min-h-svh font-sans" style={{ background: PAPER, color: INK }}>
      <SidePanel active={active} open={menu} onClose={() => setMenu(false)} />
      <MobileBar onMenu={() => setMenu(true)} />
      <main id="main" className="lg:pl-[280px] xl:pl-[320px]">
        <Intro film={film} />
        <div id="work" className="border-t" style={{ borderColor: 'rgba(30,39,56,0.1)' }}>
          {WORK.map((row) => (
            <RowSection key={row.id} row={row} label="Design work" />
          ))}
        </div>
        <div className="border-t" style={{ borderColor: 'rgba(30,39,56,0.1)' }}>
          <RowSection row={MANAGE} label="Management" />
        </div>
        <Experience />
      </main>
    </div>
  )
}

// ---------------------------------------------------------------- panel

function NavItems({ active, onPick }: { active: string; onPick?: () => void }) {
  const groups = [
    { label: 'Design work', rows: WORK },
    { label: 'Management', rows: [MANAGE] },
  ]
  return (
    <nav aria-label="Sections" className="flex flex-col gap-7">
      {groups.map((g) => (
        <div key={g.label}>
          <p className="label-micro mb-2 pl-4" style={{ color: 'rgba(30,39,56,0.58)' }}>
            {g.label}
          </p>
          <ul className="flex flex-col">
            {g.rows.map((row) => {
              const on = active === row.id
              return (
                <li key={row.id}>
                  <a
                    href={`#${row.id}`}
                    onClick={onPick}
                    aria-current={on ? 'true' : undefined}
                    {...ev(`nav-${row.id}`)}
                    className="group relative flex items-baseline gap-3 rounded-md py-2 pl-4 pr-2 transition-colors duration-200 hover:bg-[#1f4a8a]/[0.06] active:bg-[#1f4a8a]/[0.1]"
                  >
                    {on && (
                      <motion.span
                        layoutId="side-panel-marker"
                        className="absolute inset-y-1.5 left-0 w-[3px] rounded-full"
                        style={{ background: BLUE }}
                        transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                      />
                    )}
                    <span
                      className="whitespace-nowrap font-heading text-[19px] font-semibold leading-tight transition-colors"
                      style={{ color: on ? INK : 'rgba(30,39,56,0.72)' }}
                    >
                      {row.nav}
                    </span>
                    <span className="ml-auto hidden whitespace-nowrap font-mono text-[11px] tabular-nums xl:inline" style={{ color: 'rgba(30,39,56,0.4)' }}>
                      {row.period}
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
      <div>
        <a
          href="#experience"
          onClick={onPick}
          {...ev('nav-experience')}
          className="relative flex items-baseline gap-3 rounded-md py-2 pl-4 pr-2 transition-colors duration-200 hover:bg-[#1f4a8a]/[0.06]"
        >
          {active === 'experience' && (
            <motion.span
              layoutId="side-panel-marker"
              className="absolute inset-y-1.5 left-0 w-[3px] rounded-full"
              style={{ background: BLUE }}
              transition={{ type: 'spring', stiffness: 420, damping: 36 }}
            />
          )}
          <span className="font-heading text-[19px] font-semibold leading-tight" style={{ color: active === 'experience' ? INK : 'rgba(30,39,56,0.72)' }}>
            Experience
          </span>
        </a>
      </div>
    </nav>
  )
}

function PanelHead({ onPick }: { onPick?: () => void }) {
  return (
    <a href="#intro" onClick={onPick} {...ev('nav-intro')} className="flex items-start gap-3.5 rounded-lg">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/kanchi.jpeg" alt="" width={52} height={52} className="size-[52px] rounded-xl object-cover" />
      <span className="flex flex-col">
        <span className="whitespace-nowrap font-heading text-[22px] font-bold leading-none tracking-tight xl:text-[24px]" style={{ color: INK }}>
          Kanchi Bhawalkar
        </span>
        <span className="mt-1.5 text-[13px] font-semibold leading-snug" style={{ color: 'rgba(30,39,56,0.66)' }}>
          Product Design Manager and Principal Designer
        </span>
      </span>
    </a>
  )
}

function ContactLinks({ dark }: { dark?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2">
      {CONTACT.map((c) => (
        <a
          key={c.id}
          href={c.href}
          target="_blank"
          rel="noopener noreferrer"
          {...ev(c.id)}
          className="inline-flex h-11 items-center gap-1.5 rounded-full border px-4 text-[14px] font-semibold transition-[background-color,border-color,transform] duration-150 hover:border-[#1e2738]/45 hover:bg-[#1f4a8a]/[0.05] active:scale-[0.97]"
          style={
            dark
              ? { borderColor: 'rgba(30,39,56,0.25)', color: INK }
              : { borderColor: 'rgba(30,39,56,0.2)', color: INK }
          }
        >
          {c.label}
          <Icon name="out" className="size-4" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ))}
    </div>
  )
}

function SidePanel({ active, open, onClose }: { active: string; open: boolean; onClose: () => void }) {
  const reduce = useReducedMotion()
  const body = (onPick?: () => void) => (
    <div className="flex h-full flex-col gap-10 overflow-y-auto px-6 py-7">
      <PanelHead onPick={onPick} />
      <NavItems active={active} onPick={onPick} />
      <div className="mt-auto flex flex-col gap-4">
        <ContactLinks dark />
        <a href="/" {...ev('home')} className="label-micro inline-flex min-h-11 items-center transition-colors hover:text-[#1f4a8a]" style={{ color: 'rgba(30,39,56,0.5)' }}>
          The live homepage
        </a>
      </div>
    </div>
  )
  return (
    <>
      <aside
        className="fixed inset-y-0 left-0 z-30 hidden w-[280px] lg:block xl:w-[320px]"
        style={{ background: PANEL, borderRight: '1px solid rgba(30,39,56,0.1)' }}
        aria-label="Kanchi Bhawalkar"
      >
        {body()}
      </aside>
      <AnimatePresence>
        {open && (
          <motion.div
            key="drawer"
            className="fixed inset-0 z-50 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
          >
            <button
              type="button"
              aria-label="Close the menu"
              onClick={onClose}
              {...ev('menu-close')}
              className="absolute inset-0 bg-[#1e2738]/25"
            />
            <motion.aside
              className="absolute inset-y-0 left-0 w-[min(340px,88vw)]"
              style={{ background: PANEL, borderRight: '1px solid rgba(30,39,56,0.1)' }}
              initial={{ x: reduce ? 0 : '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: reduce ? 0 : '-100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 40 }}
            >
              {body(onClose)}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function MobileBar({ onMenu }: { onMenu: () => void }) {
  return (
    <div className="sticky top-0 z-40 flex h-14 items-center justify-between px-4 lg:hidden" style={{ background: PANEL, borderBottom: '1px solid rgba(30,39,56,0.1)' }}>
      <a href="#intro" {...ev('nav-intro')} className="font-heading text-[19px] font-bold tracking-tight" style={{ color: INK }}>
        Kanchi Bhawalkar
      </a>
      <button
        type="button"
        onClick={onMenu}
        {...ev('menu')}
        className="label-micro inline-flex h-11 items-center rounded-full border px-5 active:scale-[0.97]"
        style={{ borderColor: 'rgba(30,39,56,0.25)', color: INK }}
      >
        Menu
      </button>
    </div>
  )
}

// ---------------------------------------------------------------- intro

function Intro({ film = false }: { film?: boolean }) {
  const reduce = useReducedMotion()
  const words = OPENING.split(' ')
  return (
    // 19 Nov 2026: the landing is a silent mid-century cartoon of her storyboard script (19 Nov evening), about 112 s
    // (public/films/about-me, source in private/films/about-me-toon; the zoom version stays at public/films/about-me-zoom). The words stay
    // in the page for screen readers and search; the film carries them on screen.
    <section id="intro" className="flex min-h-[calc(100svh-3.5rem)] snap-start flex-col justify-center px-4 py-10 sm:px-8 lg:min-h-svh lg:px-14">
      <h1 className="sr-only">{words.join(' ')}</h1>
      <div className="sr-only">
        {INTRO_REST.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
      {film ? (
        <IntroFilm />
      ) : (
        <motion.div
          className="mx-auto aspect-video w-full overflow-hidden rounded-2xl shadow-[0_1px_2px_rgba(30,39,56,0.06),0_18px_44px_-18px_rgba(30,39,56,0.28)] ring-1 ring-black/5"
          style={{ maxWidth: 'calc(86svh * 16 / 9)' }}
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <iframe src="/films/about-me/index.html" title="About Kanchi: a short silent cartoon" aria-hidden="true" tabIndex={-1} className="block size-full border-0" />
        </motion.div>
      )}
    </section>
  )
}

/** The second version's landing (20 Nov 2026): the intro film in place of the about-me cartoon, with no frame or
 *  card, so the page's ground and grain show through it ("can you also make the video with a transparent
 *  backgorund? I like the grainy background we have on the current site"), and one control under it. The film ends
 *  on "Scroll to see my work", which the rows below answer. */
function IntroFilm() {
  const reduce = useReducedMotion()
  const { frame, send, action } = useIntroFilm()
  const label = action === 'pause' ? 'Pause the film' : action === 'replay' ? 'Play the film again' : 'Play the film'
  return (
    <motion.div
      className="mx-auto w-full"
      style={{ maxWidth: 'calc(80svh * 16 / 9)' }}
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="relative aspect-video w-full">
        <iframe ref={frame} src={`${FILM_SRC}?clear=1`} title={FILM_TITLE} tabIndex={-1} onLoad={() => send('hello')} className="absolute inset-0 size-full border-0" />
      </div>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => send(action)}
          aria-label={label}
          {...ev('clip-intro', { action })}
          className="grid size-11 flex-none place-items-center rounded-full transition-[background-color,transform] duration-150 hover:bg-white/70 active:scale-[0.94]"
          style={{ color: INK }}
        >
          <span className="grid size-8 place-items-center rounded-full border" style={{ borderColor: 'rgba(30,39,56,0.25)' }}>
            <Icon name={action} className="size-4" />
          </span>
        </button>
      </div>
    </motion.div>
  )
}

// ---------------------------------------------------------------- rows

function panel(tint: string): CSSProperties {
  return {
    backgroundImage: `linear-gradient(160deg, color-mix(in oklab, ${tint} 6%, white) 0%, color-mix(in oklab, ${tint} 17%, white) 100%)`,
  }
}

function RowSection({ row, label }: { row: Row; label: string }) {
  const scroller = useRef<HTMLDivElement>(null)
  const slideEls = useRef<(HTMLDivElement | null)[]>([])
  const [current, setCurrent] = useState(0)
  const total = row.slides.length

  useEffect(() => {
    const root = scroller.current
    if (!root) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setCurrent(Number((e.target as HTMLElement).dataset.index))
        }
      },
      { root, threshold: 0.6 },
    )
    slideEls.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [])

  const go = useCallback(
    (i: number) => {
      const root = scroller.current
      const el = slideEls.current[Math.max(0, Math.min(total - 1, i))]
      if (!root || !el) return
      root.scrollTo({ left: el.offsetLeft - (root.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' })
    },
    [total],
  )

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      go(current + 1)
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      go(current - 1)
    }
  }

  return (
    <section id={row.id} className="flex snap-start flex-col pb-5 pt-8 lg:h-svh lg:pt-8" aria-labelledby={`${row.id}-label`}>
      <div className="mb-4 px-4 sm:px-8 lg:px-14">
        <h2 id={`${row.id}-label`} className="label-micro" style={{ color: 'rgba(30,39,56,0.6)' }}>
          {label} · {row.nav}
        </h2>
      </div>
      <div
        ref={scroller}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label={`${row.nav}, ${total} slides`}
        onKeyDown={onKey}
        className="flex min-h-0 flex-1 snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain [scrollbar-width:none] focus-visible:outline-offset-[-4px] sm:gap-4 [&::-webkit-scrollbar]:hidden"
      >
        <div aria-hidden="true" className="w-[2%] shrink-0 sm:w-[3%] lg:w-[4%]" />
        {row.slides.map((s, i) => (
          <div
            key={i}
            ref={(el) => {
              slideEls.current[i] = el
            }}
            data-index={i}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${total}`}
            className="@container flex w-[92%] shrink-0 snap-center sm:w-[90%] lg:h-full lg:w-[88%]"
          >
            <div
              className="flex w-full flex-col overflow-hidden rounded-[20px] transition-opacity duration-500 ease-out lg:overflow-y-auto lg:[scrollbar-width:thin]"
              style={{ ...panel(row.tint), opacity: current === i ? 1 : 0.45 }}
            >
              <SlideBody slide={s} row={row} active={current === i} />
            </div>
          </div>
        ))}
        <div aria-hidden="true" className="w-[2%] shrink-0 sm:w-[3%] lg:w-[4%]" />
      </div>
      <Controls row={row} current={current} total={total} go={go} />
    </section>
  )
}

function Controls({ row, current, total, go }: { row: Row; current: number; total: number; go: (i: number) => void }) {
  return (
    <div className="mt-4 flex items-center justify-between gap-4 px-4 sm:px-8 lg:px-14">
      <div className="flex min-w-0 items-center gap-4">
        <span className="font-mono text-[12px] tabular-nums" style={{ color: 'rgba(30,39,56,0.55)' }}>
          {String(current + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
        <div className="hidden items-center sm:flex">
          {Array.from({ length: total }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => go(i)}
              aria-label={`Slide ${i + 1}`}
              aria-current={current === i ? 'true' : undefined}
              {...ev(`dot-${row.id}`, { slide: String(i + 1) })}
              className="grid h-11 place-items-center px-[3px]"
            >
              <span
                className="block h-1.5 rounded-full transition-[width,background-color] duration-300 ease-out"
                style={{ width: current === i ? 22 : 6, background: current === i ? INK : 'rgba(30,39,56,0.22)' }}
              />
            </button>
          ))}
        </div>
      </div>
      <div className="flex gap-2">
        {[
          { dir: -1, label: 'Previous slide', icon: 'left' as const, item: `prev-${row.id}`, off: current === 0 },
          { dir: 1, label: 'Next slide', icon: 'right' as const, item: `next-${row.id}`, off: current === total - 1 },
        ].map((b) => (
          <button
            key={b.item}
            type="button"
            onClick={() => go(current + b.dir)}
            disabled={b.off}
            aria-label={b.label}
            {...ev(b.item)}
            className="grid size-11 place-items-center rounded-full border text-[18px] transition-[background-color,opacity,transform] duration-150 hover:border-[#1e2738]/45 hover:bg-white active:scale-[0.94] disabled:opacity-30 disabled:hover:border-[#1e2738]/25 disabled:hover:bg-transparent"
            style={{ borderColor: 'rgba(30,39,56,0.25)', color: INK }}
          >
            <Icon name={b.icon} />
          </button>
        ))}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- slide bodies

function Tags({ tags, tint }: { tags: string[]; tint: string }) {
  return (
    <p className="label-micro flex flex-wrap gap-x-2.5 gap-y-1" style={{ color: `color-mix(in oklab, ${tint} 70%, ${INK})` }}>
      {tags.map((t, i) => (
        <span key={t} className="flex gap-2.5">
          {i > 0 && <span aria-hidden="true">/</span>}
          {t}
        </span>
      ))}
    </p>
  )
}

function SlideBody({ slide, row, active }: { slide: Slide; row: Row; active: boolean }) {
  if (slide.kind === 'title' && slide.media) {
    // The landing mock leads the first slide, full width; the title and its
    // one line sit under it, as the case study's own landing does.
    return (
      <div className="flex flex-1 flex-col gap-5 p-4 sm:p-6 @3xl:gap-6 @3xl:p-8">
        <Tags tags={slide.tags} tint={row.tint} />
        <MediaView media={slide.media} active={active} id={row.id} tall />
        <div className="grid gap-4 @3xl:mt-auto @3xl:grid-cols-[1fr_1fr] @3xl:items-end @3xl:gap-10">
          <div className="flex flex-col gap-3">
            <h3 className="font-heading text-[clamp(1.75rem,3.6cqi,3.25rem)] font-extrabold leading-[1] tracking-[-0.03em]">{slide.title}</h3>
            <p className="label-micro" style={{ color: 'rgba(30,39,56,0.7)' }}>
              {slide.role}
            </p>
          </div>
          <p className="text-[17px] leading-[1.55] @4xl:text-[18px]" style={{ color: 'rgba(30,39,56,0.84)' }}>
            {slide.text}
          </p>
        </div>
      </div>
    )
  }
  if (slide.kind === 'visual') {
    return (
      <div className="flex flex-1 flex-col gap-6 p-5 sm:p-8 @3xl:justify-center @4xl:p-10">
        <h3 className="font-heading text-[clamp(1.6rem,3cqi,2.6rem)] font-extrabold leading-[1.05] tracking-[-0.025em]">{slide.heading}</h3>
        <div className="min-w-0">
          <PartVisual id={slide.part} />
        </div>
        {slide.paras.map((t, i) => (
          <p key={i} className="text-[16px] leading-[1.6] @4xl:text-[17px]" style={{ color: 'rgba(30,39,56,0.82)' }}>
            {t}
          </p>
        ))}
      </div>
    )
  }
  if (slide.kind === 'title') {
    return (
      <div className="flex sm:min-h-[56svh] lg:min-h-0 flex-1 flex-col justify-between gap-12 p-6 sm:p-9 @3xl:p-12">
        <Tags tags={slide.tags} tint={row.tint} />
        <div className="grid items-end gap-8 @4xl:grid-cols-[1.6fr_1fr] @4xl:gap-12">
          <div>
            <h3 className="font-heading text-[clamp(2.4rem,5.2cqi,5.25rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
              {slide.title}
            </h3>
            <p className="label-micro mt-5" style={{ color: 'rgba(30,39,56,0.7)' }}>
              {slide.role}
            </p>
          </div>
          <p className="text-[18px] leading-[1.55] @3xl:text-[20px]">{slide.text}</p>
        </div>
      </div>
    )
  }
  if (slide.kind === 'media') {
    const wide = slide.media.width / slide.media.height > 1.15
    return (
      <div className={`grid flex-1 gap-6 p-4 sm:p-6 @3xl:p-8 ${wide ? '@[36rem]:grid-cols-[1.3fr_1fr] @4xl:grid-cols-[1.75fr_1fr]' : '@[36rem]:grid-cols-[1fr_1fr]'} @[36rem]:items-center @4xl:gap-10`}>
        <MediaView media={slide.media} active={active} id={row.id} caption={slide.caption} />
        <div className="flex flex-col gap-4 px-1 pb-2 @4xl:pr-4">
          <h3 className="font-heading text-[22px] font-bold leading-[1.12] tracking-tight @4xl:text-[30px]">{slide.heading}</h3>
          {slide.paras.map((p, i) => (
            <p key={i} className="text-[16px] leading-[1.6] @3xl:text-[17px]" style={{ color: 'rgba(30,39,56,0.8)' }}>
              {p}
            </p>
          ))}
        </div>
      </div>
    )
  }
  if (slide.kind === 'text') {
    return (
      <div className="flex sm:min-h-[56svh] lg:min-h-0 flex-1 flex-col justify-center gap-8 p-6 sm:p-9 @3xl:p-12">
        <h3 className="font-heading text-[clamp(1.9rem,3.6cqi,3.25rem)] font-extrabold leading-[1.02] tracking-[-0.025em]">
          {slide.heading}
        </h3>
        <div className="grid gap-5 text-[17px] leading-[1.6] @3xl:grid-cols-2 @3xl:text-[18px]" style={{ color: 'rgba(30,39,56,0.82)' }}>
          {slide.paras.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        {slide.list && (
          <ol className="grid grid-cols-2 gap-x-6 gap-y-4 border-t pt-6 @3xl:grid-cols-4 @5xl:grid-cols-7" style={{ borderColor: 'rgba(30,39,56,0.12)' }}>
            {slide.list.map((a) => (
              <li key={a.name} className="flex flex-col gap-1">
                <AreaIcon name={a.name} className="mb-1.5 size-12" />
                <span className="font-heading text-[18px] font-bold leading-tight">{a.name}</span>
                <span className="text-[14px] leading-snug" style={{ color: 'rgba(30,39,56,0.7)' }}>
                  {a.gloss}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
    )
  }
  return (
    <div className="flex sm:min-h-[56svh] lg:min-h-0 flex-1 flex-col justify-between gap-10 p-6 sm:p-9 @3xl:p-12">
      <p className="label-micro" style={{ color: 'rgba(30,39,56,0.6)' }}>
        {slide.heading}
      </p>
      <ul className="grid gap-8 @3xl:grid-cols-3">
        {slide.stats.map((s) => (
          <li key={s.value} className="flex flex-col gap-2 border-t pt-4" style={{ borderColor: 'rgba(30,39,56,0.15)' }}>
            <span className="font-heading text-[clamp(1.9rem,3.6cqi,3.25rem)] font-extrabold leading-none tracking-[-0.02em]">{s.value}</span>
            <span className="text-[15px] leading-[1.5]" style={{ color: 'rgba(30,39,56,0.7)' }}>
              {s.label}
            </span>
          </li>
        ))}
      </ul>
      <a
        href={slide.href}
        {...ev(`read-${slide.read}`)}
        className="group inline-flex h-12 w-fit items-center gap-2.5 rounded-full px-6 text-[15px] font-semibold text-white shadow-[0_14px_26px_-14px_rgba(31,74,138,0.7)] transition-[box-shadow,transform] duration-150 hover:shadow-[0_18px_32px_-14px_rgba(31,74,138,0.8)] active:scale-[0.97]"
        style={{ background: BLUE }}
      >
        {slide.link}
        <span className="transition-transform duration-200 ease-out group-hover:translate-x-1">
          <Icon name="right" />
        </span>
      </a>
    </div>
  )
}

function MediaView({ media, active, id, caption, tall }: { media: Media; active: boolean; id: string; caption?: string; tall?: boolean }) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLVideoElement>(null)
  // Clips play while their slide is showing; reduced motion starts them
  // paused, and the button under the frame plays or pauses either way.
  const [playing, setPlaying] = useState<boolean | null>(null)
  const on = playing ?? !reduce

  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (active && on) v.play().catch(() => {})
    else v.pause()
  }, [active, on])

  const frame = 'relative overflow-hidden rounded-xl bg-white shadow-[0_1px_2px_rgba(30,39,56,0.06),0_12px_32px_-12px_rgba(30,39,56,0.18)] ring-1 ring-black/5'
  // The frame hugs the picture, so a narrower clip gets no white bars.
  const fit = `block h-auto w-auto max-w-full ${tall ? 'max-h-[46svh] lg:max-h-[45svh]' : 'max-h-[58svh] lg:max-h-[54svh]'}`
  return (
    // The figure is as wide as its picture; the caption row takes that width
    // without widening it, so the clip button sits at the frame's edge.
    <figure className="mx-auto flex w-fit min-w-0 max-w-full flex-col gap-3">
      <div className={frame}>
        {media.video ? (
          <video
            ref={ref}
            src={media.src}
            poster={media.poster}
            width={media.width}
            height={media.height}
            muted
            loop
            playsInline
            preload="metadata"
            aria-label={media.alt}
            className={fit}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={media.src} alt={media.alt} width={media.width} height={media.height} loading="lazy" className={fit} />
        )}
      </div>
      {(caption || media.video) && (
        <div className="flex w-0 min-w-full items-start gap-4">
          {caption && (
            <figcaption className="flex-1 text-[14px] leading-[1.5]" style={{ color: 'rgba(30,39,56,0.72)' }}>
              {caption}
            </figcaption>
          )}
          {media.video && (
            <button
              type="button"
              onClick={() => setPlaying(!on)}
              aria-label={on ? 'Pause the clip' : 'Play the clip'}
              {...ev(`clip-${id}`, { action: on ? 'pause' : 'play' })}
              className="-my-2.5 ml-auto grid size-11 flex-none place-items-center rounded-full transition-[background-color,transform] duration-150 hover:bg-white/70 active:scale-[0.94]"
              style={{ color: INK }}
            >
              <span className="grid size-8 place-items-center rounded-full border" style={{ borderColor: 'rgba(30,39,56,0.25)' }}>
                <Icon name={on ? 'pause' : 'play'} className="size-4" />
              </span>
            </button>
          )}
        </div>
      )}
    </figure>
  )
}

// ---------------------------------------------------------------- experience

function Experience() {
  return (
    <section
      id="experience"
      className="snap-start border-t px-4 pb-16 pt-12 sm:px-8 lg:px-14 lg:pb-24 lg:pt-16"
      style={{ borderColor: 'rgba(30,39,56,0.1)' }}
    >
      <div className="mb-8">
        <h2 className="label-micro" style={{ color: 'rgba(30,39,56,0.6)' }}>
          Experience
        </h2>
      </div>
      <ul className="flex flex-col">
        {EXPERIENCE.map((e) => (
          <li
            key={e.title}
            className="grid items-baseline gap-1 border-t py-5 sm:grid-cols-[8rem_1fr_auto] sm:gap-6"
            style={{ borderColor: 'rgba(30,39,56,0.12)' }}
          >
            <span className="label-micro" style={{ color: BLUE }}>
              {e.org}
            </span>
            <span className="font-heading text-[clamp(1.5rem,3vw,2.5rem)] font-bold leading-tight tracking-tight">{e.title}</span>
            <span className="font-mono text-[13px] tabular-nums" style={{ color: 'rgba(30,39,56,0.55)' }}>
              {e.period}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-10">
        <ContactLinks />
      </div>
    </section>
  )
}

