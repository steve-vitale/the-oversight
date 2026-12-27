// hunt strike grid (agent tool, read-only): per species, at hand, unarmed new bearer, by alertness:
// the odds the strike reads (the old long-run hit rate before the flinch coin) and the new band.
const path = require('path'); const ROOT = process.argv[2];
const H = require(path.join(ROOT, 'scripts/sim-harness.js'));
(async () => {
  const { Game: G } = await H.loadGame({ seed: 93426 });
  await H.quietLog(() => H.setupGame(G, 'Columbus, Ohio'));
  const s = G.state.scholar; s.huntXPSeeded = true; s.huntXP = 0;
  G.genDetail = () => Array.from({ length: 9 }, () => Array(9).fill('grass'));
  const al = G.abilityLevel; G.abilityLevel = function (id) { return id === 'tracker' ? 0 : al.apply(this, arguments); };
  const out = [];
  for (const def of (G.data.animals || [])) {
    if (def.habitat === 'water' || def.aquatic) continue;
    const row = { id: def.id, difficulty: def.difficulty, cells: [] };
    for (const tool of [null, 'fire_hardened_spear', 'bow']) for (const aware of [0, 0.3, 0.6, 0.9]) {
      s.equipped = tool ? { weapon: { itemId: tool } } : {};
      s.inventory = (s.inventory || []).filter(x => x.id !== 'arrow'); if (tool === 'bow') s.inventory.push({ id: 'arrow', units: 20 });
      s.mx = 4; s.my = 4; s.kcal = 2400; s.health = 100;
      s.animal = { id: def.id, mx: 5, my: 4, aware, stamina: 2, pstate: 'graze', edgeTurns: 0, hunger: 40, turns: 3, wild: true };
      let r = null; try { r = G.encStrikeRead(); } catch (e) { console.error(def.id, e.message); }
      const b = r && G.encStrikeBand(r);
      const newRate = !b ? null : b.kind === 'clean' ? 1 : b.kind === 'miss' ? 0 : b.kind === 'hard' ? r.chance : null;
      row.cells.push({ tool: tool || 'hands', aware, chance: r && r.chance != null ? +r.chance.toFixed(3) : null, band: b && b.kind, word: b && b.word, newRate: newRate == null ? null : +newRate.toFixed(3) });
    }
    out.push(row);
  }
  console.log(JSON.stringify(out));
})().catch(e => { console.error(e); process.exit(1); });
