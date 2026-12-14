// doorreact-analyze-20261206.js — verdict vs prereg bars
// (arm sim-doorreact-a). Reads perseed-doorreact-a/doorreact-{control,armed}-s*.json.
// Primary: reaction present 100% armed eligible sittings (silence
// only where eligible pool = 0), truthful audit 100% vs the
// driver-side doorWalk snapshot (reactor in eligible pool, claimed
// temperament == reactor's, sitter first name + door named true),
// distinct shapes >=3, control reaction 0. Identity: per-seed
// outcomes exact-equal except say lines.
// Usage: node scripts/doorreact-analyze-20261206.js [seedsCsv]
'use strict';
const path = require('path');
const fs = require('fs');
const SEEDS = [163101,163102,163103,163104,163105,163106,163107,163108,
               163109,163110,163111,163112,163113,163114,163115,163116];
const TEMPERAMENTS = ['steady','bold','cautious','warm','prickly','restless',
  'dry','gentle','intense','withdrawn','anxious','sardonic','earnest',
  'fidgety','stoic','mischievous'];
const DOORS = ['feared','indispensable','beloved','witness','assimilated','defiant','relay'];

// Parse one AT THE DOOR line. Returns
// {reactorName, temperament|null, sitterFirst, door} or null.
// Temperament claim = the temperament word in the opener segment
// (before " — <Sitter> walks"); fallback lines have no opener.
function parseReactLine(line) {
  if (typeof line !== 'string') return null;
  const m = line.match(/AT THE DOOR — ([^:]+): "(.+)"/);
  if (!m) return null;
  const body = m[2];
  const dm = body.match(/(\S+) walks the (\w+) door\b/);
  if (!dm || !DOORS.includes(dm[2]))
    return { reactorName: m[1], temperament: null, sitterFirst: null, door: null, body };
  const opener = body.slice(0, dm.index);
  let temp = null;
  for (const t of TEMPERAMENTS) {
    if (new RegExp('\\b' + t + '\\b', 'i').test(opener)) { temp = t; break; }
  }
  return { reactorName: m[1], temperament: temp, sitterFirst: dm[1], door: dm[2], body };
}
// Truthful audit of one line against a doorWalk snapshot
// {door, sitterId, sitterName, scholarId, eligible:[{id,name,temperament}]}.
// Broken-control proof plants wrong temperament/door/reactor and
// expects ok=false.
function auditReactLine(line, walk) {
  const p = parseReactLine(line);
  if (!p) return { ok: false, why: 'unparseable', parsed: null };
  if (!p.door) return { ok: false, why: 'no-door', parsed: p };
  if (walk && walk.door && p.door !== walk.door)
    return { ok: false, why: 'door-mismatch', parsed: p };
  const sitterFirst = walk && walk.sitterName ? String(walk.sitterName).split(' ')[0] : null;
  if (sitterFirst && p.sitterFirst !== sitterFirst)
    return { ok: false, why: 'sitter-mismatch', parsed: p };
  const reactor = walk && Array.isArray(walk.eligible)
    ? walk.eligible.find(v => v.name === p.reactorName) : null;
  if (walk && !reactor)
    return { ok: false, why: 'reactor-not-eligible', parsed: p };
  if (reactor && (reactor.id === walk.sitterId || reactor.id === walk.scholarId))
    return { ok: false, why: 'reactor-is-sitter-or-scholar', parsed: p };
  if (p.temperament && reactor && reactor.temperament !== p.temperament)
    return { ok: false, why: 'temperament-mismatch', parsed: p, reactor };
  return { ok: true, why: p.temperament ? 'claimed' : 'fallback-no-claim', parsed: p, reactor };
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
  const reactLines = (j.says || []).map(s => s.line).filter(l => /AT THE DOOR —/.test(l));
  const voiceLines = (j.says || []).map(s => s.line).filter(l => /◈ THE DOOR —/.test(l));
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
    reactLines, voiceLines, doorWalks: j.doorWalks || [],
    deaths: deaths.length, vpDeaths, starv,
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
    reactLines: rows.reduce((t, r) => t + r.reactLines.length, 0),
    voiceLines: rows.reduce((t, r) => t + r.voiceLines.length, 0),
    errors: rows.reduce((t, r) => t + r.errors, 0) };
}

