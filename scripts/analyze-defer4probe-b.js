// analyze-defer4probe-b.js — judges the defer4probe corpus
// against prereg bars (evidence/2026-12-05/
// sim-defer4probe-b-prereg.md). Copy-extend of
// analyze-defervoice-b.js bars A/B/E form, judged only on
// seeds with >=7 defer4 pin-days; primary = pin incidence per
// substrate; GO = >=2 such seeds on one substrate.
// Usage: node scripts/analyze-defer4probe-b.js <outJson>
//   <socialiteDir> <linkfeastDir> <scaleclimbDir>
//   [extDir extSubstrate]
'use strict';
const fs = require('fs');
const path = require('path');
const REPO = path.join(__dirname, '..');
const ORDER = ['socialite', 'linkfeast', 'scaleclimb'];

const isPinDay = (x) => !!(x && x.defer4 && x.rd4 && (x.rd4.short || []).includes('veterans'));
const speakerOf = (line) => String(line).split(': "')[0];

function wall(arr) {
  const n = arr.length;
  const days = arr.map(r => r.gameDays).sort((x, y) => x - y);
  return {
    national: arr.filter(r => r.scaleRank === 'national' || r.scaleRank === 'global').length + '/' + n,
    table: null, // not observed by driver (defervoice precedent)
    wins: arr.filter(r => r.won).length + '/' + n,
    wave4: arr.filter(r => r.maxWave >= 4).length + '/' + n,
    wave5: arr.filter(r => r.maxWave >= 5).length + '/' + n,
    medianSurvivalDays: days.length ? days[Math.floor(days.length / 2)] : null,
    villagesLost: arr.filter(r => r.villageLost).length + '/' + n,
  };
}

// judge(substrates): substrates = {socialite:[rec],...}.
// Pure; proof fixtures drive this directly.
function judge(substrates) {
  const notes = [], perSubstrate = {}, samples = [], ePins = [];
  let barA = true, barB = true, barE = true;
  let anyGo = false, judgeableSeeds = 0;
  for (const sub of ORDER) {
    const arr = (substrates[sub] || []).slice().sort((a, b) => a.seed - b.seed);
    const perSeed = [];
    let totalPin = 0, seeds7 = 0;
    for (const r of arr) {
      const pin = (r.pinDaily || []).filter(isPinDay);
      const pinDays = pin.length;
      totalPin += pinDays;
      if (pinDays >= 7) { seeds7++; judgeableSeeds++; }
      const lines = r.deferLines || [];
      const gaps = [];
      for (let i = 1; i < lines.length; i++) gaps.push(lines[i].day - lines[i - 1].day);
      const cap = Math.ceil(pinDays / 7) + 1;
      const onPin = (l) => pin.some(x => Math.abs(x.day - l.day) <= 1);
      let aOk = null, bOk = null;
      if (pinDays >= 7) {
        aOk = lines.length >= 1 && lines.every(onPin) &&
          gaps.every(g => g >= 7) && lines.length <= cap;
        if (!aOk) { barA = false; notes.push(sub + ' ' + r.seed + ': A fail pinDays=' + pinDays + ' lines=' + lines.length + ' gaps=' + gaps.join(',') + ' cap=' + cap); }
        bOk = true;
        for (const l of lines) {
          const adj = [-1, 0, 1].map(o => (r.pinDaily || []).find(x => x.day === l.day + o)).filter(Boolean);
          const anyV0 = adj.some(x => x.rd4 && x.rd4.veterans === 0);
          let ok = /third-draft beast/.test(l.line) && /(not one of us|nobody)/i.test(l.line) &&
            !/Mirror Draft|Final Draft|Producers/i.test(l.line) && !/\b99\b/.test(l.line) && anyV0;
          if (!ok) { bOk = false; barB = false; notes.push(sub + ' ' + r.seed + ' d' + l.day + ': B fail line=' + l.line); }
        }
        // Bar E rotation (defer4 pool bound rosterAlive-1, min ±1d).
        if (lines.length >= 3) {
          const bounds = lines.map(l => {
            const adj = [-1, 0, 1].map(o => (r.pinDaily || []).find(x => x.day === l.day + o)).filter(Boolean);
            return adj.length ? Math.min(...adj.map(x => (x.rosterAlive | 0) - 1)) : 0;
          });
          if (bounds.every(b => b >= 3)) {
            const speakers = lines.map(l => speakerOf(l.line));
            const counts = {};
            for (const s of speakers) counts[s] = (counts[s] || 0) + 1;
            const maxCount = Math.max(...Object.values(counts));
            const eCap = Math.ceil(lines.length / 2);
            let triple = false;
            for (let i = 2; i < speakers.length; i++) {
              if (speakers[i] === speakers[i - 1] && speakers[i] === speakers[i - 2]) triple = true;
            }
            const ok = maxCount <= eCap && !triple;
            ePins.push({ substrate: sub, seed: r.seed, lines: lines.length, speakers: speakers, counts: counts, maxCount: maxCount, cap: eCap, triple: triple, ok: ok });
            if (!ok) { barE = false; notes.push(sub + ' ' + r.seed + ': E fail counts=' + JSON.stringify(counts)); }
          } else {
            notes.push(sub + ' ' + r.seed + ': E not qualifying (lines=' + lines.length + ' eligibleBounds=' + bounds.join(',') + ')');
          }
        }
      } else if (lines.length) {
        // Lines on a non-judgeable seed: still must be on-pin/truthful
        // or the voice is lying somewhere — record, fail B if untruthful.
        for (const l of lines) {
          const adj = [-1, 0, 1].map(o => (r.pinDaily || []).find(x => x.day === l.day + o)).filter(Boolean);
          const anyV0 = adj.some(x => x.rd4 && x.rd4.veterans === 0);
          if (!onPin(l) || !anyV0) { barB = false; notes.push(sub + ' ' + r.seed + ' d' + l.day + ': B fail (non-judgeable seed) line=' + l.line); }
        }
      }
      for (const l of lines) if (samples.length < 30) samples.push({ substrate: sub, seed: r.seed, day: l.day, line: l.line });
      perSeed.push({
        seed: r.seed, defer4PinDays: pinDays,
        pinDayRange: pin.length ? [pin[0].day, pin[pin.length - 1].day] : null,
        gated99Days: r.gated99Days != null ? r.gated99Days
          : (r.pinDaily || []).filter(x => x.gated === 99).length,
        firstRaw100Day: r.firstRaw100Day != null ? r.firstRaw100Day : null,
        firstVetDay: r.firstVetDay != null ? r.firstVetDay : null,
        deferLines: lines.length, lineDays: lines.map(l => l.day),
        speakers: lines.map(l => speakerOf(l.line)),
        barA: aOk, barB: bOk,
        standing: r.standing, maxWave: r.maxWave, scaleRank: r.scaleRank,
        villageLost: r.villageLost, gameDays: r.gameDays, won: r.won,
        deaths: (r.deaths || []).length,
      });
    }
    if (seeds7 >= 2) anyGo = true;
    perSubstrate[sub] = {
      seeds: arr.length, totalPinDays: totalPin, seedsWith7: seeds7,
      go: seeds7 >= 2, wall: wall(arr), perSeed: perSeed,
    };
  }
  // Frozen extension rule (pilot reading): winner = most seeds>=7,
  // tie total pin-days, tie ORDER; extend iff >=1 seed>=7 or >=21 pin.
  let winner = ORDER[0];
  for (const sub of ORDER.slice(1)) {
    const a = perSubstrate[winner], b = perSubstrate[sub];
    if (b.seedsWith7 > a.seedsWith7 ||
        (b.seedsWith7 === a.seedsWith7 && b.totalPinDays > a.totalPinDays)) winner = sub;
  }
  const w = perSubstrate[winner];
  const extend = w.seedsWith7 >= 1 || w.totalPinDays >= 21;
  const verdict = !anyGo ? 'INSUFFICIENT-DATA'
    : (barA && barB && barE ? 'GO' : 'NO-GO');
  return {
    arm: 'defer4probe-b', verdict: verdict,
    substrateGo: anyGo, judgeableSeeds: judgeableSeeds,
    bars: { A: judgeableSeeds ? barA : 'INSUFFICIENT-DATA',
      B: judgeableSeeds ? barB : 'INSUFFICIENT-DATA',
      E: ePins.length ? barE : 'no-qualifying-pin' },
    winner: winner, extendRecommended: extend,
    perSubstrate: perSubstrate, ePins: ePins, samples: samples, notes: notes,
  };
}

