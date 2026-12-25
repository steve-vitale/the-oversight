#!/usr/bin/env node
// The choice at a gift's bottom is for good, so what it says must be what it
// does. Runs the choices whose words were wrong or had only ever been checked
// as a set flag; the fight and dawn ones are run in test-evolution-behaviours.js.
// Usage: node scripts/godpath/test-depth-choices-true.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('depth-choices-true');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 9;
(async () => {
  const G = await K.load({ seed }), E = id => G.data.evolutions.evolutions.find(e => e.id === id), says = id => E(id).verb;
  let s, v;
  const hold = evo => { s.evoFlags = {}; const ab = { id: 'war_cry', name: 'War Cry', level: 3, xp: 0 }; s.abilities = [ab]; if (evo) G.evolveAbility(ab, evo); };
  const take = evo => { G.tbfight = null; G.over = false; K.newRun(G); K.openSlots(G, 6); s = G.state.scholar; v = G.state.village; s.statuses = []; s.health = 100; s.kcal = 2000; hold(evo); };
  const rolls = (x, fn) => { const r = Math.random; Math.random = () => x; try { return fn(); } finally { Math.random = r; } };

  // Hearth: more room for food, not food that goes further
  take(); const cap = G.kcalCap(); take('system_utility__hearth');
  T.ok('hearth: 15% more room in you for food', Math.abs(G.kcalCap() / cap - 1.15) < 0.01 && /15% more room in you/.test(says('system_utility__hearth')) && !/further/.test(says('system_utility__hearth')), [cap, G.kcalCap()].join(' > '));

  // Plague Warden: nobody cured falls sick by wound, water or tick for 3 days
  const ill = (warded, days) => { take('care__warden'); const id = v.roster.find(x => x !== G.villagerId); v.roster = [G.villagerId, id]; v.sick = {}; v.health = v.health || {}; v.health[id] = 20; v.warded = warded ? { [id]: s.day + 3 } : {}; s.day += days;
    const ex = G.exposeBody; G.exposeBody = () => true; try { const h = K.captureSays(G); try { G.villageSicknessTick(); } finally { h.restore && h.restore(); } } finally { G.exposeBody = ex; } return !!(v.sick || {})[id]; };
  T.ok('warden: held off for three days, then not', !ill(true, 0) && !ill(true, 2) && ill(true, 3) && ill(false, 0) && /for 3 days, wounds, bad water and ticks/.test(says('care__warden')));

  // Red Mist: their miss costs them half a strike; Path of the bearer's own blow +30%
  const fight = evo => { take(evo); const npc = v.roster.find(id => id !== G.villagerId && G.npcAge(id) >= 18); s.mx = 2; s.my = 4; G.ensureVillagerPositions(); for (const k of Object.keys(v.positions)) v.positions[k] = { mx: 8, my: 8 }; v.positions[npc] = { mx: 2, my: 5 }; v.roster = [G.villagerId, npc]; s.monster = { id: 'hushwolf', mx: 3, my: 4 }; G.startCombat('hushwolf');
    const f = G.tbfight; f.wardenInterceptUsed = false; return { f, p: G.tbFighter('p'), a: f.fighters.find(x => x.kind === 'villager'), m: f.fighters.find(x => x.kind === 'monster') }; };
  const miss = evo => { const { p, m } = fight(evo), mt = G.modTarget, hp = p.hp, h0 = m.hp, blow = Math.round(G.modTarget('combat.strike_damage', 100)); G.modTarget = function (t) { return t === 'combat.dodge_chance' ? 0.9 : mt.apply(this, arguments); }; const h = K.captureSays(G); try { rolls(0.001, () => G.tbDamage('p', 10, 'bite', m.key)); } finally { G.modTarget = mt; h.restore(); } return { hurt: hp - p.hp, back: h0 - m.hp, blow }; };
  const rm = miss('combat__red_mist'), no = miss();
  T.ok('red mist: a miss is answered, and strikes are 30% harder', rm.back > 0 && rm.hurt === 0 && no.back === 0 && rm.blow === 130 && no.blow === 100 && /30% more damage/.test(says('combat__red_mist')), JSON.stringify([rm, no]));

  // Iron Warden: the blow meant for an ally lands on you, once a fight, if you can stand it
  const wall = (evo, hp, by) => { const { f, p, a, m } = fight(evo); if (hp) p.hp = hp; const mt = G.modTarget, one = [p.hp, a.hp]; G.modTarget = function (t) { return t === 'combat.dodge_chance' ? -9 : mt.apply(this, arguments); }; const h = K.captureSays(G), hit = () => { const x = [p.hp, a.hp]; G.tbDamage(a.key, 10, 'bite', by === undefined ? m.key : by); return [x[0] - p.hp, x[1] - a.hp]; }; try { return [hit(), hit(), h.some(l => /step into the blow/.test(l)), one]; } finally { h.restore(); G.modTarget = mt; } };
  const iw = wall('combat__iron_warden'), low = wall('combat__iron_warden', 5), own = wall('combat__iron_warden', 0, null), none = wall();
  T.ok('iron warden: you take the blow, and only once', iw[0][0] > 0 && iw[0][1] === 0 && iw[1][0] === 0 && iw[1][1] > 0 && iw[2], JSON.stringify(iw));
  T.ok('not one that would kill you, nor harm no enemy did; and nobody without it', [low, own, none].every(r => r[0][0] === 0 && r[0][1] > 0 && !r[2]), JSON.stringify([low, own, none]));

  // what you wear counts once, and it is yours: the same as a blow aimed at you
  const worn = straight => { const { p, a, m } = fight('combat__iron_warden'), real = G.wornDamage, mt = G.modTarget, who = [], hp = p.hp; G.modTarget = function (t) { return t === 'combat.dodge_chance' ? -9 : mt.apply(this, arguments); }; G.wornDamage = (id, d) => { who.push(id); return d / 2; }; const h = K.captureSays(G); try { G.tbDamage(straight ? 'p' : a.key, 10, 'bite', m.key); } finally { G.wornDamage = real; G.modTarget = mt; h.restore(); } return [who.length === 1 && who[0] === G.villagerId, hp - p.hp]; };
  const w1 = worn(false), w2 = worn(true);
  T.ok('iron warden: what you wear softens it once, as it would your own', w1[0] && w2[0] && w1[1] > 0 && w1[1] === w2[1], JSON.stringify([w1, w2]));

  // Smoke Prophet: a fire that dies does not spoil the smoking; it keeps no longer
  const smoke = evo => { take(evo); const f = [G.nearFire, G.knowsTechnique, G.consumeCookFire]; G.nearFire = () => true; G.knowsTechnique = () => true; G.consumeCookFire = () => 'died'; s.inventory = [{ name: 'Rabbit (cooked)', foodKind: 'meat', foodState: 'cooked', kcalEach: 1000, units: 1, spoilDay: 9999, kg: 1, edible: true }]; const h = K.captureSays(G); try { G.preserveFood(); } finally { h.restore(); [G.nearFire, G.knowsTechnique, G.consumeCookFire] = f; } return s.inventory[0].kcalEach; };
  const kept = [smoke('craft__smoke_prophet'), smoke()];
  T.ok('smoke prophet: the solid job though the fire died', kept[0] === 950 && kept[1] === 800 && /even when the fuel runs out/.test(says('craft__smoke_prophet')) && !/yield/.test(says('craft__smoke_prophet')), kept.join());

  // the watchers: a lie is caught more often by as much as they say
  const watch = (evo, at) => { hold(evo); const id = v.roster.find(x => x !== G.villagerId), p = G.getPerson(id); const I = G.npcIntel; G.npcIntel = () => ({ primary: 'steady' }); v.memory = {}; v.lies = v.lies || {}; v.lies[id] = { occupation: { told: 'baker', truth: 'thief' } }; p.lies = v.lies[id]; const h = K.captureSays(G); try { const r = rolls(at, () => G.observePerson(id)); return !!(r && r.found); } finally { h.restore(); G.npcIntel = I; } };
  // the chance a lie shows, found by halving, the same two people each time so only the choice differs
  take(); G.state.codex.skills = {};
  const chance = evo => { let lo = 0, hi = 1; for (let i = 0; i < 9; i++) { const mid = (lo + hi) / 2; if (watch(evo, mid)) lo = mid; else hi = mid; } return lo; };
  const c0 = chance(null), more = [chance('social__confessor') - c0, chance('investigation__mind_reader') - c0];
  T.ok('confessor and mind reader: 30 and 40 more in a hundred', c0 > 0.1 && c0 < 0.55 && Math.abs(more[0] - 0.3) < 0.01 && Math.abs(more[1] - 0.4) < 0.01 && /\b30 more/.test(says('social__confessor')) && /\b40 more/.test(says('investigation__mind_reader')), [c0, ...more].join());

  // Far Seer: a second thing from one search, about two times in five
  take(); G.state.codex.skills = {}; // the same searcher, with nothing else that finds more
  const search = (evo, at) => { hold(evo); const tile = { type: 'ruin', bookChecked: true, loot: [] }, f = [G.playerTile, G.scavengeItem, G.canCarry]; tile.loot = ['x1', 'x2', 'x3']; s.inventory = []; G.playerTile = () => tile; G.scavengeItem = id => ({ name: id, kcal: 100, kg: 0.1, text: '' }); G.canCarry = () => true; const h = K.captureSays(G); try { rolls(at, () => G.doAction('forage')); } finally { h.restore(); [G.playerTile, G.scavengeItem, G.canCarry] = f; } return s.inventory.filter(x => /^x\d$/.test(x.name)).length; };
  T.ok('far seer: about two searches in five turn up one more', search('exploration__far_seer', 0.38) === 2 && search('exploration__far_seer', 0.40) === 1 && search(null, 0.01) === 1 && /two searches in five/.test(says('exploration__far_seer')), [search('exploration__far_seer', 0.38), search('exploration__far_seer', 0.40), search(null, 0.01)].join());
  T.ok('method in madness claims only what a foe feels', !/drama|resolution/.test(says('system_strange__method_madness')) && /also deals 6/.test(says('system_strange__method_madness')));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
