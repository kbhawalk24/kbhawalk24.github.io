/**
 * The 605 case study in the format of the Data Agent case study (components/cs-page.tsx), drafted on 13 Dec 2026 to
 * replace lib/pages/605-tv-analytics.ts. It follows her case study skill: the problem, five decisions, the result,
 * beyond the screen, and what was still missing. The 605 Platform is the deep dive (decisions 1 and 2); Indxr and
 * Impact, the other two products, have the decisions their sources support.
 *
 * Text marks: **bold**, [a link](/href), and {{a note for Kanchi}}. A note that is a paragraph of its own asks about a
 * sentence that stays; a note inside a sentence keeps that sentence off the live site until she answers it. Every
 * figure is from private/source-kit.md, private/resume-redline-v2.md, her 605 case study draft of 7 Oct 2026 (written
 * from her 2021 decks and her Indxr write-up) or the page this replaces; private/605-case-study/sources.md lists each
 * one. A line that only that draft supports carries a note, or is left out.
 *
 * Pictures: three are frames of her design file for the five-audience reports (Multiple Targets.fig), drawn from its
 * saved data by the scripts in private/605-case-study/tools/; one is a crop of a picture already on the site; the rest
 * are on the site now. The lead's poster is /work/605-tv-analytics/hero.jpg (a copy of hero-poster.jpg). The hero clip
 * sends `clip` with card 605-hero.
 */
import type { CsPage } from './cs-types'

export { publishable } from './cs-types'

const CS = '/work/605-tv-analytics/cs'

