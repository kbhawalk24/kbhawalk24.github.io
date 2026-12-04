'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { MotionConfig } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { event } from '@/lib/analytics'
import { cn } from '@/lib/utils'
import { tintPill } from '@/lib/tint'
import { SiteHeader } from '@/components/site-header'
import { StoryCards, StoryTrack } from '@/components/intro-story'
import { StoryDoor } from '@/components/story-door'
import { ManagementSection } from '@/components/management/management-section'
import { HOME_WORK, HOME_WORK_LINKS, HOME_WORK_STORY, HOME_WORK_TABS, type HomeWorkTab } from '@/lib/home-work'

// The homepage with the work first, an option (2 Dec 2026), on /overdrive/home-work. She asked for a concept in the
// format of a site she was pointed to ("can you come with a concept that retains what we have so far but in this
// format? Mockup only please first"), picked the fifth of twenty arrangements, and changed it a note at a time: "i like
// option 5 but with no border for the story playing on left and some description for the projects on the right", then
// "remove this" of the two lines of introduction. Of the finished picture she wrote "no build this as option". So this
// page is that picture, built: nothing on the live homepage changes.
//
// One row of header: her name, three tabs and, at the right, Resume and LinkedIn. The page opens on Design work: the
// story's first moment on the left (components/story-door.tsx: the film's own drawing, with a Play button hung from its
// card) and the four case studies as tiles on the right, each with its role, its years and two sentences. The story
// tab is the scroll story as on the live homepage, the whole screen ("the scroll should fully take over", 1 Dec 2026);
// Management is the live homepage's tab. The tab is kept in the hash (#story, #management), so the floating nav's
// links open their tab here.
//
// The story's caption card, on the first moment and through the story, is the handwriting card: no outline, a soft
// shadow, the words in the Yuyu hand and every figure in the site's number font in blue (the film's cards=soft). The
// page was first built with the card of her picture, which has the site's own font (cards=clean); shown both and
// asked which card this page's story should use, she answered "Handwriting card" (3 Dec 2026). cards="clean" still
// gives the page the picture's card.

/** The tile's ground: a soft panel in the prototype's own colour, lit from the upper left. */
const tileGround = (tint: string): CSSProperties => ({
  backgroundImage: `radial-gradient(70% 60% at 22% 18%, color-mix(in oklab, ${tint} 3%, #fff) 0%, transparent 70%), linear-gradient(160deg, color-mix(in oklab, ${tint} 9%, #fff) 0%, color-mix(in oklab, ${tint} 24%, #fff) 100%)`,
})

/** The page's ground while the work is open: two soft blooms of the site's blue wash, lower left and upper right. */
const BLOOMS =
  'radial-gradient(55% 60% at 0% 100%, var(--wash-bloom) 0%, transparent 72%), radial-gradient(45% 45% at 100% 0%, var(--wash-bloom-far) 0%, transparent 70%)'

const tabFromHash = (): HomeWorkTab => {
  const id = window.location.hash.slice(1)
  return id === 'story' || id === 'management' ? id : 'work'
}

