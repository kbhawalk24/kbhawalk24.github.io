'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Play, RotateCcw } from 'lucide-react'
import { event } from '@/lib/analytics'
import { cn } from '@/lib/utils'
import { FILM_PARTS, FILM_SRC, GAME_TITLE } from '@/lib/intro-film'

// Not on any page since the evening of 23 Nov 2026, when she said of it "never mind just auto play video and bring
// back the text": /overdrive/home-film plays the film on its own again (OverviewFilm in components/intro-film.tsx).
// Kept for if the game returns; render it as <FilmGame waiting={intro?.on === true} aside={...} /> in the Overview.
//
// The homepage version's Overview as a game (/overdrive/home-film, 23 Nov 2026). Her note: "for the home film version
// can you repurpose what you have as a game? That can be loaded and then press space to play and then it scrolls
// through everything per users control? We maybe dont need the text on the left for the home film". The intro film
// runs in an iframe in game mode (private/films/intro-stage/main.js, game()): it opens on her in the spotlight with
// "Press space to play", and each step plays one caption's stretch of the film and waits there for the visitor. This
// side turns the visitor's input into steps: space (Shift and space goes back), the arrow keys and Page Up or Down,
// the scroll wheel over the game (one step a gesture), a click or tap on the stage, and the buttons under it. The film
// answers with where the game is, which the buttons and the line of parts show, and which a screen reader hears as
// each caption.

type Phase = 'title' | 'play' | 'hold' | 'end'
type Game = { phase: Phase; beat: number; beats: number; part: number; caption: string }
type Command = 'hello' | 'next' | 'back' | 'part' | 'touch'

const PRIMARY = {
  play: { label: 'Play', Icon: Play },
  next: { label: 'Next', Icon: ArrowRight },
  replay: { label: 'Play again', Icon: RotateCcw },
} as const

/** Wheel events closer together than this (ms) are one gesture, a trackpad's glide included: one gesture, one step. */
const GESTURE_GAP = 220
/** How far a gesture scrolls (px) before it counts. */
const GESTURE_MIN = 24

/** The stage keeps to the screen: as wide as the height left under the header and above the controls allows. */
const STAGE_W = 'max(20rem, calc((100dvh - 20.5rem) * 16 / 9))'
/** The row under it is never narrower than its controls and the Resume and LinkedIn buttons need on one line, so on a
 *  laptop's shorter screen it does not wrap and push the page past the screen. The film has no frame, so a row a
 *  little wider than the stage still sits square under it. */
const ROW_W = `max(54rem, ${STAGE_W})`

const BUTTON =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-white/95 font-sans text-sm font-semibold text-foreground shadow-[0_4px_12px_-4px_rgba(30,39,56,0.4)] transition-[color,scale,opacity] duration-150 ease-out hover:text-accent-brand active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40'

