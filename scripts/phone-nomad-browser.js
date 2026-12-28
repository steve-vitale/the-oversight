#!/usr/bin/env node
'use strict';
// The Long Way Home on a phone, by trusted touch, in the play loop
// (playloop-nomad.js; world lane, goal C7, 2026-12-28): leave Haven from
// Around Haven (two taps), the road's own screen, Move on into the first
// leg, a day waited, and Settle (two taps) ending the road.
// Prepared: the leave gate (global rank and a known kin's region) is opened
// by stubbing nomad.canLeave; everything after is the game's own.
//   PLAYWRIGHT=<pkg> CHROME=<exe> node scripts/phone-nomad-browser.js [--out dir] [--seed n] [--height 844,736] [--control-classic]
const os = require('os'), path = require('path');
const P = require('./lib/phone-touch');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const base = () => {
  const G = Scattering.Game, s = G.state.scholar, v = G.state.village;
  G.map.px = v.px ?? 4; G.map.py = v.py ?? 4; G.state.journey = null; s.day = 30; s.knackChosen = true; s.kcal = 2200; s.health = 100;
  G.state.worldMonsters = []; v.away = {}; G.stockPantry(40000, 'scene');
};
const road = H => H.page.evaluate(() => { const G = Scattering.Game, r = G.state.road; return { on: !!(G.nomad.onRoad && G.nomad.onRoad()), leg: r ? r.legIndex : null, legs: r ? r.legs.length : 0, end: r ? r.endReason : null, screen: !!document.querySelector('.pl-nomad'), days: r ? r.daysOnRoad : null }; });
const SCENES = {
  async road(H) {
    await H.newRun(base);
    await H.prepare('the leave gate opened (nomad.canLeave stubbed ok)', () => { Scattering.Game.nomad.canLeave = () => ({ ok: true }); });
    if (process.argv.includes('--control-classic')) await H.prepare('control: the road layer removed', () => { delete Scattering.PlayLoopNomad; });
    await H.redraw();
    if (await H.has('[data-pl="stay"]')) { await H.tap('[data-pl="stay"]'); await H.sheets(); }
    // The lodge is on Haven's grounds: step outside first (the hall has no lodge cell).
    await H.tap('[data-pl-line="around"]');
    await H.tap('[data-pl-act^="Step outside"]'); await H.sheets();
    if (!(await H.has('[data-pl-act="Leave the village"]'))) await H.tap('[data-pl-line="around"]');
    H.check('Leave the village is in Around Haven, on the grounds', await H.has('[data-pl-act="Leave the village"]'));
    await H.shot('around');
    await H.tap('[data-pl-act="Leave the village"]'); await H.sheets();
    let r = await road(H);
    H.check('the first tap only says what leaving costs', !r.on, r);
    if (!(await H.has('[data-pl-act="Leave the village"]'))) await H.tap('[data-pl-line="around"]');
    await H.tap('[data-pl-act="Leave the village"]'); await H.sheets();
    r = await road(H);
    H.check('the second tap leaves: the road is the play loop\'s own screen', r.on && r.screen, r);
    await H.shot('left'); await H.fits('the road between legs');
    await H.tap('[data-pln="move"]'); await H.sheets();
    // a reunion or a village on the road holds the card: answer it (its last choice: walk away / leave)
    for (let i = 0; i < 3 && await H.has('[data-pln-ask]'); i++) { await H.shot('ask-' + i); await H.fits('the road\'s decision'); const n = await H.page.evaluate(() => document.querySelectorAll('[data-pln-ask]').length); await H.tap('[data-pln-ask]:nth-child(' + n + ')'); await H.sheets(); }
    r = await road(H);
    const seen = await H.page.evaluate(() => { const v = Scattering.PlayLoopNomad.view(Scattering.Game); return { v: v && { region: v.region, seeking: v.seeking }, text: document.querySelector('.pl-nomad') ? document.querySelector('.pl-nomad').innerText.replace(/\s+/g, ' ') : null }; });
    H.check('Move on enters the first leg: its region and who is sought there are on the screen', r.on && r.leg === 0 && !!seen.v.region && seen.text.toLowerCase().includes(seen.v.region.toLowerCase()) && seen.v.seeking.every(s => seen.text.includes(s.kin)), seen);
    await H.shot('leg'); await H.fits('the first leg');
    await H.tap('[data-pln="sleep"]'); await H.page.waitForTimeout(1200); await H.sheets();
    r = await road(H);
    H.check('a night on the road passes (the party eats, the day counts)', r.on && r.days >= 1, r);
    await H.shot('slept'); await H.fits('after the night');
    // a beat the game opened overnight (the show, a contest) is answered first, as any player would
    for (let i = 0; i < 4 && await H.has('[data-pl-contest]'); i++) { await H.tap('[data-pl-contest]'); await H.sheets(); }
    await H.shot('morning');
    await H.tap('[data-pln="settle"]'); await H.sheets();
    r = await road(H);
    H.check('the first Settle only says what it costs', r.on, r);
    if (await H.has('[data-pln="settle"]')) { await H.tap('[data-pln="settle"]'); await H.page.waitForTimeout(1200); }
    r = await road(H);
    H.check('the second Settle ends the road', !r.on && r.end === 'settled', r);
    await H.shot('settled');
  },
};
(async () => {
  const run = await P.open({ out: arg('out', path.join(os.tmpdir(), 'phone-nomad')), seed: +arg('seed', 4242) });
  const hs = String(arg('height', '844,736')).split(',').map(Number);
  for (const h of hs) for (const [name, fn] of Object.entries(SCENES)) await run.session(h, name, fn);
  await run.close('phone-nomad');
})().catch(e => { console.error(e); process.exit(1); });
