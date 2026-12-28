#!/usr/bin/env node
// titan-alone-browser.js: a titan faced alone from the place screen, by
// trusted touch at 390x844 and 390x736 (lane fights, C11; Steve 2026-12-16
// "Yes, alone is allowed").
// PREPARED, labelled: day 60; every neighbour's adults are gone, so the
//   region is bled out (roads.js titanAlone true, not stubbed); the Herald
//   stands 2 paces off at a place beside Haven; Set out by touch, then walk
//   there is skipped: the bearer is put on that place.
// Checked: the place screen draws Fight (under More here: it is warning
// you off, so backing off and cover lead); tapped, the fight is on the card,
// with nobody beside you (no 'with you'), and the card fits one screen.
//   PLAYWRIGHT=<package> [CHROME=<exe>] node scripts/titan-alone-browser.js [--out <dir>]
'use strict';
const os = require('os'), path = require('path');
const P = require('./lib/phone-touch');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i >= 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', path.join(os.tmpdir(), 'titan-alone-browser')));

function day() {
  const G = Scattering.Game, s = G.state.scholar;
  s.day = 60; G.checkSystemArrival(); G.state.systemAnimationShown = true; s.knackChosen = true; s.knackChoices = null; s.abilityChoices = null; s.integration = 100;
  s.health = 100; s.kcal = 3000;
  for (const v of (G.state.otherVillages || [])) { for (const r of (v.roster || [])) if (r) r.alive = false; v.population = 0; }
  Scattering.Drama.shake = () => {};
  Scattering.ui.rerender();
  return G.titanAlone();
}
function herald() {
  const G = Scattering.Game, s = G.state.scholar;
  let at = null;
  for (const [x, y] of [[4, 5], [5, 4], [3, 4], [4, 3], [5, 5], [3, 3]]) {
    if (!G.tileAt(x, y) || (G.isSafeTile && G.isSafeTile(x, y))) continue;
    at = { x, y }; break;
  }
  G.map.px = at.x; G.map.py = at.y; s.insideHaven = false;
  G.state.village.positions = {};
  for (const m of G.worldMonsters().filter(q => q.tx === at.x && q.ty === at.y)) G.removeWorldMonster(m);
  const ts = G.state.titans = G.state.titans || { omens: {}, musters: {}, slain: {}, cast: null };
  ts.musters = ts.musters || {}; ts.musters.herald = null;
  G.worldMonsters().push({ id: 'herald', tx: at.x, ty: at.y, wave: 4, mx: 2, my: 2, size: 3, hp: 700, maxHp: 700, stance: null, fearTurns: 0, veteran: false, variant: null, lostSight: 0, titan: true });
  G.syncMonsterAlias && G.syncMonsterAlias();
  s.mx = 0; s.my = 2;
  Scattering.ui.rerender(); window.scrollTo(0, 0);
  const r = G.standoffRead();
  return !!(r && r.fight && r.fight.ok);
}

(async () => {
  const run = await P.open({ out: OUT, seed: 4242 });
  for (const h of [844, 736]) {
    await run.session(h, 'alone', async H => {
      await H.newRun();
      H.check('the region is bled out (titanAlone)', await H.prepare('day 60, every neighbour\'s adults gone', day));
      await H.redraw();
      await H.tap('[data-pl="setout"]'); await H.page.waitForTimeout(700); await H.sheets();
      H.check('the gate reads open at the Herald\'s place', await H.prepare('the Herald 2 paces off at a place beside Haven; the bearer put there', herald));
      await H.redraw();
      await H.shot('place');
      if (!(await H.has('[data-pl-sd="strike"]'))) await H.tap('[data-pl="more"]');
      H.check('the place screen draws Fight (under More here when it is warning you off)', await H.has('[data-pl-sd="strike"]'));
      await H.shot('more');
      await H.tap('[data-pl-sd="strike"]');
      await H.page.waitForTimeout(3500); await H.redraw();
      H.check('the fight is on the card', await H.has('.pl-fc'));
      H.check('nobody is beside you', !(await H.has('.pl-fc-with')));
      const inFight = await H.page.evaluate(() => !!Scattering.Game.tbfight && Scattering.Game.fightInPlace() && !Scattering.Game.tbfight.fighters.some(x => x.kind === 'ally'));
      H.check('the engine\'s fight, played in place, no allies', inFight);
      await H.fits('the titan alone on the card');
      await H.shot('card');
    });
  }
  await run.close('titan-alone-browser');
})().catch(e => { console.error(e); process.exit(1); });
