#!/usr/bin/env node
'use strict';
// Proof: the favor-requirements reframe rung is shared across lines
// (journey-social-life r297, Arm B; the r283 M12 NO-GO — max 2 / 1
// sitting 2+).
//
// THE DEFECT (r283 corpus, seed 45853, amina_diallo, D-talk-request, 10
// turns — re-read this run; the r283 note misdescribed it as a recap
// press): the driver pressed dlg:favor_requirements 6x — the NPC
// escalated honestly to "I've told you three times now" + circles —
// then pressed dlg:favor_action 3x on a picked-clean patch, whose
// SECOND press served "I've told you three times now — Nothing came of
// that press." The player had heard that line ZERO times in the sitting.
// Root cause: `_favorReqReframes` in src/js/convo-dialogue.js is ONE
// shared counter per sitting — the reframe rung counts repeats of ANY
// blocked line — while `_favorReqSaid` persists across sittings. A line
// first re-served in a sitting inherits the rung another line earned.
//
// THE FIX (r297 Arm B): the reframe counter is per-raw-line
// (`c._favorReqReframesByLine[rawReq]`). Same-line sequences escalate
// exactly as today (r21/r35/r195/r262 design preserved); a different
// line's first repeat serves "As I said — ...".
//
// PROOF SHAPE (contract-test scene): a forage_help favor with a live
// run. Phase 1: partner inside, scholar outside — the door line A is
// one fixed line, pressed 5x (raw, As, Like, Still, three-times — the
// intended ladder, kept). Phase 2: scholar steps inside, so the block
// becomes line B ("...nothing to bring home yet..."), pressed 2x.
// Fixed: the sitting holds exactly ONE "three times now" line and the
// 2nd B press serves "As I said — B". Unfixed: the 2nd B press serves
// "I've told you three times now — B" (a second three-times in one
// sitting — the r283 wild shape).
// Usage: node scripts/test-journey-social-life-r297-reframe-perline-20261128.js
const K = require('./godpath/lib');
const P = require('./lib/conversation-playtest');
const T = K.reporter('journey-social-life-r297-reframe-perline');

const THREE_TIMES = 'three times now';

