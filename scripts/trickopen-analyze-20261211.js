// trickopen-analyze-20261211.js — paired-leg analyzer (sim-trickopen-a).
// Reads evidence/2026-12-11/perseed-trickopen-a/trickopen-{control,armed}-s*.json
// Usage: node scripts/vettrick-analyze-20261211.js [seeds csv]
'use strict';
const fs = require('fs'); const path = require('path');
const DIR = path.join(__dirname, '..', 'evidence', '2026-12-11', 'perseed-trickopen-a');
function seedSummary(d) {
  const daily = d.daily || [];
  const last = daily[daily.length - 1] || {};
  const binding = daily.filter(r => r.unlock && r.unlock.defer5 && r.unlock.defer5.deferred &&
    r.unlock.rd5 && (r.unlock.rd5.short || []).includes('veterans'));
  const pin = daily.filter(r => r.unlock && r.unlock.gated === 199);
  const maxVets = Math.max(0, ...daily.map(r => (r.unlock && r.unlock.rd5 && r.unlock.rd5.veterans) || 0));
  const unlockDay = (daily.find(r => ((r.w5 && r.w5.unlockedWave) || 0) >= 5) || {}).day ?? null;
  const w4unlock = daily.some(r => ((r.w5 && r.w5.unlockedWave) || 0) >= 4);
  const stampDays = daily.filter(r => r.w5 && (r.w5.plans || []).some(p => p.vetseek)).length;
  const gateW4 = (d.gateEv || []).filter(e => e.wave === 4);
  const seekW4 = gateW4.filter(e => e.ret === 'seek');
  const sitOk = (d.sitAttempts || []).filter(a => a.ret && a.ret.ok);
  const facedW5 = Math.max(0, ...daily.map(r => ((r.w5 && r.w5.facedW5) || []).length));
  const deaths = d.deaths || [];
  const cause = c => deaths.filter(x => String(x.cause || '').toLowerCase().includes(c)).length;
  return {
    seed: d.seed, leg: d.leg, gameDays: d.gameDays, won: !!d.won, lost: !!d.villageLost,
    rank: last.scaleRank || null, national: daily.some(r => r.scaleRank === 'national' || r.nationalLive),
    seat: last.seat ? last.seat.seat : null,
    fullEver: daily.some(r => r.seat && r.seat.seat === 'full'),
    sat: sitOk.length > 0, sitDay: sitOk.length ? sitOk[0].day : null,
    w4unlock, w5unlock: unlockDay != null, unlockDay, maxVets, vets2: maxVets >= 2,
    bindingDays: binding.length, pinDays: pin.length, stampDays,
    seekW4: seekW4.length, seekParty: seekW4.map(e => e.party),
    avoidW4: gateW4.filter(e => e.ret === 'avoid').length,
    gateW4: gateW4.length, facedW5, deedMet: facedW5 >= 2,
    killsW4: (d.killsEv || []).filter(k => (k.wave || 0) >= 4).length,
    killersW4: [...new Set((d.killsEv || []).filter(k => (k.wave || 0) >= 4).map(k => k.killer))],
    fieldW4: (d.fieldFightsEv || []).filter(f => (f.wave || 0) === 4).length,
    deaths: deaths.length, starvation: cause('starv') + cause('hunger') + cause('famine'),
    combatDeaths: deaths.filter(x => !x.player && String(x.cause || '').toLowerCase().includes('combat')).length,
    causes: deaths.reduce((m, x) => { m[x.cause || '?'] = (m[x.cause || '?'] || 0) + 1; return m; }, {}),
    distinctKillersW4: [...new Set((d.killsEv || []).filter(k => (k.wave || 0) >= 4).map(k => k.killer))].length,
    fieldW4Outcomes: (d.fieldFightsEv || []).filter(f => (f.wave || 0) === 4)
      .reduce((m, f) => { m[f.outcome || '?'] = (m[f.outcome || '?'] || 0) + 1; return m; }, {}),
    trickOpenFires: (d.fieldFightsEv || []).reduce((x, f) => x + ((f.trickOpen || {}).fires || 0), 0),
    trickOpenBonus: (d.fieldFightsEv || []).reduce((x, f) => x + ((f.trickOpen || {}).bonusDmg || 0), 0),
    trickOpenEligible: (d.fieldFightsEv || []).reduce((x, f) => x + ((f.trickOpen || {}).eligibleRounds || 0), 0),
    trickFightsW4: (d.fieldFightsEv || []).filter(f => (f.wave || 0) >= 4 && (f.trickLog || []).length).length,
    openingLines: (d.fieldFightsEv || []).flatMap(f => f.openingLines || []).slice(0, 6),
    stats: d.stats || {}, errors: (d.instrumentErrors || []).length,
    says: (d.says || []).filter(s => /blood|three strong|hunt in three|fifth draft wants two|know the trick/i.test(s.line)),
  };
}
function wall(rows) {
  const n = rows.length, med = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : null; };
  return {
    n, national: rows.filter(r => r.national).length, full: rows.filter(r => r.fullEver).length,
    sat: rows.filter(r => r.sat).length, wins: rows.filter(r => r.won).length,
    w4unlock: rows.filter(r => r.w4unlock).length, w5unlock: rows.filter(r => r.w5unlock).length,
    vets2: rows.filter(r => r.vets2).length, deedMet: rows.filter(r => r.deedMet).length,
    medianDays: med(rows.map(r => r.gameDays)), lost: rows.filter(r => r.lost).length,
    seekW4: rows.reduce((a, r) => a + r.seekW4, 0), avoidW4: rows.reduce((a, r) => a + r.avoidW4, 0),
    stampSeeds: rows.filter(r => r.stampDays > 0).length,
    bindingSeeds: rows.filter(r => r.bindingDays > 0).length,
    pinDays: rows.reduce((a, r) => a + r.pinDays, 0),
    deaths: rows.reduce((a, r) => a + r.deaths, 0),
    starvation: rows.reduce((a, r) => a + r.starvation, 0),
    combatDeaths: rows.reduce((a, r) => a + r.combatDeaths, 0),
    distinctKillersW4: rows.reduce((a, r) => a + r.distinctKillersW4, 0),
    killsW4: rows.reduce((a, r) => a + r.killsW4, 0),
    maxVetsSum: rows.reduce((a, r) => a + r.maxVets, 0),
    trickHolds: rows.reduce((a, r) => a + (r.stats.trickHolds || 0), 0),
    vetseekContacts: rows.reduce((a, r) => a + (r.stats.vetseekContacts || 0), 0),
    vettrickPrefs: rows.reduce((a, r) => a + (r.stats.vettrickPrefs || 0), 0),
    vettrickPicks: rows.reduce((a, r) => a + (r.stats.vettrickPicks || 0), 0),
    vettrickVoices: rows.reduce((a, r) => a + (r.stats.vettrickVoices || 0), 0),
    trios: rows.reduce((a, r) => a + (r.stats.partyTrios || 0), 0),
    fieldW4: rows.reduce((a, r) => a + r.fieldW4, 0),
    fieldW4Outcomes: rows.reduce((m, r) => { for (const k in r.fieldW4Outcomes) m[k] = (m[k] || 0) + r.fieldW4Outcomes[k]; return m; }, {}),
    trickOpenFires: rows.reduce((a, r) => a + r.trickOpenFires, 0),
    trickOpenBonus: rows.reduce((a, r) => a + r.trickOpenBonus, 0),
    trickOpenEligible: rows.reduce((a, r) => a + r.trickOpenEligible, 0),
    trickFightsW4: rows.reduce((a, r) => a + r.trickFightsW4, 0),
    errors: rows.reduce((a, r) => a + r.errors, 0),
  };
}
if (require.main === module) {
  const seeds = process.argv[2] ? process.argv[2].split(',').map(Number) : null;
  const out = {};
  for (const leg of ['control', 'armed']) {
    const files = fs.readdirSync(DIR).filter(f => f.startsWith('trickopen-' + leg + '-s'))
      .filter(f => !seeds || seeds.includes(parseInt(f.match(/s(\d+)\.json/)[1], 10))).sort();
    out[leg] = files.map(f => seedSummary(JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'))));
  }
  for (const leg of ['control', 'armed']) {
    console.log('==', leg, JSON.stringify(wall(out[leg])));
    for (const r of out[leg]) console.log(r.seed, 'days', r.gameDays, 'won', r.won ? 1 : 0, 'nat', r.national ? 1 : 0,
      'seat', r.seat, 'w5', r.w5unlock ? r.unlockDay : '-', 'vets', r.maxVets, 'bind', r.bindingDays, 'pin', r.pinDays,
      'stamp', r.stampDays, 'seekW4', r.seekW4, r.seekParty.join('/'), 'avoidW4', r.avoidW4, 'killsW4', r.killsW4,
      'faced5', r.facedW5, 'deaths', r.deaths, 'starv', r.starvation, 'lost', r.lost ? 1 : 0, 'err', r.errors,
      'trios', r.stats.partyTrios || 0, 'vsContact', r.stats.vetseekContacts || 0, 'trickHolds', r.stats.trickHolds || 0,
      'vtPref', r.stats.vettrickPrefs || 0, 'vtPick', r.stats.vettrickPicks || 0, 'distinctK', r.distinctKillersW4,
      'toElig', r.trickOpenEligible, 'toFires', r.trickOpenFires, 'toBonus', r.trickOpenBonus);
  }
  const summary = { control: wall(out.control), armed: wall(out.armed),
    perSeed: { control: out.control.map(({ says, causes, stats, ...r }) => r), armed: out.armed.map(({ says, causes, stats, ...r }) => r) } };
  fs.writeFileSync(path.join(__dirname, '..', 'evidence', '2026-12-11', 'trickopen-summary.json'), JSON.stringify(summary, null, 2) + '\n');
}
module.exports = { seedSummary, wall };
