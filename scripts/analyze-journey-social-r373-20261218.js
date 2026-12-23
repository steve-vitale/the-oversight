// analyze-journey-social-r373-20261218.js -- r373 panel analyzer (Lane B).
// r373 = r363 analyzer cloned verbatim except default DIR/RUN
// (evidence/2026-12-18, r373); ANALYZE_DIR/ANALYZE_RUN still override
// for corpus validation. Prereg: evidence/2026-12-18/journey-social-life-r373-prereg.md
// r363 = r353 analyzer cloned (reads r363 JSONs in evidence/2026-12-12) + Arm G RESUME-WINDDOWN
// (binding 0, r353 metric review) + Arm F watches
// + Arm E resume-mismatch classifier (Q2 binding bar) + convergence
// context line. Dawn F5-REASK retired in driver; funnel lines read
// no-data. DIR/RUN overridable via ANALYZE_DIR/ANALYZE_RUN for corpus
// validation against r337 evidence.
// r328 = r277 analyzer verbatim EXCEPT: reads journey-social-life-r328-*.json
// + Arm D PANTRY-DAWN per-seed + panel rollup (the outing chain's want
// gate: pantryPer range, live-want dawns, ledger states).
// F5W (widened, both pools) is the binding settled-favor read;
// legacy F5 is printed for continuity, not binding (it reads 0 by design).
// + Arm A F5-REASK funnel rollup.
// PLUS the M4 SPLIT (Arm A): every near-dup flag split instructional vs
// conversational (helpers splitM4Flags); the conversational count is the
// binding signal (bar <= 12 panel-wide). PLUS the native TRAIL tally
// (Arm B): trail-talk lines read off s.outingArm[].stages[] plus the
// outing-chain tally (attempts / kept / delivered kcal).
// PLUS the F5 settled-favor counter (counts the three r225 variant texts per
// seed + panel-wide — owed since r231).
// PLUS the B5 per-funeral partial-vs-full split (from the driver's
// funeralMends rows — r226 had totals only) and the B6 want-resolution
// section (from the driver's wantResolutions rows — the direct
// stage-3-'deflected'-from-stage-0 count; bar 0, stage 0 is not live).
// No src/js changes.
// Usage: node scripts/analyze-journey-social-r328-20261124.js
// Reads worktree evidence/2026-12-05/journey-social-life-r328-*.json and
// prints: lure/party decision counts by kind, dark-channel verdict inputs
// (plots with corrected grievance pairs, grievance-holder -> later leader),
// death-cluster census, social volume, and the BOND section (r141):
// lure decisions split player-vs-NPC inviter per kind, propose* calls by
// initiator, end bonds + whether the engine records a bond initiator.
// r226 revisions (r220 metric review): M1 panel line counts plots
// grievance-linked in EITHER direction + the arms line adds the REASONS
// count (binding bar); M11/M12 panel lines also report the flag count as
// a share of the panel's conversation count. B5 funeral section added.
// No src/js changes.
// Usage: node scripts/analyze-journey-social-r328-20261124.js
'use strict';
const fs = require('fs'), path = require('path');
const { summarizeBondProposed, tallyOffered, summarizeCounters, tallyRecap, tallyReoffers, tallyDroppedThreads, tallyNarrDup, tallyConfessions, tallyVendetta, tallyRecapEmpty, tallyDoorReq, maxDoorServes, tallyThreeTimes, tallyThreeTimesSplit, proposalsPerVillageDay, splitM4Flags, stripM4RepeatPrefix, stripM4DiscourseOpener, tallyRecapTautology } = require('./journey-social-r226-helpers');
const DIR = process.env.ANALYZE_DIR ? path.resolve(process.env.ANALYZE_DIR) : path.join(__dirname, '..', 'evidence', '2026-12-18');
const RUN = process.env.ANALYZE_RUN || 'r373';
const files = fs.readdirSync(DIR).filter(f => new RegExp('^journey-social-life-' + RUN + '-\\d+\\.json$').test(f)).sort();
if (!files.length) { console.error('no ' + RUN + ' per-seed JSONs in ' + DIR); process.exit(1); }
const seeds = files.map(f => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')));
const count = (rows, key) => { const o = {}; for (const r of rows) { const k = key(r); o[k] = (o[k] || 0) + 1; } return o; };
console.log('SEEDS: ' + seeds.map(s => (s.seed || '?') + ' d' + (s.gameDay || s.days)).join(', '));
let allLures = [], allPlots = [], holderLeads = [], latePlots = [];
let allPropose = [], allBondEnds = [], allBondProposed = [];
for (const s of seeds) {
  const ld = s.lureDecisions || [];
  allLures.push(...ld.map(d => ({ ...d, seed: s.seed })));
  console.log(`\nseed ${s.seed}: days=${s.gameDay} endReason=${s.endReason} fullConvs=${(s.social || {}).fullConvs} naturalEnds=${(s.social || {}).naturalEnds} feasts=${(s.social || {}).feasts} moots=${(s.social || {}).moots}`);
  // r181 (C1) scattering record — the r159 42703 question, answered from
  // the record: scattered flag + hungryDays + people alive at the end.
  console.log('  scattering: ' + JSON.stringify(s.scatteringEnd || null));
  console.log('  decisions: ' + JSON.stringify(count(ld, d => (d.kind || '?') + ':' + (d.accept ? 'accept' : 'decline'))));
  // r141 BOND: lure decisions split player-vs-NPC inviter, per kind.
  // Succession-proof: inviterWasBearer was recorded at call time (the
  // bearer can change mid-run); fall back to end-scholar comparison
  // only for JSONs that predate the flag (marked unknown otherwise).
  const scholar = s.scholarName || null;
  const byInviter = count(ld, d => ((d.inviterWasBearer === true) ? 'player' : (d.inviterWasBearer === false ? 'NPC' : 'unknown')) + ':' + (d.kind || '?') + ':' + (d.accept ? 'accept' : 'decline'));
  console.log('  BOND lure-by-inviter (scholar=' + (scholar || '?') + ' initialBearer=' + (s.initialBearer || '?') + '): ' + JSON.stringify(byInviter));
  console.log('  BOND successions: ' + JSON.stringify(s.successions || []));
  const pc = s.proposeCalls || [];
  allPropose.push(...pc.map(c => ({ ...c, seed: s.seed })));
  console.log('  BOND proposeWrapped=' + JSON.stringify(s.proposeWrapped) + ' proposeCalls=' + pc.length + (pc.length ? ' ' + JSON.stringify(count(pc, c => (c.method || '?') + ':' + (c.initiatorKind || '?'))) : ''));
  // r154 (B) counter-settle experiment: fresh vs blocked proposeLink calls.
  const cs = summarizeCounters(s.proposeCalls, s.counterSettles, s.counterAnswers, s.pendingCounterEnd);
  console.log('  COUNTER proposeLink=' + cs.proposeLinkCalls + ' counter=' + cs.proposeLinkCounter + ' fresh=' + cs.freshCalls + ' freshCounter=' + cs.freshCounter + ' blocked=' + cs.blockedCalls + ' blockedCounter=' + cs.blockedCounter + ' unknownPending=' + cs.unknownPendingCalls + ' answerWrapped=' + JSON.stringify(s.answerWrapped));
  console.log('  COUNTER settles=' + cs.settles + ' linkFormed=' + cs.settlesLinkFormed + ' failed=' + cs.settlesLinkFailed + ' unknown=' + cs.settlesUnknown + ' answers=' + cs.answers + ' byHow=' + JSON.stringify(cs.answersByHow) + ' answersLinkFormed=' + cs.answersLinkFormed + ' minPantryAtSettle=' + cs.minPantryAtSettle + ' tributes=' + JSON.stringify(cs.tributes) + ' pendingCounterEnd=' + JSON.stringify(cs.pendingCounterEnd));
  for (const st of (s.counterSettles || [])) console.log(`    SETTLE d${st.day} target=${st.targetId} tribute=${st.tribute} pantry=${st.pantryKcalAtSettle} linkFormed=${st.linkFormed} result=${String(st.result || '').slice(0, 120)}`);
  for (const c of pc) console.log(`    PROPOSE d${c.day} ${c.method} targetId=${c.targetId} pendingBefore=${c.pendingBefore} result=${c.result}`);
  // r181 (B1) double-confession tally: sittings with >=2 'confessed'
  // confrontation outcomes (identity-lie + theft).
  const cf = tallyConfessions(s.confrontEvents || []);
  console.log('  CONFESS confrontWrapped=' + JSON.stringify(s.confrontWrapped) + ' total=' + cf.total + ' confessed=' + cf.confessed + ' byOutcome=' + JSON.stringify(cf.byOutcome) + ' sittingsWithConfession=' + cf.sittingsWithConfession + ' singleSittings=' + cf.singleSittings + ' doubleSittings=' + cf.doubleSittings + ' outsideSittingConfessed=' + cf.outsideSittingConfessed);
  for (const d of cf.doubles) console.log('  CONFESS DOUBLE ' + JSON.stringify(d));
  // r154 (C) recap-cap verification.
  const rc = tallyRecap(((s.social || {}).transcripts || []));
  console.log('  RECAP maxPresses=' + rc.maxRecapPresses + ' totalPresses=' + rc.totalPresses + ' offeredAfterCap=' + rc.offeredAfterCap + ' capFailures=' + rc.capFailures.length);
  for (const f of rc.capFailures) console.log('  RECAP CAP-FAIL ' + JSON.stringify(f));
  // r154 (B) bond_proposed live capture: villager-initiated bonds, first
  // panel with the bond-initiate build live.
  const bp = s.bondProposed || [];
  allBondProposed.push(...bp.map(c => ({ ...c, seed: s.seed })));
  const bps = summarizeBondProposed(bp);
  console.log('  BOND proposed=' + bps.total + ' byInitiatorKind=' + JSON.stringify(bps.byInitiatorKind) + ' byKind=' + JSON.stringify(bps.byKind) + ' byOutcome=' + JSON.stringify(bps.byOutcome) + ' villagerPerson=' + bps.villagerPerson + ' villagerPersonAccepted=' + bps.villagerPersonAccepted + ' linkRaises=' + bps.linkRaises + ' linkAccepted=' + bps.linkAccepted + ' maxPerInitiator=' + bps.maxPerInitiator);
  for (const b of bp) console.log(`    PROPOSED d${b.day} ${b.initiator}(${b.initiatorKind})->${b.target} kind=${b.kind} outcome=${b.outcome} chance=${b.chance}`);
  const be = s.bondEnd || {};
  allBondEnds.push({ seed: s.seed, bonds: be.bonds, sample: s.bondSample || null });
  console.log('  BOND end bonds=' + be.bonds + ' sample=' + JSON.stringify(s.bondSample || null));
  // plots: union across snapshots + end, dedup by id
  const seen = new Map();
  for (const snap of [...(s.darkSnaps || []), s.darkEnd].filter(Boolean)) {
    for (const p of (snap.plots || [])) if (!seen.has(p.id)) seen.set(p.id, p);
  }
  const plots = [...seen.values()];
  allPlots.push(...plots.map(p => ({ ...p, seed: s.seed })));
  for (const p of plots) {
    console.log(`  plot ${p.id} d${p.day} leader=${p.leader} inviter=${p.inviter} target=${p.target} sprung=${p.sprung} gT->L=${p.grievanceTargetToLeader} gT->I=${p.grievanceTargetToInviter} gA->Tmax=${p.grievanceAccompliceToTargetMax} gI->T=${p.grievanceInviterToTarget}`);
    if (p.day >= 30) latePlots.push({ ...p, seed: s.seed });
  }
  // r120: arming-time motive + spring trace
  console.log('  armWrapped=' + s.armWrapped + ' springWrapped=' + s.springWrapped);
  for (const a of (s.armEvents || [])) {
    console.log(`  ARM d${a.day} ${a.plotId} ${a.leader}->${a.target} inviter=${a.inviter} motive=${JSON.stringify(a.motiveAtArming)} gT->L=${a.grievanceTargetToLeader} gL->T=${a.grievanceLeaderToTarget} accMotives=${JSON.stringify(a.accompliceMotives)} trust=${JSON.stringify(a.trust)} goal=${a.leaderGoal}`);
  }
  const endCases = ((s.darkEnd || {}).cases || []);
  const caseByPlot = {};
  for (const snap of [...(s.darkSnaps || []), s.darkEnd].filter(Boolean)) for (const c of (snap.cases || [])) if (!caseByPlot[c.plotId]) caseByPlot[c.plotId] = c;
  for (const sp of (s.springEvents || [])) {
    const c = caseByPlot[sp.plotId];
    const heardPassed = c && c.playerHeardDay != null && (s.gameDay || 0) >= c.playerHeardDay;
    const ambLines = (s.ambushLines || []).filter(l => { const t = String((l.t || l.text || '')); return t.includes(sp.leader) || t.includes(sp.target); }).length;
    // M2-corrected: surfaced if ANY snapshot shows knownToPlayer or a non-bystander role
    let surfaced = false, surfacedDay = null;
    for (const snap of [...(s.darkSnaps || []), s.darkEnd].filter(Boolean)) {
      for (const cc of (snap.cases || [])) {
        if (cc.plotId === sp.plotId && (cc.knownToPlayer || (cc.playerRole && cc.playerRole !== 'bystander'))) { surfaced = true; surfacedDay = snap.day; break; }
      }
      if (surfaced) break;
    }
    console.log(`  SPRING d${sp.day} ${sp.plotId} ${sp.leader}->${sp.target} outcome=${sp.outcome} case=${sp.caseId} endCase=${c ? (c.id + ' charge=' + c.charge + ' status=' + c.status + ' heardDay=' + c.playerHeardDay + ' heardPassed=' + heardPassed) : 'NONE'} surfaced=${surfaced} surfacedSnapDay=${surfacedDay} ambushLinesNaming=${ambLines}`);
  }
  // r132: expired plots — the invisible kind. Any line naming the pair after expiry?
  console.log('  expireWrapped=' + s.expireWrapped + ' expiredEvents=' + (s.expiredEvents || []).length);
  for (const e of (s.expiredEvents || [])) {
    const afterLines = (s.ambushLines || []).filter(l => (l.d || 0) >= e.day && (String(l.t || '').includes(e.leader) || String(l.t || '').includes(e.target))).length;
    console.log(`  EXPIRED d${e.day} ${e.plotId} ${e.leader}->${e.target} armedD${e.armedDay} linesNamingPairAfterExpiry=${afterLines}`);
  }
  // grievance-holder -> later leader: grievance day < plot day, holder == leader
  const griev = [];
  const gseen = new Set();
  for (const snap of [...(s.darkSnaps || []), s.darkEnd].filter(Boolean)) for (const g of (snap.grievances || [])) {
    const k = [g.by, g.against, g.kind, g.day, g.severity].join('|');
    if (!gseen.has(k)) { gseen.add(k); griev.push(g); }
  }
  for (const p of plots) {
    const prior = griev.filter(g => g.by === p.leader && (g.day || 0) < (p.day || 0));
    if (prior.length) holderLeads.push({ seed: s.seed, plot: p.id, leader: p.leader, plotDay: p.day, grievances: prior.map(g => `${g.kind}->${g.against} d${g.day} sev${g.severity}`) });
  }
  const fallen = s.fallenFull || [];
  console.log('  village fallen: ' + fallen.length + ' by cause: ' + JSON.stringify(count(fallen, d => d.cause || '?')));
  const byDay = {};
  for (const d of fallen) (byDay[d.day] = byDay[d.day] || []).push(d.cause || '?');
  const clusters = Object.entries(byDay).filter(([, v]) => v.length >= 3).map(([d, v]) => `d${d}x${v.length}`).join(' ');
  console.log('  death clusters (>=3/day): ' + (clusters || 'none'));
  console.log('  ambush-caused fallen: ' + JSON.stringify(fallen.filter(d => (d.cause || '') === 'ambush')));
  console.log('  (samples.deaths, all recorded incl. outsiders: ' + ((s.samples && s.samples.deaths) || []).length + ' — NOT village deaths)');
  console.log('  census: ' + (s.census || []).slice(0, 2).join(' | '));
  // r141 M6: haven-news on stranded days (emit-time classification).
  const nn = s.nightlyNews || [];
  const sd = nn.filter(n => n.stranded);
  const sumAll = (k) => nn.reduce((a, n) => a + (n[k] || 0), 0);
  console.log('  M6 nightlyNews: strandedDays=' + sd.length + ' burst=' + sumAll('burst') + ' settle=' + sumAll('settle') + ' witness=' + sumAll('witness') + ' tale=' + sumAll('tale') + ' | emitted-AWAY(strict on-tile) burst=' + sumAll('burstAway') + ' settle=' + sumAll('settleAway') + ' witness=' + sumAll('witnessAway') + ' tale=' + sumAll('taleAway') + ' | emitted-AWAY-GATE(radius-1) burst=' + sumAll('burstAwayGate') + ' settle=' + sumAll('settleAwayGate') + ' witness=' + sumAll('witnessAwayGate') + ' tale=' + sumAll('taleAwayGate') + ' debatesKicked=' + (s.namingEnd || []).filter(m => m.namingKicked).length + ' settled=' + (s.namingEnd || []).filter(m => m.villageName).length + ' queuedAtEnd=' + (s.namingEnd || []).reduce((a, m) => a + (m.queued || 0), 0));
  // r154 M4 (r141 metric-review fix): surface the best full transcript per
  // seed IN the analyzer output so the M4 verdict is judged in-run, plus a
  // near-duplicate flag scan (descriptive, not a binding metric) that
  // operationalizes the r141 lead-pool finding: two DISTINCT core lines in
  // one conversation carrying the same beat. The engine re-voices one line
  // with repeat prefixes ("As I said —", "Like I said —", "Still the same
  // thing —", "I've told you three times now —", "We're going in circles
  // a bit —", "Short version —") and re-answers a repeated question with
  // the same line — both are re-answers, NOT new beats, so the scan strips
  // prefixes and skips identical cores before comparing. What it flags:
  // distinct cores sharing a normalized first-3-words opening, or a
  // word-set Jaccard >= 0.5. r260 (Arm A, M4 metric review): the scan
  // also strips leading DISCOURSE openers ("I don't know",
  // "You say nothing", the "You want to know about that? Okay."
  // ack-question stem) — conversation grammar, not content — via the
  // shared helpers, and counts stripped cores as a watch tally.
  const normWords = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9 ]/g, '').split(/\s+/).filter(Boolean);
  const jaccard = (a, b) => { const A = new Set(a), B = new Set(b); let inter = 0; for (const w of A) if (B.has(w)) inter++; return inter / (A.size + B.size - inter || 1); };
  const tss = ((s.social || {}).transcripts || []).filter(t => (t.transcript || []).length >= 4);
  const prefTags = (t) => /friend|talk|ambush|recall|moot/.test(t.tag || '') ? 1 : 0;
  const best = tss.filter(t => t.naturalEnd).sort((a, b) => (prefTags(b) - prefTags(a)) || ((b.transcript || []).length - (a.transcript || []).length))[0]
    || tss.sort((a, b) => ((b.transcript || []).length - (a.transcript || []).length))[0] || null;
  let m4flags = [];
  let m4discourseStripped = 0;
  for (const t of tss) {
    const npc = (t.transcript || []).filter(e => e.who === 'NPC').map(e => { const r = stripM4RepeatPrefix(e.text); const d = stripM4DiscourseOpener(r); if (d !== r) m4discourseStripped++; return d; });
    // "Still on X" is the engine's topic-continuation device (base line +
    // optional suffix), not a pool beat — excluded from this scan.
    const cores = [...new Set(npc)].filter(c => !/^still on /i.test(c));
    for (let i = 0; i < cores.length; i++) for (let j = i + 1; j < cores.length; j++) {
      const wa = normWords(cores[i]), wb = normWords(cores[j]);
      if (wa.length <= 3 || wb.length <= 3) continue;
      if (wa.slice(0, 3).join(' ') === wb.slice(0, 3).join(' ')) m4flags.push({ tag: t.tag, vid: t.vid, kind: 'same-opening', a: cores[i], b: cores[j] });
      else if (jaccard(wa, wb) >= 0.5) m4flags.push({ tag: t.tag, vid: t.vid, kind: 'jaccard>=0.5', a: cores[i], b: cores[j] });
    }
  }
  // r260 (Arm A, M4 SPLIT): split every near-dup flag instructional vs
  // conversational; the conversational count is the binding signal.
  const m4split = splitM4Flags(m4flags);
  console.log('  M4 SPLIT instructional=' + m4split.instructional + ' conversational=' + m4split.conversational + ' (binding bar: conversational <= 12 panel-wide)');
  for (const f of m4split.conversationalFlags) console.log('  M4 SPLIT CONV ' + f.kind + ' [' + f.tag + ' ' + f.vid + '] :: ' + f.a + (f.b ? ' || ' + f.b : ''));
  console.log('  M4 transcripts=' + tss.length + ' naturalEnds=' + ((s.social || {}).naturalEnds) + ' nearDupFlags=' + m4flags.length + ' discourseStrippedCores=' + m4discourseStripped);
  for (const f of m4flags) console.log('  M4 FLAG ' + f.kind + ' [' + f.tag + ' ' + f.vid + '] :: ' + f.a + (f.b ? ' || ' + f.b : ''));
  // r195 (M11) recap-empty tally: how many M4 flags carry the empty-thread
  // recap core (ONE-line pool on r181: 19 of 126 flags). Anchor: r181 = 19.
  const recapEmpty = tallyRecapEmpty(m4flags);
  // r328 RECAP-TAUT: tautological recaps in ALL transcripts (not just >=4-line).
  const taut = tallyRecapTautology(((s.social || {}).transcripts || []).flatMap(t => (t.transcript || []).filter(e => e.who === 'NPC').map(e => e.text)));
  console.log('  RECAP-TAUT count=' + taut.count + ' (binding bar: 0 panel-wide)' + (taut.examples.length ? ' e.g. ' + taut.examples[0] : ''));
  console.log('  M11 recap-empty flags=' + recapEmpty + ' of ' + m4flags.length + ' (bar: >=10 panel-wide lands the job-B1 pool fix)');
  // r195 (M12) door-requirement tally + worst sitting (B1 fix-bar instrument).
  const doorReq = tallyDoorReq(m4flags);
  const doorServes = maxDoorServes((s.social || {}).transcripts || []);
  console.log('  M12 door-req flags=' + doorReq + ' of ' + m4flags.length + ' (r189 anchor 86/143) maxDoorServesInSitting=' + doorServes.max + (doorServes.tag ? ' [' + doorServes.tag + ' ' + doorServes.vid + ' turns=' + doorServes.turns + ']' : '') + ' totalDoorServes=' + doorServes.total);
  // r226 (M12-NATIVE, r200 metric review): the revised confirmation bar,
  // counted natively — no hand script. Bar: max "three times" serves per
  // sitting <= 1, 0 sittings with 2+, >= 1 exit line served.
  const threeTimes = tallyThreeTimes((s.social || {}).transcripts || []);
  console.log('  M12-native threeTimes total=' + threeTimes.total + ' maxPerSitting=' + threeTimes.max + ' sittings2plus=' + threeTimes.sittings2plus + ' exits=' + threeTimes.exits + (threeTimes.worstTag ? ' [worst ' + threeTimes.worstTag + ' ' + threeTimes.worstVid + ' turns=' + threeTimes.worstTurns + ']' : ''));
  // r328 M12-SPLIT: classify any residual n3 >= 2 — same line twice is a
  // villager loop; two distinct lines is the cross-path recount (the
  // r283 shape: requirements + forage-action escalators in one sitting).
  const threeSplit = tallyThreeTimesSplit((s.social || {}).transcripts || []);
  for (const st of threeSplit.sittings) {
    console.log('  M12-SPLIT [' + st.tag + ' ' + st.vid + ' turns=' + st.turns + ' n3=' + st.n3 + '] distinctLines=' + st.lines.length);
    for (const l of st.lines) console.log('    M12-SPLIT LINE x' + l.n + ' :: ' + String(l.text).slice(0, 160));
  }
  // r226 (B5) funeral-mend read: lines + stats, per seed. A partial mend
  // never claims the full -8; the gain claim is read off the line text.
  const fl = s.funeralLines || [];
  console.log('  B5 funeral: lines=' + fl.length + ' stats=' + JSON.stringify(s.funeralMendStats || null));
  for (const l of fl) console.log('    FUNERAL d' + l.d + ' [' + (l.s || '?') + '] ' + String(l.t || '').slice(0, 220));
  // r239 (B5) per-funeral partial-vs-full split (driver funeralMends
  // rows; r226 had totals only). FULL: every shaken link paid in full
  // (+8 each). PARTIAL: at least one link mended but not all in full.
  // NONE: no link mended (pantry empty for the feast).
  const fm = s.funeralMends || [];
  const fmFull = fm.filter(f => f.full === true).length;
  const fmPartial = fm.filter(f => (f.mended || 0) > 0 && f.full !== true).length;
  const fmNone = fm.filter(f => (f.mended || 0) === 0).length;
  console.log('  B5 per-funeral: funerals=' + fm.length + ' full=' + fmFull + ' partial=' + fmPartial + ' none=' + fmNone + ' mendWrapped=' + JSON.stringify(s.mendWrapped));
  for (const f of fm) console.log('    MEND d' + f.day + ' ' + f.dead + ' shaken=' + f.shaken + ' mended=' + f.mended + ' shorted=' + f.shorted + ' spent=' + f.spent + ' full=' + f.full);
  // r239 (B6) want-resolution rows (driver wantResolutions). The direct
  // stage-3-'deflected'-from-stage-0 count: a deflect close from a
  // stage-0 want would mean the player refused an ask they never heard
  // (the r225 guards exist to prevent exactly this). Bar: 0.
  const wr = s.wantResolutions || [];
  const defl0 = wr.filter(w => w.kind === 'deflect' && w.stageBefore === 0);
  console.log('  B6 want-resolutions: total=' + wr.length + ' engageWrapped=' + JSON.stringify(s.engageWrapped) + ' deflectedFromStage0=' + defl0.length + ' byKind=' + JSON.stringify(count(wr, w => (w.wantId || '?') + ':' + (w.kind || '?') + ':s' + (w.stageBefore === null ? 'null' : w.stageBefore) + '->s' + (w.stageAfter === null ? 'null' : w.stageAfter))));
  for (const w of defl0) console.log('  B6 DEFLECTED-FROM-STAGE0 d' + w.day + ' ' + w.vid + ' want=' + w.wantId + ' resolution=' + w.resolution);
  // r239 (F5) settled-favor counter + (F6) dry-line count, native in the
  // analyzer (owed since r231 — prior runs grepped the variant texts).
  // The three r225 variants, matched on distinctive cores (the line may
  // ride with a voice prefix in the transcript). Counts every serving in
  // every transcript, same method as the old grep.
  // LEGACY cores (r238–r261 comparable): match ONLY the generic pool
  // (conversation.js 7390-7392) — the named-favor pool (7386-7388,
  // r152/r247) interpolates the favor short between the core words, so
  // a named-pool serving is invisible to these cores. r266 Arm B.
  const F5_VARIANTS = [
    { id: 'V1', core: "it's handled. Thanks for asking" },
    { id: 'V2', core: "It's taken care of, I swear" },
    { id: 'V3', core: "It's done. Finished. Thank you for checking" },
  ];
  // WIDENED cores (r266): match BOTH pools. V1 needs "it's handled" AND
  // "Thanks for asking" in one line (the bare "Thanks for asking" also
  // rides a personal line, conversation.js:374; the bare "It's handled."
  // rides a medic reassurance, game.js:34042). V2 is case-insensitive
  // (named pool lowercases "it's"). V3 keys on "Finished. Thank you
  // for checking", present in both pools.
  const F5W_MATCH = (txt) => {
    const low = txt.toLowerCase();
    if (low.indexOf("it's handled") !== -1 && txt.indexOf('Thanks for asking') !== -1) return 'V1';
    if (low.indexOf('taken care of, i swear') !== -1) return 'V2';
    if (txt.indexOf('Finished. Thank you for checking') !== -1) return 'V3';
    return null;
  };
  const f5 = { V1: 0, V2: 0, V3: 0, dry: 0, servings: [] };
  const f5w = { V1: 0, V2: 0, V3: 0, servings: [] };
  for (const t of ((s.social || {}).transcripts || [])) {
    for (const e of (t.transcript || [])) {
      const txt = String(e.text || '');
      for (const v of F5_VARIANTS) {
        if (txt.indexOf(v.core) !== -1) { f5[v.id]++; f5.servings.push({ tag: t.tag, vid: t.vid, variant: v.id, text: txt.slice(0, 120) }); }
      }
      const w = F5W_MATCH(txt);
      if (w) { f5w[w]++; f5w.servings.push({ tag: t.tag, vid: t.vid, variant: w, text: txt.slice(0, 140) }); }
      if (txt.indexOf('lost my train of thought') !== -1) f5.dry++;
    }
  }
  console.log('  F5 settled-favor: V1=' + f5.V1 + ' V2=' + f5.V2 + ' V3=' + f5.V3 + ' total=' + (f5.V1 + f5.V2 + f5.V3) + ' dryLines=' + f5.dry);
  for (const sv of f5.servings.slice(0, 12)) console.log('    F5 SERVE [' + sv.tag + ' ' + sv.vid + ' ' + sv.variant + '] ' + sv.text);
  console.log('  F5W settled-favor (widened, both pools): V1=' + f5w.V1 + ' V2=' + f5w.V2 + ' V3=' + f5w.V3 + ' total=' + (f5w.V1 + f5w.V2 + f5w.V3));
  for (const sv of f5w.servings.slice(0, 12)) console.log('    F5W SERVE [' + sv.tag + ' ' + sv.vid + ' ' + sv.variant + '] ' + sv.text);
  s._f5 = f5;
  s._f5w = f5w;
  // r260 (Arm B, native TRAIL tally + outing chain): trail-talk lines read
  // off the outingArm stages (lines[] else [line]); outing conversion from
  // entry outcomes + final.deliveredKcal (r239 never extracted these).
  const oa = s.outingArm || [];
  const trailLines = [];
  for (const e of oa) for (const st of (e.stages || [])) {
    if (st.stage !== 'trail-talk' || !st.ok) continue;
    const ls = Array.isArray(st.lines) && st.lines.length ? st.lines : (st.line ? [st.line] : []);
    for (const l of ls) trailLines.push(l);
  }
  const trailCounts = {};
  for (const l of trailLines) trailCounts[l] = (trailCounts[l] || 0) + 1;
  const trailDistinct = Object.keys(trailCounts).length;
  const trailMaxRec = Math.max(0, ...Object.values(trailCounts));
  const outKept = oa.filter(e => e.outcome === 'delivered-promise-kept').length;
  const outKcal = oa.reduce((n, e) => n + (((e.final || {}).deliveredKcal) || 0), 0);
  console.log('  TRAIL presses=' + trailLines.length + ' distinct=' + trailDistinct + ' maxRecurrence=' + trailMaxRec + ' (bars: distinct >= 6 panel-wide, max recurrence <= 4 per seed)');
  for (const [l, n] of Object.entries(trailCounts).sort((x, y) => y[1] - x[1])) console.log('    TRAIL LINE x' + n + ' :: ' + String(l).slice(0, 160));
  console.log('  OUTING attempts=' + oa.length + ' kept=' + outKept + ' deliveredKcal=' + outKcal + ' errors=' + (s.outingArmErrors || []).length + ' (conversion watch: kept/attempts >= 25%)');
  // r266 Arm A: drop-reason diagnosis — tally every outing outcome, not
  // just kept/attempts, so a flat conversion can be traced to its blocker.
  const outByOutcome = {};
  for (const e of oa) outByOutcome[e.outcome || '?'] = (outByOutcome[e.outcome || '?'] || 0) + 1;
  console.log('  OUTING OUTCOMES ' + JSON.stringify(outByOutcome));
  s._trail = { presses: trailLines.length, distinct: trailDistinct, maxRecurrence: trailMaxRec, lines: trailCounts };
  s._outing = { attempts: oa.length, kept: outKept, deliveredKcal: outKcal, byOutcome: outByOutcome };
  // r277 Arm D PANTRY-DAWN: did the forage_help want gate (pantryPer <
  // 4000) ever open under competent play? Report the pantryPer range,
  // dawns with any live forage_help / water_haul want, and the ledger's
  // forage_help / water_haul entries by state (promised = reachable).
  const pd = s.pantryDawn || [];
  const pdPer = pd.map(r => r.pantryPer).filter(v => typeof v === 'number');
  const pdMin = pdPer.length ? Math.min(...pdPer) : null;
  const pdMax = pdPer.length ? Math.max(...pdPer) : null;
  const pdLiveForageDawns = pd.filter(r => (r.liveForage || 0) > 0).length;
  const pdLiveWaterDawns = pd.filter(r => (r.liveWater || 0) > 0).length;
  const pdLedger = {};
  for (const r of pd) for (const [k, states] of Object.entries(r.ledger || {})) {
    pdLedger[k] = pdLedger[k] || {};
    for (const [st, n] of Object.entries(states)) pdLedger[k][st] = Math.max(pdLedger[k][st] || 0, n);
  }
  console.log('  PANTRY-DAWN dawns=' + pd.length + ' pantryPer min=' + pdMin + ' max=' + pdMax + ' liveForageDawns=' + pdLiveForageDawns + ' liveWaterDawns=' + pdLiveWaterDawns + ' ledgerMax=' + JSON.stringify(pdLedger) + ' errors=' + (s.pantryDawnErrors || []).length + ' (forage_help want gate: pantryPer < 4000)');
  s._pantryDawn = { dawns: pd.length, min: pdMin, max: pdMax, liveForageDawns: pdLiveForageDawns, liveWaterDawns: pdLiveWaterDawns, ledgerMax: pdLedger };
  if (best) {
    console.log('  M4 CANDIDATE [' + best.tag + ' ' + best.vid + ' turns=' + best.turns + ' naturalEnd=' + best.naturalEnd + ']:');
    for (const e of (best.transcript || [])) console.log('    ' + e.who + ': ' + e.text);
  } else console.log('  M4 CANDIDATE: none (no transcript >= 4 lines)');
  // stash for the panel M4 summary
  s._m4 = { best: best ? { tag: best.tag, vid: best.vid, turns: best.turns, naturalEnd: best.naturalEnd, transcript: best.transcript } : null, flags: m4flags, nTranscripts: tss.length, recapEmpty, doorReq, doorServes, threeTimes, split: m4split, taut };
}
console.log('\nPANEL lure/party decisions: ' + JSON.stringify(count(allLures, d => (d.kind || '?') + ':' + (d.accept ? 'accept' : 'decline'))));
// r141 BOND panel: lure split needs each decision's recorded flag.
let panelByInviter = {};
for (const s of seeds) {
  for (const d of (s.lureDecisions || [])) {
    const k = ((d.inviterWasBearer === true) ? 'player' : (d.inviterWasBearer === false ? 'NPC' : 'unknown')) + ':' + (d.kind || '?') + ':' + (d.accept ? 'accept' : 'decline');
    panelByInviter[k] = (panelByInviter[k] || 0) + 1;
  }
}
console.log('PANEL lure-by-inviter: ' + JSON.stringify(panelByInviter));
console.log('PANEL successions: ' + JSON.stringify(seeds.flatMap(s => (s.successions || []).map(x => ({ ...x, seed: s.seed })))));
console.log('PANEL propose* calls: ' + allPropose.length + (allPropose.length ? ' ' + JSON.stringify(count(allPropose, c => (c.method || '?') + ':' + (c.initiatorKind || '?'))) : ' (none observed)'));
// r154 (B) panel bond_proposed rollup — third post-build datapoint.
const panelBp = summarizeBondProposed(allBondProposed);
console.log('PANEL bond_proposed: total=' + panelBp.total + ' byInitiatorKind=' + JSON.stringify(panelBp.byInitiatorKind) + ' byKind=' + JSON.stringify(panelBp.byKind) + ' byOutcome=' + JSON.stringify(panelBp.byOutcome) + ' byKindOutcome=' + JSON.stringify(panelBp.byKindOutcome));
console.log('PANEL bond_proposed: villagerPerson=' + panelBp.villagerPerson + ' villagerPersonAccepted=' + panelBp.villagerPersonAccepted + ' scholarPerson=' + panelBp.scholarPerson + ' linkRaises=' + panelBp.linkRaises + ' linkAccepted=' + panelBp.linkAccepted + ' maxPerInitiator=' + panelBp.maxPerInitiator + ' maxPerInitiatorPerson=' + panelBp.maxPerInitiatorPerson + ' personPerInitiator=' + JSON.stringify(panelBp.personPerInitiator) + ' perInitiator=' + JSON.stringify(panelBp.perInitiator));
console.log('PANEL bond_proposed verdict: ' + (panelBp.villagerPerson >= 1 ? 'ANSWERED — ≥1 villager-initiated bond proposal in the wild' : 'STILL OPEN — 0 villager-initiated bond proposals in the wild panel'));
console.log('PANEL end bonds per seed: ' + JSON.stringify(allBondEnds.map(b => b.bonds)));
const initiatorRecorded = allBondEnds.some(b => b.sample && b.sample.val && /initiat|propos|from|by/i.test(b.sample.val));
console.log('PANEL bond initiator recorded by engine: ' + (initiatorRecorded ? 'YES (see samples above)' : 'NO — bond records carry no initiator field; NPC-initiated formation cannot be inferred from end bonds'));
// r220 (M2 RATE WATCH, r200 metric review): proposals per village-day lived.
// Watch only, no bar. Anchors: r195 160/488d = 0.328, r200 66/373d = 0.177.
const livedDays = seeds.reduce((n, s) => n + (s.gameDay || 0), 0);
console.log('PANEL M2 rate watch: proposals=' + panelBp.total + ' livedDays=' + livedDays + ' perVillageDay=' + proposalsPerVillageDay(panelBp.total, livedDays) + ' (r195 0.328, r200 0.177; watch only, no bar)');
console.log('PANEL plots: ' + allPlots.length + ' (late d30+: ' + latePlots.length + ')');
// r226 (M1 either-direction panel line, r220 metric review): a plot is
// grievance-linked if the target holds a grievance against the leader
// (gT->L > 0) OR the leader held a prior grievance against the target
// (the holderLeads set). The reasons bar on the arms line stays the
// binding judge; this line is informational.
const holderPlotIds = new Set(holderLeads.map(h => h.plot));
console.log('PANEL plots with grievanceTargetToLeader > 0: ' + allPlots.filter(p => (p.grievanceTargetToLeader || 0) > 0).length + ' | either-direction grievance-linked: ' + allPlots.filter(p => (p.grievanceTargetToLeader || 0) > 0 || holderPlotIds.has(p.id)).length + ' of ' + allPlots.length);
console.log('PANEL grievance-holder -> later leader cases: ' + holderLeads.length);
for (const h of holderLeads) console.log('  ' + JSON.stringify(h));
const allArms = seeds.flatMap(s => (s.armEvents || []).map(a => ({ ...a, seed: s.seed })));
const allSprings = seeds.flatMap(s => (s.springEvents || []).map(a => ({ ...a, seed: s.seed })));
console.log('PANEL arms: ' + allArms.length + ' (late d30+: ' + allArms.filter(a => a.day >= 30).length + ') grievanceTargetToLeader>0: ' + allArms.filter(a => (a.grievanceTargetToLeader || 0) > 0).length + ' grievance-linked at arming: ' + allArms.filter(a => (a.grievanceTargetToLeader || 0) > 0 || (a.accompliceMotives || []).some(m => (m.grievance || 0) > 0)).length + ' reasons grievance-linked: ' + allArms.filter(a => ((a.motiveAtArming || {}).reasons || []).indexOf('grievance') !== -1).length + '/' + allArms.length + ' (reasons bar is the binding judge)');
// r181 (M1-VENDETTA) vendetta cadence: the r180 watch item — same pair
// re-arming past 8-10 plots earns a design look at the grievance loop's
// cooling-off (not a knob). maxUnordered is the judged number.
const vend = tallyVendetta(allArms);
console.log('PANEL vendetta: maxUnordered=' + vend.maxUnordered + ' maxDirected=' + vend.maxDirected + ' topUnordered=' + JSON.stringify(vend.topUnordered) + ' topDirected=' + JSON.stringify(vend.topDirected));
for (const p of vend.pairsGte4) console.log('  VENDETTA pair=' + p.pair + ' arms=' + p.n + ' d' + p.firstDay + '-d' + p.lastDay + ' span=' + p.spanDays + 'd');
console.log('PANEL springs: ' + allSprings.length + ' outcomes: ' + JSON.stringify(count(allSprings, x => x.outcome || '?')));
console.log('PANEL escaped springs: ' + allSprings.filter(x => x.outcome === 'escaped').length);
console.log('PANEL expired plots: ' + seeds.reduce((n, s) => n + (s.expiredEvents || []).length, 0));
console.log('PANEL villages past d100: ' + seeds.filter(s => (s.gameDay || 0) >= 100).length + '/' + seeds.length);
// r141 M6 panel: gossip-position — naming-beat lines emitted while away.
// Verdict is on the emit-time *Away counts (the defect); plain counts show
// the debate is alive. The stranded-day plain counts are context only:
// a slice covers the previous day's parts, so at-Haven mid-day lines can
// sit on a stranded-flagged day — that is attribution, not a leak.
let m6StrandedDays = 0, m6Burst = 0, m6Settle = 0, m6Witness = 0, m6Tale = 0, m6BurstAway = 0, m6SettleAway = 0, m6WitnessAway = 0, m6TaleAway = 0, m6Kicked = 0, m6Settled = 0;
let m6BurstAwayGate = 0, m6SettleAwayGate = 0, m6WitnessAwayGate = 0, m6TaleAwayGate = 0;
for (const s of seeds) {
  for (const n of (s.nightlyNews || [])) {
    if (n.stranded) m6StrandedDays++;
    m6Burst += n.burst || 0; m6Settle += n.settle || 0; m6Witness += n.witness || 0; m6Tale += n.tale || 0;
    m6BurstAway += n.burstAway || 0; m6SettleAway += n.settleAway || 0; m6WitnessAway += n.witnessAway || 0; m6TaleAway += n.taleAway || 0;
    m6BurstAwayGate += n.burstAwayGate || 0; m6SettleAwayGate += n.settleAwayGate || 0; m6WitnessAwayGate += n.witnessAwayGate || 0; m6TaleAwayGate += n.taleAwayGate || 0;
  }
  for (const m of (s.namingEnd || [])) { if (m.namingKicked) m6Kicked++; if (m.villageName) m6Settled++; }
}
console.log('PANEL M6 haven-news: strandedDays=' + m6StrandedDays + ' deliveredAtHaven burst=' + m6Burst + ' settle=' + m6Settle + ' witness=' + m6Witness + ' tale=' + m6Tale + ' | emittedAway(strict on-tile) burst=' + m6BurstAway + ' settle=' + m6SettleAway + ' witness=' + m6WitnessAway + ' tale=' + m6TaleAway + ' | emittedAwayGate(radius-1) burst=' + m6BurstAwayGate + ' settle=' + m6SettleAwayGate + ' witness=' + m6WitnessAwayGate + ' tale=' + m6TaleAwayGate + ' debatesKicked=' + m6Kicked + ' namesSettled=' + m6Settled);
console.log('PANEL M6 verdict (RE-ALIGNED, gate definition): ' + (((m6BurstAwayGate + m6SettleAwayGate + m6WitnessAwayGate + m6TaleAwayGate) === 0 && m6Kicked >= 1) ? 'GO — no naming-beat line was emitted beyond radius-1 of Haven, debates alive' : 'NO-GO — see counts'));
console.log('PANEL M6 strict-definition note: strict on-tile away total=' + (m6BurstAway + m6SettleAway + m6WitnessAway + m6TaleAway) + ' — reported as the known metric/gate definition discrepancy, does NOT fail M6 this run (prereg).');
// r154 M4 panel: candidates + near-duplicate flags. The GO/NO-GO verdict is
// a human read of the printed candidates (bar: NPC wants something real,
// options engage or deflect it, ending resolves/plants/owes) — recorded in
// the run note with the quoted transcript. Flags are a reading list, not a
// count verdict: template-variant families (nonverbal nods, opener stems,
// teaching/landmark templates) flag by design. The read is for a same-beat
// flag in a goalFollow pool — the lead-pool fix holding means no such flag.
const m4TotalFlags = seeds.reduce((n, s) => n + ((s._m4 || {}).flags || []).length, 0);
const m4TotalTs = seeds.reduce((n, s) => n + ((s._m4 || {}).nTranscripts || 0), 0);
console.log('PANEL M4: transcripts=' + m4TotalTs + ' nearDupFlags=' + m4TotalFlags + ' candidatesPrinted=' + seeds.filter(s => (s._m4 || {}).best).length + '/' + seeds.length + ' — verdict in run note from the printed candidates above');
const m4SplitConv = seeds.reduce((n, s) => n + ((((s._m4 || {}).split || {}).conversational) || 0), 0);
const m4SplitInstr = seeds.reduce((n, s) => n + ((((s._m4 || {}).split || {}).instructional) || 0), 0);
const panelTaut = seeds.reduce((n, s) => n + ((((s._m4 || {}).taut || {}).count) || 0), 0);
console.log('PANEL RECAP-TAUT: count=' + panelTaut + ' (binding bar: 0) verdict: ' + (panelTaut === 0 ? 'GO' : 'NO-GO'));
console.log('PANEL M4-SPLIT: instructional=' + m4SplitInstr + ' conversational=' + m4SplitConv + ' (binding bar: conversational <= 12) verdict: ' + (m4SplitConv <= 12 ? 'GO' : 'NO-GO — see conversational flags above'));
const panelTrailDistinct = new Set(seeds.flatMap(s => Object.keys(((s._trail || {}).lines) || {}))).size;
const panelTrailMaxRec = seeds.reduce((m, s) => Math.max(m, ((s._trail || {}).maxRecurrence) || 0), 0);
const panelTrailPresses = seeds.reduce((n, s) => n + (((s._trail || {}).presses) || 0), 0);
console.log('PANEL TRAIL: presses=' + panelTrailPresses + ' distinct=' + panelTrailDistinct + ' maxRecurrencePerSeed=' + panelTrailMaxRec + ' (bars: distinct >= 6, max recurrence <= 4) verdict: ' + ((panelTrailDistinct >= 6 && panelTrailMaxRec <= 4) ? 'GO' : 'NO-GO — see counts'));
const panelOutAtt = seeds.reduce((n, s) => n + (((s._outing || {}).attempts) || 0), 0);
const panelOutKept = seeds.reduce((n, s) => n + (((s._outing || {}).kept) || 0), 0);
const panelOutKcal = seeds.reduce((n, s) => n + (((s._outing || {}).deliveredKcal) || 0), 0);
console.log('PANEL OUTING: attempts=' + panelOutAtt + ' kept=' + panelOutKept + ' deliveredKcal=' + panelOutKcal + ' conversion=' + (panelOutAtt ? (100 * panelOutKept / panelOutAtt).toFixed(1) + '%' : 'n/a') + ' (watch >= 25%)');
// r266 Arm A: panel-wide drop-reason rollup (diagnosis, not a bar).
const panelOutByOutcome = {};
for (const s of seeds) { const bo = (s._outing || {}).byOutcome || {}; for (const k of Object.keys(bo)) panelOutByOutcome[k] = (panelOutByOutcome[k] || 0) + bo[k]; }
console.log('PANEL OUTING OUTCOMES: ' + JSON.stringify(panelOutByOutcome));
// r337 Arm A: blocked-forage sub-classifier (r328 metric review: forage
// is the top outing blocker, 9 — attribute each to a named sub-reason
// from its recorded stages; 0 'other' is the binding bar).
function classifyBlockedForage(entry) {
  const st = entry.stages || [];
  const has = (name) => st.some(x => x.stage === name);
  if (has('forage-pack-full')) return 'pack-full';
  if (has('travel-out-combat')) return 'combat-on-travel-out';
  if (has('forage-candidates-empty')) return 'candidates-empty';
  const cands = st.find(x => x.stage === 'forage-candidates');
  if (cands && !(cands.cands || []).length) return 'candidates-empty';
  const ready = st.filter(x => x.stage === 'readiness-out');
  const together = st.filter(x => x.stage === 'forage-together');
  if (together.length) {
    const lines = together.map(x => String(x.line || '')).join(' ');
    if (/Nothing came of that press/.test(lines)) return 'nothing-came-of-press';
    if (/pack is full|Still full/.test(lines)) return 'pack-full';
    return 'forage-together-no-haul';
  }
  if (ready.length) {
    if (ready.every(x => x.reason === 'travel-did-not-arrive')) return 'travel-did-not-arrive';
    const reasons = [...new Set(ready.map(x => x.reason || x.action || '?'))];
    return 'readiness:' + reasons.join('|');
  }
  if (has('travel-out-error')) return 'travel-out-error';
  return 'other';
}
{
  const bf = [];
  for (const s of seeds) for (const e of (s.outingArm || [])) if (e.outcome === 'blocked-forage') bf.push({ seed: s.seed, day: e.day, vid: e.vid || e.name || '?', sub: classifyBlockedForage(e) });
  const bySub = count(bf, x => x.sub);
  console.log('PANEL BLOCKED-FORAGE: total=' + bf.length + ' bySub=' + JSON.stringify(bySub) + ' (binding bar: other=0) verdict: ' + ((bySub.other || 0) === 0 ? 'GO — every blocked-forage attributed' : 'NO-GO — unattributed blocked-forage'));
  for (const x of bf) console.log('  BLOCKED-FORAGE [' + x.seed + ' d' + x.day + ' ' + x.vid + '] ' + x.sub);
}
// r337 Arm B: resume-stub + invite tally (r297/r314 filing, watch-only).
// Shape-based over NPC transcript lines; samples printed for people check.
{
  const RESUME_RE = /never (did )?finish(ed)? talking about|want to pick it up|where it left off|pick up where we/i;
  const INVITE_RE = /want to come with|come with (us|me)|join us|come along/i;
  let resume = 0, invite = 0; const rSamples = [], iSamples = [];
  for (const s of seeds) for (const t of ((s.social || {}).transcripts || [])) for (const e of (t.transcript || [])) {
    if (e.who !== 'NPC' && e.who !== 'them') continue;
    const txt = String(e.text || '');
    if (RESUME_RE.test(txt)) { resume++; if (rSamples.length < 6) rSamples.push('[' + s.seed + ' ' + t.tag + '] ' + txt.slice(0, 160)); }
    if (INVITE_RE.test(txt)) { invite++; if (iSamples.length < 6) iSamples.push('[' + s.seed + ' ' + t.tag + '] ' + txt.slice(0, 160)); }
  }
  console.log('PANEL RESUME-INVITE (watch): resumeStubs=' + resume + ' inviteLines=' + invite);
  for (const x of rSamples) console.log('  RESUME ' + x);
  for (const x of iSamples) console.log('  INVITE ' + x);
}
// r337 Arm C: F5 seed-lifetime rollup (driver census fields; absent on
// pre-r337 corpora -> reported as no-data, never as zero lifetime).
{
  let entries = 0, withAge = 0, maxAge = 0, ageSum = 0, settledSeen = 0; const stateTotals = {};
  for (const s of seeds) {
    const fun = (s.f5reask || {}).funnel || {};
    for (const k of Object.keys(fun)) {
      const f = fun[k]; entries++;
      if (f.maxAge != null) { withAge++; ageSum += f.maxAge; if (f.maxAge > maxAge) maxAge = f.maxAge; }
      const ss = f.statesSeen || {};
      for (const st of Object.keys(ss)) stateTotals[st] = (stateTotals[st] || 0) + ss[st];
      if (Object.keys(ss).some(st => ['moot', 'thanked', 'acknowledged', 'fulfilled'].indexOf(st) !== -1)) settledSeen++;
    }
  }
  // r337 Arm D: F5-ALL settled servings across every pool (watch; F5W
// remains the binding read and is not re-scored). Pilot: never-mind 11,
// engageBeat 1, F5W pool 0 — settled favors serve, the re-ask pool is
// the unreachable one under driver policy.
{
  const pools = { neverMind: /Never mind .*we got it handled/, cameThrough: /You came through on/, handledReally: /It's handled\. Really/, alreadyHandled: /It's already handled/, f5w: null };
  const counts = { neverMind: 0, cameThrough: 0, handledReally: 0, alreadyHandled: 0 };
  let probes = 0;
  for (const s of seeds) for (const tr of ((s.social || {}).transcripts || [])) {
    if (tr.settledReask) probes++;
    for (const e of (tr.transcript || [])) {
      if (e.who !== 'NPC' && e.who !== 'them') continue;
      const txt = String(e.text || '');
      for (const k of Object.keys(counts)) if (pools[k].test(txt)) counts[k]++;
    }
  }
  console.log('PANEL F5-ALL settled servings (watch): ' + JSON.stringify(counts) + ' settledReaskProbes=' + probes);
}
console.log('PANEL F5-SEED-LIFETIME: funnelEntries=' + entries + ' withAge=' + withAge + ' maxAge=' + (withAge ? maxAge : 'no-data') + ' meanMaxAge=' + (withAge ? (ageSum / withAge).toFixed(2) : 'no-data') + ' settledWhileAlive=' + settledSeen + ' statesSeen=' + JSON.stringify(stateTotals));
}

