// soleshort-analyze-20261211.js — verdict vs prereg bars
// (arm sim-soleshort-a). Reads perseed-soleshort-a/
// soleshort-{control,armed}-s*.json. Reuses capstone census
// classifySeed for wall/class facts; adds delivery events,
// mechanism (delivered before sit dawn among deliverable-
// holders), drain guardrails, delivery voice audit.
// Usage: node scripts/soleshort-analyze-20261211.js [seedsCsv]
'use strict';
const path = require('path');
const fs = require('fs');
const CAP = require('./capstone-analyze-20261206');
const PILOT = [186101,186102,186103,186104,186105,186106,186107,186108];
const CONFIRM = [186109,186110,186111,186112,186113,186114,186115,186116];
const ROADS = ['military_tribute', 'trade_charter', 'feast_embassy'];
const DELIVERY_LINE_RE = /◈ THE (TRIBUTE|CHARTER|EMBASSY) —/;

function loadLeg(leg, seeds) {
  return seeds.map(seed => {
    const f = path.join(__dirname, '..', 'evidence', '2026-12-11',
      'perseed-soleshort-a', 'soleshort-' + leg + '-s' + seed + '.json');
    const j = JSON.parse(fs.readFileSync(f, 'utf8'));
    const row = CAP.classifySeed(j);
    const sitOk = (j.sitAttempts || []).find(a => a.ret && a.ret.ok) || null;
    const sitSeq = sitOk && sitOk.seq != null ? sitOk.seq : Infinity;
    const deliveries = (j.deliveries || []).map(d => Object.assign({}, d,
      { preSit: d.seq == null || d.seq < sitSeq,
        beforeSitDay: row.sitDay != null && d.day < row.sitDay }));
    const okDel = deliveries.filter(d => d.ok);
    // delivery voice: game delivery lines in says, seq-ordered
    const voiceLines = (j.says || []).filter(s => DELIVERY_LINE_RE.test(s.line));
    // In-window delivery (prereg): before-snapshot seat lesser,
    // preview not ready, peak>=3, all non-scale deed terms true,
    // delivery day < sit day.
    const inWindow = d => { const b = d.before || {}; const t = b.deedTerms || {};
      return b.seat === 'lesser' && !b.previewReady && (b.peak | 0) >= 3 &&
        t.waves && t.contests && t.crises && t.stageOk && t.foodDeeds; };
    const heldDeliverable = (row.deliverableDaysWin | 0) > 0 ||
      okDel.some(d => d.beforeSitDay);
    return { seed, leg, row, deliveries, okDel, voiceLines,
      heldDeliverable, inWindow,
      mechanism: okDel.some(d => d.beforeSitDay && inWindow(d)),
      w5AtSit: row.deedWAtSit ? row.deedWAtSit[4] | 0 : null,
      veteransAtSit: row.veteransAtSit, payableAtSit: row.payableAtSit,
      errors: (j.instrumentErrors || []).length, raw: j };
  });
}
function summarize(rows) {
  const sum = f => rows.reduce((t, r) => t + (f(r) | 0), 0);
  const days = rows.map(r => r.row.gameDays).sort((a, b) => a - b);
  const deathCauses = {};
  for (const r of rows) for (const d of (r.raw.deaths || [])) {
    const k = String(d.cause || d.kind || '?');
    deathCauses[k] = (deathCauses[k] || 0) + 1;
  }
  return {
    n: rows.length,
    national: sum(r => r.row.nationalEver), regional: sum(r => r.row.regionalEver),
    lesserEver: sum(r => r.row.lesserEver), fullEver: sum(r => r.row.fullEver),
    sat: sum(r => r.row.satEver),
    satLesser: rows.filter(r => r.row.satEver && r.row.seatKind === 'lesser').length,
    satFull: rows.filter(r => r.row.satEver && r.row.seatKind === 'full').length,
    wins: sum(r => r.row.won), lost: sum(r => r.row.villageLost),
    wave4: rows.filter(r => (r.row.maxWave | 0) >= 4).length,
    wave5Unlocked: rows.filter(r => (r.row.maxWave | 0) >= 5).length,
    w5FacedPooled: sum(r => r.w5AtSit || 0),
    w5FacedSeeds: rows.filter(r => (r.w5AtSit || 0) > 0).length,
    medianGameDays: days.length ? days[Math.floor(days.length / 2)] : null,
    vpDeaths: sum(r => r.row.vpDeaths), starv: sum(r => r.row.starv),
    deliveries: sum(r => r.okDel.length),
    deliveriesByRoad: ROADS.map(road => road + ':' +
      rows.reduce((t, r) => t + r.okDel.filter(d => d.kind === road).length, 0)).join(' '),
    tributeDeliveries: rows.reduce((t, r) =>
      t + r.okDel.filter(d => d.kind === 'military_tribute').length, 0),
    preSitDeliveries: sum(r => r.okDel.filter(d => d.beforeSitDay).length),
    mechanism: sum(r => r.mechanism),
    veteransAtSitPooled: sum(r => r.veteransAtSit || 0),
    errors: sum(r => r.errors),
    deathCauses,
  };
}
function judge(control, armed, label, bars) {
  const c = summarize(control), a = summarize(armed);
  const checks = [];
  const chk = (name, ok, detail) => checks.push({ name, ok: !!ok, detail });
  chk('gate-errors', c.errors === 0 && a.errors === 0, `errors c${c.errors} a${a.errors}`);
  chk('gate-control-sat', c.sat >= bars.controlSat, `control sat ${c.sat}/${c.n} bar ${bars.controlSat}`);
  chk('primary-full', a.fullEver >= c.fullEver + bars.fullDelta,
    `full-ever armed ${a.fullEver} control ${c.fullEver} need +${bars.fullDelta}`);
  chk('primary-mechanism', a.mechanism >= bars.mechanism,
    `in-window deliveries armed ${a.mechanism} bar ${bars.mechanism}`);
  chk('guard-sat', a.sat >= c.sat, `sat a${a.sat} c${c.sat}`);
  chk('guard-wins', a.wins >= c.wins, `wins a${a.wins} c${c.wins}`);
  chk('guard-lost', a.lost <= c.lost, `lost a${a.lost} c${c.lost}`);
  chk('guard-w5faced', a.w5FacedPooled >= c.w5FacedPooled - 1,
    `w5 faced pooled a${a.w5FacedPooled} c${c.w5FacedPooled}`);
  chk('guard-starvation', a.starv <= c.starv + 2, `starv a${a.starv} c${c.starv}`);
  const vetFloor = c.veteransAtSitPooled - 2 * a.tributeDeliveries - 2;
  chk('guard-veterans-beyond-price', a.veteransAtSitPooled >= vetFloor,
    `vets-at-sit pooled a${a.veteransAtSitPooled} c${c.veteransAtSitPooled} floor ${vetFloor} (tribute deliveries ${a.tributeDeliveries})`);
  // voice: every ok delivery has a delivery line same day
  let silent = 0;
  for (const r of armed) for (const d of r.okDel)
    if (!r.voiceLines.some(s => s.day === d.day)) silent++;
  chk('guard-voice', silent === 0, `silent deliveries ${silent}`);
  const pass = checks.every(x => x.ok);
  console.log(`\n== ${label} ==`);
  console.log('control', JSON.stringify(c));
  console.log('armed  ', JSON.stringify(a));
  for (const x of checks) console.log((x.ok ? 'PASS ' : 'FAIL ') + x.name + ' — ' + x.detail);
  console.log(label + ' VERDICT: ' + (pass ? 'PASS' : 'FAIL'));
  return { c, a, checks, pass };
}
function perSeed(control, armed) {
  console.log('\nseed leg seat sitDay offerDay fullEver class deliv(day/road/deedOk) mech w5 vetsAtSit D capTerm');
  for (const rows of [control, armed]) for (const r of rows) {
    const d = r.okDel.map(x => x.day + '/' + x.kind + '/' + (x.before && x.before.deedOk)).join(',') || '-';
    console.log([r.seed, r.leg, r.row.seatKind, r.row.sitDay, r.row.offerDay,
      r.row.fullEver ? 1 : 0, r.row.primary, d, r.mechanism ? 1 : 0,
      r.w5AtSit, r.veteransAtSit, r.row.distSit,
      r.row.distPartsSit ? r.row.distPartsSit.capstone : '?'].join(' '));
  }
}
if (require.main === module) {
  const seeds = process.argv[2] ? process.argv[2].split(',').map(Number) : PILOT;
  const control = loadLeg('control', seeds), armed = loadLeg('armed', seeds);
  perSeed(control, armed);
  const isPooled = seeds.length > 8;
  judge(control, armed, isPooled ? 'POOLED' : 'PILOT',
    isPooled ? { controlSat: 10, fullDelta: 2, mechanism: 4 }
             : { controlSat: 5, fullDelta: 1, mechanism: 2 });
  console.log('\n-- armed delivery voice lines --');
  for (const r of armed) for (const s of r.voiceLines)
    console.log(r.seed, 'd' + s.day, s.line);
  console.log('\n-- control delivery voice lines --');
  for (const r of control) for (const s of r.voiceLines)
    console.log(r.seed, 'd' + s.day, s.line);
}
module.exports = { loadLeg, summarize, judge, PILOT, CONFIRM };
