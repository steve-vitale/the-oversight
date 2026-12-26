#!/usr/bin/env node
// test-villager-skills-2.js: six more human skills reach work villagers
// already do (src/js/villager-learning.js; the lead's six, 2026-12-23).
// Each part has a control: the same call without the skill.
//   1. scarecrow and poisoner: the bait on the wire, in the work-food hunt
//   2. Haven's pantry keeps by the best preserver at home (preserve_food)
//   3. the healer's patch: what they know of wounds and the body (wound_care, anatomy)
//      and a skill with no ability spreads between housemates by need
//   4. sewing in Haven's mending (beside cordage: the better of the two)
//   5. fishing on the water, woodcraft at the wood, stonework at the stone
//   6. a mediator at home cools a quarrel and can end it (mediate)
// Usage: node scripts/test-villager-skills-2.js [seed]
'use strict';
const { loadGame, setupGame, quietLog } = require('./sim-harness.js');
const seed = Number(process.argv[2] || 9402);
let pass = 0, fail = 0;
const check = (name, ok, info) => { if (ok) pass++; else fail++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok || info == null ? '' : ' — ' + info}`); };
const near = (a, b) => Math.abs(a - b) < 1e-6;
(async () => {
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const said = [];
  G.say = (l) => { said.push(String(l)); };
  const tele = [];
  const tl = G.tele;
  G.tele = function (k, d) { tele.push([k, d]); return tl ? tl.apply(this, arguments) : undefined; };
  const V = () => G.state.village;
  const s = { get day() { return G.state.scholar.day; }, set day(x) { G.state.scholar.day = x; } };
  const ids = (V().roster || []).filter(id => id !== G.villagerId && G.vpOf(id) && !G.vpOf(id).dead);
  check('a village of at least four', ids.length >= 4, ids.length);
  const strip = (vid, sid) => { const v = V(); v.npcSkills = v.npcSkills || {}; const l = (v.npcSkills[vid] = v.npcSkills[vid] || []); const i = l.indexOf(sid); if (i >= 0) l.splice(i, 1); if (v.npcSkillLv && v.npcSkillLv[vid]) delete v.npcSkillLv[vid][sid]; if (v.npcSkillXp && v.npcSkillXp[vid]) delete v.npcSkillXp[vid][sid]; };
  const give = (vid, sid, lvl) => { const v = V(); v.npcSkills = v.npcSkills || {}; const l = (v.npcSkills[vid] = v.npcSkills[vid] || []); if (!l.includes(sid)) l.push(sid); if (lvl) { v.npcSkillLv = v.npcSkillLv || {}; (v.npcSkillLv[vid] = v.npcSkillLv[vid] || {})[sid] = lvl; } };
  // People with no old job, so the job floor never lifts a level.
  for (const id of ids) { const p = G.getPerson(id); if (p) p.formerOccupation = ''; }
  const [a, b, c, d] = ids;
  const snapshot = JSON.stringify(G.state);
  const reset = () => { G.state = JSON.parse(snapshot); };

  // 1. the bait on the wire
  {
    strip(a, 'scarecrow'); strip(a, 'poisoner'); give(a, 'snare_wire'); G.vpOf(a).knowsSnare = true;
    check('control: a level-1 snare without bait catches at 0.4', near(G.trapCatchChance(a), 0.4), G.trapCatchChance(a));
    give(a, 'poisoner');
    check('poisoner: x1.5 (abilities.json) -> 0.6', near(G.trapCatchChance(a), 0.6), G.trapCatchChance(a));
    strip(a, 'poisoner'); give(a, 'scarecrow');
    check('scarecrow: x2 (abilities.json) -> 0.8', near(G.trapCatchChance(a), 0.8), G.trapCatchChance(a));
    give(a, 'poisoner');
    check('both: held at the player\'s 0.95 cap', near(G.trapCatchChance(a), 0.95), G.trapCatchChance(a));
    check('the hunt\'s take with both baits: 1.375 (half the catch over 0.2)', near(G.huntSnareMult(a), 1.375), G.huntSnareMult(a));
    check('what it would have been without the bait: 1.1', near(G.huntSnareMultWithout(a), 1.1));
    strip(b, 'snare_wire'); G.vpOf(b).knowsSnare = false; give(b, 'scarecrow');
    check('control: bait without the wire does nothing (no snare, no trap line)', G.huntSnareMult(b) === 1);
    // the work-food hunt
    const tiles = [];
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t && t.type !== 'haven') tiles.push([x, y, t]); }
    const snapW = JSON.stringify(tiles.map(([x, y, t]) => t.wildlife || null));
    const rabbit = (G.data.animals || []).find(an => an.difficulty !== 'hard' && an.difficulty !== 'medium' && an.calories > 0 && !(an.waterAffinity === 'in'));
    const [cx, cy] = [tiles[0][0], tiles[0][1]];
    const fill = () => { const w = JSON.parse(snapW); tiles.forEach(([x, y, t], i) => { t.wildlife = w[i]; }); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const t = G.tileAt(cx + dx, cy + dy); if (t && t.type !== 'haven') t.wildlife = { [rabbit.id]: 50 }; } };
    fill(); strip(a, 'scarecrow'); strip(a, 'poisoner');
    // five days of it, from the start of the trail both times
    const trail = () => { G.state.village.huntStalk = {}; };
    trail(); const plain = G.takeGameNear(a, cx, cy, 'hunt', 15, 0, 1);
    fill(); give(a, 'scarecrow'); give(a, 'poisoner');
    tele.length = 0;
    trail(); const baited = G.takeGameNear(a, cx, cy, 'hunt', 15, 0, 1);
    fill();
    check('the same work-food hunt with both baits brings more home', baited.takes > plain.takes && baited.byBait > 0 && !(plain.byBait > 0), `${baited.takes} vs ${plain.takes}`);
    check('the take it raised is told, once for each bait held', tele.filter(([k, dd]) => k === 'skill_changed' && (dd.skill === 'scarecrow' || dd.skill === 'poisoner')).length === 2);
    check('and is a use: both baits have a day\'s XP', (((V().npcSkillXp || {})[a] || {}).scarecrow || 0) === 1 && (((V().npcSkillXp || {})[a] || {}).poisoner || 0) === 1);
    // need: a hunter who sets snares needs the bait; one who does not, does not
    V().workDays = { [a]: { hunt: 3 }, [b]: { hunt: 3 } };
    check('need: a hunter with the wire needs the bait', G.skillNeedFor(a, 'scarecrow') === 1 && G.skillNeedFor(a, 'poisoner') === 1);
    check('control: a hunter without the wire does not', G.skillNeedFor(b, 'scarecrow') === 0);
  }
  reset();

  // 2. the store
  {
    const v = V();
    const codex = G.state.codex.skills = G.state.codex.skills || {};
    delete codex.preserve_food;
    for (const id of ids) strip(id, 'preserve_food');
    v.away = {};
    const home = () => { G.map.px = (v.px ?? 4); G.map.py = (v.py ?? 4); };
    home();
    check('the bearer is at Haven for this part', G.campPeopleIds('haven').includes(G.villagerId));
    const item = { name: 'Fresh meat', kcalEach: 300, units: 2, spoilDay: s.day - 1 };
    v.pantry = [item];
    check('control: nobody at home preserves: yesterday\'s meat has turned', G.isSpoiled(item) === true && G.havenPreserver().vid === null);
    give(a, 'preserve_food');
    tele.length = 0;
    check('a level-1 preserver at home keeps it (+2 days, preservation_instinct)', G.havenPreserver().days === 2 && G.isSpoiled(item) === false);
    check('the food it kept is told, and is a use', tele.some(([k, dd]) => k === 'skill_changed' && dd.skill === 'preserve_food' && dd.who === a) && (((v.npcSkillXp || {})[a] || {}).preserve_food || 0) === 1);
    give(b, 'preserve_food', 2);
    check('two preservers: the best one counts (4 days), never the two added (6)', G.havenPreserver().days === 4 && G.havenPreserver().vid === b);
    v.away = { [a]: true, [b]: true };
    check('control: both away, nobody keeps the store', G.havenPreserver().days === 0 && G.isSpoiled(item) === true);
    v.away = {};
    for (const id of ids) strip(id, 'preserve_food');
    codex.preserve_food = { level: 1, learnedDay: 1, via: 'test' };
    check('the bearer at home preserves by the same rule (+2)', G.havenPreserver().vid === G.villagerId && G.havenPreserver().days === 2 && G.isSpoiled(item) === false);
    G.map.px = ((v.px ?? 4) + 2) % 9;
    check('control: the bearer away from Haven keeps nothing there', G.havenPreserver().days === 0 && G.isSpoiled(item) === true);
    home();
    const own = { name: 'Pack meat', kcalEach: 300, units: 1, spoilDay: s.day - 1 };
    G.state.scholar.inventory.push(own);
    check('the bearer\'s own pack still reads the bearer\'s bonus (spoilBonusDays), not Haven\'s', G.isSpoiled(own) === !(s.day - 1 + G.spoilBonusDays() > s.day));
    delete codex.preserve_food;
    check('need: stores that can rot and nobody at home to keep them', G.skillNeedFor(c, 'preserve_food') === 1);
    give(a, 'preserve_food');
    check('control: a preserver at home, no need', G.skillNeedFor(c, 'preserve_food') === 0);
  }
  reset();

  // 3. the healer's patch
  {
    const v = V();
    for (const sid of ['steady_hands', 'wound_care', 'anatomy']) strip(a, sid);
    check('control: a healer who knows nothing of wounds patches +25', G.healerPatch(a) === 25);
    give(a, 'wound_care');
    check('wound care level 1 (the unlock only): still +25', G.healerPatch(a) === 25);
    give(a, 'wound_care', 2);
    tele.length = 0;
    check('wound care level 2: +30 (heal_bonus 5)', G.healerPatch(a) === 30);
    check('the patch it raised is told and is a use', tele.some(([k, dd]) => k === 'skill_changed' && dd.skill === 'wound_care') && (((v.npcSkillXp || {})[a] || {}).wound_care || 0) === 1);
    give(a, 'wound_care', 3);
    check('wound care level 3: +42 (5 and 12, the levels add as the player\'s do)', G.healerPatch(a) === 42);
    give(a, 'anatomy', 3);
    check('and anatomy level 3: +50 (heal_bonus 8)', G.healerPatch(a) === 50);
    strip(a, 'wound_care'); strip(a, 'anatomy'); give(a, 'anatomy', 2);
    s.day += 1;
    check('control: anatomy level 2 adds nothing to a patch (its heal_bonus is level 3)', G.healerPatch(a) === 25);
    check('but the patch is still a use of it, so it can reach level 3', (((v.npcSkillXp || {})[a] || {}).anatomy || 0) >= 1, JSON.stringify((v.npcSkillXp || {})[a]));
    s.day -= 1;
    // the bearer by the same rule
    const codex = G.state.codex.skills = G.state.codex.skills || {};
    const keepSteady = codex.steady_hands; delete codex.steady_hands;
    delete codex.wound_care; delete codex.anatomy;
    check('control: the bearer who knows nothing of wounds patches +25', G.healerPatch(G.villagerId) === 25);
    codex.wound_care = { level: 2, learnedDay: 1, via: 'test' };
    check('the bearer with wound care level 2 patches +30, as a villager does', G.healerPatch(G.villagerId) === 30);
    s.day += 1; codex.wound_care.xp = 11;
    G.healerPatch(G.villagerId);
    check('the bearer\'s twelfth day of it deepens wound care to level 3 (the same 12)', codex.wound_care.level === 3, JSON.stringify(codex.wound_care));
    s.day -= 1;
    if (keepSteady) codex.steady_hands = keepSteady; delete codex.wound_care;
    // need and the lesson between housemates
    v.healDays = {};
    check('control: someone who never heals does not need anatomy', G.skillNeedFor(b, 'anatomy') === 0);
    v.healDays = { [b]: 2 };
    check('a healer needs anatomy and wound care', G.skillNeedFor(b, 'anatomy') === 1 && G.skillNeedFor(b, 'wound_care') === 1);
  }
  reset();
  // the lesson: anatomy carries no ability (skillFit 0.25), so a housemate
  // taught it only when the learner's work needs it
  const lessonDays = (needIt) => {
    reset();
    const v = V();
    v.away = {};
    for (const id of ids) { strip(id, 'anatomy'); }
    give(a, 'anatomy', 2);
    // only a and b at home, so the one lesson there is to give is a's
    v.roster = [G.villagerId, a, b];
    for (const sid of (v.npcSkills[b] || []).slice()) strip(b, sid);
    for (const sid of (v.npcSkills[a] || []).slice()) if (sid !== 'anatomy') strip(a, sid);
    v.healDays = needIt ? { [b]: 3 } : {};
    v.skillLessonDay = {};
    const d0 = s.day;
    for (let i = 0; i < 30 && !G.npcKnowsSkill(b, 'anatomy'); i++) { s.day = d0 + i; G.villagerSkillLessonsDay(); }
    const got = G.npcKnowsSkill(b, 'anatomy');
    s.day = d0;
    return got;
  };
  check('control: without the need, a housemate never teaches anatomy (no ability, fit 0.25)', lessonDays(false) === false);
  check('a healer who needs it is taught anatomy by a housemate within a month', lessonDays(true) === true);
  reset();

  // 4. sewing in the mending
  {
    for (const sid of ['mending', 'cordage', 'sewing']) strip(c, sid);
    check('control: a mender who knows no hand-craft mends the plain day', near(G.havenMendMult(c), 1));
    give(c, 'sewing');
    check('sewing: 10% more mended (haven-work.json mend.skill.sewing)', near(G.havenMendMult(c), 1.1), G.havenMendMult(c));
    give(c, 'cordage');
    check('sewing and cordage: the better one counts (10%), never both added (20%)', near(G.havenMendMult(c), 1.1) && G.mendHandCraft(c).sid === 'cordage', G.havenMendMult(c));
    strip(c, 'cordage'); give(c, 'mending');
    check('mending and sewing: 25%', near(G.havenMendMult(c), 1.25), G.havenMendMult(c));
    const upkeep = (withSewing) => {
      reset();
      const vv = V(); vv.npcSkills = vv.npcSkills || {};
      for (const id of ids) { const l = vv.npcSkills[id] = vv.npcSkills[id] || []; for (const sid of ['mending', 'cordage', 'sewing']) { const i = l.indexOf(sid); if (i >= 0) l.splice(i, 1); } if (withSewing) l.push('sewing'); }
      vv.havenWork = { wear: 60 }; vv.wood = 200;
      tele.length = 0;
      const out = G.havenUpkeepDay();
      return { wear: G.state.village.havenWork.wear, mended: out.mended, told: tele.filter(([k, dd]) => k === 'skill_changed' && dd.skill === 'sewing').length };
    };
    const p0 = upkeep(false), p1 = upkeep(true);
    check('Haven\'s upkeep put menders to work', p0.mended > 0, JSON.stringify(p0));
    check('menders who sew leave less wear than the same day without it, and it is told', p1.wear < p0.wear && p1.told > 0 && p0.told === 0, `${p1.wear} vs ${p0.wear}`);
    V().workDays = { [c]: { mend: 2 } };
    check('need: a mender needs sewing; someone who never mends does not', G.skillNeedFor(c, 'sewing') === 1 && G.skillNeedFor(d, 'sewing') === 0);
  }
  reset();

  // 5. the line, the axe, the pry bar
  {
    for (const sid of ['fishing', 'woodcraft', 'stonework']) strip(a, sid);
    const comp0w = G.villagerCompetence(a, 'wood'), comp0s = G.villagerCompetence(a, 'stone');
    check('control: no woodcraft, no stonework: the plain hand', G.craftKnowTier(a, 'wood') === 0 && G.craftKnowTier(a, 'stone') === 0);
    give(a, 'woodcraft');
    check('woodcraft level 1 lifts the woodcutter to the related trade\'s 1.2 (before temper)', G.craftKnowTier(a, 'wood') === 1.2 && G.villagerCompetence(a, 'wood') >= comp0w, `${G.villagerCompetence(a, 'wood')} vs ${comp0w}`);
    give(a, 'woodcraft', 2);
    check('woodcraft level 2 is the trade\'s 1.4', G.craftKnowTier(a, 'wood') === 1.4);
    check('control: woodcraft does nothing for the stone', G.villagerCompetence(a, 'stone') === comp0s);
    give(a, 'stonework', 2);
    check('stonework level 2 is the trade\'s 1.4 at the stone, never lower than before', G.craftKnowTier(a, 'stone') === 1.4 && G.villagerCompetence(a, 'stone') >= comp0s, `${G.villagerCompetence(a, 'stone')} vs ${comp0s}`);
    // the wood the same person cuts, with and without the craft
    const cut = (lvl) => { reset(); strip(a, 'woodcraft'); if (lvl) give(a, 'woodcraft', lvl); tele.length = 0; const comp = G.villagerCompetence(a, 'wood'); const n = G.havenCutLogs(a, 2, comp); const used = G.craftKnowUse(a, 'wood'); return { n, used, told: tele.some(([k, dd]) => k === 'skill_changed' && dd.skill === 'woodcraft') }; };
    const w0 = cut(0), w2 = cut(2);
    check('the same cutter cuts more logs with woodcraft, and that day is told and is a use', w2.n > w0.n && w2.used && w2.told && !w0.used, `${w2.n} vs ${w0.n}`);
    // fishing
    reset();
    for (const sid of ['fishing']) strip(a, sid);
    check('control: a fisher who knows nothing of fishing: 1x', G.fishingYield(a) === 1);
    give(a, 'fishing');
    check('fishing level 1 (no yield in the data): still 1x', G.fishingYield(a) === 1);
    give(a, 'fishing', 2);
    check('fishing level 2: 1.15x (fish_yield)', near(G.fishingYield(a), 1.15), G.fishingYield(a));
    give(a, 'fishing', 3);
    check('fishing level 3: 1.15 x 1.3 (the levels stack, as the player\'s do)', near(G.fishingYield(a), 1.15 * 1.3), G.fishingYield(a));
    // the work-food fish take
    let wx = -1, wy = -1;
    for (let y = 0; y < 9 && wx < 0; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t && (t.type === 'creek' || t.type === 'pond' || t.type === 'wetland')) { wx = x; wy = y; break; } }
    if (wx < 0) { const t = G.tileAt(1, 1); t.type = 'creek'; wx = 1; wy = 1; }
    const fish = (G.data.animals || []).find(an => an.waterAffinity === 'in' && an.difficulty !== 'hard' && an.difficulty !== 'medium' && an.calories > 0 && an.calories < 800);
    const fillW = () => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const t = G.tileAt(wx + dx, wy + dy); if (t && t.type !== 'haven') t.wildlife = { [fish.id]: 60 }; } };
    if (fish) {
      fillW(); strip(a, 'fishing');
      const f0 = G.takeGameNear(a, wx, wy, 'fish', 4, 0, 1);
      fillW(); give(a, 'fishing', 3); tele.length = 0;
      const f3 = G.takeGameNear(a, wx, wy, 'fish', 4, 0, 1);
      check('the same fisher lands more with fishing level 3, and it is told', f3.takes > f0.takes && f3.byFishing > 0 && tele.some(([k, dd]) => k === 'skill_changed' && dd.skill === 'fishing'), `${f3.takes} vs ${f0.takes}`);
    } else check('a small fish to test with', false, 'none in data');
    V().workDays = { [a]: { fish: 1, wood: 2 }, [b]: {} };
    check('need: a fisher needs fishing, a woodcutter woodcraft; someone at neither does not', G.skillNeedFor(a, 'fishing') === 1 && G.skillNeedFor(a, 'woodcraft') === 1 && G.skillNeedFor(a, 'stonework') === 0 && G.skillNeedFor(b, 'fishing') === 0);
  }
  reset();

  // 6. a quarrel at Haven
  {
    const days = (mediator, lvl, opts) => {
      reset();
      const v = V();
      v.away = {}; G.map.px = (v.px ?? 4); G.map.py = (v.py ?? 4);
      const codex = G.state.codex.skills = G.state.codex.skills || {};
      delete codex.mediate;
      for (const id of ids) strip(id, 'mediate');
      if (mediator === 'player') codex.mediate = { level: lvl, learnedDay: 1, via: 'test' };
      else if (mediator) give(mediator, 'mediate', lvl);
      if (opts && opts.away) v.away = { [mediator]: true };
      v.trust = {}; // never the trusted-by-both path
      v.conflicts = [{ a: a, b: b, tension: 40, known: true }];
      tele.length = 0;
      const out = { ended: null };
      for (let i = 0; i < 60; i++) {
        s.day += 1;
        const c0 = v.conflicts[0];
        if (G.quarrelCool) G.quarrelCool(c0); else if (c0.tension > 30) c0.tension -= 1;
        if (c0.resolved && out.ended == null) out.ended = i + 1;
      }
      out.tension = v.conflicts[0].tension; out.resolved = !!v.conflicts[0].resolved;
      out.told = tele.filter(([k, dd]) => k === 'skill_changed' && dd.skill === 'mediate' && dd.kind === 'ended').length;
      return out;
    };
    const none = days(null);
    check('control: nobody to mediate: the quarrel cools to 30 and stays', !none.resolved && near(none.tension, 30), JSON.stringify(none));
    const l1 = days(c, 1);
    const l2 = days(c, 2), l3 = days(c, 3);
    check('mediation level 1 adds nothing on its days (no conflict_resolve in the data), but sitting with it is a use: six days make level 2, and it ends later than a level-2 start', l1.resolved && l1.ended > l2.ended, JSON.stringify(l1));
    check('a housemate at mediation level 2 ends it: 1.3 a day, 1.6 once twelve days of it make level 3 (day 22)', l2.resolved && l2.ended === 22 && l2.told === 1, JSON.stringify(l2));
    check('level 3 ends it sooner (1.6 a day: day 19)', l3.resolved && l3.ended === 19, JSON.stringify(l3));
    {
      reset(); const v1 = V(); v1.away = {}; G.map.px = (v1.px ?? 4); G.map.py = (v1.py ?? 4);
      for (const id of ids) strip(id, 'mediate'); delete (G.state.codex.skills || {}).mediate;
      give(c, 'mediate', 1); v1.conflicts = [{ a: a, b: b, tension: 40, known: true }];
      G.quarrelCool(v1.conflicts[0]);
      check('control: a level-1 mediator\'s day cools it by the plain 1, and counts a use', near(v1.conflicts[0].tension, 39) && (((v1.npcSkillXp || {})[c] || {}).mediate || 0) === 1, JSON.stringify(v1.conflicts[0]));
    }
    const away = days(c, 3, { away: true });
    check('control: the mediator away from Haven does nothing', !away.resolved && near(away.tension, 30));
    const party = days(a, 3);
    check('control: one of the two in the quarrel cannot mediate it', !party.resolved);
    const bearer = days('player', 2);
    check('the bearer at home mediates and deepens by the same rule (day 22)', bearer.resolved && bearer.ended === 22, JSON.stringify(bearer));
    reset();
    const v = V(); v.away = {};
    for (const id of ids) strip(id, 'mediate');
    delete (G.state.codex.skills || {}).mediate;
    v.conflicts = [{ a: a, b: b, tension: 40, known: true }];
    check('need: a quarrel at Haven and nobody to sit with it', G.skillNeedFor(c, 'mediate') === 1);
    give(d, 'mediate', 2);
    check('control: a mediator at home, no need', G.skillNeedFor(c, 'mediate') === 0);
    // wired: the daily simmer is where it happens
    v.trust = {};
    v.conflicts = [{ a: a, b: b, tension: 32, known: true }];
    strip(d, 'mediate'); G.socialSimmer();
    const plainT = v.conflicts[0].tension;
    v.conflicts = [{ a: a, b: b, tension: 32, known: true }];
    give(d, 'mediate', 3); G.socialSimmer();
    check('the day\'s simmer cools a quarrel by 1 alone, by 1.6 with a level-3 mediator at home', near(plainT, 31) && near(v.conflicts[0].tension, 30.4), `${plainT} / ${v.conflicts[0].tension}`);
  }
  reset();

  console.log(`\nvillager-skills-2: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
