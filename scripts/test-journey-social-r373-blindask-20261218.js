#!/usr/bin/env node
// test-journey-social-r373-blindask-20261218.js — Lane B r373 F6 fix proof.
//
// WILD (pilot seed 270103 d29, gen_gxuhnd2): bridge beat, then goon revealed
// a held ask beat (q_hope) whose question text was ledger-blocked. The goon
// substituted the unfinished stub ("the big questions — we hadn't finished.
// Give me a second.") but pendingQ stayed hung, so the menu offered q_hope
// answers to a question never spoken. The player answered; the specific
// react was blocked, the single generic fallback "Huh. Okay." was blocked
// too and unchecked, and sayLine dry-replaced it: "...Sorry, lost my train
// of thought." (F6 dry=1, pilot NO-GO.)
//
// RED (pre-fix): blind ask hung + dry react.
// GREEN: (1) goon ask reveal speaks the question under a fresh framing when
//   the bare question is blocked (answers match a spoken question), or
//   un-hangs pendingQ when every framing is blocked too;
//   (2) convoAnswerReactLine walks an ordered ack pool, first unblocked
//   wins, all-blocked falls to honest silence — never the dry line.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame } = require('./sim-harness');

let pass = 0, fail = 0;
function ok(cond, name) {
  if (cond) { pass++; console.log('  PASS ' + name); }
  else { fail++; console.log('  FAIL ' + name); }
}
function livingIds(Game) {
  const vv = Game.state.village || {};
  return (vv.roster || []).filter(id => {
    if (id === Game.villagerId) return false;
    try { if ((Game.getPerson(id) || {}).dead) return false; } catch (e) {}
    return true;
  });
}
function blockLine(Game, line) {
  const key = Game.convoSplitBeats(line)[0].trim();
  const rl = Game.convoRunLedger();
  if (!rl.includes(key)) rl.push(key);
  return key;
}
const ACK_POOL = [
  '"Huh. Okay."', '"Yeah. I hear you."', '"Okay. Thank you for telling me."',
  '"Mm. That makes sense."', '"Right. I get that."',
  '"Huh. Thank you — for saying it plain."', '"Okay. I\'ll remember that."',
  '"Yeah. That lands."',
];
const FRAMINGS = [
  '"Can I ask you something?" ', '"Something I\'ve been wondering — " ',
  '"Let me ask you this — " ', '"I\'ve been meaning to ask — " ',
  '"Question for you — " ',
];

async function main() {
  const { Game } = await loadGame({ seed: 270103, mode: 'test-r373-blindask' });
  await setupGame(Game);
  const cg = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'characterGen.json'), 'utf8'));
  const qd = (cg.convo.questions || []).find(q => q.id === 'q_hope');
  ok(!!qd, 'q_hope def present');
  const vid = livingIds(Game)[0];
  Game.startConvo(vid);
  const c = Game.convoGet(vid);
  ok(!!c, 'conversation open');

  // --- A. Answer-react fallback pool ---
  // voiceLine stubbed to identity (r20 precedent): mannerism prefixes are
  // orthogonal to the block decision under test.
  const _vl = Game.voiceLine;
  Game.voiceLine = function (vid2, line) { return line; };
  const react = '"God, yes. That\'s the dream now. Eight hours of not being afraid."';
  blockLine(Game, react);
  blockLine(Game, '"Huh. Okay."');
  ok(Game.convoWouldBlock(vid, react), 'specific react blocked (setup)');
  const ack = Game.convoAnswerReactLine(vid, react);
  ok(!Game.convoIsDeflectionLine(ack) && ack !== '"Huh. Okay."',
    'blocked react + blocked generic -> fresh ack variant, not dry: ' + ack);
  ok(!Game.convoWouldBlock(vid, ack), 'ack variant itself unblocked');
  for (const v of ACK_POOL) blockLine(Game, v);
  const ack2 = Game.convoAnswerReactLine(vid, react);
  ok(ack2 === '"..."', 'all acks blocked -> honest silence, not dry: ' + ack2);
  // Common path unchanged: unblocked specific react returns as-is (voiced).
  const ack3 = Game.convoAnswerReactLine(vid, '"That is a fine hope to carry."');
  ok(/fine hope/.test(ack3), 'unblocked specific react unchanged: ' + ack3);
  Game.voiceLine = _vl;

  // --- B. Goon ask reveal: bare question blocked, framing speaks it ---
  c.pendingQ = null; c.heldBeats = [{ text: qd.q, ask: qd }]; c.heldAsk = true;
  blockLine(Game, qd.q);
  ok(Game.convoWouldBlock(vid, qd.q), 'bare q_hope question blocked (setup)');
  const r1 = Game.convoTurn(vid, 'goon');
  ok(r1 && /hoping for/.test(r1.line || ''),
    'goon speaks the question under a framing: ' + (r1 && r1.line));
  ok(c.pendingQ && c.pendingQ.id === 'q_hope', 'pendingQ hung for the SPOKEN question');
  const menu1 = (r1.choices || []).map(x => x.id);
  ok(menu1.some(id => id.indexOf('ans:q_hope:') === 0), 'menu offers q_hope answers after spoken question');

  // --- C. Every framing blocked too: un-hang, no blind answers ---
  for (const f of FRAMINGS) blockLine(Game, f + qd.q);
  c.pendingQ = null; c.heldBeats = [{ text: qd.q, ask: qd }]; c.heldAsk = true;
  const r2 = Game.convoTurn(vid, 'goon');
  ok(!c.pendingQ, 'all framings blocked -> pendingQ un-hung (no blind ask)');
  const menu2 = ((r2 && r2.choices) || []).map(x => x.id);
  ok(!menu2.some(id => id.indexOf('ans:q_hope:') === 0), 'menu offers no q_hope answers');
  ok(!Game.convoIsDeflectionLine((r2 && r2.line) || ''),
    'stub turn is not a dry line: ' + (r2 && r2.line));

  try { Game.endConvo(vid, 'left'); } catch (e) {}
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error('ERROR: ' + (e && e.stack || e)); process.exit(1); });
