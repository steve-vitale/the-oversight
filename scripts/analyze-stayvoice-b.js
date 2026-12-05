// analyze-stayvoice-b.js — judge for sim-stayvoice-b (prereg
// evidence/2026-12-05/sim-stayvoice-b-prereg.md §5 frozen bars).
// Voice-only arm: FLEESTAY=narrow both legs, before STAYVOICE=0
// (exact old line), after STAYVOICE UNSET (wound-aware voice).
// Primary: wound-aware lines spoken truthfully (fire-record ->
// line join on fleeStay.voice member wound state) + byte-identity
// of everything except stay voice. Wall/scopes/conversion from
// analyze-narrowstay-b legSummary UNCHANGED.
// Usage: node scripts/analyze-stayvoice-b.js [--selftest]
//        node scripts/analyze-stayvoice-b.js pilot|pooled
//          [--pilot-before D] [--pilot-after D]
//          [--confirm-before D] [--confirm-after D] [--out F]
'use strict';
const fs = require('fs');
const path = require('path');
const { legSummary } = require('./analyze-narrowstay-b');

const REPO = path.join(__dirname, '..');
const EV = path.join(REPO, 'evidence', '2026-12-05');
const PILOT_SEEDS = []; for (let s = 124201; s <= 124208; s++) PILOT_SEEDS.push(s);
const CONFIRM_SEEDS = []; for (let s = 124209; s <= 124216; s++) CONFIRM_SEEDS.push(s);
const OLD_LINE_RE = /looks at .+, at the gear in their hands, and shakes their head\. "No\. We are winning this\. We stay\." \(Stay decision\)$/;
const WOUND_KINDS = ['down', 'both', 'companion', 'speaker'];

function loadSegments(segments) {
  const rows = [];
  for (const seg of segments) {
    for (const f of fs.readdirSync(seg.dir).filter(x => x.endsWith('.json')).sort()) {
      const r = JSON.parse(fs.readFileSync(path.join(seg.dir, f), 'utf8'));
      if (seg.seeds && !seg.seeds.includes(r.seed)) continue;
      rows.push(r);
    }
  }
  return rows.sort((a, b) => a.seed - b.seed);
}

// Recompute wound kind from recorded member state (independent of
// the engine's own kind label).
function woundKindOf(members) {
  if (!Array.isArray(members) || !members.length) return null;
  const speaker = members[0];
  const comps = members.slice(1);
  if (comps.some(m => m.down)) return 'down';
  const compW = comps.some(m => m.wounded && !m.down);
  if (speaker.wounded && compW) return 'both';
  if (compW) return 'companion';
  if (speaker.wounded) return 'speaker';
  return 'clean';
}

function voiceMetrics(rows, leg) {
  const out = { voiced: 0, fires: 0, woundOpportunities: 0, woundAware: 0,
    woundAwareSeeds: [], cleanLines: 0, rotatedClean: 0, oldLines: 0,
    falseWoundClaims: 0, cleanWinningOnWound: 0, missedWound: 0,
    kindMismatch: 0, namedUnwounded: 0, missingVoiceRecord: 0,
    lines: [], perSeed: {} };
  for (const r of rows) {
    const ps = { voiced: 0, woundOpportunities: 0, woundAware: 0 };
    for (const f of (r.allFights || [])) {
      const fsx = f.fleeStay || {};
      out.fires += fsx.fires | 0;
      const stay = f.stayLines || [];
      if (!stay.length) continue;
      out.voiced += stay.length; ps.voiced += stay.length;
      const v = fsx.voice || null;
      if (!v || !Array.isArray(v.members)) { out.missingVoiceRecord++; continue; }
      const wk = woundKindOf(v.members);
      if (wk !== v.woundKind) out.kindMismatch++;
      const isWound = wk !== 'clean';
      if (isWound) { out.woundOpportunities++; ps.woundOpportunities++; }
      const line = stay[0];
      if (line !== v.line) out.kindMismatch++;
      const isOld = OLD_LINE_RE.test(line);
      if (isOld) out.oldLines++;
      if (leg === 'after') {
        if (WOUND_KINDS.includes(v.kind)) {
          out.woundAware++; ps.woundAware++;
          if (!out.woundAwareSeeds.includes(r.seed)) out.woundAwareSeeds.push(r.seed);
          if (!isWound || v.kind !== wk) out.falseWoundClaims++;
          if (/winning/i.test(line)) out.cleanWinningOnWound++;
          if (!/hurt|bleeding|down|on the ground|got me|count me out/i.test(line)) out.falseWoundClaims++;
          if (['down', 'both', 'companion'].includes(v.kind)) {
            const named = v.members.find(m => m.id === v.namedId);
            if (!named || !(named.wounded || named.down)) { out.namedUnwounded++; out.falseWoundClaims++; }
            if (!v.namedName || !line.includes(v.namedName)) out.falseWoundClaims++;
            if (v.kind === 'down' && !(named && named.down)) out.falseWoundClaims++;
          }
          if (v.kind === 'speaker' && !v.members[0].wounded) out.falseWoundClaims++;
        } else if (v.kind === 'clean') {
          out.cleanLines++;
          if (!isOld) out.rotatedClean++;
          if (isWound) { out.missedWound++; if (/winning/i.test(line)) out.cleanWinningOnWound++; }
        } else out.falseWoundClaims++;
      } else {
        if (v.kind !== 'old' || !isOld) out.falseWoundClaims++;
      }
      out.lines.push({ seed: r.seed, day: f.day, mid: f.mid, wave: f.wave,
        origin: f.origin, outcome: f.outcome, kind: v.kind, woundKind: wk,
        speaker: v.speakerName, named: v.namedName,
        members: v.members.map(m => ({ name: m.name, role: m.role, hp: m.hp, max: m.max, wounded: m.wounded, down: m.down })),
        line });
    }
    out.perSeed[r.seed] = ps;
  }
  return out;
}

