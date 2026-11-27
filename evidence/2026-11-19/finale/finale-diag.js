// Scratch: where does the Finale stall? End-of-run titan state per seed.
const path = require('path');
const root = process.argv[2], seed = +process.argv[3], pol = process.argv[4] || 'reference-chaos';
const { runComparison } = require(path.join(root, 'scripts/sweep-compare'));
(async () => {
  const rep = await runComparison({ label: 'diag', seeds: [seed], policies: [pol], days: 150, extraMetrics: (G) => {
    const t = G.state.titans || {};
    const fc = (t.campaigns || {}).finale || {};
    const mu = (t.musters || {}).finale || null;
    const wm = (G.worldMonsters ? G.worldMonsters() : []).filter(m => /finale|herald|nielsen/.test(m.id)).map(m => m.id + ':' + m.hp + '/' + m.maxHp);
    let rd = null; try { const r = G.titanCallReadiness('finale'); rd = { need: r.need, allies: r.alliesProj, haven: r.havenProj, cap: r.havenCap, links: (r.links || []).length, refuse: (r.links || []).filter(l => l.wouldRefuse).length }; } catch (e) { rd = 'err ' + e.message; }
    let need = null; try { need = G.titanNeed('finale'); } catch (e) {}
    const tl = (G.state.titanLog || G.state.titans.log || null); return { tl: tl && tl.slice ? tl.slice(-8) : tl, fights: (G.state.titans.fights || null), day: G.state.scholar.day, cast: t.cast, omens: t.omens, slain: t.slain, fc, mu: mu && { allies: (mu.allies || []).length, haven: (mu.haven || []).length, day: mu.day }, wm, rd, need, fighters: G.titanRegionFighters && G.titanRegionFighters(), roster: G.npcIds && G.npcIds().length };
  } });
  const r = rep.runs[0];
  console.log(JSON.stringify({ seed, end: r.extra && r.extra, won: r.won }));
})();
