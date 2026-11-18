#!/usr/bin/env node
'use strict';
// test-haven-rout.js — THE WAR COMES HOME (Steve 2026-11-17, picked "Both,
// war first": raids that can really break Haven, kill and scatter people,
// take the pantry, end the village if it isn't prepared). On the live
// runtime (shared kit, seeded harness): after a raid night's fights, raiders
// still standing in Haven who outnumber the able defenders at home break
// the village (havenGrowth.js havenRout, migration.json rout): unsheltered
// people scatter to other villages and the stores are sacked.
// Failing controls: enough able defenders, no rout; one raider is not a
// rout; sheltered people never scatter; with havenRout removed from the
// raid night, a raid that leaves Haven overrun breaks nothing.
// Never writes into the repo.
const K = require('./lib'), T = K.reporter('haven-rout');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  const R0 = G.data.migration.rout;
  T.ok('rules load from data', R0 && R0.scatterChance > 0 && R0.pantryTake > 0 && R0.minStanding >= 1);

  function scene(o) {
    K.newRun(G);
    const v = G.state.village;
    G.state.systemArrived = true; G.state.scholar.day = 60;
    const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
    v.pantry = [{ name: 'Stores', kcalEach: 1000, units: 40, spoilDay: 999 }];
    v.away = {}; v.health = {};
    const npcs = v.roster.filter(id => id !== G.villagerId);
    npcs.slice(0, o.away | 0).forEach(id => { v.away[id] = { day: 60 }; });
    if (o.sheltered) { const sh = new Set(npcs); G.isSheltered = (id) => sh.has(id); } else G.isSheltered = () => false;
    const mdef = G.data.monsters.find(m => (m.wave | 0) === 4) || G.data.monsters[0];
    const raiders = [];
    for (let i = 0; i < (o.raiders | 0); i++) { const m = G.spawnWorldMonster(mdef, hx, hy, {}); m.raidBorn = true; raiders.push(m); }
    return { v, hx, hy, raiders, npcs };
  }
  const pantry = (v) => (v.pantry || []).reduce((n, it) => n + (it.kcalEach || 0) * (it.units || 0), 0);
  const region = () => (G.state.otherVillages || []).reduce((n, o) => n + (o.population | 0), 0) + G.state.village.roster.length;

  T.section('overrun: raiders standing outnumber the able defenders');
  {
    const S = scene({ raiders: 4, away: 9 }); // 2 at home, 4 raiders
    const p0 = pantry(S.v), r0 = S.v.roster.length, g0 = region();
    const says = K.captureSays(G);
    const out = G.havenRout(S.raiders, S.hx, S.hy);
    says.restore();
    T.ok('the village breaks', !!out && out.standing === 4, JSON.stringify(out));
    T.ok('the stores are sacked by pantryTake', pantry(S.v) < p0 && out.kcal > 0 && Math.abs(out.kcal - p0 * R0.pantryTake) < 1000, `${p0} -> ${pantry(S.v)}`);
    T.ok('those who ran are gone from Haven, and land in other villages', S.v.roster.length === r0 - out.scattered.length && region() === g0, JSON.stringify({ ran: out.scattered.length, r0, now: S.v.roster.length }));
    T.ok('it is said aloud', says.some(l => /Haven breaks/.test(l)));
    T.ok('never the bearer, never the people away', S.v.roster.includes(G.villagerId) && S.npcs.slice(0, 9).every(id => S.v.roster.includes(id)));
  }
  {
    // over many nights, scattering lands near scatterChance of the unsheltered at home
    let ran = 0, could = 0;
    for (let i = 0; i < 40; i++) { const S = scene({ raiders: 8, away: 5 }); could += S.npcs.length - 5; ran += G.havenRout(S.raiders, S.hx, S.hy).scattered.length; }
    T.ok('scattering happens at about scatterChance', Math.abs(ran / could - R0.scatterChance) < 0.12, (ran / could).toFixed(2));
  }

  T.section('controls');
  { const S = scene({ raiders: 4, away: 0 }); T.ok('CONTROL: 11 able defenders at home against 4: no rout', G.havenRout(S.raiders, S.hx, S.hy) === null); }
  { const S = scene({ raiders: 1, away: 11 }); T.ok('CONTROL: one raider alone is not a rout', G.havenRout(S.raiders, S.hx, S.hy) === null); }
  { const S = scene({ raiders: 3, away: 9 }); S.raiders.forEach(m => { m.hp = 0; }); T.ok('CONTROL: raiders killed in the night rout no one', G.havenRout(S.raiders, S.hx, S.hy) === null); }
  {
    const S = scene({ raiders: 5, away: 0, sheltered: true });
    const r0 = S.v.roster.length;
    const out = G.havenRout(S.raiders, S.hx, S.hy);
    T.ok('everyone sheltered: the stores are sacked, nobody scatters', !!out && out.scattered.length === 0 && S.v.roster.length === r0);
  }

  T.section('wired into the raid night');
  const src = K.readSrc('src/js/havenGrowth.js');
  T.ok('havenRaidTick calls havenRout after the fights and tallies it', /rout = this\.havenRout\(raiders, hx, hy\)/.test(src) && /rs\.routs = \(rs\.routs \|\| 0\) \+ 1/.test(src));
  {
    // A real raid night: everyone away but two, a full pantry, monsters near.
    let routs = 0, nights = 0;
    const real = G.havenRout;
    for (let i = 0; i < 30 && !routs; i++) {
      const S = scene({ raiders: 0, away: 9 });
      const mdef = G.data.monsters.find(m => (m.wave | 0) === 4) || G.data.monsters[0];
      for (let k = 0; k < 6; k++) G.spawnWorldMonster(mdef, S.hx, S.hy, {});
      S.v.lastRaidDay = 0;
      G.curveAt = () => ({ raidChance: 1, raidCooldown: 1, raidExtra: 2, raidMax: 10, raidCarryOn: 0, raidTopWave: 0 });
      if (G.havenRaidTick()) nights++;
      routs = (S.v.raidStats || {}).routs | 0;
    }
    T.ok('a real raid night that leaves Haven overrun breaks it', nights > 0 && routs > 0, JSON.stringify({ nights, routs }));
    G.havenRout = () => null;
    let routs2 = 0;
    for (let i = 0; i < 10; i++) {
      const S = scene({ raiders: 0, away: 9 });
      const mdef = G.data.monsters.find(m => (m.wave | 0) === 4) || G.data.monsters[0];
      for (let k = 0; k < 6; k++) G.spawnWorldMonster(mdef, S.hx, S.hy, {});
      S.v.lastRaidDay = 0; G.havenRaidTick();
      routs2 += (S.v.raidStats || {}).routs | 0;
    }
    T.ok('FAILING CONTROL: with havenRout removed, the same nights break nothing', routs2 === 0);
    G.havenRout = real;
  }
  T.done();
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
