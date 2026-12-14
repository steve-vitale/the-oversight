// doorvoice-analyze-20261206.js — verdict vs prereg bars
// (arm sim-doorvoice-a). Reads perseed-doorvoice-a/doorvoice-{control,armed}-s*.json.
// Primary: voice present 100% armed sittings, truthful audit 100%
// (claimed temperament == ctx doorpersonTemperament, door named ==
// door walked), distinct shapes >=3, control voice 0. Identity:
// per-seed outcomes exact-equal except say lines.
// Usage: node scripts/doorvoice-analyze-20261206.js [seedsCsv]
'use strict';
const path = require('path');
const fs = require('fs');
const SEEDS = [162101,162102,162103,162104,162105,162106,162107,162108,
               162109,162110,162111,162112,162113,162114,162115,162116];
const TEMPERAMENTS = ['steady','bold','cautious','warm','prickly','restless',
  'dry','gentle','intense','withdrawn','anxious','sardonic','earnest',
  'fidgety','stoic','mischievous'];
const DOORS = ['feared','indispensable','beloved','witness','assimilated','defiant','relay'];

// Parse one THE DOOR line. Returns {name, temperament|null, door} or null.
function parseVoiceLine(line) {
  if (typeof line !== 'string') return null;
  const m = line.match(/THE DOOR — ([^:]+): "(.+)"/);
  if (!m) return null;
  const body = m[2];
  const dm = body.match(/I walk the (\w+) door\b/);
  if (!dm || !DOORS.includes(dm[1])) return { name: m[1], temperament: null, door: null, body };
  let temp = null;
  for (const t of TEMPERAMENTS) {
    if (body.indexOf("I'm " + t) >= 0 || body.indexOf('Call it ' + t) >= 0) { temp = t; break; }
  }
  return { name: m[1], temperament: temp, door: dm[1], body };
}
// Truthful audit of one line against recorded truth. Broken-control
// proof plants wrong temperament/door and expects ok=false.
function auditVoiceLine(line, truth) {
  const p = parseVoiceLine(line);
  if (!p) return { ok: false, why: 'unparseable', parsed: null };
  if (!p.door) return { ok: false, why: 'no-door', parsed: p };
  if (truth && truth.door && p.door !== truth.door)
    return { ok: false, why: 'door-mismatch', parsed: p };
  if (p.temperament && truth && truth.temperament && p.temperament !== truth.temperament)
    return { ok: false, why: 'temperament-mismatch', parsed: p };
  return { ok: true, why: p.temperament ? 'claimed' : 'fallback-no-claim', parsed: p };
}

function classifySeed(j) {
  const daily = j.daily || [], calls = j.calls || {};
  const ctx = j.ctx || {};
  const nationalEver = daily.some(d => d.nationalLive || d.scaleRank === 'national' || d.scaleRank === 'global');
  const regionalEver = daily.some(d => ['regional','national','global'].includes(d.scaleRank));
  const natDays = daily.filter(d => d.nationalLive).length;
  const seatDays = { none: 0, lesser: 0, full: 0 };
  for (const d of daily) if (d.seat && seatDays[d.seat.seat] != null) seatDays[d.seat.seat]++;
  const satEver = daily.some(d => d.pg && d.pg.tableDone) || !!j.tableDone;
  const chooseCalls = calls.chooseTableOption || [];
  const pathCall = chooseCalls.find(c => c.args && String(c.args[0]).indexOf('path:') === 0) || null;
  const downgradeCalls = chooseCalls.filter(c => c.args && String(c.args[0]).indexOf('downgrade:') === 0);
  const initialDoor = ctx.doorpersonChosen || ctx.doorchoicePath ||
    (pathCall ? String(pathCall.args[0]).slice(5) : null);
  const voiceLines = (j.says || []).map(s => s.line).filter(l => /THE DOOR —/.test(l));
  const deaths = j.deaths || [];
  const vpDeaths = deaths.filter(d => d.kind === 'villager' || d.kind === 'person').length;
  const starv = deaths.filter(d => (d.kind === 'villager' || d.kind === 'person') &&
    /starv/i.test(String(d.cause || ''))).length;
  return { seed: j.seed, leg: j.leg, gameDays: j.gameDays, endReason: j.endReason,
    won: !!j.won, villageLost: !!j.villageLost, maxWave: j.maxWave,
    nationalEver, nationalDays: natDays, regionalEver,
    lesserEver: seatDays.lesser + seatDays.full > 0, fullEver: seatDays.full > 0,
    satEver, seatKind: ctx.sitverbSeatKind || null,
    sitDay: ctx.sitverbSeatDay != null ? ctx.sitverbSeatDay : null,
    path: ctx.sitverbPath || initialDoor, initialDoor,
    downgradeDoors: downgradeCalls.map(c => String(c.args[0]).slice(10)),
    temperament: ctx.doorpersonTemperament || null,
    occupation: ctx.doorpersonOccupation || null,
    personName: ctx.doorpersonName || null,
    personRank: ctx.doorpersonRank != null ? ctx.doorpersonRank : null,
    tiedSet: ctx.doorpersonTiedSet ? String(ctx.doorpersonTiedSet).split(',') : [],
    voiceLines, deaths: deaths.length, vpDeaths, starv,
    errors: (j.instrumentErrors || []).length };
}

