// analyze-stayrepeat-b.js — judge for sim-stayrepeat-b (prereg
// evidence/2026-12-05/sim-stayrepeat-b-prereg.md §5 frozen bars).
// Voice-only arm: FLEESTAY=narrow + STAYVOICE/STAYSEVERITY unset
// both legs, before STAYREPEAT=0 (exact stayseverity lines), after
// STAYREPEAT UNSET (least-used clause/tail rotation).
// Primary: repetition rate (max single-clause share + consecutive
// same-clause/same-tail repeats) — corpus leg here; the staged
// probe share leg is judged in scripts/test-stayrepeat-b.js.
// Co-primary: severity-appropriateness (stayseverity frozen
// overclaim definition, reused verbatim) + byte-identity of
// everything except stay voice. Wall/scopes/conversion from
// analyze-narrowstay-b legSummary UNCHANGED.
// Usage: node scripts/analyze-stayrepeat-b.js [--selftest]
//        node scripts/analyze-stayrepeat-b.js pilot|pooled
//          [--pilot-before D] [--pilot-after D]
//          [--confirm-before D] [--confirm-after D] [--out F]
'use strict';
const fs = require('fs');
const path = require('path');
const { legSummary } = require('./analyze-narrowstay-b');
const { tierOf, overclaims, woundKindOf } = require('./analyze-stayseverity-b');

const REPO = path.join(__dirname, '..');
const EV = path.join(REPO, 'evidence', '2026-12-05');
const PILOT_SEEDS = []; for (let s = 124801; s <= 124808; s++) PILOT_SEEDS.push(s);
const CONFIRM_SEEDS = []; for (let s = 124809; s <= 124816; s++) CONFIRM_SEEDS.push(s);
const OLD_LINE_RE = /looks at .+, at the gear in their hands, and shakes their head\. "No\. We are winning this\. We stay\." \(Stay decision\)$/;
const WOUND_KINDS = ['down', 'both', 'companion', 'speaker'];
const SEV_KINDS = ['both', 'companion', 'speaker'];

// Frozen pools (must match src/js/fieldFights.js STAYSEVERITY
// composition verbatim; named templates name-normalized).
const SPEAKER_CLAUSES = {
  light: ['It scratched me', 'It only marked me', 'I took a knock', 'It grazed me'],
  hurt: ['I am hurt', 'I am bleeding', 'It got me good', 'I am hurt but standing'],
  heavy: ['I am badly hurt', 'I am bleeding hard', 'I am barely standing', 'It hurt me bad'],
};
const NAMED_CLAUSES = {
  light: ['<Name> is scratched', '<Name> took a knock', '<Name> is only marked', '<Name> is grazed'],
  hurt: ['<Name> is hurt', '<Name> is bleeding', '<Name> is hurt but standing', '<Name> is bleeding but standing'],
  heavy: ['<Name> is badly hurt', '<Name> is bleeding hard', '<Name> is barely standing', '<Name> is hurt bad'],
};
const TAILS = ['We stay.', 'Hold on — we stay and finish this.',
  'Running now is how it picks us off. We stay.', 'No. We stay.',
  'We finish this here. We stay.', 'Not on the road home. We stay.'];

function spokenOf(line) {
  const a = line.indexOf('"'), b = line.lastIndexOf('"');
  return (a >= 0 && b > a) ? line.slice(a + 1, b) : line;
}
// Longest-match clause parse (e.g. 'I am hurt' is a substring of
// 'I am hurt but standing'); lowercase-initial variant for the
// both-shape-2 speaker clause.
function parseClause(spoken, pool) {
  let best = null;
  pool.forEach((text, idx) => {
    const lower = text.replace(/^(It|I took)/, w => w.toLowerCase());
    if (spoken.includes(text) || spoken.includes(lower)) {
      if (!best || text.length > best.text.length) best = { idx, text };
    }
  });
  return best ? best.idx : null;
}
function parseTail(spoken) {
  let best = null;
  TAILS.forEach((text, idx) => {
    if (spoken.endsWith(text) && (!best || text.length > best.text.length))
      best = { idx, text };
  });
  return best ? best.idx : null;
}
// Parse a severity-composition line back to pool indices,
// independently of the engine's repeat record.
function parseLine(line, kind, speakerTier, namedTier, namedName, shape) {
  const spoken = spokenOf(line);
  const out = { speakerClause: null, namedClause: null, tail: null };
  if ((kind === 'both' || kind === 'speaker') && SPEAKER_CLAUSES[speakerTier])
    out.speakerClause = parseClause(spoken, SPEAKER_CLAUSES[speakerTier]);
  if ((kind === 'both' || kind === 'companion') && NAMED_CLAUSES[namedTier] && namedName)
    out.namedClause = parseClause(spoken,
      NAMED_CLAUSES[namedTier].map(t => t.replace('<Name>', namedName)));
  const tailSpoken = kind === 'both' ||
    (kind === 'companion' && shape <= 1) || (kind === 'speaker' && shape === 0);
  if (tailSpoken) out.tail = parseTail(spoken);
  return out;
}

