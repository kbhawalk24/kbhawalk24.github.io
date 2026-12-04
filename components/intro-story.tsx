'use client'

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { event } from '@/lib/analytics'
import { STORY_LINES, STORY_SCREENS, STORY_TITLE, filmSrc } from '@/lib/intro-film'

// The intro film as a vertical story (/overdrive/home-scroll, 1 Dec 2026). Her note: "can we draw the whole story
// vertically on the homepage and the character moves from down as the user scrolls". Her notes on the first build,
// which set the drawing in a frame beside the page's text: "remove this, the scroll should fully take over, also let
// the character interact with the scene, its only on the side right now", "remove this" (the Overview's description),
// and, of the story set as page text, "this was so much better in the video version? can we bring it back? and have
// some fun with the lyaout and positioning of it".
// So the Overview is the story alone: a track several screens tall, with a stage pinned to the window for its whole
// length. The film draws on it (the film's story mode, private/films/intro-stage/story.js): its parts are levels one
// under the next, she acts in each and drops through a trap in the floor to the next, and its sentences are the
// film's caption cards, hung around each part, from "Hi" to what she wants to build next. Then she asked: "can you add
// some affordance to show that it can be scrolled through and how much is left? Also, maybe leave only key interactions
// to scroll the rest can be auto loaded and user doesn't have to scroll too much". So each part plays by itself, and
// the scroll only takes her down to the next: the track is a screen a part, and the page stops at each (scroll
// snapping, on only while the story is on screen; the last part's stop is the page's foot, with the page's buttons
// under it), so one scroll is one part. The keys and a phone's swipe stop at each part by that snapping; a wheel or
// trackpad gesture is taken by the page, which moves one part for it (a short trackpad scroll would otherwise come to
// rest nearer the stop it left, and the snapping would send it back). The film draws a rail that shows how many parts
// are left and says to scroll when a part has played out. The page tells it where the reader is. Nothing in it is
// clickable (input passes through it to the page), so it records no event; the page's own buttons keep theirs.

// The story's caption cards, as an option (2 Dec 2026). Her notes on the cards, a mockup at a time: "the card has a loud
// bold outline which doesn't sit well with rest of the screens", "its size of font relative to the rest of the card, it
// needs to be smaller in proportion to the card", "remove the *", "try yuyu for cards" and "use 3b and use color for the
// font for number"; then, of building it, "build is as an option". So the soft cards (no outline, a soft shadow, no
// stars, the words in Yuyu at two thirds of the card's type size, figures in the site's number font in blue) are drawn
// only on /overdrive/home-scroll-soft, which wraps the page in StoryCards; the homepage and /overdrive/home-scroll
// keep the film's cards. The film draws them when its address carries cards=soft (story.js, the soft cards).
// 'clean' is the same card with its words in the site's own fonts, as in the picture she sent of the homepage with the
// work first ("no build this as option", /overdrive/home-work).
export type StoryCardLook = 'film' | 'soft' | 'clean'
const CardLook = createContext<StoryCardLook>('film')

/** Wraps a page whose story draws its caption cards another way than the film does. */
export function StoryCards({ look, children }: { look: StoryCardLook; children: ReactNode }) {
  return <CardLook.Provider value={look}>{children}</CardLook.Provider>
}

// A way out of the story, to the page's projects (3 Dec 2026). Shown the homepage with the work first and asked whether
// it should replace the live one, she answered: "actually, keep current homepage, maybe just use the new font, and
// given option to skip to projects where the characters walks/jumps over to that screen maybe?" So a page that has its
// projects on another screen wraps the story in StoryExit, and the story shows a Skip to projects button at the top
// right of its stage, through every part. It was first a leap; asked whether the leap was right or she should walk
// over, she answered: "walk over and it can happen at anypoint in the scroll". Pressed, wherever she is, she turns the
// way out and jogs off (the film draws her turning; the page draws her walk on a frame of its own,
// components/story-hop.tsx), the stage fades, and the page brings its projects up under her feet. Under reduced
// motion, or if the film cannot say where she stands, the page changes at once.
// The button records `nav`, item "Skip to projects".

/** Where she stands when she leaves the stage: what her feet are on, in CSS pixels of the window, CSS pixels to a unit
 *  of her figure, when she sets off (a time of day in ms), and whether that is the story's floor line (not her risers,
 *  a platform or mid air). */