export function HomeWorkPage({ cards = 'soft' }: { cards?: 'clean' | 'soft' }) {
  const [tab, setTab] = useState<HomeWorkTab>('work')
  // The story's film loads when the story is first opened, and stays.
  const [storyOpened, setStoryOpened] = useState(false)
  const show = useCallback((next: HomeWorkTab) => {
    setTab(next)
    if (next === 'story') setStoryOpened(true)
  }, [])

  // The hash names the tab: a deep link, the back button, and any link on the page to #story, #work or #management
  // (the floating nav's) land on the matching tab, at the top of the page. Links are caught on click because the
  // router changes the hash without a hashchange event.
  useEffect(() => {
    const open = (next: HomeWorkTab) => {
      show(next)
      window.scrollTo({ top: 0 })
      // The router scrolls to the hash target once the panel shows; undo it, and move focus to the tab, since the
      // link pressed may now be hidden.
      window.setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'instant' })
        document.getElementById(`tab-${next}`)?.focus({ preventScroll: true })
      }, 60)
    }
    const sync = () => open(tabFromHash())
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!a || a.target === '_blank' || a.pathname !== window.location.pathname) return
      const id = a.hash.slice(1)
      if (id === 'story' || id === 'work' || id === 'management') open(id)
    }
    show(tabFromHash())
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    document.addEventListener('click', onClick)
    return () => {
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('popstate', sync)
      document.removeEventListener('click', onClick)
    }
  }, [show])

  // A press on the tab row, or on a door into the story: the hash follows without adding a history entry per tab, and
  // the new tab starts at the top of the page (the story has to: its first part is the page's top).
  const selectTab = useCallback(
    (next: HomeWorkTab) => {
      show(next)
      window.history.replaceState(null, '', next === 'work' ? window.location.pathname : `#${next}`)
      const top = () => window.scrollTo({ top: 0, behavior: 'instant' })
      top()
      window.setTimeout(top, 60)
    },
    [show],
  )
  const playStory = useCallback(() => {
    selectTab('story')
    window.setTimeout(() => document.getElementById('tab-story')?.focus({ preventScroll: true }), 80)
  }, [selectTab])

  // The arrow keys move along the tab row, as on the live homepage.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const order = HOME_WORK_TABS.map((t) => t.id)
    const i = order.indexOf(tab)
    const to =
      e.key === 'ArrowRight'
        ? order[(i + 1) % order.length]
        : e.key === 'ArrowLeft'
          ? order[(i + order.length - 1) % order.length]
          : e.key === 'Home'
            ? order[0]
            : e.key === 'End'
              ? order[order.length - 1]
              : null
    if (!to) return
    e.preventDefault()
    selectTab(to)
    document.getElementById(`tab-${to}`)?.focus({ preventScroll: true })
  }

  return (
    <MotionConfig reducedMotion="user">
      <StoryCards look={cards}>
        <SiteHeader hideOver="hero" />
        {/* --door-bleed and --door-past place the story's frame (components/story-door.tsx): how far its column is from
            the window's left edge, and how far the frame runs past the column for the card's shadow. */}
        <div className="relative flex min-h-dvh flex-col overflow-x-clip [--door-bleed:1.5rem] [--door-past:1.5rem] md:[--door-bleed:max(2.5rem,calc((100vw-1440px)/2+2.5rem))] md:[--door-past:3.5rem]">
          <div aria-hidden="true" hidden={tab !== 'work'} className="pointer-events-none absolute inset-0" style={{ background: BLOOMS }} />
          <div aria-hidden="true" hidden={tab === 'work'} className="hero-ground catalog-ground pointer-events-none absolute inset-0" />
          {/* The scroll story's page stops at each of its parts (components/intro-story.tsx turns the snapping on while
              the story is on screen); these are its first and last stops, the page's top and its foot. */}
          {tab === 'story' && (
            <>
              <span aria-hidden="true" data-story-stop="" className="pointer-events-none absolute left-0 top-0 h-px w-px snap-start snap-always" />
              <span aria-hidden="true" data-story-stop="end" className="pointer-events-none absolute bottom-0 left-0 h-px w-px snap-end" />
            </>
          )}
          <main id="main" className="relative flex flex-1 flex-col">
            {/* `id="hero"` is what the floating nav hides over. */}
            <header id="hero" className="relative z-10">
              <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-11 px-6 pt-2 md:h-[72px] md:flex-nowrap md:px-10 md:pt-0">
                <h1 translate="no" className="font-heading text-[22px] font-semibold leading-none tracking-[-0.01em] text-foreground">
                  Kanchi Bhawalkar
                </h1>
                {/* In the page's order the tabs come before the two links, as they read on a wide window; on a phone the
                    links sit beside the name and the tabs take the row under it. */}
                <div role="tablist" aria-label="Sections" onKeyDown={onKeyDown} className="order-3 flex w-full gap-7 md:order-2 md:w-auto">
                  {HOME_WORK_TABS.map((t) => {
                    const active = t.id === tab
                    return (
                      <button
                        key={t.id}
                        id={`tab-${t.id}`}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        aria-controls={`panel-${t.id}`}
                        tabIndex={active ? 0 : -1}
                        onClick={() => selectTab(t.id)}
                        {...event('nav', { item: t.label })}
                        className={cn(
                          'relative inline-flex min-h-11 items-center whitespace-nowrap font-sans text-[15px] font-semibold transition-colors duration-150',
                          active
                            ? 'text-foreground after:absolute after:inset-x-0 after:bottom-1.5 after:h-0.5 after:rounded-full after:bg-accent-brand'
                            : 'text-muted-foreground hover:text-foreground active:text-accent-brand',
                        )}
                      >
                        {t.label}
                      </button>
                    )
                  })}
                </div>
                <ul className="order-2 ml-auto flex gap-4 md:order-3 md:gap-[22px]">
                  {HOME_WORK_LINKS.map((l) => (
                    <li key={l.label} className="flex">
                      <a
                        href={l.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        {...event('nav', { item: l.label })}
                        className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap font-sans text-sm font-semibold text-foreground transition-colors duration-150 hover:text-accent-brand md:text-[15px]"
                      >
                        {l.label}
                        <ArrowUpRight aria-hidden="true" strokeWidth={1.75} className="hidden size-[15px] text-muted-foreground md:block" />
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </header>

            {/* Every panel is in the page, so its words and links are in the HTML; only the open tab's is shown. */}
            <div id="panel-work" role="tabpanel" aria-labelledby="tab-work" hidden={tab !== 'work'} className="catalog-panel relative flex-1">
              <section id="work" aria-labelledby="work-heading" className="scroll-mt-28">
                <h2 id="work-heading" className="sr-only">
                  Design work
                </h2>
                {/* On a phone everything is one column, the story first. From sm the story is a band (its drawing, then its
                    lines beside it) over the projects two by two. From lg up: the story's column, then the four projects two by two. Each project is a tile over its
                    lines, on rows the story's column shares, so the story's floor ends level with the second row's
                    tiles and its lines start level with theirs. */}
                <div className="mx-auto grid max-w-[1440px] gap-x-6 px-6 pb-10 pt-3 sm:grid-cols-2 md:px-10 md:pt-6 lg:grid-cols-3 lg:grid-rows-[repeat(4,auto)] lg:pb-8">
                  <div className="grid gap-x-6 max-lg:mb-10 sm:col-span-2 sm:grid-cols-2 lg:col-span-1 lg:col-start-1 lg:row-span-4 lg:row-start-1 lg:grid-cols-1 lg:grid-rows-subgrid">
                    <div className="relative [container-type:inline-size] max-lg:aspect-[3/4] lg:row-span-3">
                      <StoryDoor cards={cards} label={HOME_WORK_STORY.play} onPlay={playStory} />
                    </div>
                    <div className="pt-3 sm:max-lg:self-end">
                      <h3 className="font-heading text-lg font-semibold leading-6 tracking-[-0.005em] text-foreground">
                        <button
                          type="button"
                          onClick={playStory}
                          {...event('clip', { card: 'overview-story', action: 'play', via: 'title' })}
                          className="underline-offset-4 hover:underline"
                        >
                          {HOME_WORK_STORY.title}
                        </button>
                      </h3>
                      <p className="mt-[5px] flex flex-wrap items-center gap-x-[9px] gap-y-1">
                        <span className="rounded-[5px] px-[7px] font-sans text-xs font-semibold leading-[19px]" style={tintPill('var(--accent-brand)')}>
                          {HOME_WORK_STORY.pill}
                        </span>
                        <span className="label-micro text-muted-foreground">{HOME_WORK_STORY.length}</span>
                      </p>
                      <p className="mt-[5px] font-sans text-[14.5px] leading-[22px] text-muted-foreground">{HOME_WORK_STORY.text}</p>
                    </div>
                  </div>
                  {HOME_WORK.map((p, i) => (
                    <article key={p.slug} id={p.slug} className="group max-lg:mb-9 lg:row-span-2 lg:grid lg:grid-rows-subgrid">
                      {/* The whole tile opens the case study; the title link carries the name. */}
                      <Link
                        href={p.href}
                        tabIndex={-1}
                        aria-hidden="true"
                        {...event('work-card', { card: p.slug, via: 'panel' })}
                        className="relative flex aspect-[437/240] items-center justify-center overflow-hidden rounded-[10px]"
                        style={tileGround(p.tint)}
                      >
                        <span
                          className="absolute left-3.5 top-3 font-mono text-[11px] font-medium leading-none tracking-[0.06em]"
                          style={{ color: `color-mix(in oklab, ${p.tint} 70%, var(--foreground))` }}
                        >
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        {/* The product shot, whole, at about three quarters of the tile's height whatever its shape. The
                            span is the tile's own size, so the height has something definite to be a share of. */}
                        <span className="absolute inset-0 flex items-center justify-center">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={p.image.src}
                            width={p.image.width}
                            height={p.image.height}
                            alt=""
                            loading={i < 2 ? 'eager' : 'lazy'}
                            decoding="async"
                            className="h-[74%] w-auto max-w-none rounded-[6px] shadow-[0_1px_2px_rgb(23_21_28/0.10),0_14px_34px_-10px_rgb(23_21_28/0.30)] transition-transform duration-300 ease-out motion-safe:group-hover:-translate-y-1"
                          />
                        </span>
                      </Link>
                      <div className={cn('pt-3', i < 2 && 'lg:pb-7')}>
                        <h3 className="font-heading text-lg font-semibold leading-6 tracking-[-0.005em] text-foreground">
                          <Link href={p.href} className="underline-offset-4 hover:underline" {...event('work-card', { card: p.slug, via: 'title' })}>
                            {p.title}
                          </Link>
                        </h3>
                        <span className="sr-only">{p.image.alt}</span>
                        <p className="mt-[5px] flex flex-wrap items-center gap-x-[9px] gap-y-1">
                          <span className="rounded-[5px] px-[7px] font-sans text-xs font-semibold leading-[19px]" style={tintPill(p.tint)}>
                            {p.role}
                          </span>
                          <span className="label-micro text-muted-foreground">{p.years}</span>
                        </p>
                        <p className="mt-[5px] font-sans text-[14.5px] leading-[22px] text-muted-foreground">{p.text}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </div>

            <div id="panel-story" role="tabpanel" aria-labelledby="tab-story" hidden={tab !== 'story'} className="catalog-panel relative flex-1">
              <h2 className="sr-only">The story</h2>
              {storyOpened && <StoryTrack waiting={false} />}
            </div>

            <div
              id="panel-management"
              role="tabpanel"
              aria-labelledby="tab-management"
              hidden={tab !== 'management'}
              className="catalog-panel relative flex-1 [&_.max-w-6xl]:max-w-[85rem]"
            >
              <h2 className="sr-only">Management</h2>
              {/* The lineage graph measures itself, so it mounts afresh each time its tab opens. */}
              <div key={tab === 'management' ? 'open' : 'closed'} className="pt-8">
                <ManagementSection parts />
              </div>
            </div>
          </main>
        </div>
      </StoryCards>
    </MotionConfig>
  )
}
