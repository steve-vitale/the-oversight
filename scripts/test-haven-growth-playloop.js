#!/usr/bin/env node
// Haven's growth in the play loop (ledger C12, havenGrowth). The classic
// Haven panel shows the live growth meter (havenGrowthMeter: the tier, its
// room, the next step's stores and what it brings). The play loop's Stores
// line said what the stores hold but never what they grow Haven into. It now
// carries the same meter as one line (PlayLoopHaven.growthLines).
// Proves on the real engine:
//   - at the start, the lines name the tier, its room and each of the next
//     step's counted bars with the engine's own have/req numbers, and its room;
//   - food (calories in the engine) is said in nights at the Stores line's
//     rate, never as a raw kcal figure beside its nights; a bar met shows as met;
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
  const kcalBar = k => k === 'food' || k === 'preserved';
  ok('counted stores carry the engine\'s numbers', m.next.bars.filter(b => !kcalBar(b.key)).every(b => lines.includes(`${b.label} ${n(b.have)} of ${n(b.req)}`)), lines);
  ok('food is never a raw calorie figure beside the nights', m.next.bars.filter(b => kcalBar(b.key)).every(b => !lines.includes(n(b.req)) && !lines.includes(n(b.have))), lines);
  // Scenes: the meter reads havenStores() and the Stores line's nights
  // come from status().pantryDays; the scene sets both, so the pantry's
  // rate is known (1,000 kcal a night).
  const realStores = Game.havenStores.bind(Game), realStatus = Game.status.bind(Game);
  const scene = (food, wood) => {
    Game.havenStores = () => Object.assign({}, realStores(), { food, wood });
    Game.status = function () { const st = realStatus.apply(this, arguments); st.pantryDays = food / 1000; return st; };
    return { m: Game.havenGrowthMeter(), lines: unesc(H.growthLines()) };
  };
  const req = m.next.bars.find(b => b.key === 'food').req, wreq = m.next.bars.find(b => b.key === 'wood').req;
  let sc = scene(req - 3000, wreq + 1);
  ok('food short says how many nights more, at the Stores line\'s rate', !sc.m.next.bars[0].done && sc.lines.includes('food stored: 3 nights more'), sc.lines);
  ok('a counted store met shows as met', sc.lines.includes(`wood ${n(wreq + 1)} of ${n(wreq)} ✓`), sc.lines);
  sc = scene(req - 500, wreq - 2);
  ok('food a little short says a little more', sc.lines.includes('food stored: a little more'), sc.lines);
  ok('a counted store short shows no mark', sc.lines.includes(`wood ${n(wreq - 2)} of ${n(wreq)}`) && !sc.lines.includes(`wood ${n(wreq - 2)} of ${n(wreq)} ✓`), sc.lines);
  sc = scene(req + 500, wreq);
  ok('food met shows as met, in words', sc.m.next.bars[0].done && sc.lines.includes('food stored ✓'), sc.lines);
  Game.havenStores = realStores; Game.status = realStatus;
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
