import { useEffect, useState, type RefObject } from 'react'
import SIZES from './recording-sizes.json'

/** The copy of a recording to load for a picture drawn `drawn` device pixels wide (14 Dec 2026).
 *
 *  Chrome scales a video with plain bilinear filtering, so a file more than twice the size it is drawn at loses parts of
 *  its thin strokes. On her 34-inch screen (1x) the case studies' 3200-wide recordings are drawn 960 wide, and words in
 *  them broke up (her note over the catalog's opening: "not the greatest here"). Each recording therefore has copies
 *  960, 1600 and 1920 wide beside it (private/recordings/sizes.py, which writes recording-sizes.json), and a picture
 *  loads the largest one no more than twice as wide as it is drawn: the 1920 copy for a case study on a 1x screen or a
 *  phone, the 1600 copy for a Design work tile on a 1x screen, the full recording on a laptop. Compared close up on her
 *  screen's size, a copy drawn at half its width was the crispest, and a copy drawn one to one was softened by its
 *  compression. A recording with no copies loads as it is. */
export function recordingFor(src: string, drawn: number): string {
  const sizes = (SIZES as Record<string, number[]>)[src]
  if (!sizes || !(drawn > 0)) return src
  const full = sizes[sizes.length - 1]
  const fits = sizes.filter((s) => s <= 2 * drawn)
  const w = fits.length ? fits[fits.length - 1] : sizes[0]
  return w === full ? src : src.replace(/\.mp4$/, `-${w}.mp4`)
}

/** The copy for a picture, chosen the first time `ref` has a width on screen. A picture inside a closed tab (the homepage's
 *  Design work tiles before the tab opens) has none, so it waits until it is shown. Until then there is no file: nothing
 *  loads, and the poster shows. */
export function useRecordingFor(ref: RefObject<HTMLElement | null>, src: string): string | undefined {
  const [file, setFile] = useState<string>()
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      const w = el.getBoundingClientRect().width
      if (w > 0) {
        setFile(recordingFor(src, w * window.devicePixelRatio))
        ro.disconnect()
      }
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref, src])
  return file
}
