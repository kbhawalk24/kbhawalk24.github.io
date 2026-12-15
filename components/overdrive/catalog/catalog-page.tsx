'use client'

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { MotionConfig, animate, useMotionValue, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/utils'
import { EASE_OUT } from '@/components/motion-primitives'
import { SiteHeader } from '@/components/site-header'
import { CATALOG_TABS, CatalogHero, CatalogIntroContext, CatalogOpening, Step, type CatalogIntro, CatalogOverviewPanel, type CatalogOverview, type CatalogTab } from '@/components/catalog-hero'
import { CatalogAi } from '@/components/catalog-ai'
import { WorkArcs } from '@/components/work-arcs'
import { WorkGrid } from '@/components/work-grid'
import { WorkFull } from '@/components/work-full'
import { GRID_GAP } from '@/lib/work-grid'
import { TalksRow } from '@/components/talks-row'
import { ManagementSection } from '@/components/management/management-section'
import { StoryExit, type StoryExitHandle, type StoryLeap } from '@/components/intro-story'
import { StoryHop, type HopHandle, type HopSpot } from '@/components/story-hop'

// The homepage as a tabbed catalog entry (14 Nov 2026). The live homepage is
// this page with the band Overview: the description beside the intro film, which
// plays on its own (1 Dec 2026; the wheel sat there from 16 Nov). The header
// and its tab row stay put; each tab swaps the panel under them in place
// (Overview, Design work, Management, Leveraging AI, Talks), and the page fills the screen.
// The tab is kept in the hash, so #work, #management, #ai and #talks (the site nav,
// and the links inside the Overview) open their tab. Contact is the Resume and
// LinkedIn buttons in the Overview, and the homepage has no footer.
// On a desktop the page opens with the photo and the name large, then plays
// its own transition into the catalog page: the two travel home to the header
// and the rest assembles piece by piece.
// The floating nav stays hidden until the header has scrolled out of view.
// The film option (/overdrive/home-film, 20 Nov 2026) has no photo. Since 23 Nov 2026 its opening is the name alone,
// rising home (her figure's jump into the film is gone: "reove the loading part where the character jumps, onlt keep
// the name"), and its Overview is the description beside the intro film, which plays on its own once the opening is
// over (the game it was for part of that day is kept in components/film-game.tsx, unrendered).

/** The opening plays once per page load, not on every return to the page. */
let openingPlayed = false

// Skipping the scroll story to the projects (3 Dec 2026): "given option to skip to projects where the characters
// walks/jumps over to that screen", then, of the leap it was first built as, "walk over and it can happen at anypoint
// in the scroll". Wherever she is in the story she jogs off to the right, and the Design work tab's first project
// comes up under her feet and rises to its place with her on it, so she ends on its top edge. This is where she stops:
// her feet in the window, and her size there (smaller than on the stage: on a phone she has to fit under the tab row).
// She stops a few steps on from where she set off (`from`, across the window, plus `step`), kept on the project's
// straight edge and, where she is tall enough to stand in front of the header's tab row, to the right of it; with no
// `from` it is the edge's right end. Until the Design work tab is open its projects are not laid out, so the spot is
// first reckoned from the header, which shares their margins, and then measured.
// Where the projects are the grid of tiles (components/work-grid.tsx, the homepage's Design work tab), that edge is two
// tiles' top edges with a gap between the two columns, and she never stops over the gap: she stands on the nearer
// tile, or on the other when that would put her in front of the header's tab row.
const HER_HEIGHT = 505 // her figure's height, in its own units
function landingSpot(from?: number, step = 0): HopSpot & { clear: number } {
  const W = window.innerWidth
  const tall = W < 640 ? 44 : Math.min(124, Math.max(64, 0.086 * W + 10))
  const inset = W < 640 ? 36 : W < 1024 ? 56 : 104
  const half = 0.31 * tall
  const projects = document.querySelector<HTMLElement>('#panel-work ol')
  // (on the full-width cards she stands on the first card itself, which is set in from the list by the column's margins)
  const list = (projects?.classList.contains('work-full') ? projects.querySelector('li') : projects)?.getBoundingClientRect()
  const pad = W >= 1024 ? 56 : W >= 768 ? 40 : 24
  const laid = !!list && list.width > 0
  const left = laid ? list.left : (W - Math.min(W, 1360)) / 2 + pad
  const right = laid ? list.right : (W + Math.min(W, 1360)) / 2 - pad
  const top = laid ? list.top : (document.getElementById('panel-overview')?.getBoundingClientRect().top ?? 160) + window.scrollY + 32
  // the end of the header's tab row (the tabs, and Resume and LinkedIn after them where they are in the row)
  const tabs = document.querySelector<HTMLElement>('#main [role="tablist"]')
  const links = tabs?.nextElementSibling?.getBoundingClientRect()
  const rowEnd = Math.max(tabs?.getBoundingClientRect().right ?? 0, links && links.width > 0 ? links.right : 0)
  const max = right - inset
  // (in front of the row she stands clear of it by her open arms and a little more)
  const min = Math.min(max, W < 640 ? left + 18 + half : Math.max(left + 18 + half, rowEnd + 40 + 0.55 * tall))
  let x = from == null ? max : Math.min(max, Math.max(min, from + step))
  if (projects?.classList.contains('work-grid') && right - left >= GRID_GAP.wide) {
    // (clear of the gap by her open arms, so neither hand hangs over it)
    const before = left + (right - left) * GRID_GAP.from - 0.5 * tall
    const after = left + (right - left) * GRID_GAP.to + 0.5 * tall
    if (x > before && x < after) {
      const nearer = x - before <= after - x ? before : after
      const other = nearer === before ? after : before
      const fits = (at: number) => at >= min && at <= max
      x = fits(nearer) ? nearer : fits(other) ? other : x
    }
  }
  // `clear`: how far across she has to be before she is as high as the header, so she never passes in front of its words
  return { x, y: top, s: tall / HER_HEIGHT, clear: W < 640 ? 0 : rowEnd + 12 + half }
}
const landingX = () => landingSpot().x
/** How far on from where she set off she stops: a few steps. */
const stepOn = () => Math.min(200, Math.max(60, 0.12 * window.innerWidth))
/** Her walk, as the film draws it (hop.js): how long she jogs for, by how far it is at her pace, and where she is along
 *  it (0..1) after `u` of that time. */
const walkFor = (far: number, s: number) => Math.min(1100, Math.max(950, (2000 * far) / (1260 * s)))
/** When the projects start to rise, in ms after she sets off: once they are under her, and late enough that she is
 *  past the header's tab row before they have lifted her as high as it (she slows as she goes, so from the far left
 *  she jogs along the project's edge a little longer first). */
function riseAfter(fromX: number, to: { x: number; clear: number }, T: number) {
  const far = to.x - fromX
  if (far <= 0 || fromX >= to.clear) return RISE_AFTER
  const part = Math.min(1, (to.clear - fromX) / far)
  const u = 1 - Math.pow(1 - part, 1 / 1.6) // the jog's curve, turned round
  return Math.max(RISE_AFTER, Math.min(620, u * T - 0.72 * RISE_FOR))
}
/** The curve the projects rise on under her: the film's own (RISE in private/films/intro-stage/hop.js), so her feet,
 *  drawn there, stay on the edge moved here. */
const riseCurve = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2)
/** How long after she sets off the projects come up under her, and how long they take to rise to their place (ms). */
const RISE_AFTER = 150
const RISE_FOR = 520

