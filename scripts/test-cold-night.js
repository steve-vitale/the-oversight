#!/usr/bin/env node
// test-cold-night.js (w9 2026-12-27, the lead's decision): a night is cold
// when it freezes by dawn (temperature.js nightFreezes: tempC at dawn below
// 0), not when the day's weather roll says 'cold' or the season's label
// does; every cold hurt goes through the real damage route with the cause
// 'cold' (hurtVillager for residents, addHealth for the bearer) and keeps
// its 1 HP floor ("Preserve nonlethal floors": whether cold may kill the
// starving, wounded or sick is Steve's question).
// Prepared scenes on non-goal seed 64101, na_eastern_woodlands, scenes in
// day order (fall, winter, summer). Usage: node scripts/test-cold-night.js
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
  const G = await K.load({ seed: 64101 });
  G.debugRegion = 'na_eastern_woodlands';
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village;
  v.health = v.health || {}; v.needs = v.needs || {};
  const mid = {}; let prev = null, start = 1;
  for (let d = 1; d <= 400; d++) { const id = (G.season(d) || {}).id; if (id !== prev) { if (prev && !mid[prev]) mid[prev] = Math.floor((start + d - 1) / 2); prev = id; start = d; } }
  ok('the region has fall, winter and summer', mid.fall && mid.winter && mid.summer && mid.fall < mid.winter && mid.winter < mid.summer, J(mid));
  const T = G.temperature;
  const NF = d => (typeof G.nightFreezes === 'function' ? G.nightFreezes(d) : null);

  // spies on the damage routes
  const hv = [], ah = [];
  const hv0 = G.hurtVillager, ah0 = G.addHealth;
  G.hurtVillager = function (vid, dmg, cause, st, ctx) { hv.push({ vid, dmg, cause, min: ctx && ctx.minHealth }); return hv0.apply(this, arguments); };
  G.addHealth = function (n, o) { if (n < 0) ah.push({ n, scene: o && o.scene, min: o && o.minHealth }); return ah0.apply(this, arguments); };
  // a prepared quiet night: nothing walks in (a wanderer, an encounter or a
  // grab would wake the sleeper before dawn's accounting)
  const quietSleep = () => {
    const ta0 = G.tickAction;
    G.tickAction = function () {
      const r = ta0.apply(this, arguments);
      this.pendingEncounter = null; if (this.state) { this.state.activeContest = null; this.state.wanderer = null; }
      if (this.tbfight) { try { this.tbEnd('fled'); } catch (e) { this.tbfight = null; } }
      return r;
    };
    const d0 = s.day;
    try { G.sleep(); } finally { G.tickAction = ta0; }
    return s.day > d0;
  };
  const burn0 = G.havenBurnLogs, noBurn = () => ({ logs: 0, pile: 0, stash: 0, branches: 0 });
  const home = () => (G.npcIds ? G.npcIds() : []).filter(id => !(v.away || {})[id]);
  const fireless = (day, weather, from) => {
    s.day = day; G.state.weather = weather;
    const ids = home(); ids.forEach(id => { v.health[id] = from; });
    v.hearth = { cold: false, owed: 0 };
    hv.length = 0; ah.length = 0;
    G.havenBurnLogs = noBurn; let o; try { o = G.havenUpkeepDay(); } finally { G.havenBurnLogs = burn0; }
    const cold = hv.filter(h => h.cause === 'cold');
    return { cold: o.cold, ids, hs: ids.map(id => v.health[id]), alive: ids.filter(id => (v.roster || []).includes(id)).length, hurt: cold.length, routed: cold.every(h => h.min === 1), bearer: ah.filter(a => a.scene === 'cold') };
  };

  // FALL: the season is not called cold; the night's sky decides
  G.state.weather = 'clear';
  const fC = T.tempC(mid.fall + 1, 0);
  ok('a clear fall night stays above freezing and is not cold', fC >= 0 && !NF(mid.fall), J(fC));
  G.state.weather = 'cold';
  const fK = T.tempC(mid.fall + 1, 0);
  ok('a cold snap in fall freezes by dawn and is a cold night', fK < 0 && NF(mid.fall), J(fK));
  const fallClear = fireless(mid.fall, 'clear', 50);
  ok('a fireless fall night above freezing hurts nobody', fallClear.cold && fallClear.hurt === 0 && fallClear.hs.every(h => h === 50), J(fallClear));
  const fallSnap = fireless(mid.fall, 'cold', 50);
  ok('a fireless fall night that freezes hurts everyone at home, by the cold, the floor kept', fallSnap.hurt === fallSnap.ids.length && fallSnap.ids.length > 0 && fallSnap.routed && fallSnap.hs.every(h => h === 47), J(fallSnap));

  // WINTER: a clear night freezes
  G.state.weather = 'clear';
  ok('a clear winter night freezes by dawn', NF(mid.winter), J(T.tempC(mid.winter + 1, 0)));
  const winFloor = fireless(mid.winter, 'clear', 2);
  ok('a fireless winter night takes a resident at 2 HP to 1, never 0', winFloor.hs.every(h => h === 1) && winFloor.alive === winFloor.ids.length && winFloor.routed, J(winFloor));
  ok('the bearer at Haven takes the same night through addHealth, the cause cold, floor 1', winFloor.bearer.length === 1 && winFloor.bearer[0].min === 1 && winFloor.bearer[0].n === -3, J(winFloor.bearer));

  // the bearer out on open ground, no fire, a clear winter night
  const t = G.travelTargets().filter(t => { const tl = G.tileAt(t.x, t.y); return tl && tl.type !== 'haven' && tl.type !== 'oldhaven'; })[0];
  G.travelTo(t.x, t.y, true);
  for (const m of G.worldMonsters().filter(m => m.tx === G.map.px && m.ty === G.map.py)) G.removeWorldMonster(m);
  G.state.wanderer = null;
  v.wood = Math.max(v.wood || 0, 60); v.hearth = { cold: false, owed: 0 };
  s.day = mid.winter; G.state.weather = 'clear';
  ok('out there the bed is the cold ground', G.sleepQuality() === 'ground', G.sleepQuality());
  const pw = (G.sleepPreview() || {}).warn || '';
  ok('the button warns of a freezing night before you sleep', /A freezing night — sleeping exposed will hurt you/.test(pw), pw);
  // awake through it: nightfall on open ground (advancePart into the night)
  G.dayPart = 2; s.dayTicks = 256; s.health = 5; s.energy = 50; ah.length = 0;
  const saidA = []; const syA = G.say; G.say = function (m) { saidA.push(String(m)); return syA.apply(this, arguments); };
  try { G.advancePart(); } finally { G.say = syA; }
  const aw = ah.filter(a => a.scene === 'cold');
  ok('awake at nightfall on a clear winter night, the cold takes its 12 through addHealth, floor 1: 5 -> 1', aw.length === 1 && aw[0].n === -12 && aw[0].min === 1 && Math.round(s.health) === 1, J([aw, s.health]));
  ok('and says what it took', saidA.some(m => /stay up through the freezing night.*-4 health/.test(m)), J(saidA.filter(m => /freezing/.test(m))));
  G.dayPart = 3; s.dayTicks = 384; s.kcal = 3000; s.hydration = 80; s.health = 12; s.energy = 20; s.trauma = 0;
  ah.length = 0;
  ok('the winter night is slept through to dawn', quietSleep());
  const cut = ah.filter(a => a.scene === 'cold');
  ok('a clear winter night on the cold ground takes its cut through addHealth, the cause cold, floor 1', cut.length >= 1 && cut.every(a => a.min === 1) && cut[0].n === -15, J(cut));
  ok('the bearer wakes at 1 HP, alive', Math.round(s.health) === 1 && !G.over, J([s.health, G.over]));

  // the village feels the deep cold (temperature.js villagerStress) through
  // the same route: a winter morning in a cold snap
  G.state.weather = 'cold';
  const wr0 = G.rollWeather; G.rollWeather = () => 'cold';
  const ids = home(); ids.forEach(id => { v.health[id] = 50; });
  hv.length = 0;
  try { G.endDay(); } finally { G.rollWeather = wr0; }
  const vs = hv.filter(h => h.cause === 'cold' && h.dmg === 3);
  ok('the deep cold works on residents through hurtVillager, the cause cold, floor 1', T.tempC(s.day, 1) <= -5 && vs.length > 0 && vs.every(h => h.min === 1), J({ t: T.tempC(s.day, 1), vs: vs.length, all: hv.map(h => h.cause) }));

  // SUMMER: the roll says 'cold', the night is warm
  const sumK = fireless(mid.summer, 'cold', 50);
  ok('a summer night the roll calls cold does not freeze and hurts nobody', !NF(mid.summer) && sumK.hurt === 0, J({ t: T.tempC(mid.summer + 1, 0), hurt: sumK.hurt }));
  s.day = mid.summer; G.state.weather = 'cold';
  if (G.playerTile().type === 'haven') { const t2 = G.travelTargets().filter(t => { const tl = G.tileAt(t.x, t.y); return tl && tl.type !== 'haven' && tl.type !== 'oldhaven'; })[0]; G.travelTo(t2.x, t2.y, true); }
  for (const m of G.worldMonsters().filter(m => m.tx === G.map.px && m.ty === G.map.py)) G.removeWorldMonster(m);
  const ps = (G.sleepPreview() || {}).warn || '';
  ok('no freezing warning on a warm night, whatever the roll says', !/freezing/i.test(ps), ps);
  G.dayPart = 2; s.dayTicks = 256; s.health = 50; ah.length = 0;
  G.advancePart();
  ok('awake at nightfall on a warm night the roll calls cold: no cold', ah.filter(a => a.scene === 'cold').length === 0, J(ah));
  G.dayPart = 3; s.dayTicks = 384; s.kcal = 3000; s.hydration = 80; s.health = 12; s.energy = 20; s.trauma = 0;
  ah.length = 0;
  ok('the summer night is slept through to dawn', quietSleep());
  ok('the bearer sleeps a warm night on the ground without the cold\'s cut, and heals', ah.filter(a => a.scene === 'cold').length === 0 && s.health > 12, J([s.health, ah]));

  // hurtVillager's floor on its own: never heals, never below
  const r = home()[0];
  v.health[r] = 2; G.hurtVillager = hv0;
  G.hurtVillager(r, 30, 'cold', null, { minHealth: 1, nonviolent: true });
  const a1 = v.health[r];
  G.hurtVillager(r, 30, 'cold', null, { minHealth: 1, nonviolent: true });
  ok('hurtVillager keeps a caller\'s floor: 2 -> 1 -> 1, alive', a1 === 1 && v.health[r] === 1 && (v.roster || []).includes(r), J([a1, v.health[r]]));

  process.stdout.write('\n' + pass + ' passed, ' + fail + ' failed\n');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
