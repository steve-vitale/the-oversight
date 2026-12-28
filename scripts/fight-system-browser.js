#!/usr/bin/env node
// fight-system-browser.js: what the System reads into a fight, on the place
// screen's card, by trusted touch at 390x844 and 390x736 (lane fights, C11,
// fightChoices system_staged).
// PREPARED, labelled: a gallowdeer from a den came for the bearer at Haven
//   (as fight-party-browser.js), the bearer fully integrated (stage 3); the
//   fight is advanced until the deer winds up its attack, then it is the
//   bearer's turn. 'known': the deer is in the codex as slain. 'unknown': it
//   is not.
// Checked: known, More choices and back by touch keep it; its exact health is beside its bar, the System's odds and
// what the blow would do lead the message line with the codex's trick; the
// card still fits one screen. Unknown, none of it shows.
//   PLAYWRIGHT=<package> [CHROME=<exe>] node scripts/fight-system-browser.js [--out <dir>]
'use strict';
const os = require('os'), path = require('path');
const P = require('./lib/phone-touch');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i >= 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', path.join(os.tmpdir(), 'fight-system-browser')));

function fight(known) {
  const G = Scattering.Game, s = G.state.scholar, v = G.state.village, mid = 'gallowdeer';
  s.day = 40; G.checkSystemArrival(); G.state.systemAnimationShown = true; s.knackChosen = true; s.knackChoices = null; s.abilityChoices = null; s.integration = 100;
  G.map.px = v.px ?? 4; G.map.py = v.py ?? 4; s.health = 100; s.kcal = 3000;
  G.state.worldMonsters = [];
  G.state.codex = G.state.codex || {}; G.state.codex.monsters = G.state.codex.monsters || {};
  if (known) G.ensureMonsterEntry(mid).stage = 'slain'; else delete G.state.codex.monsters[mid];
  Scattering.Drama.shake = () => {};
  const m = G.spawnWorldMonster(G.data.monsters.find(d => d.id === mid), G.map.px, G.map.py, {});
  m.tx = G.map.px; m.ty = G.map.py; m.lingering = true; m.raidBorn = true;
  s.insideHaven = true; s.mx = 4; s.my = 4;
  G.pendingEncounter = true; G.pendingMonsterId = mid; G.raidPendingMonsterId = mid;
  G.startCombat(mid);
  const f = G.tbfight;
  if (!f) return false;
  const foe = f.fighters.find(x => x.kind === 'monster' && x.alive);
  if (!foe) return false;
  foe.hp = foe.maxHp = 400;
  for (let i = setTimeout(() => 0, 0); i > 0; i--) clearTimeout(i);
  for (let g = 0; g < 40 && !foe.telegraph && !f.over; g++) { if (G.tbIsPlayerTurn()) G.tbPlayerWait(); else G.tbAdvance(); }
  for (let i = setTimeout(() => 0, 0); i > 0; i--) clearTimeout(i);
  const me = G.tbFighter('p'); me.hp = me.maxHp; f.turnIdx = f.order.indexOf('p'); me.acted = false; me.moveLeft = 3;
  Scattering.ui.rerender(); window.scrollTo(0, 0);
  return !!foe.telegraph && !!document.querySelector('.pl-fc');
}

(async () => {
  const run = await P.open({ out: OUT, seed: 4242 });
  for (const h of [844, 736]) {
    await run.session(h, 'known', async H => {
      await H.newRun();
      const ok = await H.prepare('a den raider at Haven, known, winding up; the bearer at stage 3', fight, true);
      H.check('the deer winds up on the card', ok);
      await H.page.waitForTimeout(3500);
      await H.redraw();
      const hp = await H.text('[data-pl="foe-hp"]');
      H.check('its exact health beside its bar', /^\d+\/\d+$/.test(hp || ''), hp);
      const signs = await H.text('[data-pl="signs"]');
      H.check('the System\'s odds, the blow\'s damage and the codex lead the message line', /The System reads/.test(signs || '') && /would hit for \d/.test(signs || '') && /Codex:/.test(signs || ''), signs);
      await H.fits('the card with the System\'s lines');
      await H.shot('known');
      await H.tap('[data-pl-fcmore]');
      await H.tap('[data-pl-fcmore]');
      H.check('after More choices and back by touch, its health still reads', /^\d+\/\d+$/.test((await H.text('[data-pl="foe-hp"]')) || ''));
    });
    await run.session(h, 'unknown', async H => {
      await H.newRun();
      const ok = await H.prepare('the same raider, never met; the bearer at stage 3', fight, false);
      H.check('the deer winds up on the card', ok);
      await H.page.waitForTimeout(3500);
      await H.redraw();
      H.check('no number for its health', !(await H.has('[data-pl="foe-hp"]')));
      const signs = (await H.text('[data-pl="signs"]').catch(() => '')) || '';
      H.check('no odds, no damage, no codex', !/The System reads|would hit for|Codex:/.test(signs), signs);
      await H.shot('unknown');
      await H.tap('.pl-threat[data-pl-fcwho], .pl-fc-with');
      const list = (await H.text('[data-pl="who"]')) || '';
      H.check('tapped, the list says how it looks, no number', /looks/.test(list) && !/\(\d+\/\d+\)/.test(list), list);
    });
  }
  await run.close('fight-system-browser');
})().catch(e => { console.error(e); process.exit(1); });
