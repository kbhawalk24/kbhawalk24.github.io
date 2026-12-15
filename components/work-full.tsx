'use client'

import Link from 'next/link'
import { Fragment, useCallback, useEffect, useId, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Pause, Play } from 'lucide-react'
import { event } from '@/lib/analytics'
import { EASE_OUT } from '@/components/motion-primitives'
import { WORK_FULL, fullGround, type FullTile } from '@/lib/work-full'
import { useRecordingFor } from '@/lib/recordings'
import { drawPattern } from '@/lib/tile-patterns'

// The Design work tab as full-width tiles (13 Dec 2026), the homepage's since that day; her words are in
// lib/work-full.ts. One tile a project, in the grid's style: a pale ground in the prototype's own colour with a pattern
// of its own on it (her pick of 14 Dec, the grid's pattern G) and a fine grain, and the case study's own opening
// recording whole in a white window. Beside it, a
// card at half white (her pick of 13 Dec, "option 2, white highlight"): the company, the title she held and the years,
// the project's name, and one sentence on what she did with its result under a white highlighter. The whole tile opens
// the case study. Since 15 Dec 2026 the card opens on the project's three keywords as white tags (her pick of eight
// treatments, "build this" over a picture of the fourth).
//
// Each tile fills the screen (14 Dec 2026, "make the full tile occupy full screen"), as a card of its own ("I need this
// to not bleed into each other, each section still needs to be a huge card and separate", the same day): a rounded card
// the window's height less a margin, with the page's ground between it and the next. Across, the card is the header's
// column ("make outside card aligned with the horizontal line on top, it should end where the line ends"): it starts
// and ends where the line under the tabs does. The recording and the half-white card are set in from its edges and sit
// in the middle of its height.
//
// A recording plays only while its tile is on screen, silently, from the frame its poster shows, and loops whole.
// Readers who prefer reduced motion see the poster. A small button on the window stops and starts it either way; where
// there is a pointer to hover with, it shows when the tile is pointed at or holds the focus, or once stopped.

/** The tile's pattern (lib/tile-patterns.ts), drawn on a canvas the size of the tile once it has a size (the tab can
 *  be closed when the page loads) and again after the tile or its card changes size; the pattern is cleared from under
 *  the card. It draws nothing on the server, so the first render matches it, and nothing on it moves. */
function Pattern({ tile, card }: { tile: FullTile; card: RefObject<HTMLDivElement | null> }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    let drawn = ''
    let timer = 0
    const draw = () => {
      timer = 0
      const w = cv.clientWidth
      const h = cv.clientHeight
      if (!w || !h) return
      // A tile the size of the screen makes a large canvas: its pixels are kept under about 3.2 million (one and a half
      // times its size at 1440 by 900), which keeps lines under a pixel wide sharp under the grain.
      const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3.2e6 / (w * h)))
      // The card's place on the tile: both move together while the tile slides in, so the difference holds.
      const c = card.current
      const a = cv.getBoundingClientRect()
      const b = c?.getBoundingClientRect()
      const box = b && b.width ? { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height } : undefined
      const key = [w, h, dpr, box && [box.x, box.y, box.w, box.h].map(Math.round)].join()
      if (key === drawn) return
      const ctx = cv.getContext('2d')
      if (!ctx) return
      drawn = key
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      drawPattern(ctx, w, h, tile.hue, tile.pattern, box)
    }
    // The first drawing is at once; while a window is being resized, the drawing waits for it to rest.
    const ro = new ResizeObserver(() => {
      window.clearTimeout(timer)
      timer = window.setTimeout(draw, drawn ? 140 : 0)
    })
    ro.observe(cv)
    if (card.current) ro.observe(card.current)
    return () => {
      ro.disconnect()
      window.clearTimeout(timer)
    }
  }, [tile, card])
  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 size-full" />
}

