#!/usr/bin/env node
// test-waking-cold.js (w12 2026-12-27, the lead's call): the awake body's
// cold is the air's, as the night's is (test-cold-night.js). The day shiver
// (game.js advancePart), rest's shiver (doAction 'rest') and the night
// part's shiver (temperature.js stressTick) shiver when this part's air is below
// 0 °C (temperature.js airFreezes), not when the day's weather roll says
// 'cold'. One tax per part: the day shiver charges dawn, midday and dusk
// as each ends; the night part's shiver charges the night as it begins.
// winsupport's restReady mirror reads the same test. The morning's "A cold
// snap" and cold_blooded's food refund follow the coming dawn's air too.
// Prepared scenes on non-goal seed 64101, na_eastern_woodlands, the bearer
// on open ground with no fire. Usage: node scripts/test-waking-cold.js
'use strict';
const path = require('path');
const K = require(path.join(__dirname, 'godpath', 'lib.js'));
const WS = require(path.join(__dirname, 'policies', 'winsupport.js'));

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
  const s = G.state.scholar;
  const mid = {}; let prev = null, start = 1;
  for (let d = 1; d <= 400; d++) { const id = (G.season(d) || {}).id; if (id !== prev) { if (prev && !mid[prev]) mid[prev] = Math.floor((start + d - 1) / 2); prev = id; start = d; } }
  ok('the region has fall, winter and summer', mid.fall && mid.winter && mid.summer, J(mid));
  const T = G.temperature;
  ok('airFreezes is the game\'s', typeof G.airFreezes === 'function' && T && typeof T.airFreezes === 'function');

  // the bearer out on open ground, nothing walking in
  const t = G.travelTargets().filter(t => { const tl = G.tileAt(t.x, t.y); return tl && tl.type !== 'haven' && tl.type !== 'oldhaven'; })[0];
  G.travelTo(t.x, t.y, true);
  const clear = () => {
    for (const m of G.worldMonsters().filter(m => m.tx === G.map.px && m.ty === G.map.py)) G.removeWorldMonster(m);
    G.state.wanderer = null; G.pendingEncounter = null; G.state.activeContest = null;
  };
  clear();
  ok('exposed: off Haven, no shelter, no fire, not cold-blooded', G.playerTile().type !== 'haven' && G.location !== 'haven' && !G.shelteredFromSky() && !G.nearFire() && !G.hasAbility('cold_blooded'),
    J([G.playerTile().type, G.location, G.shelteredFromSky(), G.nearFire()]));

  const said = []; const sy = G.say;
  G.say = function (m) { said.push(String(m)); return sy.apply(this, arguments); };
  // the waking shivers' kcal lines (the night's own bite is test-cold-night's)
  const shiverLines = () => said.filter(m => /kcal shivering|Shivering burns fuel|No shiver tax/.test(m));
  // one part ending: the kcal the cold took, and what was said
  const partEnds = (day, weather, part) => {
    s.day = day; G.state.weather = weather; G.dayPart = part; s.dayTicks = part * 128 + 120;
    s.kcal = 3000; s.hydration = 80; s.health = 80; s.energy = 80; said.length = 0;
    const air = [T.tempC(day, part), T.tempC(day, part + 1)];
    clear(); G.advancePart(); clear();
    return { took: 3000 - s.kcal, air, lines: shiverLines() };
  };

  // the roll says cold, the air is warm: no shiver
  const sumK = partEnds(mid.summer, 'cold', 1);
  ok('a summer midday the roll calls cold is not freezing', sumK.air[0] >= 0 && !(T.tempC(mid.summer, 1) < 0), J(sumK.air));
  ok('and the day shiver takes nothing and says nothing', sumK.took === 0 && sumK.lines.length === 0, J(sumK));
  const fallK = partEnds(mid.fall, 'cold', 1);
  ok('a fall cold snap\'s midday above freezing takes no shiver', fallK.air[0] >= 0 && fallK.took === 0 && fallK.lines.length === 0, J(fallK));

  // the roll says clear, the air freezes: the day shiver bites, once
  const winC = partEnds(mid.winter, 'clear', 1);
  ok('a clear winter midday freezes', winC.air[0] < 0 && T.tempC(mid.winter, 1) < 0, J(winC.air));
  ok('and the day shiver takes its 20, once, saying the freezing air did', winC.took === 20 && winC.lines.length === 1 && /freezing air steals your warmth.*-20 kcal/.test(winC.lines[0]), J(winC));
  ok('nothing said calls it a cold snap', !said.some(m => /cold snap/i.test(m)), J(said.filter(m => /snap/i.test(m))));
  const winK = partEnds(mid.winter, 'cold', 0);
  ok('a freezing winter dawn in a cold snap takes the same 20, not twice', winK.air[0] < 0 && winK.took === 20 && winK.lines.length === 1, J(winK));

  // the night is the night shiver's, on the same air test
  const eveC = partEnds(mid.winter, 'clear', 2);
  ok('a clear winter dusk above freezing, its night freezing: only the night shiver, 12', eveC.air[0] >= 0 && eveC.air[1] < 0 && eveC.took === 12 && eveC.lines.length === 1 && /Freezing|Shivering burns fuel/.test(eveC.lines[0]), J(eveC));
  // another winter day: the night line is said once a day (sayOnceToday)
  const eveK = partEnds(mid.winter - 1, 'cold', 2);
  ok('a freezing dusk and night in a cold snap: the dusk\'s 20 and the night\'s 12, each once', eveK.air[0] < 0 && eveK.air[1] < 0 && eveK.took === 32 && eveK.lines.length === 2, J(eveK));
  const eveS = partEnds(mid.summer, 'cold', 2);
  ok('a summer night the roll calls cold: no night shiver', eveS.air[1] >= 0 && eveS.took === 0, J(eveS));
  // a dawn begun after the night is not charged at its start
  const dawn = partEnds(mid.winter, 'clear', 3);
  ok('the day\'s end charges no shiver at the new dawn\'s start', dawn.lines.filter(m => /steals your warmth|as the light goes/.test(m)).length === 0, J(dawn.lines));

  // rest: the shiver is the air's
  const rest = (day, weather) => {
    s.day = day; G.state.weather = weather; G.dayPart = 1; s.dayTicks = 130;
    s.kcal = 3000; s.hydration = 80; s.health = 50; s.energy = 30; said.length = 0;
    clear();
    const ready = WS.restReady(G);
    G.doAction('rest');
    clear();
    return { energy: s.energy, health: s.health, ready, part: G.dayPart, air: T.tempC(day, 1), lines: said.filter(m => /rest/i.test(m)) };
  };
  const rS = rest(mid.summer, 'cold');
  ok('resting on a summer midday the roll calls cold recovers: energy past 40, health up', rS.part === 1 && rS.energy > 40 && rS.health > 50, J(rS));
  ok('and the rest line does not claim the cold kept the recovery', !rS.lines.some(m => /won't let go/.test(m)), J(rS.lines));
  const rW = rest(mid.winter, 'clear');
  ok('resting exposed on a clear freezing winter midday: energy stops at 40, no healing', rW.part === 1 && rW.energy === 40 && rW.health === 50, J(rW));
  ok('and the rest line says the freezing air kept it', rW.lines.some(m => /freezing air won't let go/.test(m)), J(rW.lines));
  ok('winsupport\'s restReady reads the same air: ready in summer, not in the freezing midday', rS.ready === true && rW.ready === false, J([rS.ready, rW.ready]));

  // the coming day (endDay's roll): the morning's cold snap and
  // cold_blooded's food refund follow the coming dawn's air, not the word
  ok('cold_blooded is held for the refund', K.giveAbility(G, 'cold_blooded', { force: true }) || G.hasAbility('cold_blooded'));
  const dayEnds = (day, roll) => {
    s.day = day; G.dayPart = 3; s.dayTicks = 3 * 128 + 120;
    s.kcal = 1000; s.hydration = 80; s.health = 80; said.length = 0;
    const wr0 = G.rollWeather; G.rollWeather = () => roll;
    clear();
    try { G.endDay(); } finally { G.rollWeather = wr0; }
    clear();
    return { dawnC: T.tempC(day + 1, 0), weather: G.state.weather, snap: said.filter(m => /^A cold snap/.test(m)).length, refund: said.filter(m => /^Cold-blooded: your body budgets/.test(m)).length };
  };
  const eS = dayEnds(mid.summer, 'cold');
  ok('a summer day the roll calls cold, its dawn warm: no cold snap is announced', eS.weather === 'cold' && eS.dawnC >= 0 && eS.snap === 0, J(eS));
  ok('and the cold-blooded body is refunded nothing', eS.refund === 0, J(eS));
  const eW = dayEnds(mid.winter, 'cold');
  ok('a winter cold snap, its dawn freezing: announced once, and the cold-blooded body refunded', eW.dawnC < 0 && eW.snap === 1 && eW.refund === 1, J(eW));
  const eC = dayEnds(mid.winter + 1, 'clear');
  ok('a clear winter day whose dawn freezes: no snap announced, but the cold-blooded body is refunded', eC.dawnC < 0 && eC.snap === 0 && eC.refund === 1, J(eC));

  // a villager's cold_blooded (villager-magic.js magicBody, at the evening
  // meals after the coming day's roll) follows the same coming dawn
  const v = G.state.village;
  const vid = (v.roster || []).find(id => id !== G.villagerId && !(G.vpOf(id) || {}).dead);
  const ab0 = v.npcAbilities, sy0 = v.npcSynergies;
  const villagerNeed = (day, roll) => { s.day = day; G.state.weather = roll; v.npcAbilities = { [vid]: ['cold_blooded'] }; v.npcSynergies = { [vid]: [] }; const a = G.magicBody(vid, 2000); v.npcAbilities = { [vid]: [] }; const b = G.magicBody(vid, 2000); return { dawnC: T.tempC(day + 1, 0), withCard: a, without: b }; };
  ok('fixture: a living villager', !!vid);
  const vS = villagerNeed(mid.summer, 'cold'), vW = villagerNeed(mid.winter + 1, 'clear');
  ok('a villager\'s cold_blooded saves nothing on a summer day the roll calls cold', vS.dawnC >= 0 && vS.withCard > vS.without * 0.9, J(vS));
  ok('and saves on a clear winter day whose dawn freezes', vW.dawnC < 0 && vW.withCard < vW.without * 0.9, J(vW));
  v.npcAbilities = ab0; v.npcSynergies = sy0;

  G.say = sy;
  process.stdout.write(`\n${pass} passed, ${fail} failed\n`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
