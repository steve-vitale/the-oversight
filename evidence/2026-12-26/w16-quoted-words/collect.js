'use strict';
// node collect.js <root> <seed> <policy> <days>: one run, read only. A row a day (after the night), and totals.
const path = require('path'); const [root, seedS, pol, daysS] = process.argv.slice(2); process.chdir(root);
const { loadGame, setupGame, runDays, quietLog } = require(path.join(root, 'scripts/sim-harness'));
const policy = require(path.join(root, 'scripts/policies', pol))[pol];
const sum = a => a.reduce((s, x) => s + (Number(x) || 0), 0), num = x => Number(x) || 0;
(async () => {
  const { Game: G } = await loadGame({ seed: +seedS, mode: 'hauls', landing: 'varied', fullTelemetry: false });
  const T = { talks: 0, turns: 0, choices: {}, deaths: [], nights: 0, hungry: 0, ate: 0 }, rows = []; let wonDay = null;
  const wrap = (n, f) => { const o = G[n]; if (typeof o !== 'function') throw Error('no ' + n); G[n] = function () { const r = o.apply(this, arguments); f.call(this, r, arguments); return r; }; };
  wrap('startConvo', r => { if (r) T.talks++; });
  wrap('convoTurn', (r, a) => { T.turns++; const k = String(a[1]).split(':')[0]; T.choices[k] = (T.choices[k] || 0) + 1; });
  wrap('registerDeath', function (r, a) { const o = a[0] || {}; if (o.kind === 'person' || o.kind === 'villager') T.deaths.push([G.state.scholar.day, o.cause || null, o.villagerId && G.state.village.roster.includes(o.villagerId) ? 'haven' : 'other']); });
  wrap('villagerMealDay', (r, a) => { if (!r || a[0] === G.villagerId) return; T.nights++; T.ate += num(r.ate); if (!r.fasting && num(r.ate) < 0.6 * num((a[1] || {}).kcalPerDay || 2000)) T.hungry++; });
  const row = () => {
    const s = G.state, v = s.village, day = s.scholar.day, ids = v.roster.filter(i => i !== G.villagerId), xp = v.npcXp || {}, cs = (G.betrayalState().cases || []);
    const last = Object.values(v.contribLog || {}).filter(c => c.day === day - 1);
    rows.push({ day, res: ids.length, trust: ids.length ? sum(ids.map(i => (v.trust || {})[i])) / ids.length : 0, pantry: Math.round(G.pantryKcalLive(v)), water: num((v.water || {}).clean),
      produced: sum(last.map(c => c.produced)), given: Math.round(sum(Object.values(v.giveTrust || {}))), socialThem: Math.round(sum(Object.values(xp).map(x => x.social))), socialYou: num(((s.scholar.tracks || {}).social || {}).xp), talks: T.talks, hungry: T.hungry,
      cases: cs.length, trials: cs.filter(c => c.trial).length, exiles: (v.exiles || []).filter(e => e.how !== 'scattered').length });
  };
  wrap('endDay', () => { row(); if (wonDay == null && G.won) wonDay = G.state.scholar.day; });
  let res, err = null;
  await quietLog(async () => { await setupGame(G); res = await runDays(G, { ...policy }, { days: +daysS }); });
  const v = G.state.village, cs = G.betrayalState().cases || [];
  console.log(JSON.stringify({ root: path.basename(root), seed: +seedS, pol, days: res.days, end: res.endReason, won: !!G.won, wonDay, over: !!G.over, residentsLeft: v.roster.filter(i => i !== G.villagerId).length, runEnd: G.state.runEnd || null, lost: !!G.villageLost || (G.state.runEnd || {}).reason === 'village-lost' || !!(G.state.scatter && G.state.scatter.day != null) || !v.roster.some(i => i !== G.villagerId),
    exiles: (v.exiles || []).map(e => [e.day, e.how]), trials: cs.filter(c => c.trial).map(c => [c.status, (c.trial || {}).verdict || c.verdict || null]), ...T, rows }));
  process.exit(0);
})().catch(e => { console.error(e.stack); process.exit(1); });
