#!/usr/bin/env node
// vassal-road-coverage.js — is the vassal road played, and does it work?
// (agent decision Q24, 2026-12-16; scripts/policies/reference-vassal.js).
//
// One child process per seed (one harness per process), sequential or --par
// 2. Each runs the reference-vassal bot and reads, from the engine's own
// record (hierarchyState links and their notes, pendingNational), what the
// bow brought: the bond (formed day, primary, trust, arrears, broken or not),
// the weeks of tribute paid and short, the primary's calls by kind and how
// they were answered, defense and trade calls, whether the Binding's bar was
// met, whether the Binding staged and how it was answered; with the bot's
// own counters beside them.
//
//   node scripts/vassal-road-coverage.js --from 63001 --n 16 [--days 150] [--par 2] [--out file.json]
// Never goal seeds (5001-5016).
'use strict';
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0 ? process.argv[i + 1] : d; };

async function one(seed, days) {
  const H = require('./sim-harness');
  const { referenceVassal, vassalSummary } = require('./policies/reference-vassal');
  const { Game: G } = await H.loadGame({ seed });
  await H.quietLog(() => H.setupGame(G, 'Columbus, Ohio'));
  // count the engine's own beats as they fire
  const fired = { demands: {}, belongStaged: 0, nationalStaged: {}, defenseCalls: 0, tradeCalls: 0 };
  const pd = G.primaryDemand;
  G.primaryDemand = function () { const r = pd.apply(this, arguments); if (r) fired.demands[r.kind] = (fired.demands[r.kind] || 0) + 1; return r; };
  // runDays makes its own ctx (it takes none): the bot's record is read
  // from the ctx its setup is handed.
  let ctx = { notes: [] };
  const pol = Object.assign({}, referenceVassal, { setup(Game, c) { ctx = c; return referenceVassal.setup(Game, c); } });
  const r = await H.quietLog(() => H.runDays(G, pol, { days }));
  const links = (G.hierarchyState() || []).filter(l => l && l.subordinate === 'haven' && !l.kind);
  const notesBy = (l) => { const c = {}; for (const n of (l.notes || l.log || [])) { const k = (n && (n.kind || n.k)) || '?'; c[k] = (c[k] || 0) + 1; } return c; };
  const st = G.state;
  return {
    seed, days, day: (st.scholar || {}).day, over: !!G.over, runEnd: st.runEnd ? (st.runEnd.reason + (st.runEnd.why ? ':' + st.runEnd.why : '')) : null,
    bonds: links.map(l => ({ primary: l.primary, day: l.day, status: l.status, trust: l.trust, arrears: l.arrears || 0, tribute: l.tributeKcalPerWeek, notes: notesBy(l) })),
    demandsFired: fired.demands,
    national: st.nationalLive || st.national || null,
    nationalRefused: !!st.scaleRefused,
    bot: vassalSummary(ctx),
    errors: (ctx.vassalErrors || []).slice(0, 5),
  };
}

