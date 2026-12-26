// skill -> human evolution families (agent tool), from the candidate root's own game.
const path = require('path');
const { loadGame } = require(path.join(process.argv[2], 'scripts/sim-harness.js'));
(async () => { const L = await loadGame({ seed: 1 }); const G = L.Game || L.game || L;
G.abilityDef('');
const out = {};
for (const a of (G._abSkillLane || [])) { const sid = a.skillId || a.id; const f = G.skillEvoFamilies(sid); if (f.length) out[sid] = f.map(x => x.family); }
require('fs').writeFileSync(process.argv[3], JSON.stringify(out, null, 1));
console.log(JSON.stringify(out));
})().catch(e => { console.error(e); process.exit(1); });
