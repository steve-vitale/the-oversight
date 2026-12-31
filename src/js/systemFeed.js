// @ontology
// system: systemFeed
// description: The System's lines reach the play loop (ledger C2; Steve
//   2026-12-15: "We had so many good system lines that were very funny.").
//   Every line the engine says with the 📺 mark is noted until a play-loop
//   surface has shown it: the line under a place or Haven (the last three
//   lines of an action), the fight screen's log, a contest's arena or card,
//   first light or the night. Dawn shows the best line said overnight and
//   the night the day's best two that no screen showed; the rest wait in an
//   opened list ("More from the broadcast"). A line is never
//   dropped without a recorded reason. Noted off-state, like sayGate: voice
//   only, so saves, state fingerprints and balance proofs are untouched.
//   (Not broadcast.js: that is the TV mode of shows and contests, whose
//   commentary lines pass through here like any other 📺 line.)
// provides:
//   - feedNote(entry): called by Game.emit for every log entry carrying 📺; notes where it was said (fight, arena or the field)
//   - playLine(entry) -> string: one log entry as the play loop shows it ('' for bookkeeping: XP, the System's notes, the clock banner, "Travel N tiles")
//   - playLines(mark, quiet) -> [{text, e}]: the lines since mark ({at: entry}), else the latest line; the play loop's line source
//   - playHold(items, first): lines a contest's screen kept back; playLines gives them (all, marked held) until the next press, with what was said before entry first
//   - fightLine(text, foes) -> false for a log line the fight's screen leaves out (whose turn, the grid's how-to, System talk about anything but a foe there)
//   - playShow(items, surface) -> string: the text a screen shows for these lines; System lines among them count as shown on that surface
//   - feedTonight(day) -> {top:[text], rest:[text]}: the System lines no screen has shown yet, best first; the top two count as shown at night, the rest as in the night's opened list
//   - feedDawn(day) -> {top, rest}: the same at first light: the best one on the dawn screen, the rest in its opened list
//   - feedTake(day, n, surface) -> {top, rest}: the taker both use
//   - missNote(entry): called by Game.emit for every other narration line (not in a fight, an arena or a talk): noted until a screen shows it in full
//   - playCut(items): a screen drew these lines cut short ("..."): unread again until the line is opened (playShow(items, 'opened'))
//   - missedTonight(day) / missedDawn(day) -> {top:[text], rest:[text], more:[text], asks:[text]}: the narration lines no screen let you read, ranked (missedTake), for the night's and first light's "You may have missed"; taken once
//   - missedTake(day, n, surface): the taker both use; asks with a deadline still to come first (always offered), then lines that matter (missWeight >= 3) by weight, a must-show flag before words at equal weight, newer first; at most MISS_SHOW offered (asks past it too), the other lines that matter reachable in the opened list (more), only the rest marked dropped (in Messages) -> {top, rest, more, asks, dropped}
//   - missRank(note, day) -> 2 an ask whose deadline (entry.missAsk, a day) is still to come, 1 flagged must-show (entry.missFloor >= 3), 0 otherwise
//   - missWeight(text, entry?) -> how much a missed line matters (an entry its sayer flagged with missFloor counts at least that): an ask or decision, harm or loss, your own things, asked work that stopped, food ground given out, a warning, a person by name; Haven's routine (MISS_ROUTINE) is 0
//   - screenWords(text) -> string: a log line as a screen says it: a trust change printed as a number ("(Trust +5.)", "Trust -5.", "trust +3", "Trust in you: -8") becomes words (trustShiftWords), and the grid's "Travel 1 tile to X." becomes "You reach the X."; nothing else changes. The log keeps its numbers (tests, analyzers, missWeight read the original)
//   - feedCount(day) -> {produced, shown:{surface:n}, listed, listedAt:{surface:n}, filtered:{reason:n}, unseen}: the accounting a sim asserts on (all days when day is omitted)
// rules:
//   - nothing_dropped: every noted line ends shown on a surface, listed at night, or filtered with a recorded reason; the night takes every line still unseen
//   - growth_felt: bookkeeping lines stay filtered here as in playLine (growth is felt, not named); their reason is recorded, never silent
//   - off_state: notes live on Game._feed, settled ones past the cap fold into Game._feedPast (not state): a reload loses unseen lines, never a save field
// consumes:
//   - Game.log, Game.emit (calls feedNote), Game.tbfight, Game.state.activeContest
(function () {
  'use strict';
  const S = globalThis.Scattering;
  if (!S || !S.Game) return;
  const G = S.Game;

  const MISS_ROUTINE = [/^You catch fragments by the fire/, /\bwanders off\b/, /\bheads out (to|for)\b/, /\bsets out to find\b/, /\bshowed .*"remember it\."/, /has been turning over/, /^INNER VOICE/, /spends the afternoon with/, /is showing everyone/, /and practice — one gift/, /The pantry won't fill itself/];
  const MISS_SHOW = 5;              // missed lines offered at night or first light; the rest stay in Messages
  const CAP = 200;                  // notes kept (a long day of a busy System)
  const MARK = '\u{1F4FA}';         // 📺
  // What the last action said. Bookkeeping lines (experience, the System's
  // notes, journal resonance, "(Studying this teaches you. X: 2/4)") stay in
  // the classic log: growth is felt at night, never counted here. Also the
  // classic clock banner ("— MIDDAY — Honest work hours.") and the grid's
  // "Travel 1 tile to …": the screen already shows the time and place.
  const META = [/^\(.*\)\.?$/, /\bXP\b/, /^The System notes/i, /^\u{1F4D3}/u, /\b\d+\s*\/\s*\d+\)?\.?$/, /^— [A-Z][A-Z ]+ —/, /^Travel \d+ tiles? to [^.]*\.?$/];

  // Lines that are drawing, not talk: a rule between beats, the arena's map
  // (the fight screen draws the arena itself).
  const DECOR = [
    { re: /^[─—\-=_\s]{3,}$/, why: 'decoration (a rule between beats)' },
    { re: /^Arena: /, why: 'decoration (the arena map; the fight screen draws it)' },
  ];
  function body(t) { return String(t).replace(/^\u{1F4FA}\s*(SYSTEM:\s*)?/u, '').replace(/^"|"$/g, '').trim(); }
  function clean(e) {
    const t = (e && typeof e === 'object') ? (e.text || String(e)) : String(e);
    return String(t).replace(/<\/p>/gi, ' ').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').replace(/\s*\(\d+ ticks?\)\.?$/, '').replace(/\s*Full encounter report in Messages\.?/, '').trim();
  }
  function surfaceOf(e) { return (e && typeof e === 'object') ? (e.surface || 'narration') : 'narration'; }
  function notes() { return (G._feed = G._feed || []); }
  function noteFor(e) { const n = notes(); for (let k = n.length - 1; k >= 0; k--) if (n[k].e === e) return n[k]; return null; }
  function blank() { return { produced: 0, shown: {}, listed: 0, listedAt: {}, filtered: {}, unseen: 0 }; }
  function tally(out, n) {
    out.produced++;
    if (n.shown) out.shown[n.shown] = (out.shown[n.shown] || 0) + 1;
    else if (n.listed) { out.listed++; out.listedAt[n.listed] = (out.listedAt[n.listed] || 0) + 1; }
    else if (n.filtered) out.filtered[n.filtered] = (out.filtered[n.filtered] || 0) + 1;
    else out.unseen++;
  }
  function merge(out, t) {
    out.produced += t.produced; out.listed += t.listed; out.unseen += t.unseen;
    for (const k of ['shown', 'listedAt', 'filtered']) for (const [a, b] of Object.entries(t[k])) out[k][a] = (out[k][a] || 0) + b;
  }
  function today() { return ((G.state && G.state.scholar) || {}).day || 0; }

  Object.assign(G, {
    feedNote(e) {
      if (!e) return;
      const text = clean(e);
      const n = { e, text, day: today(), part: G.dayPart || 0, shown: null, listed: false, filtered: null };
      // Where it was said: a live fight's log and a contest's arena show it as it happens.
      if (G.tbfight && !G.tbfight.over) n.shown = 'fight';
      else if (G.state && G.state.activeContest && G.state.activeContest.arenaSuspended) n.shown = 'arena';
      else if (surfaceOf(e) !== 'narration' && surfaceOf(e) !== 'feedback') n.filtered = 'not narration (' + surfaceOf(e) + ')';
      else if (META.some(re => re.test(text))) n.filtered = 'bookkeeping (growth is felt, not named)';
      else { const why = DECOR.find(d => d.re.test(body(text))); if (why) n.filtered = why.why; }
      const list = notes();
      list.push(n);
      // Past the cap, settled notes fold into a tally per day (feedCount
      // stays whole); unsettled ones are kept for the next dawn or night.
      if (list.length > CAP) {
        const past = (G._feedPast = G._feedPast || {});
        for (let k = 0; k < list.length && list.length > CAP; ) {
          const x = list[k];
          if (!(x.shown || x.listed || x.filtered)) { k++; continue; }
          tally((past[x.day] = past[x.day] || blank()), x);
          list.splice(k, 1);
        }
      }
    },
    playLine(e) {
      const surf = surfaceOf(e);
      if (surf !== 'narration' && surf !== 'feedback') return '';
      const t = clean(e);
      return META.some(re => re.test(t)) ? '' : t;
    },
    playLines(mark, quiet) {
      const log = G.log || [];
      const H = G._playHeld;
      if (H) {
        if (H.mark === undefined) H.mark = mark || null;
        if (H.mark === (mark || null) && H.state === G.state) {
          const read = (a, b) => { const out = []; for (let k = Math.max(0, a); k < b; k++) { const t = G.playLine(log[k]); if (t) out.push({ text: t, e: log[k] }); } return out; };
          const from = mark && mark.at ? log.lastIndexOf(mark.at) + 1 : 0, to = H.first ? log.lastIndexOf(H.first) : -1;
          const before = mark && to > from ? read(from, to).slice(-3) : [];
          return before.concat(H.items, read(H.at ? log.lastIndexOf(H.at) + 1 : 0, log.length)).map(x => ({ text: x.text, e: x.e, held: true }));
        }
        G._playHeld = null;
      }
      if (mark) {
        const i = mark.at ? log.lastIndexOf(mark.at) : -1;
        const out = [];
        for (let k = Math.max(0, i + 1); k < log.length; k++) { const t = G.playLine(log[k]); if (t) out.push({ text: t, e: log[k] }); }
        if (out.length || quiet) return out;
      }
      for (let i = log.length - 1; i >= 0; i--) { const t = G.playLine(log[i]); if (t) return [{ text: t, e: log[i] }]; }
      return [];
    },
    playHold(items, first) {
      const log = G.log || [];
      G._playHeld = { items: (items || []).slice(), first: first || null, at: log.length ? log[log.length - 1] : null, state: G.state, mark: undefined };
    },
    // Not a fight's own: the grid's how-to (tap a tile), whose turn it is
    // (the screen says it), the Codex closing a page, and what the System
    // says unless it speaks of a foe on the field. What the System said
    // there unread is told with the rest of its talk at night.
    fightLine(t, foes) {
      if (/Turn-based now|Tap a tile/i.test(t) || /^\u{1F4D6} The (entry|Codex)\b/u.test(t)) return false;
      // Bookkeeping (what you came to understand, the food an ability burned)
      // follows the line that says what the ability did, and pushed it off.
      if (/^\u{1F4D3}/u.test(t) || /^\([\u2212-]\d+ kcal \u2014 food becomes /.test(t)) return false;
      if (!/^\u{1F4FA}/u.test(t)) return true;
      const low = t.toLowerCase();
      return !/['\u2019]s turn"?$/.test(t) && (foes || []).some(f => low.indexOf(String(f.name || '').toLowerCase().replace(/^the /, '')) >= 0);
    },
    playShow(items, surface) {
      for (const it of items || []) {
        if (!it || !it.e) continue;
        const n = noteFor(it.e);
        if (n && !n.shown) n.shown = surface || 'place';
        const m = (G._miss || []).find(x => x.e === it.e);
        if (m && m.seen !== 'opened') m.seen = surface || 'place';
      }
      return G.screenWords((items || []).map(it => it.text).join(' '));
    },
    // TRUST IN WORDS AT THE SCREEN (w12 2026-12-25, coordinator: "Growth is
    // felt" / "If you don't know, it doesn't show"): about 150 log lines
    // print a trust change as a number. The log keeps them (tests and
    // analyzers read it, missWeight ranks it); each screen that draws a log
    // line passes it through here. Only the known forms; every other number
    // (kcal, days, HP, tension) comes through unchanged.
    screenWords(text) {
      let t = String(text == null ? '' : text);
      // THE TILE DAY'S WORDS FOR A STEP ONTO NEW GROUND (tile polish,
      // 2026-12-31): the grid's "Travel 1 tile to trail edge." is the old
      // journey wording; the board says where you are now. The log keeps it.
      t = t.replace(/^Travel \d+ tiles? to ([^.\n]+)\./, (m, nm) => 'You reach ' + (/^[A-Z]/.test(nm) ? nm : 'the ' + nm) + '.');
      if (!/[Tt]rust/.test(t)) return t;
      const words = (n) => { try { return G.trustShiftWords ? G.trustShiftWords(n) : (n > 0 ? 'trust grows' : n < 0 ? 'trust falls' : 'trust holds'); } catch (err) { console.warn('[systemFeed] trust words', err); return n > 0 ? 'trust grows' : 'trust falls'; } };
      const num = (sign, d) => (sign === '-' || sign === '\u2212' ? -1 : 1) * Number(d);
      const keepCase = (T, w) => T === 'T' ? w.charAt(0).toUpperCase() + w.slice(1) : w;
      return t
        // "Trust in you: -8", "Trust with Ashford: +3"
        .replace(/\b([Tt])rust (in|with) ([^:()\n]{1,40}): ([+\u2212-]?)(\d+)/g, (m, T, prep, who, sign, d) => keepCase(T, words(num(sign || '+', d)).replace(/^trust/, `trust ${prep} ${who}`)))
        // "(Trust +5.)", "Trust -5.", "trust +3 with each", "trust -15)"
        .replace(/\b([Tt])rust ([+\u2212-])\s?(\d+)/g, (m, T, sign, d) => keepCase(T, words(num(sign, d))));
    },
    feedTonight(day) { return G.feedTake(day, 2, 'night'); },
    feedDawn(day) { return G.feedTake(day, 1, 'dawn'); },
    feedTake(day, n, surface) {
      const d = day == null ? today() : day;
      const open = notes().filter(n => !n.shown && !n.listed && !n.filtered && n.day <= d);
      // Best first: the System's own quoted lines (its voice), then the
      // longer ones; ties keep the order they were said.
      const score = n => (/SYSTEM: "/.test(n.text) ? 1000 : 0) + Math.min(400, n.text.length);
      const ranked = open.map((n, i) => ({ n, i })).sort((a, b) => score(b.n) - score(a.n) || a.i - b.i).map(x => x.n);
      const top = ranked.slice(0, n), rest = ranked.slice(n);
      for (const x of top) x.shown = surface;
      for (const x of rest) x.listed = surface;
      const order = arr => arr.slice().sort((a, b) => open.indexOf(a) - open.indexOf(b)).map(n => G.screenWords(n.text));
      return { top: order(top), rest: order(rest) };
    },
    // ---- Words the top line never let you read (blind study 1, B1) ----
    // Every narration line said outside a fight, an arena and a talk is
    // noted until a screen shows it in full. A line the top line cut short
    // ("...") and the player never opened, or one pushed off by later lines
    // before any screen drew it, is still unread: the night lists the day's,
    // first light the night's. Off-state like the broadcast's notes.
    missNote(e) {
      if (!e) return;
      const text = clean(e);
      if (!text || text.indexOf(MARK) >= 0) return;
      if (surfaceOf(e) !== 'narration' && surfaceOf(e) !== 'feedback') return;
      if (META.some(re => re.test(text)) || DECOR.some(d => d.re.test(body(text)))) return;
      if ((G.tbfight && !G.tbfight.over) || (G.state && G.state.activeContest && G.state.activeContest.arenaSuspended)) return;
      try { const conv = (G.state && G.state.village && G.state.village.conv) || {}; if (Object.values(conv).some(c => c && c.active)) return; } catch (err) { console.warn('[systemFeed] talk', err); }
      const list = (G._miss = G._miss || []);
      list.push({ e, text, day: today(), part: G.dayPart || 0, seen: null, listed: null });
      if (list.length > CAP) { const k = list.findIndex(x => x.seen || x.listed); list.splice(k >= 0 ? k : 0, 1); }
    },
    // A screen drew these lines but cut them short: unread until opened.
    playCut(items) {
      for (const it of items || []) { const n = it && it.e && (G._miss || []).find(x => x.e === it.e); if (n && n.seen !== 'opened') n.seen = null; }
    },
    // Only what matters to a decision or to a person at Haven is offered,
    // best first and at most MISS_SHOW (2026-12-24, after "+49 more" at the
    // dawn of day 2: nobody reads 49 lines, and they buried the death at
    // the top). The rest stay in Messages (the log); they are marked
    // dropped, never silently lost. -> {top, rest, dropped}
    missWeight(text, e) {
      const t = String(text || '');
      // Haven's routine (who walks out, gossip at the fire, a lesson passed
      // on, a plant mulled over) stays in Messages.
      if (MISS_ROUTINE.some(re => re.test(t))) return 0;
      let w = 0;
      // A line its sayer flagged as one that must show (seenWord.js: dangerous
      // sign, or the first news of a kind), by what it is, never by its words.
      if (e && typeof e === 'object' && (e.missFloor | 0) > 0) w = e.missFloor | 0;
      if (/\((Talk to|Ask them|Answer)|weigh in|wants to know|asks you|\?"/.test(t)) w += 4;
      if (/\b(died|dead|death|killed|dying|hurt|hurting|wounded|bleed|sick|fever|poison|starv|thirst|stole|stolen|raid|missing|lost|left Haven|ran off)/i.test(t)) w += 4;
      if (/\byour (snare|snares|net|nets|trap|traps|line|pack|fire|camp|garden|bed|beds|stash|cache)\b|\byou (caught|found|lost|were|got|took|owe|promised)\b/i.test(t)) w += 2;
      if (/[\u26A0\u2620\u{1F480}\u{1FA78}]|\b(beast|monster|danger|warning)\b/iu.test(t)) w += 1;
      // What a master took, waited for or sent back (tributeWeek.js, w8
      // 2026-12-25): Haven's food and its standing with the master, and the
      // next week's answer, rest on it. It ranks with a death or a sickness
      // (4 and a name), above an open question (4): in the famine the card
      // is for, a crowded morning of sickness and asks had dropped it.
      if (/\b(tribute|owed|arrears)\b|off Haven's shelf|comes the other way/i.test(t)) w += 5;
      // Work you asked for that has stopped, and food ground that has given
      // out: both wait on what you do next (w5 2026-12-24).
      if (/"I'm not doing that for you any more\."|\bstop .{3,40} until you ask again\./.test(t)) w += 4;
      if (/The village needs new ground\.|the water's fished out\./.test(t)) w += 3;
      try {
        const v = (G.state && G.state.village) || {};
        for (const id of v.roster || []) {
          if (id === G.villagerId) continue;
          const nm = String((G.displayName && G.displayName(id)) || '');
          const first = /^(A|An|The)\s/.test(nm) ? '' : nm.split(' ')[0];
          if (first && first.length > 2 && new RegExp('\\b' + first.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(t)) { w += 1; break; }
        }
      } catch (err) { console.warn('[systemFeed] miss names', err); }
      return w;
    },
    // THE RANKING (feed lane 2026-12-28, after the audience trial, a 3-day
    // ask, lost the last place to older lines of equal weight; "Decisions,
    // not chores"): a line that asks you to decide by a day still to come
    // (missRank 2: its sayer flagged missAsk, comms.js mustShowSaid) comes
    // first, soonest due first, and is always offered, past MISS_SHOW too.
    // Then by weight; at equal weight a line its sayer flagged must-show
    // (missFloor) before one weighed by its words; then newer first. Past
    // MISS_SHOW a line that matters (weight >= 3) stays reachable in the
    // opened list (more), never dropped; only what does not matter is left
    // to Messages, marked dropped.
    missRank(x, d) {
      const e = x && x.e;
      if (e && typeof e === 'object' && e.missAsk != null && Number(e.missAsk) >= d) return 2;
      return e && typeof e === 'object' && (e.missFloor | 0) >= 3 ? 1 : 0;
    },
    missedTake(day, n, surface) {
      const d = day == null ? today() : day;
      const open = (G._miss || []).filter(x => !x.seen && !x.listed && x.day <= d);
      for (const x of open) x.listed = surface;
      const ranked = open.map((x, i) => ({ x, i, w: G.missWeight(x.text, x.e), k: G.missRank(x, d) }))
        .filter(r => r.w >= 3 || r.k === 2)
        .sort((a, b) => (b.k === 2) - (a.k === 2) || (a.k === 2 ? Number(a.x.e.missAsk) - Number(b.x.e.missAsk) : 0) || b.w - a.w || b.k - a.k || b.i - a.i);
      const asks = ranked.filter(r => r.k === 2).length;
      const shown = ranked.slice(0, Math.max(MISS_SHOW, asks)).map(r => r.x), more = ranked.slice(shown.length).map(r => r.x);
      for (const x of more) x.more = true;
      for (const x of open) if (shown.indexOf(x) < 0 && more.indexOf(x) < 0) x.dropped = true;
      // Ranked on the original line (missWeight above); shown in words.
      const words = arr => arr.map(x => G.screenWords(x.text));
      return { top: words(shown.slice(0, n)), rest: words(shown.slice(n)), more: words(more), asks: words(shown.slice(0, asks)), dropped: open.length - shown.length - more.length };
    },
    missedTonight(day) { return G.missedTake(day, 2, 'night'); },
    missedDawn(day) { return G.missedTake(day, 2, 'dawn'); },
    feedCount(day) { // wired-exempt: the sims' accounting (test-system-feed.js, the playloop policy); no screen counts lines
      const out = blank();
      for (const [d, t] of Object.entries(G._feedPast || {})) if (day == null || Number(d) === day) merge(out, t);
      for (const n of notes()) if (day == null || n.day === day) tally(out, n);
      return out;
    },
  });
})();