if (process.env.VASSAL_CHILD) {
  one(+process.env.SEED, +process.env.DAYS)
    .then(r => process.stdout.write('\n@@' + JSON.stringify(r) + '\n'))
    .catch(e => process.stdout.write('\n@@' + JSON.stringify({ seed: +process.env.SEED, error: String(e && e.stack || e).slice(0, 600) }) + '\n'));
} else {
  const from = +arg('from', 63001), n = +arg('n', 16), days = +arg('days', 150), par = Math.min(2, +arg('par', 2)), out = arg('out', null);
  if (from <= 5016 && from + n > 5001) { console.error('refusing goal seeds 5001-5016'); process.exit(2); }
  const seeds = Array.from({ length: n }, (_, i) => from + i);
  const rows = [];
  let next = 0;
  const runOne = () => new Promise(res => {
    if (next >= seeds.length) return res();
    const seed = seeds[next++];
    const c = spawn(process.execPath, [__filename], { env: Object.assign({}, process.env, { VASSAL_CHILD: '1', SEED: String(seed), DAYS: String(days) }) });
    let so = '', se = '';
    c.stdout.on('data', d => { so += d; });
    c.stderr.on('data', d => { se += d; if (se.length > 20000) se = se.slice(-10000); });
    c.on('close', () => {
      const line = so.split('\n').find(l => l.startsWith('@@'));
      const row = line ? JSON.parse(line.slice(2)) : { seed, error: 'no result: ' + se.slice(-400) };
      rows.push(row);
      console.error('seed ' + seed + ' ' + (row.error ? 'ERROR' : 'day ' + row.day + ' bonds ' + (row.bonds || []).length));
      runOne().then(res);
    });
  });
  Promise.all(Array.from({ length: par }, runOne)).then(() => {
    rows.sort((a, b) => a.seed - b.seed);
    const ok = rows.filter(r => !r.error);
    const sum = (f) => ok.reduce((a, r) => a + (f(r) || 0), 0);
    const anyBond = ok.filter(r => (r.bonds || []).length);
    const kinds = {};
    for (const r of ok) for (const [k, v] of Object.entries(r.demandsFired || {})) kinds[k] = (kinds[k] || 0) + v;
    const summary = {
      seeds: [from, from + n - 1], days, runs: ok.length, errors: rows.length - ok.length,
      runsWithBond: anyBond.length,
      meanBondDay: anyBond.length ? +(anyBond.reduce((a, r) => a + r.bonds[0].day, 0) / anyBond.length).toFixed(1) : null,
      proposals: sum(r => r.bot.vassalProposals), counters: ok.reduce((a, r) => { for (const [k, v] of Object.entries(r.bot.vassalCounter || {})) a[k] = (a[k] || 0) + v; return a; }, {}),
      tributeWeeksPaid: sum(r => r.bot.vassalTributeWeeksPaid), tributeShort: sum(r => r.bot.vassalTributeShort), tributeUnpaidWeeks: sum(r => r.bot.vassalTributeUnpaidWeeks),
      tributeKcal: sum(r => r.bot.vassalTributeKcal),
      demandsFired: kinds, demandsAnswered: ok.reduce((a, r) => { for (const [k, v] of Object.entries(r.bot.vassalDemands || {})) a[k] = (a[k] || 0) + v; return a; }, {}),
      defenseCalls: sum(r => r.bot.vassalDefenseCalls), tradeCalls: sum(r => r.bot.vassalTradeCalls),
      arrearsDays: sum(r => r.bot.vassalArrearsDays), bondDays: sum(r => r.bot.vassalBondDays),
      trustMaxMean: anyBond.length ? +(anyBond.reduce((a, r) => a + (r.bot.vassalTrustMax || 0), 0) / anyBond.length).toFixed(1) : null,
      realmSizeMax: Math.max(0, ...ok.map(r => r.bot.vassalRealmSizeMax || 0)),
      runsBindingBarMet: ok.filter(r => r.bot.vassalBindingReadyDay).length,
      runsBindingStaged: ok.filter(r => (r.bot.vassalNationalStaged || {}).belong).length,
      bindingAnswers: ok.reduce((a, r) => { for (const [k, v] of Object.entries(r.bot.vassalBinding || {})) a[k] = (a[k] || 0) + v; return a; }, {}),
      otherCourtsStaged: ok.reduce((a, r) => { for (const [k, v] of Object.entries(r.bot.vassalNationalStaged || {})) if (k !== 'belong') a[k] = (a[k] || 0) + v; return a; }, {}),
      headshipsDeclined: sum(r => r.bot.vassalHeadshipDeclined), switches: ok.filter(r => r.bot.vassalSwitched).length,
      bondsBroken: ok.filter(r => (r.bonds || []).some(b => b.status !== 'active')).length,
      runEnds: ok.reduce((a, r) => { const k = r.runEnd || (r.over ? 'over' : 'alive'); a[k] = (a[k] || 0) + 1; return a; }, {}),
      meanEndDay: ok.length ? +(ok.reduce((a, r) => a + (r.day || 0), 0) / ok.length).toFixed(1) : null,
    };
    console.log(JSON.stringify(summary, null, 1));
    if (out) { fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true }); fs.writeFileSync(out, JSON.stringify({ summary, rows }, null, 1)); }
  });
}
