// doorbeat-analyze-20261206.js — verdict vs prereg bars
// (arm sim-doorbeat-a). Reads perseed-doorbeat-a/doorbeat-{control,armed}-s*.json.
// Primary: beat line present 100% armed eligible beats (first
// render per beat index per walk), truthful audit 100% vs the
// driver-side snapshots (claimed temperament == sitter's, door
// named == door walked, position word == beat position class
// under frozen per-door beat totals, sitter first name true),
// distinct shapes (temperament+door+position) >=6, control
// beat lines 0. Identity: per-seed outcomes exact-equal except
// say lines.
// Usage: node scripts/doorbeat-analyze-20261206.js [seedsCsv]
'use strict';
const path = require('path');
const fs = require('fs');
const SEEDS = [167101,167102,167103,167104,167105,167106,167107,167108,
               167109,167110,167111,167112,167113,167114,167115,167116];
const TEMPERAMENTS = ['steady','bold','cautious','warm','prickly','restless',
  'dry','gentle','intense','withdrawn','anxious','sardonic','earnest',
  'fidgety','stoic','mischievous'];
const DOORS = ['feared','indispensable','beloved','witness','assimilated','defiant','relay'];
// Frozen per-door beat totals (prereg; probed pre-prereg by staged
// first-choice walks, re-verified in scripts/test-sim-doorbeat-a.js).
const BEAT_TOTALS = { feared: 3, indispensable: 3, beloved: 3, witness: 3,
  assimilated: 3, defiant: 4, relay: 4 };
const POSITIONS = ['first','middle','last','only'];

function positionClass(door, beat) {
  const total = BEAT_TOTALS[door];
  if (!total || beat == null || beat < 0 || beat >= total) return null;
  if (total === 1) return 'only';
  if (beat === 0) return 'first';
  if (beat === total - 1) return 'last';
  return 'middle';
}
// Parse one THE BEAT line. Returns
// {sitterFirst, temperament|null, door, position} or null.
// Temperament claim = temperament word(s) in the segment before
// " — the <door> door" (fallback lines have no such segment).
// Position = position word after the door clause.
function parseBeatLine(line) {
  if (typeof line !== 'string') return null;
  const m = line.match(/THE BEAT — ([^:]+): "(.+)"/);
  if (!m) return null;
  const body = m[2];
  const dm = body.match(/(?:^| — )[Tt]he (\w+) door\b/);
  if (!dm || !DOORS.includes(dm[1]))
    return { sitterFirst: m[1], temperament: null, door: null, position: null, body };
  const head = body.slice(0, dm.index);
  const tail = body.slice(dm.index + dm[0].length);
  const temps = TEMPERAMENTS.filter(t => new RegExp('\\b' + t + '\\b', 'i').test(head));
  const pm = tail.match(/\b(first|middle|last|only)\b/);
  return { sitterFirst: m[1],
    temperament: temps.length === 1 ? temps[0] : (temps.length ? 'multiple:' + temps.join('+') : null),
    door: dm[1], position: pm ? pm[1] : null, body };
}
// Truthful audit of one line against a walk snapshot
// {door, sitterName, sitterTemperament} + beat index.
// Broken-control proof plants wrong temperament/door/position/
// sitter and expects ok=false.
function auditBeatLine(line, walk, beat) {
  const p = parseBeatLine(line);
  if (!p) return { ok: false, why: 'unparseable', parsed: null };
  if (!p.door) return { ok: false, why: 'no-door', parsed: p };
  if (walk && walk.door && p.door !== walk.door)
    return { ok: false, why: 'door-mismatch', parsed: p };
  const sitterFirst = walk && walk.sitterName ? String(walk.sitterName).split(' ')[0] : null;
  if (sitterFirst && p.sitterFirst !== sitterFirst)
    return { ok: false, why: 'sitter-mismatch', parsed: p };
  if (p.temperament && walk && walk.sitterTemperament !== p.temperament)
    return { ok: false, why: 'temperament-mismatch', parsed: p };
  const wantPos = positionClass(p.door, beat);
  if (!wantPos) return { ok: false, why: 'beat-out-of-range', parsed: p };
  if (p.position !== wantPos)
    return { ok: false, why: 'position-mismatch', parsed: p, wantPos };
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
    beatLines, voiceLines, reactLines,
    doorWalks: j.doorWalks || [], beatRenders: j.beatRenders || [],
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
    voiceLines: rows.reduce((t, r) => t + r.voiceLines.length, 0),
    reactLines: rows.reduce((t, r) => t + r.reactLines.length, 0),
    errors: rows.reduce((t, r) => t + r.errors, 0) };
}

const IDENTITY_FIELDS = ['won','satEver','initialDoor','gameDays','villageLost',
  'maxWave','nationalEver','seatKind','deaths','vpDeaths','starv','path'];

