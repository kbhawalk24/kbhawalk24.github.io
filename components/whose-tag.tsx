import { WHOSE, type Whose } from '@/lib/pages/cs-types'

/** Whose result a figure is, in the page's micro label: My design in the site's blue, My team and Shared in grey. The
 *  catalog review's item 2 (14 Dec 2026): a reader could not tell whose a figure was until the table near the foot. */
export function WhoseTag({ whose }: { whose: Whose }) {
  return <span className={`cs-whose is-${whose}`}>{WHOSE[whose]}</span>
}
