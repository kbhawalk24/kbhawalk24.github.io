'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { event } from '@/lib/analytics'
import { STORY_LINES, filmSrc } from '@/lib/intro-film'

// The story's first moment as a door into the story (2 Dec 2026), for the homepage with the work first
// (/overdrive/home-work). Her notes on its mockup: "i like option 5 but with no border for the story playing on left",
// and, of the finished picture, "no build this as option". So it stands on the page's own ground with no tile round
// it: the story's first caption card on its two lines, her waving under it on the ruled floor, and a Play button hung
// from the card. It is the film's own drawing, live (the film's poster mode, private/films/intro-stage/main.js): the
// card flies in, she waves for a few seconds and then stands, and waves again when the button is pointed at. The story
// itself never plays here; the button opens it full screen (she rejected a story in a side frame on 1 Dec 2026).
//
// The film's frame runs from the window's left edge, so the floor does, to a little past the column, for the card's
// shadow. The page tells the film which part of the frame is the column and where the floor line goes, and the film
// fits the card across the column. Nothing in the frame takes a click: the stage around it and the button do.

/** From the stage's foot up to the floor line: the ruler's ticks under the line end at the foot. */
const FLOOR = 22
/** How far the frame runs up past the stage's top, where its two lines fade out under the header. */
const RISE = 18
/** The card's foot above the floor line, as a share of the column's width, until the film says where the card is. It
 *  is the film's own geometry (the first card is 617.76 units wide, and its foot 488.6 units above the floor). */
const CARD_FOOT = 0.7909

// Two masks, one above the other: everything over the floor, fading in from the top; and the floor's band, fading out
// at its right end.
const MASK = [
  'linear-gradient(180deg, transparent 6px, #000 96px)',
  'linear-gradient(90deg, #000 calc(100% - var(--door-past, 1.5rem) - 57px), transparent calc(100% - var(--door-past, 1.5rem) + 5px))',
].join(', ')
const MASK_SIZE = `100% calc(100% - ${FLOOR + 4}px), 100% ${FLOOR + 5}px`
const FADES: CSSProperties = {
  maskImage: MASK,
  WebkitMaskImage: MASK,
  maskSize: MASK_SIZE,
  WebkitMaskSize: MASK_SIZE,
  maskPosition: '0 0, 0 100%',
  WebkitMaskPosition: '0 0, 0 100%',
  maskRepeat: 'no-repeat',
  WebkitMaskRepeat: 'no-repeat',
}