function load(dir) {
  const abs = path.isAbsolute(dir) ? dir : path.join(REPO, dir);
  return fs.readdirSync(abs).filter(f => f.endsWith('-field.json')).sort()
    .map(f => JSON.parse(fs.readFileSync(path.join(abs, f), 'utf8')));
}

if (require.main === module) {
  const outJson = process.argv[2];
  const dirs = { socialite: process.argv[3], linkfeast: process.argv[4], scaleclimb: process.argv[5] };
  const substrates = {};
  for (const sub of ORDER) substrates[sub] = load(dirs[sub]);
  if (process.argv[6] && process.argv[7]) {
    const ext = load(process.argv[6]);
    const seen = new Set(substrates[process.argv[7]].map(r => r.seed));
    for (const r of ext) if (!seen.has(r.seed)) substrates[process.argv[7]].push(r);
  }
  const out = judge(substrates);
  out.errors = ORDER.reduce((s, sub) => s + substrates[sub].reduce(
    (t, r) => t + (r.instrumentErrors || []).length, 0), 0);
  fs.writeFileSync(path.isAbsolute(outJson) ? outJson : path.join(REPO, outJson),
    JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify({
    verdict: out.verdict, bars: out.bars, winner: out.winner,
    extendRecommended: out.extendRecommended, judgeableSeeds: out.judgeableSeeds,
    errors: out.errors, notes: out.notes,
    perSubstrate: ORDER.map(sub => ({
      substrate: sub, seeds: out.perSubstrate[sub].seeds,
      totalPinDays: out.perSubstrate[sub].totalPinDays,
      seedsWith7: out.perSubstrate[sub].seedsWith7, go: out.perSubstrate[sub].go,
      wall: out.perSubstrate[sub].wall,
    })),
  }, null, 2));
  for (const sub of ORDER) {
    for (const s of out.perSubstrate[sub].perSeed) console.log(sub + ' ' + JSON.stringify(s));
  }
  for (const s of out.samples) console.log('LINE ' + s.substrate + ' ' + s.seed + ' d' + s.day + ' ' + s.line);
}

module.exports = { judge: judge, isPinDay: isPinDay, wall: wall };
