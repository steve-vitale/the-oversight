// courtshape-analyze-20261205.js — verdict vs prereg bars (arm
// sim-courtshape-a). Copy-extended from courtconfirm-analyze: same
// classifySeed, three legs (census/feast/shaped), pilot-gate + frozen
// bars (gate / primary national-margin+answer-rate / guardrails
// deaths+starvation+panel / flip rule). Reads
// perseed-courtshape-a/courtshape-{census,feast,shaped}-s*.json
'use strict';
const path = require('path');
const fs = require('fs');
const SEEDS = [150701,150702,150703,150704,150705,150706,150707,150708,150709,150710,150711,150712,150713,150714,150715,150716];
function classifySeed(j) {
  const daily = j.daily || [];
  const calls = j.calls || {};
  const staged = (calls.stageNationalBeat || []).map(c => ({ day: c.day, shape: c.args && c.args[0] }));
  const answers = (calls.answerNationalChoice || []).map(c => ({ day: c.day, how: c.args && c.args[0], ret: c.ret }));
  const pendingDays = daily.filter(d => d.pendingNational).length;
  const firstPending = daily.find(d => d.pendingNational) || null;
  const nationalEver = daily.some(d => d.nationalLive || d.scaleRank === 'national' || d.scaleRank === 'global');
  const nationalDays = daily.filter(d => d.nationalLive).length;
  const firstNational = daily.find(d => d.nationalLive) || null;
  const regional = daily.some(d => d.networkLive);
  const polityEver = daily.some(d => d.polity);
  const exiledWhilePending = daily.some(d => d.pendingNational && d.exiled);
  const refused = daily.some(d => d.scaleRefused);
  const counterPendingDays = daily.filter(d => d.pendingCounter).length;
  const deaths = j.deaths || [];
  const starv = deaths.filter(d => /starv/i.test(String(d.cause || ''))).length;
  const villagerCombat = deaths.filter(d => !d.player && /combat|expedition|wild/i.test(String(d.cause || ''))).length;
  const exposure = j.gameDays || j.days || 0;
  let blocker = null;
  if (staged.length && !answers.length) {
    if (exiledWhilePending) blocker = 'exiled-answerer';
    else if (refused) blocker = 'scale-refused';
    else if (!firstPending && !pendingDays) blocker = 'beat-died-before-snapshot';
    else blocker = 'policy-pick-absence';
  }
  const pantryAtStage = staged.length ? (() => {
    const d = daily.find(x => x.day >= staged[0].day);
    return d ? d.pantryKcal : null;
  })() : null;
  const last = daily[daily.length - 1] || {};
  return {
    seed: j.seed, leg: j.leg, days: j.days, gameDays: exposure, endReason: j.endReason,
    won: !!j.won, villageLost: !!j.villageLost, maxWave: j.maxWave,
    tableWaiting: !!j.tableWaiting, tableDone: !!j.tableDone,
    regional, polityEver, staged: staged.length, stagedDay: staged.length ? staged[0].day : null,
    stagedShape: staged.length ? staged[0].shape : null, pendingDays,
    answers: answers.length, answerDays: answers.map(a => a.day), answerHows: answers.map(a => a.how),
    nationalEver, nationalDays, firstNationalDay: firstNational ? firstNational.day : null,
    endRank: last.scaleRank || null, blocker, exiledWhilePending, refused,
    counterPendingDays, counterAnswers: (calls.answerCounter || []).length,
    proposes: (calls.proposeLink || []).length,
    proposeCounters: (calls.proposeLink || []).filter(c => c.ret === 'counter').length,
    deaths: deaths.length, starv, villagerCombat,
    deathsPer100: exposure ? +(deaths.length / exposure * 100).toFixed(2) : null,
    starvPer100: exposure ? +(starv / exposure * 100).toFixed(3) : null,
    pantryAtStage, errors: (j.instrumentErrors || []).length,
    deathCauses: deaths.reduce((m, d) => { const k = d.cause || '?'; m[k] = (m[k] || 0) + 1; return m; }, {}),
  };
}
function pool(rows) {
  const exp = rows.reduce((t, r) => t + r.gameDays, 0);
  const d = rows.reduce((t, r) => t + r.deaths, 0);
  const s = rows.reduce((t, r) => t + r.starv, 0);
  const vc = rows.reduce((t, r) => t + (r.villagerCombat || 0), 0);
  return { exposure: exp, deaths: d, starv: s, villagerCombat: vc,
    deathsPer100: exp ? d / exp * 100 : null, starvPer100: exp ? s / exp * 100 : null };
}
function wall(rows) {
  const surv = rows.map(r => r.gameDays).sort((a, b) => a - b);
  const median = surv.length ? surv[Math.floor((surv.length - 1) / 2)] : null;
  return { n: rows.length,
    national: rows.filter(r => r.nationalEver).length,
    table: rows.filter(r => r.tableWaiting || r.tableDone).length,
    wins: rows.filter(r => r.won).length,
    wave4: rows.filter(r => r.maxWave >= 4).length,
    wave5: rows.filter(r => r.maxWave >= 5).length,
    staged: rows.filter(r => r.staged > 0).length,
    answers: rows.reduce((t, r) => t + r.answers, 0),
    medianSurvival: median,
    survived: rows.filter(r => !r.villageLost).length,
    pool: pool(rows) };
}
// pilotGate: first-8 rows per leg; extend iff census staged >=3 AND
// shaped answers >=75% of census-staged seeds (paired).
function pilotGate(census8, shaped8) {
  const stagedSeeds = new Set(census8.filter(r => r.staged > 0).map(r => r.seed));
  const answered = shaped8.filter(r => stagedSeeds.has(r.seed) && r.answers >= 1).length;
  const rate = stagedSeeds.size ? answered / stagedSeeds.size : 0;
  return { staged: stagedSeeds.size, answeredStaged: answered,
    answerRate: +rate.toFixed(3), extend: stagedSeeds.size >= 3 && rate >= 0.75 };
}
// panelRegression: true iff balanced panel compare (census-vs-shaped)
// shows regression_signal on community loss. null = panel not run.
function verdict(censusRows, feastRows, shapedRows, panelRegression) {
  const staged = censusRows.filter(r => r.staged > 0);
  const all = censusRows.concat(feastRows || [], shapedRows || []);
  const gate = censusRows.length === 16 && staged.length >= 6
    && staged.every(r => r.answers === 0)
    && all.every(r => r.errors === 0);
  let primary = null, guardrails = null, feastCheck = null;
  if (shapedRows && shapedRows.length && feastRows && feastRows.length) {
    const stagedSeeds = new Set(staged.map(r => r.seed));
    const answeredStaged = shapedRows.filter(r => stagedSeeds.has(r.seed) && r.answers >= 1).length;
    const answerRate = stagedSeeds.size ? answeredStaged / stagedSeeds.size : 0;
    const natC = censusRows.filter(r => r.nationalEver).length;
    const natF = feastRows.filter(r => r.nationalEver).length;
    const natS = shapedRows.filter(r => r.nationalEver).length;
    primary = { answeredStaged, stagedSeeds: stagedSeeds.size,
      answerRate: +answerRate.toFixed(3),
      nationalCensus: natC, nationalFeast: natF, nationalShaped: natS,
      marginPass: natS >= natF - 2, ratePass: answerRate >= 0.75,
      pass: natS >= natF - 2 && answerRate >= 0.75 };
    const c = pool(censusRows), f = pool(feastRows), p = pool(shapedRows);
    const dDelta = +(p.deathsPer100 - c.deathsPer100).toFixed(2);
    const sDelta = +(p.starvPer100 - c.starvPer100).toFixed(3);
    guardrails = { censusPool: c, shapedPool: p, deathsDeltaPer100: dDelta,
      starvDeltaPer100: sDelta, panelRegression: panelRegression === undefined ? null : panelRegression,
      deathsPass: dDelta <= 2.0, starvPass: sDelta <= 0.15,
      panelPass: panelRegression === false };
    guardrails.pass = guardrails.deathsPass && guardrails.starvPass && guardrails.panelPass;
    feastCheck = { feastPool: f,
      deathsDeltaPer100: +(f.deathsPer100 - c.deathsPer100).toFixed(2),
      starvDeltaPer100: +(f.starvPer100 - c.starvPer100).toFixed(3) };
  }
  const flipGo = !!(gate && primary && primary.pass && guardrails && guardrails.pass);
  return { stagedCount: staged.length, gate, primary, guardrails, feastCheck, flipGo,
    wall: { census: wall(censusRows), feast: feastRows ? wall(feastRows) : null,
      shaped: shapedRows ? wall(shapedRows) : null } };
}
function loadLeg(dir, leg) {
  return SEEDS.map(seed => {
    const f = path.join(dir, 'courtshape-' + leg + '-s' + seed + '.json');
    return fs.existsSync(f) ? classifySeed(JSON.parse(fs.readFileSync(f, 'utf8'))) : null;
  }).filter(Boolean);
}
if (require.main === module) {
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-05', 'perseed-courtshape-a');
  const census = loadLeg(dir, 'census');
  const feast = loadLeg(dir, 'feast');
  const shaped = loadLeg(dir, 'shaped');
  const pr = process.env.PANEL_REGRESSION === '1' ? true : process.env.PANEL_REGRESSION === '0' ? false : null;
  const pilot = pilotGate(census.slice(0, 8), shaped.slice(0, 8));
  const v = verdict(census, feast.length ? feast : null, shaped.length ? shaped : null, pr);
  const out = { seeds: SEEDS, census, feast, shaped, pilot, verdict: v };
  fs.writeFileSync(path.join(__dirname, '..', 'evidence', '2026-12-05', 'courtshape-summary.json'), JSON.stringify(out, null, 2) + '\n');
  for (const r of census.concat(feast, shaped))
    console.log([r.leg, r.seed, 'days' + r.gameDays, r.endReason, 'rank', r.endRank, 'staged', r.stagedDay, r.stagedShape,
      'pend', r.pendingDays, 'ans', r.answers, r.answerHows.join('/'), 'nat', r.nationalEver ? r.firstNationalDay : '-', 'blocker', r.blocker,
      'deaths', r.deaths, 'starv', r.starv, 'wave', r.maxWave, 'err', r.errors].join(' '));
  console.log('PILOT ' + JSON.stringify(pilot));
  console.log(JSON.stringify(v, null, 2));
}
module.exports = { SEEDS, classifySeed, verdict, pilotGate, pool, wall };