// r277 Arm D PANTRY-DAWN panel rollup: the outing chain's want gate.
// If liveForageDawns is 0 panel-wide, the forage_help want never went
// live under competent play and the outing/TRAIL bars judge a gate that
// never opens — the verdict is about the gate, not the chain.
const panelPdDawns = seeds.reduce((n, s) => n + (((s._pantryDawn || {}).dawns) || 0), 0);
const panelPdMin = Math.min(...seeds.map(s => ((s._pantryDawn || {}).min) ?? Infinity).filter(v => v !== Infinity));
const panelPdMax = Math.max(...seeds.map(s => ((s._pantryDawn || {}).max) ?? -Infinity).filter(v => v !== -Infinity));
const panelPdLiveForage = seeds.reduce((n, s) => n + (((s._pantryDawn || {}).liveForageDawns) || 0), 0);
const panelPdLiveWater = seeds.reduce((n, s) => n + (((s._pantryDawn || {}).liveWaterDawns) || 0), 0);
const panelPdLedger = {};
for (const s of seeds) for (const [k, states] of Object.entries(((s._pantryDawn || {}).ledgerMax) || {})) {
  panelPdLedger[k] = panelPdLedger[k] || {};
  for (const [st, n] of Object.entries(states)) panelPdLedger[k][st] = Math.max(panelPdLedger[k][st] || 0, n);
}
console.log('PANEL PANTRY-DAWN: dawns=' + panelPdDawns + ' pantryPer min=' + (panelPdMin === Infinity ? 'n/a' : panelPdMin) + ' max=' + (panelPdMax === -Infinity ? 'n/a' : panelPdMax) + ' liveForageDawns=' + panelPdLiveForage + ' liveWaterDawns=' + panelPdLiveWater + ' ledgerMax=' + JSON.stringify(panelPdLedger) + ' (want gate: pantryPer < 4000)');
// r195 (M11) recap-empty panel tally: r181 anchor 19; bar >= 10 lands the job-B1 pool fix.
// r226 (r220 metric review): also as a share of the panel's conversations.
const m11Total = seeds.reduce((n, s) => n + ((s._m4 || {}).recapEmpty || 0), 0);
console.log('PANEL M11: recap-empty flags=' + m11Total + ' of ' + m4TotalFlags + ' near-dup flags (' + (m4TotalTs ? (100 * m11Total / m4TotalTs).toFixed(2) + '% of ' + m4TotalTs + ' conversations' : 'no conversations') + ') (r181 anchor 19; bar >= 10 lands the job-B1 pool fix)');
// r195 (M12) door-requirement panel tally: r189 anchor 86/143 flags,
// max 7 serves in one sitting. Bar: if any sitting shows >= 5 door
// serves AND the "I've told you three times now" reframe serves 2+ times
// in it (the r35 spend-out not firing under the r130 cycle), the job-B1
// spend-out fix lands (proven + confirm re-run on the worst seed).
const m12Total = seeds.reduce((n, s) => n + ((s._m4 || {}).doorReq || 0), 0);
const m12Worst = seeds.reduce((w, s) => {
  const d = (s._m4 || {}).doorServes || { max: 0 };
  return (d.max || 0) > (w.max || 0) ? { ...d, seed: s.seed } : w;
}, { max: 0 });
console.log('PANEL M12: door-req flags=' + m12Total + ' of ' + m4TotalFlags + ' near-dup flags (' + (m4TotalTs ? (100 * m12Total / m4TotalTs).toFixed(2) + '% of ' + m4TotalTs + ' conversations' : 'no conversations') + ') (r189 anchor 86/143) worstSitting=' + JSON.stringify(m12Worst));
// r220 (M12-NATIVE, r200 metric review): revised confirmation bar, counted
// natively — max "three times" serves per sitting <= 1, 0 sittings with 2+,
// >= 1 exit line served. Corpus anchors: r200 23/1/0/91, r195-confirm 0/65 exits.
const m12nTotal = seeds.reduce((n, s) => n + (((s._m4 || {}).threeTimes || {}).total || 0), 0);
const m12nMax = seeds.reduce((m, s) => Math.max(m, (((s._m4 || {}).threeTimes || {}).max || 0)), 0);
const m12nSittings2 = seeds.reduce((n, s) => n + (((s._m4 || {}).threeTimes || {}).sittings2plus || 0), 0);
const m12nExits = seeds.reduce((n, s) => n + (((s._m4 || {}).threeTimes || {}).exits || 0), 0);
console.log('PANEL M12-native: threeTimes total=' + m12nTotal + ' maxPerSitting=' + m12nMax + ' sittings2plus=' + m12nSittings2 + ' exits=' + m12nExits + ' (' + (m4TotalTs ? (100 * m12nTotal / m4TotalTs).toFixed(2) + '% of ' + m4TotalTs + ' conversations' : 'no conversations') + ') (revised bar: max<=1, 0 sittings 2+, exits>=1)');
// r226 (B5) funeral-mend panel rollup: lines across seeds + per-seed stats.
const panelFuneral = seeds.flatMap(s => (s.funeralLines || []).map(l => ({ ...l, seed: s.seed })));
console.log('PANEL B5 funeral: lines=' + panelFuneral.length + ' perSeed=' + JSON.stringify(seeds.map(s => ({ seed: s.seed, lines: (s.funeralLines || []).length, stats: s.funeralMendStats || null }))));
// r239 (B5) per-funeral panel split.
const panelMends = seeds.flatMap(s => (s.funeralMends || []).map(f => ({ ...f, seed: s.seed })));
console.log('PANEL B5 per-funeral: funerals=' + panelMends.length + ' full=' + panelMends.filter(f => f.full === true).length + ' partial=' + panelMends.filter(f => (f.mended || 0) > 0 && f.full !== true).length + ' none=' + panelMends.filter(f => (f.mended || 0) === 0).length);
// r239 (B6) panel want-resolution rollup: the direct
// stage-3-'deflected'-from-stage-0 count (bar 0 — stage 0 is not live).
const panelWr = seeds.flatMap(s => (s.wantResolutions || []).map(w => ({ ...w, seed: s.seed })));
const panelDefl0 = panelWr.filter(w => w.kind === 'deflect' && w.stageBefore === 0);
console.log('PANEL B6 want-resolutions: total=' + panelWr.length + ' deflectedFromStage0=' + panelDefl0.length + ' (bar: 0 — stage 0 is not live) byKind=' + JSON.stringify(count(panelWr, w => (w.wantId || '?') + ':' + (w.kind || '?'))));
for (const w of panelDefl0) console.log('  PANEL B6 DEFLECTED-FROM-STAGE0 seed=' + w.seed + ' d' + w.day + ' ' + w.vid + ' want=' + w.wantId + ' resolution=' + w.resolution);
console.log('PANEL B6 verdict: ' + (panelDefl0.length === 0 ? 'GO — no stage-3 deflected close from a stage-0 want' : 'NO-GO — see rows above'));
// r239 (F5) panel settled-favor rollup + (F6) dry-line panel count.
const panelF5 = { V1: 0, V2: 0, V3: 0, dry: 0 };
for (const s of seeds) { const f = s._f5 || {}; panelF5.V1 += f.V1 || 0; panelF5.V2 += f.V2 || 0; panelF5.V3 += f.V3 || 0; panelF5.dry += f.dry || 0; }
console.log('PANEL F5 settled-favor: V1=' + panelF5.V1 + ' V2=' + panelF5.V2 + ' V3=' + panelF5.V3 + ' total=' + (panelF5.V1 + panelF5.V2 + panelF5.V3) + ' perSeed=' + JSON.stringify(seeds.map(s => ({ seed: s.seed, v1: (s._f5 || {}).V1 || 0, v2: (s._f5 || {}).V2 || 0, v3: (s._f5 || {}).V3 || 0 }))));
// r266 Arm B: widened F5W panel rollup (both pools — the legacy cores above
// miss named-pool servings entirely).
const panelF5w = { V1: 0, V2: 0, V3: 0 };
for (const s of seeds) { const f = s._f5w || {}; panelF5w.V1 += f.V1 || 0; panelF5w.V2 += f.V2 || 0; panelF5w.V3 += f.V3 || 0; }
// r277 Arm D: F5W is the binding settled-favor read (total >= 1 — the path
// is proven to fire in the wild since r266). Legacy F5 is printed above
// for continuity only; it reads 0 by design (generic-pool cores).
const panelF5wTotal = panelF5w.V1 + panelF5w.V2 + panelF5w.V3;
console.log('PANEL F5W settled-favor (widened, both pools): V1=' + panelF5w.V1 + ' V2=' + panelF5w.V2 + ' V3=' + panelF5w.V3 + ' total=' + panelF5wTotal + ' perSeed=' + JSON.stringify(seeds.map(s => ({ seed: s.seed, v1: (s._f5w || {}).V1 || 0, v2: (s._f5w || {}).V2 || 0, v3: (s._f5w || {}).V3 || 0 }))) + ' (binding bar: total >= 1) verdict: ' + (panelF5wTotal >= 1 ? 'GO — settled favors serve in the wild' : 'NO-GO — no settled-favor serving'));
console.log('PANEL F6 dry-line: dryLines=' + panelF5.dry + ' (bar: 0 panel-wide) verdict: ' + (panelF5.dry === 0 ? 'GO — no dry servings' : 'NO-GO — see counts'));
// r266 Arm A: F5-REASK funnel rollup (diagnosis, not a bar). seedsOnSettled
// counts settled-seed sightings per day; the funnel counts are distinct
// (vid, favorId) seeds, settled-at-last-sight, and attempted.
const panelF5r = { scanned: 0, seedsAskFavor: 0, seedsOnSettled: 0, sittings: 0, wantWasAskFavor: 0, wantChoiceOffered: 0, reasks: 0, V1: 0, V2: 0, V3: 0, other: 0, dry: 0, attempts: [], funnelSeeds: 0, funnelSettled: 0, funnelAttempted: 0 };
for (const s of seeds) {
  const r = s.f5reask || {};
  panelF5r.scanned += r.scanned || 0;
  panelF5r.seedsAskFavor += r.seedsAskFavor || 0;
  panelF5r.seedsOnSettled += r.seedsOnSettled || 0;
  panelF5r.sittings += r.sittings || 0;
  panelF5r.wantWasAskFavor += r.wantWasAskFavor || 0;
  panelF5r.wantChoiceOffered += r.wantChoiceOffered || 0;
  panelF5r.reasks += r.reasks || 0;
  panelF5r.V1 += (r.variants || {}).V1 || 0; panelF5r.V2 += (r.variants || {}).V2 || 0; panelF5r.V3 += (r.variants || {}).V3 || 0; panelF5r.other += (r.variants || {}).other || 0;
  panelF5r.dry += r.dry || 0;
  for (const a of (r.attempts || [])) panelF5r.attempts.push({ seed: s.seed, ...a });
  const fun = r.funnel || {};
  for (const k of Object.keys(fun)) { panelF5r.funnelSeeds++; if (['moot', 'thanked', 'acknowledged', 'fulfilled'].indexOf(fun[k].lastState) !== -1) panelF5r.funnelSettled++; if (fun[k].attempted) panelF5r.funnelAttempted++; }
}
console.log('PANEL F5-REASK funnel: scanned=' + panelF5r.scanned + ' askFavorSeeds=' + panelF5r.seedsAskFavor + ' (distinct ' + panelF5r.funnelSeeds + ', settled-at-last-sight ' + panelF5r.funnelSettled + ', attempted ' + panelF5r.funnelAttempted + ') seedsOnSettled=' + panelF5r.seedsOnSettled + ' sittings=' + panelF5r.sittings + ' wantWasAskFavor=' + panelF5r.wantWasAskFavor + ' wantChoiceOffered=' + panelF5r.wantChoiceOffered + ' reasks=' + panelF5r.reasks + ' variants V1=' + panelF5r.V1 + ' V2=' + panelF5r.V2 + ' V3=' + panelF5r.V3 + ' other=' + panelF5r.other + ' dry=' + panelF5r.dry);
for (const a of panelF5r.attempts) console.log('  F5-REASK [' + a.seed + ' d' + a.day + ' ' + a.vid + ' ' + (a.favorState || '?') + ' want=' + (a.wantId || '?') + ' choice=' + (a.choicePressed || 'none') + ' variant=' + (a.variant || 'none') + (a.dry ? ' DRY' : '') + '] ' + String(a.served || a.note || '').slice(0, 160));
// r154 (C) goal-thread react surfacing: offered-id tally across all
// transcripts + longest consecutive continuer-press run.
const allTs = seeds.flatMap(s => ((s.social || {}).transcripts || []));
const off = tallyOffered(allTs);
console.log('PANEL goal-thread offers: moreOffered=' + off.moreOffers + ' reactOffered=' + off.reactOffers + ' (agree=' + (off.counts.agree || 0) + ' joke=' + (off.counts.joke || 0) + ' silence=' + (off.counts.silence || 0) + ') followGoalOffered=' + off.goalFollowOffers + ' longestContinuerRun=' + off.longestMoreRun);
// r154 (B) panel counter rollup + M8 verdict (job B). Re-raise check,
// ALIGNED r181 (B2): a re-raise is a BLOCKED proposeLink call
// (pendingBefore === true, result 'counter') to the same target AFTER a
// link-forming settle — the same counter looping. A FRESH proposeLink
// (pendingBefore === false) after a settle is a fresh re-link (the old
// link dissolved; proposeLink's own guard proves it — it stages a NEW
// counter instead of refusing as already-linked), reported separately
// and NOT counted as a re-raise. (r167's analyzer counted ANY link-kind
// bond_proposed record after a settle — Sofia 43304 d70/d72 were fresh
// re-links, not a loop. Unknown-pending raises are listed separately
// and flagged, never silently counted either way.)
const panelCs = summarizeCounters(
  seeds.flatMap(s => s.proposeCalls || []),
  seeds.flatMap(s => s.counterSettles || []),
  seeds.flatMap(s => s.counterAnswers || []),
  null);
