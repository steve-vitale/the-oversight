// capvoice-analyze-20261206.js — verdict vs prereg bars
// (arm sim-capvoice-a). Reads perseed-capvoice-a/
// capvoice-{control,armed}-s*.json. Reuses capstone census
// classifySeed for wall/class facts; adds eligible pool,
// strict-regex pre-sit voice (seq-ordered), beat-fire truth
// audit, cap/variety, identity modulo voice strip.
// Usage: node scripts/capvoice-analyze-20261206.js [seedsCsv]
'use strict';
const path = require('path');
const fs = require('fs');
const CAP = require('./capstone-analyze-20261206');
const SEEDS = [179101,179102,179103,179104,179105,179106,179107,179108,
               179109,179110,179111,179112,179113,179114,179115,179116];
const ROADS = ['military_tribute', 'trade_charter', 'feast_embassy'];
const LABEL = { military_tribute: 'military tribute', trade_charter: 'trade charter', feast_embassy: 'feast embassy' };
// STRICT capstone-voice regex (frozen in prereg; census loose
// regex had 791 tribute-wagon/gift-bundle false positives).
const STRICT_RE = /capstone deed|deliver the (military tribute|trade charter|feast embassy)|(military tribute|trade charter|feast embassy)[^.]{0,80}deliverable/i;
const MARKER_RE = /◈ THE CAPSTONE DEED — /;

