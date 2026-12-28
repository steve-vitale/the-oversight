#!/usr/bin/env node
'use strict';
// A charge names whoever struck (C43, 2026-12-28). The scene is the 27131
// trace's, day 17: Hermann, one of the Company, turns on the bearer at Haven
// ("BETRAYAL. They started this."); Hannah stands with the bearer. Hannah's
// blow killed Hermann as he ran, and the bearer was charged with murder,
// convicted 12 to 1 and exiled. The lead's call:
//   - a fight the other side started is self-defence for everyone on yours:
//     an ally's blow there charges nobody;
//   - a blow that kills somebody running or done fighting can still come to
//     a moot, against the one who struck (a case through openCase);
//   - never against the bearer by default; the bearer's own blow is judged
//     as before.
// The failing control is the game before: every blow booked on the bearer.
// Usage: node scripts/godpath/test-charge-names-striker.js [seed]
const K = require('./lib'), T = K.reporter('charge-names-striker');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 27131;

(async () => {
  const G = await K.load({ seed });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village, me = G.villagerId;
  const [hannah, ...others] = v.roster.filter(x => x !== me && G.npcAge(x) >= 18);
  let hermann = null; // a different person in each scene: the dead stay dead
  s.day = 17; v.party = []; s.equipped = {};
  G.genDetail = () => Array.from({ length: 9 }, () => Array(9).fill('grass'));
  const events = []; const ve = G.villageEvent; G.villageEvent = function (k, o) { events.push([k, o && o.victim]); return ve.apply(this, arguments); };
  const deaths = []; const rd = G.registerDeath; G.registerDeath = function (d) { deaths.push(d); return rd.apply(this, arguments); };
  const scene = (o) => {
    events.length = 0; deaths.length = 0; hermann = others.shift();
    const p = { key: 'p', kind: 'player', name: 'You', hp: 100, maxHp: 100, speed: 4, mx: 4, my: 4, alive: true, fled: false, moveLeft: 4 };
    const ally = Object.assign(G.tbHumanFighter(hannah, 'villager', { mx: 5, my: 5 }), { hp: 90, maxHp: 100 });
    const h = Object.assign(G.tbHumanFighter(hermann, 'hostile', { mx: 5, my: 4 }), { hp: 5, maxHp: 100, _begged: true, _talked: true }, o);
    const all = [p, ally, h];
    G.tbfight = { id: 'betrayal-27131', fighters: all, order: all.map(x => x.key), turnIdx: 0, round: 4, over: false, result: null, terraform: {}, aggressor: 'npc', betrayal: true };
    return { p, ally, h };
  };
  const crimes = () => (G.justiceState().crimes || []).filter(c => c.type === 'murder' && c.victim === hermann);
  const cases = () => ((G.betrayalState().cases || []).filter(c => c.charge === 'murder' && c.target === hermann));
  const reset = () => { G.justiceState().crimes = []; };

  T.section("Hannah's blow, Hermann still in the fight");
  reset(); let x = scene();
  G.tbDamage(x.h.key, 999, x.ally.name, x.ally.key);
  T.ok('he is dead', !x.h.alive);
  T.ok('the bearer is charged with nothing', crimes().length === 0, JSON.stringify(G.justiceState().crimes));
  T.ok('no murder reaction against the bearer', !events.some(e => e[0] === 'murder'), JSON.stringify(events));
  T.ok('no case: self-defence for everyone on your side', cases().length === 0, JSON.stringify(cases()));
  const d1 = deaths.find(d => d.villagerId === hermann);
  T.ok('the death names Hannah as the one who struck, justified', !!d1 && d1.killerId === hannah && d1.justified === true, JSON.stringify(d1 && [d1.killerId, d1.justified]));

  T.section("Hannah's blow, Hermann running (the 27131 trace)");
  reset(); x = scene({ _running: true });
  G.tbDamage(x.h.key, 999, x.ally.name, x.ally.key);
  T.ok('the bearer is still charged with nothing', crimes().length === 0 && !events.some(e => e[0] === 'murder'), JSON.stringify([G.justiceState().crimes, events]));
  const c = cases()[0];
  T.ok('a murder case opens against Hannah, the one who struck', !!c && c.accused.length === 1 && c.accused[0] === hannah && c.status === 'open', JSON.stringify(c && [c.accused, c.status]));
  const d2 = deaths.find(d => d.villagerId === hermann);
  T.ok('the death names Hannah, not justified', !!d2 && d2.killerId === hannah && d2.justified === false, JSON.stringify(d2 && [d2.killerId, d2.justified]));

  T.section("the bearer's own blow, as before");
  reset(); x = scene();
  G.tbDamage(x.h.key, 999, 'you', 'p');
  T.ok('one murder reaction, the crime on the bearer as self-defence', events.filter(e => e[0] === 'murder').length === 1 && crimes().length === 1 && crimes()[0].justified === true, JSON.stringify([events, G.justiceState().crimes]));
  const d3 = deaths.find(d => d.villagerId === hermann);
  T.ok('the death names the bearer', !!d3 && d3.killerId === me, JSON.stringify(d3 && d3.killerId));
  T.ok('no case against anyone else', cases().length === 0, JSON.stringify(cases()));

  G.villageEvent = ve; G.registerDeath = rd;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