let reRaisesAfterSettle = [];
let freshReLinksAfterSettle = [];
let unknownReLinksAfterSettle = [];
for (const s of seeds) {
  for (const st of (s.counterSettles || [])) {
    if (st.linkFormed !== true) continue;
    for (const c of (s.proposeCalls || [])) {
      if ((c.method || 'proposeLink') !== 'proposeLink') continue;
      if (String(c.targetId) !== String(st.targetId)) continue;
      if ((c.day || 0) <= (st.day || 0)) continue;
      if (String(c.result || '') !== '"counter"') continue;
      const row = { seed: s.seed, settleDay: st.day, target: st.targetId, raiseDay: c.day, pendingBefore: c.pendingBefore };
      if (c.pendingBefore === true) reRaisesAfterSettle.push(row);
      else if (c.pendingBefore === false) freshReLinksAfterSettle.push(row);
      else unknownReLinksAfterSettle.push(row);
    }
  }
}
console.log('PANEL COUNTER: proposeLink=' + panelCs.proposeLinkCalls + ' counter=' + panelCs.proposeLinkCounter + ' fresh=' + panelCs.freshCalls + ' freshCounter=' + panelCs.freshCounter + ' blocked=' + panelCs.blockedCalls + ' blockedCounter=' + panelCs.blockedCounter + ' settles=' + panelCs.settles + ' linkFormed=' + panelCs.settlesLinkFormed + ' failed=' + panelCs.settlesLinkFailed + ' pendingCounterEnd=' + JSON.stringify(seeds.map(s => s.pendingCounterEnd || null)));
console.log('PANEL COUNTER re-raises after a link-forming settle (BLOCKED): ' + reRaisesAfterSettle.length + ' ' + JSON.stringify(reRaisesAfterSettle));
console.log('PANEL COUNTER fresh re-links after a link-forming settle: ' + freshReLinksAfterSettle.length + ' ' + JSON.stringify(freshReLinksAfterSettle));
if (unknownReLinksAfterSettle.length) console.log('PANEL COUNTER unknown-pending raises after a link-forming settle (INVESTIGATE — not counted either way): ' + unknownReLinksAfterSettle.length + ' ' + JSON.stringify(unknownReLinksAfterSettle));
console.log('PANEL M8 verdict: ' + (panelCs.settles === 0 ? 'NO COUNTER STAGED — vacuous (no link counter ever appeared in the panel)' : (panelCs.settlesLinkFormed >= 1 && reRaisesAfterSettle.length === 0 ? 'SETTLED — ≥1 link formed via a driver settle, no BLOCKED re-raise after it' : (panelCs.settlesLinkFormed >= 1 ? 'PARTIAL — links formed via settle but BLOCKED re-raises continued after one' : 'LOOP-PERSISTS — settles fired but no link formed'))));
// r181 (B1) panel double-confession tally. Sitting numbers are
// run-global (the driver's sittingSeq is module-level and monotonic
// across seeds in one process), so panel grouping by sitting is safe.
const panelCf = tallyConfessions(seeds.flatMap(s => s.confrontEvents || []));
console.log('PANEL CONFESS: total=' + panelCf.total + ' confessed=' + panelCf.confessed + ' byOutcome=' + JSON.stringify(panelCf.byOutcome) + ' sittingsWithConfession=' + panelCf.sittingsWithConfession + ' singleSittings=' + panelCf.singleSittings + ' doubleSittings=' + panelCf.doubleSittings + ' outsideSittingConfessed=' + panelCf.outsideSittingConfessed);
for (const d of panelCf.doubles) console.log('  PANEL CONFESS DOUBLE ' + JSON.stringify(d));
// r181 (C2) furniture-filtered re-offer: the raw panelMax is dominated
// by structural ids (leave/silence offered every turn); the filtered max
// is the meaningful signal (the doubt-probe wart lives there).
const panelRe = tallyReoffers(allTs);
console.log('PANEL RE-OFFER: conversations=' + panelRe.nConversations + ' withReoffer=' + panelRe.rows.length + ' panelMax=' + panelRe.panelMax + ' panelMaxFurnitureFree=' + panelRe.panelMaxFurnitureFree);
for (const r of panelRe.rows.slice(0, 12)) console.log('  RE-OFFER [' + r.tag + ' ' + r.vid + '] max=' + r.maxReoffer + ' id=' + r.id + ' maxFF=' + r.maxReofferFurnitureFree + ' idFF=' + r.idFurnitureFree + ' perId=' + JSON.stringify(r.perId));
const panelDrop = tallyDroppedThreads(allTs);
console.log('PANEL DROPPED-THREAD: conversations=' + panelDrop.nConversations + ' drops=' + panelDrop.nDrops);
for (const r of panelDrop.rows) {
  console.log('  DROP [' + r.tag + ' ' + r.vid + '] :: ' + r.dropLine);
  for (const c of r.context) console.log('    ctx ' + c);
  if (r.nextSitting) { console.log('    next sitting [' + r.nextSitting.tag + ' turns=' + r.nextSitting.turns + ']:'); for (const o of r.nextSitting.opening) console.log('      ' + o); }
  else console.log('    next sitting: NONE (no later conversation with this villager in the seed)');
}
// r154 (C) panel recap rollup + M9 verdict (job C).
const panelRc = tallyRecap(allTs);
console.log('PANEL RECAP: maxPresses=' + panelRc.maxRecapPresses + ' totalPresses=' + panelRc.totalPresses + ' offeredAfterCap=' + panelRc.offeredAfterCap + ' capFailures=' + panelRc.capFailures.length);
console.log('PANEL M9 verdict: ' + (panelRc.capFailures.length === 0 && panelRc.offeredAfterCap === 0 ? 'HOLDS — recap cap fires in the wild' : 'FAILS — see cap failures / offered-after-cap above'));
// r181 (C3) NARR near-dup scan + M10 coach-variation verdict (job B).
// The scan runs the same rules as the NPC pass over NARR lines only;
// a verbatim repeat of one coach text inside one transcript is the
// M10 failure (the pool fix not holding in the wild). Reported
// separately — it does NOT fail M7.
// r181 (M10 split, r179 metric review): coach-verbatim and
// face-verbatim are reported separately; M10 judges coach lines only.
// The face count is the r179 face-guard re-confirmation (FACE verdict).
const panelNarr = tallyNarrDup(allTs);
console.log('PANEL NARR-DUP: conversations=' + panelNarr.nConversations + ' verbatimRepeats=' + panelNarr.nVerbatimRepeats + ' coachVerbatim=' + panelNarr.nVerbatimRepeatsCoach + ' faceVerbatim=' + panelNarr.nVerbatimRepeatsFace + ' panelMaxSameNarr=' + panelNarr.panelMaxSameNarr + ' nearDupFlags=' + panelNarr.nNearDupFlags);
for (const r of panelNarr.rows.slice(0, 12)) console.log('  NARR-DUP [' + r.tag + ' ' + r.vid + '] ' + r.kind + (r.cls ? ' [' + r.cls + ']' : '') + (r.count ? ' x' + r.count : '') + ' :: ' + (r.text || ((r.a || '') + ' || ' + (r.b || ''))).slice(0, 220));
console.log('PANEL M10 verdict: ' + (panelNarr.nVerbatimRepeatsCoach === 0 ? 'HOLDS — no NARR coach line repeats verbatim inside one sitting' : 'FAILS — see verbatim coach repeats above (pool fix did not hold in the wild)'));
console.log('PANEL FACE verdict: ' + (panelNarr.nVerbatimRepeatsFace === 0 ? 'HOLDS — no accuseFace line repeats verbatim inside one sitting (r179 face guard holds)' : 'FAILS — see verbatim face repeats above (r179 face guard did not hold in the wild)'));
// r181 (C1) panel scattering summary — the r159 42703 question.
const scattered = seeds.filter(s => (s.scatteringEnd || {}).scattered === true);
console.log('PANEL SCATTERING: villages ended scattered=' + scattered.length + '/' + seeds.length + ' ' + JSON.stringify(scattered.map(s => ({ seed: s.seed, day: s.gameDay, hungryDays: (s.scatteringEnd || {}).hungryDays, aliveEnd: (s.scatteringEnd || {}).aliveEnd, endReason: (s.scatteringEnd || {}).endReason }))));

