#!/usr/bin/env node
// stranger-life-browser.js: a stranger met past the standoff, by trusted
// touch at 390x844 and 390x736 (C2, ledger alienPlayers). The node proof is
// scripts/test-stranger-life-playloop.js.
// PREPARED, labelled: day 40 with the System arrived and wave 1 behind you;
//   after Set out by touch, the bearer is put on a wild place beside Haven
//   with nothing else on it and Pip Quindle is seen coming there
//   (strangerSight, the engine's own arrival); once the fight is open the
//   stranger is left on 3 health, so the card's strikes finish them (the
//   reward path: the body, the armour, the reveal).
// Checked: the place screen draws the standoff with Fight; tapped, the fight
// is on the card (fightInPlace) and fits one screen; it is played to its end
// by tapping the card's own choices; then the place screen says how it ended
// (the defeat beat) and the screen fits.
//   PLAYWRIGHT=<package> [CHROME=<exe>] node scripts/stranger-life-browser.js [--out <dir>]
'use strict';
const os = require('os'), path = require('path');
const P = require('./lib/phone-touch');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i >= 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', path.join(os.tmpdir(), 'stranger-life-browser')));

function day() {
  const G = Scattering.Game, s = G.state.scholar;
  s.day = 40; G.checkSystemArrival(); G.state.systemArrived = true; G.state.systemAnimationShown = true;
  s.knackChosen = true; s.knackChoices = null; s.abilityChoices = null;
  G.state.waveKills = { 1: 10 };
  s.health = G.maxHealth(); s.kcal = 3000;
  Scattering.Drama.shake = () => {};
  Scattering.ui.rerender();
  return !!G.state.systemArrived;
}
function seen() {
  const G = Scattering.Game, s = G.state.scholar;
  const hx = G.map.px, hy = G.map.py;
  let at = null;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const x = hx + dx, y = hy + dy;
    if (!G.tileAt(x, y) || (G.isSafeTile && G.isSafeTile(x, y))) continue;
    at = { x, y }; break;
  }
  G.map.px = at.x; G.map.py = at.y; s.insideHaven = false;
  G.state.village.positions = {};
  for (const m of G.worldMonsters().filter(q => q.tx === at.x && q.ty === at.y)) G.removeWorldMonster(m);
  s.monster = null; G.syncMonsterAlias && G.syncMonsterAlias();
  s.mx = 4; s.my = 4;
  const ok = G.strangerSight('pip_quindle') && !!G.strangerHere();
  Scattering.ui.rerender(); window.scrollTo(0, 0);
  return ok;
}
function low() {
  const G = Scattering.Game, f = G.tbfight;
  if (!f || f.over) return false;
  f.fighters.filter(x => x.alienPid).forEach(x => { x.hp = 3; });
  return G.fightInPlace();
}

(async () => {
  const run = await P.open({ out: OUT, seed: 4242 });
  for (const h of [844, 736]) {
    await run.session(h, 'stranger', async H => {
      await H.newRun();
      H.check('the System has come (prepared)', await H.prepare('day 40, System arrived, wave 1 behind you', day));
      await H.redraw();
      await H.tap('[data-pl="setout"]'); await H.page.waitForTimeout(700); await H.sheets();
      H.check('a stranger is seen coming on the place', await H.prepare('a wild place beside Haven, nothing else on it; Pip Quindle seen coming there (strangerSight)', seen));
      await H.redraw();
      await H.shot('standoff');
      await H.fits('the standoff');
      if (!(await H.has('[data-pl-sd="strike"]'))) await H.tap('[data-pl="more"]');
      H.check('the place screen draws Fight against the stranger', await H.has('[data-pl-sd="strike"]'));
      await H.tap('[data-pl-sd="strike"]');
      await H.page.waitForTimeout(2500); await H.redraw();
      H.check('the stranger\'s fight is on the card', await H.has('.pl-fc'));
      H.check('played in place by the engine', await H.prepare('the stranger left on 3 health', low));
      await H.redraw();
      await H.shot('card');
      await H.fits('the stranger on the card');
      let presses = 0;
      for (; presses < 30; presses++) {
        const live = await H.page.evaluate(() => { const G = Scattering.Game; return !!(G.tbfight && !G.tbfight.over); });
        if (!live) break;
        if (!(await H.has('.pl-fc'))) { await H.page.waitForTimeout(800); await H.redraw(); continue; }
        const pick = ['[data-pl-fc^="act:strike"]', '[data-pl-fc^="move:close"]', '[data-pl-fc="end:hold"]'];
        let done = false;
        for (const sel of pick) if (!done && await H.has(sel)) { await H.tap(sel); done = true; }
        if (!done) { await H.tap('[data-pl-fcmore]'); continue; }
        await H.page.waitForTimeout(1800); await H.redraw();
      }
      const end = await H.page.evaluate(() => { const G = Scattering.Game; return { over: !G.tbfight || G.tbfight.over, dead: G.apIsDead('pip_quindle'), known: G.apKnowsAlien('pip_quindle'), text: document.body.innerText }; });
      H.check('the fight ended by the card\'s own choices (' + presses + ' presses)', end.over && end.dead, { over: end.over, dead: end.dead });
      await H.redraw();
      await H.shot('after');
      H.check('the place screen says how it ended', /goes still|lies still|is dead|strip alien|understand now|won the fight/i.test(end.text), end.text.slice(0, 400));
      await H.fits('the place after the fight');
      // Their body is named once they are known (corpses alienPid,
      // apRevealAlien, journeys liveBody): the place's word on it.
      if (end.known) {
        const why = await H.text('.pl-why');
        H.check('known now, the place names the body, not "Stranger found dead here"', !!why && /Pip found dead here/.test(why) && !/Stranger/.test(why), why);
      }
      if (await H.has('[data-pl="lines"], [data-pl="read"]')) { await H.tap('[data-pl="lines"], [data-pl="read"]'); await H.shot('lines'); }
    });
  }
  await run.close('stranger-life-browser');
})().catch(e => { console.error(e); process.exit(1); });
