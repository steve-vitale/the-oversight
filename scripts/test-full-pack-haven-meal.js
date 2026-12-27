#!/usr/bin/env node
// test-full-pack-haven-meal.js (w9 2026-12-24): a full pack does not change
// what a person eats at Haven. Scene (prepared, development seed 76106): the
// bearer in the hall, the pack at its weight limit with loot, Haven's stores
// far above plenty, belly at 1,000 kcal, trust under 30 on the original body
// (the half ration). The evening's food rows are pressed through the game's
// own calls, not presses (node loads no UI): the night meal (villageMeal),
// Feed it (feedGate, feedOptions, feedIt), Host a feast (havenFeastCard,
// havenGatherDo('feast'), which feeds the host's seat too), and the classic
// pack sheet's take (takeFromPantry, food carried
// away, which does weigh). The same scene with an empty pack is the control.
// It also records the coordinator's question: does Feed it fill the belly?
// Usage: node scripts/test-full-pack-haven-meal.js
'use strict';
const K = require('./godpath/lib.js');

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}

async function scene(fullPack) {
  const Game = await K.load({ seed: 76106 });
  K.newRun(Game);
  const s = Game.state.scholar, v = Game.state.village;
  let haven = null;
  for (let y = 0; y < 9 && !haven; y++) for (let x = 0; x < 9; x++) { const t = Game.tileAt(x, y); if (t && t.type === 'haven') { haven = { x, y }; break; } }
  if (haven) { s.x = haven.x; s.y = haven.y; }
  s.insideHaven = true;
  s.inventory = (s.inventory || []).filter(i => !((i.kcalEach || 0) > 0));
  if (fullPack) {
    const cap = Game.carryCapacity(), have = s.inventory.reduce((t, i) => t + (i.kg || 0) * (i.units || 1), 0) + Game.waterWeight();
    const n = Math.max(0, Math.ceil((cap - have) / 1.5));
    for (let i = 0; i < n; i++) s.inventory.push({ id: 'stripped_hide', name: 'Stripped hide', kg: 1.5, units: 1, kcalEach: 0, material: 'hide' });
  }
  // stores far above plenty: 400 units of smoked meat (160,000 kcal)
  v.pantry = [{ name: 'Smoked meat', kcalEach: 400, units: 400, kg: 0.2, foodState: 'smoked', edible: true, safe: true, spoilDay: (s.day || 1) + 60 }];
  v.burnHistory = [12000, 12000, 12000];
  s.kcal = 1000;
  v.trust = v.trust || {}; v.trust[s.villagerId] = 10;
  return { Game, s, v };
}

function evening(Game, s, v) {
  const out = {};
  out.packKg = +((s.inventory || []).reduce((t, i) => t + (i.kg || 0) * (i.units || 1), 0) + Game.waterWeight()).toFixed(1);
  out.cap = Game.carryCapacity();
  out.headroom = Game.feedHeadroomKcal();
  out.gate = Game.feedGate('player');
  out.options = (Game.feedOptions('player') || []).map(o => ({ id: o.id, kind: o.kind, kcal: o.kcal }));
  const k0 = s.kcal, p0 = Game.pantryKcalLive ? Game.pantryKcalLive() : null;
  if (out.gate && out.gate.ok && out.options.length) out.fed = Game.feedIt('player', out.options[0].id);
  out.feedBelly = s.kcal - k0;
  out.feedFromStores = p0 != null ? p0 - Game.pantryKcalLive() : null;
  const k1 = s.kcal;
  out.access = Game.havenStoresAccess ? Game.havenStoresAccess() : null;
  const said = []; const say0 = Game.say; Game.say = function (t) { said.push(String(t).slice(0, 80)); return say0.apply(this, arguments); };
  const sg0 = Game.sayGated; Game.sayGated = function (k, t) { said.push(String(t).slice(0, 80)); return sg0.apply(this, arguments); };
  const u0 = v.pantry[0].units; Game.takeFromPantry(0); out.take = v.pantry[0].units < u0 ? 'taken' : 'refused';
  const k2 = s.kcal; out.said = said.slice(); Game.say = say0; Game.sayGated = sg0;
  Game.villageMeal();
  out.meal = s.kcal - k2;
  out.takeBelly = k2 - k1;
  // Host a feast (the Haven list's and the pantry card's row): everyone at
  // Haven eats, the host's seat included, from the stores.
  let card = null; try { card = Game.havenFeastCard(); } catch (e) { card = { error: e.message }; }
  out.feastCard = card ? { ok: card.ok, cost: card.cost, endsDay: card.endsDay } : null;
  const k3 = s.kcal; s.kcal = Math.min(s.kcal, 1000); const k3b = s.kcal;
  let fr = null; try { fr = Game.havenGatherDo('feast'); } catch (e) { fr = { error: e.message }; }
  out.feastOk = !!(fr && fr.ok); out.feastBelly = s.kcal - k3b; out.mealThenBelly = k3;
  return out;
}

async function main() {
  const full = await scene(true);
  const a = evening(full.Game, full.s, full.v);
  console.log('full pack:', JSON.stringify(a));
  const empty = await scene(false);
  const b = evening(empty.Game, empty.s, empty.v);
  console.log('empty pack:', JSON.stringify(b));
  ok('scene: the pack is at its weight limit, the control is not', a.packKg >= a.cap - 1.5 && b.packKg < b.cap / 2, a.packKg + '/' + a.cap + ' vs ' + b.packKg);
  ok('scene: the stores are far above plenty (Feed it has headroom)', a.headroom > 0 && b.headroom > 0, a.headroom + ' / ' + b.headroom);
  ok('the night meal gives the same with a full pack as with an empty one', a.meal > 0 && a.meal === b.meal, a.meal + ' vs ' + b.meal);
  ok('the night meal stays short of a full share at trust under 30 on the original body (the half ration)', a.meal < 2000, String(a.meal));
  ok('Feed it is offered alike with a full or an empty pack', !!(a.gate && b.gate) && a.gate.ok === b.gate.ok && a.options.length === b.options.length, JSON.stringify([a.gate, b.gate]));
  ok('Feed it does not fill the belly: it spends the stores on growth', a.feedBelly === 0 && b.feedBelly === 0, a.feedBelly + ' / ' + b.feedBelly);
  ok('Host a feast is offered and feeds the host\'s own seat from the stores, full pack or not', a.feastOk && b.feastOk && a.feastBelly > 0 && a.feastBelly === b.feastBelly, JSON.stringify([a.feastCard, a.feastBelly, b.feastBelly]));
  ok('the classic take (food carried away) is refused for weight with a full pack and allowed with an empty one', a.take === 'refused' && b.take === 'taken', a.take + ' / ' + b.take);
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