export function StoryDoor({
  cards,
  label,
  onPlay,
}: {
  /** The look of the caption card: the film's own flag (cards=clean, cards=soft), or none for the film's card. */
  cards: 'clean' | 'soft' | ''
  label: string
  onPlay: () => void
}) {
  const stage = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const [foot, setFoot] = useState(CARD_FOOT)
  // The button shows once the card it hangs from has landed (the card takes most of a second to fly in), or after a
  // moment if the film is slow to come.
  const [hung, setHung] = useState(false)
  useEffect(() => {
    const send = (m: object) => frame.current?.contentWindow?.postMessage(m, window.location.origin)
    let raf = 0
    let sent = ''
    let landing = 0
    // Where the column and the floor line are in the film's frame, in CSS pixels.
    const measure = () => {
      raf = 0
      const s = stage.current
      const f = frame.current
      if (!s || !f) return
      const a = s.getBoundingClientRect()
      const b = f.getBoundingClientRect()
      if (a.width === 0 || b.width === 0) return // the tab is closed
      const x = a.left - b.left
      const floor = a.bottom - FLOOR - b.top
      const key = `${x.toFixed(1)}|${a.width.toFixed(1)}|${floor.toFixed(1)}`
      if (key === sent) return
      sent = key
      send({ film: 'frame', x, w: a.width, floor })
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(measure)
    }
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || !frame.current || e.source !== frame.current.contentWindow) return
      const d = e.data as { film?: string; card?: { y: number; h: number }; floor?: number } | null
      if (d?.film === 'ready') {
        sent = ''
        kick()
      } else if (d?.film === 'poster' && d.card && typeof d.floor === 'number') {
        const w = stage.current?.getBoundingClientRect().width ?? 0
        if (w > 0) setFoot((d.floor - d.card.y - d.card.h) / w)
        if (!landing) landing = window.setTimeout(() => setHung(true), 700)
      }
    }
    window.addEventListener('message', onMessage)
    window.addEventListener('resize', kick)
    // A tab switch shows or hides the stage without a resize; look again when it does.
    const seen = new ResizeObserver(kick)
    if (stage.current) seen.observe(stage.current)
    // The film may have loaded before this page could listen; asking makes it say so.
    send({ film: 'hello' })
    kick()
    const late = window.setTimeout(() => setHung(true), 2500)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(late)
      window.clearTimeout(landing)
      seen.disconnect()
      window.removeEventListener('message', onMessage)
      window.removeEventListener('resize', kick)
    }
  }, [])
  const wave = () => frame.current?.contentWindow?.postMessage({ film: 'wave' }, window.location.origin)
  return (
    // The drawing takes a click too, for a mouse; the button is the control a keyboard and a screen reader get.
    <div
      ref={stage}
      onClick={onPlay}
      onPointerEnter={wave}
      {...event('clip', { card: 'overview-story', action: 'play', via: 'stage' })}
      className="absolute inset-0 cursor-pointer"
    >
      {/* The frame. --door-bleed is how far the column is from the window's left edge, and --door-past how far the
          frame runs past the column's right edge; the page sets both. Its two lines dissolve upward, under the header,
          and the floor fades out just past the column, before the first project. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0"
        style={{
          top: -RISE,
          left: 'calc(-1 * var(--door-bleed, 1.5rem))',
          right: 'calc(-1 * var(--door-past, 1.5rem))',
          ...FADES,
        }}
      >
        <iframe
          ref={frame}
          src={filmSrc(`clear=1&poster=1${cards ? `&cards=${cards}` : ''}`)}
          title="A drawing of the story’s first moment"
          tabIndex={-1}
          onLoad={() => frame.current?.contentWindow?.postMessage({ film: 'hello' }, window.location.origin)}
          className="block size-full border-0"
        />
      </div>
      {/* The card's words, for a screen reader: the story's first sentence. */}
      <p className="sr-only">{STORY_LINES[0]}</p>
      {/* The door: a tag hung from the card on a short line, so it is on the first screen. */}
      <div
        className={`absolute left-[18px] flex flex-col items-center transition-opacity duration-300 ease-out ${hung ? 'opacity-100' : 'opacity-0'}`}
        style={{ top: `calc(100% - ${FLOOR + 1}px - ${(foot * 100).toFixed(3)}cqw)` }}
      >
        <span aria-hidden="true" className="block h-[27px] w-[1.5px] bg-[#141414]" />
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onPlay()
          }}
          onFocus={wave}
          {...event('clip', { card: 'overview-story', action: 'play', via: 'button' })}
          className="relative inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full bg-card pl-[15px] pr-4 font-sans text-sm font-semibold text-foreground shadow-[0_0_0_1px_rgb(23_21_28/0.08),0_10px_26px_-14px_rgb(23_21_28/0.35)] transition-[transform,box-shadow] duration-150 ease-out after:absolute after:-inset-1.5 hover:shadow-[0_0_0_1px_rgb(23_21_28/0.12),0_14px_28px_-14px_rgb(23_21_28/0.45)] active:scale-[0.97]"
        >
          <svg aria-hidden="true" width="9" height="10" viewBox="0 0 9 10" className="text-accent-brand">
            <path d="M0 0l9 5-9 5z" fill="currentColor" />
          </svg>
          {label}
        </button>
      </div>
    </div>
  )
}
