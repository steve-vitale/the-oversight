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
  T.ok('rules load from data', R0 && Array.isArray(R0.runTempers) && R0.runTempers.length > 0 && !('scatterChance' in R0) && R0.pantryTake > 0 && R0.minStanding >= 1);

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
    // Since 2026-12-16 the rout breaks Haven outright (scatter.js; Steve:
    // "scatter with a couple villagers, get auto added to a party"): the
    // bearer and the party stay on the roster, on the road; everyone else
    // leaves it, to a home village, a neighbour or the road. (Before: each
    // unsheltered villager at home ran off with migration.json
    // rout.scatterChance and Haven stood on; test updated with the change.)
    const sc = out && out.scatter;
    const party = sc ? sc.party : [];
    const landed = sc ? sc.home.length + sc.neighbours.length + sc.wanderers.length : -1;
    T.ok('those who ran are gone from Haven; only the bearer and the party stay on its roster', !!sc && S.v.roster.length === 1 + party.length && landed === r0 - 1 - party.length && out.scattered.length === landed && G.scatterActive(), JSON.stringify({ ran: out.scattered.length, party: party.length, r0, now: S.v.roster.length }));
    T.ok('it is said aloud', says.some(l => /Haven breaks/.test(l)));
    T.ok('never the bearer; the party is the couple at home, never the people away', S.v.roster.includes(G.villagerId) && party.length === Math.min(2, S.npcs.length - 9) && party.every(id => S.npcs.slice(9).includes(id)));
    const villages = sc ? sc.home.length + sc.neighbours.length : 0;
    T.ok('nobody vanishes: those who reach a village are counted there', region() === g0 - (sc ? sc.wanderers.length : 0), JSON.stringify({ g0, now: region(), villages, wanderers: sc && sc.wanderers.length }));
  }
  {
    // Over many nights with someone unsheltered at home: Haven breaks every time.
    let broke = 0;
    for (let i = 0; i < 40; i++) { const S = scene({ raiders: 8, away: 5 }); const o = G.havenRout(S.raiders, S.hx, S.hy); if (o && o.scatter) broke++; }
    T.ok('a rout with most at home caught outside breaks Haven every time', broke === 40, `${broke}/40`);
  }
  {
    // Two caught outside, the rest sheltered at home (coordinator decision
    // 2026-12-16: one or two caught out do not break a Haven): Haven stands.
    // DESIGN CHANGE ON PURPOSE (w8 2026-12-18; Steve 2026-12-17: "ver few
    // things in this should be 'dice3 driven"): no scatterChance roll. Of
    // those caught outside, the frightened (rout.runTempers) run; the bold
    // hold. The same two people every night. Since 2026-12-17 the sheltered
    // hold the hall (havenRout counts them as able defenders), so this raid
    // outnumbers all 11 at home (was 8; test updated with the change).
    let broke = 0, right = 0;
    const nt = G.npcTemper;
    for (let i = 0; i < 20; i++) {
      const S = scene({ raiders: 12, away: 0 });
      const scared = S.npcs[0], brave = S.npcs[1];
      G.isSheltered = (id) => id !== scared && id !== brave;
      G.npcTemper = (id) => (id === scared ? R0.runTempers[0] : id === brave ? 'bold' : nt.call(G, id));
      const o = G.havenRout(S.raiders, S.hx, S.hy);
      G.npcTemper = nt;
      if (o && o.scatter) broke++;
      if (o && o.scattered.length === 1 && !S.v.roster.includes(scared) && S.v.roster.includes(brave)) right++;
    }
    T.ok('two caught outside among many sheltered: Haven never breaks', broke === 0, `${broke}/20`);
    T.ok('the frightened one runs and the bold one holds, every night', right === 20, `${right}/20`);
  }

  T.section('controls');
  { const S = scene({ raiders: 4, away: 0 }); T.ok('CONTROL: 11 able defenders at home against 4: no rout', G.havenRout(S.raiders, S.hx, S.hy) === null); }
  { const S = scene({ raiders: 1, away: 11 }); T.ok('CONTROL: one raider alone is not a rout', G.havenRout(S.raiders, S.hx, S.hy) === null); }
  { const S = scene({ raiders: 3, away: 9 }); S.raiders.forEach(m => { m.hp = 0; }); T.ok('CONTROL: raiders killed in the night rout no one', G.havenRout(S.raiders, S.hx, S.hy) === null); }
  {
    // The sheltered hold the hall (2026-12-17): 11 able behind the door
    // against 5 is no rout; against 12 the stores are sacked, nobody
    // scatters (was: 5 raiders sacked a fully sheltered Haven; test updated
    // with the change).
    const S0 = scene({ raiders: 5, away: 0, sheltered: true });
    T.ok('CONTROL: everyone sheltered and able, 11 against 5: they hold the hall, no rout', G.havenRout(S0.raiders, S0.hx, S0.hy) === null);
    const S = scene({ raiders: 12, away: 0, sheltered: true });
    const r0 = S.v.roster.length;
    const out = G.havenRout(S.raiders, S.hx, S.hy);
    T.ok('everyone sheltered but outnumbered: the stores are sacked, nobody scatters', !!out && out.scattered.length === 0 && S.v.roster.length === r0);
  }

  T.section('wired into the raid night');
  const src = K.readSrc('src/js/havenGrowth.js');
  T.ok('havenRaidTick calls havenRout after the fights and tallies it', /rout = this\.havenRout\(raiders, hx, hy\)/.test(src) && /rs\.routs = \(rs\.routs \|\| 0\) \+ 1/.test(src));
  {
    // A real raid night: everyone away but two, a full pantry, and a den of
    // six beside Haven whose raid is due. DESIGN CHANGE ON PURPOSE (Steve
    // 2026-12-17): raids come from a known den after its warnings, never a
    // roll, so the scene sets the den's raid as launched (K.raidDen).
    let routs = 0, nights = 0;
    const real = G.havenRout;
    for (let i = 0; i < 30 && !routs; i++) {
      const S = scene({ raiders: 0, away: 9 });
      const mdef = G.data.monsters.find(m => (m.wave | 0) === 4) || G.data.monsters[0];
      K.raidDen(G, { mdef, broodDef: mdef, brood: 5, stage: 2, launch: true });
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
      K.raidDen(G, { mdef, broodDef: mdef, brood: 5, stage: 2, launch: true });
      S.v.lastRaidDay = 0; G.havenRaidTick();
      routs2 += (S.v.raidStats || {}).routs | 0;
    }
    T.ok('FAILING CONTROL: with havenRout removed, the same nights break nothing', routs2 === 0);
    G.havenRout = real;
  }
  T.done();
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
