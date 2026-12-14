// courtvoice-analyze-20261205.js — verdict vs prereg bars V1-V5
// (arm sim-courtvoice-a). Reads perseed-courtvoice-a/
// courtvoice-{off,on,answered}-s*.json, writes courtvoice-summary.json.
// W1/W2 are proof-judged (scripts/test-courtvoice-a.js), not here.
'use strict';
const path = require('path');
const fs = require('fs');
const SEEDS = [150801, 150802, 150803, 150804, 150805, 150806, 150807, 150808];

function speakerOf(line) { return String(line || '').split(': "')[0]; }

function classifySeed(j) {
  const daily = j.daily || [];
  const calls = j.calls || {};
  const staged = (calls.stageNationalBeat || []).map(c => ({ day: c.day, shape: c.args && c.args[0] }));
  const answers = (calls.answerNationalChoice || []).map(c => ({ day: c.day, how: c.args && c.args[0], ret: c.ret }));
  const pendingDays = daily.filter(d => d.pendingNational).length;
  const nationalEver = daily.some(d => d.nationalLive || d.scaleRank === 'national' || d.scaleRank === 'global');
  const deaths = j.deaths || [];
  const starv = deaths.filter(d => /starv/i.test(String(d.cause || ''))).length;
  const villagerCombat = deaths.filter(d => !d.player && /combat|expedition|wild/i.test(String(d.cause || ''))).length;
  const exposure = j.gameDays || j.days || 0;
  const last = daily[daily.length - 1] || {};
  // Voice lines with snapshot context: pending wait + rosterAlive on
  // line day (nearest daily snapshot within +-1).
  const voice = (j.voiceLines || []).map(v => {
    let snap = daily.find(d => d.day === v.day) || daily.find(d => Math.abs(d.day - v.day) <= 1) || null;
    const wait = snap && snap.pendingNational ? snap.day - snap.pendingNational.day : null;
    return { day: v.day, speaker: speakerOf(v.line), line: v.line,
      pendingSnap: !!(snap && snap.pendingNational), wait,
      rosterAlive: snap ? snap.rosterAlive : null };
  });
  let maxStreak = 0, streak = 0, prev = null, maxStreakRotatable = 0, streakR = 0, prevR = null;
  for (const v of voice) {
    streak = v.speaker === prev ? streak + 1 : 1; prev = v.speaker;
    maxStreak = Math.max(maxStreak, streak);
    if (v.rosterAlive == null || v.rosterAlive >= 3) {
      streakR = v.speaker === prevR ? streakR + 1 : 1; prevR = v.speaker;
      maxStreakRotatable = Math.max(maxStreakRotatable, streakR);
    }
  }
  const gaps = voice.slice(1).map((v, i) => v.day - voice[i].day);
  return {
    seed: j.seed, leg: j.leg, days: j.days, gameDays: exposure, endReason: j.endReason,
    won: !!j.won, villageLost: !!j.villageLost, maxWave: j.maxWave,
    tableWaiting: !!j.tableWaiting, tableDone: !!j.tableDone,
    regional: daily.some(d => d.networkLive),
    staged: staged.length, stagedDay: staged.length ? staged[0].day : null,
    stagedShape: staged.length ? staged[0].shape : null, pendingDays,
    answers: answers.length, answerHows: answers.map(a => a.how),
    nationalEver, endRank: last.scaleRank || null,
    deaths: deaths.length, starv, villagerCombat,
    deathsPer100: exposure ? +(deaths.length / exposure * 100).toFixed(2) : null,
    sayCount: j.sayCount || 0,
    voice, voiceCount: voice.length,
    speakers: [...new Set(voice.map(v => v.speaker))],
    maxStreak, maxStreakRotatable, minGap: gaps.length ? Math.min(...gaps) : null,
    errors: (j.instrumentErrors || []).length,
    deathCauses: deaths.reduce((m, d) => { const k = d.cause || '?'; m[k] = (m[k] || 0) + 1; return m; }, {}),
    _daily: daily, _deaths: deaths, _calls: calls,
  };
}

function wall(rows) {
  const surv = rows.map(r => r.gameDays).sort((a, b) => a - b);
  const exp = rows.reduce((t, r) => t + r.gameDays, 0);
  const d = rows.reduce((t, r) => t + r.deaths, 0);
  return { n: rows.length,
    national: rows.filter(r => r.nationalEver).length,
    table: rows.filter(r => r.tableWaiting || r.tableDone).length,
    wins: rows.filter(r => r.won).length,
    wave4: rows.filter(r => r.maxWave >= 4).length,
    wave5: rows.filter(r => r.maxWave >= 5).length,
    staged: rows.filter(r => r.staged > 0).length,
    pendingDays: rows.reduce((t, r) => t + r.pendingDays, 0),
    answers: rows.reduce((t, r) => t + r.answers, 0),
    voice: rows.reduce((t, r) => t + r.voiceCount, 0),
    medianSurvival: surv.length ? surv[Math.floor((surv.length - 1) / 2)] : null,
    survived: rows.filter(r => !r.villageLost).length,
    deaths: d, exposure: exp,
    deathsPer100: exp ? +(d / exp * 100).toFixed(2) : null,
    starv: rows.reduce((t, r) => t + r.starv, 0),
    villagerCombat: rows.reduce((t, r) => t + r.villagerCombat, 0) };
}