// Identity: strip ONLY stay-voice surfaces + leg labels, deep-compare.
function stripVoice(x, key) {
  if (Array.isArray(x)) return x.map(v => stripVoice(v, key));
  if (x && typeof x === 'object') {
    const o = {};
    for (const k of Object.keys(x)) {
      if (k === 'stayLines' || k === 'mode' || k === 'leg' || k === 'stayvoiceEnv') continue;
      o[k] = stripVoice(x[k], k);
    }
    return o;
  }
  if (typeof x === 'string' && x.includes('(Stay decision)')) return '<STAY-LINE>';
  return x;
}
function stripVoiceRecord(o) {
  const c = JSON.parse(JSON.stringify(o));
  (function walk(x) {
    if (Array.isArray(x)) { x.forEach(walk); return; }
    if (x && typeof x === 'object') {
      if (x.voice && typeof x.voice === 'object' && 'woundKind' in x.voice) {
        delete x.voice.line; delete x.voice.kind; delete x.voice.shape;
      }
      Object.values(x).forEach(walk);
    }
  })(c);
  return stripVoice(c);
}
function firstDiffs(a, b, p, acc) {
  if (acc.length >= 10) return acc;
  if (JSON.stringify(a) === JSON.stringify(b)) return acc;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') { acc.push(p); return acc; }
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) firstDiffs(a[k], b[k], p + '.' + k, acc);
  return acc;
}
function identityCheck(beforeRows, afterRows) {
  const out = { seedsCompared: 0, identicalSeeds: 0, diffSeeds: [], sayDiff: 0,
    stayLinesBefore: 0, stayLinesAfter: 0, firstDiffPaths: [] };
  const afterBy = {}; for (const r of afterRows) afterBy[r.seed] = r;
  for (const b of beforeRows) {
    const a = afterBy[b.seed]; if (!a) continue;
    out.seedsCompared++;
    const sb = stripVoiceRecord(b), sa = stripVoiceRecord(a);
    if (JSON.stringify(sb) === JSON.stringify(sa)) out.identicalSeeds++;
    else { out.diffSeeds.push(b.seed); out.firstDiffPaths.push({ seed: b.seed, paths: firstDiffs(sb, sa, '', []) }); }
    const bl = [], al = [];
    for (const f of (b.allFights || [])) bl.push(...(f.stayLines || []));
    for (const f of (a.allFights || [])) al.push(...(f.stayLines || []));
    out.stayLinesBefore += bl.length; out.stayLinesAfter += al.length;
    const n = Math.max(bl.length, al.length);
    for (let i = 0; i < n; i++) if (bl[i] !== al[i]) out.sayDiff++;
  }
  return out;
}

