// doorfinal-analyze-20261206.js — verdict vs prereg bars
// (arm sim-doorfinal-a). Reads perseed-doorfinal-a/doorfinal-{control,armed}-s*.json.
// Primary: DOORFINAL line present 100% armed eligible events on
// EACH surface (open/choice/final, deduped per prereg keys),
// truthful audit 100% vs driver-side snapshots (claimed
// temperament == sitter's, door named == door walked, surface
// marker == event surface, choice position word == beat position
// class under frozen per-door beat totals, sitter first name
// true), distinct shapes >=12, control DOORFINAL lines 0.
// Identity: per-seed outcomes + substrate voice counts exact-equal
// except DOORFINAL say lines.
// Usage: node scripts/doorfinal-analyze-20261206.js [seedsCsv]
'use strict';
const path = require('path');
const fs = require('fs');
const SEEDS = [170101,170102,170103,170104,170105,170106,170107,170108,
               170109,170110,170111,170112,170113,170114,170115,170116];
const TEMPERAMENTS = ['steady','bold','cautious','warm','prickly','restless',
  'dry','gentle','intense','withdrawn','anxious','sardonic','earnest',
  'fidgety','stoic','mischievous'];
const DOORS = ['feared','indispensable','beloved','witness','assimilated','defiant','relay'];
// Frozen per-door beat totals (doorbeat prereg; re-verified in
// scripts/test-sim-doorbeat-a.js staged walks).
const BEAT_TOTALS = { feared: 3, indispensable: 3, beloved: 3, witness: 3,
  assimilated: 3, defiant: 4, relay: 4 };
const POSITIONS = ['first','middle','last','only'];
const SURFACES = ['open','choice','final'];
const MARKERS = { open: 'THE OPENING', choice: 'THE CHOICE', final: 'THE FINALE' };
const SURFACE_WORDS = { open: 'opening', choice: 'choice', final: 'finale' };

function positionClass(door, beat) {
  const total = BEAT_TOTALS[door];
  if (!total || beat == null || beat < 0 || beat >= total) return null;
  if (total === 1) return 'only';
  if (beat === 0) return 'first';
  if (beat === total - 1) return 'last';
  return 'middle';
}
// Parse one DOORFINAL line. Returns {surface, sitterFirst,
// temperament|null, door, surfaceWord, position} or null.
// Temperament claim = temperament word(s) in the segment before
// " — the <door> door" (fallback lines have no such segment).
// Surface word + position word are read from the tail.
function parseFinalLine(line) {
  if (typeof line !== 'string') return null;
  const m = line.match(/THE (OPENING|CHOICE|FINALE) — ([^:]+): "(.+)"/);
  if (!m) return null;
  const surface = m[1] === 'OPENING' ? 'open' : m[1] === 'CHOICE' ? 'choice' : 'final';
  const body = m[3];
  const dm = body.match(/(?:^| — )[Tt]he (\w+) door\b/);
  if (!dm || !DOORS.includes(dm[1]))
    return { surface, sitterFirst: m[2], temperament: null, door: null,
      surfaceWord: null, position: null, body };
  const head = body.slice(0, dm.index);
  const tail = body.slice(dm.index + dm[0].length);
  const temps = TEMPERAMENTS.filter(t => new RegExp('\\b' + t + '\\b', 'i').test(head));
  const sw = tail.match(/\b(opening|choice|finale)\b/);
  const pm = tail.match(/\b(first|middle|last|only)\b/);
  return { surface, sitterFirst: m[2],
    temperament: temps.length === 1 ? temps[0] : (temps.length ? 'multiple:' + temps.join('+') : null),
    door: dm[1], surfaceWord: sw ? sw[1] : null,
    position: pm ? pm[1] : null, body };
}
// Truthful audit of one line against an event snapshot
// {surface, door, sitterName, sitterTemperament, beat}.
// Broken-control proof plants wrong temperament/door/surface/
// position/sitter and expects ok=false.
function auditFinalLine(line, event) {
  const p = parseFinalLine(line);
  if (!p) return { ok: false, why: 'unparseable', parsed: null };
  if (!p.door) return { ok: false, why: 'no-door', parsed: p };
  if (event && event.surface && p.surface !== event.surface)
    return { ok: false, why: 'surface-mismatch', parsed: p };
  if (p.surfaceWord !== SURFACE_WORDS[p.surface])
    return { ok: false, why: 'surface-word-mismatch', parsed: p };
  if (event && event.door && p.door !== event.door)
    return { ok: false, why: 'door-mismatch', parsed: p };
  const sitterFirst = event && event.sitterName ? String(event.sitterName).split(' ')[0] : null;
  if (sitterFirst && p.sitterFirst !== sitterFirst)
    return { ok: false, why: 'sitter-mismatch', parsed: p };
  if (p.temperament && event && event.sitterTemperament !== p.temperament)
    return { ok: false, why: 'temperament-mismatch', parsed: p };
  if (p.surface === 'choice') {
    const wantPos = positionClass(p.door, event ? event.beat : null);
    if (!wantPos) return { ok: false, why: 'beat-out-of-range', parsed: p };
    if (p.position !== wantPos)
      return { ok: false, why: 'position-mismatch', parsed: p, wantPos };
  } else if (p.position) {
    return { ok: false, why: 'position-unexpected', parsed: p };
  }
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
  const beatLines = (j.says || []).map(s => s.line).filter(l => /◈ THE BEAT —/.test(l));
  const finalLines = (j.says || []).map(s => s.line)
    .filter(l => /◈ THE (OPENING|CHOICE|FINALE) —/.test(l));
  const voiceLines = (j.says || []).map(s => s.line).filter(l => /◈ THE DOOR —/.test(l));
  const reactLines = (j.says || []).map(s => s.line).filter(l => /AT THE DOOR —/.test(l));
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
    beatLines, voiceLines, reactLines, finalLines,
    voiceN: voiceLines.length, reactN: reactLines.length, beatN: beatLines.length,
    doorWalks: j.doorWalks || [], beatRenders: j.beatRenders || [],
    choiceEvents: j.choiceEvents || [], finalEvents: j.finalEvents || [],
    rockbottomOpens: j.rockbottomOpens || [],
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
    beatLines: rows.reduce((t, r) => t + r.beatLines.length, 0),
    finalLines: rows.reduce((t, r) => t + r.finalLines.length, 0),
    voiceLines: rows.reduce((t, r) => t + r.voiceLines.length, 0),
    reactLines: rows.reduce((t, r) => t + r.reactLines.length, 0),
    errors: rows.reduce((t, r) => t + r.errors, 0) };
}

