import type { Metadata } from 'next'
import { CsPageLayout } from '@/components/cs-page'
import { COLLECTIONS_CS } from '@/lib/pages/collections-cs'
import { publishable } from '@/lib/pages/cs-types'

export const metadata: Metadata = {
  title: `${COLLECTIONS_CS.title} | Kanchi Bhawalkar`,
  description: COLLECTIONS_CS.description,
}

/**
 * The Collections case study (15 Dec 2026), her case study B in the rebuilt-catalog project, as a page of its own
 * beside the data agent's ("keep these two separate"): lib/pages/collections-cs.ts, in the format every case study
 * shares, with the timeline down the left.
 */
export default function Page() {
  return <CsPageLayout page={publishable(COLLECTIONS_CS)} timeline />
}
