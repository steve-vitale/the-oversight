// courtconfirm-analyze-20261205.js — verdict vs prereg bars (arm
// sim-courtconfirm-a). Reads perseed-courtconfirm-a/courtconfirm-{census,armed}-s*.json
'use strict';
const path = require('path');
const fs = require('fs');
const SEEDS = [150601,150602,150603,150604,150605,150606,150607,150608,150609,150610,150611,150612,150613,150614,150615,150616];
function classifySeed(j) {
  const daily = j.daily || [];
  const calls = j.calls || {};
  const staged = (calls.stageNationalBeat || []).map(c => ({ day: c.day, shape: c.args && c.args[0] }));
  const answers = (calls.answerNationalChoice || []).map(c => ({ day: c.day, how: c.args && c.args[0], ret: c.ret }));
  const pendingDays = daily.filter(d => d.pendingNational).length;
  const firstPending = daily.find(d => d.pendingNational) || null;
  const nationalEver = daily.some(d => d.nationalLive || d.scaleRank === 'national' || d.scaleRank === 'global');
  const firstNational = daily.find(d => d.nationalLive) || null;
  const regional = daily.some(d => d.networkLive);
  const polityEver = daily.some(d => d.polity);
  const exiledWhilePending = daily.some(d => d.pendingNational && d.exiled);
  const refused = daily.some(d => d.scaleRefused);
  const counterPendingDays = daily.filter(d => d.pendingCounter).length;
  const deaths = j.deaths || [];
  const starv = deaths.filter(d => /starv/i.test(String(d.cause || ''))).length;
  const exposure = j.gameDays || j.days || 0;
  // blocker classification for staged-unanswered seeds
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
    regional, polityEver, staged: staged.length, stagedDay: staged.length ? staged[0].day : null,
    stagedShape: staged.length ? staged[0].shape : null, pendingDays,
    answers: answers.length, answerDays: answers.map(a => a.day), answerHows: answers.map(a => a.how),
    nationalEver, firstNationalDay: firstNational ? firstNational.day : null,
    endRank: last.scaleRank || null, blocker, exiledWhilePending, refused,
    counterPendingDays, counterAnswers: (calls.answerCounter || []).length,
    proposes: (calls.proposeLink || []).length,
    proposeCounters: (calls.proposeLink || []).filter(c => c.ret === 'counter').length,
    deaths: deaths.length, starv,
    deathsPer100: exposure ? +(deaths.length / exposure * 100).toFixed(2) : null,
    starvPer100: exposure ? +(starv / exposure * 100).toFixed(3) : null,
    pantryAtStage, errors: (j.instrumentErrors || []).length,
    deathCauses: deaths.reduce((m, d) => { const k = d.cause || '?'; m[k] = (m[k] || 0) + 1; return m; }, {}),
  };
}

// panelRegression: true iff balanced panel compare shows
// regression_signal on community loss (village deaths). Passed in by
// caller from compare json; null = panel not yet run (guardrail open).
function verdict(censusRows, armedRows, panelRegression) {
  const staged = censusRows.filter(r => r.staged > 0);
  const gate = censusRows.length === 16 && staged.length >= 6
    && staged.every(r => r.answers === 0)
    && censusRows.concat(armedRows || []).every(r => r.errors === 0);
  let primary = null, guardrails = null;
  if (armedRows && armedRows.length) {
    const stagedSeeds = new Set(staged.map(r => r.seed));
    const answeredStaged = armedRows.filter(r => stagedSeeds.has(r.seed) && r.answers >= 1).length;
    const answerRate = stagedSeeds.size ? answeredStaged / stagedSeeds.size : 0;
    const natC = censusRows.filter(r => r.nationalEver).length;
    const natA = armedRows.filter(r => r.nationalEver).length;
    primary = { answeredStaged, stagedSeeds: stagedSeeds.size,
      answerRate: +answerRate.toFixed(3), nationalCensus: natC, nationalArmed: natA,
      pass: answerRate >= 0.75 && natA > natC };
    const pool = rows => {
      const exp = rows.reduce((t, r) => t + r.gameDays, 0);
      const d = rows.reduce((t, r) => t + r.deaths, 0);
      const s = rows.reduce((t, r) => t + r.starv, 0);
      return { exposure: exp, deaths: d, starv: s,
        deathsPer100: exp ? d / exp * 100 : null, starvPer100: exp ? s / exp * 100 : null };
    };
    const c = pool(censusRows), p = pool(armedRows);
    const dDelta = +(p.deathsPer100 - c.deathsPer100).toFixed(2);
    const sDelta = +(p.starvPer100 - c.starvPer100).toFixed(3);
    guardrails = { censusPool: c, armedPool: p, deathsDeltaPer100: dDelta,
      starvDeltaPer100: sDelta, panelRegression: panelRegression === undefined ? null : panelRegression,
      deathsPass: dDelta <= 2.0, starvPass: sDelta <= 0.15,
      panelPass: panelRegression === false };
    guardrails.pass = guardrails.deathsPass && guardrails.starvPass && guardrails.panelPass;
  }
  const flipGo = !!(gate && primary && primary.pass && guardrails && guardrails.pass);
  return { stagedCount: staged.length, gate, primary, guardrails, flipGo };
}
function loadLeg(dir, leg) {
  return SEEDS.map(seed => {
    const f = path.join(dir, 'courtconfirm-' + leg + '-s' + seed + '.json');
    return fs.existsSync(f) ? classifySeed(JSON.parse(fs.readFileSync(f, 'utf8'))) : null;
  }).filter(Boolean);
}
if (require.main === module) {
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-05', 'perseed-courtconfirm-a');
  const census = loadLeg(dir, 'census');
  const armed = loadLeg(dir, 'armed');
  // panel regression flag: env PANEL_REGRESSION=1|0 from compare json read
  const pr = process.env.PANEL_REGRESSION === '1' ? true : process.env.PANEL_REGRESSION === '0' ? false : null;
  const v = verdict(census, armed.length ? armed : null, pr);
  const out = { seeds: SEEDS, census, armed, verdict: v };
  fs.writeFileSync(path.join(__dirname, '..', 'evidence', '2026-12-05', 'courtconfirm-summary.json'), JSON.stringify(out, null, 2) + '\n');
  for (const r of census.concat(armed))
    console.log([r.leg, r.seed, 'days' + r.gameDays, r.endReason, 'rank', r.endRank, 'staged', r.stagedDay, r.stagedShape,
      'pend', r.pendingDays, 'ans', r.answers, r.answerHows.join('/'), 'nat', r.nationalEver ? r.firstNationalDay : '-', 'blocker', r.blocker,
      'deaths', r.deaths, 'starv', r.starv, 'wave', r.maxWave, 'err', r.errors].join(' '));
  console.log(JSON.stringify(v, null, 2));
}
module.exports = { SEEDS, classifySeed, verdict };
