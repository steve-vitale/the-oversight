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
    G.map.px = 6; G.map.py = 6; const node = G.npcNode; G.npcNode = () => ({ nx: 4, ny: 4 }); // the map keeps a companion at Haven while they walk with you
    v.away = o.gone ? { [id]: { purpose: 'forage', sinceDay: 60, sincePart: 0, duration: 4 } } : {};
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
  T.ok('control: somebody of yours who is off on a trip of their own', !met({ held: [EYES], gone: true }).warned);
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

  T.section('a night with nobody near');
  // One night on this ground, at this bed. who: the ids standing here with you.
  function night(o) {
    fresh([], []);
    if (o.mine) s.abilities = [{ id: EYES, level: 1, xp: 0 }];
    if (o.lies) s.giftRest = 1;
    const node = G.npcNode, q = G.sleepQuality, tick = G.tickAction, d0 = s.day, nf = G.nightFreezes;
    G.nightFreezes = () => !!o.cold; // PREPARED: whether tonight freezes by dawn (lead 2026-12-27: that, not the roll, is a cold night)
    G.npcNode = w => (o.who || []).includes(w === id ? 'id' : w === other ? 'other' : '') ? { nx: 6, ny: 6 } : { nx: 0, ny: 0 };
    G.pendingEncounter = null; G.pendingInTent = false; s.insideTent = null; G.wanderer = null;
    G.map.px = 6; G.map.py = 6; G.sleepQuality = () => o.bed; G.state.weather = o.cold ? 'cold' : 'clear';
    G.dayPart = 3; s.dayTicks = G.TIME.TICKS_PER_BATCH * 2; s.kcal = 6000; s.hydration = 100; s.health = 30; s.energy = 40; s.trauma = 0; s.statuses = [];
    v.followers = o.walks === 'follower' ? [id] : []; v.party = o.walks === 'party' ? [id] : [];
    v.away = o.gone ? { [id]: { purpose: 'forage', sinceDay: s.day, sincePart: 0, duration: 4 } } : {};
    if (o.dead) G.getPerson(o.dead === 'other' ? other : id).dead = true;
    G.tickAction = () => { s.day = d0 + 1; };  // the night passes; only the body's account is under test
    let pre;
    try { pre = G.sleepPreview(); G.sleep(); } finally { G.npcNode = node; G.sleepQuality = q; G.tickAction = tick; G.nightFreezes = nf; if (o.dead) G.getPerson(o.dead === 'other' ? other : id).dead = false; }
    return { hp: Math.round(s.health) - 30, energy: s.energy, shown: pre.heal, warned: /eyes in your back/.test(pre.warn || ''), row: !!pre.eyesWarn, told: said.some(l => /the eyes in your back never closed/.test(l)) };
  }
  const beds = ['bunk', 'tent', 'hall', 'fireside', 'coldhall', 'ground'];
  const wide = beds.map(b => night({ bed: b, mine: true })), shut = beds.map(b => night({ bed: b }));
  T.ok('every bed rests you like the next worse one', beds.slice(0, 5).every((b, i) => wide[i].hp === shut[i + 1].hp), JSON.stringify([wide, shut].map(x => x.map(y => y.hp))));
  T.ok('the cold ground, with nothing worse under it, rests you less than itself', wide[5].hp > 0 && wide[5].hp < shut[5].hp, wide[5].hp + ' ' + shut[5].hp);
  T.ok('and on any bed you wake short of rest', wide.every((x, i) => x.energy === shut[i].energy - G.EYES_REST) && G.EYES_REST > 0, JSON.stringify(wide.map(x => x.energy)));
  T.ok('it is said before you lie down, with the healing you will really get, and again at dawn', wide.every(x => x.warned && x.row && x.told && x.shown === x.hp));
  T.ok('control: nobody without them hears of it', shut.every(x => !x.warned && !x.told));
  const co = night({ bed: 'tent', mine: true, who: ['id'] });
  T.ok('with one person on the same ground it is an ordinary night', co.hp === shut[1].hp && co.energy === shut[1].energy && !co.warned, JSON.stringify(co));
  const camp = ['party', 'follower'].map(w => night({ bed: 'ground', mine: true, walks: w }));
  T.ok('and so it is out in the field, with one of yours asleep beside you', camp.every(x => x.hp === shut[5].hp && x.energy === shut[5].energy && !x.warned), JSON.stringify(camp));
  T.ok('control: one of yours off on a trip of their own is no company', night({ bed: 'ground', mine: true, walks: 'party', gone: true }).warned);
  T.ok('control: the dead are no company', night({ bed: 'tent', mine: true, who: ['id'], dead: 'id' }).warned);
  T.ok('control: a gift that lies still sleeps too', !night({ bed: 'tent', mine: true, lies: true }).warned);
  const cold = night({ bed: 'ground', mine: true, cold: true }), cold0 = night({ bed: 'ground', cold: true });
  T.ok('a night in a cold snap still costs more alone', cold.energy === cold0.energy - G.EYES_REST, cold.energy + ' ' + cold0.energy);
  // A villager's, by the same question.
  function theirs(o) {
    fresh(o.held || [], []); v.away = {}; v.followers = o.walks ? [id] : []; v.party = [];
    if (o.rest) v.npcRest = { [id]: 1 };
    const node = G.npcNode, n = G.npcNeeds(id); n.energy = 70; n.social = 40;
    G.map.px = o.me ? 2 : 6; G.map.py = 6;
    G.npcNode = w => w === id || (o.with && w === other) ? { nx: 2, ny: 6 } : { nx: 0, ny: 0 };
    try { G.eyesNight(); } finally { G.npcNode = node; }
    return [n.energy, n.social];
  }
  const alone = theirs({ held: [EYES] });
  T.ok('a villager alone out there loses the same rest, and wants company more', alone[0] === 70 - G.EYES_REST && alone[1] > 40, JSON.stringify(alone));
  T.ok('control: not with somebody beside them', String(theirs({ held: [EYES], with: true })) === '70,40');
  T.ok('control: nor when the somebody is you', String(theirs({ held: [EYES], me: true })) === '70,40');
  T.ok('control: nor without the eyes', String(theirs({})) === '70,40');
  T.ok('control: nor when the gift lies still', String(theirs({ held: [EYES], rest: true })) === '70,40');
  { let ran = 0; const f = G.eyesNight; G.eyesNight = function () { ran++; return f.apply(this, arguments); }; fresh([EYES]); try { G.endDay(); } finally { G.eyesNight = f; } T.ok('the day really asks it, once', ran === 1, String(ran)); }

  T.section('what it costs');
  fresh([EYES]);
  T.ok('it works now, so they eat for it, as the bearer does', G.magicPrice(id) === 100 && G.villagerAbilityUsable(EYES) === 'cast' && !G.villagerGiftEmpty(EYES), String(G.magicPrice(id)));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
