#!/usr/bin/env node
// titan-coalition-browser.js: a titan fought with the coalition from the
// place screen, by trusted touch at 390x844 and 390x736 (ledger C13, titans;
// the alone case is titan-alone-browser.js, whose recipe this follows).
// PREPARED, labelled: day 60; the Herald's muster met by real people of the
//   region's villages (rosters drawn by genVillageRoster, as the call does);
//   the Herald stands 2 paces off at a place beside Haven; Set out by touch,
//   then walk there is skipped: the bearer is put on that place.
// Checked: the place screen draws Fight; tapped, the fight is on the card
// with the coalition beside you ('N with you', opened by touch to the list
// of who came), and the card fits one screen.
//   PLAYWRIGHT=<package> [CHROME=<exe>] node scripts/titan-coalition-browser.js [--out <dir>]
'use strict';
const os = require('os'), path = require('path');
const P = require('./lib/phone-touch');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i >= 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', path.join(os.tmpdir(), 'titan-coalition-browser')));

function day() {
  const G = Scattering.Game, s = G.state.scholar;
  s.day = 60; G.checkSystemArrival(); G.state.systemAnimationShown = true; s.knackChosen = true; s.knackChoices = null; s.abilityChoices = null; s.integration = 100;
  s.health = 100; s.kcal = 3000;
  Scattering.Drama.shake = () => {};
  Scattering.ui.rerender();
  return G.titanAlone() === false;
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
  ts.musters = ts.musters || {};
  const need = G.titanNeed('herald'), allies = [];
  for (const v of G.state.otherVillages || []) if (!(v.roster || []).length) G.genVillageRoster(v);
  for (const v of G.state.otherVillages || []) for (const r of v.roster || []) if (r && r.alive !== false && allies.length < need) allies.push({ villageId: v.id, vid: r.id, name: r.name, hp: 100, outfitted: [], gearValue: 0 });
  ts.musters.herald = { allies, haven: [], day: 60, outfitted: {} };
  globalThis.__blades = allies.length;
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
    await run.session(h, 'coalition', async H => {
      await H.newRun();
      H.check('the region could still send (not alone)', await H.prepare('day 60', day));
      await H.redraw();
      await H.tap('[data-pl="setout"]'); await H.page.waitForTimeout(700); await H.sheets();
      H.check('the gate reads open at the Herald\'s place', await H.prepare('the muster met by real people of the region; the Herald 2 paces off at a place beside Haven; the bearer put there', herald));
      await H.redraw();
      await H.shot('place');
      if (!(await H.has('[data-pl-sd="strike"]'))) await H.tap('[data-pl="more"]');
      H.check('the place screen draws Fight (under More here when it is warning you off)', await H.has('[data-pl-sd="strike"]'));
      await H.shot('more');
      await H.tap('[data-pl-sd="strike"]');
      await H.page.waitForTimeout(3500); await H.redraw();
      H.check('the fight is on the card', await H.has('.pl-fc'));
      const n = await H.page.evaluate(() => ({ blades: globalThis.__blades, on: Scattering.Game.tbfight ? Scattering.Game.tbfight.fighters.filter(x => x.kind === 'ally' && x.mustered).length : -1, place: Scattering.Game.fightInPlace() }));
      H.check('the engine\'s fight, played in place, every mustered blade on it', n.place && n.on === n.blades && n.blades > 0, n);
      H.check('the card says who is with you', await H.has('.pl-fc-with'), await H.text('.pl-fc-with'));
      await H.fits('the titan and the coalition on the card');
      await H.shot('card');
      await H.tap('.pl-fc-with'); await H.page.waitForTimeout(600);
      const who = await H.page.evaluate(() => document.querySelector('.pl-fc') ? document.querySelector('.pl-fc').innerText : '');
      const named = await H.page.evaluate(() => Scattering.Game.fightScene().allies.slice(0, 2).map(a => a.name));
      H.check('opened, the list names who came', named.length > 0 && named.every(nm => who.includes(nm)), named);
      await H.shot('with-you');
    });
  }
  await run.close('titan-coalition-browser');
})().catch(e => { console.error(e); process.exit(1); });
