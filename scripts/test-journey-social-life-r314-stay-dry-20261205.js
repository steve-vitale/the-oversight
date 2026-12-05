#!/usr/bin/env node
'use strict';
// Proof: dlg:stay goes dry when its pool is run-blocked (journey-social
// r314 Arm B; the suspect r297's metric review named, caught in the
// r314 pilot panel: Rosa 45879, "...Sorry, lost my train of thought."
// answering "I'll stay a while.").
//
// THE DEFECT: both dlg:stay branches (generic 7-line pool, deepen
// 5-line pool, convo-dialogue.js) pick via convoPickCycle with NO
// convoWouldBlock pre-check and sayLine with NO fallback — the same
// exposure r283 fixed for heed-generic and r297 for heed-deepen.
// A stay line another villager said recently is run-ledger-blocked
// and sayLine dry-replaces it.
//
// THE FIX: mirror heed — pre-check candidates, serve first unblocked;
// if the whole pool is blocked, fall back to the OTHER stay pool
// (company lines either way); last resort pool[0] with the
// self-repeat fallback.
//
// PROOF SHAPE: poison pool lines through another villager's sitting
// (cross-villager run ledger), then press dlg:stay.
//   1. generic pool poisoned, 1 stay — a deepen line, never dry
//   2. deepen pool poisoned, 4 stays — 4th is a generic line, never dry
//   3. control: unpoisoned stay — a generic line speaks
// Usage: node scripts/test-journey-social-life-r314-stay-dry-20261205.js
process.env.TRIBFLOOR = '1';
const { loadGame, setupGame } = require('./sim-harness');
const safe = (fn, d) => { try { return fn(); } catch (e) { return d; } };

const GENERIC_7 = [
  '"Nice. Sit. The fire\'s warm."',
  '"Good. Company\'s company."',
  'They shift over, making room. "Stay as long as you like."',
  'They lean back on their hands. "Wind\'s up tonight. Good night to not be walking."',
  'They pat the ground beside them. "Here. It\'s dry."',
  '"Careful — that log\'s hotter than it looks." They shift it with a boot, making space.',
  '"Mm." They don\'t look up from the fire, but they nod you down. "Sit."',
];
const DEEPEN_5 = [
  '"...I keep thinking about them. About — everyone. Sorry. It just comes out, sitting here."',
  '"You know what\'s worst? The quiet parts. When the fire\'s the only one talking."',
  '"I keep count of who\'s at the fire. I don\'t mean to — I just notice the gaps."',
  '"Some nights I\'m fine. Tonight I\'m not. That\'s the whole story."',
  '"Don\'t tell the others —" a glance sideways. "I don\'t know if I\'m doing any of this right."',
];
const DRY = 'lost my train of thought';

async function main() {
  const { Game } = await loadGame({ seed: 314300, mode: 'stay-dry-proof' });
  await setupGame(Game);
  let fails = 0, passes = 0;
  const ok = (cond, m) => { if (cond) { passes++; console.log('PASS: ' + m); } else { fails++; console.log('FAIL: ' + m); } };

  const roster = (Game.state.village.roster || []).filter(id => id !== Game.villagerId && !Game.getPerson(id).dead);
  const vid = roster[0], poisoner = roster[1];
  ok(!!vid && !!poisoner, 'picked test villager + poisoner');

  function poison(lines) {
    Game.startConvo(poisoner);
    let said = 0;
    for (const line of lines) { try { if (Game.sayLine(poisoner, line)) said++; } catch (e) {} }
    try { Game.endConvo(poisoner, 'left'); } catch (e) {}
    return said;
  }
  function stayPresses(n) {
    Game.startConvo(vid);
    const c = Game.convoGet(vid);
    c.budget = 99;
    const out = [];
    for (let i = 0; i < n; i++) {
      const before = (c.transcript || []).length;
      safe(() => Game.convoTurn(vid, 'dlg:stay'), null);
      const npc = (c.transcript || []).slice(before).filter(e => e.who !== 'you').map(e => String(e.text));
      out.push(npc.length ? npc[npc.length - 1] : '');
    }
    try { Game.endConvo(vid, 'left'); } catch (e) {}
    return out;
  }

  // 3. Control first (unpoisoned): generic line speaks.
  const ctrl = stayPresses(1);
  console.log('control stay: ' + ctrl[0]);
  ok(GENERIC_7.includes(ctrl[0]), 'control: unpoisoned stay serves a generic line');

  // 1. Deepen pool poisoned; 4th stay deepens into the generic pool.
  const said2 = poison(DEEPEN_5);
  console.log('poisoned deepen lines said by other villager: ' + said2);
  const s2 = stayPresses(4);
  s2.forEach((l, i) => console.log(`stay ${i + 1} (deepen poisoned): ${l}`));
  ok(s2.every(l => l.indexOf(DRY) === -1), 'deepen poisoned: no stay dries');
  ok(GENERIC_7.includes(s2[3]), 'deepen poisoned: 4th stay falls back to a generic line');

  // 2. Generic pool poisoned too (poison persists run-wide, so both
  // pools are now blocked): stay must still not serve the dry line —
  // pre-check + cross-pool + self-repeat fallback.
  const said1 = poison(GENERIC_7);
  console.log('poisoned generic lines said by other villager: ' + said1);
  const s1 = stayPresses(1);
  console.log('stay with both pools poisoned: ' + s1[0]);
  ok(s1[0].indexOf(DRY) === -1, 'both pools poisoned: stay never dries');

  console.log(`RESULT: ${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
}
main().catch(e => { console.error('HARNESS ERROR', e); process.exit(1); });
