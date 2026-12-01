'use client'

import { useEffect, useRef, useState } from 'react'
import { FILM_SRC, STORY_LINES, STORY_SCREENS, STORY_TITLE } from '@/lib/intro-film'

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

/** The track and its pinned stage. While the page's opening runs (`waiting`), the story holds still; then its first
 *  part plays by itself, and each stop down the track is the next part. */
export function StoryTrack({ waiting }: { waiting: boolean }) {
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
      if (box.height === 0) return   // the Overview is not the open tab
      const vh = window.innerHeight
      const screen = Math.max(1, st.getBoundingClientRect().height)
      const s = Math.min(STORY_SCREENS, Math.max(0, -box.top / screen))
      const p = Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - screen)))
      const top = st.getBoundingClientRect().top
      const key = `${s.toFixed(4)}|${Math.round(top)}|${vh}`
      if (key === sent) return
      sent = key
      send({ film: 'story', s, p, top, vh })
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(measure)
    }
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || !frame.current || e.source !== frame.current.contentWindow) return
      if ((e.data as { film?: string } | null)?.film === 'ready') {
        setReady(true)
        sent = ''
        kick()
      }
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
      <div ref={stage} className="sticky top-0 h-svh w-full">
        <iframe
          ref={frame}
          src={`${FILM_SRC}?clear=1&story=1`}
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
