#!/usr/bin/env node
// Haven's growth in the play loop (ledger C12, havenGrowth). The classic
// Haven panel shows the live growth meter (havenGrowthMeter: the tier, its
// room, the next step's stores and what it brings). The play loop's Stores
// line said what the stores hold but never what they grow Haven into. It now
// carries the same meter as one line (PlayLoopHaven.growthLines).
// Proves on the real engine:
//   - at the start, the lines name the tier, its room and each of the next
//     step's bars with the engine's own have/req numbers, and its room;
//   - a bar met shows as met;
//   - at the last tier, the lines say Haven stands complete, with no next;
//   - the play loop's Stores panel calls growthLines (source hook).
// Usage: node scripts/test-haven-growth-playloop.js
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
const PH = require(path.join(ROOT, 'scripts', 'lib', 'playloop-html.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}
const unesc = s => String(s).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const n = x => Math.round(x || 0).toLocaleString('en-US');

(async () => {
  const { Game } = await loadGame({ seed: 64131 });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  PH.render(Game);
  const H = globalThis.Scattering.PlayLoopHaven;
  ok('PlayLoopHaven exports growthLines', H && typeof H.growthLines === 'function');
  let m = Game.havenGrowthMeter();
  let lines = unesc(H.growthLines());
  ok('names the tier and its room', lines.includes(`${m.tierName}: room for ${m.cap}.`), lines);
  ok('names the next step', !!m.next && lines.includes(`To grow into ${m.next.name} (`), lines);
  ok('every bar with the engine\'s numbers', m.next.bars.length > 0 && m.next.bars.every(b => lines.includes(`${b.label} ${n(b.have)} of ${n(b.req)}`)), lines);
  ok('the room the next step brings', lines.includes(`To grow into ${m.next.name} (room for ${m.next.cap}):`), lines);
  // Meet the first bar: the meter reads havenStores(), so the scene raises
  // what it returns for that key (the pantry is derived from many sources).
  const b0 = m.next.bars[0];
  const real = Game.havenStores.bind(Game);
  Game.havenStores = () => { const s = Object.assign({}, real()); s[b0.key] = (s[b0.key] || 0) + b0.req; return s; };
  m = Game.havenGrowthMeter();
  lines = unesc(H.growthLines());
  const b = m.next.bars[0];
  ok('a bar met shows as met', b.done && lines.includes(`${b.label} ${n(b.have)} of ${n(b.req)} ✓`), lines);
  ok('a bar not met shows no mark', m.next.bars.slice(1).filter(x => !x.done).every(x => !lines.includes(`${x.label} ${n(x.have)} of ${n(x.req)} ✓`)), lines);
  Game.havenStores = real;
  const v = Game.state.village;
  v.havenTier = 3;
  m = Game.havenGrowthMeter();
  lines = unesc(H.growthLines());
  ok('scene: the last tier', m.tier === 3 && !m.next);
  ok('the last tier stands complete', lines.includes(`${m.tierName}: room for ${m.cap}. The full muster. Haven stands complete.`), lines);
  const src = fs.readFileSync(path.join(ROOT, 'src', 'js', 'playloop.js'), 'utf8');
  ok('the Stores panel draws growthLines', /water \? `<p class="pl-trend">\$\{esc\(water\)\}<\/p>` : '', H && H\.growthLines \? H\.growthLines\(\) : ''/.test(src));
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
