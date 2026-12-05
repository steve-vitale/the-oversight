// analyze-stayseverity-b.js — judge for sim-stayseverity-b (prereg
// evidence/2026-12-05/sim-stayseverity-b-prereg.md §5 frozen bars).
// Voice-only arm: FLEESTAY=narrow + STAYVOICE unset both legs,
// before STAYSEVERITY=0 (exact stayvoice lines), after
// STAYSEVERITY UNSET (severity-calibrated voice).
// Primary: severity-appropriate lines spoken in the wild
// (fire-record -> line join, tiers recomputed from member hp/max,
// frozen overclaim definition prereg §5) + byte-identity
// of everything except stay voice. Wall/scopes/conversion from
// analyze-narrowstay-b legSummary UNCHANGED.
// Usage: node scripts/analyze-stayseverity-b.js [--selftest]
//        node scripts/analyze-stayseverity-b.js pilot|pooled
//          [--pilot-before D] [--pilot-after D]
//          [--confirm-before D] [--confirm-after D] [--out F]
'use strict';
const fs = require('fs');
const path = require('path');
const { legSummary } = require('./analyze-narrowstay-b');

const REPO = path.join(__dirname, '..');
const EV = path.join(REPO, 'evidence', '2026-12-05');
const PILOT_SEEDS = []; for (let s = 124501; s <= 124508; s++) PILOT_SEEDS.push(s);
const CONFIRM_SEEDS = []; for (let s = 124509; s <= 124516; s++) CONFIRM_SEEDS.push(s);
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

// Frozen tiers (prereg §2): light hp/max>=0.80, hurt 0.40-0.80,
// heavy <0.40, down hp<=0. Recomputed from member state.
function tierOf(m) {
  if (!m || !m.wounded) return null;
  if (m.down) return 'down';
  const r = m.hp / Math.max(1, m.max);
  return r >= 0.80 ? 'light' : r >= 0.40 ? 'hurt' : 'heavy';
}
const TIER_RANK = { light: 1, hurt: 2, heavy: 3, down: 4 };
const STRONG_RE = /badly|bleeding hard|barely standing|hurt bad/i;
const HURTWORD_RE = /hurt|bleeding/i;
const LIGHTWORD_RE = /scratched|nicked|grazed|only marked|took a knock/i;
// Frozen overclaim definition (prereg §5): returns list of violations
// for an after-leg wound-kind line given described tiers.
function overclaims(line, kind, speakerTier, namedTier, namedName) {
  const bad = [];
  const described = [];
  if (kind === 'both' || kind === 'speaker') described.push(speakerTier);
  if (kind === 'both' || kind === 'companion' || kind === 'down') described.push(namedTier);
  const worst = Math.max(...described.map(t => TIER_RANK[t] || 0));
  const esc = namedName ? namedName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : null;
  if (/both (hurt|bleeding)/i.test(line) &&
      !(TIER_RANK[speakerTier] >= 2 && TIER_RANK[namedTier] >= 2))
    bad.push('both-hurt/bleeding without both >=hurt');
  if (/I am (hurt|bleeding)|I am badly|I am barely/i.test(line) &&
      !(TIER_RANK[speakerTier] >= 2))
    bad.push('speaker hurt/bleeding words, speaker tier ' + speakerTier);
  if (/It hurt me bad/i.test(line) && speakerTier !== 'heavy')
    bad.push('speaker strong words, speaker tier ' + speakerTier);
  if (esc && new RegExp(esc + ' is (hurt|bleeding|badly|barely)', 'i').test(line) &&
      !(TIER_RANK[namedTier] >= 2))
    bad.push('named hurt/bleeding words, named tier ' + namedTier);
  if (esc && new RegExp(esc + ' is hurt bad', 'i').test(line) && namedTier !== 'heavy')
    bad.push('named strong words, named tier ' + namedTier);
  if (STRONG_RE.test(line) && worst < 3)
    bad.push('strong words, worst described tier rank ' + worst);
  if (worst === 3 && !STRONG_RE.test(line))
    bad.push('heavy described without strong marker (floor)');
  if (worst === 1 && HURTWORD_RE.test(line))
    bad.push('light-only described with hurt/bleeding words');
  if (worst === 1 && !LIGHTWORD_RE.test(line))
    bad.push('light-only described without light marker');
  if (worst === 2 && !HURTWORD_RE.test(line) && !/got me/i.test(line))
    bad.push('hurt-tier described without hurt marker');
  return bad;
}
// Old stayvoice shape family (before leg exactness): wound kinds
// speak one of the stayvoice pools; clean speaks clean pool.
const OLD_SHAPE_RES = [
  /is down\. We are not leaving them\. We stay\./,
  /Not with .+ on the ground\. We stay\./,
  /went down beside us\. We finish this beside them\. We stay\./,
  /is hurt\. So am I\. We are still standing — we stay\./,
  /I know, .+\. I am hurt too\. Hold on — we stay and finish this\./,
  /is bleeding, I am bleeding, and we are still here\. We stay\./,
  /We are both hurt, .+\. Running hurt is how it picks us off\. We stay\./,
  /is hurt\. Running with .+ bleeding is how we lose them\. We stay\./,
  /I see it, .+\. Hold on\. We stay — this ends here, not on the road home\./,
  /is bleeding and we are still standing\. No\. We stay\./,
  /Not while .+ is hurt and that thing can follow\. We stay\./,
  /I am hurt\. I am still standing\. We stay\./,
  /It got me\. It does not get the rest of us\. We stay\./,
  /I am bleeding, not beaten\. We finish this\. We stay\./,
  /Do not count me out yet\. We stay\./,
  /No\. We are winning this\. We stay\./,
  /No\. Look at it — we are winning\. We stay\./,
  /We are not running from a fight we are winning\. We stay\./,
  /No\. This one is ours\. We stay\./,
];
function isOldShape(line) { return OLD_SHAPE_RES.some(re => re.test(line)); }

