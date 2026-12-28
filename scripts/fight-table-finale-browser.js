#!/usr/bin/env node
// fight-table-finale-browser.js: the Table's trial and the finale's heart on
// the place screen's card, by trusted touch at 390x844 and 390x736 (lane
// fights, C11).
// PREPARED, labelled:
//   trial: day 60; the Table's trial by combat is called (table-feared.js
//     tableTrialByCombat), and it is the bearer's turn.
//   heart: day 60; the finale march stands at its heart (crew and opening
//     cleared) with a muster of 20 blades from an allied fire, as
//     fight-fixture.js meetTitan sets it; the heart's fight is started and
//     played on until the bearer's turn.
// Checked: the trial is on the card and its run says the trial is lost; the
// heart is on the card, the Bad Note is a choice, tapped it is used (one use)
// and not offered again; each card fits one screen.
//   PLAYWRIGHT=<package> [CHROME=<exe>] node scripts/fight-table-finale-browser.js [--out <dir>]
'use strict';
const os = require('os'), path = require('path');
const P = require('./lib/phone-touch');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i >= 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', path.join(os.tmpdir(), 'fight-table-finale-browser')));

function scene(kind) {
  const G = Scattering.Game, s = G.state.scholar;
  s.day = 60; G.checkSystemArrival(); G.state.systemAnimationShown = true; s.knackChosen = true; s.knackChoices = null; s.abilityChoices = null; s.integration = 100;
  s.health = 100; s.kcal = 3000;
  Scattering.Drama.shake = () => {};
  window.yours = () => {
    const f = G.tbfight;
    for (let i = setTimeout(() => 0, 0); i > 0; i--) clearTimeout(i);
    for (let g = 0; g < 40 && f && !f.over && !G.tbIsPlayerTurn(); g++) G.tbAdvance();
    for (let i = setTimeout(() => 0, 0); i > 0; i--) clearTimeout(i);
    Scattering.ui.rerender(); window.scrollTo(0, 0);
    return !!f && !f.over && G.tbIsPlayerTurn() && G.fightInPlace() && !!document.querySelector('.pl-fc');
  };
  if (kind === 'trial') { G.tableTrialByCombat(); return window.yours(); }
  const ts = G.state.titans = G.state.titans || { omens: {}, musters: {}, slain: {}, cast: null };
  ts.musters = ts.musters || {}; ts.campaigns = ts.campaigns || {};
  const town = { id: 'fixture_fire_finale', name: 'An allied fire', x: 0, y: 0, roster: Array.from({ length: 20 }, (_, k) => ({ id: 'blade_' + k, name: 'Blade ' + (k + 1), age: 30 + (k % 20), alive: true, health: 100 })) };
  G.state.otherVillages = (G.state.otherVillages || []).concat([town]);
  ts.musters.finale = { allies: town.roster.map(r => ({ vid: r.id, villageId: town.id, name: r.name, hp: 100, outfitted: [], gearValue: 0 })), haven: [], day: s.day, outfitted: {} };
  ts.campaigns.finale = { started: true, crew: true, opening: true, startNeed: 20 };
  G.state.worldMonsters = [];
  G.pendingEncounter = true; G.pendingMonsterId = 'finale';
  G.startCombat('finale');
  const f = G.tbfight; if (!f) return false;
  const m = f.fighters.find(x => x.kind === 'monster'); if (m) m.hp = m.maxHp = 4000;
  return window.yours();
}

(async () => {
  const run = await P.open({ out: OUT, seed: 4242 });
  for (const h of [844, 736]) {
    await run.session(h, 'trial', async H => {
      await H.newRun();
      H.check('the trial is on the card, the bearer\'s turn', await H.prepare('day 60, the Table\'s trial by combat called', scene, 'trial'));
      await H.page.waitForTimeout(3500); await H.redraw();
      await H.fits('the trial on the card');
      await H.shot('trial');
      const runRow = await H.text('[data-pl-fc="escape:haul"]');
      H.check('its run says the trial is lost', /trial is lost/.test(runRow || ''), runRow);
    });
    await run.session(h, 'heart', async H => {
      await H.newRun();
      H.check('the heart is on the card, the bearer\'s turn', await H.prepare('day 60, the march at its heart with 20 blades', scene, 'heart'));
      await H.page.waitForTimeout(3500); await H.redraw();
      if (!(await H.has('[data-pl-fc="act:sig:tbFiBadNote"]'))) await H.tap('[data-pl-fcmore]');
      H.check('the Bad Note is a choice', await H.has('[data-pl-fc="act:sig:tbFiBadNote"]'));
      await H.fits('the heart on the card');
      await H.shot('heart');
      await H.tap('[data-pl-fc="act:sig:tbFiBadNote"]');
      await H.page.waitForTimeout(600);
      const used = await H.page.evaluate(() => (Scattering.Game.tbfight.fiCrewSpoils || {}).badnote);
      H.check('tapped, the note is used (one use)', used === 0, used);
      await H.page.evaluate(() => window.yours());
      await H.redraw();
      H.check('it is not offered again', !(await H.has('[data-pl-fc="act:sig:tbFiBadNote"]')));
      await H.shot('after');
    });
  }
  await run.close('fight-table-finale-browser');
})().catch(e => { console.error(e); process.exit(1); });