// Repetition metrics over voiced severity-kind lines in village
// sequence order (seed, then corpus order within seed).
function repetitionMetrics(lines) {
  const sev = lines.filter(l => SEV_KINDS.includes(l.kind));
  const slots = {
    speakerClause: { n: 0, counts: {}, consecutiveRepeats: 0, pairs: 0 },
    namedClause: { n: 0, counts: {}, consecutiveRepeats: 0, pairs: 0 },
    tail: { n: 0, counts: {}, consecutiveRepeats: 0, pairs: 0 },
  };
  const keyOf = {
    speakerClause: l => l.repeat && l.repeat.speakerClause != null
      ? l.speakerTier + ':' + l.repeat.speakerClause : null,
    namedClause: l => l.repeat && l.repeat.namedClause != null
      ? l.namedTier + ':' + l.repeat.namedClause : null,
    tail: l => l.repeat && l.repeat.tail != null ? 'tail:' + l.repeat.tail : null,
  };
  const prev = {}; // seed -> slot -> last key
  for (const l of sev) {
    prev[l.seed] = prev[l.seed] || {};
    for (const slot of Object.keys(slots)) {
      const k = keyOf[slot](l);
      if (k == null) continue;
      const s = slots[slot];
      s.n++; s.counts[k] = (s.counts[k] || 0) + 1;
      if (prev[l.seed][slot] != null) {
        s.pairs++;
        if (prev[l.seed][slot] === k) s.consecutiveRepeats++;
      }
      prev[l.seed][slot] = k;
    }
  }
  for (const slot of Object.keys(slots)) {
    const s = slots[slot];
    const entries = Object.entries(s.counts).sort((a, b) => b[1] - a[1]);
    s.maxKey = entries.length ? entries[0][0] : null;
    s.maxCount = entries.length ? entries[0][1] : 0;
    s.maxShare = s.n ? +(s.maxCount / s.n).toFixed(4) : null;
    s.distinct = entries.length;
  }
  return { sevVoiced: sev.length,
    distinctLines: new Set(sev.map(l => l.line)).size, slots };
}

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