function summarize(rows) {
  const med = a => { const s = a.slice().sort((x, y) => x - y);
    return s.length ? s[Math.floor(s.length / 2)] : null; };
  return { n: rows.length,
    national: rows.filter(r => r.nationalEver).length,
    nationalDays: rows.reduce((t, r) => t + r.nationalDays, 0),
    regional: rows.filter(r => r.regionalEver).length,
    lesserEver: rows.filter(r => r.lesserEver).length,
    fullEver: rows.filter(r => r.fullEver).length,
    sat: rows.filter(r => r.satEver).length,
    satFull: rows.filter(r => r.seatKind === 'full').length,
    satLesser: rows.filter(r => r.seatKind === 'lesser').length,
    wins: rows.filter(r => r.won).length,
    paths: rows.reduce((m, r) => { if (r.initialDoor) m[r.initialDoor] = (m[r.initialDoor] || 0) + 1; return m; }, {}),
    wave4: rows.filter(r => r.maxWave >= 4).length,
    wave5: rows.filter(r => r.maxWave >= 5).length,
    medianGameDays: med(rows.map(r => r.gameDays)),
    villageLost: rows.filter(r => r.villageLost).length,
    vpDeaths: rows.reduce((t, r) => t + r.vpDeaths, 0),
    starv: rows.reduce((t, r) => t + r.starv, 0),
    deaths: rows.reduce((t, r) => t + r.deaths, 0),
    voiceLines: rows.reduce((t, r) => t + r.voiceLines.length, 0),
    errors: rows.reduce((t, r) => t + r.errors, 0) };
}

const IDENTITY_FIELDS = ['won','satEver','initialDoor','gameDays','villageLost',
  'maxWave','nationalEver','seatKind','deaths','vpDeaths','starv','path'];

function voiceAudit(armedRows) {
  // Initial-door sittings: rows with an initial door walked.
  const sittings = armedRows.filter(r => r.initialDoor);
  let present = 0, truthful = 0, fallback = 0;
  const shapes = new Set(), fullLines = new Set(), details = [];
  for (const r of sittings) {
    const first = r.voiceLines[0] || null;
    if (first) present++;
    const a = first ? auditVoiceLine(first, { temperament: r.temperament, door: r.initialDoor }) : null;
    if (a && a.ok && a.parsed.temperament) truthful++;
    if (a && a.ok && !a.parsed.temperament) fallback++;
    if (a && a.parsed) {
      shapes.add((a.parsed.temperament || 'fallback') + '+' + a.parsed.door);
      fullLines.add(first);
    }
    details.push({ seed: r.seed, temperament: r.temperament, door: r.initialDoor,
      name: r.personName, occupation: r.occupation, rank: r.personRank,
      line: first, audit: a ? a.why : 'absent',
      extraLines: r.voiceLines.slice(1) });
  }
  // Downgrade lines (extraLines) audited vs their door sequence.
  let dgTotal = 0, dgTruthful = 0;
  for (const r of armedRows) {
    const extras = r.voiceLines.slice(1);
    extras.forEach((line, i) => {
      dgTotal++;
      const door = r.downgradeDoors[i] || null;
      const a = auditVoiceLine(line, { temperament: r.temperament, door });
      if (a.ok && a.parsed.temperament) dgTruthful++;
      shapes.add((a.parsed && a.parsed.temperament || 'fallback') + '+' + (a.parsed && a.parsed.door));
      fullLines.add(line);
    });
  }
  return { sittings: sittings.length, present, truthful, fallback,
    distinctShapes: shapes.size, shapes: Array.from(shapes).sort(),
    distinctFullLines: fullLines.size,
    downgradeLines: dgTotal, downgradeTruthful: dgTruthful, details };
}