function validity(rows, leg, seeds) {
  const errs = [];
  const got = rows.map(r => r.seed).sort((x, y) => x - y);
  if (JSON.stringify(got) !== JSON.stringify(seeds.slice().sort((x, y) => x - y)))
    errs.push(leg + ' seed set ' + JSON.stringify(got));
  for (const r of rows) {
    const tag = leg + ' s' + r.seed;
    if (r.arm !== 'stayvoice-b') errs.push(tag + ' arm=' + r.arm);
    if (r.fleestayEnv !== 'narrow') errs.push(tag + ' fleestayEnv=' + r.fleestayEnv);
    if (leg === 'before' && r.stayvoiceEnv !== '0') errs.push(tag + ' stayvoiceEnv=' + r.stayvoiceEnv);
    if (leg === 'after' && r.stayvoiceEnv !== null) errs.push(tag + ' stayvoiceEnv=' + r.stayvoiceEnv);
    for (const k of ['corpsegearEnv', 'grantvoiceEnv', 'gearvoiceEnv', 'sitverbEnv', 'courtAnswerEnv'])
      if (r[k] !== null) errs.push(tag + ' ' + k + '=' + r[k]);
    if (r.gearaccessEnv !== '1' || r.holderlaunchEnv !== '1') errs.push(tag + ' pair env');
    if (r.leadshieldEnv !== '0') errs.push(tag + ' leadshieldEnv=' + r.leadshieldEnv);
    if (!Array.isArray(r.allFights)) errs.push(tag + ' allFights missing');
    if ((r.instrumentErrors || []).length) errs.push(tag + ' instrumentErrors=' + r.instrumentErrors.length);
    const expFires = (r.allFights || []).filter(f => f.origin === 'expedition' && (f.wave | 0) >= 4)
      .reduce((s, f) => s + ((f.fleeStay || {}).fires | 0), 0);
    const w4Fires = (r.w4dmgFights || []).reduce((s, f) => s + ((f.fleeStay || {}).fires | 0), 0);
    if (expFires !== w4Fires) errs.push(tag + ' expW4 fires allFights=' + expFires + ' w4dmg=' + w4Fires);
    for (const f of (r.allFights || [])) {
      if ((f.stayLines || []).length && !((f.fleeStay || {}).voice))
        errs.push(tag + ' voiced fire without voice record d' + f.day);
    }
  }
  return errs;
}

function wall(leg) {
  return { national: leg.national, table: leg.table, wins: leg.wins, n: leg.n,
    wave4: leg.wave4, wave5: leg.wave5, medianSurvivalDays: leg.medianSurvivalDays,
    villagesLost: leg.villagesLost, maxStanding: leg.maxStanding,
    kills: leg.kills, leadDeaths: leg.leadDeaths, vpDeathsPer100d: leg.vpDeathsPer100d,
    allyDowns: leg.allyDowns, conversion: leg.conversion };
}

function judgeStage(beforeSeg, afterSeg, seeds, stage) {
  const beforeRows = loadSegments(beforeSeg);
  const afterRows = loadSegments(afterSeg);
  const before = legSummary(beforeSeg), after = legSummary(afterSeg);
  const vb = voiceMetrics(beforeRows, 'before'), va = voiceMetrics(afterRows, 'after');
  const ident = identityCheck(beforeRows, afterRows);
  const valErrs = [...validity(beforeRows, 'before', seeds), ...validity(afterRows, 'after', seeds)];
  const pilot = stage === 'pilot';
  const minVoiced = pilot ? 3 : 5;
  const minWound = pilot ? 3 : 6;
  const insufficient = va.voiced < minVoiced || va.woundOpportunities === 0;
  const gateOk = before.scopes.waveLt4.fires === 0 && after.scopes.waveLt4.fires === 0 &&
    before.scopes.nonExpW4.fires === 0 && after.scopes.nonExpW4.fires === 0 &&
    after.scopes.expW4.narrowChecks >= after.scopes.expW4.fires &&
    after.scopes.expW4.fires <= after.scopes.expW4.eligibleChecks &&
    before.scopes.expW4.narrowChecks >= before.scopes.expW4.fires &&
    before.scopes.expW4.fires <= before.scopes.expW4.eligibleChecks;
  const bars = {
    MECH: { rule: 'wound-aware lines >= ' + minWound + ' on >=2 seeds; every wound-stay wound-aware; 0 false claims; 0 clean-winning on wound; before wound-aware 0',
      woundAwareAfter: va.woundAware, woundAwareSeeds: va.woundAwareSeeds,
      woundOpportunities: va.woundOpportunities, voicedAfter: va.voiced,
      missedWound: va.missedWound, falseWoundClaims: va.falseWoundClaims,
      cleanWinningOnWound: va.cleanWinningOnWound, namedUnwounded: va.namedUnwounded,
      kindMismatch: va.kindMismatch, missingVoiceRecord: va.missingVoiceRecord,
      beforeOldLines: vb.oldLines, beforeVoiced: vb.voiced,
      pass: va.woundAware >= minWound && va.woundAwareSeeds.length >= 2 &&
        va.woundAware === va.woundOpportunities && va.missedWound === 0 &&
        va.falseWoundClaims === 0 && va.cleanWinningOnWound === 0 &&
        va.kindMismatch === 0 && va.missingVoiceRecord === 0 &&
        vb.oldLines === vb.voiced },
    IDENTITY: { rule: 'legs byte-identical except stay voice; sayDiff = wound-aware + rotated-clean',
      ...ident, expectedSayDiff: va.woundAware + va.rotatedClean,
      pass: ident.seedsCompared === seeds.length &&
        ident.identicalSeeds === ident.seedsCompared &&
        ident.sayDiff === va.woundAware + va.rotatedClean &&
        ident.stayLinesBefore === ident.stayLinesAfter },
    GATE: { rule: 'out-of-scope fires 0 both legs; narrowChecks >= fires <= eligibleChecks both legs',
      beforeScopes: before.scopes, afterScopes: after.scopes, pass: gateOk },
  };
  const allPass = Object.values(bars).every(b => b.pass);
  const verdict = valErrs.length ? 'INVALID'
    : insufficient ? 'INSUFFICIENT-DATA'
    : allPass ? (pilot ? 'PILOT-GO' : 'GO') : (pilot ? 'PILOT-NO-GO' : 'NO-GO');
  return { stage, verdict, seeds, validityErrors: valErrs,
    insufficient: { voicedAfter: va.voiced, woundOpportunities: va.woundOpportunities, hit: insufficient },
    bars, wallBefore: wall(before), wallAfter: wall(after),
    voiceBefore: { ...vb, lines: vb.lines }, voiceAfter: { ...va, lines: va.lines },
    perSeedBefore: before.perSeed, perSeedAfter: after.perSeed };
}