const IDENTITY_FIELDS = ['won','satEver','initialDoor','gameDays','villageLost',
  'maxWave','nationalEver','seatKind','deaths','vpDeaths','starv','path',
  'voiceN','reactN','beatN'];

// Eligible DOORFINAL events for one seed, deduped per prereg keys
// (open/final: surface|sitter|door|day|weakened; choice:
// choice|sitter|door|beat|choiceId|day, non-fail challenge calls
// only). Walk index increments at each open event; events after
// the first walk are downgrade/rock-bottom class.
function eligibleEvents(row) {
  const raw = []
    .concat((row.doorWalks || []).map(w => ({ surface: 'open', kind: 'walk', seq: w.seq,
      day: w.day, door: w.door, weakened: w.weakened | 0,
      sitterId: w.sitterId, sitterName: w.sitterName,
      sitterTemperament: w.sitterTemperament })))
    .concat((row.rockbottomOpens || []).map(w => ({ surface: 'open', kind: 'rockbottom',
      seq: w.seq, day: w.day, door: w.door, weakened: w.weakened | 0,
      sitterId: w.sitterId, sitterName: w.sitterName,
      sitterTemperament: w.sitterTemperament })))
    .concat((row.choiceEvents || [])
      .filter(c => c.phaseBefore === 'challenge' && !c.failed)
      .map(c => ({ surface: 'choice', kind: 'choice', seq: c.seq, day: c.day,
        door: c.door, beat: c.beat, choiceId: c.choiceId,
        sitterId: c.sitterId, sitterName: c.sitterName,
        sitterTemperament: c.sitterTemperament })))
    .concat((row.finalEvents || []).map(f => ({ surface: 'final', kind: 'final',
      seq: f.seq, day: f.day, door: f.door, weakened: f.weakened | 0,
      sitterId: f.sitterId, sitterName: f.sitterName,
      sitterTemperament: f.sitterTemperament })))
    .sort((x, y) => x.seq - y.seq);
  const seen = new Set(), out = [];
  let walk = -1;
  for (const ev of raw) {
    if (ev.surface === 'open') walk++;
    ev.walk = Math.max(walk, 0);
    ev.initial = ev.walk === 0;
    const key = ev.surface === 'choice'
      ? 'choice|' + ev.sitterId + '|' + ev.door + '|' + ev.beat + '|' + ev.choiceId + '|' + ev.day
      : ev.surface + '|' + ev.sitterId + '|' + ev.door + '|' + ev.day + '|' + ev.weakened;
    ev.key = key;
    if (seen.has(key)) { ev.deduped = true; continue; }
    seen.add(key);
    out.push(ev);
  }
  return out;
}

