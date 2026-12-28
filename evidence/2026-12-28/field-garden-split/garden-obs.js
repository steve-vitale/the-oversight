// garden-obs.js (field lane, read-only, outside the repo): every garden harvest, split by
// whether the bed was worked with garden magic (and whose), season, glass, bearer or keeper,
// with the person-days of work the bed took since its last harvest.
'use strict';
module.exports = function (G) {
  const warn = (w, e) => console.warn('[garden-obs] ' + w + ': ' + (e && e.message || e));
  const H = [], labour = new WeakMap(), casts = { n: 0, by: {} };
  const lab = (p, d) => { if (p && typeof p === 'object') labour.set(p, (labour.get(p) || 0) + (d || 0)); };
  let bearer = 0;
  const hg = G.harvestGarden;
  if (hg) G.harvestGarden = function () { bearer++; try { return hg.apply(this, arguments); } finally { bearer--; } };
  const gl = G.gardenLabour;
  // gardenLabour is the cost of an action on a bed; the four callers spend it (sow, harvest).
  if (gl) G.gardenLabour = function (p, kind) { const r = gl.apply(this, arguments); try { if (kind === 'sow' || kind === 'harvest') lab(p, r); } catch (e) { warn('labour', e); } return r; };
  const gm = G.gardenMaintain;
  if (gm) G.gardenMaintain = function () { const r = gm.apply(this, arguments); try { const live = G.gardenPlots().filter(p => p.pid && !p.dead); const w = G.gardenLastWork || 0; for (const p of live) lab(p, w / Math.max(1, live.length)); } catch (e) { warn('tend', e); } return r; };
  const ght = G.gardenHarvestTaken;
  if (ght) G.gardenHarvestTaken = function (plot, day) {
    try {
      const assisted = (plot.magicGrowth || 0) > 0 || (plot.magicYield || 1) > 1;
      let season = null; try { season = (G.season && G.season() || {}).id || null; } catch (e) { warn('season', e); }
      const owner = plot.magicOwner || (plot.magicCorn && plot.magicCorn.who) || null;
      let ownerAbs = null;
      try {
        if (owner && owner !== G.villagerId) ownerAbs = (((G.state.village || {}).npcAbilities || {})[owner] || []).map(a => a && (a.id || a)).filter(a => /green|garden|cornucop|bloom|grow/i.test(a));
        else if (owner) ownerAbs = (G.state.scholar.abilities || []).map(a => a && (a.id || a)).filter(a => /green|garden|cornucop|bloom|grow/i.test(a));
      } catch (e) { warn('owner abs', e); }
      H.push({ day, kcal: Math.round(G.plotYieldKcal(plot)), pid: plot.pid, assisted, magicYield: plot.magicYield || 1, magicGrowth: plot.magicGrowth || 0,
        owner: owner ? (owner === G.villagerId ? 'bearer' : 'resident') : null, ownerAbs, season, glass: !!(G.gardenUnderGlass && G.gardenUnderGlass(plot)),
        by: bearer ? 'bearer' : 'keeper', version: (G.gardenCropProfile(plot) || {}).version || 0, work: Math.round((labour.get(plot) || 0) * 1000) / 1000 });
      labour.delete(plot);
    } catch (e) { warn('harvest', e); }
    return ght.apply(this, arguments);
  };
  const cg = G.cultivateGarden;
  if (cg) G.cultivateGarden = function (vid) { const r = cg.apply(this, arguments); if (r) { casts.n++; const k = vid && vid !== G.villagerId ? 'resident' : 'bearer'; casts.by[k] = (casts.by[k] || 0) + 1; } return r; };
  return { out: () => ({ harvests: H, casts }) };
};
