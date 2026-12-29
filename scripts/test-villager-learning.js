#!/usr/bin/env node
// test-villager-learning.js: what a villager knows changes what they already
// do (Steve 2026-12-22, verbatim: "Make it matter and spread, but let's not
// take this game too far off the course or turn it into survival craft
// grinding boredom."; src/js/villager-learning.js). Each part has a
// control: the same call without the skill.
//   1. snares: knowsSnare and snare_wire are one knowledge, both ways
//   2. the trap line's catch rises with the trapper's snare level
//   3. a villager's skill deepens by use on the player's thresholds (6 / 12, a use a day)
//   4. a mender who knows mending mends more in Haven's day of upkeep
//   5. a boiler who knows boiling stretches the hearth's wood
//   6. the camp healer's steady hands close more of the hurt (the bearer's too, the same rule)
//   7. a quiet companion adds no noise on the road (party.js monsterComing)
//   8. bench crafts: no coin, the long-run share of the old odds, practice carries
//   9. lessons: the day's pull from side-by-side days, need, teacher level
//  10. the felt line: one a day, never the same skill two days running
//  11. invitations: no coin; the walk is the one this person would ask
// Usage: node scripts/test-villager-learning.js [seed]
'use strict';
const { loadGame, setupGame, quietLog } = require('./sim-harness.js');
const seed = Number(process.argv[2] || 9401);
let pass = 0, fail = 0;
const check = (name, ok, info) => { if (ok) pass++; else fail++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok || info == null ? '' : ' — ' + info}`); };
const near = (a, b) => Math.abs(a - b) < 1e-6;
(async () => {
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const said = [];
  G.say = (l) => { said.push(String(l)); };
  const V = () => G.state.village;
  const s = { get day() { return G.state.scholar.day; }, set day(x) { G.state.scholar.day = x; } };
  const ids = (V().roster || []).filter(id => id !== G.villagerId && G.vpOf(id) && !G.vpOf(id).dead);
  check('a village of at least four', ids.length >= 4, ids.length);
  const strip = (vid, sid) => { const v = V(); v.npcSkills = v.npcSkills || {}; const l = (v.npcSkills[vid] = v.npcSkills[vid] || []); const i = l.indexOf(sid); if (i >= 0) l.splice(i, 1); if (v.npcSkillLv && v.npcSkillLv[vid]) delete v.npcSkillLv[vid][sid]; if (v.npcSkillXp && v.npcSkillXp[vid]) delete v.npcSkillXp[vid][sid]; };
  const give = (vid, sid, lvl) => { const v = V(); v.npcSkills = v.npcSkills || {}; const l = (v.npcSkills[vid] = v.npcSkills[vid] || []); if (!l.includes(sid)) l.push(sid); if (lvl) { v.npcSkillLv = v.npcSkillLv || {}; (v.npcSkillLv[vid] = v.npcSkillLv[vid] || {})[sid] = lvl; } };
  // A person with no old job, so the job floor never lifts a level.
  for (const id of ids) { const p = G.getPerson(id); if (p) p.formerOccupation = ''; }
  const [a, b, c, d] = ids;

  // 1. snares: one knowledge
  strip(a, 'snare_wire'); G.vpOf(a).knowsSnare = false;
  check('control: before the lesson, no snare either way', !G.villagerKnowsSnare(a));
  G.npcLearnSkill(a, 'snare_wire');
  check('a snare_wire lesson is the snare: knowsSnare is set (the trap line reads it)', G.vpOf(a).knowsSnare === true);
  strip(b, 'snare_wire'); G.vpOf(b).knowsSnare = true;
  check('control: an old-life snare not yet synced is not the skill', !G.npcKnowsSkill(b, 'snare_wire'));
  G.syncSnareSkill(b);
  check('the old-life snare is the snare_wire skill after the sync', G.npcKnowsSkill(b, 'snare_wire'));

  // 2. trap line catch by level
  give(a, 'snare_wire'); if (V().npcSkillLv && V().npcSkillLv[a]) delete V().npcSkillLv[a].snare_wire;
  check('control: snare level 1 catches at the player\'s base 0.4', near(G.trapCatchChance(a), 0.4), G.trapCatchChance(a));
  give(a, 'snare_wire', 2);
  check('snare level 2 catches at 0.6 (trap_success +0.2)', near(G.trapCatchChance(a), 0.6), G.trapCatchChance(a));
  give(a, 'snare_wire', 3);
  // The data's levels add up (L2 +0.2 and L3 +0.4), as they do for the player: 1.0, held at the 0.95 cap.
  check('snare level 3 catches at the 0.95 cap (+0.2 and +0.4, the player\'s own sum)', near(G.trapCatchChance(a), 0.95), G.trapCatchChance(a));

  // 2b. the work-food hunt (foodStore.js takeGameNear): wire along the runs
  strip(d, 'snare_wire'); G.vpOf(d).knowsSnare = false;
  check('control: a hunter who does not know the snare takes the plain hunt', G.huntSnareMult(d) === 1);
  give(d, 'snare_wire');
  check('a hunter who knows the snare takes 10% more (level 1)', near(G.huntSnareMult(d), 1.1), G.huntSnareMult(d));
  give(d, 'snare_wire', 2);
  check('level 2: 20% more', near(G.huntSnareMult(d), 1.2), G.huntSnareMult(d));
  {
    const vp = G.getPerson(d) || {};
    const tiles = [];
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); if (t && t.type !== 'haven') tiles.push([x, y, t]); }
    const snapW = JSON.stringify(tiles.map(([x, y, t]) => t.wildlife || null));
    const rabbit = (G.data.animals || []).find(an => an.difficulty !== 'hard' && an.difficulty !== 'medium' && an.calories > 0 && !(an.waterAffinity === 'in'));
    const [cx, cy] = [tiles[0][0], tiles[0][1]];
    const fill = () => { const w = JSON.parse(snapW); tiles.forEach(([x, y, t], i) => { t.wildlife = w[i]; }); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const t = G.tileAt(cx + dx, cy + dy); if (t && t.type !== 'haven') t.wildlife = { [rabbit.id]: 50 }; } };
    fill(); strip(d, 'snare_wire'); G.vpOf(d).knowsSnare = false;
    const plain = G.takeGameNear(d, cx, cy, 'hunt', 8, 0, 1);
    fill(); give(d, 'snare_wire', 3);
    const wired = G.takeGameNear(d, cx, cy, 'hunt', 8, 0, 1);
    fill();
    check('the same hunt with the snare at level 3 brings more small game home', wired.takes > plain.takes && wired.bySnare > 0, `${wired.takes} vs ${plain.takes}`);
    void vp;
  }

  // 3. depth by use
  strip(c, 'mending'); give(c, 'mending');
  const d0 = s.day;
  for (let i = 0; i < 5; i++) { s.day = d0 + i; G.npcSkillUse(c, 'mending', 1); G.npcSkillUse(c, 'mending', 1); }
  check('five days of mending (twice a day) leave mending at level 1: one use a day', G.npcSkillLevel(c, 'mending') === 1, G.npcSkillLevel(c, 'mending'));
  s.day = d0 + 5; const up = G.npcSkillUse(c, 'mending', 1);
  check('the sixth day takes it to level 2 (the player\'s 6)', up && G.npcSkillLevel(c, 'mending') === 2, G.npcSkillLevel(c, 'mending'));
  for (let i = 6; i < 11; i++) { s.day = d0 + i; G.npcSkillUse(c, 'mending', 1); }
  check('eleven uses: still level 2', G.npcSkillLevel(c, 'mending') === 2);
  s.day = d0 + 11; G.npcSkillUse(c, 'mending', 1);
  check('twelve uses: level 3 (the player\'s 12)', G.npcSkillLevel(c, 'mending') === 3);
  strip(d, 'mending');
  check('control: a skill they do not know does not deepen', G.npcSkillUse(d, 'mending', 1) === false && G.npcSkillLevel(d, 'mending') === 0);
  s.day = d0;

  // 4. mending: Haven's upkeep
  strip(c, 'mending'); strip(c, 'cordage');
  check('control: no mending, the mender\'s day is the plain day', near(G.havenMendMult(c), 1));
  give(c, 'mending');
  check('mending level 1: 15% more mended a day', near(G.havenMendMult(c), 1.15), G.havenMendMult(c));
  give(c, 'cordage');
  check('and cordage for the nets: 10% more', near(G.havenMendMult(c), 1.25), G.havenMendMult(c));
  const snapshot = JSON.stringify(G.state);
  const upkeepWear = (skilled) => {
    G.state = JSON.parse(snapshot);
    const vv = G.state.village;
    for (const id of ids) { const l = vv.npcSkills[id] = vv.npcSkills[id] || []; for (const sid of ['mending', 'cordage']) { const i = l.indexOf(sid); if (i >= 0) l.splice(i, 1); } if (skilled) l.push('mending'); }
    vv.havenWork = { wear: 60 }; vv.wood = 200;
    const out = G.havenUpkeepDay();
    return { wear: G.state.village.havenWork.wear, mended: out.mended, menders: out.workers.length };
  };
  const plain = upkeepWear(false), skilled = upkeepWear(true);
  check('Haven\'s upkeep put menders to work', plain.mended > 0 && skilled.mended > 0, JSON.stringify(plain));
  check('menders who know mending leave less wear than the same day without it', skilled.wear < plain.wear, `${skilled.wear} vs ${plain.wear}`);
  G.state = JSON.parse(snapshot);
  const v2 = () => G.state.village;

  // 5. boiling
  for (const id of ids) strip(id, 'purify_boil');
  check('control: nobody who knows boiling, 6L a log', G.hearthBoiler().perLog === 6 && G.hearthBoiler().vid == null);
  const boilWith = (lvl) => {
    G.state = JSON.parse(snapshot);
    for (const id of ids) { const l = v2().npcSkills[id] || []; const i = l.indexOf('purify_boil'); if (i >= 0) l.splice(i, 1); }
    if (lvl) { v2().npcSkills[a] = (v2().npcSkills[a] || []).concat('purify_boil'); v2().npcSkillLv = { [a]: { purify_boil: lvl } }; }
    delete (v2().away || {})[a];
    v2().water = { clean: 0, dirty: 200 }; v2().wood = 10;
    if (G.state.village.stash) G.state.village.stash.materials = {};
    G.hearthBoil();
    return v2().water.clean;
  };
  const c0 = boilWith(0), c2 = boilWith(2);
  check('control: ten logs boil 60L', c0 === 60, c0);
  check('a level-2 boiler boils 75L from the same ten logs (fuel_save 0.2)', c2 === 75, c2);
  G.state = JSON.parse(snapshot);

  // 6. the healer's hands
  strip(a, 'steady_hands');
  check('control: a healer without steady hands patches +25', G.healerPatch(a) === 25);
  give(a, 'steady_hands');
  check('steady hands at level 1 patch +31 (x1.25)', G.healerPatch(a) === 31, G.healerPatch(a));
  // The bearer as the healer, by the same rule (Steve, On parity: "when in
  // doubt we treat them the same way"). Before agent/w10-hands the bearer
  // patched +25 whatever their hands; nothing else read their hands there.
  {
    const P = G.villagerId, cs = G.state.codex.skills = G.state.codex.skills || {};
    delete cs.steady_hands;
    // HANDS ONLY (agent/w10-skills-2 2026-12-23): what a healer knows of
    // wounds and the body now adds to the patch too (knowHealBonus; part 3
    // of test-villager-skills-2.js). This part is about the hands, so the
    // bearer's wound_care / anatomy are set aside here; bisect: this seed's
    // bearer starts with wound_care L2 (+5), 25 -> 30 at d935a99bfc + item 3.
    const keepWc = cs.wound_care, keepAn = cs.anatomy;
    delete cs.wound_care; delete cs.anatomy;
    check('control: a bearer without steady hands patches +25', G.healerPatch(P) === 25, G.healerPatch(P));
    cs.steady_hands = { level: 1 };
    check('a bearer with steady hands at level 1 patches +31, as a villager does', G.healerPatch(P) === 31 && G.healerPatch(P) === G.healerPatch(a), G.healerPatch(P));
    cs.steady_hands = { level: 2 };
    give(a, 'steady_hands', 2);
    check('level 2: +39 (x1.25 squared), bearer and villager alike', G.healerPatch(P) === 39 && G.healerPatch(a) === 39, G.healerPatch(P) + ' / ' + G.healerPatch(a));
    delete cs.steady_hands;
    if (keepWc) cs.wound_care = keepWc; if (keepAn) cs.anatomy = keepAn;
  }

  // 7. a quiet companion on the road
  {
    const p = G.getPerson(b); G.state.village.party = [b];
    const keep = { tw: G.travelingWith, wm: G.worldMonsters, ms: G.monsterSenses, pc: G.placeCover };
    G.travelingWith = () => [b];
    const mid = (G.data.monsters || []).find(m => m.behavior === 'pack');
    G.worldMonsters = () => [{ id: mid.id, tx: G.map.px + 1, ty: G.map.py }];
    G.placeCover = () => 0;
    let sense = 0;
    const comes = () => !!G.monsterComing();
    strip(b, 'soft_step');
    let thr = null;
    for (let x = -6; x <= 12 && thr == null; x++) { sense = x; G.monsterSenses = () => sense; if (comes()) thr = x; }
    check('control: a loud companion, the monster on the next ground comes at some sense', thr != null);
    sense = thr; G.monsterSenses = () => sense;
    give(b, 'soft_step');
    check('soft step: the same companion moving quiet, it does not come at that sense', !comes());
    check('soft step is 0.7 of the noise at level 1, 0.49 at level 2', near(G.npcLaneTarget(b, 'travel.encounter_chance', 1), 0.7) && (give(b, 'soft_step', 2), near(G.npcLaneTarget(b, 'travel.encounter_chance', 1), 0.49)));
    Object.assign(G, { travelingWith: keep.tw, worldMonsters: keep.wm, monsterSenses: keep.ms, placeCover: keep.pc });
    void p;
  }
  G.state = JSON.parse(snapshot);

  // 8. the bench: no coin
  {
    strip(d, 'steady_hands');
    const mr = Math.random;
    let drew = 0;
    Math.random = () => { drew++; return mr(); };
    let ok1 = 0, ok2 = 0;
    for (let i = 0; i < 20; i++) if (G.villagerCraftSucceeds(d, 'bark_armor', 1)) ok1++;
    for (let i = 0; i < 20; i++) if (G.villagerCraftSucceeds(d, 'hide_armor', 2)) ok2++;
    Math.random = mr;
    check('a bench craft draws no random number', drew === 0, drew);
    check('blind (level 1): 7 of 20 hold, the old 0.35 share', ok1 === 7, ok1);
    check('materials known (level 2): 17 of 20 hold, the old 0.85', ok2 === 17, ok2);
    const T = G.state.causeTally.craft;
    check('a failed attempt leaves its practice in the tally (the next is closer)', T[d + ':bark_armor'] > 0, T[d + ':bark_armor']);
    give(d, 'steady_hands');
    let ok3 = 0;
    for (let i = 0; i < 20; i++) if (G.villagerCraftSucceeds(d, 'wood_spear', 1)) ok3++;
    check('steady hands: more of the same blind attempts hold', ok3 > 7, ok3);
  }
  G.state = JSON.parse(snapshot);

  // 9. lessons from causes
  {
    const vv = G.state.village;
    vv.sideDays = {}; vv.workDays = {};
    strip(a, 'mending'); strip(b, 'mending');
    give(a, 'mending');
    const base = G.lessonPull(a, b, 'mending');
    const aff = G.pairAffinity(a, b) * 0.002;
    check('control: no days together, no need, a level-1 teacher: the old 0.15 (plus regard)', near(base, 0.15 + aff), base);
    for (let i = 0; i < 4; i++) { s.day = d0 + 20 + i; G.noteWorkedTask(a, 'mend'); G.noteWorkedTask(b, 'mend'); }
    const side = G.lessonPull(a, b, 'mending');
    check('four days mending side by side pull harder (+0.08) and the learner needs it (+0.1)', near(side, base + 0.08 + 0.1), side);
    give(a, 'mending', 3);
    // Changed on purpose (Steve 2026-12-28, question UI: a lead good at the work: "they learn faster side by side"):
    // the four days beside a level-3 teacher now count three times (+0.16 more), on top of the level's +0.1.
    check('a level-3 teacher pulls harder again (+0.1), and the days beside them count at their level (+0.16)', near(G.lessonPull(a, b, 'mending'), side + 0.1 + 0.16), G.lessonPull(a, b, 'mending'));
    check('need: the learner\'s mending days make mending a need', G.skillNeedFor(b, 'mending') === 1 && G.skillNeedFor(c, 'mending') === 0);
    s.day = d0;
  }
  G.state = JSON.parse(snapshot);

  // 10. the felt line
  {
    const keep = G.playerAtHaven; G.playerAtHaven = () => true;
    G.state.village.skillFelt = null; said.length = 0;
    s.day = d0 + 40;
    const f1 = G.skillFelt('mending', 'one');
    const f2 = G.skillFelt('snare_wire', 'two');
    check('one felt line a day: the second the same day is not said', f1 && !f2 && said.length === 1);
    s.day = d0 + 41;
    check('never the same skill two days running', !G.skillFelt('mending', 'three'));
    check('another skill the next day is said', G.skillFelt('snare_wire', 'four'));
    s.day = d0 + 42;
    check('the first skill again after a day between', G.skillFelt('mending', 'five'));
    G.playerAtHaven = () => false;
    s.day = d0 + 44;
    check('away from Haven nothing is said (if you don\'t know, it doesn\'t show)', !G.skillFelt('purify_boil', 'six'));
    G.playerAtHaven = keep;
    s.day = d0;
  }
  G.state = JSON.parse(snapshot);

  // 11. invitations
  {
    strip(a, 'snare_wire'); G.vpOf(a).knowsSnare = true;
    check('a trapper asks to walk the trap line', G.inviteDefFor(a, {}) === 'traps');
    const h = { lastDef: 'traps', count: 0 };
    check('not the same walk twice running', G.inviteDefFor(a, h) !== 'traps');
  }

  console.log(`\nvillager-learning: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
