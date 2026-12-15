'use client'

import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { event } from '@/lib/analytics'
import { tintPanel } from '@/lib/tint'
import { cn } from '@/lib/utils'
import { useRecordingFor } from '@/lib/recordings'
import type { PageClip } from '@/lib/pages/question-page'

// A clip of the prototype beside the decision it shows (9 Dec 2026, the redone catalog case study).
//
// A page has a dozen of these, two or three on screen at once, so only one plays at a time: of the clips at least half
// on screen, the one nearest the middle of the window, which is the one beside the paragraph being read. The others
// hold their frame. A clip the reader starts by hand keeps its turn while it is on screen, and one they pause stays
// paused until they press Play. Nothing loads until a clip first plays: the poster is an ordinary lazy image with the
// video laid over it, shown once it has a frame.
//
// Under reduced motion nothing plays by itself; each clip is its poster with a Play button. A clip marked 'ask' is
// too long to loop (the 43 second onboarding request): it waits for Play, plays once and offers Replay.
//
// The clip is as large as its column allows (her note on the first build: "we need to make the images larger"): a
// thin panel in the prototype's colour, and on a phone the panel runs to both edges of the screen. The page's hero is
// the same player with a line under it; a decision's clip has no caption, since its words are beside it.

type Slot = { el: HTMLElement; turn: (on: boolean) => void }

const slots = new Set<Slot>()
/** The clip the reader started by hand, if any: it keeps the turn while at least half of it is on screen. */
let held: Slot | null = null
let frame = 0

function place(el: HTMLElement) {
  const r = el.getBoundingClientRect()
  if (r.height <= 0) return { part: 0, off: Infinity }
  const h = window.innerHeight
  return { part: (Math.min(r.bottom, h) - Math.max(r.top, 0)) / r.height, off: Math.abs((r.top + r.bottom) / 2 - h / 2) }
}

function choose() {
  frame = 0
  let best: Slot | null = null
  if (held && slots.has(held) && place(held.el).part >= 0.5) best = held
  else held = null
  if (!best) {
    let near = Infinity
    for (const s of slots) {
      const p = place(s.el)
      if (p.part >= 0.5 && p.off < near) {
        best = s
        near = p.off
      }
    }
  }
  for (const s of slots) s.turn(s === best)
}

function ask() {
  if (!frame) frame = requestAnimationFrame(choose)
}

function join(slot: Slot) {
  if (slots.size === 0) {
    window.addEventListener('scroll', ask, { passive: true })
    window.addEventListener('resize', ask)
  }
  slots.add(slot)
  ask()
  return () => {
    slots.delete(slot)
    if (held === slot) held = null
    if (slots.size === 0) {
      window.removeEventListener('scroll', ask)
      window.removeEventListener('resize', ask)
    } else ask()
  }
}

const BUTTON =
  'absolute inline-flex items-center justify-center rounded-full bg-foreground/80 text-background shadow-soft transition-[background-color,scale] duration-200 ease-out hover:bg-foreground active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-brand focus-visible:ring-offset-2'

