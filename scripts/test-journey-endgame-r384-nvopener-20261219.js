#!/usr/bin/env node
// PROOF TEST (journey-endgame r384, 2026-12-19): a nonverbal villager
// who has known you for months must not greet you as a stranger.
//
// WILD (r384 band, day-90 NV sittings 3/3): Eneng (291103, trust 91,
// convoCount 21) opens "Halo! Kamu... siapa namamu?" (what's your
// name?); Tariq (291104, trust 89, count 24) "Greetings! What is
// your name?"; Dmitri (291108, trust 92, count 21) "What is this
// place? Where are we?" — first-contact lines to people who have
// lived beside the scholar all run. r361 named this NV first-contact
// reset; r369 had 0 NV sittings (no denominator); r384 is the first
// band with NV sittings since, and it recurs 3/3.
//
// ROOT CAUSE: nvOpen always draws from the foreignSpeech 'openers'
// pool, whose lines are first-contact by design (name/place/do-you-
// speak), with no familiarity gate. The verbal path got exactly
// this gate in r365 (convoStrangerLinesOk: stranger lines only on a
// first sitting in the first days); the NV path never did.
//
// FIX: nvOpen reuses convoStrangerLinesOk — when stranger lines are
// no longer honest, the opener draws from the 'warm' pool (present
// in every language, familiarity-true) instead of 'openers'.
// First sittings in the first days keep today's openers verbatim.
// Usage: node scripts/test-journey-endgame-r384-nvopener-20261219.js
const { loadGame, setupGame } = require('./sim-harness');

let pass = 0, fail = 0;
function ok(name, cond, detail) {
  if (cond) { pass++; console.log(`  PASS ${name}`); }
  else { fail++; console.log(`  FAIL ${name}${detail ? ' — ' + detail : ''}`); }
}

async function stage(seed, day, count, trust) {
  const { Game } = await loadGame({ seed, mode: 'mvc' });
  await setupGame(Game);
  const v = Game.state.village || {};
  const s = Game.state.scholar || {};
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  const vid = roster[0];
  v.bgLangs = v.bgLangs || {};
  v.bgLangs[vid] = { native: 'italian', levels: { italian: 2 } };
  try { const p = Game.getPerson(vid); if (p) p.languages = { native: 'italian', levels: { italian: 2 } }; } catch (e) {}
  s.languages = { native: 'english', levels: { english: 2 } };
  s.langExposure = { italian: 15 }; // gloss renders, so the line's meaning is checkable
  s.abilities = (s.abilities || []).filter(a => ((a && a.id) || a) !== 'translator');
  Game.state.systemArrived = true;
  v.trust = v.trust || {};
  v.trust[vid] = trust;
  s.day = day;
  const c0 = Game.convoGet(vid);
  c0.count = count;
  const r = Game.startConvo(vid);
  const c = Game.convoGet(vid);
  return { Game, vid, c, line: String((r && r.line) || '') };
}

async function main() {
  const fd = require('../src/data/foreignSpeech.json').italian;
  const openerTexts = fd.openers.map(p => p.t);
  const warmTexts = fd.warm.map(p => p.t);

  // WILD SHAPE: day 90, 21 prior sittings, trust 91 (Eneng 291103).
  const known = await stage(291103, 90, 21, 91);
  console.log('known opener:', JSON.stringify(known.line));
  ok('setup: comm=none premise', known.Game.commLevel(known.vid).level === 'none',
    JSON.stringify(known.Game.commLevel(known.vid)));
  ok('setup: stranger lines no longer honest', known.Game.convoStrangerLinesOk(known.vid) === false);
  ok('T1 known villager does not serve a first-contact opener',
    !openerTexts.some(t => known.line.includes(t)), `line=${JSON.stringify(known.line)}`);
  ok('T2 known villager opener is familiarity-true (warm pool)',
    warmTexts.some(t => known.line.includes(t)), `line=${JSON.stringify(known.line)}`);
  ok('T3 barrier still stated plainly', known.line.includes('speaks only'));

  // Repeat sitting stays clean (cycle through the warm pool).
  try { known.Game.endConvo(known.vid, 'left'); } catch (e) {}
  const r2 = known.Game.startConvo(known.vid);
  const line2 = String((r2 && r2.line) || '');
  console.log('known opener 2:', JSON.stringify(line2));
  ok('T4 second known sitting also stranger-free',
    !openerTexts.some(t => line2.includes(t)) && warmTexts.some(t => line2.includes(t)),
    `line=${JSON.stringify(line2)}`);

  // CONTROL: first sitting in the first days keeps today's openers.
  const fresh = await stage(291104, 3, 0, 10);
  console.log('fresh opener:', JSON.stringify(fresh.line));
  ok('setup: stranger lines honest on first sitting', fresh.Game.convoStrangerLinesOk(fresh.vid) === true);
  ok('T5 first-contact sitting keeps the openers pool',
    openerTexts.some(t => fresh.line.includes(t)), `line=${JSON.stringify(fresh.line)}`);

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

main().catch(e => { console.error('FATAL', e); process.exit(1); });
