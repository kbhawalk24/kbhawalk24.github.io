import type { Metadata } from 'next'
import { CsPageLayout } from '@/components/cs-page'
import { AGENT_CS } from '@/lib/pages/agent-cs'
import { publishable } from '@/lib/pages/cs-types'

export const metadata: Metadata = {
  title: `${AGENT_CS.title} | Kanchi Bhawalkar`,
  description: AGENT_CS.description,
}

/**
 * The data agent case study, her page of 15 Dec 2026 in the rebuilt-catalog project ("remove the current data agent
 * case study and keep these two separate"): lib/pages/agent-cs.ts, in the format every case study shares, with the
 * timeline down the left. Collections is its own page, /work/collections. The page of 13 Dec, "From a chat assistant to
 * a data agent", was replaced in that file. The one before that, "The evolution of the data agent at Intuit over three
 * years", is kept whole in lib/pages/agentic-discovery.ts; to bring it back:
 *
 *   import { ShortPageLayout } from '@/components/short-page'
 *   import { AGENTIC_DISCOVERY } from '@/lib/pages/agentic-discovery'
 *   return <ShortPageLayout page={AGENTIC_DISCOVERY} />
 */
export default function Page() {
  return <CsPageLayout page={publishable(AGENT_CS)} timeline />
}