function voiceMetrics(rows, leg) {
  const out = { voiced: 0, fires: 0, woundOpportunities: 0, woundAware: 0,
    woundAwareSeeds: [], cleanLines: 0, rotatedClean: 0, oldLines: 0,
    falseWoundClaims: 0, cleanWinningOnWound: 0, missedWound: 0,
    kindMismatch: 0, namedUnwounded: 0, missingVoiceRecord: 0,
    severityAppropriate: 0, overclaimLines: 0, overclaimDetails: [],
    lightDescribedLines: 0, heavyDescribedLines: 0, tierMix: {},
    bothCompSpeakerVoiced: 0, beforeOldShapes: 0, severityRecordMismatch: 0,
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
      const speakerTier = tierOf(v.members[0]);
      const namedMember = v.members.find(m => m.id === v.namedId) || null;
      const namedTier = tierOf(namedMember);
      if (!v.severity || v.severity.speaker !== speakerTier ||
          v.severity.named !== namedTier) out.severityRecordMismatch++;
      if (['both', 'companion', 'speaker'].includes(wk)) out.bothCompSpeakerVoiced++;
      if (leg === 'after') {
        if (WOUND_KINDS.includes(v.kind)) {
          out.woundAware++; ps.woundAware++;
          if (!out.woundAwareSeeds.includes(r.seed)) out.woundAwareSeeds.push(r.seed);
          if (!isWound || v.kind !== wk) out.falseWoundClaims++;
          if (/winning/i.test(line)) out.cleanWinningOnWound++;
          if (!/hurt|bleeding|down|on the ground|got me|count me out|scratched|nicked|grazed|only marked|took a knock|barely standing/i.test(line)) out.falseWoundClaims++;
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
          out.cleanLines++;
          if (!isOld) out.rotatedClean++;
          if (isWound) { out.missedWound++; if (/winning/i.test(line)) out.cleanWinningOnWound++; }
        } else out.falseWoundClaims++;
      } else {
        // Before leg: STAYSEVERITY=0 exact stayvoice shapes.
        if (v.kind !== wk) out.falseWoundClaims++;
        if (isOldShape(line)) out.beforeOldShapes++;
        else out.falseWoundClaims++;
      }
      out.lines.push({ seed: r.seed, day: f.day, mid: f.mid, wave: f.wave,
        origin: f.origin, outcome: f.outcome, kind: v.kind, woundKind: wk,
        speaker: v.speakerName, named: v.namedName,
        speakerTier, namedTier,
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
      if (k === 'stayLines' || k === 'mode' || k === 'leg' || k === 'stayseverityEnv' || k === 'stayvoiceEnv') continue;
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
    if (r.arm !== 'stayseverity-b') errs.push(tag + ' arm=' + r.arm);
    if (r.fleestayEnv !== 'narrow') errs.push(tag + ' fleestayEnv=' + r.fleestayEnv);
    if (leg === 'before' && r.stayseverityEnv !== '0') errs.push(tag + ' stayseverityEnv=' + r.stayseverityEnv);
    if (leg === 'after' && r.stayseverityEnv !== null) errs.push(tag + ' stayseverityEnv=' + r.stayseverityEnv);
    if (r.stayvoiceEnv !== null) errs.push(tag + ' stayvoiceEnv=' + r.stayvoiceEnv);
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
      const vv = (f.fleeStay || {}).voice;
      if ((f.stayLines || []).length && vv && !vv.severity)
        errs.push(tag + ' voiced fire without severity record d' + f.day);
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
  const insufficient = va.voiced < minVoiced || va.woundOpportunities === 0 ||
    (!pilot && va.lightDescribedLines < 2);
  const gateOk = before.scopes.waveLt4.fires === 0 && after.scopes.waveLt4.fires === 0 &&
    before.scopes.nonExpW4.fires === 0 && after.scopes.nonExpW4.fires === 0 &&
    after.scopes.expW4.narrowChecks >= after.scopes.expW4.fires &&
    after.scopes.expW4.fires <= after.scopes.expW4.eligibleChecks &&
    before.scopes.expW4.narrowChecks >= before.scopes.expW4.fires &&
    before.scopes.expW4.fires <= before.scopes.expW4.eligibleChecks;
  const bars = {
    MECH: { rule: 'severity-appropriate wound lines >= ' + minWound + ' on >=2 seeds; every wound-stay severity-appropriate; 0 overclaims; 0 false claims; 0 clean-winning on wound; before exact old stayvoice shapes',
      woundAwareAfter: va.woundAware, woundAwareSeeds: va.woundAwareSeeds,
      woundOpportunities: va.woundOpportunities, voicedAfter: va.voiced,
      missedWound: va.missedWound, falseWoundClaims: va.falseWoundClaims,
      cleanWinningOnWound: va.cleanWinningOnWound, namedUnwounded: va.namedUnwounded,
      kindMismatch: va.kindMismatch, missingVoiceRecord: va.missingVoiceRecord,
      beforeOldShapes: vb.beforeOldShapes, beforeVoiced: vb.voiced,
      severityAppropriate: va.severityAppropriate,
      overclaimLines: va.overclaimLines, overclaimDetails: va.overclaimDetails,
      lightDescribedLines: va.lightDescribedLines,
      heavyDescribedLines: va.heavyDescribedLines, tierMix: va.tierMix,
      severityRecordMismatch: va.severityRecordMismatch,
      pass: va.severityAppropriate >= minWound && va.woundAwareSeeds.length >= 2 &&
        va.severityAppropriate === va.woundOpportunities &&
        va.overclaimLines === 0 && va.missedWound === 0 &&
        va.falseWoundClaims === 0 && va.cleanWinningOnWound === 0 &&
        va.kindMismatch === 0 && va.missingVoiceRecord === 0 &&
        va.severityRecordMismatch === 0 && vb.severityRecordMismatch === 0 &&
        vb.beforeOldShapes === vb.voiced && vb.falseWoundClaims === 0 },
    IDENTITY: { rule: 'legs byte-identical except stay voice; sayDiff = after both/companion/speaker voiced count (down/clean unchanged)',
      ...ident, expectedSayDiff: va.bothCompSpeakerVoiced,
      pass: ident.seedsCompared === seeds.length &&
        ident.identicalSeeds === ident.seedsCompared &&
        ident.sayDiff === va.bothCompSpeakerVoiced &&
        ident.stayLinesBefore === ident.stayLinesAfter },
    GATE: { rule: 'out-of-scope fires 0 both legs; narrowChecks >= fires <= eligibleChecks both legs',
      beforeScopes: before.scopes, afterScopes: after.scopes, pass: gateOk },
  };
  const allPass = Object.values(bars).every(b => b.pass);
  const verdict = valErrs.length ? 'INVALID'
    : insufficient ? 'INSUFFICIENT-DATA'
    : allPass ? (pilot ? 'PILOT-GO' : 'GO') : (pilot ? 'PILOT-NO-GO' : 'NO-GO');
  return { stage, verdict, seeds, validityErrors: valErrs,
    insufficient: { voicedAfter: va.voiced, woundOpportunities: va.woundOpportunities,
      lightDescribedLines: va.lightDescribedLines, hit: insufficient },
    bars, wallBefore: wall(before), wallAfter: wall(after),
    voiceBefore: { ...vb, lines: vb.lines }, voiceAfter: { ...va, lines: va.lines },
    perSeedBefore: before.perSeed, perSeedAfter: after.perSeed };
}

function selftest() {
  let n = 0, bad = 0;
  const t = (name, cond) => { n++; if (!cond) { bad++; console.log('FAIL', name); } };
  const M = (hp, max, role) => ({ id: role + hp, name: role === 'speaker' ? 'Ana' : 'Bo', role, hp, max, entry: max, wounded: hp < max, down: hp <= 0 });
  t('kind clean', woundKindOf([M(100, 100, 'speaker'), M(100, 100, 'companion')]) === 'clean');
  t('kind both', woundKindOf([M(50, 100, 'speaker'), M(50, 100, 'companion')]) === 'both');
  t('kind down', woundKindOf([M(100, 100, 'speaker'), M(0, 100, 'companion')]) === 'down');
  t('tier light 96', tierOf(M(96, 100, 'speaker')) === 'light');
  t('tier light boundary 80', tierOf(M(80, 100, 'speaker')) === 'light');
  t('tier hurt 79', tierOf(M(79, 100, 'speaker')) === 'hurt');
  t('tier hurt boundary 40', tierOf(M(40, 100, 'speaker')) === 'hurt');
  t('tier heavy 39', tierOf(M(39, 100, 'speaker')) === 'heavy');
  t('tier down', tierOf(M(0, 100, 'companion')) === 'down');
  t('tier unwounded null', tierOf(M(100, 100, 'speaker')) === null);
  // overclaim definition, each clause
  t('oc light speaker bleeding', overclaims('"I am bleeding, not beaten. We stay."', 'speaker', 'light', null, null).length > 0);
  t('oc light named hurt', overclaims('"Bo is hurt. We stay."', 'companion', null, 'light', 'Bo').length > 0);
  t('oc both hurt light+hurt', overclaims('"We are both hurt, Bo. We stay."', 'both', 'light', 'hurt', 'Bo').length > 0);
  t('oc strong without heavy', overclaims('"Bo is badly hurt. I am hurt. We stay."', 'both', 'hurt', 'hurt', 'Bo').length > 0);
  t('oc heavy floor plain hurt', overclaims('"Bo is hurt. I am hurt. We stay."', 'both', 'hurt', 'heavy', 'Bo').length > 0);
  t('ok light scratch', overclaims('"It scratched me. We stay."', 'speaker', 'light', null, null).length === 0);
  t('ok light+hurt mixed', overclaims('"Bo is bleeding. It only marked me. We stay."', 'both', 'light', 'hurt', 'Bo').length === 0);
  t('ok heavy strong', overclaims('"Bo is barely standing. I took a knock. We stay."', 'both', 'light', 'heavy', 'Bo').length === 0);
  t('ok hurt bleeding', overclaims('"I am bleeding. Bo is hurt. We stay."', 'both', 'hurt', 'hurt', 'Bo').length === 0);
  t('ok down pool', overclaims('"No. Not with Bo on the ground. We stay."', 'down', 'hurt', 'down', 'Bo').length === 0);
  const row = (kind, wk, line, members, namedId, namedName) => {
    const named = members.find(m => m.id === namedId) || null;
    return { seed: 1, allFights: [{ day: 50, mid: 'audit', wave: 4, origin: 'expedition', outcome: 'vKill',
      stayLines: [line], fleeStay: { fires: 2, voice: { speakerId: 'speaker50', speakerName: 'Ana', day: 50, round: 3, kind, woundKind: wk, shape: 0, namedId, namedName,
        severity: { speaker: tierOf(members[0]), named: tierOf(named) }, members, line } } }] };
  };
  let vm = voiceMetrics([row('both', 'both', 'Ana looks at The Audit, then at Bo, and shakes their head. "Bo is bleeding. It scratched me. We stay." (Stay decision)',
    [M(96, 100, 'speaker'), M(50, 100, 'companion')], 'companion50', 'Bo')], 'after');
  t('truthful severity both', vm.severityAppropriate === 1 && vm.overclaimLines === 0 && vm.lightDescribedLines === 1);
  vm = voiceMetrics([row('speaker', 'speaker', 'Ana looks at The Audit, at the gear in their hands, and shakes their head. "I am bleeding, not beaten. We stay." (Stay decision)',
    [M(96, 100, 'speaker'), M(100, 100, 'companion')], null, null)], 'after');
  t('overclaim caught in metrics', vm.overclaimLines === 1 && vm.severityAppropriate === 0);
  vm = voiceMetrics([row('both', 'both', 'Ana looks at The Audit, then at Bo, and shakes their head. "Bo is hurt. So am I. We are still standing — we stay." (Stay decision)',
    [M(50, 100, 'speaker'), M(50, 100, 'companion')], 'companion50', 'Bo')], 'before');
  t('before old stayvoice shape', vm.beforeOldShapes === 1 && vm.falseWoundClaims === 0);
  vm = voiceMetrics([row('both', 'both', 'Ana looks at The Audit, then at Bo, and shakes their head. "Bo is bleeding. It scratched me. We stay." (Stay decision)',
    [M(96, 100, 'speaker'), M(50, 100, 'companion')], 'companion50', 'Bo')], 'before');
  t('before severity line caught', vm.beforeOldShapes === 0 && vm.falseWoundClaims > 0);
  const old = 'Ana looks at The Audit, then at Bo, and shakes their head. "Bo is hurt. So am I. We are still standing — we stay." (Stay decision)';
  const bRow = { seed: 7, mode: 'before', leg: 'before', stayseverityEnv: '0', stayvoiceEnv: null, kills: 3,
    allFights: [{ stayLines: [old], log: [old], fleeStay: { fires: 1, voice: { kind: 'both', woundKind: 'both', shape: 0, line: old,
      severity: { speaker: 'hurt', named: 'hurt' }, members: [] } } }] };
  const aRow = JSON.parse(JSON.stringify(bRow)); aRow.mode = 'after'; aRow.leg = 'after'; aRow.stayseverityEnv = null;
  const newLine = 'Ana looks at The Audit, then at Bo, and shakes their head. "Bo is hurt. I am hurt. We stay." (Stay decision)';
  aRow.allFights[0].stayLines = [newLine]; aRow.allFights[0].log = [newLine];
  aRow.allFights[0].fleeStay.voice.line = newLine;
  let id = identityCheck([bRow], [aRow]);
  t('identity voice-only', id.identicalSeeds === 1 && id.sayDiff === 1);
  aRow.kills = 4; id = identityCheck([bRow], [aRow]);
  t('identity trajectory diff caught', id.identicalSeeds === 0 && id.diffSeeds[0] === 7);
  console.log('analyze-stayseverity-b selftest ' + (n - bad) + '/' + n);
  return bad === 0;
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes('--selftest')) { process.exit(selftest() ? 0 : 1); }
  const stage = args[0];
  const val = (flag, dflt) => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : dflt; };
  const pilotBefore = val('--pilot-before', path.join(EV, 'perseed-stayseverity-b-before'));
  const pilotAfter = val('--pilot-after', path.join(EV, 'perseed-stayseverity-b-after'));
  const confirmBefore = val('--confirm-before', path.join(EV, 'perseed-stayseverity-b-confirm-before'));
  const confirmAfter = val('--confirm-after', path.join(EV, 'perseed-stayseverity-b-confirm-after'));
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
  } else { console.error('usage: analyze-stayseverity-b.js pilot|pooled|--selftest'); process.exit(2); }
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
module.exports = { judgeStage, voiceMetrics, identityCheck, woundKindOf, tierOf, overclaims, selftest, PILOT_SEEDS, CONFIRM_SEEDS };
