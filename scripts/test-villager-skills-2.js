#!/usr/bin/env node
// test-villager-skills-2.js: six more human skills reach work villagers
// already do (src/js/villager-learning.js; the lead's six, 2026-12-23).
// Each part has a control: the same call without the skill.
//   1. scarecrow and poisoner: the bait on the wire, in the work-food hunt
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
    const plain = G.takeGameNear(a, cx, cy, 'hunt', 8, 0, 1);
    fill(); give(a, 'scarecrow'); give(a, 'poisoner');
    tele.length = 0;
    const baited = G.takeGameNear(a, cx, cy, 'hunt', 8, 0, 1);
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

  console.log(`\nvillager-skills-2: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
