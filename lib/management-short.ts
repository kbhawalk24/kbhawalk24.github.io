// The Management tab with fewer words: an option on the local site only (14 Dec 2026), shown with the blueprint drawings
// (components/management/how-i-manage-blueprint.tsx). Of four ways to cut its reading she picked C, each paragraph's
// point in ink and the rest in grey, then asked for "c but less words": each paragraph keeps the sentences that carry
// its facts, by cuts and joins of the tab's own sentences in HOW_I_MANAGE (lib/home-content.ts). Copied from the
// mockup that she saw (private/mockups/management-lemo/source/short.js). Only the local switch reads this file.

/** A paragraph's shorter version, found by the words it starts with ([[ and ]] left out); null leaves it out. */
export const SHORT: Record<string, string | null> = {
  "From August 2024 to July 2026": "From August 2024 to July 2026 I led product design for Intuit’s enterprise data platform, where people at the company produce, certify, find and get access to its data. I managed three designers directly and two more indirectly, working with sixteen product managers.",
  "Every designer who reported": "[[Every designer who reported to me was promoted.]] The platform’s wider design group, which included my team, shipped [[24 launches]] from 2024 to 2026, and its work contributed to two results shared with many other teams: the share of the company’s data certified as clean, at three or more of the five levels of its clean-data standard, grew [[from under 1% to 80%]] by November 2025, and the most severe data incidents during tax season fell [[from 17 to 0]] in tax year 2025.",
  "I became the design manager": "I became the design manager for Intuit’s data platform in August 2024, after three years as the founding designer of its data catalog. The product management team had grown quickly to sixteen people, and the design team had not grown with it.",
  "I replaced case-by-case": "I replaced case-by-case coordination with a few fixed routines, starting with intake. Every design request went into one tracker that every product manager could see, so priority and staffing were weighed in the open.",
  "Each designer owned several": "Each designer owned several product areas: the designer for data access also led instrumentation, and shipped six launches for access in ten months.",
  "Technical users rarely sit": "Technical users rarely sit for repeated interviews, so I had the team pool six months of research into one searchable research base: user visits, eight surveys and the questions people asked in Slack help channels, 2,890 tagged notes in all.",
  "That evidence put two features": "That evidence put two features on the roadmap that had not been on it: Query insights, a view of the queries other people run against a table, and Collections, a person’s saved working set of data. Both shipped in 2025.",
  "With seven product areas": "With seven product areas and three designers, I had to settle the open questions early. So I moved my own time into the early meetings where product managers and engineers frame a problem, before a specification exists, and I wrote the strategy the designers worked from: the design strategy for access to data and the rules for the data agent, an AI assistant inside Cursor and Claude that answers questions about the company’s data.",
  "I kept designing as well.": "I kept designing as well. My design for table search in Search 2.0, the rebuild of search in Intuit’s data catalog, shipped in November 2024 across 320,000 tables.",
  "Twenty sessions I had led": "Twenty sessions I had led in April 2024 showed that three in four searches go back to data the person already knows: a working set of ten to fifteen vetted tables kept in spreadsheets and Slack bookmarks. A way to save that set was not on the roadmap, and engineering was sceptical of one.",
  "I used the research base": "I used the research base to argue for it, and Collections went onto the roadmap. Designers on my team shipped it on August 7, 2025, and it became the first thing the data agent reads before it searches.",
  "A small team has to choose": "A small team has to choose the right problems, so I pushed the designers to check a problem before building and to measure the outcome after shipping. Before designing, they sized the problem with interviews, their own SQL against the platform’s logs, and funnels in Amplitude, a product analytics tool.",
  "I went first on new tools.": "I went first on new tools. I built coded prototypes with Claude, Cursor, v0 and Figma and used AI to synthesise research before I asked anyone else to, and every designer then adopted both.",
  "The redesign of lineage": "The redesign of lineage, the view of what feeds a table, shows these practices at work. A designer on my team tested seven concepts in a one-week sprint and found that a summary list helped people find the cause of a data incident faster than a graph did. On the same redesign a designer prototyped in code alongside the developers, and development took 90% less time.",
  "Internal infrastructure is funded": "Internal infrastructure is funded only when executives agree on the long-term architecture, so I wrote the decks that made the case. Data 3.0 was a multi-year vision for the data platform, presented to Intuit’s COO.",
  "For the engineering squads": null,
  "The people using the platform": "The people using the platform needed more than a release note. I started making a short AI-made video of what was new for each launch, and engineering later copied the format for its own launches.",
  "For a change to a workflow": "For a change to a workflow that is hard to explain in words, we made a walkthrough video before it arrived, as when the tools for requesting access to data were merged into one.",
  "I asked the designers to make": "I asked the designers to make the case for their own work as well. I wrote one six-slide format for a promotion case, and each of them used it. Every designer who reported to me was promoted.",
  "Arguing against low-return": "Arguing against low-return work earned trust with engineering, but some of those debates ran long enough to slow decisions. I learned when to hold the line on the evidence and when to disagree and commit.",
  "I also learned when to walk": "I also learned when to walk away. I pushed for search that returns individual columns as well as tables, and engineering vetoed it. Accepting that early kept the team on work it could ship.",
}

/** Four captions, shorter, found the same way. */
export const SHORT_CAPTIONS: Record<string, string> = {
  "The shared research base in 2026": "The shared research base in 2026, kept in Marvin, a research repository tool.",
  "The agent rules I wrote": "The agent rules I wrote: the ground rules in my design brief for AI chat in the data catalog.",
  "The strategy document I wrote": "The strategy document I wrote for the next version of Collections.",
  "A slide from the walkthrough deck": "A slide from the walkthrough deck for a change to how access to data is granted.",
}

/** The figures each paragraph highlights, as the tab's opening highlights its outcomes. */
export const FIGURES: readonly string[] = [
  "six launches for access in ten months",
  "2,890 tagged notes",
  "Both shipped in 2025",
  "320,000 tables",
  "August 7, 2025",
  "three in four searches",
  "development took 90% less time",
  "from about 4 hours to minutes",
  "engineering later copied the format",
  "Every designer who reported to me was promoted",
]
