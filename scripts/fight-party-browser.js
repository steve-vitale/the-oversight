#!/usr/bin/env node
// fight-party-browser.js: the party and every status on the play loop's
// screens, by trusted touch at 390x844 and 390x736 (lane fights, C11).
// PREPARED, labelled:
//   fight: a gallowdeer from a den came for the bearer at Haven, Haven's
//     people with them (as haven-raid-browser.js); then, set on the live
//     fight: the deer slowed and blinded, the bearer afraid and carrying an
//     undiagnosed gut rot, one of theirs burning, badly hurt and sick, one
//     fallen.
//   out: no fight; the System has made the party (partyUnlocked) and two of
//     Haven's people are in it, one hurt and sick; it is named, one a scout;
//     then Set out by touch.
// Checked: the card's labels each fit one line; the deer's statuses are on
// its label and yours on the message line; '<n> with you' opens the list
// (you, each of yours with health, sickness and statuses, the fallen as
// down, the foe) and going back costs no turn; out of a fight the place
// screen's 'with you' opens the same list.
//   PLAYWRIGHT=<package> [CHROME=<exe>] node scripts/fight-party-browser.js [--out <dir>]
'use strict';
const os = require('os'), path = require('path');
const P = require('./lib/phone-touch');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i >= 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', path.join(os.tmpdir(), 'fight-party-browser')));

function fight() {
  const G = Scattering.Game, s = G.state.scholar, v = G.state.village, mid = 'gallowdeer';
  s.day = 40; G.checkSystemArrival(); G.state.systemAnimationShown = true; s.knackChosen = true; s.knackChoices = null; s.abilityChoices = null; s.integration = 100;
  G.map.px = v.px ?? 4; G.map.py = v.py ?? 4; s.health = 90; s.kcal = 3000;
  G.state.worldMonsters = [];
  Scattering.Drama.shake = () => {};
  window.yours = () => { const f = G.tbfight; for (let i = setTimeout(() => 0, 0); i > 0; i--) clearTimeout(i); const me = G.tbFighter('p'); f.turnIdx = f.order.indexOf('p'); me.acted = false; me.moveLeft = 3; Scattering.ui.rerender(); window.scrollTo(0, 0); };
  const m = G.spawnWorldMonster(G.data.monsters.find(d => d.id === mid), G.map.px, G.map.py, {});
  m.tx = G.map.px; m.ty = G.map.py; m.lingering = true; m.raidBorn = true;
  s.insideHaven = true; s.mx = 4; s.my = 4;
  G.pendingEncounter = true; G.pendingMonsterId = mid; G.raidPendingMonsterId = mid;
  G.startCombat(mid);
  const f = G.tbfight;
  if (!f) return false;
  const foe = f.fighters.find(x => x.kind === 'monster' && x.alive);
  const al = f.fighters.filter(x => x.kind === 'villager' && x.villagerId && x.alive);
  if (!foe || al.length < 2) return false;
  G.applyStatus(foe, 'slow', { source: 'a trip' });
  G.applyControl(foe, 'blind', 2, { source: 'grit' });
  G.applyStatus(G.tbFighter('p'), 'fear', { source: 'its eyes' });
  G.applyStatus('scholar', 'gutrot', { source: 'bad water' });
  G.applyStatus(al[0], 'burn', { source: 'the beam' });
  al[0].hp = Math.max(1, Math.round(al[0].maxHp * 0.15));
  v.sick = v.sick || {}; v.sick[al[0].villagerId] = { name: 'bad water', daysLeft: 3, severity: 1 };
  al[1].hp = 0; al[1].alive = false;
  window.yours();
  return !!document.querySelector('.pl-fc');
}
function out() {
  const G = Scattering.Game, s = G.state.scholar, v = G.state.village;
  s.day = 40; G.checkSystemArrival(); G.state.systemAnimationShown = true; s.knackChosen = true; s.knackChoices = null; s.abilityChoices = null; s.integration = 100;
  s.codexUnlocked = true;
  const ps = G.partyState();
  ps.partyUnlocked = true; ps.partyMax = 3;
  const two = (v.roster || []).filter(id => id !== G.villagerId).slice(0, 2);
  ps.party = two.slice();
  v.health = v.health || {}; v.health[two[0]] = 35;
  v.sick = v.sick || {}; v.sick[two[0]] = { name: 'bad water', daysLeft: 3, severity: 1 };
  v.partyName = 'The Long Walk'; v.partyRoles = { [two[1]]: 'scout' };
  Scattering.ui.rerender();
  return two.length === 2 && G.partyRows().length === 2;
}

