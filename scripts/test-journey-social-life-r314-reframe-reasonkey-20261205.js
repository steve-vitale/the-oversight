#!/usr/bin/env node
'use strict';
// Proof: door-block variants share ONE reframe ladder (journey-social
// r314; the r297 metric-review fix, built).
//
// THE DEFECT (r297 people check, verified in the r297 corpus: 9 dilution
// sittings): the favor-requirements reframe counter is per raw line
// (r297 Arm B), but the Haven-door block rotates 4 variant phrasings
// per pool. The rung fragments across wordings — presses 5-8 serve
// "As I said —" four times (once per variant), 9-12 "Like I said —"
// four times; the NPC never climbs past "Like I said" in a sitting
// while the words claim continuity. It also broke the r195 proof
// (all-variants-said staging expects escalation by press 4, exit by
// press 5), which is RED on master at r314 base and was not re-run
// by r297.
//
// THE FIX: counter key = status.reasonKey || rawReq. Variants of one
// pool climb one ladder; _favorReqSaid stays per raw line so the 4
// variants still serve raw first (r130 variety). Lines with no
// reasonKey keep the raw-line key, so a different requirement never
// inherits the rung (r283/r297 hold).
//
// PROOF SHAPE (r195 harness, fresh sitting — nothing pre-said):
// Phase 1: food_share favor, scholar outside / villager inside
// (favorblock pool), 9 requirements presses. Fixed: 4 distinct raw
// variants, then As / Like / Still, exactly one three-times (press
// 8), circles exit (press 9), choice spent. RED on base: press 8 is
// the 4th "As I said", press 9 "Like I said", zero three-times.
// Phase 2 (control): scholar steps inside, adjacent, no pack food —
// the single-line food block pressed 2x serves raw then "As I said",
// no second three-times in the sitting.
// Usage: node scripts/test-journey-social-life-r314-reframe-reasonkey-20261205.js
process.env.TRIBFLOOR = '1';
const { loadGame, setupGame } = require('./sim-harness');
const safe = (fn, d) => { try { return fn(); } catch (e) { return d; } };

async function main() {
  const { Game } = await loadGame({ seed: 314200, mode: 'reframe-reasonkey-proof' });
  await setupGame(Game);
  const sid = Game.villagerId;
  const vid = (Game.state.village.roster || []).find(id => id !== sid);
  if (!vid) { console.log('SKIP: no villager'); process.exit(2); }

  let fails = 0, passes = 0;
  const ok = (cond, m) => { if (cond) { passes++; console.log('PASS: ' + m); } else { fails++; console.log('FAIL: ' + m); } };

  const s = Game.state.scholar, v = Game.state.village;
  s.mx = 4; s.my = 4; s.insideHaven = false;
  v.px = 4; v.py = 4; Game.map.px = 4; Game.map.py = 4;
  v.nodePos = v.nodePos || {}; v.nodePos[vid] = { nx: 4, ny: 4 };
  v.positions = v.positions || {}; v.positions[vid] = { mx: 4, my: 4 };
  v.npcInside = v.npcInside || {}; v.npcInside[vid] = true;
  v.away = v.away || {}; delete v.away[vid];
  Game.startConvo(vid);
  const c = Game.convoGet(vid);
  c.want = { id: 'ask_favor', stage: 2, favor: { id: 'f-req314', vid, kind: 'food_share', state: 'asked' } };
  c.budget = 99;

  const lines = [];
  for (let i = 1; i <= 9; i++) {
    const r = safe(() => Game.convoTurn(vid, 'dlg:favor_requirements'), null);
    const line = r && r.line ? String(r.line) : '';
    lines.push(line);
    console.log(`press ${i}: ${line.slice(0, 110)}`);
  }
  const pool = Game.convoFavorBlockPool();
  ok(lines.slice(0, 4).every(l => pool.includes(l)), 'presses 1-4 serve raw door variants (r130 variety kept)');
  ok(new Set(lines.slice(0, 4)).size === 4, 'presses 1-4 are 4 distinct variants');
  ok(lines[4].indexOf('As I said — ') === 0, 'press 5 climbs to rung 1 (As I said), got: ' + lines[4].slice(0, 60));
  ok(lines[5].indexOf('Like I said — ') === 0, 'press 6 climbs to rung 2 (Like I said), got: ' + lines[5].slice(0, 60));
  ok(lines[6].indexOf('Still the same thing — ') === 0, 'press 7 climbs to rung 3 (Still the same thing), got: ' + lines[6].slice(0, 60));
  ok(/three times now/i.test(lines[7]), 'press 8 is the honest three-times escalation, got: ' + lines[7].slice(0, 60));
  ok(/going in circles/i.test(lines[8]), 'press 9 is the circles exit, got: ' + lines[8].slice(0, 60));
  const n3 = lines.filter(l => /three times now/i.test(l)).length;
  ok(n3 === 1, 'exactly one three-times line in the ladder, n3=' + n3);
  const rungs = ['As I said — ', 'Like I said — ', 'Still the same thing — '];
  for (const rung of rungs) {
    const n = lines.filter(l => l.indexOf(rung) === 0).length;
    ok(n === 1, `rung "${rung.trim()}" served exactly once (no dilution), n=${n}`);
  }
  const spent = (Game.convoGet(vid).spent || {})['dlg:favor_requirements'];
  ok(!!spent, 'circles exit spends dlg:favor_requirements');

  // Phase 2 control: a different, single-line requirement starts its
  // own ladder — no inherited rung (r283/r297 hold).
  s.insideHaven = true; // adjacent + same side: door block clears
  const b1r = safe(() => Game.convoTurn(vid, 'dlg:favor_requirements'), null);
  const b1 = b1r && b1r.line ? String(b1r.line) : '';
  const b2r = safe(() => Game.convoTurn(vid, 'dlg:favor_requirements'), null);
  const b2 = b2r && b2r.line ? String(b2r.line) : '';
  console.log('control press 1: ' + b1.slice(0, 110));
  console.log('control press 2: ' + b2.slice(0, 110));
  ok(b1.length > 0 && !/Haven door/.test(b1), 'control press 1 serves the new block line (not the door pool)');
  ok(!/three times now/i.test(b1) && !/three times now/i.test(b2), 'control never claims three times (heard once this sitting)');
  ok(b2.indexOf('As I said') === 0, 'control press 2 starts at rung 1 (As I said), got: ' + b2.slice(0, 60));

  try { Game.endConvo(vid, 'left'); } catch (e) {}
  console.log(`RESULT: ${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
}
main().catch(e => { console.error('HARNESS ERROR', e); process.exit(1); });
