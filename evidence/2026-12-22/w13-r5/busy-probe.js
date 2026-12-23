// Busy-work audit probe (w13 r3, scratch; never committed). Runs one bot run
// and records, for each press of the audited verbs the bot makes: the day,
// the verb, the card it answered (the menu row the player sees), the state
// paths the press changed (state minus pacing; the log is off-state), and
// whether it repeated the last press of that verb on an unchanged card.
//   ROOT=<worktree> node busy-probe.js <seed> <days> <policy> <out.json>
const path = require('path'), fs = require('fs'), crypto = require('crypto');
const ROOT = process.env.ROOT || path.resolve(__dirname, '../../..');
const { loadGame, setupGame, quietLog, runDays } = require(path.join(ROOT, 'scripts/sim-harness'));
const SV = require(path.join(ROOT, 'scripts/sim-value-probe'));
const seed = +process.argv[2] || 34001, days = +process.argv[3] || 100, pol = process.argv[4] || 'playloop', out = process.argv[5];
const h = (x) => { try { return crypto.createHash('sha1').update(JSON.stringify(x) || 'u').digest('hex').slice(0, 12); } catch (e) { return 'x'; } };
const skip = new Set(['pacing', 'telemetry']);
function paths(G) {
  const m = {}, S = G.state || {};
  for (const k of Object.keys(S)) {
    if (skip.has(k)) continue;
    const v = S[k];
    if (v && typeof v === 'object' && !Array.isArray(v)) for (const c of Object.keys(v)) m[k + '.' + c] = h(v[c]);
    else m[k] = h(v);
  }
  return m;
}
const diff = (a, b) => { const o = []; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (a[k] !== b[k]) o.push(k); return o; };
const strip = (o) => o && JSON.parse(JSON.stringify(o, (k, v) => (typeof v === 'function' ? undefined : v)));
(async () => {
  const base = SV.policyFor(pol);
  const { Game: G } = await loadGame({ seed, fullTelemetry: false });
  await quietLog(() => setupGame(G, null));
  const day = () => ((G.state.scholar || {}).day || 0);
  const R = { seed, pol, presses: [], offered: {}, daysRun: 0 };
  let inPol = 0, nest = 0;
  const last = {};
  // card(fn, args): the row the player saw for this press, and the menu size.
  const card = (fn, a) => {
    try {
      if (fn === 'gardenDo') { const gc = G.gardenChoices(); const c = (gc.choices || []).find(x => x.id === a[0]); return { row: c && { label: c.label, note: c.note, reason: c.reason, ok: c.ok }, n: (gc.choices || []).filter(x => x.ok).length, raise: gc.raise, say: gc.outlook && gc.outlook.line }; }
      if (fn === 'havenGatherDo') { const gs = G.havenGatherings(); const L = Array.isArray(gs) ? gs : (gs && gs.list) || []; const c = L.find(x => x.id === a[0]); return { row: c && { label: c.label, sub: c.sub, ok: c.ok, why: c.why }, n: L.filter(x => x.ok !== false).length }; }
      if (fn === 'havenAnswer') { const as = G.havenAsks() || []; const q = as.find(x => String(x.id) === String(a[0])); return { row: q && { kind: q.kind, text: q.text, choices: (q.choices || []).map(c => [c.id, c.label, c.sub, c.ok]) }, n: q ? (q.choices || []).filter(c => c.ok !== false).length : 0 }; }
      if (fn === 'havenPersonDo') { const acts = G.havenPersonActs(a[0]) || []; const c = acts.find(x => x.id === a[1]); const o = c && c.opts && a[2] != null ? c.opts.find(x => String(x.id) === String(a[2])) : null; return { row: c && { label: c.label, sub: c.sub, ok: c.ok, opt: o && [o.label, o.sub, o.ok, o.why] }, n: acts.length, standing: strip(((G.state.village || {}).assignments || {})[a[0]] || null) }; }
      if (fn === 'fieldDo') { const cs = G.fieldChoices() || []; const c = cs.find(x => x.id === a[0]); return { row: c && { label: c.label, promise: c.promise, cost: c.cost }, n: cs.length, ids: cs.map(x => String(x.id).replace(/:.*/, '')) }; }
      if (fn === 'donateMaterial') { return { row: { mat: a[0], units: a[1] }, n: 1 }; }
      if (fn === 'journeyStay') { return { row: { stay: 1 }, n: 1 }; }
    } catch (e) { return { err: String(e && e.message) }; }
    return null;
  };
  const key = (fn, a) => {
    if (fn === 'gardenDo' || fn === 'havenGatherDo' || fn === 'fieldDo') return fn + ':' + String(a[0]).replace(/:\w{6,}$/, '');
    if (fn === 'havenAnswer') { try { const q = (G.havenAsks() || []).find(x => String(x.id) === String(a[0])); return fn + ':' + (q ? q.kind : 'gone') + ':' + a[1]; } catch (e) { return fn + ':?'; } }
    if (fn === 'havenPersonDo') return fn + ':' + a[1] + (a[2] != null ? ':' + a[2] : '');
    if (fn === 'donateMaterial') return fn + ':' + a[0];
    return fn;
  };
  for (const fn of ['gardenDo', 'havenGatherDo', 'havenAnswer', 'havenPersonDo', 'fieldDo', 'donateMaterial', 'journeyStay']) {
    const orig = G[fn]; if (typeof orig !== 'function') continue;
    G[fn] = function () {
      const a = [].slice.call(arguments);
      if (!inPol || nest) return orig.apply(this, a);
      nest++;
      let k, c, p0, r;
      try { k = key(fn, a); c = card(fn, a); p0 = paths(G); } catch (e) { k = fn; }
      try { r = orig.apply(this, a); } finally { nest--; }
      try {
        const ch = diff(p0, paths(G));
        const sig = h(c);
        const L = last[k];
        const rep = !!(L && L.sig === sig);
        R.presses.push({ d: day(), k, ch, rep, repNoop: rep && !ch.length, same: L ? L.d === day() : false, ok: r && typeof r === 'object' ? r.ok : r, card: c });
        last[k] = { sig, d: day() };
      } catch (e) { R.presses.push({ d: day(), k, err: String(e.message) }); }
      return r;
    };
  }
  // What the field shows: each day, which choice kinds the bot's fieldChoices
  // reads put on the card (counted once per day per kind).
  R.fieldShown = {}; const fcSeen = {};
  const fc = G.fieldChoices; if (typeof fc === 'function') G.fieldChoices = function () { const r = fc.apply(this, arguments); try { for (const c of (r || [])) { const k = String(c.id).replace(/:.*/, '') + (c.ok === false ? ':blocked' : ''); const dk = day() + '|' + k; if (!fcSeen[dk]) { fcSeen[dk] = 1; R.fieldShown[k] = (R.fieldShown[k] || 0) + 1; } } } catch (e) { /* */ } return r; };
  R.asksPerEvening = [];
  // What the evening shows (sampled at each daily hook): Haven's rows and asks.
  const sample = () => {
    try { const gs = G.havenGatherings(); const L = Array.isArray(gs) ? gs : (gs && gs.list) || []; for (const g of L) { const k = 'gather:' + String(g.id).replace(/:.*/, '') + (g.ok === false ? ':blocked' : ''); R.offered[k] = (R.offered[k] || 0) + 1; } } catch (e) { /* */ }
    try { const qs = G.havenAsks() || []; R.asksPerEvening.push(qs.length); for (const q of qs) { const k = 'ask:' + q.kind; R.offered[k] = (R.offered[k] || 0) + 1; } } catch (e) { /* */ }
    try { const gc = G.gardenChoices(); if (gc && gc.raise) R.offered['garden:raise'] = (R.offered['garden:raise'] || 0) + 1; for (const c of (gc.choices || [])) if (c.ok) { const k = 'garden:' + c.id; R.offered[k] = (R.offered[k] || 0) + 1; } } catch (e) { /* */ }
    R.daysRun++;
  };
  const policy = Object.assign({}, base);
  for (const hk of ['setup', 'upkeep', 'daily', 'fight', 'contest', 'pending']) {
    if (typeof base[hk] !== 'function') continue;
    policy[hk] = function () { inPol++; let r; try { r = base[hk].apply(base, arguments); } finally { inPol--; } if (hk === 'daily') sample(); return r; };
  }
  let lastCtx = null; const dl = policy.daily;
  policy.daily = function (Gm, ctx) { lastCtx = ctx; return dl.apply(this, arguments); };
  await quietLog(() => runDays(G, policy, { days }));
  R.end = { day: day(), over: !!G.over, won: !!G.won };
  R.counters = {}; for (const [k, v] of Object.entries(lastCtx || {})) if (typeof v === 'number') R.counters[k] = v;
  const s = JSON.stringify(R);
  if (out) fs.writeFileSync(out, s); else console.log(s.slice(0, 2000));
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
