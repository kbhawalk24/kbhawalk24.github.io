'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUp, Play, RotateCcw } from 'lucide-react'
import { event } from '@/lib/analytics'
import { FILM_SRC, RUN_TITLE } from '@/lib/intro-film'
import { OverviewFilm } from '@/components/intro-film'

// The intro film as a runner (24 Nov 2026). Her note: "anyway we can make this continuous and interactive? Like the dino
// game that shows up when chrome is offline". It sits in the site's footer (ContactFooter, 25 Nov 2026: "put this in
// the footer of the site"), so it closes every case study and the timeline, and in the Overview of /overdrive/home-run,
// where it was first tried. The film draws the run in an
// iframe (private/films/intro-stage/run.js, the film's run=1 mode): her figure runs across the stage while the story
// plays in its captions, and the problems in her script stand in her way as hurdles to jump. Nothing ends the run: a
// hurdle she bumps tips over and she keeps going. This side turns the visitor's input into the film's one command,
// jump, which also starts the run and runs it again at the end: space while the runner is on screen (the up arrow too,
// but only to jump, so it still scrolls the page when no run is on), a press on the stage, and the button under it. The
// film answers with where the run is (title, run or end), which the button shows. Under reduced motion it gives way to
// the film's still with a Play button (OverviewFilm), as on /overdrive/home-film.

type Phase = 'title' | 'run' | 'end'

const BUTTON = {
  title: { label: 'Start', aria: 'Start the run', Icon: Play },
  run: { label: 'Jump', aria: 'Jump', Icon: ArrowUp },
  end: { label: 'Run again', aria: 'Run again', Icon: RotateCcw },
} as const

/** What a press records: starting the run and running it again. Jumps are not recorded. */
const record = (phase: Phase, via: 'stage' | 'button') =>
  phase === 'run' ? {} : event('film-run', { action: phase === 'end' ? 'replay' : 'start', via })

/** The runner: no frame or card, on the page's own ground (the film is drawn clear), with one button under it. In the
 *  homepage version's Overview it waits while the page's opening plays (`waiting`). Under reduced motion, the film's
 *  still and Play. */
export function IntroRun({ waiting = false }: { waiting?: boolean }) {
  // The runner is in the page's HTML, with its analytics; under reduced motion it gives way to the film's still before
  // the first paint, so the server's HTML and the first render agree.
  const [still, setStill] = useState(false)
  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setStill(true)
  }, [])
  return still ? <OverviewFilm waiting={waiting} /> : <Runner waiting={waiting} />
}

function Runner({ waiting }: { waiting: boolean }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<Phase>('title')
  // What the handlers, set up once, need to know now.
  const live = useRef({ waiting, phase: 'title' as Phase, seen: 1 })
  useEffect(() => {
    live.current.waiting = waiting
  }, [waiting])

  const send = useCallback((film: 'hello' | 'jump' | 'touch', extra?: Record<string, unknown>) => {
    frame.current?.contentWindow?.postMessage({ film, ...extra }, window.location.origin)
  }, [])

  // What the film says: that it is ready, and where the run is.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || !frame.current || e.source !== frame.current.contentWindow) return
      const d = e.data as { film?: string; phase?: Phase } | null
      if (d?.film === 'ready') {
        // A touch screen has no space bar: the film's card says "Tap to run".
        if (window.matchMedia('(hover: none) and (pointer: coarse)').matches) send('touch', { on: true })
      } else if (d?.film === 'run' && (d.phase === 'title' || d.phase === 'run' || d.phase === 'end')) {
        live.current.phase = d.phase
        setPhase(d.phase)
      }
    }
    window.addEventListener('message', onMessage)
    // The film may have loaded before this page could listen; asking makes it say where it is.
    send('hello')
    return () => window.removeEventListener('message', onMessage)
  }, [send])

  // How much of the runner is on screen: the keys work only while it is, and starting a run asks for more of it.
  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      live.current.seen = e.intersectionRatio
    }, { threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Space, while the runner is on screen and the page's opening is over: it starts the run, jumps, and runs it again.
  // The up arrow only jumps, so with no run on it scrolls the page as ever. A focused button or link keeps its own
  // space, and the tab row its arrows; the page does not scroll under a jump.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = live.current
      const running = s.phase === 'run'
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || s.waiting || s.seen < (running ? 0.4 : 0.6)) return
      if (!root.current || root.current.offsetParent === null) return // another tab is open
      const space = e.key === ' ' || e.code === 'Space'
      if (!space && !(e.key === 'ArrowUp' && running)) return
      const el = e.target instanceof HTMLElement ? e.target : null
      if (el?.closest('input, textarea, select, [contenteditable="true"], [role="tab"]')) return
      if (space && el?.closest('button, a')) return
      e.preventDefault()
      if (!e.repeat) send('jump')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [send])

  // During the run a press jumps on the way down, as a key does, so the jump is not late by the length of the press.
  // Starting and running again wait for the click, which is what the analytics record.
  const down = (e: React.PointerEvent) => {
    if (e.button !== 0 || live.current.waiting || live.current.phase !== 'run') return
    e.preventDefault()
    send('jump')
  }
  const click = (e: React.MouseEvent) => {
    if (live.current.waiting) return
    // A mouse or a finger already jumped on the way down; a key on the focused button (detail 0) jumps here.
    if (live.current.phase === 'run' && e.detail > 0) return
    send('jump')
    // A button pressed with the mouse gives the focus back to the page, so space goes on jumping.
    if (e.detail > 0 && e.currentTarget instanceof HTMLElement) e.currentTarget.blur()
  }

  const { label, aria, Icon } = BUTTON[phase]
  return (
    <div ref={root}>
      <div className="relative aspect-video w-full">
        <iframe
          ref={frame}
          src={`${FILM_SRC}?clear=1&run=1`}
          title={RUN_TITLE}
          tabIndex={-1}
          loading="lazy"
          onLoad={() => send('hello')}
          className="pointer-events-none absolute inset-0 size-full border-0"
        />
        {/* A press anywhere on the stage does what space does. Keyboards and screen readers have the button. */}
        <div
          aria-hidden="true"
          onPointerDown={down}
          onClick={click}
          {...record(phase, 'stage')}
          className="absolute inset-0 cursor-pointer touch-manipulation select-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none]"
        />
      </div>
      <div className="mt-3 flex justify-center">
        <button
          type="button"
          onPointerDown={down}
          onClick={click}
          aria-label={aria}
          {...record(phase, 'button')}
          className="inline-flex min-h-11 min-w-[7.5rem] items-center justify-center gap-2 rounded-full bg-white/95 px-4 font-sans text-sm font-semibold text-foreground shadow-[0_4px_12px_-4px_rgba(30,39,56,0.4)] transition-[color,scale] duration-150 ease-out hover:text-accent-brand active:scale-[0.97]"
        >
          <Icon aria-hidden="true" className="size-4" />
          {label}
        </button>
      </div>
    </div>
  )
}