function voiceMetrics(rows, leg) {
  const out = { voiced: 0, fires: 0, woundOpportunities: 0,
    falseWoundClaims: 0, cleanWinningOnWound: 0, missedWound: 0,
    kindMismatch: 0, namedUnwounded: 0, missingVoiceRecord: 0,
    severityAppropriate: 0, overclaimLines: 0, overclaimDetails: [],
    lightDescribedLines: 0, heavyDescribedLines: 0, tierMix: {},
    bothCompSpeakerVoiced: 0, beforeSeverityShapes: 0,
    severityRecordMismatch: 0, repeatRecordMismatch: 0,
    repeatOnMismatch: 0, lines: [], perSeed: {} };
  for (const r of rows) {
    const ps = { voiced: 0, woundOpportunities: 0 };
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
      const speakerTier = tierOf(v.members[0]);
      const namedMember = v.members.find(m => m.id === v.namedId) || null;
      const namedTier = tierOf(namedMember);
      if (!v.severity || v.severity.speaker !== speakerTier ||
          v.severity.named !== namedTier) out.severityRecordMismatch++;
      if (SEV_KINDS.includes(wk)) out.bothCompSpeakerVoiced++;
      // Repeat record: on only inside severity composition on the
      // after leg; indices must match independent line parsing.
      const rep = v.repeat || null;
      if (!rep) out.repeatRecordMismatch++;
      else {
        const expectOn = leg === 'after' && SEV_KINDS.includes(v.kind);
        if (!!rep.on !== expectOn) out.repeatOnMismatch++;
        if (SEV_KINDS.includes(v.kind)) {
          const parsed = parseLine(line, v.kind, speakerTier, namedTier,
            v.namedName, rep.shape);
          if (parsed.speakerClause !== rep.speakerClause ||
              parsed.namedClause !== rep.namedClause ||
              parsed.tail !== rep.tail) {
            out.repeatRecordMismatch++;
            if (leg === 'before') out.falseWoundClaims++;
          } else if (leg === 'before') out.beforeSeverityShapes++;
          if (rep.shape !== v.shape) out.repeatRecordMismatch++;
        } else if (rep.speakerClause != null || rep.namedClause != null ||
                   rep.tail != null || rep.shape != null)
          out.repeatRecordMismatch++;
      }
      if (WOUND_KINDS.includes(v.kind)) {
        if (!isWound || v.kind !== wk) out.falseWoundClaims++;
        if (/winning/i.test(line)) out.cleanWinningOnWound++;
        const oc = overclaims(line, v.kind, speakerTier, namedTier, v.namedName);
        if (oc.length) { out.overclaimLines++;
          out.overclaimDetails.push({ seed: r.seed, day: f.day, kind: v.kind,
            speakerTier, namedTier, violations: oc, line }); }
        else out.severityAppropriate++;
        const describedTiers = [];
        if (v.kind === 'both' || v.kind === 'speaker') describedTiers.push(speakerTier);
        if (['both', 'companion', 'down'].includes(v.kind)) describedTiers.push(namedTier);
        if (describedTiers.includes('light')) out.lightDescribedLines++;
        if (describedTiers.includes('heavy')) out.heavyDescribedLines++;
        const mixKey = v.kind + ':' + describedTiers.join('+');
        out.tierMix[mixKey] = (out.tierMix[mixKey] || 0) + 1;
        if (['down', 'both', 'companion'].includes(v.kind)) {
          const named = v.members.find(m => m.id === v.namedId);
          if (!named || !(named.wounded || named.down)) { out.namedUnwounded++; out.falseWoundClaims++; }
          if (!v.namedName || !line.includes(v.namedName)) out.falseWoundClaims++;
          if (v.kind === 'down' && !(named && named.down)) out.falseWoundClaims++;
        }
        if (v.kind === 'speaker' && !v.members[0].wounded) out.falseWoundClaims++;
      } else if (v.kind === 'clean') {
        if (isWound) { out.missedWound++; if (/winning/i.test(line)) out.cleanWinningOnWound++; }
      } else out.falseWoundClaims++;
      out.lines.push({ seed: r.seed, day: f.day, mid: f.mid, wave: f.wave,
        origin: f.origin, outcome: f.outcome, kind: v.kind, woundKind: wk,
        speaker: v.speakerName, named: v.namedName,
        speakerTier, namedTier, repeat: rep,
        members: v.members.map(m => ({ name: m.name, role: m.role, hp: m.hp, max: m.max, wounded: m.wounded, down: m.down })),
        line });
    }
    out.perSeed[r.seed] = ps;
  }
  out.repetition = repetitionMetrics(out.lines);
  return out;
}

