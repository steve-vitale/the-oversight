#!/usr/bin/env node
'use strict';
// Whoever a bleed finishes at the start of their turn does not take the turn
// (statusEffects.js seTickFighter, 2026-12-24). The fight going on around them
// is not a reason to swing: a friend and a beast both used to strike once dead.
// Usage: node scripts/godpath/test-bled-out-still.js [seed]
const K = require('./lib'), T = K.reporter('bled-out-still');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 7;

(async () => {
  const G = await K.load({ seed });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village, me = G.villagerId;
  const [a1] = v.roster.filter(x => x !== me && G.npcAge(x) >= 18);
  s.day = 30; v.party = []; v.npcAbilities = {}; s.abilities = []; s.backgroundAbilities = []; s.equipped = {};
  G.genDetail = () => Array.from({ length: 9 }, () => Array(9).fill('grass'));
  const D = G.data || globalThis.Scattering.data || {};
  const mdef = JSON.parse(JSON.stringify((D.monsters || []).find(m => m && m.name === 'Dustboar') || {}));
  const pal = (id, o) => Object.assign({ key: 'v_' + id, kind: 'villager', villagerId: id, name: G.displayName(id), hp: 100, maxHp: 100, speed: 4, ai: 'brave', mx: 4, my: 5, alive: true, fled: false }, o);
  const beast = (key, o) => Object.assign({ key, kind: 'monster', name: 'The beast', mdef, hp: 300, maxHp: 300, speed: 3, mx: 5, my: 5, alive: true, fled: false }, o);
  // hits: blows landed on anyone while this one's turn runs
  function turn(who, others, act) {
    const p = { key: 'p', kind: 'player', name: 'You', hp: 100, maxHp: 100, speed: 4, mx: 0, my: 0, alive: true, fled: false };
    s.health = 100; s.mx = 0; s.my = 0;
    const all = [p, who, ...others];
    G.tbfight = { id: 'bled', fighters: all, order: all.map(x => x.key), turnIdx: 1, round: 2, over: false, result: null, terraform: {} };
    let blows = 0; const d0 = G.tbDamage; G.tbDamage = function () { blows++; return d0.apply(this, arguments); };
    try { G[act](who); } finally { G.tbDamage = d0; }
    return { blows, over: !G.tbfight || G.tbfight.over };
  }
  const bleed = (o) => { G.applyStatus(o, 'bleed', { source: 'a test', by: 'x', silent: true }); o.statuses.find(x => x.id === 'bleed').ticked = true; return o; }; // an old wound: a new one's first tick finishes nobody

  T.section('a friend');
  let b = bleed(pal(a1)), r = turn(b, [beast('m_0')], 'tbVillagerTurn');
  T.ok('control: bleeding but standing, beside the beast, they strike', b.alive && r.blows > 0, String(r.blows));
  // the same person, one drop from the end
  b = bleed(pal(a1, { hp: 1 })); const asked = []; const fs = G.applyFighterState; G.applyFighterState = function (x) { if (x === b) asked.push(x); return fs.apply(this, arguments); };
  try { r = turn(b, [beast('m_0')], 'tbVillagerTurn'); } finally { G.applyFighterState = fs; }
  T.ok('the bleed finishes them and the fight goes on', !b.alive && !r.over);
  T.ok('and they strike nobody, and their turn ends there', r.blows === 0 && !asked.length, r.blows + ' ' + asked.length);

  T.section('a beast');
  const acted = (hp) => {
    const m = bleed(beast('m_0', { hp })); let past = false;
    const fz = G.seFizzle; G.seFizzle = function (x) { if (x === m) past = true; return fz.apply(this, arguments); };
    let q; try { q = turn(m, [beast('m_1', { mx: 8, my: 8 })], 'tbMonsterTurn'); } finally { G.seFizzle = fz; }
    return { past, alive: m.alive, over: q.over };
  };
  let q = acted(1);
  T.ok('one of two bleeds out, and its turn ends there', !q.alive && !q.over && !q.past, JSON.stringify(q));
  q = acted(200);
  T.ok('control: still standing, it takes its turn', q.alive && q.past, JSON.stringify(q));

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