function pilotGate(controlRows, armedRows) {
  const c = summarize(controlRows), a = summarize(armedRows);
  const va = voiceAudit(armedRows);
  const bySeed = {}; for (const r of controlRows) bySeed[r.seed] = r;
  const identityOk = armedRows.filter(r => bySeed[r.seed] &&
    IDENTITY_FIELDS.every(f => bySeed[r.seed][f] === r[f])).length;
  return { controlSat: c.sat, armedSat: a.sat, sittings: va.sittings,
    present: va.present, truthful: va.truthful, fallback: va.fallback,
    distinctShapes: va.distinctShapes, identityOk, n: armedRows.length,
    controlWins: c.wins, armedWins: a.wins, errors: c.errors + a.errors,
    controlVoice: c.voiceLines,
    extend: c.errors + a.errors === 0 && a.sat >= 6 && va.sittings >= 6 &&
      va.present === va.sittings && va.truthful === va.sittings &&
      va.fallback === 0 && va.distinctShapes >= 2 &&
      identityOk === armedRows.length && a.wins === c.wins && c.voiceLines === 0 };
}

function verdict(controlRows, armedRows) {
  const c = summarize(controlRows), a = summarize(armedRows);
  const n = armedRows.length, full16 = n >= 16;
  const va = voiceAudit(armedRows);
  const bySeed = {}; for (const r of controlRows) bySeed[r.seed] = r;
  const pairs = armedRows.filter(r => bySeed[r.seed]).map(r => ({ seed: r.seed, c: bySeed[r.seed], a: r }));
  const identityRows = pairs.map(p => ({ seed: p.seed,
    ok: IDENTITY_FIELDS.every(f => p.c[f] === p.a[f]),
    diffs: IDENTITY_FIELDS.filter(f => p.c[f] !== p.a[f])
      .map(f => f + ':' + p.c[f] + '->' + p.a[f]) }));
  const identityOk = identityRows.filter(r => r.ok).length;
  const gate = c.sat >= (full16 ? 8 : 4) && c.errors === 0 && a.errors === 0;
  const primary = {
    sittings: va.sittings, present: va.present,
    presencePass: va.sittings > 0 && va.present === va.sittings,
    controlVoice: c.voiceLines, controlVoicePass: c.voiceLines === 0,
    truthful: va.truthful, fallback: va.fallback,
    truthPass: va.sittings > 0 && va.truthful === va.sittings && va.fallback === 0 &&
      va.downgradeTruthful === va.downgradeLines,
    downgradeLines: va.downgradeLines, downgradeTruthful: va.downgradeTruthful,
    distinctShapes: va.distinctShapes, shapes: va.shapes,
    distinctFullLines: va.distinctFullLines,
    distinctPass: va.distinctShapes >= (full16 ? 3 : 2) &&
      va.distinctFullLines >= (full16 ? 3 : 2) };
  primary.pass = primary.presencePass && primary.controlVoicePass &&
    primary.truthPass && primary.distinctPass;
  const identity = { ok: identityOk, n: pairs.length, rows: identityRows,
    pass: identityOk === pairs.length && pairs.length === n };
  const guardrails = { starvDelta: a.starv - c.starv, vpDelta: a.vpDeaths - c.vpDeaths,
    lostDelta: a.villageLost - c.villageLost,
    pass: a.starv - c.starv === 0 && a.vpDeaths - c.vpDeaths === 0 &&
      a.villageLost - c.villageLost === 0 };
  return { control: c, armed: a, gate, primary, identity, guardrails,
    voice: va, go: gate && primary.pass && identity.pass && guardrails.pass };
}

if (require.main === module) {
  const seeds = process.argv[2] ? process.argv[2].split(',').map(Number) : SEEDS;
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-06', 'perseed-doorvoice-a');
  const load = leg => seeds.map(seed =>
    classifySeed(JSON.parse(fs.readFileSync(path.join(dir, 'doorvoice-' + leg + '-s' + seed + '.json'), 'utf8'))));
  const control = load('control'), armed = load('armed');
  const v = verdict(control, armed);
  const out = { pilot: pilotGate(control.slice(0, 8), armed.slice(0, 8)),
    verdict: v, controlRows: control, armedRows: armed };
  const outName = seeds.length <= 8 ? 'doorvoice-pilot-summary.json' : 'doorvoice-summary.json';
  fs.writeFileSync(path.join(__dirname, '..', 'evidence', '2026-12-06', outName),
    JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify({ pilot: out.pilot, gate: v.gate, primary: v.primary,
    identity: { ok: v.identity.ok, n: v.identity.n, pass: v.identity.pass,
      bad: v.identity.rows.filter(r => !r.ok) },
    guardrails: v.guardrails, go: v.go, control: v.control, armed: v.armed }, null, 2));
  for (const d of v.voice.details)
    console.log('armed', d.seed, d.temperament, d.door, 'rank', d.rank, d.audit, '|', d.line);
}
module.exports = { classifySeed, summarize, verdict, pilotGate, voiceAudit,
  parseVoiceLine, auditVoiceLine, TEMPERAMENTS, DOORS };
