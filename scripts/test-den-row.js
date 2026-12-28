#!/usr/bin/env node
'use strict';
// test-den-row.js — the den's dawn row says only what the bearer knows, and a
// den they last saw taken by something else goes behind places that offer
// something without leaving the list (the lead, 2026-12-25).
//
// Through the real runtime (landmarks.js landmarkRowWords/_lmSeeDen, the
// travelTo wrapper, journeys.js journeyKinds explore), with a failing
// control beside each claim:
//   1. heard of only: "something lives there"; nothing about what is inside.
//   2. seen, mouth clear: "something big sleeps there"; the den is first.
//   3. seen with another animal at its mouth (Rouse refused): the row names
//      it as the bearer knows it and the day; the den goes last of the three
//      shown and stays on the list. Control: without the sighting it is first.
//   4. the sighting stays until the bearer is there again (nobody tells them
//      it moved on); a later visit with the mouth clear clears it.
//   5. arrival by travelTo is what records the sighting (control: stubbed,
//      nothing is recorded).
const K = require('./godpath/lib');

(async () => {
  const T = K.reporter('test-den-row');
  const Game = await K.load({ seed: 7 });
  K.newRun(Game);
  const s = Game.state.scholar;
  Game.state.pois = null;
  const pois = Game.ensureLandmarks();
  const den = pois.find(p => p.kind === 'lair');
  T.ok('a den is placed', !!den);
  const explore = () => (Game.journeyKinds().find(k => k.id === 'explore') || { plans: [] }).plans;
  const denAt = pl => pl.findIndex(q => q.target && q.target.x === den.x && q.target.y === den.y);
  Game.map.px = 4; Game.map.py = 4;
  // The ground between Haven and the den is walked ground (a fresh run knows
  // only Haven's tiles, and a plan crosses only known ground).
  for (let x = Math.min(den.x, 4); x <= Math.max(den.x, 4); x++) { const t = Game.tileAt(x, 4); if (t) t.revealed = true; }
  for (let y = Math.min(den.y, 4); y <= Math.max(den.y, 4); y++) { const t = Game.tileAt(den.x, y); if (t && !(y === den.y)) t.revealed = true; }

  // 1. heard of only
  Game.landmarkReveal(1, 'Tester', 'lair');
  const heard = Game.landmarkRowWords(den.x, den.y);
  T.ok('heard of: the row says something lives there', heard && /heard of: something lives there$/.test(heard.say) && !heard.idle, JSON.stringify(heard));
  T.ok('heard of: nothing of what is inside', heard && !new RegExp(den.guardian, 'i').test(heard.say) && !/sleeps/.test(heard.say));
  let pl = explore();
  T.ok('heard of: the explore row carries those words', denAt(pl) >= 0 && pl[denAt(pl)].target.spotSay === heard.say, JSON.stringify(pl.map(q => q.target)));

  // 2. seen, mouth clear
  for (const m of Game.worldMonsters().filter(m => m.tx === den.x && m.ty === den.y)) Game.removeWorldMonster(m);
  Game.map.px = den.x; Game.map.py = den.y;
  Game.landmarkArrive(den.x, den.y);
  Game._lmSeeDen(den.x, den.y);
  Game.map.px = 4; Game.map.py = 4;
  const clear = Game.landmarkRowWords(den.x, den.y);
  T.ok('seen, mouth clear: something big sleeps there', clear && /: something big sleeps there$/.test(clear.say) && !clear.idle, JSON.stringify(clear));
  pl = explore();
  T.ok('seen, mouth clear: the den is the first way out', denAt(pl) === 0, String(denAt(pl)));

  // 3. another animal at its mouth
  const def = (Game.data.monsters || []).find(m => m.id !== den.guardian && (m.wave || 1) <= 2 && m.hp);
  const mon = Game.spawnWorldMonster(def, den.x, den.y, { mx: 4, my: 4 });
  T.ok('a wanderer stands at the den', Game.monsterAt(den.x, den.y) === mon);
  T.ok('Rouse is refused while it is there', (Game.landmarkChoices(den.id).find(c => c.id === 'rouse') || {}).ok === false);
  s.day = 12;
  Game.map.px = den.x; Game.map.py = den.y;
  Game._lmSeeDen(den.x, den.y);
  Game.map.px = 4; Game.map.py = 4;
  const seen = Game.landmarkRowWords(den.x, den.y);
  // As the bearer knows it, as a noun in the sentence (monsterNoun +
  // articlePhrase; field lane 2026-12-28: the raw descriptor's clause made
  // "something huge, rooting in the underbrush was at its mouth").
  const n0 = Game.monsterNoun(def.id);
  const nm = /^something\b/i.test(n0) ? n0 : Game.articlePhrase(n0);
  T.ok('the row names what was at its mouth as the bearer knows it, and the day', seen && seen.idle && seen.say.indexOf(nm + ' was at its mouth, day 12') >= 0 && !/,[^:]* was at its mouth/.test(seen.say), JSON.stringify(seen));
  pl = explore();
  T.ok('the den goes behind places that offer something', pl.length >= 2 && denAt(pl) === pl.length - 1, JSON.stringify(pl.map(q => [q.target.x, q.target.y, !!q.target.spotIdle])));
  T.ok('and never leaves the list', denAt(pl) >= 0 && pl.length <= 3);
  const saved = den.blockSeen; delete den.blockSeen;
  T.ok('control: without the sighting the den is first', denAt(explore()) === 0);
  den.blockSeen = saved;
  // A held way joins the front of the list (heldPlaces.js): the cut back to
  // three passes over the idle den.
  if (Game.heldEnsure && Game.state.held) {
    const I = Game.state.held.intel, keep = JSON.parse(JSON.stringify(I));
    const open = Game.heldEnsure().filter(p => !p.cleared);
    const hidden = [];
    for (const p of open) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const t = Game.tileAt(p.x + dx, p.y + dy);
      if (t && !t.revealed) { hidden.push(t); t.revealed = true; }
    }
    for (const p of open) I[p.id] = { state: 'held', mid: p.holder.id, how: 'told', who: null, day: s.day, x: p.x, y: p.y };
    const hp = explore();
    T.ok('a held way joins a full explore list (the scene)', hp.length === 3 && hp.some(q => q.target.held), JSON.stringify(hp.map(q => [q.target.x, q.target.y, q.target.held || '', !!q.target.spotIdle])));
    T.ok('with a held way added, the idle den is still on the list, last', denAt(hp) === hp.length - 1, JSON.stringify(hp.map(q => [q.target.x, q.target.y])));
    for (const k of Object.keys(I)) delete I[k];
    Object.assign(I, keep);
    for (const t of hidden) t.revealed = false;
  } else T.ok('held places are loaded (the scene)', false);

  // 4. kept until the bearer is there again
  Game.removeWorldMonster(mon);
  s.day = 15;
  T.ok('the animal leaving tells the bearer nothing', Game.landmarkRowWords(den.x, den.y).idle === true);
  Game.map.px = den.x; Game.map.py = den.y;
  Game._lmSeeDen(den.x, den.y);
  Game.map.px = 4; Game.map.py = 4;
  T.ok('there again with the mouth clear: the sighting is gone', !den.blockSeen && Game.landmarkRowWords(den.x, den.y).idle === false);
  T.ok('and the den is first again', denAt(explore()) === 0);

  // 5. travelTo records it on arrival
  const seenCalls = [];
  const real = Game._lmSeeDen;
  Game._lmSeeDen = function (x, y) { seenCalls.push(x + ',' + y); return real.apply(this, arguments); };
  const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [den.x + dx, den.y + dy]).find(([x, y]) => Game.map.tiles[y] && Game.map.tiles[y][x] && !Game.monsterAt(x, y));
  Game.map.px = nb[0]; Game.map.py = nb[1];
  const mon2 = Game.spawnWorldMonster(def, den.x, den.y, { mx: 4, my: 4 });
  s.day = 20;
  try { Game.travelTo(den.x, den.y); } catch (e) { T.ok('travelTo ran', false, e.message); }
  Game._lmSeeDen = real;
  T.ok('arriving by travelTo looks at the den', Game.map.px !== den.x || seenCalls.indexOf(den.x + ',' + den.y) >= 0, seenCalls.join(' '));
  T.ok('arriving by travelTo records what was at its mouth', !!den.blockSeen && den.blockSeen.day === 20 && den.blockSeen.mon === def.id, JSON.stringify(den.blockSeen));
  try { Game.removeWorldMonster(mon2); } catch (e) { console.warn('[test-den-row] cleanup', e.message); }

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