// Segment one seed's snapshots into walks by shared seq: a walk
// starts at a doorWalk snapshot; beat renders belong to it until
// the next doorWalk. Renders whose door differs from the current
// walk's door (rock-bottom assimilated after a failed walk) open
// their own segment carrying the last sitter snapshot. Renders
// before any walk form a sitter-less segment (lines there cannot
// audit truthful: no sitter recorded).
function segmentWalks(row) {
  const events = []
    .concat((row.doorWalks || []).map(w => ({ kind: 'walk', seq: w.seq, w })))
    .concat((row.beatRenders || []).map(b => ({ kind: 'beat', seq: b.seq, b })))
    .sort((x, y) => x.seq - y.seq);
  const segments = [];
  let cur = null, lastWalk = null;
  for (const ev of events) {
    if (ev.kind === 'walk') {
      lastWalk = ev.w;
      cur = { door: ev.w.door, day: ev.w.day, sitterId: ev.w.sitterId,
        sitterName: ev.w.sitterName, sitterTemperament: ev.w.sitterTemperament,
        initial: segments.filter(s => s.fromWalk).length === 0, fromWalk: true,
        renders: [] };
      segments.push(cur);
    } else {
      if (!cur || (ev.b.door && cur.door && ev.b.door !== cur.door)) {
        cur = { door: ev.b.door, day: ev.b.day,
          sitterId: lastWalk ? lastWalk.sitterId : null,
          sitterName: lastWalk ? lastWalk.sitterName : null,
          sitterTemperament: lastWalk ? lastWalk.sitterTemperament : null,
          initial: false, fromWalk: false, renders: [] };
        segments.push(cur);
      }
      cur.renders.push(ev.b);
    }
  }
  return segments;
}

// Pair beat lines to eligible beats in order: eligible = first
// render of a beat index within a walk segment. Each eligible
// beat must consume the next line (door must match); re-renders
// consume nothing (dedupe silence). Leftover lines are extra.
function beatAudit(armedRows) {
  let sittings = 0, eligibleBeats = 0, present = 0, truthful = 0,
    fallback = 0, silences = 0, extraLines = 0, renders = 0;
  let dgBeats = 0, dgPresent = 0, dgTruthful = 0;
  const shapes = new Set(), fullLines = new Set(), details = [];
  for (const r of armedRows) {
    const segments = segmentWalks(r);
    let li = 0;
    segments.forEach((seg, si) => {
      if (seg.fromWalk && seg.initial) sittings++;
      const seen = new Set();
      for (const render of seg.renders) {
        renders++;
        if (seen.has(render.beat)) {
          details.push({ seed: r.seed, seg: si, door: seg.door, beat: render.beat,
            sitter: seg.sitterName, line: null, audit: 're-render-silence' });
          continue;
        }
        seen.add(render.beat);
        eligibleBeats++;
        if (!seg.initial) dgBeats++;
        const next = r.beatLines[li] || null;
        const p = next ? parseBeatLine(next) : null;
        let line = null;
        if (next && p && p.door === seg.door) { line = next; li++; }
        if (line) { present++; if (!seg.initial) dgPresent++; } else silences++;
        const a = line ? auditBeatLine(line, seg, render.beat) : null;
        if (a && a.ok && a.parsed.temperament) { truthful++; if (!seg.initial) dgTruthful++; }
        if (a && a.ok && !a.parsed.temperament) fallback++;
        if (a && a.parsed) {
          shapes.add((a.parsed.temperament || 'fallback') + '+' + a.parsed.door + '+' + a.parsed.position);
          fullLines.add(line);
        }
        details.push({ seed: r.seed, seg: si, door: seg.door, beat: render.beat,
          sitter: seg.sitterName, temperament: seg.sitterTemperament,
          line, audit: line ? a.why : 'absent' });
      }
    });
    extraLines += Math.max(0, r.beatLines.length - li);
  }
  return { sittings, eligibleBeats, present, truthful, fallback,
    silences, extraLines, renders,
    totalLines: armedRows.reduce((t, r) => t + r.beatLines.length, 0),
    distinctShapes: shapes.size, shapes: Array.from(shapes).sort(),
    distinctFullLines: fullLines.size,
    downgradeBeats: dgBeats, downgradePresent: dgPresent,
    downgradeTruthful: dgTruthful, details };
}

function pilotGate(controlRows, armedRows) {
  const c = summarize(controlRows), a = summarize(armedRows);
  const ba = beatAudit(armedRows);
  const bySeed = {}; for (const r of controlRows) bySeed[r.seed] = r;
  const identityOk = armedRows.filter(r => bySeed[r.seed] &&
    IDENTITY_FIELDS.every(f => bySeed[r.seed][f] === r[f])).length;
  return { controlSat: c.sat, armedSat: a.sat, sittings: ba.sittings,
    eligibleBeats: ba.eligibleBeats, present: ba.present,
    truthful: ba.truthful, fallback: ba.fallback,
    distinctShapes: ba.distinctShapes, identityOk, n: armedRows.length,
    controlWins: c.wins, armedWins: a.wins, errors: c.errors + a.errors,
    controlBeat: c.beatLines,
    extend: c.errors + a.errors === 0 && a.sat >= 6 && ba.sittings >= 6 &&
      ba.present === ba.eligibleBeats && ba.eligibleBeats >= 12 &&
      ba.truthful === ba.totalLines && ba.fallback === 0 &&
      ba.extraLines === 0 && ba.distinctShapes >= 3 &&
      identityOk === armedRows.length && a.wins === c.wins && c.beatLines === 0 };
}

