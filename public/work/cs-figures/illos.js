/* Case study illustrations, light keynote style. Each mounts on an element with data-illo="<name>".
   All data is fictional. Every illustration is static: the reader sees everything at once.
   linked() and the anatomy figure are kept only for the samples review page. */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const NARROW = matchMedia('(max-width: 900px)');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pad = (i) => String(i).padStart(2, '0');
  const GLYPH = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0l1.7 5.1L15 6.9l-5.3 1.8L8 14 6.3 8.7 1 6.9l5.3-1.8z"/></svg>';
  const PLAY = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.8v10.4a.6.6 0 0 0 .9.5l8.3-5.2a.6.6 0 0 0 0-1L3.9 1.3a.6.6 0 0 0-.9.5z"/></svg>';
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const sweep = (el) => { if (RM.matches || !el) return; el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); };

  // The stage: eyebrow on the left, controls on the right, body below.
  function stage(root, eyebrow, ctl = '', label = eyebrow) {
    root.classList.add('kn');
    root.setAttribute('role', 'group');
    root.setAttribute('aria-label', label);
    root.innerHTML = `<div class="kn-head"><p class="kn-eyebrow">${eyebrow}</p><div class="kn-ctl">${ctl}</div></div><div class="kn-body"></div>`;
    return root.querySelector('.kn-body');
  }
  const seg = (key, label, opts, cur) =>
    `<div class="kn-seg" role="group" aria-label="${label}">${opts.map(([v, t]) =>
      `<button type="button" data-${key}="${v}" aria-pressed="${v === cur}">${t}</button>`).join('')}</div>`;
  function onSeg(root, key, cb) {
    root.querySelectorAll(`[data-${key}]`).forEach((b) => b.addEventListener('click', () => {
      if (b.getAttribute('aria-pressed') === 'true') return;
      b.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      cb(b.dataset[key]);
    }));
  }
  // Hover, focus or tap any [data-p]: that number lights up everywhere in the stage, the rest step back.
  function linked(root) {
    const set = (n) => {
      root.classList.toggle('has-f', !!n);
      root.querySelectorAll('[data-p]').forEach((el) => el.classList.toggle('on', el.dataset.p === n));
      root._f = n;
    };
    root.addEventListener('pointerover', (e) => { const p = e.target.closest('[data-p]'); if (p && e.pointerType === 'mouse') set(p.dataset.p); });
    root.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') set(null); });
    root.addEventListener('focusin', (e) => { const p = e.target.closest('[data-p]'); if (p) set(p.dataset.p); });
    root.addEventListener('focusout', (e) => { if (!root.contains(e.relatedTarget)) set(null); });
    root.addEventListener('click', (e) => {
      const p = e.target.closest('[data-p]');
      if (p && e.pointerType !== 'mouse') set(root._f === p.dataset.p ? null : p.dataset.p);
    });
    return { set, again: () => set(root._f || null) };
  }


  /* ---------- A1. 726 questions ---------- */
  const QMIX = [
    [68, 494, 'What does this column or value mean?'],
    [16, 116, 'Where is the data for this?'],
    [6, 44, 'How do I join these?'],
    [4, 29, 'Can I get access?'],
    [4, 29, 'Is this right? Is it up to date?'],
    [2, 14, 'Why does this tool not work?'],
  ];

  /* ---------- A2. The option I cut ---------- */
  const LINES = {
    v1: [
      ['Question in', 'A person asks in plain words. Nothing else is known about them.'],
      ['Read the wording', 'The agent looks at the words for clues about who is asking.'],
      ['Guess the role', 'It picks analyst or engineer. It never asks, and never says which it picked.'],
      ['Shape the reply', 'Analysts get the answer first. Engineers get the tables first.'],
      ['Run the query', 'Access is checked only here, when the query runs.'],
    ],
    v2: [
      ['Question in', 'A person asks in plain words.'],
      ['Find the tables', 'The agent finds the tables, and the column that answers the question.'],
      ['Check access', 'One fact the agent can check, and the person can see: can they read these tables?'],
      ['Shape the card', 'Access: the answer first. No access: the query first, with the blocked table open.'],
      ['Show the card', 'One card, the same shape every time. Role only changes how much detail shows.'],
    ],
  };
  const ASK = { a: 'The query, to tune it.', e: 'Just the number.' };
  const RUN = {
    'v1-a': { tags: { 2: ['Guess: analyst', 'hidden from them'], 3: ['Answer first'], 4: ['Query failed: no access', 'found out at the end', 1] }, stop: 4, red: [], got: 'An error, after the query ran.' },
    'v1-e': { tags: { 2: ['Guess: engineer', 'hidden from them'], 3: ['Tables first'], 4: ['Ran'] }, red: [], got: 'Tables and SQL to read through.' },
    'v2-a': { tags: { 1: ['1 table'], 2: ['No access', 'a person has to approve', 1], 3: ['Query first'], 4: ['Owner and wait shown'] }, red: [3, 4], ok: 1, got: 'The query, plus who approves access and how long it takes.' },
    'v2-e': { tags: { 1: ['1 table'], 2: ['Has access'], 3: ['Answer first'], 4: ['Tables and signals shown'] }, red: [], ok: 1, got: 'The number, with the tables it came from.' },
  };

  /* ---------- A3. Anatomy of an answer ---------- */
  const PARTS = {
    yes: [
      ['Answer', '<p class="kn-big">18,420 filers</p><p class="kn-sub">linked a bank in the last 90 days, tax year 2025</p>'],
      ['Tables used', '<p class="kn-tbl">tax_dm.tax_filer_engagement_v2</p><p class="kn-col"><code>bank_link_added_90d</code>linked a bank in the last 90 days</p>'],
      ['Signals', '<ul class="kn-sig"><li><i></i><b>Access</b> granted</li><li><i></i><b>Quality</b> passing</li><li><i></i><b>Fresh</b> daily by 6:00 AM PT</li></ul>'],
      ['Closest past query', '<p class="kn-past">Engaged filers by channel, Priya Nair<span>Yours adds the bank link filter.</span></p>'],
      ['Next', '<div class="kn-chips"><span>Break down by channel</span><span>Compare to last year</span><span>Open the query</span></div>'],
    ],
    no: [
      ['Query', '<pre class="kn-sql">SELECT COUNT(DISTINCT filer_id) AS filers\nFROM tax_dm.tax_filer_engagement_v2\nWHERE tax_year = 2025\n  AND bank_link_added_90d = TRUE;</pre><div class="kn-block"><b>You don’t have access to tax_filer_engagement_v2.</b><br>Owner: Filer Insights. Usually approved in about 2 days.<br><span>Check access</span></div>'],
      ['Tables used', '<p class="kn-tbl">tax_dm.tax_filer_engagement_v2</p><p class="kn-col"><code>bank_link_added_90d</code>linked a bank in the last 90 days</p>'],
      ['Signals', '<ul class="kn-sig"><li><i class="no"></i><b>Access</b> none</li><li><i></i><b>Quality</b> passing</li><li><i></i><b>Fresh</b> daily by 6:00 AM PT</li></ul>'],
      ['Closest past query', '<p class="kn-past">Engaged filers by channel, Priya Nair<span>Yours adds the bank link filter.</span></p>'],
      ['Next', '<div class="kn-chips"><span>Request access</span><span>Copy the query</span></div>'],
    ],
  };
  const RULES = {
    yes: [
      ['The answer first', 'A long report was overload. The card opens with the number.', 'If it outputs this massive message, it’s like overload.'],
      ['The tables, always', 'Every answer names its tables and the column that answered it.', 'Which attribute did you use? Show me the tables.'],
      ['Three signals, never collapsed', 'Access, quality and freshness on every table. They replaced a star rating hidden at the bottom.', 'Is this right? Is it up to date?'],
      ['The closest past query', 'One or two queries others ran, with how each differs from yours.', 'The most valuable part.'],
      ['No dead ends', 'Every reply ends with something to do next.', null],
    ],
    no: [['The query first', 'Without access there is no answer to show. The query leads, and the blocked table opens with its owner and the wait.', 'Access was the slowest part of their work.']],
  };
  function anatomy(root) {
    let state = 'no';
    const body = stage(root, 'Anatomy of an answer', seg('s', 'The person asking', [['no', 'No access'], ['yes', 'Has access']], state));
    body.innerHTML = `<div class="kn-grid">
      <div class="kn-win" aria-label="The answer card"><div class="kn-bar">${GLYPH}Data Agent</div>
        <p class="kn-q">How many filers linked a bank in the last 90 days?</p><div class="kn-card"></div></div>
      <ol class="kn-rules" aria-label="Why each part is there"></ol></div>`;
    const card = body.querySelector('.kn-card'), rules = body.querySelector('.kn-rules');
    const L = linked(root);
    const render = (swap) => {
      card.innerHTML = PARTS[state].map(([l, h], i) => `<section class="kn-part" data-p="${i + 1}"><span class="kn-dot" aria-hidden="true">${pad(i + 1)}</span><p class="kn-lbl">${l}</p>${h}</section>`).join('');
      rules.innerHTML = RULES.yes.map((r, i) => (state === 'no' && RULES.no[i]) || r).map(([t, d, q], i) =>
        `<li><button type="button" class="kn-rule" data-p="${i + 1}"><span class="kn-n">${pad(i + 1)}</span><strong>${t}</strong><span>${d}</span>${q ? `<q>${q}</q>` : ''}</button></li>`).join('');
      if (swap) sweep(card);
      L.again();
    };
    onSeg(root, 's', (x) => { state = x; render(true); });
    render(false);
  }

  /* ---------- A4. Same rules, two places ---------- */
  const TWO_RULES = [
    ['The answer first', 'One card shape, every time.'],
    ['Name the tables and the column', 'Never an answer without its sources.'],
    ['Three signals on every table', 'Access, quality, freshness.'],
    ['The closest past query', 'Who ran it, and how yours differs.'],
    ['Never a dead end', 'End with something to do next.'],
  ];

  /* ---------- A5. The evaluation ---------- */
  const SETS = [['Finding one table', .56, 1], ['Finding tables by meaning', .57, .56], ['Real user questions', .62, .81], ['Finding attributes', .59, .88]];
  const STATS = [['Right table ranked first', '0.24', '0.53'], ['Factual accuracy', '0.56', '0.78'], ['Average time to answer', '44.5 s', '83.7 s']];

  /* ---------- B1. Who acts ---------- */
  const TIERS = [
    ['person', 'A person', 'Approves access. Confirms what a value means.'],
    ['you', 'The agent, with you', 'Asks you before it requests access or sends a message.'],
    ['alone', 'The agent alone', 'Answers, shows proof, and finishes a thread you already started.'],
  ];
  const SITS = [
    ['The table is open and feeds a dashboard', 'alone', 'Line 2 · Evidence', 'Answers, with one line of proof: “This table feeds the weekly retention dashboard.”'],
    ['One table is locked', 'you', 'Line 1 · Access', 'Offers two choices: take the query yourself, or request access and it picks this up. You choose.'],
    ['Access is granted', 'alone', 'Line 1 · Access', 'Finishes the same thread. Only the question you already asked.'],
    ['No dashboard and no past query', 'you', 'Line 2 · Evidence', 'Drafts a message to the table owner. You send it, from you, to someone you know.'],
    ['The owner hasn’t replied', 'alone', 'Line 3 · People', 'Answers with the assumption marked: “I assumed this value means active. Asked the owner, no reply yet.”'],
    ['The owner replies', 'person', 'Line 3 · People', 'The reply is saved on the table, with who said it, when and for which question. The next person sees it as proof.'],
  ];

  /* ---------- B2. One thread over days ---------- */
  const TH = [
    ['Mon 9:12', 'You ask', { s: 'Asking about: Filer Retention Review' }, ['The agent alone', 'It starts in your team’s collection', 'The data your team already trusts lives there.']],
    ['Mon 9:12', 'Picks a table', { s: 'Found 2 tables', r: '<p>Using <b>tax_filer_engagement_v2</b>.</p><p style="color:var(--t2)">Why this table: it feeds the weekly retention dashboard.</p>' }, ['The agent alone', 'The cheapest proof first', 'A dashboard your team already relies on beats a guess.']],
    ['Mon 9:13', 'Hits a lock', { s: 'Checked access', r: '<p class="gap">bank_link_events_v1 is locked.</p><div class="kn-opts"><span>Take it yourself</span><span class="pick">Request access and I’ll pick this up</span></div>' }, ['The agent, with you', 'You choose', 'It can’t request access alone. The request goes out with you.']],
    ['Mon 9:13', 'Waits', { s: 'Waiting for access · you can leave', w: 1, r: '<p>Partial answer: <b>61,300 filers</b> in the cohort.</p><p class="gap">Bank links not counted yet: one table is locked.</p>' }, ['The agent alone', 'It answers what it can', 'The gap is marked, so a partial answer can’t pass for a full one.']],
    ['Tue 14:02', 'Finishes', { s: 'Access granted by Filer Insights', r: '<p class="kn-big">18,420 filers</p><p style="color:var(--t2)">linked a bank in the last 90 days</p>' }, ['The agent alone', 'It picks the thread back up', 'Only the question you already asked. Nothing new.']],
    ['Tue 14:03', 'Asks a person', { s: 'One column is unclear', r: '<p>I assumed <b>engagement_status = ‘A’</b> means active. Asked the owner, no reply yet.</p><p class="msg">To Jordan Ellis: Does ‘A’ in engagement_status mean active? It’s for a retention count.</p><div class="kn-opts"><span class="pick">Send</span><span>Edit</span></div>' }, ['You decide', 'The agent drafts, you send', 'From you, to someone you know. It never messages a colleague by itself.']],
    ['Wed 10:40', 'Confirmed', { s: 'Jordan Ellis replied', r: '<p>“Yes, A is active.”</p><p style="color:var(--t2)">Saved as a note on the table, with who, when and for which question.</p><p><b>Answer confirmed.</b></p>' }, ['A person', 'The reply becomes proof', 'The next person sees the note on the table and doesn’t have to ask.']],
  ];

  /* ---------- B3. One agent, not two ---------- */
  const MERGE = {
    before: [
      ['Data Agent', 'In the chat', [[1, 'Answer card', 'A response card'], [2, 'History', 'Its chat threads'], [3, 'Scope', 'The catalog, or the table you’re on'], [4, 'Shell', 'Greeting, examples, composer']]],
      ['Graph agent', 'Beside a collection’s graph', [[1, 'Answer card', 'Partial answers and handovers', 1], [2, 'History', 'A thread list', 1], [3, 'Scope', 'The collection on the graph', 1], [4, 'Shell', 'Greeting and composer', 1], [5, 'Graph', 'The agent lives beside it']]],
    ],
    after: [
      ['Data Agent', 'Everywhere', [[1, 'Answer card', 'One card for a partial answer, a handover and a finished answer'], [2, 'History', 'Every thread in one list. Each row says where it looks.'], [3, 'Scope', 'One control. Asking about: all of DDE, one collection or one table.'], [4, 'Shell', 'The same greeting, examples, composer and header'], [5, 'Graph', 'A view of a thread. Open on graph lights the path it used.']]],
    ],
  };

  /* ---------- B4. Built with AI ---------- */
  const AI = {
    trust: ['Show at a glance which tables can be trusted.', 'Coloured badges after every table name.', '<div class="row"><b>tax_filer_engagement_v2</b><span class="bdg" style="background:#1E7F5C">CERTIFIED</span><span class="bdg" style="background:#B7791F">GOLD</span></div>',
      'Don’t add badges.', 'Said in review, Dec 7.', '16px icons after the name, no labels. The detail opens on hover.', '<div class="row"><b>tax_filer_engagement_v2</b><span class="flag">✓</span><span class="flag">◷</span></div>'],
    home: ['A home page for search and the Data Agent.', 'A coloured hero, an announcement carousel and a second search bar.', '<div class="hero">Welcome!</div><div class="bx"></div><div class="car"><i></i><i></i><i></i></div><div class="bx"></div>',
      'I don’t want it to advertise at all.', 'I tried a solid blue band and a pale blue wash, then dropped both.', 'One white page and one box, with a switch for Search or Ask Data Agent.', '<div class="hero white">Welcome!</div><div class="bx"></div><div class="sw"><b>Search</b><span>Ask Data Agent</span></div>'],
  };

  /* ---------- B5. The reviewer as an eval ---------- */
  const AREAS = ['Alignment', 'Spacing', 'Typography', 'Hierarchy', 'Colour', 'Components', 'Fit at 1600×872'];
  const ROUNDS = [
    { pass: 0, s: [4, 3, 4, 3, 5, 4, 5], f: [['Major · spacing', 'Table rows are 40px; every other list uses 32px. Fix: 32px.'], ['Major · hierarchy', '“View all” uses the accent at 15px semibold and competes with the heading. Fix: 14px regular.']] },
    { pass: 1, s: [4, 5, 4, 4, 5, 5, 5], f: [['Minor · alignment', 'The row menu icon sits 1px below the text line.']] },
  ];
  const LOOP = [['Build', 'Claude Code changes the page from my notes.'], ['Capture', 'A script shoots the page at 1600×872 and measures every element.'], ['Review', 'The ui-reviewer agent scores seven areas against our design rules.'], ['Verdict', 'Pass only with no blockers or majors, and every area at 4 or 5.']];

  /* ---------- Static versions. Everything is visible at once: no hover, no toggles, nothing to run. ---------- */

  // A1. 726 questions: every row and its count, the biggest group lit in the grid.
  function qmix(root) {
    const body = stage(root, 'Seven months of support questions');
    const dots = QMIX.flatMap(([, n], i) => Array.from({ length: n }, () => `<i${i === 0 ? ' class="on"' : ''}></i>`)).join('');
    body.innerHTML = `<div class="kn-qm">
      <div><p class="kn-giant">726</p><p class="kn-sub">questions in our data support channel, sorted by what each person needed.</p>
        <ol class="kn-qrows">${QMIX.map(([pc, n, t], i) => `<li class="kn-qrow${i === 0 ? ' on' : ''}"><b>${pc}%</b><span>${esc(t)}</span><em class="kn-mono">${n}</em></li>`).join('')}</ol></div>
      <div class="kn-tile"><div class="kn-dots" aria-hidden="true">${dots}</div><div class="kn-dotcap"><span class="kn-mono">One square, one question</span><span class="kn-mono">494 of 726</span></div></div>
    </div>`;
  }

  // A2. The option I cut: both versions for the same person, one above the other.
  function line(root) {
    const body = stage(root, 'Two versions, one person: an analyst without access');
    body.innerHTML = [['v1', 'V1 · Guess the role'], ['v2', 'V2 · Check access']].map(([v, t]) => {
      const R = RUN[`${v}-a`];
      return `<div class="kn-ver"><p class="kn-mono">${t}</p>
        <ol class="kn-flow">${LINES[v].map(([s], i) => { const d = R.tags[i];
          return `<li><div class="kn-tile kn-step lit${R.stop === i ? ' bad' : ''}"><span class="kn-n">${pad(i + 1)}</span><strong>${s}</strong>${d ? `<span class="kn-tag"><span${d[2] ? ' style="color:var(--red)"' : ''}>${esc(d[0])}</span>${d[1] ? `<em>${esc(d[1])}</em>` : ''}</span>` : ''}</div>${i < 4 ? `<span class="kn-link full${R.red.includes(i + 1) ? ' red' : ''}" aria-hidden="true"><i></i></span>` : ''}</li>`; }).join('')}</ol>
        <p class="kn-out${R.ok ? ' ok' : ''}"><i></i><b>${R.ok ? 'Matches' : 'Misses'}.</b> They wanted ${esc(ASK.a.toLowerCase())} They got ${esc(R.got.charAt(0).toLowerCase() + R.got.slice(1))}</p></div>`;
    }).join('') + `<p class="kn-note">An engineer with access: V1 gave tables and SQL to read through. V2 gives the number, with the tables it came from.</p>`;
  }

  // A4. Same rules, two places: the same number marks a rule in all three columns.
  function twoPlaces(root) {
    const body = stage(root, 'One set of rules, two places');
    const ed = [
      '<span class="u">&gt; How many filers linked a bank in the last 90 days?</span>',
      '<span data-p="1"><b>Answer</b>\n  18,420 filers, tax year 2025</span>',
      '<span data-p="2"><b>Tables</b>\n  tax_dm.tax_filer_engagement_v2\n    column   bank_link_added_90d</span>',
      '<span data-p="3">    access   granted\n    quality  passing\n    fresh    daily by 6:00 AM PT</span>',
      '<span data-p="4"><b>Closest past query</b>\n  Engaged filers by channel, Priya Nair\n  Yours adds the bank link filter.</span>',
      '<span data-p="5"><b>Next</b>\n  Break down by channel · Compare to last year</span>',
    ].join('');
    body.innerHTML = `<div class="kn-two kn-numbered">
      <div><p class="kn-mono" style="margin-bottom:10px">The rules, in plain text</p>
        <ol class="kn-rules">${TWO_RULES.map(([t, d], i) => `<li class="kn-rule"><span class="kn-n">${pad(i + 1)}</span><strong>${t}</strong><span>${d}</span></li>`).join('')}</ol></div>
      <div class="kn-win" aria-label="In the code editor"><div class="kn-bar"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 4L1.5 8l4 4M10.5 4l4 4-4 4" fill="none" stroke="#0077c5" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>Code editor<span class="kn-mono">Text</span></div><pre class="kn-ed">${ed}</pre></div>
      <div class="kn-win" aria-label="In the catalog"><div class="kn-bar">${GLYPH}Catalog<span class="kn-mono">A card</span></div>
        <div class="kn-mini">
          <div data-p="1"><p class="kn-lbl">Answer</p><p class="kn-big">18,420 filers</p></div>
          <div data-p="2"><p class="kn-lbl">Tables used</p><p class="kn-tbl">tax_filer_engagement_v2</p><p class="kn-col"><code>bank_link_added_90d</code></p></div>
          <div data-p="3"><ul class="kn-sig"><li><i></i><b>Access</b></li><li><i></i><b>Quality</b></li><li><i></i><b>Fresh</b></li></ul></div>
          <div data-p="4"><p class="kn-lbl">Closest past query</p><p class="kn-past">Engaged filers by channel<span>Priya Nair · yours adds a filter</span></p></div>
          <div data-p="5"><div class="kn-chips"><span>By channel</span><span>Last year</span></div></div>
        </div></div>
    </div>
    <p class="kn-note">The numbers match each rule to where it shows up. The editor agent reads the rules as instructions. The catalog turns them into components.</p>`;
  }

  // A5. The evaluation: both agents on every set, side by side.
  function evalIllo(root) {
    const body = stage(root, 'Evaluation · 17 questions in 4 sets');
    const passed = (c) => SETS.filter((s) => s[c] >= .7).length;
    const meter = (x, who) => `<div class="kn-mrow"><span class="kn-mono">${who}</span><div class="kn-meter"><i class="${x >= .7 && who === 'Data Agent' ? 'ok' : ''}" style="transform:scaleX(${x})"></i><s></s></div><b>${x.toFixed(2)}</b></div>`;
    body.innerHTML = `<div class="kn-ev">
      <div><p class="kn-mono">Sets passed</p>
        <div class="kn-pair"><div><p class="kn-giant kn-was">${passed(1)}<small> of 4</small></p><p class="kn-sub">General agent</p></div>
          <div><p class="kn-giant">${passed(2)}<small> of 4</small></p><p class="kn-sub">Data Agent</p></div></div>
        <div class="kn-stats">${STATS.map(([t, a, b], i) => `<div class="kn-tile kn-stat"><p class="kn-mono">${t}</p><b>${b}</b><span>${i === 2 ? `was ${a}. Slower, so a status line says what it’s doing` : `was ${a}`}</span></div>`).join('')}</div></div>
      <ol class="kn-sets">${SETS.map(([t, g, d]) => `<li class="kn-tile kn-set"><header><strong>${t}</strong><em class="${d >= .7 ? 'ok' : ''}">${d >= .7 ? 'Pass' : 'Fail'}</em></header>${meter(g, 'General')}${meter(d, 'Data Agent')}</li>`).join('')}</ol>
    </div>
    <p class="kn-note">A set passes at 0.7 or more, the black line. Engineering ran the evaluation and called the results preliminary.</p>`;
  }

  // B1. Who acts: three columns, each with the moments that belong to it.
  function whoActs(root) {
    const body = stage(root, 'Who acts');
    body.innerHTML = `<div class="kn-tiers3">${TIERS.map(([k, t, m]) => `<div class="kn-tile kn-tier3"><h4>${t}</h4><p class="may">${m}</p>
        <ol>${SITS.filter((s) => s[1] === k).map(([sit, , ln, act]) => `<li><span class="kn-mono">${esc(ln)}</span><strong>${esc(sit)}</strong><p>${esc(act)}</p></li>`).join('')}</ol></div>`).join('')}</div>
    <p class="kn-note">The agent never messages a colleague by itself.</p>`;
  }

  // B2. One thread over days: every moment, in order.
  function thread(root) {
    const body = stage(root, 'One thread over two days');
    body.innerHTML = `<p class="kn-me kn-me-top">How many filers in our retention cohort linked a bank in the last 90 days?</p>
      <ol class="kn-trows">${TH.slice(0, 5).map(([when, l, st, [w, h, p]]) => `<li class="kn-trow">
        <div class="kn-twhen"><span class="kn-mono">${when}</span><strong>${l}</strong></div>
        <div class="kn-tmsg"><p class="kn-status"><i class="${st.w ? 'wait' : ''}"></i>${esc(st.s)}</p>${st.r ? `<div class="kn-resp">${st.r}</div>` : ''}</div>
        <div class="kn-twho"><span class="kn-mono">${esc(w)}</span><p><b>${esc(h)}.</b> ${esc(p)}</p></div></li>`).join('')}</ol>`;
  }

  // B3. One agent, not two: the first version and the merged one, side by side.
  function merge(root) {
    const body = stage(root, 'One agent, not two');
    const win = ([t, where, rows]) => `<div class="kn-win"><div class="kn-bar">${GLYPH}${t}<span class="kn-mono">${where}</span></div><ul class="kn-rows">${rows.map(([, k, d, dup]) =>
      `<li class="kn-row${dup ? ' dup' : ''}"><span class="kn-mono">${k}</span><span>${esc(d)}</span></li>`).join('')}</ul></div>`;
    body.innerHTML = `<div class="kn-mg3">
      <div><p class="kn-mono kn-colhead">First version: two agents</p><div class="kn-mg2">${MERGE.before.map(win).join('')}</div></div>
      <div><p class="kn-mono kn-colhead">Merged: one</p>${win(MERGE.after[0])}</div>
    </div>
    <p class="kn-note">Four parts were built twice, marked “its own”. People had to know which agent to open. After the merge each part exists once, and the graph is a view of a thread.</p>`;
  }

  // B4. Built with AI: both examples, every step showing.
  function builtWithAI(root) {
    const body = stage(root, 'Directing the build');
    body.innerHTML = [['trust', 'Trust flags'], ['home', 'Home page']].map(([k, label]) => {
      const [ask, raw, rawMock, quote, why, dec, decMock] = AI[k];
      return `<div class="kn-airow"><p class="kn-mono kn-colhead">${label}</p><ol class="kn-ai">
        <li class="kn-tile"><span class="kn-mono">01 · What I asked</span><h4>${esc(ask)}</h4><p class="kn-mono" style="margin-top:auto">Paraphrased</p></li>
        <li class="kn-tile"><span class="kn-mono">02 · What came back</span><p>${esc(raw)}</p><div class="kn-mock">${rawMock}</div></li>
        <li class="kn-tile"><span class="kn-mono">03 · What I changed</span><blockquote>“${esc(quote)}”</blockquote><p>${esc(why)}</p></li>
        <li class="kn-tile"><span class="kn-mono">04 · What I decided</span><p style="color:var(--t1)">${esc(dec)}</p><div class="kn-mock">${decMock}</div></li>
      </ol></div>`;
    }).join('') + `<p class="kn-note">Each decision became a standing rule in the project’s instructions, so a later session couldn’t undo it.</p>`;
  }

  // B5. The reviewer as an eval: the loop, then both rounds next to each other.
  function reviewer(root) {
    const body = stage(root, 'The reviewer as an eval');
    const round = (R, n) => `<div class="kn-round"><div class="kn-tile kn-scores"><p class="kn-mono">Round ${n}</p><h4 class="${R.pass ? 'ok' : ''}"><i></i>${R.pass ? 'Pass' : 'Fail'}</h4>
        <ul>${AREAS.map((a, i) => `<li>${a}<b class="${R.s[i] < 4 ? 'lo' : ''}">${R.s[i]}</b></li>`).join('')}</ul></div>
      <div class="kn-tile kn-finds"><p class="kn-mono">Findings</p>${R.f.map(([s, t]) => `<p><em style="${s.startsWith('Minor') ? 'color:var(--t3)' : ''}">${s}</em>${esc(t)}</p>`).join('')}</div></div>`;
    body.innerHTML = `<div style="position:relative"><ol class="kn-loop">${LOOP.map(([t, d], i) => `<li class="kn-tile"><span class="kn-n">${pad(i + 1)}</span><strong>${t}</strong><span>${d}</span></li>`).join('')}</ol>
      <div class="kn-back"><span class="kn-mono">Fail: fix and run again</span></div></div>
      <div class="kn-rv">${ROUNDS.map((R, i) => round(R, i + 1)).join('')}</div>
      <div class="kn-tile kn-guard"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M9 1.5l6 2.2v4.6c0 3.8-2.6 6.9-6 8.2-3.4-1.3-6-4.4-6-8.2V3.7z"/></svg>
        <p><b>A limit I set.</b> The page’s content is fixed. The reviewer judges size, spacing, colour and alignment. It may never ask to add, remove, rename or reorder anything.</p></div>
      <p class="kn-note">Two example rounds. The rubric, the pass bar and the limit are the real ones.</p>`;
  }

  // A0. Round by round: one question, answered at each stage. The answer drawn from memory of each version, with fictional data.
  const TBL = 'tax_dm.tax_filer_engagement_v2';
  const ROUND = [
    ['01', 'The 2023 assistant', 'Finds a table, writes SQL',
      `<p class="kn-rd-say">Here is a SQL query you can use to answer this question:</p>
       <pre class="kn-sql">SELECT COUNT(*)\nFROM ${TBL}\nWHERE bank_linked = 1;</pre>
       <p class="kn-rd-say">This query counts the filers in ${TBL} with a linked bank.</p>`,
      'It explained the query, not why this table. The column was a guess, and you ran it yourself.', null],
    ['02', 'The agent, before rules', 'Runs it, answers with a report',
      `<p class="kn-lbl">Summary</p><p class="kn-big">18,420 filers</p>
       <p class="kn-lbl">Distribution</p><div class="kn-rd-bars" aria-hidden="true"><i style="width:82%"></i><i style="width:56%"></i><i style="width:31%"></i></div>
       <p class="kn-lbl">Implications</p><div class="kn-rd-lines" aria-hidden="true"><i></i><i></i><i style="width:64%"></i></div>
       <p class="kn-rd-src">Source: filer engagement data</p>`,
      'The proof is one line at the bottom. Checking it took three more questions.', null],
    ['03', 'Rules, version one', 'Shapes the reply by a guessed role',
      `<p class="kn-rd-guess">Guessed: analyst <span>not shown to you</span></p><p class="kn-big">18,420 filers</p>
       <p class="kn-rd-flag">One line, only if something is badly wrong</p>
       <p class="kn-rd-trust">Trust ★★★★☆ · one-line source <span>collapsed</span></p>`,
      'A wrong guess gave the wrong shape. Nothing on access until a query failed.',
      'Infer from language — never ask for role directly.'],
    ['04', 'Rules, version two', 'Access picks the reply. One card.',
      `<p class="kn-big">18,420 filers</p><p class="kn-tbl">${TBL}</p><p class="kn-col"><code>bank_link_added_90d</code></p>
       <ul class="kn-sig"><li><i></i><b>Access</b></li><li><i></i><b>Quality</b></li><li><i></i><b>Fresh</b></li></ul>
       <p class="kn-past">Engaged filers by channel, Priya Nair<span>Yours adds the bank link filter.</span></p>`,
      'The tables, three signals and a past query on every answer.',
      'The tables used are always shown. Always.'],
  ];
  function rounds(root) {
    const body = stage(root, 'One question, four answers');
    body.innerHTML = `<p class="kn-me kn-me-top">How many filers linked a bank in the last 90 days?</p>
      <ol class="kn-rd">${ROUND.map(([n, t, d, ans, out, rule], i) => `<li class="kn-rd-col${i === 3 ? ' now' : ''}">
        <p class="kn-mono">${n} · ${t}</p><p class="kn-rd-d">${d}</p>
        <div class="kn-win"><div class="kn-rd-ans">${ans}</div></div>
        ${rule ? `<p class="kn-rd-rule"><span class="kn-mono">The rule said</span>“${esc(rule)}”</p>` : ''}
        <p class="kn-out${i === 3 ? ' ok' : ''}"><i></i><span>${esc(out)}</span></p></li>`).join('')}</ol>
      <p class="kn-note">Redrawn with fictional data. The rule lines are quoted from the two versions of the rules.</p>`;
  }

  /* ---------- Real screens, annotated ----------
     <figure data-illo="shot" data-shot="card" data-title="…"><ol><li data-k="answer">Decision…</li>…</ol></figure>
     The still and the box of every element come from scripts/case-study-shots.js (media/shots/).
     Wide screens: notes above and below, each with a leader line to its part. Others: notes in a column beside.
     On a phone: numbered pins on the still and a numbered list under it. */
  let SHOTS;
  const shotData = () => (SHOTS ||= fetch('media/shots/shots.json').then((r) => r.json()));
  // Where a line meets its part, as a share of the part's edge, when the centre would run over a label. Default: the centre.
  // A part can also name the edge its line leaves from, when the default edge would run along a neighbour's outline.
  const ANCHOR = { 'panel.scope': .21, 'teamctx.tab': .82, 'teamctx.lede': .515, 'teamctx.term': .468, 'addquery.asset': .632,
    'locked.finish': { edge: 'bottom' }, 'addctx.tray': { edge: 'left' } };
  // Extra room (left, top, right, bottom, in image px) for a part whose text runs to its own edge.
  const PAD = { 'y23.entry': [0, 0, 8, 0] };
  async function shot(root) {
    const name = root.dataset.shot, notes = [...root.querySelectorAll('li[data-k]')].map((li) => [li.dataset.k, li.innerHTML]);
    const body = stage(root, esc(root.dataset.title || 'The real screen'), '', root.dataset.title || 'An annotated screen');
    const d = (await shotData())[name];
    if (!d) { body.textContent = 'Missing still: ' + name; return; }
    const wide = d.w / d.h > 1.5, tall = d.h > d.w;
    const items = notes.filter(([k]) => d.boxes[k]).map(([k, t]) => { let [x, y, w, h] = d.boxes[k]; const pad = PAD[name + '.' + k]; if (pad) { x -= pad[0]; y -= pad[1]; w += pad[0] + pad[2]; h += pad[1] + pad[3]; }
      // Keep every outline whole: a part that runs to the still's edge is drawn 10 image px inside it.
      const M = 10, x2 = Math.min(x + w, d.w - M), y2 = Math.min(y + h, d.h - M); x = Math.max(x, M); y = Math.max(y, M); w = x2 - x; h = y2 - y;
      return { k, t, x, y, w, h, cx: x + w / 2, at: ANCHOR[name + '.' + k] }; });
    // Two outlines never share an edge: where two parts sit too close, both facing edges move in.
    // The 2023 still has little leading above its paragraph, so its pair sits a little closer.
    const G = (name === 'y23' ? 9.5 : 12) / ((d.w / d.h > 1.5 ? 944 : d.h > d.w ? 400 : 600) / d.w);   // about 12 CSS px at the size the still is shown
    items.forEach((a) => items.forEach((b) => { if (a === b) return;
      const overY = a.y < b.y + b.h && b.y < a.y + a.h, overX = a.x < b.x + b.w && b.x < a.x + a.w;
      if (overY && b.x >= a.x + a.w - 2) { const need = G - (b.x - (a.x + a.w)); if (need > -2) { a.tight = b.tight = true; } if (need > 0) { a.w -= need / 2; b.x += need / 2; b.w -= need / 2; } }
      if (overX && b.y >= a.y + a.h - 2) { const need = G - (b.y - (a.y + a.h)); if (need > -2) { a.tight = b.tight = true; } if (need > 0) { a.h -= need / 2; b.y += need / 2; b.h -= need / 2; } } }));
    items.forEach((it) => { it.cx = it.x + it.w / 2; it.cy = it.y + it.h / 2; });
    let up = [], down = [];
    if (wide) { items.sort((a, b) => a.cx - b.cx); up = items.filter((i) => i.cy < d.h / 2); down = items.filter((i) => i.cy >= d.h / 2); }
    else items.sort((a, b) => Math.abs(a.cy - b.cy) < 6 ? a.cx - b.cx : a.cy - b.cy);   // parts on one row read left to right
    (wide ? [...up, ...down] : items).forEach((it, i) => { it.n = i + 1; });
    const near = (a, b, g) => a.x - g < b.x + b.w && b.x - g < a.x + a.w && a.y - g < b.y + b.h && b.y - g < a.y + a.h;
    items.forEach((a) => { a.tight = a.tight || items.some((b) => b !== a && near(a, b, G)); });
    const pc = (v, of) => (100 * v / of).toFixed(3) + '%';
    // Phone pins sit on each part's top-left corner. Pins that would overlap step to the right.
    const placed = [];
    items.forEach((it) => { let px = it.x / d.w, py = it.y / d.h;
      while (placed.some(([a, b]) => Math.abs(a - px) < .06 && Math.abs(b - py) < .06 * d.w / d.h)) px += .06;
      placed.push([px, py]); it.px = px; it.py = py; });
    // Wide rows have four columns. Each note takes the column under its part, pushed right or left so none share one.
    const cols = (arr) => { let prev = -1; arr.forEach((it) => { it.col = Math.max(prev + 1, Math.min(3, Math.floor(4 * it.cx / d.w))); prev = it.col; });
      for (let i = arr.length - 1, max = 3; i >= 0; i--, max--) { arr[i].col = Math.min(arr[i].col, max); } };
    if (wide) { cols(up); cols(down); }
    const note = (it) => `<li data-n="${it.n}"${wide ? ` style="grid-column:${it.col + 1}"` : ''}><span class="kn-n">${it.n}</span><span>${it.t}</span></li>`;
    const list = (arr, cls) => arr.length ? `<ol class="kn-shot-notes ${cls}">${arr.map(note).join('')}</ol>` : '';
    const img = `<div class="kn-shot-img"><img src="media/shots/${name}.jpg" alt="" width="${d.w}" height="${d.h}" loading="lazy">${items.map((it) =>
      `<span class="kn-box${it.tight ? ' tight' : ''}" style="left:${pc(it.x, d.w)};top:${pc(it.y, d.h)};width:${pc(it.w, d.w)};height:${pc(it.h, d.h)}"></span><span class="kn-pin" style="left:${(100 * it.px).toFixed(3)}%;top:${(100 * it.py).toFixed(3)}%" aria-hidden="true">${it.n}</span>`).join('')}</div>`;
    body.innerHTML = wide
      ? `<div class="kn-shot wide">${list(up, 'up')}${img}${list(down, 'down')}<svg class="kn-shot-lines" aria-hidden="true"></svg></div>`
      : `<div class="kn-shot side${tall ? ' tall' : ''}">${img}${list(items, 'beside')}<svg class="kn-shot-lines" aria-hidden="true"></svg></div>`;
    const wrap = body.querySelector('.kn-shot'), svg = wrap.querySelector('svg'), frame = wrap.querySelector('.kn-shot-img');
    const byN = Object.fromEntries(items.map((it) => [it.n, it]));
    const lay = () => {
      const lis = [...wrap.querySelectorAll('.kn-shot-notes li')];
      const beside = wrap.querySelector('.beside');
      if (beside) { beside.style.height = ''; lis.forEach((li) => { li.style.top = ''; }); }
      if (NARROW.matches) { svg.innerHTML = ''; return; }
      let W = wrap.getBoundingClientRect(); const I = frame.getBoundingClientRect(), s = I.width / d.w;
      const ox = I.left - W.left, oy = I.top - W.top;
      if (beside) {
        const olTop = beside.getBoundingClientRect().top - W.top;
        let next = 0;
        lis.forEach((li) => {
          const it = byN[li.dataset.n];
          const top = Math.max(oy + it.cy * s - 11 - olTop, next);
          li.style.top = top + 'px';
          next = top + li.offsetHeight + 20;
        });
        beside.style.height = Math.max(I.height, next - 20) + 'px';
        W = wrap.getBoundingClientRect();   // the notes column can make the figure taller than the still
      }
      const R = (el) => el.getBoundingClientRect();
      // Each line runs from its note to a dot on the edge of the outlined part it names. A white casing keeps it readable over the screen.
      // A line that is nearly straight is drawn straight, and two lines never meet their parts closer than 14px on the same axis.
      const OFF = 3;                                                                    // matches .kn-box outline-offset
      const rows = lis.map((li) => { const it = byN[li.dataset.n], n = R(li.querySelector('.kn-n')), nr = n.width / 2;
        const side = beside ? 'side' : li.closest('.up') ? 'up' : 'down', off = it.tight ? 2 : OFF;
        const pin = side === 'side' ? n.top - W.top + nr : n.left - W.left + nr;      // the note number's centre, on the line's axis
        const lo = side === 'side' ? oy + it.y * s : ox + it.x * s, hi = side === 'side' ? oy + (it.y + it.h) * s : ox + (it.x + it.w) * s;
        let a = (lo + hi) / 2;
        if (typeof it.at === 'number') a = lo + (hi - lo) * it.at; else if (pin > lo + 4 && pin < hi - 4 && Math.abs(a - pin) < 24) a = pin;
        return { li, it, side: it.at && it.at.edge ? side + '-' + it.at.edge : side, a, lo, hi, off, nx: n.left - W.left, ny: n.top - W.top, nr }; });
      ['side', 'up', 'down'].forEach((k) => { const g = rows.filter((r) => r.side === k).sort((x, y) => x.a - y.a);
        for (let i = 1; i < g.length; i++) { const d = 14 - (g[i].a - g[i - 1].a); if (d > 0) { g[i - 1].a = Math.max(g[i - 1].lo + 3, g[i - 1].a - d / 2); g[i].a = Math.min(g[i].hi - 3, g[i - 1].a + 14); } } });
      let out = '', casing = '', dots = '';
      rows.forEach(({ li, it, side, a, off, nx, ny, nr }) => { let p, dx, dy;
        if (side === 'side-bottom') { dx = ox + it.cx * s; dy = oy + (it.y + it.h) * s + off; p = `M${dx} ${dy}V${dy + 12}H${ox + I.width + 14}L${nx - 14} ${ny + nr}H${nx - 4}`; }
        else if (side === 'down-left') { const rowT = R(li.parentElement).top - W.top; dx = ox + it.x * s - off; dy = oy + it.cy * s; p = `M${dx} ${dy}H${dx - 12}V${oy + I.height + 14}L${nx + nr} ${rowT - 10}V${ny - 4}`; }
        else if (side === 'side') { dx = ox + (it.x + it.w) * s + off; dy = a; p = `M${dx} ${dy}H${ox + I.width + 14}L${nx - 14} ${ny + nr}H${nx - 4}`; }
        else if (side === 'up') { const rowB = R(li.parentElement).bottom - W.top; dx = a; dy = oy + it.y * s - off; p = `M${nx + nr} ${ny + 2 * nr + 4}V${rowB + 10}L${dx} ${oy - 14}V${dy}`; }
        else { const rowT = R(li.parentElement).top - W.top; dx = a; dy = oy + (it.y + it.h) * s + off; p = `M${dx} ${dy}V${oy + I.height + 14}L${nx + nr} ${rowT - 10}V${ny - 4}`; }
        casing += `<path class="case" d="${p}"/>`; out += `<path d="${p}"/>`; dots += `<circle cx="${dx}" cy="${dy}" r="3.5"/>`;
      });
      out = casing + out + dots;
      svg.setAttribute('viewBox', `0 0 ${W.width} ${W.height}`); svg.setAttribute('preserveAspectRatio', 'xMinYMin meet');
      svg.innerHTML = out;
    };
    const im = frame.querySelector('img');
    if (im.complete) lay(); else im.addEventListener('load', lay);
    new ResizeObserver(() => lay()).observe(wrap);
    document.fonts?.ready.then(lay);
  }


  /* ---------- A6. One question, two answers (static) ---------- */
  const TQ = 'How many filers linked a bank in the last 90 days and uploaded on mobile?';
  const TSQL = 'SELECT COUNT(DISTINCT filer_id) AS filers\nFROM tax_dm.tax_filer_engagement_v2\nWHERE tax_year = 2025\n  AND bank_link_added_90d = TRUE\n  AND mobile_doc_uploads_30d > 0;';
  function twoAnswers(root) {
    const body = stage(root, 'One question, two answers');
    const num = '<p class="kn-big">187,412 filers</p><p class="kn-sub">linked a bank in the last 90 days and uploaded on mobile, tax year 2025</p>';
    body.innerHTML = `<p class="ta-q">${esc(TQ)}</p><div class="ta-grid">
      <div class="kn-win"><div class="kn-bar">${GLYPH}A number</div><div class="ta-pad">${num}
        <ul class="ta-open" aria-label="What the reader still has to ask"><li>Which columns?</li><li>From which table?</li><li>Is it fresh? Can I read it?</li></ul></div></div>
      <div class="kn-win ta-on"><div class="kn-bar">${GLYPH}The number, with its proof</div><div class="ta-pad">${num}
        <div class="ta-part"><p class="kn-lbl">Columns used</p>
          <p class="kn-col"><code>bank_link_added_90d</code>Linked a bank account in the last 90 days.</p>
          <p class="kn-col"><code>mobile_doc_uploads_30d</code>Documents uploaded from the mobile app.</p></div>
        <div class="ta-part"><p class="kn-lbl">Table</p><p class="kn-tbl">tax_dm.tax_filer_engagement_v2</p>
          <ul class="kn-sig"><li><i></i><b>Access</b> granted</li><li><i></i><b>Fresh</b> daily by 6:00 AM PT</li></ul></div>
        <div class="ta-part"><p class="kn-lbl">Query</p><pre class="kn-sql">${esc(TSQL)}</pre></div></div></div></div>`;
  }

  /* ---------- A7. Three follow-ups, and where each one went (static) ---------- */
  function followups(root) {
    const body = stage(root, 'Three follow-ups, and where each one went');
    const rows = [
      ['What attribute did you use?', 'The columns used, on the card', '<p class="kn-col"><code>bank_link_added_90d</code></p><p class="kn-col"><code>mobile_doc_uploads_30d</code></p>'],
      ['How is this attribute derived?', 'What each column means, and its profile one click away', '<p class="kn-col"><code>bank_link_added_90d</code>Linked a bank account in the last 90 days.</p>'],
      ['Show me the source tables. Show me the SQL.', 'The tables and the query, always', '<p class="kn-tbl">tax_dm.tax_filer_engagement_v2</p><pre class="kn-sql">SELECT COUNT(DISTINCT filer_id) AS filers …</pre>'],
    ];
    body.innerHTML = `<div class="fu-head"><p class="kn-mono">What the engineer had to ask</p><span></span><p class="kn-mono">What the answer shows now</p></div>
      <ol class="fu">${rows.map(([q, t, h], i) => `<li><p class="fu-q"><span class="kn-n">${pad(i + 1)}</span>“${esc(q)}”</p><i class="fu-arrow" aria-hidden="true"></i><div class="kn-tile fu-a"><p class="fu-t">${esc(t)}</p>${h}</div></li>`).join('')}</ol>`;
  }

  // Case study B, section 5: the same four moments of one question, in a chat alone and on the catalog's screen. Static.
  function screenVs(root) {
    const body = stage(root, 'One question, four moments');
    const rows = [
      ['Say which data you mean', 'You type the table’s full name, or paste a path.', 'It is already on the screen', '<p class="sv-chips"><span class="sv-chip">Filer Retention Review</span><i class="sv-to"></i><span class="sv-chip on">All of DDE</span></p>'],
      ['Keep what you found', 'A fix or a reason lives in one person’s chat.', 'One line of why, written once for the team', '<p class="sv-note">“State rejections, to see if they push filers away.”<small>Read by 14 people and by the agent</small></p>'],
      ['See how it connects', 'The join comes back as SQL text.', 'The new line draws in on the graph', '<svg class="sv-g" viewBox="0 0 300 32" aria-hidden="true"><rect x=".5" y=".5" width="104" height="31" rx="6"/><text x="14" y="21">Tax return</text><line x1="105" y1="16" x2="195" y2="16"/><rect class="pill" x="132.5" y="6.5" width="35" height="19" rx="9.5"/><text class="k" x="150" y="20" text-anchor="middle">key</text><rect class="new" x="195.5" y=".5" width="104" height="31" rx="6"/><text x="208" y="21">State filing</text></svg>'],
      ['Wait for access', 'You ask again once access comes through.', 'Home tells you when it is answered', '<p class="sv-row"><i></i><span>How many filers who did not return had a state filing rejected?<small>Answered after the owner approved</small></span></p>'],
    ];
    body.innerHTML = `<div class="fu-head"><p class="kn-mono">In a chat alone</p><span></span><p class="kn-mono">On the catalog’s screen</p></div>
      <ol class="fu">${rows.map(([m, l, t, h], i) => `<li><div class="sv-l"><p class="fu-q"><span class="kn-n">${pad(i + 1)}</span>${esc(m)}</p><p class="sv-sub">${esc(l)}</p></div><i class="fu-arrow" aria-hidden="true"></i><div class="kn-tile fu-a"><p class="fu-t">${esc(t)}</p>${h}</div></li>`).join('')}</ol>`;
  }

  // Dec 15: the opening figure of case study B, retold as a knowledge graph. Three layers, bottom first, each with
  // what is in it and whether it shipped. Static, like the others.
  function layers(root) {
    const body = stage(root, 'The semantic context layer, in three stages');
    const rows = [
      ['3', 'Relationships', 'Knowledge graph', 'Entities and joins, with provenance on every edge: observed, declared or inferred.',
        '<svg class="ly-g" viewBox="0 0 250 34" aria-hidden="true"><rect x=".5" y=".5" width="62" height="33" rx="6"/><text x="31" y="21">Filer</text><line x1="63" y1="17" x2="93" y2="17"/><rect x="93.5" y=".5" width="84" height="33" rx="6"/><text x="135" y="21">Tax return</text><line class="dash" x1="178" y1="17" x2="198" y2="17"/><rect x="198.5" y=".5" width="51" height="33" rx="6"/><text x="224" y="21">Order</text></svg>',
        'Concept', 'In the prototype', 0],
      ['2', 'Semantics', 'Semantic layer', 'Annotations on tables, queries and documents aggregate into the team’s term definitions.',
        '<p class="ly-term"><b>Returning filer</b><span>Filed last season and e-filed again this season.</span></p>',
        'Concept', 'In the prototype', 0],
      ['1', 'Curated assets', 'Collections with annotations', 'A team’s set of tables, each with a free-text annotation on why it belongs.',
        '<p class="ly-note">“Count only complete orders.”</p>',
        'Shipped', 'Aug 2025. Ranked first at retrieval, Feb 2026', 1],
    ];
    body.innerHTML = `<ol class="ly">${rows.map(([n, q, name, what, pic, st, when, on]) => `<li class="kn-tile${on ? ' on' : ''}">
      <div class="ly-l"><p class="kn-mono">${esc(q)}</p><p class="ly-name"><span class="kn-n">${pad(Number(n))}</span>${esc(name)}</p><p class="ly-what">${esc(what)}</p></div>
      <div class="ly-pic">${pic}</div>
      <div class="ly-st"><p class="kn-status"><i${on ? '' : ' class="wait"'}></i>${esc(st)}</p><p class="ly-when">${esc(when)}</p></div></li>`).join('')}</ol>
      <p class="ly-foot">Built bottom-up. Each layer is derived from the one below it.</p>`;
  }

  // Dec 15: engineering's "query resolution flow", simplified for case study B. Signal categories only: no weights,
  // service names or table names from the design document.
  function arch(root) {
    const body = stage(root, 'How the agent resolves a question, simplified');
    const derived = ['Catalog search', 'Query history (SQL patterns)', 'Per-user memory', 'Knowledge graph (themes to tables)', 'Business-unit usage', 'Lineage'];
    const authored = [['Collections', 'Highest weight'], ['Feedback on answers', '']];
    body.innerHTML = `<div class="ar">
      <div class="ar-col ar-q"><p class="kn-mono">Question</p><div class="kn-tile ar-box"><b>Intent classification</b><span>Discovery, schema, query or access</span></div></div>
      <i class="ar-to" aria-hidden="true"></i>
      <div class="ar-col ar-sig"><p class="kn-mono">Parallel retrieval</p>
        <div class="kn-tile ar-grp"><p class="ar-h">Derived signals</p><ul>${derived.map((d) => `<li>${esc(d)}</li>`).join('')}</ul></div>
        <div class="kn-tile ar-grp on"><p class="ar-h">Authored signals</p><ul>${authored.map(([d, n]) => `<li>${esc(d)}${n ? `<em>${esc(n)}</em>` : ''}</li>`).join('')}</ul></div></div>
      <i class="ar-to" aria-hidden="true"></i>
      <div class="ar-col ar-f"><p class="kn-mono">Ranking</p><div class="kn-tile ar-box"><b>Evidence fusion</b><span>One score per candidate table</span></div>
        <div class="kn-tile ar-box"><b>Ranked tables</b><span>Passed to the model as an evidence brief</span></div>
        <div class="kn-tile ar-box"><b>Response</b><span>Tables, SQL, answer</span></div></div>
    </div>
    <p class="ar-loop"><i aria-hidden="true"></i>Traces and feedback from each response are promoted back into memory and the knowledge graph.</p>
    <p class="ly-foot">Simplified from engineering’s design document. The interface work in this case study is the authored group, and making the whole ranking inspectable.</p>`;
  }

  const MOUNT = { arch, layers, screenvs: screenVs, twoanswers: twoAnswers, followups, shot, rounds, qmix, line, anatomy, twoplaces: twoPlaces, eval: evalIllo, who: whoActs, thread, merge, ai: builtWithAI, reviewer };
  window.__csIllos = MOUNT;
})();
