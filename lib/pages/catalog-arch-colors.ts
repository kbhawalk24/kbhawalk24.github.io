// The colours of the catalog's six layers, in a file of their own (17 Dec 2026): the components that draw them are
// client components, and importing the colours from lib/pages/catalog-arch.ts took that file's data into the page's
// scripts. catalog-arch.ts still exports them.

/** Each layer's line colour on the map of the evening of 14 Dec 2026 (`components/catalog-arch-map.tsx`): the site's
 *  blue, the prototypes' teal, purple and blue, ink and graphite, one a line. In this order, top to bottom, neighbouring
 *  lines stay apart in normal and colour-blind vision (the dataviz validator: worst neighbours 13.9 in deuteranopia,
 *  16.3 in normal vision), and each line carries its name as well. */
export const LAYER_COLOR: Record<string, string> = {
  'ways-in': '#1f4a8a',
  workflows: '#008481',
  trust: '#8745c6',
  organisation: '#1e2738',
  evidence: '#006bbe',
  data: '#5f5f5b',
}
