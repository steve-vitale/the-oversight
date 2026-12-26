#!/usr/bin/env node
'use strict';
// A bleeding friend is on the fight card for as long as they bleed, and can be
// answered (fightChoices.js, game.js tbHoldWound, 2026-12-24). It used to be one
// line of log, pushed off by the next two, with nothing to press; people bled
// out of fights nobody knew they were dying in.
// Usage: node scripts/godpath/test-bleed-seen.js [seed]
const K = require('./lib'), T = K.reporter('bleed-seen');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 7;

(async () => {
  const G = await K.load({ seed });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village, me = G.villagerId;
  const [a1, a2] = v.roster.filter(x => x !== me && G.npcAge(x) >= 18);
  s.day = 60; G.state.systemArrived = true; v.party = []; v.npcAbilities = {}; s.abilities = []; s.backgroundAbilities = []; s.equipped = {};
  G.genDetail = () => Array.from({ length: 9 }, () => Array(9).fill('grass'));
  const pal = (id, o) => Object.assign({ key: 'v_' + id, kind: 'villager', villagerId: id, name: G.displayName(id), hp: 100, maxHp: 100, speed: 4, ai: 'brave', mx: 5, my: 4, alive: true, fled: false }, o);
  function fight(youAt, ...others) {
    const p = { key: 'p', kind: 'player', name: 'You', hp: 100, maxHp: 100, speed: 4, mx: youAt[0], my: youAt[1], alive: true, fled: false, moveLeft: 4 };
    const m = Object.assign(G.apBuildFighter('howl', 0, 0), { hp: 200, maxHp: 200, mx: 0, my: 0, telegraph: null });
    s.health = 100; s.mx = p.mx; s.my = p.my;
    const all = [p, ...others, m];
    G.tbfight = { id: 'seen', fighters: all, order: all.map(x => x.key), turnIdx: 0, round: 2, over: false, result: null, terraform: {} };
    return p;
  }
  const cut = (o, n) => { for (let i = 0; i < (n || 1); i++) G.applyStatus(o, 'bleed', { source: 'a test', by: 'x', silent: true }); return o; };
  const ids = () => G.fightChoices().choices.map(c => c.id);

  T.section('shown');
  let b = pal(a1), p = fight([4, 4], b);
  T.ok('control: nobody bleeding, nothing said and nothing offered', G.fightScene().bleeding.length === 0 && !ids().some(i => /^act:hold/.test(i)));
  cut(b);
  let row = G.fightScene().bleeding[0];
  T.ok('a bleeding friend is named on the card', row && row.text === b.name + ' is bleeding.' && !row.ends, JSON.stringify(row));
  for (let i = 0; i < 6; i++) G.say('Something else happens.');
  T.ok('and still is when other lines have come since', G.fightScene().bleeding.length === 1);
  b.hp = 5; row = G.fightScene().bleeding[0];
  T.ok('it says when it is all they have', row.ends && /has little left/.test(row.text), row.text);
  b.hp = 60; cut(b); row = G.fightScene().bleeding[0];
  T.ok('a second cut says the wound is worse', row.harder && row.text === b.name + ' took another cut and is bleeding harder.', row.text);
  b.hp = 20; T.ok('and that it is now all they have, where one cut was not', G.fightScene().bleeding[0].ends && !/another/.test((cut(p), G.fightScene().bleeding.find(x => x.key === 'p').text)));
  G.cureStatus(p, 'bleed', 'x');
  cut(p); T.ok('your own is said too', G.fightScene().bleeding.some(x => x.text === 'You are bleeding.'));

  T.section('answered');
  b = pal(a1, { hp: 5 }); p = fight([4, 4], b); cut(b);
  const c = G.fightChoices().choices.find(x => x.id === 'act:hold:' + b.key);
  T.ok('beside them, the wound can be held', !!c && c.check.ends && /would finish them/.test(c.promise), JSON.stringify(c));
  const adv = G.tbAfterPlayerAction; G.tbAfterPlayerAction = () => {};
  const r = G.fightChoose('act:hold:' + b.key);
  T.ok('it stops, for the action', r.ok && !G.hasStatus(b, 'bleed') && p.acted === true);
  G.seTickFighter(b);
  T.ok('and they lose no more', b.alive && b.hp === 5, String(b.hp));
  b = pal(a1, { hp: 3 }); fight([4, 4], b, pal(a2, { mx: 6, my: 6 })); cut(b);
  const stay = v.roster.slice(); G.seTickFighter(b); G.seTickFighter(b);
  T.ok('control: left alone, they bleed out', !b.alive, String(b.hp));
  v.roster = stay; 
  b = pal(a2); p = fight([4, 4], b); cut(p);
  T.ok('you can hold your own', G.fightChoose('act:hold:p').ok && !G.hasStatus(p, 'bleed'));
  b = pal(a2, { hp: 5 }); p = fight([4, 4], b); cut(b); p.acted = true;
  T.ok('not twice in a turn', G.tbHoldWound(b.key) === false && !!G.hasStatus(b, 'bleed'));

  T.section('out of reach');
  b = pal(a2, { hp: 6, mx: 7, my: 4 }); const other = pal(a1, { hp: 4, mx: 4, my: 7 }); p = fight([4, 4], b, other); cut(b);
  T.ok('from across the ground it is not offered, nor taken', !ids().includes('act:hold:' + b.key) && G.tbHoldWound(b.key) === false && !!G.hasStatus(b, 'bleed'));
  let go = G.fightChoices().choices.find(x => x.id === 'move:together');
  T.ok('going beside them is, before someone worse hurt who is not bleeding', go && go.check.key === b.key && go.check.bleeds, JSON.stringify(go && go.check));
  G.cureStatus(b, 'bleed', 'x'); go = G.fightChoices().choices.find(x => x.id === 'move:together');
  T.ok('control: nobody bleeding, the worst hurt', go && go.check.key === other.key && !go.check.bleeds);
  G.tbAfterPlayerAction = adv;

  // A new wound's first tick stops short, whoever wears it (first_tick_spares).
  T.section('a new wound is not a death yet');
  const spared = (o) => { G.seTickFighter(o); const one = o.alive && o.hp === 1; G.seTickFighter(o); return { one, two: !o.alive || o.hp <= 0 }; };
  const cheat = G.maybeCheatDeath, end = G.tbEnd; G.maybeCheatDeath = () => false; G.tbEnd = () => {};
  const keep = v.roster.slice();
  for (const who of ['friend', 'bearer', 'stranger', 'beast']) {
    b = pal(a2, { hp: who === 'friend' ? 3 : 100 }); p = fight([4, 4], b, pal(a1, { mx: 8, my: 8 })); const m = G.tbfight.fighters.find(x => x.key.indexOf('h_') === 0 || x.alienPid || x.mx === 0);
    const beast = { key: 'm_9', kind: 'monster', name: 'The beast', mdef: {}, hp: 3, maxHp: 30, speed: 3, mx: 8, my: 0, alive: true, fled: false }; G.tbfight.fighters.push(beast);
    const o = who === 'friend' ? b : who === 'bearer' ? p : who === 'stranger' ? m : beast; o.hp = 3; if (o === p) s.health = 3;
    cut(o); const q = spared(o);
    T.ok(who + ': the first tick leaves them one, the next finishes them', q.one && q.two, JSON.stringify(q)); v.roster = keep.slice(); G.over = false; s.health = 100;
  }
  G.maybeCheatDeath = cheat; G.tbEnd = end;

  // Their hands as well as yours, at the same price, by who they are.
  T.section('friends hold too');
  const temper = G.lureTemper, aff = G.pairAffinity; let hot = false, dislike = 0, blows = 0;
  G.lureTemper = () => hot ? 'hot' : 'steady'; G.pairAffinity = () => dislike;
  const hit = G.tbDamage; G.tbDamage = function () { blows++; return hit.apply(this, arguments); };
  const scene = (o, near, helper) => { const hurt = o || pal(a1, { hp: 5, mx: near[0], my: near[1] }), h = pal(a2, helper || {}); p = fight([4, 7], hurt, h); G.tbfight.fighters.find(x => x.mx === 0 && x.my === 0).mx = 6; blows = 0; return { hurt, h }; };
  let q = scene(null, [5, 5], { mx: 5, my: 1 }); cut(q.hurt); G.tbVillagerTurn(q.h);
  T.ok('one walks over and stops another\'s wound, and that is their turn', !G.hasStatus(q.hurt, 'bleed') && Math.max(Math.abs(q.h.mx - 5), Math.abs(q.h.my - 5)) === 1 && blows === 0, q.h.mx + ',' + q.h.my + ' ' + blows);
  dislike = -3; q = scene(null, [5, 5]); cut(q.hurt); G.tbVillagerTurn(q.h);
  T.ok('not for someone they are set against', !!G.hasStatus(q.hurt, 'bleed')); dislike = 0;
  q = scene(null, [5, 5]); q.hurt.hp = 100; cut(q.hurt); G.tbVillagerTurn(q.h);
  T.ok('nor for a wound that will not finish them', !!G.hasStatus(q.hurt, 'bleed'));
  q = scene(null, [8, 8], { mx: 0, my: 8 }); cut(q.hurt); G.tbVillagerTurn(q.h);
  T.ok('nor from where they cannot get to', !!G.hasStatus(q.hurt, 'bleed'));
  q = scene(null, [5, 5], { mx: 5, my: 1 }); cut(q.hurt); const dc = G.tbDangerCells; G.tbDangerCells = () => ({ has: () => true }); G.tbHoldTurn(q.h); G.tbDangerCells = dc;
  T.ok('nor through a blow already coming', !!G.hasStatus(q.hurt, 'bleed') && q.h.my === 1);
  const tr = v.trust = v.trust || {}; tr[a2] = 5;
  q = scene(null, [8, 0], { mx: 4, my: 6 }); p.hp = 5; s.health = 5; cut(p); G.tbVillagerTurn(q.h);
  T.ok('yours as well, from one who trusts you', !G.hasStatus(p, 'bleed'));
  tr[a2] = 0; q = scene(null, [8, 0], { mx: 4, my: 6 }); p.hp = 5; s.health = 5; cut(p); G.tbHoldTurn(q.h);
  T.ok('control: not from one who does not', !!G.hasStatus(p, 'bleed')); s.health = 100;
  q = scene(null, [8, 0]); q.h.hp = 5; cut(q.h); G.tbVillagerTurn(q.h);
  T.ok('their own, when they keep their head', q.h.alive && !G.hasStatus(q.h, 'bleed'));
  hot = true; q = scene(null, [8, 0]); q.h.hp = 9; cut(q.h); G.tbVillagerTurn(q.h);
  T.ok('a hot head swings on with it open', !!G.hasStatus(q.h, 'bleed')); hot = false;
  q = scene(null, [8, 0]); cut(q.h); q.h.hp = 60; G.tbVillagerTurn(q.h);
  T.ok('one turn, one tick', q.h.hp === 60 - G.seDef('bleed').tick.hp, String(q.h.hp));
  v.party = [a2]; q = scene(null, [8, 0]); cut(q.h); q.h.hp = 60;
  const ex = G.execOrder; let ordered = false; G.execOrder = function () { return (ordered = ex.apply(this, arguments)); };
  q.h.order = 'distract'; G.tbVillagerTurn(q.h); G.execOrder = ex;
  T.ok('and an order does not skip it', ordered && q.h.hp === 60 - G.seDef('bleed').tick.hp, String(q.h.hp)); v.party = [];
  q = scene(null, [5, 5], { mx: 5, my: 4 }); cut(q.hurt); q.h.hp = 60; cut(q.h); G.tbVillagerTurn(q.h);
  T.ok('nor does a turn spent on somebody else\'s wound', !G.hasStatus(q.hurt, 'bleed') && q.h.hp === 60 - G.seDef('bleed').tick.hp, String(q.h.hp));
  G.lureTemper = temper; G.pairAffinity = aff; G.tbDamage = hit; G.tbfight = null;

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
