// test-titan-alone.js — Haven may face a titan alone when no neighbour has an
// adult left to send (Steve 2026-12-16, asked "in a bled-out region with no
// neighbour adult left, may Haven face a titan alone?": "Yes, alone is
// allowed"). It stays the same titan.
//
// Proves on the shared kit:
//   1. one living neighbour adult anywhere: the hard gate refuses, aloud
//   2. none left: roads.js titanAlone() is true, titanMusterReady opens, the
//      fight starts with no allies and the titan at its full strength, and
//      the bearer hears that nobody is coming
//   3. the finale's march floors fall to 0 alone, and stand at 2+ otherwise
//   4. a neighbour never met counts its population (adultShare), so an
//      unknown village with people in it is not "nobody left"
//
// Run: node scripts/godpath/test-titan-alone.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-titan-alone');

function bleed(G, keepOneAdult) {
  const vs = G.state.otherVillages || [];
  vs.forEach((v, i) => {
    v.population = 0;
    v.roster = [];
    if (keepOneAdult && i === 0) { v.population = 1; v.roster = [{ name: 'Wren', age: 34, alive: true }]; }
  });
}
function faceTitan(G, id) {
  const v = G.state.village;
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
  const tx = hx + 1 <= 8 ? hx + 1 : hx - 1;
  G.state.worldMonsters = (G.state.worldMonsters || []).filter(m => m && m.id !== id);
  const def = (G.data.monsters || []).find(m => m.id === id);
  const m = G.spawnWorldMonster(def, tx, hy, { titan: true });
  m.mx = 4; m.my = 3;
  G.map.px = tx; G.map.py = hy;
  G.state.scholar.mx = 4; G.state.scholar.my = 4;
  return m;
}

(async () => {
  const G = await K.load({ seed: 61951 });
  K.newRun(G);
  const id = 'herald';
  T.ok('the Herald is a titan', G.isTitan(id));

  T.section('4. a neighbour never met still counts its people');
  T.ok('a fresh region is not alone', G.titanAlone() === false, `region ${G.titanRegionFighters()} cap ${G.titanHavenCap()}`);

  T.section('1. one neighbour adult left: refused');
  bleed(G, true);
  T.ok('not alone with one adult left', G.titanAlone() === false);
  faceTitan(G, id);
  let says = K.captureSays(G);
  const r1 = G.startCombat(id);
  says.restore();
  T.ok('the hard gate refuses', r1 === null && !(G.tbfight && !G.tbfight.over), String(r1));
  T.ok('said aloud: you cannot face this alone', says.some(l => /cannot face this alone/.test(l)), says.slice(-1)[0]);
  const fl1 = G.finaleFloors();
  T.ok('finale floors stand (node >= 2, heart >= 2)', fl1.node >= 2 && fl1.heart >= 2, JSON.stringify(fl1));

  T.section('2. nobody left: alone is allowed');
  G.state.otherVillages[0].roster[0].alive = false;
  T.ok('titanAlone() when the last adult is gone', G.titanAlone() === true, `region ${G.titanRegionFighters()} cap ${G.titanHavenCap()}`);
  T.ok('titanMusterReady opens with no muster at all', G.titanMusterReady(id) === true);
  const m = faceTitan(G, id);
  const def = (G.data.monsters || []).find(d => d.id === id);
  says = K.captureSays(G);
  const r2 = G.startCombat(id);
  says.restore();
  const f = G.tbfight;
  T.ok('the fight starts', r2 !== null && !!f && !f.over, String(r2));
  const allies = f ? f.fighters.filter(x => x.kind !== 'monster' && x.key !== 'p') : [];
  T.ok('nobody fights beside the bearer', allies.length === 0, JSON.stringify(allies.map(a => a.key)));
  const tf = f ? f.fighters.find(x => x.kind === 'monster') : null;
  const fullHp = Array.isArray(def.hp) ? def.hp[0] : def.hp;
  T.ok('the titan is not made weaker', !!tf && (tf.maxHp || tf.hp) >= fullHp, tf && JSON.stringify({ hp: tf.hp, maxHp: tf.maxHp, def: def.hp }));
  T.ok('said aloud: nobody is coming', says.some(l => /Nobody is coming/.test(l)), says.join(' | ').slice(0, 300));
  try { if (G.tbfight && !G.tbfight.over) G.tbEnd('fled'); } catch (e) { G.tbfight = null; }

  T.section('3. the finale alone');
  const fl2 = G.finaleFloors();
  T.ok('finale floors are 0 alone', fl2.node === 0 && fl2.heart === 0, JSON.stringify(fl2));
  T.ok('the finale march may start alone', G.titanMusterReady('finale') === true);

  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