function verdict(off, on, answered) {
  const all = off.concat(on, answered);
  const v1 = { stagedSeeds: off.filter(r => r.staged > 0).length,
    pendingDays: off.reduce((t, r) => t + r.pendingDays, 0),
    files: all.length, errors: all.reduce((t, r) => t + r.errors, 0) };
  v1.pass = v1.stagedSeeds >= 4 && v1.pendingDays >= 150 && v1.files === 24 && v1.errors === 0;

  const longPending = on.filter(r => r.pendingDays >= 14);
  const v2 = { longPendingSeeds: longPending.map(r => r.seed),
    silentLongPending: longPending.filter(r => r.voiceCount < 1).map(r => r.seed),
    pooledVoice: on.reduce((t, r) => t + r.voiceCount, 0),
    offPending: on.filter(r => !r.voice.every(v => v.pendingSnap && v.wait >= 6)).map(r => r.seed),
    badGaps: on.filter(r => r.minGap != null && r.minGap < 7).map(r => r.seed),
    overCount: on.filter(r => r.voiceCount > Math.ceil(r.pendingDays / 7) + 1).map(r => r.seed) };
  v2.pass = !v2.silentLongPending.length && v2.pooledVoice >= 8 &&
    !v2.offPending.length && !v2.badGaps.length && !v2.overCount.length;

  const speakers = [...new Set(on.flatMap(r => r.speakers))];
  const v3 = { distinctSpeakers: speakers.length, speakers,
    streakSeeds: on.filter(r => r.maxStreakRotatable > 2).map(r => r.seed),
    maxStreak: Math.max(0, ...on.map(r => r.maxStreak)) };
  v3.pass = v3.distinctSpeakers >= 4 && !v3.streakSeeds.length;

  const identity = off.map((o, i) => {
    const n = on[i];
    if (!n || n.seed !== o.seed) return { seed: o.seed, pass: false, why: 'pair-missing' };
    const dailyEq = JSON.stringify(o._daily) === JSON.stringify(n._daily);
    const deathsEq = JSON.stringify(o._deaths) === JSON.stringify(n._deaths);
    const callsEq = JSON.stringify(o._calls) === JSON.stringify(n._calls);
    const sayDiff = n.sayCount - o.sayCount;
    return { seed: o.seed, dailyEq, deathsEq, callsEq, sayDiff, voice: n.voiceCount,
      pass: dailyEq && deathsEq && callsEq && sayDiff === n.voiceCount };
  });
  const v4 = { offVoice: off.reduce((t, r) => t + r.voiceCount, 0), identity };
  v4.pass = v4.offVoice === 0 && identity.every(x => x.pass);

  const v5 = { answeredVoice: answered.reduce((t, r) => t + r.voiceCount, 0),
    badLines: answered.flatMap(r => r.voice.filter(v => !(v.pendingSnap && v.wait >= 6))
      .map(v => ({ seed: r.seed, day: v.day, wait: v.wait }))) };
  v5.pass = !v5.badLines.length;

  return { v1, v2, v3, v4, v5,
    go: !!(v1.pass && v2.pass && v3.pass && v4.pass && v5.pass),
    wall: { off: wall(off), on: wall(on), answered: wall(answered) } };
}

function strip(rows) {
  return rows.map(r => { const c = Object.assign({}, r); delete c._daily; delete c._deaths; delete c._calls; return c; });
}
function loadLeg(dir, leg) {
  return SEEDS.map(seed => {
    const f = path.join(dir, 'courtvoice-' + leg + '-s' + seed + '.json');
    return fs.existsSync(f) ? classifySeed(JSON.parse(fs.readFileSync(f, 'utf8'))) : null;
  }).filter(Boolean);
}
if (require.main === module) {
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-05', 'perseed-courtvoice-a');
  const off = loadLeg(dir, 'off'), on = loadLeg(dir, 'on'), answered = loadLeg(dir, 'answered');
  const v = verdict(off, on, answered);
  const out = { seeds: SEEDS, off: strip(off), on: strip(on), answered: strip(answered), verdict: v };
  fs.writeFileSync(path.join(__dirname, '..', 'evidence', '2026-12-05', 'courtvoice-summary.json'),
    JSON.stringify(out, null, 2) + '\n');
  for (const r of off.concat(on, answered))
    console.log([r.leg, r.seed, 'days' + r.gameDays, r.endReason, 'rank', r.endRank,
      'staged', r.stagedDay, r.stagedShape, 'pend', r.pendingDays, 'ans', r.answers,
      r.answerHows.join('/'), 'voice', r.voiceCount, 'spk', r.speakers.join(','),
      'deaths', r.deaths, 'starv', r.starv, 'wave', r.maxWave, 'err', r.errors].join(' '));
  console.log(JSON.stringify(v, null, 2));
}
module.exports = { SEEDS, classifySeed, verdict, wall, speakerOf };