export function DecisionClip({
  clip,
  base,
  card,
  label,
  tint,
  eager = false,
  className,
}: {
  clip: PageClip
  /** The folder the clip and its poster are in. */
  base: string
  /** The `card` this clip's button reports to analytics. */
  card: string
  /** What the clip is of, for the button's name. */
  label: string
  tint: string
  /** The poster is on the first screen, so it loads with the page. */
  eager?: boolean
  className?: string
}) {
  const box = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const slot = useRef<Slot | null>(null)
  // What the reader last asked of this clip, if anything.
  const wish = useRef<'play' | 'pause' | null>(null)
  const reduce = useReducedMotion()
  const [playing, setPlaying] = useState(false)
  const [shown, setShown] = useState(false)
  const [ended, setEnded] = useState(false)
  const [failed, setFailed] = useState(false)
  const waits = clip.play === 'ask'
  // A still is its poster alone. A clip with copies at several widths loads the one that suits this screen, chosen
  // once the clip has a width (14 Dec 2026); until then it has no video, and the turn goes round again once it does.
  const still = clip.play === 'still'
  const mp4 = `${base}/${clip.name}.mp4`
  const fitted = useRecordingFor(box, mp4)
  const src = clip.sized ? fitted : mp4
  useEffect(() => {
    if (clip.sized && src) ask()
  }, [clip.sized, src])

  useEffect(() => {
    const el = box.current
    if (!el) return
    const s: Slot = {
      el,
      turn(on) {
        const v = video.current
        if (!v) return
        if (!on) {
          if (!v.paused) {
            v.pause()
            // A clip that only plays when asked goes back to waiting once it has been scrolled away from.
            if (waits || reduce) wish.current = null
          }
          return
        }
        if (wish.current === 'pause' || v.ended || !v.paused) return
        if (wish.current === 'play' || (!waits && !reduce)) v.play().catch(() => {})
      },
    }
    slot.current = s
    const leave = join(s)
    return () => {
      leave()
      slot.current = null
    }
  }, [waits, reduce])

  function press() {
    const v = video.current
    if (!v) return
    if (!v.paused) {
      wish.current = 'pause'
      v.pause()
      return
    }
    wish.current = 'play'
    if (v.ended) v.currentTime = 0
    setEnded(false)
    held = slot.current
    v.play().catch(() => {})
    ask()
  }

  function finish() {
    // Only a clip that does not loop ends: it goes back to its poster, which is the frame its caption describes.
    wish.current = null
    if (held === slot.current) held = null
    setEnded(true)
    setShown(false)
    ask()
  }

  // The clip that waits has its button in the middle until it has been started, and again once it has ended.
  const middle = waits && !playing && (ended || !shown)

  return (
    <figure className={className}>
      <div className="-mx-6 p-2 sm:mx-0 sm:rounded-[16px] sm:p-3 lg:p-4" style={tintPanel(tint)}>
        <div ref={box} className="relative overflow-hidden rounded-[6px] bg-card shadow-[0_24px_48px_-16px_rgb(20_20_20/0.28)] ring-1 ring-foreground/10 sm:rounded-[8px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${base}/${clip.name}.jpg`}
            width={clip.width ?? 1600}
            height={clip.height ?? 872}
            alt={clip.alt}
            loading={eager ? 'eager' : 'lazy'}
            fetchPriority={eager ? 'high' : undefined}
            decoding="async"
            className="block h-auto w-full"
          />
          {!failed && !still && src && (
            <video
              ref={video}
              src={src}
              muted
              playsInline
              loop={!waits}
              preload="none"
              disablePictureInPicture
              disableRemotePlayback
              aria-hidden="true"
              tabIndex={-1}
              onPlay={() => setPlaying(true)}
              onPlaying={() => setShown(true)}
              onPause={() => setPlaying(false)}
              onEnded={finish}
              onError={() => setFailed(true)}
              className={cn('absolute inset-0 size-full object-cover transition-opacity duration-200 ease-out', shown ? 'opacity-100' : 'opacity-0')}
            />
          )}
          {!failed &&
            !still &&
            (middle ? (
              <button
                type="button"
                onClick={press}
                aria-label={`${ended ? 'Replay' : 'Play'} the clip: ${label}`}
                {...event('clip', { card, action: ended ? 'replay' : 'play' })}
                className={cn(BUTTON, 'left-1/2 top-1/2 size-[60px] -translate-x-1/2 -translate-y-1/2')}
              >
                {ended ? <RotateCcw className="size-6" aria-hidden="true" /> : <Play className="size-6 translate-x-0.5" aria-hidden="true" />}
              </button>
            ) : (
              <button
                type="button"
                onClick={press}
                aria-label={`${playing ? 'Pause' : 'Play'} the clip: ${label}`}
                {...event('clip', { card, action: playing ? 'pause' : 'play' })}
                className={cn(BUTTON, 'bottom-2.5 right-2.5 size-11')}
              >
                {playing ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4 translate-x-px" aria-hidden="true" />}
              </button>
            ))}
        </div>
      </div>
      {clip.caption && <figcaption className="px-0.5 pt-3 text-pretty font-sans text-sm leading-relaxed text-muted-foreground">{clip.caption}</figcaption>}
    </figure>
  )
}
