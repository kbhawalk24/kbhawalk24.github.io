'use client'

import { Fragment, useEffect, useState, type ReactNode } from 'react'

/** The versions of the data catalog case study, with a dropdown to switch between them, on the dev server only
 *  (14 Dec 2026). Her words: "i need to see all previous major iterations of this page, somehow its lost quality with
 *  every change I have tried to make, add them as versions I can look at from a dropbox please", then "this is for the
 *  data catalog page". The route renders this only when NODE_ENV is not production, so a production build has the
 *  current version alone and none of the older words reach the live site. The version shown is kept in the address
 *  (?v=), so a reload stays on it. */
export type CatalogVersion = { id: string; when: string; name: string }

export function CatalogVersions({ versions, pages }: { versions: CatalogVersion[]; pages: Record<string, ReactNode> }) {
  const current = versions[0].id
  const [id, setId] = useState(current)

  // Read after the first render, so the server's HTML and the browser's first render match.
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get('v')
    if (v && v in pages) setId(v)
  }, [pages])

  const pick = (v: string) => {
    setId(v)
    const url = new URL(window.location.href)
    if (v === current) url.searchParams.delete('v')
    else url.searchParams.set('v', v)
    url.hash = ''
    window.history.replaceState(window.history.state, '', url)
    window.scrollTo(0, 0)
  }

  return (
    <>
      <Fragment key={id}>{pages[id]}</Fragment>
      <label className="fixed bottom-4 right-4 z-[90] flex items-center gap-2 rounded-full bg-white py-1.5 pl-4 pr-2 text-[12px] text-[#5f5f5b] shadow-[0_2px_14px_rgb(20_20_20/0.14)] ring-1 ring-black/[6%]">
        Version
        <select
          value={id}
          onChange={(e) => pick(e.target.value)}
          className="max-w-[min(72vw,440px)] cursor-pointer rounded-full bg-transparent py-1 pl-1 pr-1 text-[13px] text-[#1e2738] outline-none focus-visible:ring-2 focus-visible:ring-[#1f4a8a]"
        >
          {versions.map((v) => (
            <option key={v.id} value={v.id}>
              {v.when}: {v.name}
            </option>
          ))}
        </select>
      </label>
    </>
  )
}