function selftest() {
  let n = 0, bad = 0;
  const t = (name, cond) => { n++; if (!cond) { bad++; console.log('FAIL', name); } };
  const M = (hp, max, role) => ({ id: role + hp, name: role === 'speaker' ? 'Ana' : 'Bo', role, hp, max, entry: max, wounded: hp < max, down: hp <= 0 });
  t('kind clean', woundKindOf([M(100, 100, 'speaker'), M(100, 100, 'companion')]) === 'clean');
  t('kind speaker', woundKindOf([M(50, 100, 'speaker'), M(100, 100, 'companion')]) === 'speaker');
  t('kind companion', woundKindOf([M(100, 100, 'speaker'), M(50, 100, 'companion')]) === 'companion');
  t('kind both', woundKindOf([M(50, 100, 'speaker'), M(50, 100, 'companion')]) === 'both');
  t('kind down', woundKindOf([M(100, 100, 'speaker'), M(0, 100, 'companion')]) === 'down');
  const row = (kind, wk, line, members, namedId, namedName) => ({ seed: 1, allFights: [{ day: 50, mid: 'audit', wave: 4, origin: 'expedition', outcome: 'vKill',
    stayLines: [line], fleeStay: { fires: 2, voice: { speakerId: 'speaker50', speakerName: 'Ana', day: 50, round: 3, kind, woundKind: wk, shape: 0, namedId, namedName, members, line } } }] });
  const old = 'Ana looks at The Audit, at the gear in their hands, and shakes their head. "No. We are winning this. We stay." (Stay decision)';
  let vm = voiceMetrics([row('companion', 'companion', 'Ana looks at The Audit, then at Bo, and shakes their head. "Bo is hurt. We stay." (Stay decision)',
    [M(100, 100, 'speaker'), M(50, 100, 'companion')], 'companion50', 'Bo')], 'after');
  t('truthful companion', vm.woundAware === 1 && vm.falseWoundClaims === 0 && vm.woundOpportunities === 1);
  vm = voiceMetrics([row('companion', 'clean', 'Ana looks at The Audit, then at Bo, and shakes their head. "Bo is hurt. We stay." (Stay decision)',
    [M(100, 100, 'speaker'), M(100, 100, 'companion')], 'companion100', 'Bo')], 'after');
  t('false wound claim caught', vm.falseWoundClaims > 0);
  vm = voiceMetrics([row('clean', 'companion', old,
    [M(100, 100, 'speaker'), M(50, 100, 'companion')], 'companion50', 'Bo')], 'after');
  t('missed wound + clean-winning caught', vm.missedWound === 1 && vm.cleanWinningOnWound === 1);
  vm = voiceMetrics([row('down', 'down', 'Ana looks at The Audit, then at Bo, and shakes their head. "No. Not with Bo on the ground. We stay." (Stay decision)',
    [M(100, 100, 'speaker'), M(0, 100, 'companion')], 'companion0', 'Bo')], 'after');
  t('truthful down on-the-ground shape', vm.woundAware === 1 && vm.falseWoundClaims === 0);
  vm = voiceMetrics([row('old', 'speaker', old, [M(50, 100, 'speaker'), M(100, 100, 'companion')], null, null)], 'before');
  t('before old line', vm.oldLines === 1 && vm.falseWoundClaims === 0);
  const bRow = { seed: 7, mode: 'before', leg: 'before', stayvoiceEnv: '0', kills: 3,
    allFights: [{ stayLines: [old], log: [old], fleeStay: { fires: 1, voice: { kind: 'old', woundKind: 'speaker', shape: -1, line: old, members: [] } } }] };
  const aRow = JSON.parse(JSON.stringify(bRow)); aRow.mode = 'after'; aRow.leg = 'after'; aRow.stayvoiceEnv = null;
  const newLine = 'Ana looks at The Audit, at the gear in their hands, and shakes their head. "I am hurt. We stay." (Stay decision)';
  aRow.allFights[0].stayLines = [newLine]; aRow.allFights[0].log = [newLine];
  aRow.allFights[0].fleeStay.voice = { kind: 'speaker', woundKind: 'speaker', shape: 0, line: newLine, members: [] };
  let id = identityCheck([bRow], [aRow]);
  t('identity voice-only', id.identicalSeeds === 1 && id.sayDiff === 1);
  aRow.kills = 4; id = identityCheck([bRow], [aRow]);
  t('identity trajectory diff caught', id.identicalSeeds === 0 && id.diffSeeds[0] === 7);
  console.log('analyze-stayvoice-b selftest ' + (n - bad) + '/' + n);
  return bad === 0;
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) { process.exit(selftest() ? 0 : 1); }
  const stage = args[0];
  const val = (flag, dflt) => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : dflt; };
  const pilotBefore = val('--pilot-before', path.join(EV, 'perseed-stayvoice-b-before'));
  const pilotAfter = val('--pilot-after', path.join(EV, 'perseed-stayvoice-b-after'));
  const confirmBefore = val('--confirm-before', path.join(EV, 'perseed-stayvoice-b-confirm-before'));
  const confirmAfter = val('--confirm-after', path.join(EV, 'perseed-stayvoice-b-confirm-after'));
  let result;
  if (stage === 'pilot') {
    result = judgeStage([{ dir: pilotBefore, seeds: PILOT_SEEDS }],
      [{ dir: pilotAfter, seeds: PILOT_SEEDS }], PILOT_SEEDS, 'pilot');
  } else if (stage === 'pooled') {
    result = judgeStage(
      [{ dir: pilotBefore, seeds: PILOT_SEEDS }, { dir: confirmBefore, seeds: CONFIRM_SEEDS }],
      [{ dir: pilotAfter, seeds: PILOT_SEEDS }, { dir: confirmAfter, seeds: CONFIRM_SEEDS }],
      [...PILOT_SEEDS, ...CONFIRM_SEEDS], 'pooled');
    result.confirmOnly = judgeStage([{ dir: confirmBefore, seeds: CONFIRM_SEEDS }],
      [{ dir: confirmAfter, seeds: CONFIRM_SEEDS }], CONFIRM_SEEDS, 'pilot');
    result.confirmOnly.note = 'reported beside, never judged instead (prereg §3); stage label pilot = 8-seed bars';
  } else { console.error('usage: analyze-stayvoice-b.js pilot|pooled|--selftest'); process.exit(2); }
  const out = val('--out', null);
  const text = JSON.stringify(result, null, 1);
  if (out) fs.writeFileSync(out, text + '\n');
  console.log(result.stage, result.verdict,
    'voiced', result.voiceAfter.voiced, 'woundOpp', result.voiceAfter.woundOpportunities,
    'woundAware', result.voiceAfter.woundAware, 'seeds', JSON.stringify(result.voiceAfter.woundAwareSeeds),
    'sayDiff', result.bars.IDENTITY.sayDiff, 'identical', result.bars.IDENTITY.identicalSeeds + '/' + result.bars.IDENTITY.seedsCompared,
    'validityErrs', result.validityErrors.length);
  for (const [k, b] of Object.entries(result.bars)) console.log(' ', k, b.pass ? 'PASS' : 'FAIL');
  if (result.validityErrors.length) console.log(result.validityErrors.slice(0, 20));
}
if (require.main === module) main();
module.exports = { judgeStage, voiceMetrics, identityCheck, woundKindOf, selftest, PILOT_SEEDS, CONFIRM_SEEDS };