function verdict(controlRows, armedRows) {
  const c = summarize(controlRows), a = summarize(armedRows);
  const n = armedRows.length, full16 = n >= 16;
  const ba = beatAudit(armedRows);
  const bySeed = {}; for (const r of controlRows) bySeed[r.seed] = r;
  const pairs = armedRows.filter(r => bySeed[r.seed]).map(r => ({ seed: r.seed, c: bySeed[r.seed], a: r }));
  const identityRows = pairs.map(p => ({ seed: p.seed,
    ok: IDENTITY_FIELDS.every(f => p.c[f] === p.a[f]),
    diffs: IDENTITY_FIELDS.filter(f => p.c[f] !== p.a[f])
      .map(f => f + ':' + p.c[f] + '->' + p.a[f]) }));
  const identityOk = identityRows.filter(r => r.ok).length;
  const gate = c.sat >= (full16 ? 8 : 4) && c.errors === 0 && a.errors === 0 &&
    ba.eligibleBeats >= (full16 ? 24 : 12);
  const primary = {
    sittings: ba.sittings, eligibleBeats: ba.eligibleBeats,
    present: ba.present, silences: ba.silences, extraLines: ba.extraLines,
    presencePass: ba.eligibleBeats > 0 &&
      ba.present === ba.eligibleBeats && ba.extraLines === 0,
    controlBeat: c.beatLines, controlBeatPass: c.beatLines === 0,
    truthful: ba.truthful, totalLines: ba.totalLines, fallback: ba.fallback,
    truthPass: ba.totalLines > 0 && ba.truthful === ba.totalLines &&
      ba.fallback === 0 && ba.downgradeTruthful === ba.downgradePresent,
    downgradeBeats: ba.downgradeBeats, downgradePresent: ba.downgradePresent,
    downgradeTruthful: ba.downgradeTruthful,
    distinctShapes: ba.distinctShapes, shapes: ba.shapes,
    distinctFullLines: ba.distinctFullLines,
    distinctPass: ba.distinctShapes >= (full16 ? 6 : 3) &&
      ba.distinctFullLines >= (full16 ? 6 : 3) };
  primary.pass = primary.presencePass && primary.controlBeatPass &&
    primary.truthPass && primary.distinctPass;
  const identity = { ok: identityOk, n: pairs.length, rows: identityRows,
    pass: identityOk === pairs.length && pairs.length === n };
  const guardrails = { starvDelta: a.starv - c.starv, vpDelta: a.vpDeaths - c.vpDeaths,
    lostDelta: a.villageLost - c.villageLost,
    pass: a.starv - c.starv === 0 && a.vpDeaths - c.vpDeaths === 0 &&
      a.villageLost - c.villageLost === 0 };
  return { control: c, armed: a, gate, primary, identity, guardrails,
    beat: ba, go: gate && primary.pass && identity.pass && guardrails.pass };
}

if (require.main === module) {
  const seeds = process.argv[2] ? process.argv[2].split(',').map(Number) : SEEDS;
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-06', 'perseed-doorbeat-a');
  const load = leg => seeds.map(seed =>
    classifySeed(JSON.parse(fs.readFileSync(path.join(dir, 'doorbeat-' + leg + '-s' + seed + '.json'), 'utf8'))));
  const control = load('control'), armed = load('armed');
  const v = verdict(control, armed);
  const out = { pilot: pilotGate(control.slice(0, 8), armed.slice(0, 8)),
    verdict: v, controlRows: control, armedRows: armed };
  const outName = seeds.length <= 8 ? 'doorbeat-pilot-summary.json' : 'doorbeat-summary.json';
  fs.writeFileSync(path.join(__dirname, '..', 'evidence', '2026-12-06', outName),
    JSON.stringify(out, null, 2) + '\n');
  console.log(JSON.stringify({ pilot: out.pilot, gate: v.gate, primary: v.primary,
    identity: { ok: v.identity.ok, n: v.identity.n, pass: v.identity.pass,
      bad: v.identity.rows.filter(r => !r.ok) },
    guardrails: v.guardrails, go: v.go, control: v.control, armed: v.armed }, null, 2));
  for (const d of v.beat.details)
    console.log('armed', d.seed, 'seg', d.seg, d.door, 'beat', d.beat, d.audit, '|', d.line);
}
module.exports = { classifySeed, summarize, verdict, pilotGate, beatAudit,
  parseBeatLine, auditBeatLine, positionClass, segmentWalks,
  TEMPERAMENTS, DOORS, BEAT_TOTALS, POSITIONS };