(async () => {
  const G = await K.load({ seed: 297200 });

  T.section('1. Two blocked lines in one sitting — the second line starts its own ladder');
  K.newRun(G);
  const v = G.state.village, s = G.state.scholar;
  const vid = v.roster.find(id => id !== G.villagerId && !G.getPerson(id).dead);
  T.ok('picked a test villager', !!vid, 'vid=' + vid);
  G.map.px = v.px ?? 4; G.map.py = v.py ?? 4;
  s.mx = 4; s.my = 4; s.insideHaven = false;
  v.nodePos = { ...v.nodePos, [vid]: { nx: G.map.px, ny: G.map.py } };
  v.positions = { ...v.positions, [vid]: { mx: 4, my: 5 } };
  v.npcInside = { ...v.npcInside, [vid]: true }; // partner inside, scholar outside: door block
  v.away = {};
  v.promises = {};
  const favor = G.convoBuildFavor(vid, { kind: 'forage_help', hunger: 90, health: 40, severity: 2, water: 0 });
  G.convoStoreFavor(favor);
  favor.state = 'promised';
  favor.forageRun = {
    bearer: G.villagerId, startedDay: s.day || 0,
    playerHaul: [], partnerHaul: [], forageCount: 0,
    talked: false, talkCount: 0, returned: false, deliveredKcal: 0,
  };
  G.convoPlantSeed(vid, { wantId: 'ask_favor', favorId: favor.id, note: favor.short });
  const selected = G.convoSelectWant(vid);
  G.startConvo(vid);
  const c = G.convoGet(vid);
  c.want = { id: 'ask_favor', def: selected.def, stage: 2, favor };
  c.thread = 'want'; c.pendingQ = null; c.genericQ = null; c.reactiveQ = null;
  c.windingDown = false; c.choosingSubject = false;
  c.budget = 99; // 7 requirements presses in one sitting
  try { G.sayLine(vid, favor.line, { diegeticAct: true }); } catch (e) {}
  c.replyMenu = null;

  const lines = [];
  const pressReq = (label) => {
    const r = P.choose(G, vid, 'dlg:favor_requirements');
    const line = r && r.line ? String(r.line) : null;
    T.ok(label + ' reaches a reply', !!line, (line || '(none)').slice(0, 160));
    if (line) lines.push(line);
    return line;
  };
  // Phase 1: the door line A, 5x — the intended ladder.
  for (let i = 1; i <= 5; i++) pressReq('door line press ' + i);
  T.ok('phase 1 press 1 serves the raw door line', !!lines[0] && lines[0].indexOf('inside the Haven hall') !== -1, (lines[0] || '(none)').slice(0, 120));
  T.ok('phase 1 press 5 serves the honest three-times escalation for line A', !!lines[4] && lines[4].indexOf(THREE_TIMES) !== -1, (lines[4] || '(none)').slice(0, 120));
  // Phase 2: scholar steps inside — the block becomes line B.
  s.insideHaven = true;
  const b1 = pressReq('line B press 1');
  T.ok('phase 2 press 1 serves the new block line raw', !!b1 && b1.indexOf('nothing from this outing to bring home yet') !== -1, (b1 || '(none)').slice(0, 160));
  const b2 = pressReq('line B press 2');
  T.ok('phase 2 press 2 does NOT claim three times (heard once this sitting)', !!b2 && b2.indexOf(THREE_TIMES) === -1, (b2 || '(none)').slice(0, 160));
  T.ok('phase 2 press 2 starts line B at the first rung ("As I said")', !!b2 && b2.indexOf('As I said') === 0, (b2 || '(none)').slice(0, 160));
  const n3 = lines.filter(l => l.indexOf(THREE_TIMES) !== -1).length;
  T.ok('the sitting holds exactly ONE three-times line (line A only)', n3 === 1, 'n3=' + n3);
  try { G.endConvo(vid, 'left'); } catch (e) {}

  T.section('2. Control — one line pressed 5x still climbs the full ladder (r21/r35 design kept)');
  K.newRun(G);
  const v2 = G.state.village, s2 = G.state.scholar;
  const vid2 = v2.roster.find(id => id !== G.villagerId && !G.getPerson(id).dead);
  G.map.px = v2.px ?? 4; G.map.py = v2.py ?? 4;
  s2.mx = 4; s2.my = 4; s2.insideHaven = false;
  v2.nodePos = { ...v2.nodePos, [vid2]: { nx: G.map.px, ny: G.map.py } };
  v2.positions = { ...v2.positions, [vid2]: { mx: 4, my: 5 } };
  v2.npcInside = { ...v2.npcInside, [vid2]: true };
  v2.away = {};
  v2.promises = {};
  const favor2 = G.convoBuildFavor(vid2, { kind: 'forage_help', hunger: 90, health: 40, severity: 2, water: 0 });
  G.convoStoreFavor(favor2);
  favor2.state = 'promised';
  favor2.forageRun = {
    bearer: G.villagerId, startedDay: s2.day || 0,
    playerHaul: [], partnerHaul: [], forageCount: 0,
    talked: false, talkCount: 0, returned: false, deliveredKcal: 0,
  };
  G.convoPlantSeed(vid2, { wantId: 'ask_favor', favorId: favor2.id, note: favor2.short });
  const selected2 = G.convoSelectWant(vid2);
  G.startConvo(vid2);
  const c2 = G.convoGet(vid2);
  c2.want = { id: 'ask_favor', def: selected2.def, stage: 2, favor: favor2 };
  c2.thread = 'want'; c2.pendingQ = null; c2.genericQ = null; c2.reactiveQ = null;
  c2.windingDown = false; c2.choosingSubject = false;
  c2.budget = 99;
  try { G.sayLine(vid2, favor2.line, { diegeticAct: true }); } catch (e) {}
  c2.replyMenu = null;
  const lines2 = [];
  for (let i = 1; i <= 5; i++) {
    const r = P.choose(G, vid2, 'dlg:favor_requirements');
    if (r && r.line) lines2.push(String(r.line));
  }
  T.ok('control: 5 presses serve 5 lines', lines2.length === 5, 'n=' + lines2.length);
  T.ok('control: press 2 reframes ("As I said")', !!lines2[1] && lines2[1].indexOf('As I said') === 0, (lines2[1] || '(none)').slice(0, 120));
  T.ok('control: press 5 escalates to three-times', !!lines2[4] && lines2[4].indexOf(THREE_TIMES) !== -1, (lines2[4] || '(none)').slice(0, 120));
  try { G.endConvo(vid2, 'left'); } catch (e) {}

  T.done();
})().catch(e => { console.error('HARNESS ERROR', e); process.exit(1); });