const tabFromHash = (): CatalogTab => {
  const id = window.location.hash.slice(1)
  return CATALOG_TABS.some((t) => t.id === id) ? (id as CatalogTab) : 'overview'
}

/** `work`: what the Design work tab holds. 'cards' is the run of full-width cards, the homepage's until 8 Dec 2026 and
 *  still the experimental pages'; 'grid' is the four case studies as tiles of mixed heights ("Build C3"), the
 *  homepage's since then (app/page.tsx).
 *  `walk`: opening Design work from the scroll story sends her character over on foot, and she stands on the first
 *  project while that tab is open (3 Dec 2026). Off unless a page asks for it. The homepage had it until 15 Dec 2026,
 *  when she wrote, over a picture of her character standing on the first card: "remove her from the design work page,
 *  it looks awkward". So on the homepage the tab opens as any other does, with no character on it; she stays in the
 *  story. The experimental pages (/overdrive/home-scroll, /overdrive/home-scroll-soft, /overdrive/home-grid) keep the
 *  walk. */
export function CatalogPage({ option, work = 'cards', walk = false }: { option: CatalogOverview; work?: 'cards' | 'grid' | 'full'; walk?: boolean }) {
  const [tab, setTab] = useState<CatalogTab>('overview')
  // (read by handlers that are set up once)
  const walks = useRef(walk)
  walks.current = walk
  const storied = useRef(option === 'scroll')
  storied.current = option === 'scroll'

  // The opening: on a desktop with motion allowed, the page loads with the
  // photo and the name large, holds for a beat, then plays its own transition
  // into the catalog page (`progress` 0 to 1). No scrolling is needed, and
  // any scroll, key or press skips to the end. It plays once per page load:
  // coming back from a case study, or arriving on a tab or the footer by
  // hash, shows the catalog page straight away. Phones and reduced motion
  // never see it.
  const reduce = useReducedMotion() === true
  const [mounted, setMounted] = useState(false)
  const [introOn, setIntroOn] = useState(false)
  // A return to the page after the opening has played: no timed load-ins.
  const [returning] = useState(() => openingPlayed)
  // Once the opening has run, its layer and listeners are dropped; the
  // load-ins stay skipped.
  const [opened, setOpened] = useState(false)
  const progress = useMotionValue(1)
  useLayoutEffect(() => {
    setMounted(true)
    const wide = window.matchMedia('(min-width: 1024px)').matches
    if (!wide || reduce || openingPlayed || window.location.hash.length > 1) {
      // Never leave the page parked on the opening screen.
      if (progress.get() < 1) progress.set(1)
      setIntroOn(false)
      return
    }
    openingPlayed = true
    progress.set(0)
    setIntroOn(true)
    // Linear here: the travel and each piece ease inside their own stretch.
    let done = false
    const finish = () => {
      done = true
      setOpened(true)
      setIntroOn(false)
    }
    let controls = animate(progress, 1, { duration: 3.6, delay: 1.9, ease: 'linear', onComplete: finish })
    const skip = () => {
      if (progress.get() >= 1) return
      controls.stop()
      controls = animate(progress, 1, { duration: 0.45, ease: EASE_OUT, onComplete: finish })
    }
    const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
    events.forEach((name) => window.addEventListener(name, skip, { passive: true }))
    return () => {
      controls.stop()
      events.forEach((name) => window.removeEventListener(name, skip))
      // This effect can be torn down and run again before the opening ends
      // (React re-runs effects when the page is reached from another page, and
      // a visitor can leave mid-opening). An opening that was cut short has
      // not played: let the next run start it again instead of finding
      // `openingPlayed` set and leaving the page frozen on the first screen.
      if (!done) openingPlayed = false
    }
  }, [progress, reduce])
  // The runner version (/overdrive/home-run) opens like the film version: no photo, the name alone. So does the scroll
  // story (/overdrive/home-scroll), at her request ("also remove my photo from the header", 1 Dec 2026).
  const film = option === 'film' || option === 'run' || option === 'scroll'
  const intro: CatalogIntro = useMemo(
    () => ({ on: introOn, progress, stageId: 'catalog-stage', instant: introOn || returning || opened, film }),
    [introOn, progress, returning, opened, film],
  )

  // The hash names the tab: a deep link, the back button, and any link on the
  // page to #work, #management or #talks (the site nav, the queries,
  // the schema rows) land on the matching tab with the header back in view.
  // Links are caught on click because the router changes the hash without a
  // hashchange event.
  useEffect(() => {
    const open = (next: CatalogTab, top = 0) => {
      setTab(next)
      window.scrollTo({ top })
      // The router scrolls to the hash target once the panel shows; undo it,
      // and move focus to the tab, since the link pressed may now be hidden.
      window.setTimeout(() => {
        window.scrollTo({ top, behavior: 'instant' })
        document.getElementById(`tab-${next}`)?.focus({ preventScroll: true })
      }, 60)
    }
    // Back and Forward fire a popstate and then, when the entries differ by
    // their hash, a hashchange. Both land here (restore, then sync), and each
    // sets the scroll a moment later; which came last used to depend on how
    // far apart the two events arrived (about 10 ms to spare on the live
    // site, and the wrong way round on a slower page, found 5 Dec 2026). So
    // the hashchange that follows a popstate goes where the popstate said.
    let traversed = { at: -1e9, y: undefined as number | undefined }
    // #contact is the Resume and LinkedIn buttons in the Overview, so it
    // opens the Overview like any hash that is not a tab's.
    const sync = () => open(tabFromHash(), performance.now() - traversed.at < 400 ? traversed.y ?? 0 : 0)
    // Back and forward: show the entry's tab and return to where the reader
    // was on it (the position is kept on the history entry, below), instead
    // of sending them to the top.
    const restore = () => {
      setTab(tabFromHash())
      const y = (window.history.state as { catalogY?: number } | null)?.catalogY
      if (typeof y === 'number') window.setTimeout(() => window.scrollTo({ top: y, behavior: 'instant' }), 80)
      return typeof y === 'number' ? y : undefined
    }
    const onPop = () => {
      traversed = { at: performance.now(), y: restore() }
    }
    let saving = 0
    const remember = () => {
      window.clearTimeout(saving)
      saving = window.setTimeout(() => {
        try {
          window.history.replaceState({ ...(window.history.state ?? {}), catalogY: Math.round(window.scrollY) }, '')
        } catch {}
      }, 160)
    }
    // From the story, a link to the projects (the site nav's Design work) sends her over on foot, as the tab does
    // (selectTab, below). It is caught before the router, which would scroll the page to its top under her; the walk
    // adds the history entry the router would have, so Back returns to the story.
    const walked = new WeakSet<Event>()
    const onLinkFirst = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!a || a.target === '_blank' || a.pathname !== window.location.pathname || a.hash !== '#work') return
      if (here.current.tab !== 'overview') return
      if (!walks.current) {
        // A page with the story and no walk (the homepage since 15 Dec 2026): the tab opens at the page's top, where
        // it opened when she walked over, and the link adds its history entry, so Back returns to the story at the
        // part the reader left. Left to the router, the page would stop 51px down, at the section the hash names.
        if (!storied.current) return
        walked.add(e)
        e.preventDefault()
        try {
          window.history.replaceState({ ...(window.history.state ?? {}), catalogY: Math.round(window.scrollY) }, '')
        } catch {}
        setTab('work')
        window.history.pushState(null, '', '#work')
        const top = () => window.scrollTo({ top: 0, behavior: 'instant' })
        top()
        window.setTimeout(() => {
          top()
          document.getElementById('tab-work')?.focus({ preventScroll: true })
        }, 60)
        return
      }
      here.current.push = true
      if (exit.current?.leave()) {
        walked.add(e)
        e.preventDefault()
      } else here.current.push = false
    }
    const onClick = (e: MouseEvent) => {
      if (walked.has(e)) return
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!a || a.target === '_blank' || a.pathname !== window.location.pathname) return
      const id = a.hash.slice(1)
      if (CATALOG_TABS.some((t) => t.id === id)) open(id as CatalogTab)
      else if (id === 'contact') open('overview')
      // A link to the page itself with no hash (the name in the nav) is home.
      else if (id === '' && !a.getAttribute('href')?.includes('#')) open('overview')
    }
    restore()
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', onPop)
    window.addEventListener('scroll', remember, { passive: true })
    document.addEventListener('click', onLinkFirst, true)
    document.addEventListener('click', onClick)
    return () => {
      window.clearTimeout(saving)
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('popstate', onPop)
      window.removeEventListener('scroll', remember)
      document.removeEventListener('click', onLinkFirst, true)
      document.removeEventListener('click', onClick)
    }
  }, [])

  // The way out of the scroll story (StoryExit, below): when the reader opens Design work from the story, by its tab
  // (selectTab) or by a link to it (the site nav's; onLinkFirst, above), the story is asked to send her off, and tells
  // this page where she sets off from. Until 5 Dec 2026 a Skip to projects button in the story did the asking ("remove
  // I think, also let the character stay as is if user moves to work tab"). With a walk, she jogs off to the right as the story's stage
  // fades; a moment later the page is at its top on the Design work tab, laid so far down that its first project's top
  // edge is at her feet, and it rises to its place with her on it (moved here frame by frame, on the film's clock and
  // curve, so the edge never leaves her feet). With none (reduced motion, or the film could not say where she
  // stands) the page changes at once and she is standing there. She stays while that tab is open (the frame is laid at
  // the page's top then, so she scrolls with the project), and is gone when another tab opens.
  const hop = useRef<HopHandle>(null)
  const exit = useRef<StoryExitHandle>(null)
  const [guest, setGuest] = useState(false)
  // (push: the walk was asked for by a link, and adds a history entry as the router would have)
  const here = useRef({ tab, guest, x: undefined as number | undefined, push: false })
  here.current.tab = tab
  here.current.guest = guest
  const toWork = useCallback((leap: StoryLeap | null) => {
    const h = hop.current
    const walking = !!leap && !!h?.ready()
    // where she will stop, as near as the header can tell before the projects are laid out, and how long she jogs for
    const first = landingSpot(leap?.x, leap ? stepOn() : 0)
    const walk = leap ? walkFor(Math.abs(first.x - leap.x), leap.s) : 0
    const show = () => {
      const scrolled = window.scrollY > 8
      setTab('work')
      setGuest(true)
      const push = here.current.push
      here.current.push = false
      window.history[push ? 'pushState' : 'replaceState'](null, '', '#work')
      window.scrollTo({ top: 0, behavior: 'instant' })
      window.setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'instant' })
        document.getElementById('tab-work')?.focus({ preventScroll: true })
      }, 60)
      // once the projects are laid out
      requestAnimationFrame(() => {
        const to = landingSpot(leap?.x, leap ? stepOn() : 0)
        here.current.x = to.x
        const panel = document.getElementById('panel-work')
        if (!walking || !leap || !panel) {
          if (h?.ready()) h.stand(to)
          return
        }
        // Each project comes in with a rise of its own; held still here, so the edge she stands on is where it is laid.
        const cards = Array.from(panel.querySelectorAll<HTMLElement>('ol > li'))
        cards.forEach((li) => {
          li.style.setProperty('transform', 'none', 'important')
          li.style.setProperty('opacity', '1', 'important')
        })
        const drop = leap.y - to.y // how far below its place the edge starts: at her feet
        const from = performance.timeOrigin + performance.now()
        // two frames on at the soonest, so the film has the word before it starts
        const at = Math.max(from + 34, leap.at + riseAfter(leap.x, to, walk))
        h?.rise(to, at, RISE_FOR)
        const place = (now: number) => {
          const r = riseCurve(Math.min(1, Math.max(0, (now - at) / RISE_FOR)))
          panel.style.transform = `translateY(${(drop * (1 - r)).toFixed(2)}px)`
          panel.style.opacity = String(Math.min(1, Math.max(0, (now - from) / 70)))
        }
        const done = () => {
          panel.style.transform = ''
          panel.style.opacity = ''
          window.setTimeout(() => cards.forEach((li) => (li.style.removeProperty('transform'), li.style.removeProperty('opacity'))), 700)
        }
        const frame = (ts: number) => {
          const now = performance.timeOrigin + ts
          if (now >= at + RISE_FOR) return done()
          place(now)
          requestAnimationFrame(frame)
        }
        place(from)
        requestAnimationFrame(frame)
        // the header, when the story had scrolled it away, comes in with them
        if (scrolled) {
          const head = document.getElementById('hero')
          const fade = head?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' })
          // A page in the background holds its animations at their first frame; the header is never left unseen.
          if (fade) window.setTimeout(() => fade.playState !== 'finished' && fade.finish(), 700)
        }
      })
    }
    if (!walking || !leap) return show()
    h?.walk({ x: leap.x, y: leap.y, s: leap.s, floor: leap.floor }, first, leap.at, walk)
    window.setTimeout(show, Math.max(0, leap.at - Date.now()) + RISE_AFTER)
  }, [])
  // She leaves with the tab, and keeps her place on the first project when the window changes size.
  useEffect(() => {
    if (!guest) return
    if (tab !== 'work') {
      hop.current?.clear()
      setGuest(false)
      return
    }
    const again = () => {
      const to = landingSpot(here.current.x)
      here.current.x = to.x
      hop.current?.stand(to)
    }
    window.addEventListener('resize', again)
    return () => window.removeEventListener('resize', again)
  }, [guest, tab])
  // The frame may load after a skip that had no leap to draw: she is standing there once it can draw her.
  const hopReady = useCallback(() => {
    if (here.current.guest && here.current.tab === 'work') hop.current?.stand(landingSpot(here.current.x))
  }, [])

  // A click on the tab row: no scroll, and the hash follows without adding a
  // history entry per tab.
  const selectTab = useCallback((next: CatalogTab) => {
    // From the story to the projects she walks over: the story takes the switch (toWork, above). When no story is
    // playing (the page's opening is still running, or this page has no story) the tab changes as any other does.
    // Only on a page that keeps her walk (`walk`); the homepage does not since 15 Dec 2026.
    if (walks.current && next === 'work' && here.current.tab === 'overview' && exit.current?.leave()) return
    // The router answers a hash change by scrolling to its target; hold the
    // page exactly where it is.
    const y = window.scrollY
    setTab(next)
    window.history.replaceState(null, '', next === 'overview' ? window.location.pathname : `#${next}`)
    const hold = () => window.scrollTo({ top: y, behavior: 'instant' })
    hold()
    window.setTimeout(hold, 60)
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <CatalogIntroContext.Provider value={intro}>
      <SiteHeader hideOver="hero" />
      <div>
        {/* Until the client knows whether the opening plays, a desktop with
            motion allowed shows nothing rather than a flash of the settled page. */}
        <div id="catalog-stage" className={cn('relative flex min-h-dvh flex-col', !mounted && 'lg:motion-safe:invisible')}>
          {/* The ground runs the full height of the page on every tab, so it
              never stops partway behind the footer. */}
          <div aria-hidden="true" className="hero-ground catalog-ground pointer-events-none absolute inset-0" />
          {/* The scroll story's page stops at each of its parts (components/intro-story.tsx, which turns the snapping on
              while the story is on screen); these are its first and last stops, the page's top and its foot, where the
              story ends (Resume and LinkedIn are in the header's tab row). */}
          {option === 'scroll' && (
            <>
              <span aria-hidden="true" data-story-stop="" className="pointer-events-none absolute left-0 top-0 h-px w-px snap-start snap-always" />
              <span aria-hidden="true" data-story-stop="end" className="pointer-events-none absolute bottom-0 left-0 h-px w-px snap-end" />
            </>
          )}
          {/* The film version's opening is the name alone: no thread and no title. */}
          {introOn && !film && <CatalogOpening progress={progress} stageId="catalog-stage" />}
          <StoryExit ref={exit} toward={landingX} onLeave={toWork}>
          <main id="main" className="relative flex flex-1 flex-col">
            <CatalogHero tab={tab} onTab={selectTab} intro={intro} links={option === 'scroll'} />
            {/* The sections under the tabs take the header's width. */}
            <div className="relative flex flex-1 flex-col">
              {/* Every panel is in the page, so its words and links are in
                  the HTML; only the open tab's is shown. */}
              {CATALOG_TABS.map((t) => (
                <div
                  key={t.id}
                  id={`panel-${t.id}`}
                  role="tabpanel"
                  aria-labelledby={`tab-${t.id}`}
                  hidden={t.id !== tab}
                  className="catalog-panel relative flex-1 [&_.max-w-6xl]:max-w-[85rem]"
                >
                  {t.id === 'overview' && <CatalogOverviewPanel overview={option} />}
                  {t.id === 'work' && <Step at={3}>{work === 'full' ? <WorkFull /> : work === 'grid' ? <WorkGrid /> : <WorkArcs heading={false} />}</Step>}
                  {t.id === 'management' && (
                    // The lineage graph measures itself, so it mounts afresh
                    // each time its tab opens.
                    <Step at={3} key={tab === 'management' ? 'open' : 'closed'} className="pt-8">
                      <ManagementSection parts />
                    </Step>
                  )}
                  {t.id === 'ai' && (
                    <Step at={3} className="pt-10">
                      <CatalogAi />
                    </Step>
                  )}
                  {t.id === 'talks' && (
                    <Step at={3} className="pt-12">
                      <TalksRow />
                    </Step>
                  )}
                </div>
              ))}
            </div>
          </main>
          </StoryExit>
          {/* Her walk from the story over to the projects is drawn on a frame of its own, over the page, on the pages
              that keep the walk. */}
          {option === 'scroll' && walk && <StoryHop ref={hop} anchored={guest && tab === 'work'} onReady={hopReady} />}
          {/* No footer on the homepage (16 Nov 2026): Resume and LinkedIn are
              buttons in the Overview, and that is where #contact lands. The
              intro film as a runner was its footer from 25 Nov 2026 until
              1 Dec, when the film moved into the Overview as a video. */}
        </div>
      </div>
      </CatalogIntroContext.Provider>
    </MotionConfig>
  )
}
