#!/usr/bin/env node
'use strict';
// Who comes up the road to Haven, answered at the evening fire on a phone by
// trusted touch (havenLife.js 'wayfarer' and 'visitor' asks; world lane, goal
// C7/C8 2026-12-28), and the Network's march on the Table's seat row.
// Prepared scenes: a hungry stranger at the gate; a trader at Haven; the
// Table set with the Network summoned.
//   PLAYWRIGHT=<pkg> node scripts/phone-road-visitors-browser.js [--out dir] [--seed n] [--height 844] [--control-unasked] [--control-nonet]
const os = require('os'), path = require('path');
const P = require('./lib/phone-touch');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const CONTROL = process.argv.includes('--control-unasked');
const base = () => {
  const G = Scattering.Game, s = G.state.scholar, v = G.state.village;
  G.map.px = v.px ?? 4; G.map.py = v.py ?? 4; G.state.journey = null; s.day = 9; s.knackChosen = true; s.kcal = 2200; s.health = 100;
  G.state.worldMonsters = []; v.away = {}; G.stockPantry(40000, 'scene');
};
const wayfarer = () => {
  const G = Scattering.Game; const ws = G.wayfarerState(); ws.active = []; ws.next = 999;
  G.spawnWayfarer('hungry_stranger', { quiet: true });
};
const trader = () => {
  const G = Scattering.Game, d = G.state.scholar.day;
  G.state.village.visitors = [{ id: 'vis_phone', type: 'trader', name: 'a hawker with a handcart', day: d, leavesDay: d + 1, entrepreneurial: true }];
  const inv = G.state.scholar.inventory = G.state.scholar.inventory || [];
  inv.push({ id: 'dried_meat', name: 'Dried meat', units: 20, kcalEach: 600, kg: 0.1, food: true });
};
const unasked = () => { if (Scattering.Game.havenAsks) { const a = Scattering.Game.havenAsks; Scattering.Game.havenAsks = function () { return a.call(this).filter(x => x.kind !== 'wayfarer' && x.kind !== 'visitor'); }; } };
async function evening(H) {
  if (CONTROL) await H.prepare('control: the road asks removed', unasked);
  if (await H.has('[data-pl="stay"]')) { await H.tap('[data-pl="stay"]'); await H.sheets(); }
}
const SCENES = {
  async wayfarer(H) {
    await H.newRun(base);
    await H.prepare('a hungry stranger came up the road', wayfarer);
    await H.redraw();
    await evening(H);
    await H.shot('fire'); await H.fits('the fire with a stranger at the gate');
    const line = await H.has('[data-pl-line^="ask:wayfarer"]');
    H.check('the stranger is a line at the fire', line);
    await H.tap('[data-pl-line^="ask:wayfarer"]'); await H.shot('asked'); await H.fits('the stranger\'s choices');
    const seen = await H.page.evaluate(() => { const G = Scattering.Game, wf = G.wayfarerState().active[0]; const cs = G.wayfarerChoices(wf.id).map(c => c.label); const shown = [...document.querySelectorAll('[data-plh-ask^="wayfarer"]')].map(b => b.innerText.split('\n')[0]); return { cs, shown, name: wf.people[0].name, text: document.body.innerText.includes(wf.people[0].name) }; });
    H.check('their own choices are on the card, costs printed, and their name', seen.text && seen.cs.slice(0, 3).every(l => seen.shown.includes(l)), seen);
    const before = await H.page.evaluate(() => Scattering.Game.pantryKcalLive());
    await H.tap('[data-plh-ask^="wayfarer"][data-c="meal"]'); await H.sheets();
    const after = await H.page.evaluate(() => { const G = Scattering.Game; return { choice: (G.wayfarerState().active[0] || {}).choice || null, pantry: G.pantryKcalLive(), still: !!document.querySelector('[data-pl-line^="ask:wayfarer"]') }; });
    H.check('a meal shared: the stores pay, the stranger is answered, the line is gone', after.choice === 'meal' && after.pantry < before && !after.still, { before, after });
    await H.shot('answered'); await H.fits('after the answer');
  },
  async trader(H) {
    await H.newRun(base);
    await H.prepare('a trader at Haven, food in the pack', trader);
    await H.redraw();
    await evening(H);
    H.check('the trader is a line at the fire', await H.has('[data-pl-line^="ask:visitor"]'));
    await H.tap('[data-pl-line^="ask:visitor"]'); await H.shot('visitor');
    await H.tap('[data-plh-ask^="visitor"][data-c="trade"]'); await H.sheets();
    await H.shot('cart'); await H.fits('the cart');
    const wares = await H.page.evaluate(() => [...document.querySelectorAll('[data-plh-ask^="visitor"][data-c^="ware:"]')].map(b => ({ c: b.dataset.c, t: b.innerText.replace(/\s+/g, ' ') })));
    H.check('the cart\'s wares are choices with the trader\'s prices', wares.length > 0 && wares.every(w => /kcal/.test(w.t)), wares);
    await H.tap('[data-plh-ask^="visitor"][data-c="' + wares[0].c + '"]'); await H.sheets();
    const sold = await H.page.evaluate(c => { const G = Scattering.Game, v = G.state.village.visitors[0]; return !!(v && G.visitorWares(v)[+c.split(':')[1]].sold); }, wares[0].c);
    H.check('a touch buys it: the ware is sold', sold);
    await H.shot('bought'); await H.fits('after buying');
  },
  async network(H) {
    await H.newRun(base);
    await H.prepare('the Table set, the Network summoned', () => {
      const G = Scattering.Game; G.tablePreview = () => ({ seat: 'middling', doors: ['the long road'], ready: true, overtime: 1, standingCost: 2, read: '' });
      G.networkCampaign().summoned = true;
    });
    if (process.argv.includes('--control-nonet')) await H.prepare('control: no Network line (networkStatus null)', () => { Scattering.Game.networkStatus = () => null; });
    await H.redraw();
    await evening(H);
    await H.tap('[data-pl-line="table"]'); await H.shot('table');
    const r = await H.page.evaluate(() => { const ns = Scattering.Game.networkStatus(); const panel = document.querySelector('[data-pl-panel="table"]'); return { ns, text: panel ? panel.innerText.replace(/\s+/g, ' ') : null }; });
    H.check('the Table\'s seat says where the Network\'s march stands', !!r.text && r.text.includes('The Network:'), r);
    await H.fits('the Table line open');
  },
};
(async () => {
  const run = await P.open({ out: arg('out', path.join(os.tmpdir(), 'phone-road-visitors')), seed: +arg('seed', 4242) });
  const hs = String(arg('height', '844,736')).split(',').map(Number);
  for (const h of hs) for (const [name, fn] of Object.entries(SCENES)) { if (arg('only') && arg('only') !== name) continue; await run.session(h, name, fn); }
  await run.close('phone-road-visitors');
})().catch(e => { console.error(e); process.exit(1); });