export const SIX05_CS: CsPage = {
  slug: '605-tv-analytics',
  href: '/work/605-tv-analytics',
  card: '605',
  title: 'Designing three TV analytics products at 605',
  description:
    'At 605, a TV measurement company, a report in its Platform covered one audience at a time, so comparing five audiences on four metrics took one to two hours by hand. As 605’s first design hire I led design for three analytics products, and in 2021 I redesigned the Platform’s reports to compare up to five audiences in one report.',
  kicker: 'Case study · Shipped',
  dek: 'At 605, which measured who watched which TV programs and ads, a report in its Platform covered one audience at a time, so comparing five audiences on four metrics took one to two hours by hand. As 605’s first design hire I led design for three analytics products from first concept to launch, and in 2021 I redesigned the Platform’s reports to compare up to five audiences in one report.',
  meta: [
    {
      label: 'My role',
      lines: [
        { text: 'Product designer, first design hire', note: 'Oct 2017 to Jun 2021' },
        { text: 'Led design for three products' },
        { text: 'Two products at once' },
      ],
    },
    {
      label: 'Team',
      lines: [
        { text: 'Engineers', note: 'about 20' },
        { text: 'Product managers', note: '5' },
        { text: 'Designers I brought on board', note: '2' },
      ],
    },
    {
      label: 'Timeline',
      lines: [
        { text: 'Indxr prototype tested', note: 'Feb 2019' },
        { text: 'Impact launched', note: '2020' },
        { text: 'Five-audience reports', note: '2021, in two months' },
      ],
    },
    {
      label: 'Status',
      lines: [{ text: 'Shipped' }, { text: 'Three products, first concept to launch' }],
    },
  ],
  media: { clips: '/work/605-tv-analytics', shots: '/work/605-tv-analytics' },
  shots: {},
  lead: {
    id: 'hero',
    label: 'The 605 Platform’s main dashboard',
    // The dashboard is a little taller than the prototype recordings, so its window takes its own shape and no edge of
    // it is cut. Since 14 Dec 2026 it is cut straight from her screen recording (Untitled.mov in her 605 design files,
    // 1728 by 1080 at 60 fps): the page below the browser's bars, 1728 by 984, where the clip before was the same
    // picture scaled down to 1440 by 820.
    frame: [1728, 984],
    caption:
      'The 605 Platform’s main dashboard in 2020: networks ranked by rating, household reach and viewing seconds, and time-shifted viewing, programs watched after they first aired.',
  },
  summary: [
    {
      label: 'The problem.',
      text: 'In the 605 Platform, a tool for building reports on TV viewing, a report covered one audience at a time. To compare audiences, researchers at TV networks ran it again for each one and combined the results by hand, and five audiences on four metrics took one to two hours.',
    },
    {
      label: 'What I did.',
      text: 'As 605’s first design hire I led design for three analytics products. For the Platform I asked researchers at two networks for real comparisons, found that nine in ten used two to five audiences, and redesigned its reports to compare up to five in one report, with colour meaning the audience whenever audiences are compared.',
    },
    {
      label: 'Why it matters.',
      text: 'The redesign shipped in two months for a client deadline, and its reports rendered in 1 to 1.5 minutes, where the first design’s would have taken 3 to 4. Pitches that used the new designs brought $2M in additional booked revenue from March 2021.',
    },
  ],
  blocks: [
    { kind: 'h2', id: 'the-problem', label: 'The problem · 2021', text: 'One audience per report', nav: 'The problem', year: '2021' },
    {
      kind: 'p',
      text: '605 measured who watched which TV programs and ads, by matching viewing data to the demographics of households. Its customers were advertisers and TV networks, among them AMC Networks and Discovery.',
    },
    {
      kind: 'p',
      text: 'The 605 Platform was its self-service tool for building reports on TV viewing, in plain terms a well-dressed SQL query builder. It measured reach, the number of households that watched, and viewing seconds, how long they watched. Media researchers at two networks used it, and so did business analysts at 605.',
    },
    {
      kind: 'p',
      text: 'A report covered one audience at a time, such as all households or the households that saw an ad. To compare audiences, researchers ran the report again for each one and combined the results by hand.',
    },
    {
      kind: 'p',
      text: 'I asked four researchers at AMC Networks to walk me through that workaround, and my manager studied five reports our own team had built the same way. Two audiences and two metrics took 30 minutes, and each extra audience or metric added 10 minutes or more. Five audiences and four metrics took one to two hours.',
    },

    {
      kind: 'h2',
      id: 'five-audiences',
      label: 'Decision 1 · 2021',
      text: 'Platform: up to five audiences in one chart',
      nav: 'Five audiences',
      year: '2021',
      result: { fig: '1 to 1.5 min', what: 'to render a report, where the first design’s would have taken 3 to 4' },
    },
    {
      kind: 'p',
      text: 'My first design supported 15 audiences in one report, the most we had seen in one comparison. Engineering said its charts would take 3 to 4 minutes to render, where they took 30 to 60 seconds then, and that the work would take 4 months. The client deadline was 2 months away.',
    },
    {
      kind: 'p',
      text: 'I went back to the researchers at both networks and asked for real examples. In 9 of 10 they compared two to five audiences, and fifteen appeared once.',
    },
    {
      kind: 'img',
      src: `${CS}/three-audiences.jpg`,
      w: 2592,
      h: 856,
      alt: 'A report in the 605 Platform: a column chart of reach for eight episodes, with three bars for each episode in purple, blue and orange, one for each audience named in the Target field above it.',
      caption:
        'My design for a report with three audiences in one chart: all households, and households that saw ads for the show Killing Eve on AMC or on BBC America, across the eight episodes of its third season. The figures are placeholders.',
    },
    {
      kind: 'chose',
      text: 'I chose five audiences over fifteen, because five covered nine in ten real comparisons, and fifteen would have taken twice the time we had.',
    },
    {
      kind: 'p',
      text: 'Search and filtering inside the report waited for a later release, since the export already had the data. The five-audience release shipped in two months, and its reports rendered in 1 to 1.5 minutes, where the fifteen-audience design would have taken 3 to 4.',
    },

    {
      kind: 'h2',
      id: 'colour-means-audience',
      label: 'Decision 2 · 2021',
      text: 'Platform: colour means the audience',
      nav: 'Colour',
      year: '2021',
      result: { fig: '2 charts', what: 'at once in the worst case, one for each metric' },
    },
    {
      kind: 'p',
      text: 'In my first design, colour meant the audience in one chart and the metric in the next, and users said it was confusing. Their examples also showed that whenever two metrics shared a chart, it had only one audience.',
    },
    {
      kind: 'p',
      text: 'So two metrics share a chart only when a report has one audience. With more than one, a second metric gets its own chart under the first, each colour is one audience in both, and nothing else in the charts is coloured. The worst case became two charts at once.',
    },
    {
      kind: 'img',
      src: `${CS}/second-metric.jpg`,
      w: 2588,
      h: 1054,
      alt: 'Two column charts, one above the other, for reach and for viewing seconds, each with the same three bars for each episode in purple, blue and orange, and one legend under both that names the three audiences.',
      caption:
        'My design for a report with a second metric: viewing seconds gets its own chart under reach, and each colour is still one audience in both. The figures are placeholders.',
    },
    {
      kind: 'chose',
      text: 'When a report compares audiences on two metrics, I chose a chart for each metric with colour for the audience, over my first design’s chart for each audience with colour for the metric, because colour that changed meaning from one chart to the next confused people.',
    },

    {
      kind: 'h2',
      id: 'indxr-attributes',
      label: 'Decision 3 · 2019',
      text: 'Indxr: 200 attributes over instant results',
      nav: 'Indxr: attributes',
      year: '2019',
    },
    {
      kind: 'p',
      text: 'Indxr, a second 605 product, let account executives and planners at TV networks build an audience from household attributes, such as whether there are children at home. It showed which networks and programs that audience watched, so they could decide where to air an ad. Before it, research teams pulled those rankings by hand, and each took between a day and two weeks.',
    },
    {
      kind: 'p',
      text: 'In February 2019 I tested its first prototype with five networks. All five wanted the tool. What interested them most was how finely they could filter, and they called the rankings by program invaluable.',
    },
    {
      kind: 'img',
      src: '/work/605-tv-analytics/indxr-iteration-note.png',
      w: 2838,
      h: 1546,
      alt: 'An Indxr prototype: a chart of an audience’s ages against the national footprint, a list of filters with a search box, and the filters applied, with five remarks in quotation marks beside the parts they refer to.',
      caption:
        'A prototype of Indxr with remarks from the five-network tests beside the parts they refer to: attributes hard to find in a long list, two data sources with the same attribute name, and an attribute with no definition.',
    },
    {
      kind: 'p',
      text: 'Engineering could return instant results for about 12 attributes, not 200. Users had told us a longer wait was fine if they got more filters, so we traded speed for more attributes. Two privacy rules shaped the design: no filtering on personal information, and no chart when an audience falls below 100 households.',
    },
    { kind: 'p', text: '{{Your Indxr write-up also says “more than 20 attributes for v1”. How many attributes did Indxr launch with?}}' },
    {
      kind: 'chose',
      text: 'I chose 200 attributes with a wait over instant results on about 12, because users had said a longer wait was fine if they got more filters. {{Was this your call? Your write-up says “we could compromise on speed” and does not say who decided.}}',
    },

    {
      kind: 'h2',
      id: 'indxr-sources',
      label: 'Decision 4 · 2019',
      text: 'Indxr: where each attribute comes from, on screen',
      nav: 'Indxr: sources',
      year: '2019',
    },
    {
      kind: 'p',
      text: 'More than half of every test session went to questions about where the data came from. Testers asked what an attribute meant, and what happens when attributes from two data sources share a name.',
    },
    {
      kind: 'p',
      text: 'In my design, picking an attribute shows its data source and a description of how its data is derived, under its values.',
    },
    {
      kind: 'img',
      src: `${CS}/indxr-attribute-details.jpg`,
      w: 2090,
      h: 1015,
      alt: 'Indxr’s Target Definition: a search box, attributes grouped under Demographic, Advanced Demographic, Lifestyle and Geographic, the attribute Presence of Children with its value Yes, and under it Attribute Details with a data source and a description.',
      caption:
        'My design for defining an audience in Indxr: an attribute found by search or in its group, and under its values its data source and how its data is derived. The source and description shown are placeholders.',
    },

    {
      kind: 'h2',
      id: 'impact-two-pages',
      label: 'Decision 5 · 2020',
      text: 'Impact: two pages in place of 32 reports',
      nav: 'Impact',
      year: '2020',
      result: { fig: '32 → 2', what: 'separate reports collapsed into two pages' },
    },
    {
      kind: 'p',
      text: 'Impact, the third product, did attribution: it measured whether people who saw an ad went on to watch the show. It compared households that saw the ad with a control group that did not, and reported lift, the difference between the two groups, with reach and frequency, how many households saw the ad and how often.',
    },
    {
      kind: 'p',
      text: 'Impact launched in 2020. I collapsed its 32 separate reports into two pages: an overview that reads from the headline figures down, and a breakdown of delivery and attribution.',
    },
    {
      kind: 'img',
      src: '/work/605-tv-analytics/impact-overview.png',
      w: 2880,
      h: 3022,
      alt: 'Impact’s Overview page: a table of conversion, lift, reach, impressions and frequency for one audience and overall, charts of reach by week and of frequency against conversion, and charts of converted households, exposed and unexposed.',
      caption:
        'My design for the first of Impact’s two pages: headline figures for one audience and overall, then delivery by week, then conversion, the households that acted on the ad, for those that saw it and those that did not. The figures are placeholders.',
    },

    {
      kind: 'h2',
      id: 'the-result',
      text: 'The result',
      year: 'From March 2021',
      result: { fig: '$2M', what: 'in additional booked revenue from pitches on the new designs' },
    },
    {
      kind: 'p',
      text: 'The five-audience reports shipped in two months, in time for the client deadline. Pitches that used the new designs brought $2M in additional booked revenue, the value of contracts signed, from March 2021.',
    },
    {
      kind: 'p',
      text: 'By April 2021 the Platform had over $20M in revenue and three networks as clients, since its launch in 2020. {{Your March and April 2021 decks and your resume give different revenue lines. Which one can you defend?}}',
    },

    { kind: 'h2', id: 'beyond-the-screen', text: 'Beyond the screen' },
    {
      kind: 'list',
      items: [
        '**Indxr’s parts were reused.** Its attribute search and its export went into the Platform, and its sign-in into every 605 product.',
        '**Two dashboards for 605’s own teams.** I helped redesign the dashboard that monitors the quality of incoming data, and I designed and partly built a reporting dashboard for the client team.',
        '**The design team grew.** I brought two more designers on board and led design on two products at once.',
        '**A design process.** I introduced a formal product design process and ran the weekly design meeting. {{Only your 605 draft of 7 Oct says this, not your resume or the source kit. Is it right?}}',
        '**One palette served all three products.** I designed its five colours, used in the same order from one audience to five and checked against eight kinds of colour blindness. I also introduced a typeface with tabular figures, so numbers line up in columns.',
      ],
    },
    {
      kind: 'img',
      src: `${CS}/colour-order.jpg`,
      w: 2670,
      h: 1180,
      alt: 'A page titled Accessible color palette for visualization: five swatches, Dark Purple, Light Blue, Light Orange, Dark Red and Dark Green, then the colours used for groups of one to five bars, in the same order each time.',
      caption: 'From my design file for the five-audience reports: the palette, and the order its colours are used in, from one audience to five.',
    },

    { kind: 'h2', id: 'what-was-still-missing', text: 'What was still missing' },
    {
      kind: 'list',
      items: [
        'More than five audiences in one report, and search and filtering inside a report, were not in the first release.',
        'Indxr launched with one client, though all five networks in the test wanted it.',
        'Impact launched with a chart type that users could not read. By the time I designed its replacement, after launch, it had caused about 8 bugs, each costing around 2 days of engineering.',
      ],
    },
    { kind: 'p', text: '**Looking back.** {{One or two lines.}}' },
  ],
  next: {
    small: 'Next · Case study',
    title: 'Rebuilding search in Intuit’s data catalog',
    text: 'In 2024 a search in Intuit’s data catalog returned row after row with the same name and nothing to tell them apart. I led the research for the rebuild, Search 2.0, and wrote its specification.',
    href: '/work/search-2',
  },
}
