'use client'

/**
 * The figures of the data agent and Collections case studies (15 Dec 2026), drawn by her own code from the
 * rebuilt-catalog project (~/Desktop/Rebuilding DDE/public/case-study/illos and loops), copied whole to
 * public/work/cs-figures/ so each figure is the one her page shows.
 *
 * A keynote figure (CsKeynote) is static HTML her illos.js writes. It is mounted in a shadow root with her stylesheet,
 * because her class names (.kn and the rest) are also this site's, with different rules. A loop (CsLoop) is a canvas
 * her loop modules draw on; it plays only while it is on screen, and a reader who prefers reduced motion sees its
 * finished frame. Neither has anything to press, so neither carries an event.
 */

import { useEffect, useRef } from 'react'

const BASE = '/work/cs-figures'
/** The copies' version: change it when the files in public/work/cs-figures change, so a browser loads the new ones. */
const V = '2'

type Mount = (root: HTMLElement) => void
declare global {
  interface Window {
    __csIllos?: Record<string, Mount>
  }
}

let illos: Promise<Record<string, Mount>> | undefined
function loadIllos() {
  illos ??= new Promise((resolve, reject) => {
    if (window.__csIllos) return resolve(window.__csIllos)
    const s = document.createElement('script')
    s.src = `${BASE}/illos.js?v=${V}`
    s.onload = () => (window.__csIllos ? resolve(window.__csIllos) : reject(new Error('illos')))
    s.onerror = () => reject(new Error('illos'))
    document.head.appendChild(s)
  })
  return illos
}

export function CsKeynote({ id, label }: { id: string; label: string }) {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = host.current
    if (!el || el.shadowRoot) return
    const root = el.attachShadow({ mode: 'open' })
    const css = document.createElement('link')
    css.rel = 'stylesheet'
    css.href = `${BASE}/illos.css?v=${V}`
    const fig = document.createElement('figure')
    fig.dataset.illo = id
    // Her stylesheet sets the stage's faces by name; here they are the site's own.
    const faces = document.createElement('style')
    faces.textContent = '.kn{--sans:var(--font-mulish),system-ui,sans-serif;--tight:var(--font-mulish),system-ui,sans-serif;--mono:var(--font-plex-mono),ui-monospace,Menlo,monospace}'
    root.append(css, faces, fig)
    loadIllos()
      .then((m) => m[id]?.(fig))
      .catch(() => {})
  }, [id])
  return <div ref={host} className="cs-embed" role="group" aria-label={label} data-screen="" />
}

// The module's address is built at run time, so the bundler leaves it alone: the loops are plain files in public/.
const load = new Function('u', 'return import(u)') as (u: string) => Promise<{ render: (g: CanvasRenderingContext2D, t: number, w: number, h: number) => void; DUR: number; POSTER?: number }>
const W = 1200
const H = 676

export function CsLoop({ id, caption }: { id: string; caption: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = canvas.current
    const g = cv?.getContext('2d')
    if (!cv || !g) return
    let stop = () => {}
    let gone = false
    load(`${BASE}/loops/loops/${id}.js?v=${V}`)
      .then((loop) => {
        if (gone) return
        const draw = (t: number) => {
          g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0)
          loop.render(g, t, W, H)
        }
        draw(loop.POSTER ?? loop.DUR * 0.88)
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
        let on = false
        let t0 = 0
        let raf = 0
        const tick = (now: number) => {
          if (!on) return
          draw(((now - t0) / 1000) % loop.DUR)
          raf = requestAnimationFrame(tick)
        }
        const io = new IntersectionObserver(
          ([e]) => {
            on = e.isIntersecting
            cancelAnimationFrame(raf)
            if (on) {
              t0 = performance.now()
              raf = requestAnimationFrame(tick)
            }
          },
          { threshold: 0.35 },
        )
        io.observe(cv)
        stop = () => {
          on = false
          cancelAnimationFrame(raf)
          io.disconnect()
        }
      })
      .catch(() => {})
    return () => {
      gone = true
      stop()
    }
  }, [id])
  return (
    <figure className="cs-fig cs-loop">
      <canvas ref={canvas} width={2400} height={1352} role="img" aria-label={caption} />
      <figcaption>{caption}</figcaption>
    </figure>
  )
}