function expectedState(snap) {
  if (!snap || !snap.capstone) return null;
  const roads = ROADS.filter(r => CAP.roadDeliverable(snap.capstone, r));
  const trib = snap.capstone.military_tribute || {};
  if (roads.length) return { kind: 'deliverable', roads, payable: trib.payable | 0,
    veterans: trib.veterans | 0, names: snap.payableNames || [] };
  if (trib.ready && (trib.payable | 0) < 2)
    return { kind: 'short', roads: ['military_tribute'], payable: trib.payable | 0,
      veterans: trib.veterans | 0, shortfall: 2 - (trib.payable | 0), names: [] };
  return { kind: 'never', roads: [], payable: trib.payable | 0, veterans: trib.veterans | 0, names: [] };
}
// Truth audit: line vs beat-fire snapshot. Returns {ok, why, parsed}.
function auditCapVoiceLine(line, snap) {
  const bad = why => ({ ok: false, why, parsed: null });
  if (!line || !MARKER_RE.test(line)) return bad('no-marker');
  if (!snap) return bad('no-snapshot');
  if (snap.seat !== 'lesser') return bad('seat-not-lesser');
  if (snap.delivered) return bad('already-delivered');
  const m = line.match(/◈ THE CAPSTONE DEED — ([^:]+): "/);
  if (!m) return bad('no-speaker');
  const speaker = m[1].trim();
  if ((snap.presentNames || []).indexOf(speaker) < 0) return bad('speaker-not-present');
  const exp = expectedState(snap);
  if (!exp || exp.kind === 'never') return bad('state-never-ready');
  for (const r of ROADS) {
    const named = line.toLowerCase().indexOf(LABEL[r]) >= 0;
    if (exp.roads.indexOf(r) >= 0 && !named) return bad('road-missing:' + r);
    if (exp.roads.indexOf(r) < 0 && named) return bad('road-unexpected:' + r);
  }
  if (exp.kind === 'deliverable') {
    if (!/delivered now|deliverable now|ready to deliver/.test(line)) return bad('no-deliver-now');
    if (exp.roads.indexOf('military_tribute') >= 0) {
      for (const n of exp.names) if (line.indexOf(n) < 0) return bad('name-missing:' + n);
      const nm = line.match(/(\d+) payable veterans stand ready and the price is (\d+)/);
      if (!nm || (nm[1] | 0) !== exp.payable || (nm[2] | 0) !== 2) return bad('payable-numbers');
    }
    if (exp.roads.indexOf('trade_charter') >= 0 && line.indexOf('nothing more to pay') < 0)
      return bad('charter-pay-clause');
    if (exp.roads.indexOf('feast_embassy') >= 0 && line.indexOf('nothing more to pay') < 0)
      return bad('feast-pay-clause');
  } else {
    const nm = line.match(/(\d+) of (?:the )?(\d+)[^.]*short by (\d+)/);
    if (!nm || (nm[1] | 0) !== exp.payable || (nm[2] | 0) !== 2 || (nm[3] | 0) !== exp.shortfall)
      return bad('shortfall-numbers');
    const scholarClaim = line.indexOf('includes you, and you cannot be the one who leaves') >= 0;
    if (scholarClaim !== (exp.veterans > exp.payable)) return bad('scholar-clause');
    if (/delivered now|deliverable now/.test(line)) return bad('short-claims-deliverable');
  }
  return { ok: true, why: null, parsed: { speaker, kind: exp.kind, roads: exp.roads } };
}
function shapeOf(line, snap) {
  let s = String(line || '');
  const m = s.match(/◈ THE CAPSTONE DEED — ([^:]+): "/);
  if (m) s = s.replace(m[1], '<speaker>');
  for (const n of ((snap && snap.payableNames) || [])) s = s.split(n).join('<name>');
  return s.replace(/\d+/g, '<n>');
}
function eligibleOf(j, row) {
  if (row.offerDay == null) return { eligible: false, days: 0, kinds: [] };
  const endDay = row.sitDay != null ? row.sitDay : Infinity;
  const kinds = new Set(); let days = 0;
  for (const d of (j.daily || [])) {
    if (d.day < row.offerDay || d.day > endDay) continue;
    const cap = d.capstoneFull;
    const deliv = ROADS.some(r => CAP.roadDeliverable(cap, r));
    const trib = (cap && cap.military_tribute) || {};
    const short = !deliv && trib.ready && (trib.payable | 0) < 2;
    if (deliv || short) { days++; kinds.add(deliv ? 'deliverable' : 'short'); }
  }
  return { eligible: days > 0, days, kinds: Array.from(kinds) };
}
function classifyLeg(j) {
  const row = CAP.classifySeed(j);
  const sitOk = (j.sitAttempts || []).find(a => a.ret && a.ret.ok) || null;
  const sitSeq = sitOk && sitOk.seq != null ? sitOk.seq : Infinity;
  const strictPreSit = (j.says || []).filter(s =>
    STRICT_RE.test(s.line) && (s.seq == null || s.seq < sitSeq) &&
    (row.offerDay == null || s.day >= row.offerDay));
  const fires = (j.capVoiceFires || []).map(f => {
    const audit = auditCapVoiceLine(f.line, f.snap);
    return { seq: f.seq, day: f.day, line: f.line, preSit: f.seq == null || f.seq < sitSeq,
      auditOk: audit.ok, auditWhy: audit.why, shape: shapeOf(f.line, f.snap),
      kind: audit.parsed ? audit.parsed.kind : null };
  });
  const elig = eligibleOf(j, row);
  return { seed: j.seed, leg: j.leg, gameDays: row.gameDays, endReason: row.endReason,
    won: row.won, villageLost: row.villageLost, maxWave: row.maxWave,
    nationalEver: row.nationalEver, regionalEver: row.regionalEver,
    lesserEver: row.lesserEver, fullEver: row.fullEver, satEver: row.satEver,
    seatKind: row.seatKind, sitDay: row.sitDay, offerDay: row.offerDay,
    windowDays: row.windowDays, path: row.path, sitter: row.sitter,
    primary: row.primary, subflags: row.subflags,
    eligible: elig.eligible, eligibleDays: elig.days, eligibleKinds: elig.kinds,
    strictPreSit: strictPreSit.length, strictLines: strictPreSit,
    fires, fireCount: fires.length,
    deaths: row.deaths, vpDeaths: row.vpDeaths, starv: row.starv,
    errors: row.errors, raw: j };
}
function stripStamp(x) {
  if (Array.isArray(x)) return x.map(stripStamp);
  if (x && typeof x === 'object') {
    const o = {};
    for (const k of Object.keys(x)) if (k !== 'capVoiceStamp') o[k] = stripStamp(x[k]);
    return o;
  }
  return x;
}
function identityPair(c, a) {
  const fields = ['won','villageLost','maxWave','nationalEver','regionalEver','lesserEver',
    'fullEver','satEver','seatKind','sitDay','offerDay','path','gameDays','deaths','vpDeaths','starv'];
  const bad = fields.filter(f => JSON.stringify(c[f]) !== JSON.stringify(a[f]));
  if (JSON.stringify(stripStamp(c.raw.daily)) !== JSON.stringify(stripStamp(a.raw.daily))) bad.push('daily');
  if (JSON.stringify(c.raw.calls) !== JSON.stringify(a.raw.calls)) bad.push('calls');
  const stripSays = j => (j.says || []).filter(s => !MARKER_RE.test(s.line)).map(s => s.day + '|' + s.line);
  if (JSON.stringify(stripSays(c.raw)) !== JSON.stringify(stripSays(a.raw))) bad.push('says-stripped');
  if (JSON.stringify(c.raw.ctx) !== JSON.stringify(a.raw.ctx)) bad.push('ctx');
  return { seed: c.seed, ok: bad.length === 0, bad };
}
function summarize(rows) {
  const med = a => { const s = a.slice().sort((x, y) => x - y);
    return s.length ? s[Math.floor(s.length / 2)] : null; };
  return { n: rows.length,
    national: rows.filter(r => r.nationalEver).length,
    regional: rows.filter(r => r.regionalEver).length,
    lesserEver: rows.filter(r => r.lesserEver).length,
    fullEver: rows.filter(r => r.fullEver).length,
    sat: rows.filter(r => r.satEver).length,
    satLesser: rows.filter(r => r.seatKind === 'lesser').length,
    satFull: rows.filter(r => r.seatKind === 'full').length,
    wins: rows.filter(r => r.won).length,
    wave4: rows.filter(r => r.maxWave >= 4).length,
    wave5: rows.filter(r => r.maxWave >= 5).length,
    medianGameDays: med(rows.map(r => r.gameDays)),
    villageLost: rows.filter(r => r.villageLost).length,
    vpDeaths: rows.reduce((t, r) => t + r.vpDeaths, 0),
    starv: rows.reduce((t, r) => t + r.starv, 0),
    deaths: rows.reduce((t, r) => t + r.deaths, 0),
    errors: rows.reduce((t, r) => t + r.errors, 0),
    eligible: rows.filter(r => r.eligible).length,
    strictPreSit: rows.reduce((t, r) => t + r.strictPreSit, 0),
    fires: rows.reduce((t, r) => t + r.fireCount, 0) };
}
function verdict(control, armed) {
  const n = armed.length;
  const c = summarize(control), a = summarize(armed);
  const bySeed = {}; for (const r of control) bySeed[r.seed] = r;
  const identityRows = armed.filter(r => bySeed[r.seed]).map(r => identityPair(bySeed[r.seed], r));
  const identityOk = identityRows.filter(r => r.ok).length;
  const eligibleRows = armed.filter(r => r.eligible);
  const voiced = eligibleRows.filter(r => r.fires.some(f => f.preSit));
  const presence = eligibleRows.length ? voiced.length / eligibleRows.length : 0;
  const allFires = armed.reduce((acc, r) => acc.concat(r.fires), []);
  const truthOk = allFires.filter(f => f.auditOk).length;
  const shapes = new Set(allFires.map(f => f.shape));
  const capOk = armed.every(r => r.fireCount <= 3 &&
    new Set(r.fires.map(f => f.day)).size === r.fires.length &&
    new Set(r.fires.map(f => f.line)).size === r.fires.length);
  const pilot = n <= 8;
  const gate = control.length === n && c.errors === 0 && a.errors === 0 &&
    c.sat >= (pilot ? 4 : 8) && eligibleRows.length >= (pilot ? 4 : 6);
  const insufficient = eligibleRows.length < (pilot ? 4 : 6);
  const primary = {
    presence: { voiced: voiced.length, eligible: eligibleRows.length, share: presence,
      pass: eligibleRows.length > 0 && presence >= 0.9 },
    controlStrict: c.strictPreSit,
    truth: { ok: truthOk, total: allFires.length, pass: truthOk === allFires.length },
    capOk, distinctShapes: shapes.size,
    shapesPass: shapes.size >= (pilot ? 3 : 6),
  };
  primary.pass = primary.presence.pass && c.strictPreSit === 0 &&
    primary.truth.pass && capOk && primary.shapesPass;
  const identity = { ok: identityOk, n: identityRows.length,
    pass: identityOk === n && identityRows.length === n, rows: identityRows };
  const guardrails = { satDelta: a.sat - c.sat, winsDelta: a.wins - c.wins,
    lostDelta: a.villageLost - c.villageLost, starvDelta: a.starv - c.starv,
    vpDelta: a.vpDeaths - c.vpDeaths };
  guardrails.pass = Object.values(guardrails).every(v => v === 0);
  const extend = pilot && c.errors === 0 && a.errors === 0 && identity.pass &&
    c.strictPreSit === 0 && capOk && primary.truth.pass &&
    ((eligibleRows.length >= 4 && presence >= 0.9) || eligibleRows.length < 4);
  return { control: c, armed: a, gate, insufficient, primary, identity,
    guardrails, extend, go: gate && primary.pass && identity.pass && guardrails.pass };
}
if (require.main === module) {
  const seeds = process.argv[2] ? process.argv[2].split(',').map(Number) : SEEDS;
  const dir = path.join(__dirname, '..', 'evidence', '2026-12-06', 'perseed-capvoice-a');
  const load = leg => seeds.map(seed => classifyLeg(JSON.parse(
    fs.readFileSync(path.join(dir, 'capvoice-' + leg + '-s' + seed + '.json'), 'utf8'))));
  const control = load('control'), armed = load('armed');
  const v = verdict(control, armed);
  const slim = rows => rows.map(r => Object.assign({}, r, { raw: undefined }));
  const outName = seeds.length <= 8 ? 'capvoice-pilot-summary.json' : 'capvoice-summary.json';
  fs.writeFileSync(path.join(__dirname, '..', 'evidence', '2026-12-06', outName),
    JSON.stringify({ verdict: v, control: slim(control), armed: slim(armed) }, null, 2) + '\n');
  console.log(JSON.stringify({ control: v.control, armed: v.armed, gate: v.gate,
    insufficient: v.insufficient, primary: v.primary,
    identity: { ok: v.identity.ok, n: v.identity.n, pass: v.identity.pass,
      bad: v.identity.rows.filter(r => !r.ok) },
    guardrails: v.guardrails, extend: v.extend, go: v.go }, null, 2));
  for (const r of armed) {
    const cr = control.find(x => x.seed === r.seed);
    console.log(r.seed, 'sat', r.seatKind, 'd' + r.sitDay, 'offer d' + r.offerDay,
      'elig', r.eligible ? r.eligibleKinds.join('+') + '/' + r.eligibleDays + 'd' : 'no',
      'fires', r.fireCount, r.fires.map(f => 'd' + f.day + ':' + f.kind + (f.auditOk ? '' : '!')).join(','),
      'strict c/a', (cr ? cr.strictPreSit : '?') + '/' + r.strictPreSit,
      'won', r.won, 'lost', r.villageLost, 'err', r.errors);
    for (const f of r.fires) console.log('   SAY d' + f.day, f.line);
  }
}
module.exports = { classifyLeg, verdict, summarize, auditCapVoiceLine, expectedState,
  shapeOf, eligibleOf, identityPair, STRICT_RE, MARKER_RE, SEEDS, ROADS };
