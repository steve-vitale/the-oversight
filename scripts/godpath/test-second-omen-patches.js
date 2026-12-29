#!/usr/bin/env node
'use strict';
// Second Omen strikes two patches (C41, 2026-12-28). Steve's pick: "Yes, two
// patches, so a party splits." Its first line, now back in use: "TWO
// patches of sky go white. It is showing you where NOT to stand. Split up."
// It had always struck one ring around the Herald. Now one patch lands on
// the one it aims at, and the second on whoever of that side stands nearest
// the aim outside the first. People standing together are standing in it.
// Where people stand decides; nothing is drawn.
// The failing control is the game before: a ring around the Herald, nobody
// in it at range.
// Usage: node scripts/godpath/test-second-omen-patches.js [seed]
const K = require('./lib'), T = K.reporter('second-omen-patches');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 20261228;

(async () => {
  const G = await K.load({ seed });
  K.newRun(G);
  const mdef = G.data.monsters.find(x => x.id === 'herald');
  const omen = mdef.attacks.find(a => a.name === 'Second Omen');
  T.ok('its first line is the one it says', /TWO patches of sky go white/.test(omen.telegraph) && /Split up/.test(omen.telegraph), omen.telegraph);
  const scene = (people) => {
    const fighters = [{ key: 'p', kind: 'player', name: 'You', hp: 100, maxHp: 100, mx: people[0][0], my: people[0][1], alive: true, fled: false }];
    people.slice(1).forEach(([x, y], i) => fighters.push({ key: 'v_' + i, kind: 'villager', name: 'Friend ' + i, hp: 100, maxHp: 100, mx: x, my: y, alive: true, fled: false }));
    const h = { key: 'm_0', kind: 'monster', id: 'herald', mdef, name: 'the Herald', hp: 800, maxHp: 800, mx: 0, my: 0, alive: true, fled: false };
    fighters.push(h);
    G.tbfight = { fighters, order: fighters.map(f => f.key), turnIdx: 0, round: 1, over: false, result: null };
    const cells = new Set(G.tbPatternCells(h, omen.pattern, people[0][0], people[0][1]).map(c => c.cx + ',' + c.cy));
    const hit = fighters.filter(f => f.kind !== 'monster' && cells.has(f.mx + ',' + f.my)).map(f => f.key);
    return { cells, hit, h };
  };

  T.section('a party standing apart');
  let r = scene([[2, 6], [7, 2]]);
  T.ok('two patches: one on you, one on the friend standing off', r.hit.includes('p') && r.hit.includes('v_0'), JSON.stringify(r.hit));
  T.ok('each a patch of nine squares: 18 in all', r.cells.size === 18, String(r.cells.size));
  T.ok('nothing around the Herald itself', !r.cells.has('1,1') && !r.cells.has('0,1'));

  T.section('a party bunched together');
  r = scene([[5, 5], [6, 5], [8, 1]]);
  T.ok('the first patch takes both who stand together, the second the one apart', ['p', 'v_0', 'v_1'].every(k => r.hit.includes(k)), JSON.stringify(r.hit));

  T.section('alone');
  r = scene([[5, 5]]);
  T.ok('nobody else there: one patch', r.cells.size === 9 && r.hit.length === 1, `${r.cells.size} ${JSON.stringify(r.hit)}`);
  T.ok('it lands where you stand from where it is (no ring to step out of)', G.tbBlowReach(omen.pattern) === Infinity);
  G.tbfight = null;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
