'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { event } from '@/lib/analytics'
import { FILM_SRC, FILM_TITLE } from '@/lib/intro-film'

// The intro film in a page (20 Nov 2026). The film runs in an iframe and talks to the page by message: the page sends
// hello, play, pause or replay; the film answers ready, drawn (the first frame with her on the stage) and its state.
// See lib/intro-film.ts for the film itself. The side panel's landing plays it (/overdrive/side-panel-film), and so
// does the homepage version's Overview (/overdrive/home-film, `OverviewFilm` below). That Overview was a game for part
// of 23 Nov 2026 (components/film-game.tsx, kept, unrendered) until she said "never mind just auto play video and
// bring back the text".

export type FilmState = { ready: boolean; drawn: boolean; playing: boolean; ended: boolean }
type Command = 'hello' | 'play' | 'pause' | 'replay'
export type FilmAction = 'play' | 'pause' | 'replay'

export function useIntroFilm() {
  const frame = useRef<HTMLIFrameElement>(null)
  const [state, setState] = useState<FilmState>({ ready: false, drawn: false, playing: false, ended: false })
  // `auto` marks a play the page started on its own: the film ignores it under reduced motion and keeps its still.
  const send = useCallback((film: Command, auto = false) => {
    frame.current?.contentWindow?.postMessage({ film, auto }, window.location.origin)
  }, [])
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || !frame.current || e.source !== frame.current.contentWindow) return
      const d = e.data as { film?: string; playing?: boolean; ended?: boolean } | null
      if (d?.film === 'ready') setState((s) => (s.ready ? s : { ...s, ready: true }))
      else if (d?.film === 'drawn') setState((s) => (s.drawn ? s : { ...s, drawn: true }))
      else if (d?.film === 'state') setState((s) => ({ ...s, playing: d.playing === true, ended: d.ended === true }))
    }
    window.addEventListener('message', onMessage)
    // The film may have loaded before this page could listen; asking makes it say where it is.
    send('hello')
    return () => window.removeEventListener('message', onMessage)
  }, [send])
  // What the one control does next: pause while it plays, replay at the end, play otherwise.
  const action: FilmAction = state.playing ? 'pause' : state.ended ? 'replay' : 'play'
  return { frame, state, send, action }
}

const LABEL: Record<FilmAction, string> = { play: 'Play', pause: 'Pause', replay: 'Replay' }

/** The film in the homepage version's Overview, beside the description: no frame, card or shadow, on the page's own
 *  ground, with one Play, Pause or Replay button under it. It plays on its own. While the page's opening runs
 *  (`waiting`) the film holds its first frame (`hold=1`), so a visitor sees it from the start; with no opening (a
 *  phone, reduced motion, a return to the page) it starts once it has loaded. Its clock runs only while it is on
 *  screen. Under reduced motion it keeps its last frame until Play is pressed. */
export function OverviewFilm({ waiting }: { waiting: boolean }) {
  const { frame, state, send, action } = useIntroFilm()
  const started = useRef(false)
  useEffect(() => {
    if (waiting || !state.ready || started.current) return
    started.current = true
    send('play', true)
  }, [waiting, state.ready, send])
  const Icon = action === 'pause' ? Pause : action === 'replay' ? RotateCcw : Play
  return (
    <>
      <div className="relative aspect-video w-full">
        <iframe
          ref={frame}
          src={`${FILM_SRC}?clear=1&hold=1&noscroll=1`}
          title={FILM_TITLE}
          tabIndex={-1}
          onLoad={() => send('hello')}
          className="absolute inset-0 size-full border-0"
        />
      </div>
      <div className="mt-3 flex justify-center">
        <button
          type="button"
          onClick={() => send(action)}
          aria-label={`${LABEL[action]} the film`}
          {...event('clip', { card: 'overview-film', action })}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white/95 px-4 font-sans text-sm font-semibold text-foreground shadow-[0_4px_12px_-4px_rgba(30,39,56,0.4)] transition-[color,scale] duration-150 ease-out hover:text-accent-brand active:scale-[0.97]"
        >
          <Icon aria-hidden="true" className="size-4" />
          {LABEL[action]}
        </button>
      </div>
    </>
  )
}
