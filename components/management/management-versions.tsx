'use client'

import { useEffect } from 'react'

/** The Management tab's versions, switched from a menu at the bottom right, on the dev server only (14 Dec 2026), as
 *  the catalog case study's are (catalog-versions.tsx). Shown only while the tab is open, since a closed tab is hidden.
 *  The version shown is kept in the address (?mgmt=), with the tab's hash, and for the browser tab's session, since the
 *  homepage remounts the Management panel and drops the query whenever another tab is opened. A tool for her, never in
 *  production HTML, so it sends no Umami event. */
const KEY = 'management-version'
// The live tab first, then the newest, as the catalog's menu lists them.
const VERSIONS = [
  { id: 'now', name: 'Now, as live' },
  { id: 'cartoon', name: '14 Dec: cartoon, no repeats' },
  { id: 'no-repeats', name: '14 Dec: blueprint, no repeats' },
  { id: 'blueprint', name: '14 Dec: blueprint, fewer words' },
]

export function ManagementVersions({ version, onPick }: { version: string; onPick: (v: string) => void }) {
  // Read after the first render, so the server's HTML and the browser's first render match. A version that comes from
  // the address is kept for the session too, so a direct link survives the homepage dropping the query on a tab change.
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get('mgmt') ?? window.sessionStorage.getItem(KEY)
    if (v && VERSIONS.some((x) => x.id === v)) {
      window.sessionStorage.setItem(KEY, v)
      onPick(v)
    }
  }, [onPick])

  const pick = (v: string) => {
    onPick(v)
    window.sessionStorage.setItem(KEY, v)
    const url = new URL(window.location.href)
    if (v === 'now') url.searchParams.delete('mgmt')
    else url.searchParams.set('mgmt', v)
    window.history.replaceState(window.history.state, '', url)
  }

  return (
    <label className="fixed bottom-4 right-4 z-[90] flex items-center gap-2 rounded-full bg-white py-1.5 pl-4 pr-2 text-[12px] text-[#5f5f5b] shadow-[0_2px_14px_rgb(20_20_20/0.14)] ring-1 ring-black/[6%]">
      Version
      <select
        value={version}
        onChange={(e) => pick(e.target.value)}
        className="max-w-[min(72vw,440px)] cursor-pointer rounded-full bg-transparent py-1 pl-1 pr-1 text-[13px] text-[#1e2738] outline-none focus-visible:ring-2 focus-visible:ring-[#1f4a8a]"
      >
        {VERSIONS.map((v) => (
          <option key={v.id} value={v.id}>
            {v.name}
          </option>
        ))}
      </select>
    </label>
  )
}
