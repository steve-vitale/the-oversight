#!/usr/bin/env node
// haven-raid-browser.js: a raid on Haven played on the place-screen card, by
// trusted touch at 390x844 and 390x736 (lane fights, C11 2026-12-27).
// PREPARED, labelled: a new run, the bearer at Haven with the System come;
//   den: a gallowdeer from a den that came for the bearer at home, as
//     havenRaidTick hands a lingering raider on (pendingEncounter, then the
//     raid's own startCombat);
//   band: a band from another village at the treeline, its card staged by
//     the game's own _vaStageRaidDefense and answered 'fight'
//     (answerRaidDefense -> startRaidFight).
// Checked: the card (not the grid) draws the fight with Haven's people in
// it, the card fits one phone screen, a tapped blow or hold is taken, and
// the way out says what running from Haven leaves.
//   PLAYWRIGHT=<package> [CHROME=<exe>] node scripts/haven-raid-browser.js [--out <dir>]
'use strict';
const os = require('os'), path = require('path');
const P = require('./lib/phone-touch');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i >= 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', path.join(os.tmpdir(), 'haven-raid-browser')));

function den(mid) {
  // At Haven with the System come (each function is sent to the page alone).
  const G = Scattering.Game, s = G.state.scholar, v = G.state.village;
  s.day = 40; G.checkSystemArrival(); G.state.systemAnimationShown = true; s.knackChosen = true; s.knackChoices = null; s.abilityChoices = null; s.integration = 100;
  G.map.px = v.px ?? 4; G.map.py = v.py ?? 4; s.insideHaven = false; s.health = 90; s.kcal = 3000;
  G.state.worldMonsters = [];
  Scattering.Drama.shake = () => {};
  window.yours = () => { const f = G.tbfight; for (let i = setTimeout(() => 0, 0); i > 0; i--) clearTimeout(i); const me = G.tbFighter('p'); f.turnIdx = f.order.indexOf('p'); me.acted = false; me.moveLeft = 3; Scattering.ui.rerender(); window.scrollTo(0, 0); };
  // The raider is in the world at Haven, as havenRaidTick leaves it: one
  // nobody met at the door (lingering), raid-born.
  const m = G.spawnWorldMonster(G.data.monsters.find(d => d.id === mid), G.map.px, G.map.py, {});
  m.tx = G.map.px; m.ty = G.map.py; m.lingering = true; m.raidBorn = true;
  // Inside the hall with Haven's people, where the raid finds the bearer
  // ("inside the haven, eyes on your bedroll"); the engine joins those on
  // your side of the door within four squares (game.js startCombat).
  s.insideHaven = true; s.mx = 4; s.my = 4;
  G.pendingEncounter = true; G.pendingMonsterId = mid; G.raidPendingMonsterId = mid;
  G.startCombat(mid);
  window.yours();
  return !!G.tbfight && G.playerAtHaven() && !!document.querySelector('.pl-fc');
}
function band() {
  // At Haven with the System come.
  const G = Scattering.Game, s = G.state.scholar, v = G.state.village;
  s.day = 40; G.checkSystemArrival(); G.state.systemAnimationShown = true; s.knackChosen = true; s.knackChoices = null; s.abilityChoices = null; s.integration = 100;
  G.map.px = v.px ?? 4; G.map.py = v.py ?? 4; s.insideHaven = false; s.health = 90; s.kcal = 3000;
  G.state.worldMonsters = [];
  Scattering.Drama.shake = () => {};
  window.yours = () => { const f = G.tbfight; for (let i = setTimeout(() => 0, 0); i > 0; i--) clearTimeout(i); const me = G.tbFighter('p'); f.turnIdx = f.order.indexOf('p'); me.acted = false; me.moveLeft = 3; Scattering.ui.rerender(); window.scrollTo(0, 0); };
  const town = (G.state.otherVillages || [])[0];
  G.state.pendingRaidDefense = null;
  G._vaStageRaidDefense(town);
  const pr = G.state.pendingRaidDefense, fc = G.ensureFaces(town) || {};
  for (const x of [fc.leader, fc.speaker]) if (x && x.name && x.name !== pr.champion && pr.raiders.length < 2) pr.raiders.push(x.name.split(' ')[0]);
  const r = G.answerRaidDefense('fight');
  if (r !== 'board') return false;
  window.yours();
  return !!G.tbfight && !!document.querySelector('.pl-fc');
}

(async () => {
  const run = await P.open({ out: OUT, seed: 4242 });
  const row = (id) => `[data-pl-fc="${id}"]`;
  const people = H => H.page.evaluate(() => Scattering.Game.tbfight.fighters.filter(x => x.kind === 'villager' && x.alive).length);
  const ids = H => H.page.evaluate(() => (Scattering.Game.fightChoices().choices || []).map(c => c.id));
  for (const h of [844, 736]) {
    for (const scene of ['den', 'band']) {
      await run.session(h, scene, async H => {
        await H.newRun();
        const ok = scene === 'den' ? await H.prepare('a gallowdeer from a den came for you at Haven', den, 'gallowdeer') : await H.prepare('a band at the treeline, answered with a fight', band);
        H.check(`${scene}: the raid is drawn on the place-screen card at Haven`, ok);
        await H.page.waitForTimeout(3500); // its first-sight flash passes
        H.check(`${scene}: Haven's people are in it`, (await people(H)) >= 2, await H.page.evaluate(() => { const G = Scattering.Game, v = G.state.village; return { f: G.tbfight.fighters.map(x => x.kind + ':' + x.key), roster: (v.roster || []).length, here: (v.roster || []).filter(id => { const n = G.npcNode ? G.npcNode(id) : null; return n && n.x === v.px && n.y === v.py; }).length, inside: G.state.scholar.insideHaven }; }));
        H.check(`${scene}: no classic grid is drawn`, !(await H.has('.tb-grid, .combat-grid')));
        await H.fits(`${scene}: the raid card`);
        await H.shot(scene + '-card');
        // The way out says what running from Haven leaves.
        const esc = await H.page.evaluate(() => (Scattering.Game.fightChoices().choices || []).filter(c => /^escape:/.test(c.id)).map(c => c.promise || ''));
        H.check(`${scene}: the way out is offered and priced`, esc.length > 0 && esc.every(p => p.length > 3), esc);
        if (scene === 'den') H.check('den: running says what it leaves at Haven', esc.some(p => /Haven|home|door|people/i.test(p)), esc);
        // A tapped choice is taken: a blow if one is in reach, else the hold.
        const list = await ids(H);
        const pick = list.find(i => /^act:strike:/.test(i)) || list.find(i => /^move:close:/.test(i)) || 'end:hold';
        const before = await H.page.evaluate(() => { const f = Scattering.Game.tbfight; return JSON.stringify([f.round, f.turnIdx, f.fighters.map(x => [x.mx, x.my, x.hp])]); });
        if (!(await H.has(row(pick))) && await H.has('[data-pl-fcmore]')) await H.tap('[data-pl-fcmore]');
        await H.tap(row(pick));
        await H.page.waitForTimeout(600);
        const after = await H.page.evaluate(() => { const f = Scattering.Game.tbfight; return f ? JSON.stringify([f.round, f.turnIdx, f.fighters.map(x => [x.mx, x.my, x.hp])]) : 'over'; });
        H.check(`${scene}: tapped, ${pick} is taken`, after !== before, pick);
        await H.shot(scene + '-taken');
      });
    }
  }
  await run.close('haven-raid-browser');
})().catch(e => { console.error(e); process.exit(1); });
