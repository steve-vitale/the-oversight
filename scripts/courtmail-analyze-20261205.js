// courtmail-analyze-20261205.js — verdict vs prereg bars (arm sim-courtmail-a).
// Reads evidence/2026-12-05/perseed-courtmail-a/courtmail-{census,pilot}-s*.json
'use strict';
const path = require('path');
const fs = require('fs');
const SEEDS = [150421, 150422, 150423, 150424, 150425, 150426, 150427, 150428];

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

function verdict(censusRows, pilotRows) {
  const staged = censusRows.filter(r => r.staged > 0);
  const diagGo = staged.length >= 4 && staged.every(r => r.answers === 0)
    && staged.every(r => r.blocker === 'policy-pick-absence')
    && censusRows.every(r => r.errors === 0);
  let pilot = null;
  if (pilotRows && pilotRows.length) {
    const stagedSeeds = new Set(staged.map(r => r.seed));
    const answeredStaged = pilotRows.filter(r => stagedSeeds.has(r.seed) && r.answers >= 1).length;
    const pool = rows => {
      const exp = rows.reduce((t, r) => t + r.gameDays, 0);
      const d = rows.reduce((t, r) => t + r.deaths, 0);
      const s = rows.reduce((t, r) => t + r.starv, 0);
      return { exposure: exp, deaths: d, starv: s,
        deathsPer100: exp ? d / exp * 100 : null, starvPer100: exp ? s / exp * 100 : null };
    };
    const c = pool(censusRows), p = pool(pilotRows);
    const dDelta = +(p.deathsPer100 - c.deathsPer100).toFixed(2);
    const sDelta = +(p.starvPer100 - c.starvPer100).toFixed(3);
    pilot = { answeredStaged, stagedSeeds: stagedSeeds.size, censusPool: c, pilotPool: p,
      deathsDeltaPer100: dDelta, starvDeltaPer100: sDelta,
      go: answeredStaged >= 3 && dDelta <= 2.0 && sDelta <= 0.15 };
  }
  return { stagedCount: staged.length, diagGo, pilot };
}

function loadLeg(dir, leg) {
  return SEEDS.map(seed => {
    const f = path.join(dir, 'courtmail-' + leg + '-s' + seed + '.json');
    return fs.existsSync(f) ? classifySeed(JSON.parse(fs.readFileSync(f, 'utf8'))) : null;
  }).filter(Boolean);
}

if (require.main === module) {
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-05', 'perseed-courtmail-a');
  const census = loadLeg(dir, 'census');
  const pilot = loadLeg(dir, 'pilot');
  const v = verdict(census, pilot.length ? pilot : null);
  const out = { seeds: SEEDS, census, pilot, verdict: v };
  fs.writeFileSync(path.join(__dirname, '..', 'evidence', '2026-12-05', 'courtmail-summary.json'), JSON.stringify(out, null, 2) + '\n');
  for (const r of census.concat(pilot))
    console.log([r.leg, r.seed, 'days' + r.gameDays, r.endReason, 'rank', r.endRank, 'staged', r.stagedDay, r.stagedShape,
      'pend', r.pendingDays, 'ans', r.answers, 'nat', r.nationalEver ? r.firstNationalDay : '-', 'blocker', r.blocker,
      'deaths', r.deaths, 'starv', r.starv, 'wave', r.maxWave, 'err', r.errors].join(' '));
  console.log(JSON.stringify(v, null, 2));
}
module.exports = { SEEDS, classifySeed, verdict };
