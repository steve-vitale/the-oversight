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
//   - playShow(items, surface) -> string: the text a screen shows for these lines; System lines among them count as shown on that surface
//   - feedTonight(day) -> {top:[text], rest:[text]}: the System lines no screen has shown yet, best first; the top two count as shown at night, the rest as in the night's opened list
//   - feedDawn(day) -> {top, rest}: the same at first light: the best one on the dawn screen, the rest in its opened list
//   - feedTake(day, n, surface) -> {top, rest}: the taker both use
//   - missNote(entry): called by Game.emit for every other narration line (not in a fight, an arena or a talk): noted until a screen shows it in full
//   - playCut(items): a screen drew these lines cut short ("..."): unread again until the line is opened (playShow(items, 'opened'))
//   - missedTonight(day) / missedDawn(day) -> {top:[text], rest:[text]}: the narration lines no screen let you read, oldest first, for the night's and first light's "You may have missed"; taken once
//   - missedTake(day, n, surface): the taker both use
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
      if (mark) {
        const i = mark.at ? log.lastIndexOf(mark.at) : -1;
        const out = [];
        for (let k = Math.max(0, i + 1); k < log.length; k++) { const t = G.playLine(log[k]); if (t) out.push({ text: t, e: log[k] }); }
        if (out.length || quiet) return out;
      }
      for (let i = log.length - 1; i >= 0; i--) { const t = G.playLine(log[i]); if (t) return [{ text: t, e: log[i] }]; }
      return [];
    },
    playShow(items, surface) {
      for (const it of items || []) {
        if (!it || !it.e) continue;
        const n = noteFor(it.e);
        if (n && !n.shown) n.shown = surface || 'place';
        const m = (G._miss || []).find(x => x.e === it.e);
        if (m && m.seen !== 'opened') m.seen = surface || 'place';
      }
      return (items || []).map(it => it.text).join(' ');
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
      const order = arr => arr.slice().sort((a, b) => open.indexOf(a) - open.indexOf(b)).map(n => n.text);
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
    missedTake(day, n, surface) {
      const d = day == null ? today() : day;
      const open = (G._miss || []).filter(x => !x.seen && !x.listed && x.day <= d);
      for (const x of open) x.listed = surface;
      return { top: open.slice(0, n).map(x => x.text), rest: open.slice(n).map(x => x.text) };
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