const IDENTITY_FIELDS = ['won','satEver','initialDoor','gameDays','villageLost',
  'maxWave','nationalEver','seatKind','deaths','vpDeaths','starv','path'];

// Pair reaction lines to doorWalk snapshots in order: a walk with
// eligible>0 must consume the next line (door must match); a walk
// with eligible=0 must be silent (consumes nothing). Leftover lines
// are untruthful by construction (no walk they belong to).
function reactAudit(armedRows) {
  let sittings = 0, eligibleSittings = 0, present = 0, truthful = 0,
    fallback = 0, silences = 0, honestSilences = 0, extraLines = 0;
  let dgTotal = 0, dgTruthful = 0;
  const shapes = new Set(), fullLines = new Set(), details = [];
  for (const r of armedRows) {
    const walks = r.doorWalks || [];
    let li = 0;
    walks.forEach((walk, wi) => {
      const isInitial = wi === 0;
      if (isInitial) sittings++;
      const eligible = (walk.eligible || []).length;
      let line = null;
      if (eligible > 0) {
        if (isInitial) eligibleSittings++;
        const next = r.reactLines[li] || null;
        const p = next ? parseReactLine(next) : null;
        if (next && p && p.door === walk.door) { line = next; li++; }
        if (isInitial && line) present++;
        if (!line) silences++;
      } else {
        silences++; honestSilences++;
      }
      const a = line ? auditReactLine(line, walk) : null;
      if (line && !isInitial) dgTotal++;
      if (a && a.ok && a.parsed.temperament) { truthful++; if (!isInitial) dgTruthful++; }
      if (a && a.ok && !a.parsed.temperament) fallback++;
      if (a && a.parsed) {
        shapes.add((a.parsed.temperament || 'fallback') + '+' + a.parsed.door);
        fullLines.add(line);
      }
      details.push({ seed: r.seed, walk: wi, day: walk.day, door: walk.door,
        sitter: walk.sitterName, eligible, line,
        reactor: a && a.reactor ? a.reactor.name : null,
        reactorTemperament: a && a.reactor ? a.reactor.temperament : null,
        audit: line ? a.why : (eligible > 0 ? 'absent' : 'honest-silence') });
    });
    extraLines += Math.max(0, r.reactLines.length - li);
  }
  return { sittings, eligibleSittings, present, truthful, fallback,
    silences, honestSilences, extraLines,
    totalLines: armedRows.reduce((t, r) => t + r.reactLines.length, 0),
    distinctShapes: shapes.size, shapes: Array.from(shapes).sort(),
    distinctFullLines: fullLines.size,
    downgradeLines: dgTotal, downgradeTruthful: dgTruthful, details };
}

function pilotGate(controlRows, armedRows) {
  const c = summarize(controlRows), a = summarize(armedRows);
  const ra = reactAudit(armedRows);
  const bySeed = {}; for (const r of controlRows) bySeed[r.seed] = r;
  const identityOk = armedRows.filter(r => bySeed[r.seed] &&
    IDENTITY_FIELDS.every(f => bySeed[r.seed][f] === r[f])).length;
  return { controlSat: c.sat, armedSat: a.sat, sittings: ra.sittings,
    eligibleSittings: ra.eligibleSittings, present: ra.present,
    truthful: ra.truthful, fallback: ra.fallback,
    distinctShapes: ra.distinctShapes, identityOk, n: armedRows.length,
    controlWins: c.wins, armedWins: a.wins, errors: c.errors + a.errors,
    controlReact: c.reactLines,
    extend: c.errors + a.errors === 0 && a.sat >= 6 && ra.sittings >= 6 &&
      ra.present === ra.eligibleSittings && ra.eligibleSittings >= 6 &&
      ra.truthful === ra.totalLines && ra.fallback === 0 &&
      ra.extraLines === 0 && ra.distinctShapes >= 2 &&
      identityOk === armedRows.length && a.wins === c.wins && c.reactLines === 0 };
}