// Identity: strip ONLY stay-voice surfaces + leg labels, deep-compare.
function stripVoice(x) {
  if (Array.isArray(x)) return x.map(v => stripVoice(v));
  if (x && typeof x === 'object') {
    const o = {};
    for (const k of Object.keys(x)) {
      if (['stayLines', 'mode', 'leg', 'stayrepeatEnv', 'stayseverityEnv',
           'stayvoiceEnv', 'prizeorderEnv'].includes(k)) continue;
      o[k] = stripVoice(x[k]);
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
        delete x.voice.repeat;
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
    if (r.arm !== 'stayrepeat-b') errs.push(tag + ' arm=' + r.arm);
    if (r.fleestayEnv !== 'narrow') errs.push(tag + ' fleestayEnv=' + r.fleestayEnv);
    if (leg === 'before' && r.stayrepeatEnv !== '0') errs.push(tag + ' stayrepeatEnv=' + r.stayrepeatEnv);
    if (leg === 'after' && r.stayrepeatEnv !== null) errs.push(tag + ' stayrepeatEnv=' + r.stayrepeatEnv);
    if (r.stayvoiceEnv !== null) errs.push(tag + ' stayvoiceEnv=' + r.stayvoiceEnv);
    if (r.stayseverityEnv !== null) errs.push(tag + ' stayseverityEnv=' + r.stayseverityEnv);
    for (const k of ['corpsegearEnv', 'grantvoiceEnv', 'prizeorderEnv', 'gearvoiceEnv', 'sitverbEnv', 'courtAnswerEnv'])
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
      const vv = (f.fleeStay || {}).voice;
      if ((f.stayLines || []).length && !vv)
        errs.push(tag + ' voiced fire without voice record d' + f.day);
      if ((f.stayLines || []).length && vv && !vv.severity)
        errs.push(tag + ' voiced fire without severity record d' + f.day);
      if ((f.stayLines || []).length && vv && !vv.repeat)
        errs.push(tag + ' voiced fire without repeat record d' + f.day);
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
  const minSevVoiced = pilot ? 3 : 5;
  const insufficient = va.bothCompSpeakerVoiced < minSevVoiced;
  const gateOk = before.scopes.waveLt4.fires === 0 && after.scopes.waveLt4.fires === 0 &&
    before.scopes.nonExpW4.fires === 0 && after.scopes.nonExpW4.fires === 0 &&
    after.scopes.expW4.narrowChecks >= after.scopes.expW4.fires &&
    after.scopes.expW4.fires <= after.scopes.expW4.eligibleChecks &&
    before.scopes.expW4.narrowChecks >= before.scopes.expW4.fires &&
    before.scopes.expW4.fires <= before.scopes.expW4.eligibleChecks;
  const ra = va.repetition.slots, rb = vb.repetition.slots;
  const bars = {
    REPEAT: { rule: 'after corpus consecutive same-clause (speaker+named) repeats = 0 and same-tail repeats = 0 within each seed sequence; max share reported beside (probe share leg judged in proof)',
      before: vb.repetition, after: va.repetition,
      pass: ra.speakerClause.consecutiveRepeats === 0 &&
        ra.namedClause.consecutiveRepeats === 0 &&
        ra.tail.consecutiveRepeats === 0 },
    SEVERITY: { rule: 'every after wound-stay severity-appropriate; 0 overclaims; 0 false; 0 clean-winning; before exact stayseverity shapes; repeat record matches line parse both legs',
      voicedAfter: va.voiced, woundOpportunities: va.woundOpportunities,
      severityAppropriate: va.severityAppropriate,
      overclaimLines: va.overclaimLines, overclaimDetails: va.overclaimDetails,
      falseWoundClaims: va.falseWoundClaims,
      cleanWinningOnWound: va.cleanWinningOnWound,
      missedWound: va.missedWound, kindMismatch: va.kindMismatch,
      missingVoiceRecord: va.missingVoiceRecord,
      severityRecordMismatch: va.severityRecordMismatch,
      repeatRecordMismatch: va.repeatRecordMismatch + vb.repeatRecordMismatch,
      repeatOnMismatch: va.repeatOnMismatch + vb.repeatOnMismatch,
      beforeSeverityShapes: vb.beforeSeverityShapes,
      beforeSevVoiced: vb.bothCompSpeakerVoiced,
      lightDescribedLines: va.lightDescribedLines,
      heavyDescribedLines: va.heavyDescribedLines, tierMix: va.tierMix,
      pass: va.severityAppropriate === va.woundOpportunities &&
        va.overclaimLines === 0 && vb.overclaimLines === 0 &&
        va.missedWound === 0 && va.falseWoundClaims === 0 &&
        vb.falseWoundClaims === 0 &&
        va.cleanWinningOnWound === 0 && va.kindMismatch === 0 &&
        va.missingVoiceRecord === 0 &&
        va.severityRecordMismatch === 0 && vb.severityRecordMismatch === 0 &&
        va.repeatRecordMismatch === 0 && vb.repeatRecordMismatch === 0 &&
        va.repeatOnMismatch === 0 && vb.repeatOnMismatch === 0 &&
        vb.beforeSeverityShapes === vb.bothCompSpeakerVoiced },
    IDENTITY: { rule: 'legs byte-identical except stay voice; sayDiff <= after both/companion/speaker voiced (down/clean unchanged; already-least-used picks legitimately unchanged)',
      ...ident, maxSayDiff: va.bothCompSpeakerVoiced,
      pass: ident.seedsCompared === seeds.length &&
        ident.identicalSeeds === ident.seedsCompared &&
        ident.sayDiff <= va.bothCompSpeakerVoiced &&
        ident.stayLinesBefore === ident.stayLinesAfter },
    GATE: { rule: 'out-of-scope fires 0 both legs; narrowChecks >= fires <= eligibleChecks both legs',
      beforeScopes: before.scopes, afterScopes: after.scopes, pass: gateOk },
  };
  const allPass = Object.values(bars).every(b => b.pass);
  const verdict = valErrs.length ? 'INVALID'
    : insufficient ? 'INSUFFICIENT-DATA'
    : allPass ? (pilot ? 'PILOT-GO' : 'GO') : (pilot ? 'PILOT-NO-GO' : 'NO-GO');
  return { stage, verdict, seeds, validityErrors: valErrs,
    insufficient: { sevVoicedAfter: va.bothCompSpeakerVoiced,
      woundOpportunities: va.woundOpportunities, hit: insufficient },
    bars, wallBefore: wall(before), wallAfter: wall(after),
    voiceBefore: vb, voiceAfter: va,
    perSeedBefore: before.perSeed, perSeedAfter: after.perSeed };
}

function selftest() {
  let n = 0, bad = 0;
  const t = (name, cond) => { n++; if (!cond) { bad++; console.log('FAIL', name); } };
  const L = spoken => 'Ana looks at The Audit, then at Bo, and shakes their head. "' +
    spoken + '" (Stay decision)';
  // Clause parsing incl. substring + lowercase variant + name norm
  let p = parseLine(L('Bo is hurt but standing. I am hurt but standing. We stay.'),
    'both', 'hurt', 'hurt', 'Bo', 0);
  t('parse longest speaker', p.speakerClause === 3);
  t('parse longest named', p.namedClause === 2);
  t('parse tail plain', p.tail === 0);
  p = parseLine(L('Bo is bleeding, and it got me good. We finish this here. We stay.'),
    'both', 'hurt', 'hurt', 'Bo', 2);
  t('parse lowercase speaker clause', p.speakerClause === 2);
  t('parse named bleeding', p.namedClause === 1);
  t('parse tail longest', p.tail === 4);
  p = parseLine(L('It only marked me. No. We stay.'), 'speaker', 'light', null, null, 0);
  t('parse light speaker', p.speakerClause === 1 && p.namedClause === null);
  t('parse tail no-stay', p.tail === 3);
  p = parseLine(L('Bo is barely standing — running now is how it picks us off. We stay.'),
    'companion', null, 'heavy', 'Bo', 2);
  t('parse companion fixed ending tail null', p.tail === null && p.namedClause === 2);
  p = parseLine(L('I see it, Bo. Bo is grazed. Hold on — we stay and finish this.'),
    'companion', null, 'light', 'Bo', 1);
  t('parse companion shape1 tail', p.tail === 1 && p.namedClause === 3);
  // Repetition metrics: consecutive + share, per-seed sequences
  const mk = (seed, sc, nc, tail) => ({ seed, kind: 'both', speakerTier: 'hurt',
    namedTier: 'hurt', line: 'L' + seed + sc + nc + tail,
    repeat: { on: true, speakerClause: sc, namedClause: nc, tail, shape: 0 } });
  let rm = repetitionMetrics([mk(1, 2, 0, 0), mk(1, 2, 1, 0), mk(1, 0, 1, 3), mk(2, 2, 0, 0)]);
  t('rep speaker consecutive', rm.slots.speakerClause.consecutiveRepeats === 1 &&
    rm.slots.speakerClause.pairs === 2);
  t('rep named consecutive', rm.slots.namedClause.consecutiveRepeats === 1);
  t('rep tail consecutive', rm.slots.tail.consecutiveRepeats === 1);
  t('rep max share speaker', rm.slots.speakerClause.maxCount === 3 &&
    rm.slots.speakerClause.n === 4 && rm.slots.speakerClause.maxShare === 0.75);
  t('rep cross-seed not consecutive', rm.slots.speakerClause.pairs === 2);
  rm = repetitionMetrics([mk(1, 0, 0, 0), mk(1, 1, 1, 1), mk(1, 2, 2, 2), mk(1, 3, 3, 3)]);
  t('rep rotated zero consecutive', rm.slots.speakerClause.consecutiveRepeats === 0 &&
    rm.slots.tail.consecutiveRepeats === 0);
  t('rep rotated share bound', rm.slots.speakerClause.maxShare === 0.25);
  // Identity: repeat record + line are the only allowed diffs
  const row = (line, rep, kills) => ({ seed: 7, mode: 'x', leg: 'x',
    stayrepeatEnv: '0', kills,
    allFights: [{ stayLines: [line], log: [line], fleeStay: { fires: 1,
      voice: { kind: 'both', woundKind: 'both', shape: rep.shape, repeat: rep,
        severity: { speaker: 'hurt', named: 'hurt' }, members: [], line } } }] });
  const bRow = row(L('Bo is hurt. It got me good. We stay.'),
    { on: false, speakerClause: 2, namedClause: 0, tail: 0, shape: 0 }, 3);
  const aRow = row(L('Bo is bleeding. I am hurt. No. We stay.'),
    { on: true, speakerClause: 0, namedClause: 1, tail: 3, shape: 0 }, 3);
  aRow.stayrepeatEnv = null;
  let id = identityCheck([bRow], [aRow]);
  t('identity voice-only', id.identicalSeeds === 1 && id.sayDiff === 1);
  const aRow2 = JSON.parse(JSON.stringify(aRow)); aRow2.kills = 4;
  id = identityCheck([bRow], [aRow2]);
  t('identity trajectory diff caught', id.identicalSeeds === 0);
  // Overclaim reuse sanity (stayseverity frozen definition)
  t('oc light bleeding caught',
    overclaims(L('I am bleeding. We stay.'), 'speaker', 'light', null, null).length > 0);
  t('oc rotated light ok',
    overclaims(L('Bo is grazed. It scratched me. We stay.'), 'both', 'light', 'light', 'Bo').length === 0);
  console.log('analyze-stayrepeat-b selftest ' + (n - bad) + '/' + n);
  return bad === 0;
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) { process.exit(selftest() ? 0 : 1); }
  const stage = args[0];
  const val = (flag, dflt) => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : dflt; };
  const pilotBefore = val('--pilot-before', path.join(EV, 'perseed-stayrepeat-b-before'));
  const pilotAfter = val('--pilot-after', path.join(EV, 'perseed-stayrepeat-b-after'));
  const confirmBefore = val('--confirm-before', path.join(EV, 'perseed-stayrepeat-b-confirm-before'));
  const confirmAfter = val('--confirm-after', path.join(EV, 'perseed-stayrepeat-b-confirm-after'));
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
  } else { console.error('usage: analyze-stayrepeat-b.js pilot|pooled|--selftest'); process.exit(2); }
  const out = val('--out', null);
  const text = JSON.stringify(result, null, 1);
  if (out) fs.writeFileSync(out, text + '\n');
  const ra = result.voiceAfter.repetition.slots, rb = result.voiceBefore.repetition.slots;
  console.log(result.stage, result.verdict,
    'voiced', result.voiceAfter.voiced, 'sevVoiced', result.voiceAfter.bothCompSpeakerVoiced,
    'sayDiff', result.bars.IDENTITY.sayDiff,
    'identical', result.bars.IDENTITY.identicalSeeds + '/' + result.bars.IDENTITY.seedsCompared,
    'consecAfter spk/named/tail',
    ra.speakerClause.consecutiveRepeats + '/' + ra.namedClause.consecutiveRepeats + '/' + ra.tail.consecutiveRepeats,
    'consecBefore',
    rb.speakerClause.consecutiveRepeats + '/' + rb.namedClause.consecutiveRepeats + '/' + rb.tail.consecutiveRepeats,
    'maxShareAfter spk', ra.speakerClause.maxShare, 'before', rb.speakerClause.maxShare,
    'validityErrs', result.validityErrors.length);
  for (const [k, b] of Object.entries(result.bars)) console.log(' ', k, b.pass ? 'PASS' : 'FAIL');
  if (result.validityErrors.length) console.log(result.validityErrors.slice(0, 20));
}
if (require.main === module) main();
module.exports = { judgeStage, voiceMetrics, identityCheck, repetitionMetrics,
  parseLine, SPEAKER_CLAUSES, NAMED_CLAUSES, TAILS, selftest,
  PILOT_SEEDS, CONFIRM_SEEDS };