// Pair DOORFINAL lines to eligible events per surface in order:
// each eligible event must consume the next line of its surface
// (door must match); leftover lines are extra.
function finalAudit(armedRows) {
  const per = {};
  for (const sf of SURFACES)
    per[sf] = { eligible: 0, present: 0, truthful: 0, silences: 0, extraLines: 0 };
  let sittings = 0, fallback = 0;
  let dgEvents = 0, dgPresent = 0, dgTruthful = 0;
  const shapes = new Set(), fullLines = new Set(), details = [];
  for (const r of armedRows) {
    const events = eligibleEvents(r);
    if (events.some(e => e.surface === 'open' && e.kind === 'walk' && e.initial)) sittings++;
    const linesBySurface = { open: [], choice: [], final: [] };
    for (const l of r.finalLines) {
      const p = parseFinalLine(l);
      if (p) linesBySurface[p.surface].push(l);
    }
    const li = { open: 0, choice: 0, final: 0 };
    for (const ev of events) {
      per[ev.surface].eligible++;
      if (!ev.initial) dgEvents++;
      const next = linesBySurface[ev.surface][li[ev.surface]] || null;
      const p = next ? parseFinalLine(next) : null;
      let line = null;
      if (next && p && p.door === ev.door) { line = next; li[ev.surface]++; }
      if (line) { per[ev.surface].present++; if (!ev.initial) dgPresent++; }
      else per[ev.surface].silences++;
      const a = line ? auditFinalLine(line, ev) : null;
      if (a && a.ok && a.parsed.temperament) {
        per[ev.surface].truthful++; if (!ev.initial) dgTruthful++;
      }
      if (a && a.ok && !a.parsed.temperament) fallback++;
      if (a && a.parsed) {
        shapes.add(a.parsed.surface + '+' + (a.parsed.temperament || 'fallback') +
          '+' + a.parsed.door + (a.parsed.position ? '+' + a.parsed.position : ''));
        fullLines.add(line);
      }
      details.push({ seed: r.seed, surface: ev.surface, kind: ev.kind,
        walk: ev.walk, door: ev.door, beat: ev.beat != null ? ev.beat : null,
        choiceId: ev.choiceId || null, sitter: ev.sitterName,
        temperament: ev.sitterTemperament,
        line, audit: line ? a.why : 'absent' });
    }
    for (const sf of SURFACES)
      per[sf].extraLines += Math.max(0, linesBySurface[sf].length - li[sf]);
  }
  const eligible = SURFACES.reduce((t, sf) => t + per[sf].eligible, 0);
  const present = SURFACES.reduce((t, sf) => t + per[sf].present, 0);
  const truthful = SURFACES.reduce((t, sf) => t + per[sf].truthful, 0);
  const extraLines = SURFACES.reduce((t, sf) => t + per[sf].extraLines, 0);
  return { sittings, per, eligible, present, truthful, fallback,
    silences: eligible - present, extraLines,
    totalLines: armedRows.reduce((t, r) => t + r.finalLines.length, 0),
    distinctShapes: shapes.size, shapes: Array.from(shapes).sort(),
    distinctFullLines: fullLines.size,
    downgradeEvents: dgEvents, downgradePresent: dgPresent,
    downgradeTruthful: dgTruthful, details };
}

function pilotGate(controlRows, armedRows) {
  const c = summarize(controlRows), a = summarize(armedRows);
  const fa = finalAudit(armedRows);
  const bySeed = {}; for (const r of controlRows) bySeed[r.seed] = r;
  const identityOk = armedRows.filter(r => bySeed[r.seed] &&
    IDENTITY_FIELDS.every(f => bySeed[r.seed][f] === r[f])).length;
  const perSurfacePresent = SURFACES.every(sf =>
    fa.per[sf].eligible > 0 && fa.per[sf].present === fa.per[sf].eligible);
  return { controlSat: c.sat, armedSat: a.sat, sittings: fa.sittings,
    eligible: fa.eligible, present: fa.present, per: fa.per,
    truthful: fa.truthful, fallback: fa.fallback,
    distinctShapes: fa.distinctShapes, identityOk, n: armedRows.length,
    controlWins: c.wins, armedWins: a.wins, errors: c.errors + a.errors,
    controlFinal: c.finalLines,
    extend: c.errors + a.errors === 0 && a.sat >= 6 && fa.sittings >= 6 &&
      perSurfacePresent && fa.eligible >= 18 &&
      fa.truthful === fa.totalLines && fa.fallback === 0 &&
      fa.extraLines === 0 && fa.distinctShapes >= 6 &&
      identityOk === armedRows.length && a.wins === c.wins && c.finalLines === 0 };
}

