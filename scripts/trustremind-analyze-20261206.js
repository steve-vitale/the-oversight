// trustremind-analyze-20261206.js — verdict vs prereg bars
// (arm sim-trustremind-a). Reads perseed-trustremind-a/
// trustremind-{control,armed}-s<seed>.json. Definitions frozen
// in sim-trustremind-a-prereg.md: eligible old-cold link-day,
// episode, covered day, anti-spam, truthfulness, identity,
// wall numbers both legs.
// Usage: node scripts/trustremind-analyze-20261206.js [seedsCsv] [outName]
'use strict';
const path = require('path');
const fs = require('fs');
const DIR = path.join(__dirname, '..', 'evidence', '2026-12-06', 'perseed-trustremind-a');
const SEEDS = process.argv[2]
  ? process.argv[2].split(',').map(s => parseInt(s.trim(), 10)).filter(Number.isFinite)
  : Array.from({ length: 16 }, (_, i) => 164101 + i);
const OUT = process.argv[3] || 'trustremind-summary.json';

function load(leg, seed) {
  const f = path.join(DIR, 'trustremind-' + leg + '-s' + seed + '.json');
  if (!fs.existsSync(f)) return null;
  return JSON.parse(fs.readFileSync(f, 'utf8'));
}
function isReminder(line) { return /trust that's short/i.test(line); }
function eligibleSnap(l, day) {
  const lead = l.primary === 'haven';
  const peer = !lead && (l.a === 'haven' || l.b === 'haven');
  return (lead || peer) && !l.conquered && l.age >= 30 && l.trust < 40 &&
    !(l.mercyUntil != null && day < l.mercyUntil);
}
function auditReminder(v) {
  const named = (v.links || []).filter(l => l.name && v.line.indexOf(l.name) >= 0);
  const l = named[0] || null;
  const truthful = !!l && eligibleSnap(l, v.day) &&
    !/\d/.test(v.line) && /tend/i.test(v.line);
  return { day: v.day, line: v.line, name: l ? l.name : null,
    other: l ? l.other : null, linkId: l ? l.id : null,
    age: l ? l.age : null, trust: l ? l.trust : null, truthful };
}
// Pool: eligible link-days + episodes from daily census; coverage
// joins reminder fire days (by link id) to eligible days.
function poolAndCoverage(run, reminders) {
  const byLink = {}; // id -> {days:[], other}
  for (const snap of run.daily || []) {
    for (const l of snap.links || []) {
      if (l.status !== 'active') continue;
      if (!eligibleSnap(l, snap.day)) continue;
      const k = l.id || l.other;
      if (!byLink[k]) byLink[k] = { other: l.other, days: [] };
      if (byLink[k].days[byLink[k].days.length - 1] !== snap.day)
        byLink[k].days.push(snap.day);
    }
  }
  const firesByLink = {};
  for (const r of reminders) {
    const k = r.linkId || r.other;
    (firesByLink[k] = firesByLink[k] || []).push(r.day);
  }
  let eligibleDays = 0, coveredDays = 0;
  const episodes = [];
  for (const k of Object.keys(byLink)) {
    const days = byLink[k].days.slice().sort((a, b) => a - b);
    eligibleDays += days.length;
    const fires = (firesByLink[k] || []).slice().sort((a, b) => a - b);
    for (const d of days)
      if (fires.some(r => d - r >= 0 && d - r <= 29)) coveredDays++;
    let start = null, prev = null, len = 0;
    const flush = () => {
      if (start != null) episodes.push({ link: k, other: byLink[k].other,
        start, end: prev, length: len,
        reminders: fires.filter(r => r >= start && r <= prev).length });
    };
    for (const d of days) {
      if (prev != null && d === prev + 1) { len++; prev = d; }
      else { flush(); start = d; prev = d; len = 1; }
    }
    flush();
  }
  return { eligibleDays, coveredDays,
    coverage: eligibleDays ? coveredDays / eligibleDays : null,
    episodes, episodeCount: episodes.length,
    longEpisodes: episodes.filter(e => e.length >= 31),
    longUnreminded: episodes.filter(e => e.length >= 31 && e.reminders === 0) };
}
function antiSpam(reminders) {
  const byLink = {}, byDay = {};
  for (const r of reminders) {
    const k = r.linkId || r.other;
    (byLink[k] = byLink[k] || []).push(r.day);
    byDay[r.day] = (byDay[r.day] || 0) + 1;
  }
  let minGap = null;
  for (const k of Object.keys(byLink)) {
    const ds = byLink[k].slice().sort((a, b) => a - b);
    for (let i = 1; i < ds.length; i++) {
      const g = ds[i] - ds[i - 1];
      if (minGap == null || g < minGap) minGap = g;
    }
  }
  const maxPerDay = Object.values(byDay).reduce((m, n) => Math.max(m, n), 0);
  return { minGap, maxPerDay, total: reminders.length };
}
function legSummary(leg) {
  const per = [];
  for (const seed of SEEDS) {
    const r = load(leg, seed);
    if (!r) { per.push({ seed, missing: true }); continue; }
    const reminders = (r.voice || []).filter(v => isReminder(v.line)).map(auditReminder);
    const pool = poolAndCoverage(r, reminders);
    const last = (r.daily || [])[(r.daily || []).length - 1] || {};
    per.push({
      seed, anchorCommit: r.anchorCommit, flags: r.flags,
      instrumentErrors: (r.instrumentErrors || []).length,
      gameDays: r.gameDays, won: r.won, villageLost: r.villageLost,
      maxWave: r.maxWave, deaths: (r.deaths || []).length,
      deathCauses: (r.deaths || []).map(d => d.cause).sort(),
      staged: ((r.calls || {}).stageNationalBeat || []).length,
      answered: ((r.calls || {}).answerNationalChoice || []).length,
      nationalEver: (r.daily || []).some(d => d.nationalLive),
      tableOffered: !!(r.tableWaiting || r.tableDone) ||
        (r.daily || []).some(d => d.pg && (d.pg.tableWaiting || d.pg.tableAnnounced)),
      endRank: last.scaleRank || null, endLiving: last.living != null ? last.living : null,
      seat: last.seat ? last.seat.seat : null,
      reminders, reminderCount: reminders.length,
      truthful: reminders.filter(x => x.truthful).length,
      eligibleDays: pool.eligibleDays, coveredDays: pool.coveredDays,
      coverage: pool.coverage, episodes: pool.episodes,
      episodeCount: pool.episodeCount,
      longEpisodes: pool.longEpisodes.length,
      longUnreminded: pool.longUnreminded,
      spam: antiSpam(reminders),
    });
  }
  const ok = per.filter(p => !p.missing);
  const sum = k => ok.reduce((t, p) => t + (p[k] || 0), 0);
  const days = ok.map(p => p.gameDays).sort((a, b) => a - b);
  const allReminders = ok.flatMap(p => p.reminders.map(r => Object.assign({ seed: p.seed }, r)));
  // anti-spam per seed (seed-day cap is per run, gaps per link per run)
  const minGaps = ok.map(p => p.spam.minGap).filter(g => g != null);
  return { leg, seeds: SEEDS, present: ok.length, per,
    totals: {
      instrumentErrors: sum('instrumentErrors'),
      reminders: sum('reminderCount'), truthful: sum('truthful'),
      eligibleDays: sum('eligibleDays'), coveredDays: sum('coveredDays'),
      coverage: sum('eligibleDays') ? sum('coveredDays') / sum('eligibleDays') : null,
      episodes: sum('episodeCount'), longEpisodes: sum('longEpisodes'),
      longUnreminded: ok.reduce((t, p) => t + p.longUnreminded.length, 0),
      minGap: minGaps.length ? Math.min(...minGaps) : null,
      maxPerSeedDay: ok.reduce((m, p) => Math.max(m, p.spam.maxPerDay), 0),
      maxPerSeed: ok.reduce((m, p) => Math.max(m, p.reminderCount), 0),
      nationalEver: ok.filter(p => p.nationalEver).length,
      tableOffered: ok.filter(p => p.tableOffered).length,
      wave5: ok.filter(p => p.maxWave >= 5).length,
      wave4: ok.filter(p => p.maxWave >= 4).length,
      won: ok.filter(p => p.won).length,
      villageLost: ok.filter(p => p.villageLost).length,
      deaths: sum('deaths'),
      medianGameDays: days.length ? days[Math.floor(days.length / 2)] : null,
    },
    distinctShapes: [...new Set(allReminders.map(r =>
      r.line.replace(r.name || '', '<NAME>')))] };
}
function identity(control, armed) {
  const diffs = [];
  for (const c of control.per) {
    const a = armed.per.find(p => p.seed === c.seed);
    if (!a || c.missing || a.missing) { diffs.push({ seed: c.seed, missing: true }); continue; }
    const fields = ['gameDays', 'won', 'villageLost', 'maxWave', 'deaths',
      'staged', 'answered', 'nationalEver', 'endRank', 'endLiving'];
    const bad = fields.filter(f => c[f] !== a[f]);
    if (JSON.stringify(c.deathCauses) !== JSON.stringify(a.deathCauses)) bad.push('deathCauses');
    if (bad.length) diffs.push({ seed: c.seed, fields: bad,
      control: Object.fromEntries(bad.map(f => [f, c[f]])),
      armed: Object.fromEntries(bad.map(f => [f, a[f]])) });
  }
  return diffs;
}
if (require.main === module) {
  const control = legSummary('control');
  const armed = legSummary('armed');
  const diffs = identity(control, armed);
  const at = armed.totals, ct = control.totals;
  const budget = at.episodes + Math.ceil(at.eligibleDays / 30) + 4;
  const bars = {
    poolPresent: at.eligibleDays >= 60 && at.episodes >= 4,
    coverage: at.coverage != null && at.coverage >= 0.90,
    longEpisodesReminded: at.longUnreminded === 0,
    controlSilent: ct.reminders === 0,
    antiSpam: (at.minGap == null || at.minGap >= 30) && at.maxPerSeedDay <= 1 &&
      at.reminders <= 64 && at.reminders <= budget && at.maxPerSeed <= 8,
    budget,
    truthfulness: at.reminders > 0 && at.truthful === at.reminders,
    identity: diffs.length === 0,
    instrumentErrors: ct.instrumentErrors + at.instrumentErrors,
  };
  bars.primary = bars.poolPresent && bars.coverage &&
    bars.longEpisodesReminded && bars.controlSilent;
  bars.go = bars.primary && bars.antiSpam && bars.truthfulness &&
    bars.identity && bars.instrumentErrors === 0;
  const out = { seeds: SEEDS, control, armed, identityDiffs: diffs, bars };
  const outFile = path.join(__dirname, '..', 'evidence', '2026-12-06', OUT);
  fs.writeFileSync(outFile, JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify({ seeds: SEEDS.length,
    control: ct, armed: at, distinctShapes: armed.distinctShapes,
    identityDiffs: diffs, bars }, null, 2));
}
module.exports = { auditReminder, eligibleSnap, poolAndCoverage, antiSpam, legSummary, identity, isReminder };
