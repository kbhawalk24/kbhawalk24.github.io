'use client'

import { useEffect, useRef, useState } from 'react'
import { LABELS, boxes, duration, paint, ready, size, starts } from './scenes.js'

/** One of the Management tab's cartoon pictures (scenes.js), live on a canvas on the page's own ground: the local option
 *  of 14 Dec 2026 only. From a column 960px wide the picture is one sheet, as the mockups were. Narrower, it splits into
 *  its groups, one panel each: two to a row while its words stay at half their size or more, otherwise one to a row with
 *  her a little smaller and nearer her work. Panels in a row stand on one floor line. Each sheet or panel builds itself
 *  once, the first time a third of it is in view, then holds; under reduced motion it is drawn finished. */
export type CartoonId = keyof typeof LABELS
type Mode = 'sheet' | 'two' | 'one'
type Panel = { i: number; w: number; h: number; foot: number }

const FULL = 960
const GAP = 16
const KMAX = 0.62   // the largest a panel is drawn: its words then about 15px
const KTWO = 0.5    // two panels to a row only while their words stay at half their size or more

function layout(id: CartoonId, w: number): { mode: Mode; rows: Panel[][] } {
  if (w >= FULL) {
    const [u, h] = size(boxes(id, 'sheet').boxes[0])
    return { mode: 'sheet', rows: [[{ i: -1, w, h: Math.round((w * h) / u), foot: 0 }]] }
  }
  const two: number[][] = boxes(id, 'two').boxes
  const u = two.map((b) => b[2] - b[0])
  const k2 = Math.min((w - GAP) / (u[0] + u[1]), u[2] ? w / u[2] : Infinity, KMAX)
  if (k2 >= KTWO) {
    const foot = Math.max(...two.map((b) => b[3]))
    const make = (i: number): Panel => { const [pu, ph] = size(two[i], foot); return { i, w: Math.floor(pu * k2), h: Math.round(ph * k2), foot } }
    return { mode: 'two', rows: two.length > 2 ? [[make(0), make(1)], [make(2)]] : [[make(0), make(1)]] }
  }
  const one: number[][] = boxes(id, 'one').boxes
  const k1 = Math.min(KMAX, ...one.map((b) => w / (b[2] - b[0])))
  return { mode: 'one', rows: one.map((b, i) => { const [pu, ph] = size(b); return [{ i, w: Math.floor(pu * k1), h: Math.round(ph * k1), foot: 0 }] }) }
}

export function CartoonScene({ id }: { id: CartoonId }) {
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

  // the panels are cut where the drawing's ink is, which is measured once the fonts are in
  const view = ok && w > 0 ? layout(id, w) : null

  return (
    <div ref={box} role="img" aria-label={LABELS[id]} style={view ? undefined : { aspectRatio: '1920 / 602' }}>
      {view && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: GAP }}>
          {view.rows.map((row) => (
            <div key={row.map((p) => p.i).join()} style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: GAP }}>
              {row.map((p) => (
                <Sheet key={`${view.mode}-${p.i}`} id={id} mode={view.mode} panel={p} />
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function Sheet({ id, mode, panel }: { id: CartoonId; mode: Mode; panel: Panel }) {
  const cv = useRef<HTMLCanvasElement>(null)
  const st = useRef({ t0: -1, done: false, raf: 0 })
  const { i, w, h, foot } = panel
  const start = i >= 0 ? starts(id, mode)[i] : 0

  // the frame for now: the panel's own start before it plays, then its clock, then the finished picture
  const draw = useRef(() => {})
  draw.current = () => {
    const c = cv.current
    if (!c || !c.width) return
    const s = st.current
    let t = s.done ? 99 : s.t0 < 0 ? start : start + (performance.now() - s.t0) / 1000
    if (t >= duration(id, mode)) {
      s.done = true
      t = 99
    }
    paint(c, id, t, mode, i, foot)
  }

  // sized to the screen's pixels, and drawn again whenever its size changes
  useEffect(() => {
    const c = cv.current
    if (!c) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    c.width = Math.round(w * dpr)
    c.height = Math.round(h * dpr)
    draw.current()
  }, [w, h])

  // played once, the first time a third of it is in view
  useEffect(() => {
    const c = cv.current
    const s = st.current
    if (!c || s.done || s.t0 >= 0) return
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
  }, [])

  return <canvas ref={cv} aria-hidden="true" style={{ display: 'block', width: w, height: h }} />
}
