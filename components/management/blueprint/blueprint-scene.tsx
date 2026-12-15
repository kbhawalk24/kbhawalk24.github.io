'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { SCENES, duration, paint, ratio, ready } from './scenes.js'

/** One of the Management tab's blueprint drawings (scenes.js), live on a canvas on the page's own ground: the local
 *  option of 14 Dec 2026 only. From a column 960px wide the drawing is one sheet; narrower, its three figures are
 *  panels, two to a row and then one, so its words stay about the size of the tab's captions. A drawing with no panels
 *  (the opening's seven areas) gives way to `fallback` there. Each sheet or panel drafts itself once, the first time
 *  most of it is in view, then holds; under reduced motion it is drawn finished. */
export type SceneId = keyof typeof SCENES
type Id = SceneId
const FULL = 960
const MIN = 320
const GAP = 16

export function BlueprintScene({ id, fallback }: { id: Id; fallback?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(0)
  const [ok, setOk] = useState(false)

  useEffect(() => {
    let live = true
    ready().then(() => live && setOk(true))
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.floor(e.contentRect.width)))
    ro.observe(el)
    return () => {
      live = false
      ro.disconnect()
    }
  }, [])

  const S = SCENES[id]
  const panels: readonly number[] | null = S.panels
  const full = w >= FULL
  const drawn = w > 0 && (full || !!panels)
  const cols = w >= MIN * 2 + GAP ? 2 : 1
  const pw = Math.floor((w - GAP * (cols - 1)) / cols)

  return (
    <div ref={box} role={drawn ? 'img' : undefined} aria-label={drawn ? S.label : undefined}>
      {w === 0 ? null : full ? (
        <Sheet key="full" id={id} panel={-1} width={w} ok={ok} />
      ) : panels ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'flex-end', gap: GAP }}>
          {panels.map((_, i) => (
            <Sheet key={i} id={id} panel={i} width={pw} ok={ok} />
          ))}
        </div>
      ) : (
        fallback
      )}
    </div>
  )
}

function Sheet({ id, panel, width, ok }: { id: Id; panel: number; width: number; ok: boolean }) {
  const cv = useRef<HTMLCanvasElement>(null)
  const st = useRef({ t0: -1, done: false, raf: 0 })
  const height = Math.round(width * ratio(id, panel))
  const panels: readonly number[] | null = SCENES[id].panels
  const start = panel >= 0 && panels ? panels[panel] : 0

  // The frame for now: the panel's own start before it plays, then its clock, then the finished drawing.
  const draw = useRef(() => {})
  draw.current = () => {
    const c = cv.current
    if (!c || !c.width || !ok) return
    const s = st.current
    let t = s.done ? 99 : s.t0 < 0 ? start : start + (performance.now() - s.t0) / 1000
    if (t >= duration(id)) {
      s.done = true
      t = 99
    }
    paint(c, id, t, panel)
  }

  // Sized to the screen's pixels, and drawn again whenever its size changes.
  useEffect(() => {
    const c = cv.current
    if (!c) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    c.width = Math.round(width * dpr)
    c.height = Math.round(height * dpr)
    draw.current()
  }, [width, height, ok])

  // Played once, the first time a third of it is in view.
  useEffect(() => {
    const c = cv.current
    const s = st.current
    if (!ok || !c || s.done || s.t0 >= 0) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const io = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.intersectionRatio >= 0.35)) return
        io.disconnect()
        if (reduce) {
          s.done = true
          draw.current()
          return
        }
        s.t0 = performance.now()
        const tick = () => {
          draw.current()
          if (!s.done) s.raf = requestAnimationFrame(tick)
        }
        tick()
      },
      { threshold: [0.35] },
    )
    io.observe(c)
    return () => {
      io.disconnect()
      cancelAnimationFrame(s.raf)
    }
  }, [ok])

  return <canvas ref={cv} aria-hidden="true" style={{ display: 'block', width, height }} />
}
