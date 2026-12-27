'use strict';
// Seed that is not food (w5 2026-12-27, agent decision, the lead's): Haven's
// dry seed and the seed packet are sown from the garden card, and each button
// says whose seed it is.
// PREPARED: the evening at Haven on a day past the last frost, one empty bed,
// 2 dry seed units of a crop the bearer knows, a seed packet in the pack.
const { SCENES } = require('../screen-truth-check');
SCENES['w5-seed-saving'] = async (P, ok) => {
  const r = await P.prep(G => {
    const v = G.state.village, s = G.state.scholar;
    if (G.state.journey) G.journeyEnd();
    G.dayPart = 2;
    for (const k of ['pendingBeg', 'pendingFold', 'pendingRaidDefense', 'pendingPetition', 'pendingAidOffer']) G.state[k] = null;
    const hx = G.gardenHome(); G.map.px = hx.x; G.map.py = hx.y; s.insideHaven = false;
    const crops = G.data.plants.filter(p => ['shoots', 'berries', 'roots'].includes(p.form) && p.edibility === 'safe' && p.caloriesPerUnit > 0 && p.id !== 'dandelion');
    let pid = null;
    for (let d = s.day; d < s.day + 400 && !pid; d++) if (G.gardenPastFrost('dandelion', d)) { s.day = d; const c = crops.find(p => G.gardenSowValue(p.id, p.form).ripeDay != null); pid = c && c.id; }
    G.state.codex.plants[pid] = { level: 1 };
    v.pantry = []; G.stockPantry(200000, 'scene stores', { pieceKcal: 500 });
    s.inventory = [{ id: 'seed_packet', itemId: 'seed_packet', name: 'Seed Packet', units: 1 }];
    v.seedStore = { [pid]: 2 };
    const pl = G.gardenPlots(); pl.length = 0; pl.push({ pid: null, plantedDay: 0, lastTend: 0, lastHarvest: 0, weeds: 0, dead: false });
    return { pid, day: s.day, opts: G.sowOptions().map(o => [o.pid, o.from]) };
  });
  await P.page.waitForTimeout(500);
  for (let i = 0; i < 6 && await P.has('.pl-ask'); i++) await P.tap('button', 'Not now');
  await P.shot('w5-seed-start');
  if (!(await P.has('[data-pl-garden="sow"]'))) { await P.tap('*', 'Around Haven'); await P.shot('w5-seed-around'); await P.tap('[data-pl-act^="Garden"]'); }
  await P.shot('w5-seed-card');
  await P.tap('[data-pl-garden="sow"]');
  const seeds = await P.page.evaluate(() => [...document.querySelectorAll('[data-pl-garden="seed"]')].map(e => e.innerText.replace(/\s+/g, ' ')));
  await P.shot('w5-seed-list');
  ok('the dry seed is offered and named as Haven\'s', seeds.some(t => /Haven's dry seed/.test(t)), { seeds, r });
  ok('the packet is offered, and says it is the packet', seeds.some(t => /seed packet/.test(t)), seeds);
  await P.tap(`[data-pl-garden="seed"][data-pid="${r.pid}"]`);
  const after = await P.page.evaluate(() => { const G = Scattering.Game; return { bed: G.gardenPlots()[0].pid, store: G.state.village.seedStore }; });
  await P.shot('w5-seed-sown');
  ok('a tap sows it and the dry seed is gone', after.bed === r.pid && !after.store[r.pid], after);
  ok('one screen: nothing scrolls', await P.page.evaluate(() => document.documentElement.scrollHeight <= innerHeight));
};