function verdict(controlRows, armedRows) {
  const c = summarize(controlRows), a = summarize(armedRows);
  const n = armedRows.length, full16 = n >= 16;
  const ra = reactAudit(armedRows);
  const bySeed = {}; for (const r of controlRows) bySeed[r.seed] = r;
  const pairs = armedRows.filter(r => bySeed[r.seed]).map(r => ({ seed: r.seed, c: bySeed[r.seed], a: r }));
  const identityRows = pairs.map(p => ({ seed: p.seed,
    ok: IDENTITY_FIELDS.every(f => p.c[f] === p.a[f]),
    diffs: IDENTITY_FIELDS.filter(f => p.c[f] !== p.a[f])
      .map(f => f + ':' + p.c[f] + '->' + p.a[f]) }));
  const identityOk = identityRows.filter(r => r.ok).length;
  const gate = c.sat >= (full16 ? 8 : 4) && c.errors === 0 && a.errors === 0 &&
    ra.eligibleSittings >= (full16 ? 8 : 4);
  const primary = {
    sittings: ra.sittings, eligibleSittings: ra.eligibleSittings,
    present: ra.present, silences: ra.silences,
    honestSilences: ra.honestSilences, extraLines: ra.extraLines,
    presencePass: ra.eligibleSittings > 0 &&
      ra.present === ra.eligibleSittings &&
      ra.silences === ra.honestSilences && ra.extraLines === 0,
    controlReact: c.reactLines, controlReactPass: c.reactLines === 0,
    truthful: ra.truthful, totalLines: ra.totalLines, fallback: ra.fallback,
    truthPass: ra.totalLines > 0 && ra.truthful === ra.totalLines &&
      ra.fallback === 0 && ra.downgradeTruthful === ra.downgradeLines,
    downgradeLines: ra.downgradeLines, downgradeTruthful: ra.downgradeTruthful,
    distinctShapes: ra.distinctShapes, shapes: ra.shapes,
    distinctFullLines: ra.distinctFullLines,
    distinctPass: ra.distinctShapes >= (full16 ? 3 : 2) &&
      ra.distinctFullLines >= (full16 ? 3 : 2) };
  primary.pass = primary.presencePass && primary.controlReactPass &&
    primary.truthPass && primary.distinctPass;
  const identity = { ok: identityOk, n: pairs.length, rows: identityRows,
    pass: identityOk === pairs.length && pairs.length === n };
  const guardrails = { starvDelta: a.starv - c.starv, vpDelta: a.vpDeaths - c.vpDeaths,
    lostDelta: a.villageLost - c.villageLost,
    pass: a.starv - c.starv === 0 && a.vpDeaths - c.vpDeaths === 0 &&
      a.villageLost - c.villageLost === 0 };
  return { control: c, armed: a, gate, primary, identity, guardrails,
    react: ra, go: gate && primary.pass && identity.pass && guardrails.pass };
}

if (require.main === module) {
  const seeds = process.argv[2] ? process.argv[2].split(',').map(Number) : SEEDS;
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-06', 'perseed-doorreact-a');
  const load = leg => seeds.map(seed =>
    classifySeed(JSON.parse(fs.readFileSync(path.join(dir, 'doorreact-' + leg + '-s' + seed + '.json'), 'utf8'))));
  const control = load('control'), armed = load('armed');
  const v = verdict(control, armed);
  const out = { pilot: pilotGate(control.slice(0, 8), armed.slice(0, 8)),
    verdict: v, controlRows: control, armedRows: armed };
  const outName = seeds.length <= 8 ? 'doorreact-pilot-summary.json' : 'doorreact-summary.json';
  fs.writeFileSync(path.join(__dirname, '..', 'evidence', '2026-12-06', outName),
    JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify({ pilot: out.pilot, gate: v.gate, primary: v.primary,
    identity: { ok: v.identity.ok, n: v.identity.n, pass: v.identity.pass,
      bad: v.identity.rows.filter(r => !r.ok) },
    guardrails: v.guardrails, go: v.go, control: v.control, armed: v.armed }, null, 2));
  for (const d of v.react.details)
    console.log('armed', d.seed, 'walk', d.walk, d.door, 'eligible', d.eligible, d.audit, '|', d.line);
}
module.exports = { classifySeed, summarize, verdict, pilotGate, reactAudit,
  parseReactLine, auditReactLine, TEMPERAMENTS, DOORS };