// r328 DOOR-DILUTION (binding): the per-raw-line reframe counter (r297)
// fragmented the escalation rung across the 4 variants of one door-block
// pool — a sitting could serve "As I said — <variant>" four times and
// never climb. Signature: within one sitting, the same reframe rung
// prefix served >=2 times on variants of the SAME door pool
// (favorblock: them/their; favorpartner: your partner). Per-reasonKey
// counting makes each rung serve at most once per pool per sitting.
// Bar: 0 dilution sittings panel-wide.
{
  const RUNGS = ['As I said — ', 'Like I said — ', 'Still the same thing — '];
  const poolOf = (text) => {
    if (/your partner/.test(text) && /Haven door/.test(text)) return 'favorpartner';
    if (/(next to them|beside them|their side of the Haven door)/.test(text)) return 'favorblock';
    // r345 Q3: the first-person door pool (convo-wants.js "Move next to
    // me, on the same side of the Haven door…", "Get to my side…") was
    // invisible to the r328 regex — serves read 0 for three panels while
    // actually serving 62 pilot / 48 confirm. Same dilution signature.
    if (/(next to me|beside me|my side of the Haven door)/.test(text) && /Haven door/.test(text)) return 'favorblock-me';
    return null;
  };
  let dilutionSittings = 0, doorReframeServes = 0;
  const dilutionRows = [];
  for (const s of seeds) {
    for (const t of ((s.social || {}).transcripts || [])) {
      const counts = {};
      for (const e of (t.transcript || [])) {
        const text = String((e && e.text) || '');
        const rung = RUNGS.find(r => text.indexOf(r) === 0);
        if (!rung) continue;
        const pool = poolOf(text.slice(rung.length));
        if (!pool) continue;
        doorReframeServes++;
        const k = pool + '|' + rung;
        counts[k] = (counts[k] || 0) + 1;
      }
      const bad = Object.entries(counts).filter(([, n]) => n >= 2);
      if (bad.length) { dilutionSittings++; dilutionRows.push({ seed: s.seed, tag: t.tag, vid: t.vid, bad }); }
    }
  }
  console.log('PANEL DOOR-DILUTION: dilutionSittings=' + dilutionSittings + ' doorReframeServes=' + doorReframeServes + ' (bar: 0 dilution sittings)');
  for (const r of dilutionRows.slice(0, 12)) console.log('  DILUTION [seed ' + r.seed + ' ' + r.tag + ' ' + r.vid + '] ' + JSON.stringify(r.bad));
}

