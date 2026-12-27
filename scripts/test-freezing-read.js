#!/usr/bin/env node
// test-freezing-read.js (w9 2026-12-27, the lead's order): the capable bot
// reads the freezing warning the player sees on the sleep button and avoids
// sleeping exposed when it can (policies/freezing-read.js): home when Haven
// is the next node over, a packed tent, or a fire it lights and feeds to
// last till dawn. With no fuel and no tent it can do nothing and says so.
// PREPARED scenes on non-goal seed 64103: the night is made freezing
// (Game.nightFreezes stubbed true, labelled) and the bearer is placed on a
// node away from Haven (map.px/py set, labelled), evening dayTicks 384.
// Usage: node scripts/test-freezing-read.js
'use strict';
const path = require('path');
const K = require(path.join(__dirname, 'godpath', 'lib.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
const J = (o) => JSON.stringify(o);

(async () => {
  const G = await K.load({ seed: 64103 });
  K.newRun(G);
  let FR = null;
  try { FR = require(path.join(__dirname, 'policies', 'freezing-read.js')); } catch (e) { ok('the freezing-read policy exists', false, e.message); }
  const s = G.state.scholar, v = G.state.village;
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
  const freeze0 = G.nightFreezes;
  const calls = [];
  for (const k of ['travelTo', 'pitchTent', 'makeFire', 'feedFire']) { const f = G[k]; G[k] = function () { calls.push(k); return f.apply(this, arguments); }; }
  G.encounterCheck = () => null; G.checkEncounter = () => null;
  // PREPARED: put the bearer on a node dist away from Haven, evening, nothing in the pack that burns or shelters
  const place = (dx, dy) => {
    G.tbfight = null; G.pendingEncounter = null;
    G.map.px = Math.max(0, Math.min(G.map.w ? G.map.w - 1 : 99, hx + dx)); G.map.py = hy + dy;
    try { G.reveal(G.map.px, G.map.py); } catch (e) { console.warn('reveal', e.message); }
    s.mx = 4; s.my = 4; s.dayTicks = 384; s.kcal = 2500; s.hydration = 90; s.health = 80;
    s.inventory = (s.inventory || []).filter(i => i.kind !== 'tent' && i.material !== 'branch' && (i.itemId || i.id) !== 'wood' && (i.itemId || i.id) !== 'lighter');
    G.state.fires = [];
    calls.length = 0;
  };
  const run = () => { const ctx = {}; if (FR) FR.answerFreezingNight(G, ctx); return ctx.freezeRead || {}; };
  const warnNow = () => (G.sleepPreview().warn || '');

  // 1. not a freezing night: nothing to answer, nothing pressed
  G.nightFreezes = () => false;
  place(3, 0);
  const r1 = run();
  ok('no warning, nothing pressed', !/A freezing night/.test(warnNow()) && calls.length === 0 && !r1.warned, J({ calls, r1 }));

  G.nightFreezes = () => true;
  // 2. freezing, the open ground, nothing to burn and no tent
  place(3, 0);
  ok('the button warns of the freezing night on open ground', G.sleepQuality() === 'ground' && /A freezing night/.test(warnNow()), warnNow());
  const r2 = run();
  ok('no fuel, no tent: it cannot answer, and counts it', r2.warned === 1 && r2.noFuel === 1 && r2.exposed === 1 && calls.length === 0, J({ calls, r2 }));

  // 3. a lighter and logs: it lights a fire and feeds it to last till dawn
  place(3, 1);
  s.inventory.push({ itemId: 'lighter', id: 'lighter', name: 'Lighter', units: 1, kcalEach: 0, spoilDay: 9999, kg: 0.05 });
  G.addWood(3);
  const r3 = run();
  ok('it lights a fire', r3.fireMade === 1 && calls.includes('makeFire'), J({ calls, r3 }));
  ok('the fire lasts till dawn and the warning is gone', G.fireLastsTillDawn() && !/A freezing night/.test(warnNow()) && r3.lasted === 1 && r3.exposed === 0, J({ r3, warn: warnNow(), q: G.sleepQuality() }));

  // 3b. earlier in the evening, branches only: the first fire dies before dawn, so it feeds it
  place(3, -1);
  s.dayTicks = 300;
  s.inventory.push({ itemId: 'lighter', id: 'lighter', name: 'Lighter', units: 1, kcalEach: 0, spoilDay: 9999, kg: 0.05 });
  s.inventory.push({ material: 'branch', units: 5, name: 'Branch', kcalEach: 0, spoilDay: 9999, kg: 0.5 });
  const r3b = run();
  ok('a fire that would die before dawn is fed until it lasts', r3b.fireMade === 1 && r3b.fed >= 1 && calls.includes('feedFire') && G.fireLastsTillDawn() && r3b.lasted === 1, J({ calls, r3b }));

  // 4. a packed tent: it pitches it
  place(-3, 1);
  s.inventory.push({ kind: 'tent', name: 'Packed tent', units: 1, kg: 2.5, kcalEach: 0, spoilDay: 9999, unit: 'tent', prep: 'Pitch it on clear ground for shelter.' });
  const r4 = run();
  ok('it pitches its tent and sleeps sheltered', r4.tent === 1 && calls.includes('pitchTent') && G.sleepQuality() === 'tent' && !/A freezing night/.test(warnNow()), J({ calls, r4, q: G.sleepQuality() }));

  // 5. Haven is the next node over: it walks home
  place(1, 0);
  const r5 = run();
  ok('it walks home to the hall', calls[0] === 'travelTo' && G.map.px === hx && G.map.py === hy && r5.home === 1, J({ calls, r5, at: [G.map.px, G.map.py], haven: [hx, hy] }));

  // 6. capable's evening calls it
  G.nightFreezes = freeze0;
  let called = 0;
  if (FR) {
    const f0 = FR.answerFreezingNight;
    FR.answerFreezingNight = function () { called++; };
    const { capable } = require(path.join(__dirname, 'policies', 'capable.js'));
    try { capable.daily(G, {}); } catch (e) { console.warn('capable.daily', e.message); }
    FR.answerFreezingNight = f0;
  }
  ok('capable.daily answers the freezing warning each evening', called === 1, J(called));

  process.stdout.write(`\n${pass} passed, ${fail} failed\n`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
