'use client'

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { filmSrc } from '@/lib/intro-film'

// Her walk from the story over to the projects (3 Dec 2026). Shown the homepage with the work first and asked whether
// it should replace the live one, she answered: "actually, keep current homepage, maybe just use the new font, and
// given option to skip to projects where the characters walks/jumps over to that screen maybe?" It was first built as
// a leap; asked whether the leap was right or she should walk over, she answered: "walk over and it can happen at
// anypoint in the scroll". So opening the Design work tab from the story (a Skip to projects button in the story until
// 5 Dec 2026; components/intro-story.tsx) sends her over on foot from wherever she is: she jogs to the right, the
// story fades, the page's projects come up under her feet and rise to their place with her on them, and she stops on
// the top edge of the first project, where she stays while that tab is open.
// The story's own frame is only the story's stage, so the walk is drawn on this one: the film's hop mode
// (private/films/intro-stage/hop.js), clear, over the whole window, taking no input. It is empty until she sets off.
// Until the page shows its projects it is fixed to the window; then it is laid at the page's top instead (the same
// place, the page being at its top then), so she scrolls away with the project she stands on.
// Nothing in it is clickable, so it records no event.

/** Her feet, in CSS pixels of the window, and CSS pixels to a unit of her figure. */
export type HopSpot = { x: number; y: number; s: number }

export type HopHandle = {
  /** Whether the frame has loaded and can draw her. */
  ready: () => boolean
  /** She sets off from `from` at `at` (a time of day in ms) and jogs, level, toward `to` for `T` ms. `floor`: she sets
   *  off from the story's floor line. */
  walk: (from: HopSpot & { floor?: boolean }, to: HopSpot, at: number, T: number) => void
  /** The ground under her rises to `to`, where she stops, from `at` (a time of day in ms) for `T` ms. */
  rise: (to: HopSpot, at: number, T: number) => void
  /** No walk: she is standing there. */
  stand: (to: HopSpot) => void
  /** She is not on this page. */
  clear: () => void
}

export const StoryHop = forwardRef<HopHandle, { anchored: boolean; onReady?: () => void }>(function StoryHop({ anchored, onReady }, ref) {
  const frame = useRef<HTMLIFrameElement>(null)
  const ready = useRef(false)
  const told = useRef(onReady)
  told.current = onReady
  // Loaded a moment after the page, so it never competes with the story's first frames.
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    const t = window.setTimeout(() => setMounted(true), 900)
    return () => window.clearTimeout(t)
  }, [])
  useEffect(() => {
    if (!mounted) return
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || !frame.current || e.source !== frame.current.contentWindow) return
      if ((e.data as { film?: string } | null)?.film === 'ready' && !ready.current) {
        ready.current = true
        told.current?.()
      }
    }
    window.addEventListener('message', onMessage)
    // The film may have loaded before this page could listen; asking makes it say so.
    frame.current?.contentWindow?.postMessage({ film: 'hello' }, window.location.origin)
    return () => window.removeEventListener('message', onMessage)
  }, [mounted])
  useImperativeHandle(ref, () => {
    const send = (m: object) => frame.current?.contentWindow?.postMessage(m, window.location.origin)
    return {
      ready: () => ready.current,
      walk: (from, to, at, T) => send({ film: 'walk', from, to, at, T }),
      rise: (to, at, T) => send({ film: 'rise', to, at, T }),
      stand: (to) => send({ film: 'stand', to }),
      clear: () => send({ film: 'clear' }),
    }
  }, [])
  if (!mounted) return null
  return (
    <iframe
      ref={frame}
      src={filmSrc('clear=1&hop=1')}
      title="A drawing of Kanchi walking over to her projects"
      aria-hidden="true"
      tabIndex={-1}
      onLoad={() => frame.current?.contentWindow?.postMessage({ film: 'hello' }, window.location.origin)}
      className={`pointer-events-none z-30 block border-0 ${anchored ? 'absolute left-0 top-0 h-dvh w-full' : 'fixed inset-0 size-full'}`}
    />
  )
})
