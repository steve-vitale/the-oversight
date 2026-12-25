#!/usr/bin/env node
// Dowsing without the coin (2026-12-25). The stick pulls to the nearest water
// that isn't on your map, if it is within a walk, and the same ground always
// gives the same answer. "Nothing" is only said when there is nothing: water
// you already know is called that. A villager's asks the same reader from the
// ground they reached, no farther than they walked, and you learn it when they
// tell you at home, never from afar.
// Usage: node scripts/godpath/test-dowsing.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('dowsing');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 12;

(async () => {
  const G = await K.load({ seed });
  const rnd = Math.random, D = 'dowsing';
  let s, v, id;
  const said = [], say = G.say; G.say = function (m) { said.push(String(m)); return say.apply(this, arguments); };
  // Dry ground everywhere but where it is asked for.
  function fresh(water, o) {
    o = o || {}; G.over = false; G.won = false; G.tbfight = null;
    let z = seed; Math.random = () => (z = (z * 16807) % 2147483647) / 2147483647;
    try { K.newRun(G); } finally { Math.random = rnd; }
    s = G.state.scholar; v = G.state.village; id = v.roster.find(x => x !== G.villagerId && G.npcAge(x) >= 18);
    s.day = 20; s.kcal = 3000; s.backgroundAbilities = []; s.abilities = o.mine === false ? [] : [{ id: D, name: D, level: 1, xp: 0 }];
    G.state.systemArrived = true; G.state.weather = 'clear'; G.map.px = 4; G.map.py = 4; s.seenTiles = { '4,4': { k: 'v' } };
    for (const row of G.map.tiles) for (const t of row) { if (t.type !== 'haven') t.type = 'grove'; t.revealed = false; }
    for (const [x, y] of water) G.tileAt(x, y).type = 'creek';
    v.npcAbilities = { [id]: o.theirs ? [D] : [] }; v.npcGifts = {}; v.npcGiftDays = {}; v.npcRest = {}; v.away = {}; v.waterTales = {};
    said.length = 0;
  }
  const press = r => { const k = s.kcal; said.length = 0; Math.random = () => r; try { G.activateAbility(D); } finally { Math.random = rnd; } return { line: said.find(l => /\(dowsing\)/.test(l)) || '', paid: k - s.kcal, xp: s.abilities[0].xp || 0 }; };

  T.section('the stick in your own hands');
  for (const r of [0, 0.5, 0.71, 0.99]) { fresh([[6, 5], [1, 1]]); const a = press(r);
    T.ok(`it points, whatever the dice say (${r})`, /water, south-east\. 3 tiles/.test(a.line) && G.mapSeen(6, 5) === 'shared' && !G.mapSeen(1, 1), a.line); }
  fresh([[6, 5], [1, 1]]); press(0.5); const b = press(0.5);
  T.ok('the next time it goes to the next nearest you haven\'t found', /water, north-west\. 6 tiles/.test(b.line) && G.mapSeen(1, 1) === 'shared', b.line);
  const xp = b.xp, c = press(0.5);
  T.ok('with none left to find it says you know the water, not that there is none', /water you already know/.test(c.line) && !/no water within/.test(c.line), c.line);
  T.ok('...it costs the same food, and teaches nothing', c.paid === b.paid && c.paid > 0 && c.xp === xp, JSON.stringify({ c, b }));
  fresh([]); const d = press(0);
  T.ok('dry ground: it hangs still and says so, and the food is spent', /There is no water within a walk/.test(d.line) && d.paid === b.paid, JSON.stringify(d));
  fresh([[8, 8]]); G.map.px = 0; G.map.py = 0; const far = press(0);
  T.ok('water farther than a day part\'s walk is not felt', G.dowseReach() === 14 && !G.mapSeen(8, 8) && /There is no water within a walk/.test(far.line), far.line);
  for (const kind of ['wetland', 'pond']) { fresh([[5, 4]]); G.tileAt(5, 4).type = kind; press(0); T.ok(`a ${kind} is water too`, G.mapSeen(5, 4) === 'shared'); }
  T.ok('nothing on the card or the button promises a chance', !/%/.test(G.data.abilities.find(a => a.id === D).description) && G.activatableAbilities().some(a => a.id === D) && !G.activatableAbilities().some(a => a.id === D && /%/.test(a.desc || '')));

  T.section('a villager comes home');
  const water = [[7, 4], [1, 4]]; // three east of Haven, three west
  const xpv = () => { const r = ((v.npcGifts || {})[id] || {})[D]; return r ? r.level + '.' + (r.xp || 0) : '-'; };
  fresh(water, { theirs: true, mine: false }); G.dowserHome(id, { nx: 6, ny: 4 }, true);
  T.ok('they felt the water past where they went, and tell you', G.mapSeen(7, 4) === 'shared' && !G.mapSeen(1, 4) && said.some(l => /Water\. East of here/.test(l)), said.join(' | '));
  T.ok('the map says who told you', /shown to you by someone/.test(G.sharedTileNote(7, 4)));
  T.ok('it taught them', xpv() === '1.1', xpv());
  fresh(water, { theirs: true, mine: false }); G.dowserHome(id, { nx: 5, ny: 4 }, true);
  T.ok('no farther than they walked: one step out, two short of it', !G.mapSeen(7, 4) && !said.length && xpv() === '-');
  fresh(water, { theirs: false, mine: false }); G.dowserHome(id, { nx: 6, ny: 4 }, true);
  T.ok('control: the same walk by somebody without the gift', !G.mapSeen(7, 4) && !said.length);
  fresh(water, { theirs: true, mine: false }); v.npcRest = { [id]: 1 }; G.dowserHome(id, { nx: 6, ny: 4 }, true);
  T.ok('control: on a hungry day it lies still', !G.mapSeen(7, 4));
  fresh(water, { theirs: true, mine: false }); G.markSeen(7, 4, 'visited'); G.dowserHome(id, { nx: 6, ny: 4 }, true);
  T.ok('water you already know is not news, and teaches nothing', !said.length && xpv() === '-');
  fresh(water, { theirs: true, mine: false }); G.map.px = 0; G.map.py = 0; G.dowserHome(id, { nx: 6, ny: 4 }, false);
  T.ok('while you are out, nothing reaches your map', !G.mapSeen(7, 4) && !said.length && !!v.waterTales[id]);
  v.away[id] = { nx: 2, ny: 2, purpose: 'visit' }; const step = G.expeditionLeg; G.expeditionLeg = () => {};
  const rest = () => { const r = v.roster; v.roster = []; try { G.agencyTick(); } finally { v.roster = r; } };
  rest(); T.ok('...nor when they are home and you are not', !G.mapSeen(7, 4));
  G.map.px = 4; G.map.py = 4; rest(); T.ok('...nor when you are home and they are not', !G.mapSeen(7, 4));
  v.away = {}; rest(); T.ok('both home: you hear it', G.mapSeen(7, 4) === 'shared' && said.some(l => /Water\. East of here/.test(l)) && !v.waterTales[id]);
  G.expeditionLeg = step;
  fresh(water, { theirs: true, mine: false }); G.dowserHome(id, { nx: 6, ny: 4 }, false); G.markSeen(7, 4, 'visited'); said.length = 0;
  T.ok('found it yourself meanwhile: they have nothing to tell', !G.waterTale(id) && !said.length && xpv() === '-');

  T.section('from the road itself');
  fresh([[8, 4]], { theirs: true, mine: false });
  { const st = G.agencyState(); st.exped = { [id]: { tx: 6, ty: 4, dist: 2, legs: 0, sinceDay: 20, sincePart: 0, duration: 9, finds: [], encounters: [] } };
    v.away[id] = { nx: 6, ny: 4, purpose: 'expedition' }; G.npcSetNode(id, 5, 4); (v.health = v.health || {})[id] = 100;
    const mons = G.worldMonsters; G.worldMonsters = () => []; try { G.expeditionLeg(id, 4, 4, true); } finally { G.worldMonsters = mons; }
    T.ok('an expedition remembers the farthest ground it stood on', st.exped[id] && st.exped[id].far && st.exped[id].far.nx === 6 && st.exped[id].far.d === 2, JSON.stringify(st.exped[id] && st.exped[id].far));
    delete v.away[id]; G.expeditionReturn(id, true);
    T.ok('...and what they felt from there comes home with them', G.mapSeen(8, 4) === 'shared', String(G.mapSeen(8, 4))); }
  T.ok('it works now, so they eat for it', G.magicPrice(id) === 25 && !G.villagerGiftEmpty(D), String(G.magicPrice(id)));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
