'use client'

import Link from 'next/link'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { motion, useReducedMotion, type MotionStyle } from 'motion/react'
import { Pause, Play } from 'lucide-react'
import { event } from '@/lib/analytics'
import { EASE_OUT } from '@/components/motion-primitives'
import { WORK_GRID, gridGround, gridPlaces, gridWindow, type GridTile } from '@/lib/work-grid'

// The Design work tab as a grid of tiles of mixed heights (8 Dec 2026), the homepage's since that day; her words and
// picks are in lib/work-grid.ts. The four case studies in two columns (one on a phone), each a window onto one of the
// site's clips, floating on a pale ground in the prototype's own colour with one disc and one dot behind it and a fine
// grain, its name on a small white label and nothing under it. The whole tile opens the case study.
//
// A clip plays only while its tile is on screen, silently, starting from the frame its poster shows, and keeps to the
// stretches its crop suits (lib/work-grid.ts, `plays`). Readers who prefer reduced motion see the poster. A small
// button beside the label stops and starts it either way; where there is a pointer to hover with, the button shows
// only when the tile is pointed at or holds the focus, so at rest the tile is as she picked it.

function Tile({ tile, place, first }: { tile: GridTile; place: { row: number; span: number }; first: boolean }) {
  const id = useId()
  const box = useRef<HTMLLIElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const reduce = useReducedMotion() === true
  // The reader's motion setting is read after mount: it must not change what the first render draws.
  const [still, setStill] = useState(false)
  useEffect(() => setStill(reduce), [reduce])
  const [playing, setPlaying] = useState(false)
  // The clip is laid over its poster only once it is showing the right frame.
  const [shown, setShown] = useState(false)
  // Stopped by the reader: it stays stopped until they start it again.
  const [stopped, setStopped] = useState(false)
  // A clip the browser could not play: the tile stays on its poster, with no button.
  const [failed, setFailed] = useState(false)
  const begun = useRef(false)
  const sought = useRef(0)

  const start = useCallback(() => {
    const v = video.current
    if (!v) return
    if (!begun.current) {
      begun.current = true
      // Before the clip has loaded this sets where it will start: on the poster's frame.
      try {
        v.currentTime = tile.rest
      } catch {}
    }
    v.play().catch(() => {})
  }, [tile.rest])

  useEffect(() => {
    const el = box.current
    const v = video.current
    if (!el || !v) return
    const auto = !reduce && !stopped
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) v.pause()
        else if (auto) start()
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [reduce, stopped, start])

  /** Keeps the clip to the stretches its crop suits: past the end of one it goes to the start of the next. */
  const keep = () => {
    const v = video.current
    if (!v) return
    const t = v.currentTime
    const plays = tile.plays
    if (plays && !plays.some(([from, to]) => t >= from - 0.05 && t < to)) {
      const now = performance.now()
      if (now - sought.current > 400) {
        sought.current = now
        v.currentTime = (plays.find(([from]) => from > t) ?? plays[0])[0]
      }
      return
    }
    if (!shown && !v.seeking && !v.paused && v.readyState >= 2) setShown(true)
  }
  /** A browser that did not take the starting frame before the clip loaded is given it again. */
  const settle = () => {
    const v = video.current
    if (v && !shown && Math.abs(v.currentTime - tile.rest) > 0.3) v.currentTime = tile.rest
  }
  /** A stretch that runs to the clip's end: round to the first stretch again. */
  const again = () => {
    const v = video.current
    if (!v || !tile.plays) return
    v.currentTime = tile.plays[0][0]
    v.play().catch(() => {})
  }

  const toggle = () => {
    const v = video.current
    if (!v) return
    if (v.paused) {
      setStopped(false)
      start()
    } else {
      setStopped(true)
      v.pause()
    }
  }

  const { ground, disc, dot } = gridGround(tile)
  const { window: frame, clip } = gridWindow(tile)
  const held = stopped || (still && !playing)

  return (
    <motion.li
      ref={box}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-64px' }}
      transition={{ duration: 0.6, ease: EASE_OUT }}
      className="group @container relative"
      style={{ '--ratio': `${tile.ratio[0]} / ${tile.ratio[1]}`, '--col': tile.column, '--row': place.row, '--span': place.span } as MotionStyle}
    >
      <Link
        href={tile.href}
        aria-labelledby={`${id}-name`}
        aria-describedby={`${id}-shows`}
        className="absolute inset-0 block overflow-hidden rounded-[14px] shadow-[0_0_0_1px_rgb(23_21_28/0.06)]"
        {...event('work-card', { card: tile.id, via: 'tile' })}
      >
        {/* The ground: the prototype's own colour, pale, with the disc on it and the grain over both. */}
        <span aria-hidden="true" className="absolute inset-0" style={{ backgroundImage: ground }}>
          <span className="absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full" style={disc} />
          <span className="work-grid-grain absolute inset-0" />
        </span>
        <span aria-hidden="true" className="absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full" style={dot} />
        {/* The window: the poster, and over it the clip, placed so that only its crop shows; where the crop cuts lines
            of text short, the window's right edge fades them out. */}
        <span
          className="absolute block overflow-hidden rounded-[10px] bg-white shadow-[0_0_0_1px_rgb(20_30_50/0.1),0_22px_46px_-14px_rgb(16_28_52/0.42),0_3px_8px_rgb(16_28_52/0.12)] transition-transform duration-300 ease-out motion-safe:group-hover:-translate-y-1"
          style={frame}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={tile.poster.src}
            width={tile.poster.width}
            height={tile.poster.height}
            alt=""
            // The first row's posters are fetched with the page: the tab is closed then, and when it opens (her walk
            // over from the story ends on these tiles) they are already there.
            loading={first ? 'eager' : 'lazy'}
            decoding="async"
            className="absolute inset-0 size-full object-cover"
          />
          <video
            ref={video}
            src={tile.clip}
            width={tile.frame[0]}
            height={tile.frame[1]}
            muted
            playsInline
            loop={!tile.plays}
            preload="none"
            disablePictureInPicture
            disableRemotePlayback
            aria-hidden="true"
            tabIndex={-1}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onLoadedMetadata={settle}
            onTimeUpdate={keep}
            onEnded={again}
            onError={() => {
              setFailed(true)
              setShown(false)
              setPlaying(false)
            }}
            className="pointer-events-none absolute block h-auto max-w-none"
            style={{ ...clip, opacity: shown ? 1 : 0 }}
          />
          {tile.fade != null && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0"
              style={{ width: `${tile.fade}%`, backgroundImage: 'linear-gradient(to right, rgb(255 255 255 / 0), rgb(255 255 255 / 0.7) 55%, #fff 80%)' }}
            />
          )}
        </span>
      </Link>
      {/* The label, and the clip's button beside it. A press on the label falls through to the tile's link. The label
          is always one line: a tile under 400px wide (the tile is the container) sets it a little smaller, and one too
          narrow for the longest name with its years beside the button leaves the years out. Should a name still not
          fit, the years wrap to a second line that the label's fixed height hides. */}
      <div className="pointer-events-none absolute inset-x-3.5 bottom-3.5 flex items-end gap-2 @max-[400px]:inset-x-2.5 @max-[400px]:bottom-2.5 @max-[400px]:gap-1.5">
        <div
          id={`${id}-name`}
          className="flex h-10 min-w-0 flex-wrap content-start items-baseline gap-x-2.5 gap-y-4 overflow-hidden rounded-[9px] bg-white/[0.94] px-3 pt-2 text-foreground shadow-[0_6px_18px_-8px_rgb(16_28_52/0.4)] @max-[400px]:h-[38px] @max-[400px]:gap-x-2 @max-[400px]:px-2.5 @max-[400px]:pt-[7px]"
        >
          <h3 className="whitespace-nowrap font-heading text-base font-semibold leading-6 tracking-[-0.2px] @max-[400px]:text-[15px]">{tile.title}</h3>
          <span className="whitespace-nowrap font-mono text-[11px] leading-6 tracking-[0.04em] text-muted-foreground @max-[336px]:hidden">
            <span className="sr-only">, </span>
            {tile.note}
          </span>
        </div>
        {!failed && (
          <button
            type="button"
            onClick={toggle}
            aria-label={`${playing ? 'Pause' : 'Play'} the preview of ${tile.title}`}
            data-held={held ? '' : undefined}
            {...event('clip', { card: tile.id, action: playing ? 'pause' : 'play', via: 'tile' })}
            className="work-grid-pause pointer-events-auto relative inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-white/[0.94] text-foreground/80 shadow-[0_6px_18px_-8px_rgb(16_28_52/0.4)] transition-[background-color,color,transform] duration-200 ease-out after:absolute after:-inset-1.5 hover:bg-white hover:text-foreground active:scale-95"
          >
            {playing ? <Pause aria-hidden="true" className="size-3.5" /> : <Play aria-hidden="true" className="size-3.5 translate-x-px" />}
          </button>
        )}
      </div>
      <p id={`${id}-shows`} className="sr-only">
        {tile.shows}
      </p>
    </motion.li>
  )
}

export function WorkGrid() {
  const places = gridPlaces(WORK_GRID)
  return (
    <section id="work" className="relative z-10 scroll-mt-28">
      <div className="mx-auto max-w-6xl px-6 pb-24 pt-8 md:px-10 lg:px-14">
        <h2 className="sr-only">Design work</h2>
        {/* The box is what the grid measures itself against (app/globals.css, "The Design work grid"). */}
        <div className="work-grid-box">
          <ol className="work-grid">
            {WORK_GRID.map((tile, i) => (
              <Tile key={tile.id} tile={tile} place={places[i]} first={i < 2} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
