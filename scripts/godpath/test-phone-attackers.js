#!/usr/bin/env node
'use strict';
// On a phone, a person who attacks you takes their turn, and a turn that breaks
// is counted, never hidden (game.js tbTakeTurn, tbTurnFailed, 2026-12-24).
// Usage: node scripts/godpath/test-phone-attackers.js [seed]
const K = require('./lib'), T = K.reporter('phone-attackers');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 7;

(async () => {
  const G = await K.load({ seed });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village, a1 = v.roster.find(x => x !== G.villagerId && G.npcAge(x) >= 18);
  s.day = 30; G.state.systemArrived = true; v.party = [];
  G.genDetail = () => Array.from({ length: 9 }, () => Array(9).fill('grass'));
  const quiet = console.warn, timer = setTimeout, queue = [];
  const fight = (make) => {
    s.health = 100; s.mx = 4; s.my = 4; G.over = false; G.turnErrors = []; queue.length = 0;
    const p = { key: 'p', kind: 'player', name: 'You', hp: 100, maxHp: 100, speed: 4, mx: 4, my: 4, alive: true, fled: false, moveLeft: 0, acted: true };
    const h = make(); Object.assign(h, { mx: 5, my: 4 });
    G.tbfight = { id: 'phone', betrayal: true, betrayer: a1, fighters: [p, h], order: ['p', h.key], turnIdx: 0, round: 2, over: false, result: null, terraform: {} };
    return h;
  };
  const person = () => Object.assign(G.tbHumanFighter(a1, 'hostile', { mx: 5, my: 4 }), { hp: 100, maxHp: 100, _begged: true, _talked: true });
  // The paced loop, its timers driven here.
  const paced = () => {
    globalThis.window = { dispatchEvent() {} }; globalThis.setTimeout = (f) => { queue.push(f); return 1; }; console.warn = () => {};
    try { const f = G.tbfight; G.tbAdvanceAsync(); for (let i = 0; i < 20 && queue.length && !(G.tbIsPlayerTurn() && f.round > 2); i++) queue.shift()(); }
    finally { delete globalThis.window; globalThis.setTimeout = timer; console.warn = quiet; }
  };
  let took = [], blows = 0;
  const hit = G.tbDamage; G.tbDamage = function (k) { if (k === 'p') blows++; return hit.apply(this, arguments); };
  for (const k of ['tbHostileTurn', 'tbMonsterTurn', 'tbAlienTurn']) { const f = G[k]; G[k] = function () { took.push(k); return f.apply(this, arguments); }; }

  fight(person); paced();
  T.ok('somebody who attacks you takes a person\'s turn, and strikes', took.join() === 'tbHostileTurn' && blows === 1, took.join() + ' ' + blows);
  T.ok('nothing broke', G.turnErrors.length === 0, JSON.stringify(G.turnErrors));
  T.ok('and then it is your turn', G.tbIsPlayerTurn() && G.tbfight.round === 3);

  const ht = G.tbHostileTurn; G.tbHostileTurn = () => { throw new Error('broke'); };
  const h = fight(person); paced(); G.tbHostileTurn = ht;
  T.ok('a turn that breaks is counted', G.turnErrors.length === 1 && G.turnErrors[0].key === h.key && G.turnErrors[0].message === 'broke', JSON.stringify(G.turnErrors));
  T.ok('and the fight goes on', G.tbIsPlayerTurn() && G.tbfight.round === 3 && !G.tbfight.over);
  T.ok('it is not saved with the run', !JSON.stringify(G.state).includes('turnErrors'));

  const at = G.tbAlienTurn; G.tbAlienTurn = () => { throw new Error('broke'); }; took = [];
  fight(() => G.apBuildFighter('howl', 5, 4)); paced(); G.tbAlienTurn = at;
  T.ok('a stranger\'s too, and nobody else\'s turn is taken in its place', G.turnErrors.length === 1 && took.join() === 'tbMonsterTurn' && G.tbIsPlayerTurn(), JSON.stringify([G.turnErrors, took]));
  G.tbDamage = hit; G.tbfight = null;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