export function FilmGame({ waiting, aside }: { waiting: boolean; aside?: React.ReactNode }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const [game, setGame] = useState<Game>({ phase: 'title', beat: -1, beats: 22, part: 0, caption: '' })
  // What the key and wheel handlers, set up once, need to know now.
  const live = useRef({ waiting, phase: 'title' as Phase, inView: true })
  useEffect(() => {
    live.current.waiting = waiting
  }, [waiting])
  useEffect(() => {
    live.current.phase = game.phase
  }, [game.phase])

  const send = useCallback((film: Command, extra?: Record<string, unknown>) => {
    frame.current?.contentWindow?.postMessage({ film, ...extra }, window.location.origin)
  }, [])

  // What the film says: that it is ready, and where the game is.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || !frame.current || e.source !== frame.current.contentWindow) return
      const d = e.data as ({ film?: string } & Partial<Game>) | null
      if (d?.film === 'ready') {
        // A touch screen has no space bar: the film's card says "Tap to play".
        if (window.matchMedia('(hover: none) and (pointer: coarse)').matches) send('touch', { on: true })
      } else if (d?.film === 'game' && d.phase) {
        setGame({ phase: d.phase, beat: d.beat ?? -1, beats: d.beats ?? 22, part: d.part ?? 0, caption: d.caption ?? '' })
      }
    }
    window.addEventListener('message', onMessage)
    // The film may have loaded before this page could listen; asking makes it say where it is.
    send('hello')
    return () => window.removeEventListener('message', onMessage)
  }, [send])

  // Whether the game is on screen: keys move it only then.
  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      live.current.inView = e.intersectionRatio >= 0.4
    }, { threshold: [0, 0.4, 0.8] })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Space, the arrow keys and Page Up or Down, while the game is on screen and the opening is over. A focused button
  // or link keeps its own Space, and the tab row keeps its arrows. At the end, down is the page's again.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = live.current
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || s.waiting || !s.inView) return
      if (!root.current || root.current.offsetParent === null) return // another tab is open
      const el = e.target instanceof HTMLElement ? e.target : null
      if (el?.closest('input, textarea, select, [contenteditable="true"], [role="tab"]')) return
      const k = e.key
      let cmd: 'next' | 'back' | null = null
      if (k === ' ') cmd = el?.closest('button, a') ? null : e.shiftKey ? 'back' : 'next'
      else if (k === 'ArrowRight') cmd = 'next'
      else if (k === 'ArrowDown' || k === 'PageDown') cmd = s.phase === 'end' ? null : 'next'
      else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp') cmd = 'back'
      if (!cmd) return
      e.preventDefault()
      if (!e.repeat) send(cmd)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [send])

  // The wheel over the game: one step a gesture, down to move on and up to go back. A trackpad's glide is part of the
  // gesture that started it; a new swipe starts a new one. At the end, scrolling on down is the page's.
  useEffect(() => {
    const el = root.current
    if (!el) return
    let lastAt = 0
    let lastSize = 0
    let sum = 0
    let spent = false
    const onWheel = (e: WheelEvent) => {
      const s = live.current
      if (s.waiting || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1)
      if (s.phase === 'end' && dy > 0) return
      e.preventDefault()
      const size = Math.abs(dy)
      // a pause, or a glide that picks up again (a new swipe), starts a new gesture
      if (e.timeStamp - lastAt > GESTURE_GAP || (spent && size > 12 && size > lastSize * 1.8)) {
        sum = 0
        spent = false
      }
      lastAt = e.timeStamp
      lastSize = size
      if (spent) return
      sum += dy
      if (Math.abs(sum) < GESTURE_MIN) return
      spent = true
      send(sum > 0 ? 'next' : 'back')
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [send])

  // A button pressed with the mouse gives the focus back to the page, so the next Space moves the game on instead of
  // pressing that button again (a part would start over, Back would go back again). The keyboard keeps its focus.
  const press = (cmd: Command, extra?: Record<string, unknown>) => (e: React.MouseEvent<HTMLButtonElement>) => {
    send(cmd, extra)
    if (e.detail > 0) e.currentTarget.blur()
  }

  const { phase, beat, beats, part } = game
  const primary = phase === 'title' ? 'play' : phase === 'end' ? 'replay' : 'next'
  const { label, Icon } = PRIMARY[primary]
  const started = phase !== 'title'
  const step = Math.max(0, Math.min(beat + 1, beats))

  return (
    <div ref={root} className="mx-auto w-full" style={{ maxWidth: ROW_W }}>
      <div className="relative mx-auto aspect-video w-full" style={{ maxWidth: STAGE_W }}>
        <iframe
          ref={frame}
          src={`${FILM_SRC}?clear=1&game=1`}
          title={GAME_TITLE}
          tabIndex={-1}
          onLoad={() => send('hello')}
          className="pointer-events-none absolute inset-0 size-full border-0"
        />
        {/* A click or tap anywhere on the stage moves the game on, as space does. Keyboards and screen readers have
            the buttons under it. */}
        <div
          aria-hidden="true"
          onClick={() => send('next')}
          {...event('film-game', { action: primary, via: 'stage' })}
          className="absolute inset-0 cursor-pointer [-webkit-tap-highlight-color:transparent]"
        />
      </div>
      {/* Each caption, for a screen reader, as the game reaches it. */}
      <p aria-live="polite" className="sr-only">
        {game.caption}
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div role="group" aria-label="Game controls" className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={press('back')}
              disabled={!started}
              aria-label="Back"
              {...event('film-game', { action: 'back', via: 'button' })}
              className={cn(BUTTON, 'size-11')}
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
            </button>
            <button type="button" onClick={press('next')} {...event('film-game', { action: primary, via: 'button' })} className={cn(BUTTON, 'min-w-[8.5rem] px-4')}>
              {primary !== 'next' && <Icon aria-hidden="true" className="size-4" />}
              {label}
              {primary === 'next' && <Icon aria-hidden="true" className="size-4" />}
            </button>
          </div>
          <PartLine part={part} phase={phase} onPart={(i) => press('part', { i })} />
          <p aria-hidden={!started} className="w-[3.75rem] whitespace-nowrap font-mono text-xs tabular-nums text-muted-foreground">
            {started && (
              <>
                <span className="sr-only">Line </span>
                {String(step).padStart(2, '0')}
                <span aria-hidden="true"> / </span>
                <span className="sr-only"> of </span>
                {beats}
              </>
            )}
          </p>
        </div>
        {aside}
      </div>
    </div>
  )
}

/** The film's ten parts as stations on one line, inked up to the part the game is in. Each station starts its part;
 *  its name shows on hover and focus. */
function PartLine({ part, phase, onPart }: { part: number; phase: Phase; onPart: (i: number) => React.MouseEventHandler<HTMLButtonElement> }) {
  const n = FILM_PARTS.length
  const reached = phase === 'end' ? n - 1 : phase === 'title' ? -1 : part
  return (
    // On a phone the line takes a row of its own under the buttons and the count.
    <ol aria-label="Parts" className="relative flex items-center gap-1 max-sm:order-1">
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-3 top-1/2 h-px -translate-y-1/2 bg-foreground/15" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-accent-brand transition-[width] duration-300 ease-out"
        style={{ width: reached > 0 ? `calc((100% - 1.5rem) * ${reached / (n - 1)})` : 0 }}
      />
      {FILM_PARTS.map((name, i) => {
        const passed = phase === 'end' || i < reached
        const here = i === reached && phase !== 'end'
        return (
          <li key={name} className="relative">
            <button
              type="button"
              onClick={onPart(i)}
              aria-label={`Part ${i + 1} of ${n}: ${name}`}
              aria-current={here ? 'step' : undefined}
              {...event('film-game', { action: 'part', part: String(i + 1) })}
              className="group grid size-6 place-items-center rounded-full"
            >
              <span
                aria-hidden="true"
                className={cn(
                  'size-2.5 rounded-full ring-[1.5px] transition-[background-color,box-shadow,scale] duration-200 ease-out',
                  passed ? 'bg-accent-brand ring-accent-brand' : here ? 'scale-[1.3] bg-white ring-accent-brand' : 'bg-white ring-foreground/30 group-hover:ring-accent-brand',
                )}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-white px-2 py-1 font-sans text-xs font-semibold text-foreground opacity-0 shadow-[0_4px_12px_-4px_rgba(30,39,56,0.35)] ring-1 ring-foreground/10 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                {name}
              </span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}
