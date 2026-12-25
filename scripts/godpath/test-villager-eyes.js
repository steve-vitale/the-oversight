#!/usr/bin/env node
// Eyes in the Back in a villager's hands (2026-12-25). Beside the bearer on
// the road, the beast that has found you is no surprise, by the bearer's own
// rule. Away, a thing that lies in wait gets nothing for hiding from them or
// from whoever they walk with. The beast stays a beast: it is as easy to see
// as one that never hid, no easier. It teaches its holder only when nothing
// else would have warned the group. A gift that lies still does none of it.
// Usage: node scripts/godpath/test-villager-eyes.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('villager-eyes');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 12;

(async () => {
  const G = await K.load({ seed });
  const rnd = Math.random, EYES = 'eyes_in_back';
  let s, v, id, other;
  const said = []; const say = G.say; G.say = function (m) { said.push(String(m)); return say.apply(this, arguments); };
  function fresh(held, theirs) {
    G.over = false; G.won = false; G.tbfight = null;
    let z = seed; Math.random = () => (z = (z * 16807) % 2147483647) / 2147483647;
    try { K.newRun(G); } finally { Math.random = rnd; }
    s = G.state.scholar; v = G.state.village;
    [id, other] = v.roster.filter(x => x !== G.villagerId && G.npcAge(x) >= 18);
    s.day = 60; s.health = 100; s.kcal = 6000; s.abilities = []; s.backgroundAbilities = []; s.activeSynergies = []; s.giftDays = {}; s.statuses = [];
    G.state.systemArrived = true; G.isNight = () => false;
    v.npcSynergies = {}; v.npcGifts = {}; v.npcGiftDays = {}; v.npcRest = {}; v.npcAbilities = { [id]: held || [], [other]: theirs || [] };
    v.health = Object.assign({}, v.health, { [id]: 100, [other]: 100 }); G.npcNeeds(id).hunger = 20; G.npcNeeds(other).hunger = 20;
    said.length = 0;
  }
  const xp = who => { const r = ((v.npcGifts || {})[who] || {})[EYES]; return r ? r.level + '.' + (r.xp || 0) : '-'; };

  T.section('on the road beside you');
  // The wanderer walks onto your ground. with: who came along; near: do they stand here.
  function met(o) {
    fresh(o.held, []);
    if (o.mine) s.abilities = [{ id: EYES, level: 1, xp: 0 }];
    if (o.rest) v.npcRest = { [id]: 1 };
    v.followers = o.with === false ? [] : [id]; v.party = [];
    G.map.px = 6; G.map.py = 6; const node = G.npcNode; G.npcNode = w => (w === id && o.near !== false) ? { nx: 6, ny: 6 } : { nx: 0, ny: 0 };
    const safe = G.isSafeTile, mon = G.monsterAt, coming = G.monsterComing; G.isSafeTile = () => false; G.monsterAt = () => (o.claimed ? { id: 'deer' } : null); G.monsterComing = () => null;
    if (o.skin) { const h = G.hasStatus; G.hasStatus = (w, n) => n === 'eurika' ? true : h.call(G, w, n); G._h = h; }
    s.day = 60; G.wanderer = { x: 6, y: 6, dir: 1, monsterId: 'bulldozer', bornDay: 60 }; G.encounterDone = false;
    try { G.checkEncounter(); } finally { G.npcNode = node; G.isSafeTile = safe; G.monsterAt = mon; G.monsterComing = coming; if (G._h) { G.hasStatus = G._h; delete G._h; } }
    return { warned: !!(G.wanderer && G.wanderer.warned), saw: said.some(l => /turns right round/.test(l)), mine: said.some(l => /back-eyes/.test(l)), xp: xp(id), still: !!G.wanderer };
  }
  const a = met({ held: [EYES] });
  T.ok('they turn round first, and it does not come as a surprise', a.warned && a.saw && !a.mine, JSON.stringify(a));
  T.ok('the beast is still out there: only the surprise went', a.still);
  T.ok('it taught them', a.xp === '1.1', a.xp);
  T.ok('control: the same walk with somebody who has no such eyes', !met({ held: [] }).warned);
  T.ok('control: somebody who has them but is not walking with you', !met({ held: [EYES], with: false }).warned);
  T.ok('control: somebody who follows you but stands on other ground', !met({ held: [EYES], near: false }).warned);
  T.ok('control: on a hungry day it lies still and warns nobody', !met({ held: [EYES], rest: true }).warned);
  const b = met({ held: [EYES], claimed: true });
  T.ok('a beast that would have gone round you anyway teaches nothing', b.warned && b.xp === '-', JSON.stringify(b));
  const c = met({ held: [EYES], skin: true });
  T.ok('nor does one your own skin would have told you about', c.warned && c.xp === '-', JSON.stringify(c));
  const d = met({ held: [], mine: true });
  T.ok('the bearer\'s own still works, in their own words', d.warned && d.mine && !d.saw, JSON.stringify(d));

  T.section('asleep in the tent');
  {
    const tent = held => { fresh(held); v.followers = [id]; const node = G.npcNode, on = G.npcsOnNode; G.npcsOnNode = () => [id]; s.insideTent = { mx: 4, my: 4 }; G.pendingInTent = false;
      try { G.wandererTentBreach('hushwolf'); } finally { G.npcNode = node; G.npcsOnNode = on; }
      return { inside: !!G.pendingInTent, coming: !!G.pendingEncounter, woke: said.some(l => /has you by the arm/.test(l)), xp: xp(id) }; };
    const on = tent([EYES]), off = tent([]);
    T.ok('they have you out the other side before it is in; it still has to be faced', !on.inside && on.coming && on.woke && on.xp === '1.1', JSON.stringify(on));
    T.ok('control: without them it is in there with you', off.inside && !off.woke, JSON.stringify(off));
  }

  T.section('away from Haven');
  const mon = b => G.data.monsters.find(m => m.behavior === b && !m.titan);
  const hides = mon('ambush'), loud = mon('territorial');
  // how watchful they must be to see this beast first
  function meet(def, watch, o) {
    v.npcGiftDays = {}; v.npcRest = o.rest ? { [id]: 1 } : {};
    v.npcAbilities[id] = o.held || []; v.npcAbilities[other] = o.theirs || [];
    v.npcGifts = { [id]: { [EYES]: { level: o.level || 1, xp: 0 } }, [other]: { [EYES]: { level: 1, xp: 0 } } };
    v.health[id] = 100; G.agencyOf(id).wary = { [id]: watch };
    return G.fieldFight(id, def, null, { awareness: true, rng: () => 0.5, allies: o.theirs ? 1 : 0, allyVids: o.theirs ? [other] : [], expedition: true });
  }
  const need = (def, o) => { for (let w = 0; w <= 1.0001; w += 0.01) if (meet(def, w, o).outcome === 'evade') return +w.toFixed(2); return 9; };
  fresh([]);
  // a pack that isn't already past seeing (nobody's odds go below one in twenty)
  const quiet = G.data.monsters.find(m => m.behavior === 'pack' && !m.titan && need(m, {}) <= 0.9);
  T.ok('fixture: a pack somebody could see coming', !!quiet);
  const plain = need(hides, {}), eyes = need(hides, { held: [EYES] });
  T.ok('a thing that lies in wait is seen sooner, by what its hiding was worth', Math.abs((plain - eyes) - 0.15) < 0.021, JSON.stringify({ plain, eyes }));
  T.ok('the same when it is the one beside them who has the eyes', need(hides, { held: [], theirs: [EYES] }) === eyes);
  T.ok('control: somebody beside them with no such eyes', need(hides, { held: [], theirs: [] }) === plain);
  T.ok('control: a gift lying still for want of food', need(hides, { held: [EYES], rest: true }) === plain);
  T.ok('a beast that hides from nobody is no easier to see', need(loud, { held: [EYES] }) === need(loud, {}));
  T.ok('at first a quiet pack still comes quietly', need(quiet, { held: [EYES] }) === need(quiet, {}));
  T.ok('deeper on, it does not', Math.abs(need(quiet, {}) - need(quiet, { held: [EYES], level: 2 }) - 0.10) < 0.021);
  T.ok('and that depth is one they can feel, theirs only', G.giftDepthGives(EYES, 2, id) && !G.giftDepthGives(EYES, 2, 'player') && !G.giftDepthGives(EYES, 3, id));
  const mid = (plain + eyes) / 2, r = meet(hides, mid, { held: [EYES] }), got = xp(id);
  T.ok('one it saw for them teaches it, and the account says why', r.outcome === 'evade' && got === '1.1' && r.log.some(l => /turned round before/.test(l)), JSON.stringify({ o: r.outcome, got }));
  const sure = meet(hides, plain + 0.05, { held: [EYES] });
  T.ok('control: one they would have seen first anyway teaches nothing', sure.outcome === 'evade' && xp(id) === '1.0' && !sure.log.some(l => /turned round before/.test(l)), xp(id));
  meet(hides, mid, { held: [], theirs: [EYES] });
  T.ok('the lesson goes to the one with the eyes', xp(other) === '1.1' && xp(id) === '1.0', xp(id) + ' ' + xp(other));

  T.section('what it costs');
  fresh([EYES]);
  T.ok('it works now, so they eat for it, as the bearer does', G.magicPrice(id) === 100 && G.villagerAbilityUsable(EYES) === 'cast' && !G.villagerGiftEmpty(EYES), String(G.magicPrice(id)));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
