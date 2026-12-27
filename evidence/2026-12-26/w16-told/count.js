'use strict';
// node away.js <root> <seed> <policy> <days>: of villagers accused in a case that reaches a moot, how many are out when it is called, and could someone at Haven have told them first. Read only.
const path = require('path'); const [root, seedS, pol, daysS] = process.argv.slice(2); process.chdir(root);
const { loadGame, setupGame, runDays, quietLog } = require(path.join(root, 'scripts/sim-harness'));
const policy = require(path.join(root, 'scripts/policies', pol))[pol];
(async () => {
  const { Game: G } = await loadGame({ seed: +seedS, mode: 'hauls', landing: 'varied', fullTelemetry: false });
  const C = {}, calls = []; const wrap = (n, f) => { const o = G[n]; if (typeof o !== 'function') throw Error('no ' + n); G[n] = function () { return f.call(this, o, arguments); }; };
  const day = () => G.state.scholar.day;
  // Could be told now: they are home, on their feet or not, and somebody else who is not in the dock is there to say it.
  const met = c => { for (const a of c.accused) { if (G.isPlayer(a) || !G.mootHome(a)) continue; const by = (G.state.village.roster || []).filter(id => id !== a && !c.accused.includes(id) && G.mootAttends(id)); if (by.length) { const e = C[c.id] = C[c.id] || {}; if (!(a in e)) e[a] = { day: day(), after: day() - c.day, onlyPlayer: by.every(id => G.isPlayer(id)) }; } } };
  const look = () => { for (const c of (G.betrayalState().cases || [])) if (['open', 'dormant', 'advisory'].includes(c.status) && !c.trial) met(c); };
  wrap('endDay', function (o, a) { try { look(); } catch (e) { console.error(e.message); } const r = o.apply(this, a); return r; });
  let last = -1; wrap('tickAction', function (o, a) { const r = o.apply(this, a); const k = day() * 4 + this.dayPart; if (k !== last) { last = k; look(); } return r; });
  wrap('callMoot', function (o, a) { const c = this.getCase(a[0]), fresh = c && !c.trial && ['open', 'dormant'].includes(c.status);
    const c_day = day(); if (fresh) for (const x of c.accused) if (!this.isPlayer(x)) { const aw = ((this.state.village.away || {})[x]) || null, t = (C[c.id] || {})[x] || null; calls.push({ case: c.id, charge: c.charge, opened: c.day, day: day(), byPlayer: !a[1] || this.isPlayer(a[1]), who: x, gone: !(this.state.village.roster || []).includes(x), home: this.mootHome(x), away: aw && (aw.kind || aw.reason || aw.why || true), saidBack: aw ? aw.saidBack || null : null, met: t, told: (c.told || {})[x] || null, wentOut: null, i: c.id + '@' + day() }); }
    const r = o.apply(this, a); if (fresh) for (const k of calls) if (k.i === c.id + '@' + c_day) { k.wentOut = (c.wentOut || []).includes(k.who); k.away2 = !this.mootHome(k.who); k.res = [c.status, c.resolution || null]; k.votes = c.trial ? c.trial.votes.map(w => [w.vote, w.score, Math.round(10 * this.wentOutLean(c, w.vid)) / 10]) : null; } return r; });
  let holds = 0; wrap('objPostChore', function (o, a) { if (a[1] === 'case') holds++; return o.apply(this, a); });
  await quietLog(async () => { await setupGame(G); await runDays(G, { ...policy }, { days: +daysS }); });
  console.log(JSON.stringify({ seed: +seedS, pol, day: day(), holds, tolds: (G.betrayalState().cases || []).flatMap(c => Object.values(c.told || {}).map(t => t.stays)), cases: (G.betrayalState().cases || []).length, calls })); process.exit(0);
})().catch(e => { console.error(e.stack); process.exit(1); });