(async () => {
  const run = await P.open({ out: OUT, seed: 4242 });
  const oneLine = H => H.page.evaluate(() => [...document.querySelectorAll('.pl-pills > *')].filter(e => e.offsetParent).map(e => { const lh = parseFloat(getComputedStyle(e).fontSize) * 1.6; return { t: e.innerText, h: e.getBoundingClientRect().height - parseFloat(getComputedStyle(e).paddingTop) - parseFloat(getComputedStyle(e).paddingBottom), lh }; }));
  for (const h of [844, 736]) {
    await run.session(h, 'fight', async H => {
      await H.newRun();
      const ok = await H.prepare('a den raider at Haven with its people; statuses set on the live fight', fight);
      H.check('the raid is on the place-screen card with statuses set', ok);
      await H.page.waitForTimeout(3500);
      await H.redraw();
      const pills = await oneLine(H);
      H.check('each label on the card fits one line', pills.length >= 3 && pills.every(p => p.h <= p.lh), pills);
      const chip = await H.text('.pl-threat');
      H.check('the deer is slowed and blinded, on its label', /slowed/i.test(chip || '') && /blinded/i.test(chip || ''), chip);
      const signs = await H.text('[data-pl="signs"]');
      H.check('yours are on the message line: afraid, and the gut rot by its symptom', /afraid/i.test(signs || '') && /nauseous/i.test(signs || '') && !/gut rot/i.test(signs || ''), signs);
      await H.fits('the card with statuses');
      await H.shot('card');
      const before = await H.page.evaluate(() => { const f = Scattering.Game.tbfight, p = Scattering.Game.tbFighter('p'); return JSON.stringify([f.round, f.turnIdx, p.moveLeft, p.acted, p.mx, p.my]); });
      await H.tap('.pl-fc-with');
      const list = await H.text('[data-pl="who"]');
      H.check('tapped, the list shows you, yours and the foe', /You/.test(list || '') && /With you/.test(list || '') && /Against you/.test(list || ''), list);
      H.check('the burned one: burning, badly hurt, sick (not named)', /burning/i.test(list || '') && /badly hurt/.test(list || '') && /sick/.test(list || '') && !/bad water/.test(list || ''), list);
      H.check('the fallen one is listed as down', /\bdown\b/.test(list || ''), list);
      await H.fits('the list');
      await H.shot('list');
      await H.tap('[data-pl-fcwho="0"]');
      const after = await H.page.evaluate(() => { const f = Scattering.Game.tbfight, p = Scattering.Game.tbFighter('p'); return JSON.stringify([f.round, f.turnIdx, p.moveLeft, p.acted, p.mx, p.my]); });
      H.check('back at the choices, no turn spent', after === before && await H.has('[data-pl-fc]'), { before, after });
    });
    await run.session(h, 'out', async H => {
      await H.newRun();
      const ok = await H.prepare('the System has made a party of two, one hurt and sick', out);
      H.check('a party of two', ok);
      await H.redraw();
      await H.tap('[data-pl="setout"]'); await H.page.waitForTimeout(700); await H.sheets();
      H.check('out on the road, on the place screen', await H.has('.pl-place'));
      H.check('the place screen says who is with you', await H.has('[data-pl-party]'));
      const pills = await oneLine(H);
      H.check('each label on the place screen fits one line', pills.every(p => p.h <= p.lh), pills);
      await H.shot('place');
      await H.tap('[data-pl-party]');
      const sheet = await H.text('.pl-party-sheet');
      H.check('the party\'s name heads it and the scout\'s role is on their row', /The Long Walk/.test(sheet || '') && /Scout/.test(sheet || ''), sheet);
      H.check('tapped, the list holds both, the hurt one hurt and sick', sheet && (sheet.match(/Health/g) || []).length === 2 && /hurt/.test(sheet) && /sick/.test(sheet) && !/bad water/.test(sheet), sheet);
      await H.shot('party');
      await H.tap('[data-pl-partyx]');
      H.check('closed', !(await H.has('.pl-party-sheet')));
    });
  }
  await run.close('fight-party-browser');
})().catch(e => { console.error(e); process.exit(1); });