// r345 Arm E: resume-mismatch classifier (Q2, binding: confirm 0).
// Validated pre-panel on r337 corpus (pilot 2/60, confirm 1/53).
{
  const RESUME_RE2 = /never (did )?finish(ed)? talking about/i;
  const SETTLED_RE = /Never mind .*we got it handled|taken care of, i swear|it's handled|already handled|came through on|Finished\. Thank you for checking/i;
  const LABEL_KIND = { 'that food share': 'food_share', 'that foraging help': 'forage_help', 'that sickness help': 'sick_help', 'that wound care': 'heal_help', 'that water haul': 'water_haul', 'that watch shift': 'watch_shift', 'that night together': 'stay_close', 'that snare mending': 'snare_mend' };
  const KIND_RE = [['water_haul', /water|creek|haul/i], ['forage_help', /forag/i], ['food_share', /food|eat|hungry|meal/i], ['heal_help', /wound|bleed|bandage/i], ['sick_help', /sick|fever|ill/i], ['watch_shift', /watch/i], ['snare_mend', /snare/i], ['stay_close', /night|stay close/i]];
  let resume = 0, quoted = 0, settledQ = 0, mismatch = 0, sameKind = 0, unknownKind = 0;
  const rows = [];
  for (const s of seeds) for (const t of ((s.social || {}).transcripts || [])) for (const e of (t.transcript || [])) {
    if (e.who !== 'NPC' && e.who !== 'them') continue;
    const txt = String(e.text || '');
    if (!RESUME_RE2.test(txt)) continue;
    resume++;
    const lm = txt.match(/talking about (.+?) —/);
    const label = lm ? lm[1].trim() : null;
    const qm = txt.match(/'([^']{8,})'/);
    if (!qm) continue;
    quoted++;
    const snip = qm[1];
    if (!SETTLED_RE.test(snip)) continue;
    settledQ++;
    const lk = LABEL_KIND[label] || null;
    const sk = (KIND_RE.find(([, re]) => re.test(snip)) || [])[0] || null;
    if (lk && sk && lk === sk) sameKind++;
    else if (!lk || (sk && lk !== sk)) { mismatch++; rows.push({ seed: s.seed, tag: t.tag, label, lk, sk, txt: txt.slice(0, 220) }); }
    else unknownKind++;
  }
  console.log('PANEL RESUME-MISMATCH: resume=' + resume + ' quoted=' + quoted + ' settledQuotes=' + settledQ + ' mismatch=' + mismatch + ' sameKindSettled=' + sameKind + ' unknownKind=' + unknownKind + ' rate=' + (resume ? (100 * mismatch / resume).toFixed(1) + '%' : 'n/a') + ' (binding bar: confirm mismatch=0) verdict: ' + (mismatch === 0 ? 'GO' : 'NO-GO — mismatched settled quote in resume'));
  for (const r of rows) console.log('  RESUME-MISMATCH ' + JSON.stringify(r));
  // r345 convergence context (ordinary; absent on pre-r345 corpora).
  const conv = seeds.map(s => ({ seed: s.seed, ...(s.convergenceEnd || { noData: true }) }));
  console.log('PANEL CONVERGENCE-CONTEXT (ordinary): ' + JSON.stringify(conv));
  const nat = conv.filter(c => c.nationalLive || c.nationalDay).length;
  const full = conv.filter(c => c.tableDone).length;
  console.log('PANEL CONVERGENCE: nationalEver=' + nat + '/' + seeds.length + ' tableDone=' + full + '/' + seeds.length + ' (context only, social driver policy)');
}

