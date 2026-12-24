#!/usr/bin/env node
// test-competent-haven-take.js: the cautious bots (capable, and every bot
// that eats by competent.js competentEat) take from Haven's stores what the
// day and coming night need, not a five-day bank (competent.js
// havenTakeKcal, the reader the play loop's bedtime uses too; the
// coordinator's call 2026-12-24, Steve: abilities "were always meant to be
// powered by food").
//
// The prepared scene of test-playloop-bedtime-bank.js (development seed
// 76106): a Deep Reserves bearer (kcalCap 12,000) inside the hall, empty
// pack, 1,600 kcal, stores not plentiful. The failing control is the old
// take (COMPETENT_BANKALL=1): competentEat fills to 95% of the bank from the
// pantry. The fix eats to the fed line; with plenty in the stores it banks
// out of the plenty; without a bank it takes what it always took.
// Usage: node scripts/test-competent-haven-take.js
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const K = require(path.join(ROOT, 'scripts', 'godpath', 'lib.js'));
const PL = require(path.join(ROOT, 'scripts', 'policies', 'playloop.js'));
const C = require(path.join(ROOT, 'scripts', 'policies', 'competent.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
function withEnv(k, v, fn) { const was = process.env[k]; if (v == null) delete process.env[k]; else process.env[k] = v; try { return fn(); } finally { if (was == null) delete process.env[k]; else process.env[k] = was; } }
const clone = o => JSON.parse(JSON.stringify(o));

(async () => {
  const Game = await K.load({ seed: 76106 });
  K.newRun(Game);
  const s = Game.state.scholar, v = Game.state.village, P = PL.field.surface(Game);
  // Home, in the hall, nothing in the pack, a bank to fill.
  const haven = (() => { for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = Game.tileAt(x, y); if (t && t.type === 'haven') return { x, y }; } return null; })();
  if (haven) { s.x = haven.x; s.y = haven.y; }
  s.insideHaven = true;
  s.inventory = (s.inventory || []).filter(i => !((i.kcalEach || 0) > 0));
  s.abilities = (s.abilities || []).concat([{ id: 'deep_reserves', name: 'Deep Reserves', level: 1, xp: 0 }]);
  try { Game.recomputeActiveSynergies && Game.recomputeActiveSynergies(); } catch (e) { console.warn('recompute', e.message); }
  // A pantry of plain cooked food, enough for the old bot's whole bank.
  v.pantry = [{ name: 'Dried meat', kcalEach: 400, units: 40, kg: 0.2, foodState: 'smoked', edible: true, spoilDay: (s.day || 1) + 60 }];
  const st = P.status() || {};
  ok('scene: home in the hall with the stores in reach', Game.havenStoresAccess() === 'inside', Game.havenStoresAccess());
  ok('scene: Deep Reserves makes the bank five days, the fed line one', st.kcalCap >= 5 * st.fullLine && st.fullLine >= 2000, JSON.stringify({ cap: st.kcalCap, fed: st.fullLine }));
  const scene = { pantry: clone(v.pantry), kcal: 1600, inv: clone(s.inventory) };
  const reset = () => { v.pantry = clone(scene.pantry); s.kcal = scene.kcal; s.inventory = clone(scene.inv); };
  const pantryKcal = () => (v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 0), 0);
  const night = (env, headroom) => {
    reset();
    const real = Game.feedHeadroomKcal;
    if (headroom != null) Game.feedHeadroomKcal = () => headroom;
    const ctx = {}, k0 = pantryKcal();
    try { withEnv('COMPETENT_BANKALL', env, () => C.competentEat(Game)); } finally { Game.feedHeadroomKcal = real; }
    return { took: k0 - pantryKcal(), kcal: s.kcal };
  };
  ok('scene: the stores are not plentiful (no Feed it headroom)', !(Game.feedHeadroomKcal() > 0), String(Game.feedHeadroomKcal()));

  const PL_take = (headroom) => { reset(); const real = Game.feedHeadroomKcal; if (headroom != null) Game.feedHeadroomKcal = () => headroom; const k0 = pantryKcal(); try { PL.sense.bedtime(P, {}); } finally { Game.feedHeadroomKcal = real; } return k0 - pantryKcal(); };
  const old = night('1');
  ok('control COMPETENT_BANKALL=1 (the old take): fills the bank from Haven, 8,000 kcal at one meal (20 takes, its guard)', old.took >= 7600 && old.kcal >= 4 * st.fullLine, JSON.stringify({ took: old.took, kcal: old.kcal }));
  const now = night(null);
  const need = st.fullLine - scene.kcal;
  ok('the cautious bot eats the day and night, up to the fed line, and no more', now.took >= need && now.took < need + 400 && now.kcal >= st.fullLine * 0.95 && now.kcal < st.fullLine + 400, JSON.stringify({ took: now.took, need, kcal: now.kcal, fed: st.fullLine }));
  ok('one reader: the take is the play-loop bedtime\'s', Math.abs(now.took - PL_take(null)) < 400, JSON.stringify({ took: now.took, bed: PL_take(null) }));
  const plenty = night(null, 4000);
  ok('with plenty in the stores, it banks out of the plenty and never past it', plenty.took >= need + 4000 - 400 && plenty.took <= need + 4000 + 400, JSON.stringify({ took: plenty.took, need }));
  const lots = night(null, 50000);
  ok('plenty past the bank: it banks as the old take did', lots.took >= old.took - 400, JSON.stringify({ took: lots.took, old: old.took }));

  // No bank: the fed line is the cap, and the take is what it always was.
  s.abilities = s.abilities.filter(a => a.id !== 'deep_reserves');
  try { Game.recomputeActiveSynergies && Game.recomputeActiveSynergies(); } catch (e) { console.warn('recompute', e.message); }
  const st2 = P.status() || {};
  const a = night(null), b = night('1');
  ok('without a bank the cautious bot takes what it always took', st2.kcalCap === st2.fullLine && a.took === b.took && a.took > 0, JSON.stringify({ cap: st2.kcalCap, fed: st2.fullLine, a: a.took, b: b.took }));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
