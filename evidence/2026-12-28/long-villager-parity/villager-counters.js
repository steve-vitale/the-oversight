// Holdout counters: playloop bot, one seed; counts what reaches villagers (skill deepens, evolutions, lessons, seed saving).
// Usage: node driver.js <root> <seed> <days>
const path = require('path');
const [ROOT, seedS, daysS] = process.argv.slice(2);
(async () => {
  const { loadGame, setupGame, quietLog, runDays } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
  const { playloop } = require(path.join(ROOT, 'scripts', 'policies', 'playloop.js'));
  const { Game: G } = await loadGame({ seed: +seedS });
  const c = { deepen: 0, deepenL3: 0, evolvedNpc: 0, evolvedBearer: 0, lessonNpc: 0, seedLearned: 0, bySkill: {}, evolvedTo: {} };
  const t0 = G.tele;
  G.tele = function (type, d) {
    try {
      d = d || {};
      if (type === 'villager_skill_deepen') { c.deepen++; if (d.level >= 3) c.deepenL3++; c.bySkill[d.skill] = (c.bySkill[d.skill] || 0) + 1; }
      if (type === 'ability_evolved') { if (d.who && d.who !== this.villagerId && d.who !== 'player') { c.evolvedNpc++; c.evolvedTo[d.to] = (c.evolvedTo[d.to] || 0) + 1; } else c.evolvedBearer++; }
      if (type === 'seed_saving_learned') c.seedLearned++;
    } catch (e) { console.error('count', e); }
    return t0 ? t0.apply(this, arguments) : undefined;
  };
  await quietLog(() => setupGame(G));
  await quietLog(() => runDays(G, playloop, { days: +daysS }));
  const v = G.state.village || {};
  const lv = v.npcSkillLv || {}; let l2 = 0, l3 = 0;
  for (const r of Object.values(lv)) for (const x of Object.values(r)) { if (x >= 2) l2++; if (x >= 3) l3++; }
  const savers = Object.keys(v.seedSavers || {}).length;
  console.log('@@' + JSON.stringify({ seed: +seedS, day: G.state.scholar.day, over: !!G.over, c, endL2: l2, endL3: l3, savers }));
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