// r353 Arm F (watches, pure-read): invite-template verbatim repeats across
// distinct villagers; double-goodbye (finished farewell then a later NPC
// closer after a YOU line — Steve-call family, count only); confession
// serves (confront 'confessed' + identity-confession lines).
{
  const INVITE_RE2 = /want to come with|come with (us|me)|join us|come along/i;
  const byText = new Map(); let inviteNpc = 0;
  for (const s of seeds) for (const t of ((s.social || {}).transcripts || [])) for (const e of (t.transcript || [])) {
    if (e.who !== 'NPC' && e.who !== 'them') continue;
    const txt = String(e.text || '').trim();
    if (!INVITE_RE2.test(txt)) continue;
    inviteNpc++;
    // r353: template-normalized key — slot-filled place clause collapsed,
    // so the stores/treeline skeleton counts across villagers (r345 nit:
    // exact-verbatim was 0, skeleton repeated 9x).
    const key = txt.replace(/I know [^—]+—/, 'I know <place> —');
    if (!byText.has(key)) byText.set(key, new Set());
    byText.get(key).add(s.seed + ':' + (t.vid || '?'));
  }
  const repeated = [...byText.entries()].filter(([, v]) => v.size >= 2);
  const repeatLines = repeated.reduce((n, [, v]) => n + v.size, 0);
  console.log('PANEL INVITE-TEMPLATE (watch): npcInviteLines=' + inviteNpc + ' distinctTexts=' + byText.size + ' verbatimAcrossVillagers groups=' + repeated.length + ' villagerServesInRepeatedGroups=' + repeatLines);
  for (const [txt, v] of repeated.slice(0, 6)) console.log('  INVITE-REPEAT x' + v.size + ' ' + [...v].join(',') + ' :: ' + txt.slice(0, 180));

  const FINISHED_RE = /scene\. Good talk|This was good|Good talking|good talk\.|That's the whole goodbye/i;
  const CLOSER_RE = /Take care|See you around|Right\. Well|Go on, then|This was good|Good talking|good talk|I should (go|get back)|Alright — I should/i;
  let dg = 0, finished = 0; const dgRows = [];
  for (const s of seeds) for (const t of ((s.social || {}).transcripts || [])) {
    const tr = t.transcript || [];
    let finIdx = -1, youAfter = false;
    for (let i = 0; i < tr.length; i++) {
      const e = tr[i], txt = String(e.text || '');
      if (finIdx >= 0 && e.who === 'YOU') youAfter = true;
      if ((e.who === 'NPC' || e.who === 'them') && finIdx < 0 && FINISHED_RE.test(txt) && !/never (did )?finish(ed)? talking about/i.test(txt)) { finIdx = i; finished++; }
      else if (finIdx >= 0 && youAfter && (e.who === 'NPC' || e.who === 'them') && CLOSER_RE.test(txt)) {
        dg++; dgRows.push({ seed: s.seed, tag: t.tag, vid: t.vid, first: String(tr[finIdx].text).slice(0, 120), second: txt.slice(0, 120) }); break;
      }
    }
  }
  console.log('PANEL DOUBLE-GOODBYE (watch, Steve-call): finishedFarewellSittings=' + finished + ' doubleGoodbye=' + dg);
  for (const r of dgRows.slice(0, 8)) console.log('  DOUBLE-GOODBYE ' + JSON.stringify(r));

  let identity = 0; const idRows = [];
  for (const s of seeds) for (const t of ((s.social || {}).transcripts || [])) for (const e of (t.transcript || [])) {
    if (e.who !== 'NPC' && e.who !== 'them') continue;
    if (/I'm not from .+\. I'm from /i.test(String(e.text || ''))) { identity++; idRows.push('[' + s.seed + ' ' + t.tag + ' ' + t.vid + '] ' + String(e.text).slice(0, 160)); }
  }
  console.log('PANEL CONFESSION-SERVES (watch): confrontConfessed=' + panelCf.confessed + ' identityConfessionLines=' + identity + ' (supply context; priority/rate is Steve-call, not fixed here)');
  for (const r of idRows.slice(0, 6)) console.log('  IDENTITY-CONFESSION ' + r);
}