function verdict(controlRows, armedRows) {
  const c = summarize(controlRows), a = summarize(armedRows);
  const n = armedRows.length, full16 = n >= 16;
  const fa = finalAudit(armedRows);
  const bySeed = {}; for (const r of controlRows) bySeed[r.seed] = r;
  const pairs = armedRows.filter(r => bySeed[r.seed]).map(r => ({ seed: r.seed, c: bySeed[r.seed], a: r }));
  const identityRows = pairs.map(p => ({ seed: p.seed,
    ok: IDENTITY_FIELDS.every(f => p.c[f] === p.a[f]),
    diffs: IDENTITY_FIELDS.filter(f => p.c[f] !== p.a[f])
      .map(f => f + ':' + p.c[f] + '->' + p.a[f]) }));
  const identityOk = identityRows.filter(r => r.ok).length;
  const pools = full16 ? { total: 36, open: 8, choice: 20, final: 6 }
                       : { total: 18, open: 4, choice: 10, final: 3 };
  const gate = c.sat >= (full16 ? 8 : 4) && c.errors === 0 && a.errors === 0 &&
    fa.eligible >= pools.total && fa.per.open.eligible >= pools.open &&
    fa.per.choice.eligible >= pools.choice && fa.per.final.eligible >= pools.final;
  const primary = {
    sittings: fa.sittings, eligible: fa.eligible, per: fa.per,
    present: fa.present, silences: fa.silences, extraLines: fa.extraLines,
    presencePass: fa.eligible > 0 && SURFACES.every(sf =>
      fa.per[sf].eligible > 0 && fa.per[sf].present === fa.per[sf].eligible) &&
      fa.extraLines === 0,
    controlFinal: c.finalLines, controlFinalPass: c.finalLines === 0,
    truthful: fa.truthful, totalLines: fa.totalLines, fallback: fa.fallback,
    truthPass: fa.totalLines > 0 && fa.truthful === fa.totalLines &&
      fa.fallback === 0 && fa.downgradeTruthful === fa.downgradePresent,
    downgradeEvents: fa.downgradeEvents, downgradePresent: fa.downgradePresent,
    downgradeTruthful: fa.downgradeTruthful,
    distinctShapes: fa.distinctShapes, shapes: fa.shapes,
    distinctFullLines: fa.distinctFullLines,
    distinctPass: fa.distinctShapes >= (full16 ? 12 : 6) &&
      fa.distinctFullLines >= (full16 ? 12 : 6) };
  primary.pass = primary.presencePass && primary.controlFinalPass &&
    primary.truthPass && primary.distinctPass;
  const identity = { ok: identityOk, n: pairs.length, rows: identityRows,
    pass: identityOk === pairs.length && pairs.length === n };
  const guardrails = { starvDelta: a.starv - c.starv, vpDelta: a.vpDeaths - c.vpDeaths,
    lostDelta: a.villageLost - c.villageLost,
    pass: a.starv - c.starv === 0 && a.vpDeaths - c.vpDeaths === 0 &&
      a.villageLost - c.villageLost === 0 };
  return { control: c, armed: a, gate, primary, identity, guardrails,
    final: fa, go: gate && primary.pass && identity.pass && guardrails.pass };
}

if (require.main === module) {
  const seeds = process.argv[2] ? process.argv[2].split(',').map(Number) : SEEDS;
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-06', 'perseed-doorfinal-a');
  const load = leg => seeds.map(seed =>
    classifySeed(JSON.parse(fs.readFileSync(path.join(dir, 'doorfinal-' + leg + '-s' + seed + '.json'), 'utf8'))));
  const control = load('control'), armed = load('armed');
  const v = verdict(control, armed);
  const out = { pilot: pilotGate(control.slice(0, 8), armed.slice(0, 8)),
    verdict: v, controlRows: control, armedRows: armed };
  const outName = seeds.length <= 8 ? 'doorfinal-pilot-summary.json' : 'doorfinal-summary.json';
  fs.writeFileSync(path.join(__dirname, '..', 'evidence', '2026-12-06', outName),
    JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify({ pilot: out.pilot, gate: v.gate, primary: v.primary,
    identity: { ok: v.identity.ok, n: v.identity.n, pass: v.identity.pass,
      bad: v.identity.rows.filter(r => !r.ok) },
    guardrails: v.guardrails, go: v.go, control: v.control, armed: v.armed }, null, 2));
  for (const d of v.final.details)
    console.log('armed', d.seed, d.surface, d.kind, d.door,
      d.beat != null ? 'beat' + d.beat : '-', d.audit, '|', d.line);
}
module.exports = { classifySeed, summarize, verdict, pilotGate, finalAudit,
  eligibleEvents, parseFinalLine, auditFinalLine, positionClass,
  TEMPERAMENTS, DOORS, BEAT_TOTALS, POSITIONS, SURFACES, MARKERS };
