#!/usr/bin/env node
// test-preserve-slow.js: preserve_food's knowledge slows the food's own clock.
// knowledge.json preserve_food: L2 spoil_slow 0.5, L3 0.75 ("Jerky done right
// lasts months" / "Nothing rots on your watch"). Before agent/w10-preserve the
// key multiplied food.spoilage_days, a base of 0 (dead alone) that also
// multiplied preservation_instinct's +2 a level (the bearer's L3: 16 days at
// the boundary). Now food in the knower's keeping ages 1/(1+v) of a day a
// night (food.js slowSpoilage): the pack by the bearer's own knowledge, Haven's
// pantry by the one best preserver at home; the instinct's days stay added at
// the boundary and are never slowed. Every part has a control.
// Usage: node scripts/test-preserve-slow.js [seed]
'use strict';
const { loadGame, setupGame, quietLog } = require('./sim-harness.js');
const seed = Number(process.argv[2] || 9402);
let pass = 0, fail = 0;
const check = (name, ok, info) => { if (ok) pass++; else fail++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok || info == null ? '' : ' — ' + info}`); };
const near = (a, b) => Math.abs(a - b) < 1e-9;
(async () => {
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  G.say = () => {};
  const tele = [];
  const tl = G.tele;
  G.tele = function (k, d) { tele.push([k, d]); return tl ? tl.apply(this, arguments) : undefined; };
  const S = globalThis.Scattering;
  const V = () => G.state.village;
  const snapshot = JSON.stringify(G.state);
  const reset = () => { G.state = JSON.parse(snapshot); G._presCache = null; };
  const ids = (V().roster || []).filter(id => id !== G.villagerId && G.vpOf(id) && !G.vpOf(id).dead);
  check('a village of at least three', ids.length >= 3, ids.length);
  const codexLv = (L) => { const cx = G.state.codex.skills = G.state.codex.skills || {}; if (L) cx.preserve_food = { level: L, learnedDay: 1, via: 'test' }; else delete cx.preserve_food; };
  const clearVillage = () => {
    const v = V();
    for (const id of ids) {
      const l = (v.npcSkills || {})[id]; if (l) { const i = l.indexOf('preserve_food'); if (i >= 0) l.splice(i, 1); }
      if (v.npcSkillLv && v.npcSkillLv[id]) delete v.npcSkillLv[id].preserve_food;
      const p = G.getPerson(id); if (p) p.formerOccupation = '';
    }
  };
  const give = (vid, L) => { const v = V(); v.npcSkills = v.npcSkills || {}; const l = (v.npcSkills[vid] = v.npcSkills[vid] || []); if (!l.includes('preserve_food')) l.push('preserve_food'); v.npcSkillLv = v.npcSkillLv || {}; (v.npcSkillLv[vid] = v.npcSkillLv[vid] || {}).preserve_food = L; };
  const away = () => { G.map.px = ((V().px ?? 4) + 40); G.map.py = ((V().py ?? 4) + 40); };
  const home = () => { G.map.px = (V().px ?? 4); G.map.py = (V().py ?? 4); };
  // the shelf life of one item, a night at a time, as endDay does it
  const life = (where, shelf) => {
    const s = G.state.scholar, v = V();
    const it = { name: 'Food', kcalEach: 100, units: 1, spoilDay: s.day + shelf };
    if (where === 'pack') s.inventory.push(it); else v.pantry = [it];
    const d0 = s.day;
    for (let k = 1; k < 400; k++) { s.day++; G._presCache = null; G.slowSpoilage(); if (G.isSpoiled(it)) return s.day - d0; }
    return 999;
  };
  const realUse = G.personSkillUse;
  G.personSkillUse = () => false; // levels held still while measuring a level

  // 1. the data and the map
  {
    const k = (G.data.knowledge || []).find(x => x.id === 'preserve_food');
    check('data: preserve_food spoil_slow L2 0.5, L3 0.75', k && k.mechanical['2'].spoil_slow === 0.5 && k.mechanical['3'].spoil_slow === 0.75);
    const mods = (L) => S.modifiers.collectKnowledgeModifiers({ preserve_food: { level: L } }, G.data.knowledge);
    check('the key slows the food clock (food.spoil_slow), not the boundary days', mods(2).every(m => m.target === 'food.spoil_slow'), JSON.stringify(mods(2)));
    check('L3 is the value at that level (x1.75), not 1.5 x 1.75', near(S.modifiers.resolve(1, 'food.spoil_slow', mods(3), {}), 1.75));
    check('nothing from the knowledge lands on food.spoilage_days', S.modifiers.resolve(0, 'food.spoilage_days', mods(3), {}) === 0);
  }

  // 2. the same rule for the bearer and a villager
  {
    reset(); clearVillage();
    const want = { 0: 1, 1: 1, 2: 1.5, 3: 1.75 };
    for (const L of [0, 1, 2, 3]) {
      codexLv(L);
      check(`bearer L${L}: food ages x${want[L]} slower`, near(G.spoilSlowOf(null), want[L]), G.spoilSlowOf(null));
      if (L) give(ids[0], L); else clearVillage();
      check(`villager L${L}: the same`, near(G.spoilSlowOf(ids[0]), want[L]), G.spoilSlowOf(ids[0]));
    }
  }

  // 3. not counted twice with preservation_instinct
  {
    reset(); codexLv(3);
    check('the bearer\'s L3 boundary days are the instinct\'s own (+6), not multiplied', G.spoilBonusDays() === 6, G.spoilBonusDays());
    const keep = S.knowledgeModMap.spoil_slow;
    S.knowledgeModMap.spoil_slow = (v) => [{ target: 'food.spoilage_days', op: 'multiply', value: 1 + v }];
    const old = G.spoilBonusDays();
    S.knowledgeModMap.spoil_slow = keep;
    // (16 before the fix, when the key also stacked L2 x L3; 11 = 6 x 1.75 with the old target)
    check('control: the old target multiplies the instinct\'s days (6 -> 11)', old === 11, old);
  }

  // 4. the pack, by the bearer's knowledge
  {
    reset(); clearVillage(); away(); V().pantry = [];
    codexLv(1);
    const l1 = life('pack', 60);
    check('L1: no slower clock, the instinct\'s +2 only (62)', l1 === 62, l1);
    reset(); clearVillage(); away(); V().pantry = []; codexLv(2);
    const l2 = life('pack', 60);
    check('L2: 60-day food keeps about 60 x 1.5 + 4 (93-94)', l2 >= 93 && l2 <= 94, l2);
    reset(); clearVillage(); away(); V().pantry = []; codexLv(2);
    G._noSpoilSlow = true;
    const c2 = life('pack', 60);
    G._noSpoilSlow = false;
    check('control: the same L2 without the slower clock keeps 64', c2 === 64, c2);
    reset(); clearVillage(); away(); V().pantry = []; codexLv(3);
    const l3 = life('pack', 21);
    check('L3: 21-day food keeps about 21 x 1.75 + 6 (41-43)', l3 >= 41 && l3 <= 43, l3);
    // food in the instinct's extra days is not slowed
    reset(); codexLv(3); away();
    const s = G.state.scholar;
    const grace = { name: 'Turning meat', kcalEach: 100, units: 1, spoilDay: s.day };
    const tin = { name: 'Tin', kcalEach: 100, units: 1, spoilDay: 9999 };
    s.inventory.push(grace, tin);
    s.spoilSlowAcc = 0.99;
    G.slowSpoilage();
    check('food past its own shelf (kept only by the instinct\'s days) is not slowed', grace.spoilDay === s.day);
    check('food that never spoils is left alone', tin.spoilDay === 9999);
  }

  // 5. Haven's pantry, by the best preserver at home
  {
    reset(); clearVillage(); codexLv(0); away(); V().away = {};
    give(ids[0], 3);
    const p3 = life('pantry', 21);
    check('a villager L3 preserver at home: 21-day pantry food keeps 41-43, as the bearer\'s pack does', p3 >= 41 && p3 <= 43, p3);
    reset(); clearVillage(); codexLv(0); away(); V().away = {};
    give(ids[0], 3); V().away = { [ids[0]]: true };
    const pa = life('pantry', 21);
    check('control: the preserver away, the pantry keeps by nobody (21)', pa === 21, pa);
    reset(); clearVillage(); codexLv(0); away(); V().away = {};
    give(ids[0], 2); give(ids[1], 3);
    V().pantry = [{ name: 'Food', kcalEach: 100, units: 1, spoilDay: G.state.scholar.day + 21 }];
    const hp = G.havenPreserver();
    check('two preservers: the best one counts (x1.75, +6), never the two together', hp.vid === ids[1] && near(hp.slow, 1.75) && hp.days === 6, JSON.stringify(hp));
    reset(); clearVillage(); codexLv(2); home(); V().away = {};
    give(ids[0], 3);
    V().pantry = [{ name: 'Food', kcalEach: 100, units: 1, spoilDay: G.state.scholar.day + 21 }];
    const hb = G.havenPreserver();
    check('the bearer at home is weighed by the same rule (the L3 villager keeps it better)', hb.vid === ids[0], JSON.stringify(hb));
    clearVillage(); G._presCache = null;
    const hb2 = G.havenPreserver();
    check('the bearer alone at home keeps it (x1.5)', hb2.vid === G.villagerId && near(hb2.slow, 1.5), JSON.stringify(hb2));
  }

  // 6. a slowed night is a use, and told
  {
    reset(); clearVillage(); codexLv(0); away(); V().away = {};
    G.personSkillUse = realUse;
    give(ids[0], 2);
    const it = { name: 'Food', kcalEach: 100, units: 1, spoilDay: G.state.scholar.day + 21 };
    V().pantry = [it];
    V().pantrySlowAcc = 0.9; tele.length = 0;
    const before = it.spoilDay;
    const r = G.slowSpoilage();
    check('the day saved moves the pantry food a day further', r.pantry === 1 && it.spoilDay === before + 1, JSON.stringify(r));
    check('it is told and is a use of preserve_food', tele.some(([k, d]) => k === 'skill_changed' && d.skill === 'preserve_food' && d.kind === 'slowed' && d.who === ids[0]) && ((((V().npcSkillXp || {})[ids[0]]) || {}).preserve_food || 0) >= 1);
    G.personSkillUse = () => false;
  }

  // 7. the dawn calls it (endDay)
  {
    reset();
    let n = 0;
    const real = G.slowSpoilage;
    G.slowSpoilage = function () { n++; return real.apply(this, arguments); };
    try { await quietLog(() => G.endDay()); } catch (e) { console.log('endDay threw', e && e.message); }
    G.slowSpoilage = real;
    check('a night (endDay) runs the slower clock once', n === 1, n);
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