// r363 Arm G: RESUME-WINDDOWN classifier (binding 0 both panels, r353
// metric review). Resume opener quoting a winddown/finished-farewell
// snippet as the unfinished topic's memory — the r353 defect
// (34/181 resumes) fixed in convoSnippetIsRealBeat. Shapes mirror
// the fix's anchored regexes exactly, applied to the quoted snippet.
{
  const RESUME_RE3 = /never (did )?finish(ed)? talking about/i;
  const WINDDOWN_RE = /^(alright — |anyway — |right — |well — )?i should (go|get back)\b/i;
  const FAREWELL_RE = /^(and\.\.\. scene\.|this was good\b|good talking\b|take care\b|see you around\b|that'?s the whole goodbye\b)/i;
  let resume = 0, quoted = 0, winddown = 0;
  const rows = [];
  for (const s of seeds) for (const t of ((s.social || {}).transcripts || [])) for (const e of (t.transcript || [])) {
    if (e.who !== 'NPC' && e.who !== 'them') continue;
    const txt = String(e.text || '');
    if (!RESUME_RE3.test(txt)) continue;
    resume++;
    const qm = txt.match(/'([^']{8,})'/);
    if (!qm) continue;
    quoted++;
    const snip = qm[1].replace(/^["'“”\s]+|["'“”\s.,!?;:—-]+$/g, '').trim();
    if (WINDDOWN_RE.test(snip) || FAREWELL_RE.test(snip)) {
      winddown++;
      rows.push({ seed: s.seed, tag: t.tag, vid: t.vid, snip: snip.slice(0, 100), txt: txt.slice(0, 200) });
    }
  }
  console.log('PANEL RESUME-WINDDOWN: resume=' + resume + ' quoted=' + quoted + ' winddownQuotes=' + winddown + ' rate=' + (resume ? (100 * winddown / resume).toFixed(1) + '%' : 'n/a') + ' (binding bar: 0 both panels) verdict: ' + (winddown === 0 ? 'GO' : 'NO-GO — winddown quoted as resume memory'));
  for (const r of rows.slice(0, 12)) console.log('  RESUME-WINDDOWN ' + JSON.stringify(r));
}