function Tile({ tile, first }: { tile: FullTile; first: boolean }) {
  const id = useId()
  const box = useRef<HTMLLIElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const reduce = useReducedMotion() === true
  // The reader's motion setting is read after mount: it must not change what the first render draws.
  const [still, setStill] = useState(false)
  useEffect(() => setStill(reduce), [reduce])
  const [playing, setPlaying] = useState(false)
  // The recording is laid over its poster only once it is showing the poster's frame or later.
  const [shown, setShown] = useState(false)
  // Stopped by the reader: it stays stopped until they start it again.
  const [stopped, setStopped] = useState(false)
  // A recording the browser could not play: the tile stays on its poster, with no button.
  const [failed, setFailed] = useState(false)
  const begun = useRef(false)
  const card = useRef<HTMLDivElement>(null)
  // The copy of the recording sized for the window as drawn on this screen (lib/recordings.ts), chosen the first time
  // the tile is shown (the tab is closed when the homepage loads); until then the video has no file and the tile shows
  // its poster.
  const file = useRecordingFor(video, tile.clip)

  const start = useCallback(() => {
    const v = video.current
    if (!v) return
    if (!begun.current) {
      begun.current = true
      try {
        v.currentTime = tile.rest
      } catch {}
    }
    v.play().catch(() => {})
  }, [tile.rest])

  useEffect(() => {
    const el = box.current
    const v = video.current
    if (!el || !v || !file) return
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
  }, [reduce, stopped, start, file])

  /** A browser that did not take the starting frame before the recording loaded is given it again. */
  const settle = () => {
    const v = video.current
    if (v && !shown && Math.abs(v.currentTime - tile.rest) > 0.3) v.currentTime = tile.rest
  }
  const reveal = () => {
    const v = video.current
    if (v && !shown && !v.seeking && !v.paused && v.readyState >= 2) setShown(true)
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

  const ground = fullGround(tile)
  const held = stopped || (still && !playing)

  return (
    <li ref={box} className="relative" data-side={tile.side} style={{ '--ar': tile.frame[0] / tile.frame[1] } as CSSProperties}>
      <Link
        href={tile.href}
        aria-labelledby={`${id}-name`}
        aria-describedby={`${id}-tags ${id}-facts ${id}-line ${id}-shows`}
        className="absolute inset-0 block overflow-hidden rounded-[inherit]"
        {...event('work-card', { card: tile.id, via: 'tile' })}
      >
        {/* The ground: the prototype's own colour, pale, with the tile's pattern on it and the grain over both. */}
        <span aria-hidden="true" className="absolute inset-0" style={{ backgroundImage: ground }}>
          <Pattern tile={tile} card={card} />
          <span className="work-grid-grain absolute inset-0" />
        </span>
      </Link>
      {/* The tile's content lies over the link, set in from the card's edges (app/globals.css, .work-full-col): a press
          anywhere but the button falls through to it. The content rises in as the tile comes into view; the ground
          stays still. */}
      <div className="work-full-col pointer-events-none relative w-full">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-64px' }}
        transition={{ duration: 0.6, ease: EASE_OUT }}
        className="work-full-body"
      >
        <div className="work-full-win relative overflow-hidden rounded-[10px] bg-white shadow-[0_0_0_1px_rgb(20_30_50/0.1),0_22px_46px_-14px_rgb(16_28_52/0.42),0_3px_8px_rgb(16_28_52/0.12)]">
          <div className="relative" style={{ aspectRatio: `${tile.frame[0]} / ${tile.frame[1]}` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={tile.poster}
              alt=""
              // The first tile's poster is fetched with the page: the tab is closed then, and when it opens (her walk
              // over from the story ends on this tile) it is already there.
              loading={first ? 'eager' : 'lazy'}
              decoding="async"
              className="absolute inset-0 size-full object-contain"
            />
            <video
              ref={video}
              src={file}
              width={tile.frame[0]}
              height={tile.frame[1]}
              muted
              loop
              playsInline
              preload="none"
              disablePictureInPicture
              disableRemotePlayback
              aria-hidden="true"
              tabIndex={-1}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onLoadedMetadata={settle}
              onTimeUpdate={reveal}
              onError={() => {
                setFailed(true)
                setShown(false)
                setPlaying(false)
              }}
              className="absolute inset-0 size-full object-contain"
              style={{ opacity: shown ? 1 : 0 }}
            />
          </div>
          {!failed && (
            <button
              type="button"
              onClick={toggle}
              aria-label={`${playing ? 'Pause' : 'Play'} the preview of ${tile.title}`}
              data-held={held ? '' : undefined}
              {...event('clip', { card: tile.id, action: playing ? 'pause' : 'play', via: 'tile' })}
              className="work-grid-pause pointer-events-auto absolute bottom-3 right-3 inline-flex size-8 items-center justify-center rounded-full bg-white/[0.94] text-foreground/80 shadow-[0_6px_18px_-8px_rgb(16_28_52/0.4)] ring-1 ring-foreground/10 transition-[background-color,color,transform] duration-200 ease-out after:absolute after:-inset-1.5 hover:bg-white hover:text-foreground active:scale-95"
            >
              {playing ? <Pause aria-hidden="true" className="size-3.5" /> : <Play aria-hidden="true" className="size-3.5 translate-x-px" />}
            </button>
          )}
        </div>
        <div ref={card} className="work-full-card rounded-[12px] bg-white/50 text-foreground">
          {/* The project's keywords, as white tags (app/globals.css, .work-full-tags). They are plain text: the whole
              tile is the one link, so they carry no event. The role is spelled out because Safari drops a list's role
              once its bullets are styled away. */}
          <ul id={`${id}-tags`} role="list" aria-label="Keywords" className="work-full-tags font-sans font-semibold text-foreground">
            {tile.keywords.map((word) => (
              <li key={word}>{word}</li>
            ))}
          </ul>
          {/* The company, the title she held and the years, parted by dots; a part that starts a line drops its dot
              (app/globals.css, .work-full-facts). The quieter text is the ink lightened, not the site's grey: on the
              half-white card over a tile's darker end the grey fell under 4.5:1 on a phone. */}
          <p id={`${id}-facts`} className="work-full-facts font-mono text-[11px] leading-5 tracking-[0.04em] text-foreground/75">
            <span>
              {[tile.company, tile.role, tile.note].map((part, i) => (
                <Fragment key={part}>
                  {i > 0 && ' '}
                  <span>
                    <span aria-hidden="true">·{' '}</span>
                    {part}
                  </span>
                </Fragment>
              ))}
            </span>
          </p>
          <p id={`${id}-name`} className="mt-1 font-heading text-[19px] font-semibold leading-[26px] tracking-[-0.2px]">
            {tile.title}
          </p>
          <p id={`${id}-line`} className="mt-2 font-sans text-[15px] leading-normal text-foreground/80">
            {tile.lead}
            <mark className="bg-transparent bg-[linear-gradient(transparent_58%,#fff_58%,#fff_94%,transparent_94%)] box-decoration-clone px-0.5 font-medium text-foreground">
              {tile.result}
            </mark>
            {tile.tail}
          </p>
          <p aria-hidden="true" className="mt-[14px] font-sans text-[14px] font-semibold text-accent-brand">
            Read the case study <span className="work-full-arrow inline-block">→</span>
          </p>
        </div>
      </motion.div>
      </div>
      <p id={`${id}-shows`} className="sr-only">
        {tile.shows}
      </p>
    </li>
  )
}

export function WorkFull() {
  const list = useRef<HTMLOListElement>(null)
  // The first tile ends where the first screen does: it is the window's height less what is above it (the name, the
  // tabs and the gap under them), so the tab opens on the whole of it. The tiles after it are the window's height.
  // The place is measured by layout (offsetTop), not on screen, so her walk over, which moves the tab, does not change it.
  useEffect(() => {
    const ol = list.current
    if (!ol) return
    const measure = () => {
      if (!ol.offsetHeight) return // the tab is closed
      let top = 0
      for (let el: HTMLElement | null = ol; el; el = el.offsetParent as HTMLElement | null) top += el.offsetTop
      ol.style.setProperty('--work-top', `${top}px`)
    }
    const ro = new ResizeObserver(measure)
    ro.observe(ol)
    const hero = document.getElementById('hero')
    if (hero) ro.observe(hero)
    return () => ro.disconnect()
  }, [])
  return (
    <section id="work" className="relative z-10 scroll-mt-28 pt-8">
      <h2 className="sr-only">Design work</h2>
      {/* The cards sit in the header's column (its width and margins), so each starts and ends where the line under the
          tabs does; the page ends with the last of them. */}
      <ol ref={list} className="work-full mx-auto max-w-[85rem] px-6 md:px-10 lg:px-14">
        {WORK_FULL.map((tile, i) => (
          <Tile key={tile.id} tile={tile} first={i === 0} />
        ))}
      </ol>
    </section>
  )
}