export type StoryLeap = { x: number; y: number; s: number; at: number; floor: boolean }
type Exit = { label: string; toward: () => number; leave: (leap: StoryLeap | null) => void }
const ExitContext = createContext<Exit | null>(null)

/** Wraps a page whose story offers a way out to its projects. `toward` is where across the window she will stop (she
 *  turns that way); `onLeave` is told when the reader takes it, with where she sets off from, or null when there is no
 *  walk to draw. */
export function StoryExit({
  label,
  toward,
  onLeave,
  children,
}: {
  label: string
  toward: () => number
  onLeave: (leap: StoryLeap | null) => void
  children: ReactNode
}) {
  const value = useMemo(() => ({ label, toward, leave: onLeave }), [label, toward, onLeave])
  return <ExitContext.Provider value={value}>{children}</ExitContext.Provider>
}

/** From the press to her setting off: she turns to go. */
const CROUCH = 130

/** The track and its pinned stage. While the page's opening runs (`waiting`), the story holds still; then its first
 *  part plays by itself, and each stop down the track is the next part. */
export function StoryTrack({ waiting }: { waiting: boolean }) {
  const look = useContext(CardLook)
  const exit = useContext(ExitContext)
  // The way out: offered once the story has begun; `away` follows a leave (the stage fading, then the track hidden with
  // its tab) so that she is back on the stage when the reader returns to it.
  const [offered, setOffered] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const away = useRef<'no' | 'leaving' | 'gone'>('no')
  const fade = useRef<Animation | null>(null)
  const spotFor = useRef<((d: { x?: number; y?: number; s?: number; floor?: boolean }) => void) | null>(null)
  const track = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const [ready, setReady] = useState(false)
  const played = useRef(false)
  const opening = useRef(waiting)
  useEffect(() => {
    opening.current = waiting
  }, [waiting])
  useEffect(() => {
    const send = (m: object) => frame.current?.contentWindow?.postMessage(m, window.location.origin)
    const root = document.documentElement
    let raf = 0
    let sent = ''
    let snapping = false
    // The page stops at each part only while the story is on screen: off on the other tabs, where the track is hidden.
    const snap = (on: boolean) => {
      if (on === snapping) return
      snapping = on
      root.style.scrollSnapType = on ? 'y mandatory' : ''
    }
    // One scroll, one part, for the wheel and the trackpad. The stops are the page's snap points (its top, a screen for
    // each part between the first and the last, its foot). A gesture's first push moves the page to the next stop, or the one before,
    // and the rest of that gesture, a trackpad's glide included, is spent. A new gesture is one after a pause, or a push
    // harder than the glide it interrupts.
    let goal = -1
    let setOff = 0
    let spent = false
    let push = 0
    let lastAt = 0
    let lastMag = 0
    const stops = () => {
      const y = window.scrollY
      const max = root.scrollHeight - window.innerHeight
      const at = Array.from(document.querySelectorAll<HTMLElement>('[data-story-stop]'), (el) => {
        const r = el.getBoundingClientRect()
        return Math.round(Math.min(max, Math.max(0, el.dataset.storyStop === 'end' ? r.bottom + y - window.innerHeight : r.top + y)))
      }).sort((a, b) => a - b)
      return at.filter((v, i) => i === 0 || v - at[i - 1] > 2)
    }
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return   // a pinch: the browser's zoom
      const t = track.current
      if (!t || t.getBoundingClientRect().height === 0) return   // the Overview is not the open tab
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1)
      if (Math.abs(e.deltaX) > Math.abs(dy)) return   // sideways
      e.preventDefault()
      const now = performance.now()
      const mag = Math.abs(dy)
      const fresh = now - lastAt > 200 || mag > lastMag * 1.5 + 6
      lastAt = now
      lastMag = mag
      if (goal >= 0 && now - setOff > 1600) goal = -1   // a move cut short (the reader took the scrollbar)
      if (fresh) {
        spent = false
        push = 0
      }
      // While the page's opening runs, a scroll only ends it (the page does that), so the first part is seen.
      if (spent || goal >= 0 || opening.current) {
        spent = true
        return
      }
      push += dy
      if (Math.abs(push) < 10) return
      spent = true
      const y = window.scrollY
      const at = stops()
      const to = push > 0 ? at.find((v) => v > y + 2) : [...at].reverse().find((v) => v < y - 2)
      if (to === undefined) return
      goal = to
      setOff = now
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      window.scrollTo({ top: to, behavior: still ? 'instant' : 'smooth' })
    }
    // Where the reader is: s, screens down the track (0 until its top reaches the top of the window, then one for each
    // part after the first), and p, the same as 0..1 of it; and where the stage is on screen: until the track reaches
    // the top of the window the stage sits under the page's header, and at the end the page's buttons come up under
    // it, and the film fits the story into the part of it that shows.
    const measure = () => {
      raf = 0
      if (goal >= 0 && Math.abs(window.scrollY - goal) < 2) goal = -1   // a move the wheel set off has arrived
      const t = track.current
      const st = stage.current
      if (!t || !st) return
      const box = t.getBoundingClientRect()
      snap(box.height > 0)
      if (box.height === 0) {   // the Overview is not the open tab
        if (away.current === 'leaving') away.current = 'gone'
        return
      }
      if (away.current === 'gone') {   // back from the projects: she is on the stage again
        away.current = 'no'
        fade.current?.cancel()
        fade.current = null
        send({ film: 'back' })
        setLeaving(false)
      }
      const vh = window.innerHeight
      const screen = Math.max(1, st.getBoundingClientRect().height)
      const s = Math.min(STORY_SCREENS, Math.max(0, -box.top / screen))
      const p = Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - screen)))
      const top = st.getBoundingClientRect().top
      const key = `${s.toFixed(4)}|${Math.round(top)}|${vh}`
      if (key === sent) return
      sent = key
      // how far the stage is below the window's top, for the Skip button, which keeps clear of the site's floating nav
      t.style.setProperty('--story-top', `${Math.max(0, Math.round(top))}px`)
      send({ film: 'story', s, p, top, vh })
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(measure)
    }
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || !frame.current || e.source !== frame.current.contentWindow) return
      const d = e.data as { film?: string; x?: number; y?: number; s?: number; floor?: boolean } | null
      if (d?.film === 'ready') {
        setReady(true)
        sent = ''
        kick()
      } else if (d?.film === 'spot') spotFor.current?.(d)   // where she stands, asked for by a skip (below)
    }
    window.addEventListener('message', onMessage)
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('scroll', kick, { passive: true })
    window.addEventListener('resize', kick)
    // A tab switch shows or hides the track without a scroll; look again when it does.
    const seen = new ResizeObserver(kick)
    if (track.current) seen.observe(track.current)
    // The film may have loaded before this page could listen; asking makes it say so.
    send({ film: 'hello' })
    kick()
    return () => {
      cancelAnimationFrame(raf)
      seen.disconnect()
      snap(false)
      window.removeEventListener('message', onMessage)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('scroll', kick)
      window.removeEventListener('resize', kick)
    }
  }, [])
  useEffect(() => {
    if (waiting || !ready || played.current) return
    played.current = true
    frame.current?.contentWindow?.postMessage({ film: 'play' }, window.location.origin)
  }, [waiting, ready])
  // The Skip button comes in a moment after the story begins, once its first card is on its way.
  useEffect(() => {
    if (!exit || waiting || !ready) return
    const t = window.setTimeout(() => setOffered(true), 900)
    return () => window.clearTimeout(t)
  }, [exit, waiting, ready])
  const skip = () => {
    const f = frame.current
    if (!exit || away.current !== 'no') return
    const go = (leap: StoryLeap | null) => {
      away.current = 'leaving'
      setLeaving(true)
      exit.leave(leap)
      // if the page did not take her anywhere, the story is as it was
      window.setTimeout(() => {
        if (away.current !== 'leaving') return
        away.current = 'no'
        fade.current?.cancel()
        fade.current = null
        f?.contentWindow?.postMessage({ film: 'back' }, window.location.origin)
        setLeaving(false)
      }, 2500)
    }
    if (!f?.contentWindow || !ready || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return go(null)
    // Ask the film where she stands; it has her turn to go until `at`, when the page's own drawing of her takes over.
    const at = Date.now() + CROUCH
    const box = f.getBoundingClientRect()
    let done = false
    const late = window.setTimeout(() => {
      if (done) return
      done = true
      spotFor.current = null
      go(null)
    }, 90)
    spotFor.current = (d) => {
      if (done) return
      done = true
      window.clearTimeout(late)
      spotFor.current = null
      if (typeof d.x !== 'number' || typeof d.y !== 'number' || typeof d.s !== 'number') return go(null)
      fade.current = f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, delay: Math.max(0, at - Date.now()), easing: 'ease-out', fill: 'forwards' })
      go({ x: box.left + d.x, y: box.top + d.y, s: d.s, at, floor: d.floor === true })
    }
    f.contentWindow.postMessage({ film: 'skip', at, tx: exit.toward() - box.left }, window.location.origin)
  }
  const skippable = offered && !leaving
  return (
    <div ref={track} className="relative" style={{ height: `${(STORY_SCREENS + 1) * 100}svh` }}>
      {/* A stop for each part between the first and the last: the first is the page's top, and the last is the page's
          foot, where the page's buttons come up under the story (a stop of its own a little above it was a second stop
          so close that a swipe up passed over it). The page comes to rest only at these, one a scroll, while the story
          is on screen. */}
      {Array.from({ length: STORY_SCREENS - 1 }, (_, i) => (
        <span
          key={i}
          aria-hidden="true"
          data-story-stop=""
          className="pointer-events-none absolute left-0 h-px w-px snap-start snap-always"
          style={{ top: `${(i + 1) * 100}svh` }}
        />
      ))}
      {/* The way out, at the top right of the stage, in the header's own margins: under the header's rule while the
          page is at its top, and clear of the site's floating nav once the stage is pinned (beside it on a wide
          window, under it on a narrower one). It is pinned with the stage but is not inside it: its holder, which has
          no height of its own, is laid over the site's header. The header lays a white fade across the top of the
          window for whatever scrolls under its floating nav, and inside the stage the button sat under that fade, so
          it showed faint from the second part on (found and fixed on 4 Dec 2026; "it can happen at anypoint in the
          scroll"). */}
      {exit && (
        <div className="pointer-events-none sticky top-0 z-[60] h-0">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 mx-auto flex max-w-[85rem] justify-end px-6 [--skip-pin:72px] md:px-10 md:[--skip-pin:84px] lg:px-14 xl:[--skip-pin:30px]"
            style={{ paddingTop: 'max(12px, calc(var(--skip-pin) - var(--story-top, 0px)))' }}
          >
            <button
              type="button"
              onClick={skip}
              tabIndex={skippable ? 0 : -1}
              aria-hidden={!skippable}
              {...event('nav', { item: exit.label })}
              className={`relative inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-card pl-3.5 pr-3 font-sans text-[13px] font-semibold text-foreground shadow-[0_0_0_1px_rgb(23_21_28/0.08),0_10px_26px_-14px_rgb(23_21_28/0.35)] transition-[opacity,transform,box-shadow] duration-200 ease-out after:absolute after:-inset-2 hover:shadow-[0_0_0_1px_rgb(23_21_28/0.12),0_14px_28px_-14px_rgb(23_21_28/0.45)] active:scale-[0.97] ${
                skippable ? 'pointer-events-auto opacity-100' : 'opacity-0'
              }`}
            >
              {exit.label}
              <svg aria-hidden="true" width="12" height="10" viewBox="0 0 12 10" className="text-accent-brand">
                <path d="M1.5 1.2 5.3 5 1.5 8.8M6.7 1.2 10.5 5 6.7 8.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      )}
      <div ref={stage} className="sticky top-0 h-svh w-full">
        <iframe
          ref={frame}
          src={filmSrc(look === 'film' ? 'clear=1&story=1' : `clear=1&story=1&cards=${look}`)}
          title={STORY_TITLE}
          aria-hidden="true"
          tabIndex={-1}
          onLoad={() => frame.current?.contentWindow?.postMessage({ film: 'hello' }, window.location.origin)}
          className="pointer-events-none block size-full border-0"
        />
      </div>
      {/* The drawing's words, for a screen reader: the story's sentences, in order. */}
      <ol className="sr-only">
        {STORY_LINES.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ol>
    </div>
  )
}
