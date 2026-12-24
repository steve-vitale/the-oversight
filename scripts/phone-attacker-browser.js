#!/usr/bin/env node
'use strict';
// Somebody who attacks you, on a phone, by trusted touch. It fails if anyone's
// turn broke (phone-touch.js reads Game.turnErrors).
//   node scripts/phone-attacker-browser.js [--out dir] [--seed n]
const os = require('os'), path = require('path');
const P = require('./lib/phone-touch');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const SCENES = {
  // Somebody who comes at you takes their turn when you end yours.
  async attacker(H) {
    await H.newRun(() => {
      const G = Scattering.Game, s = G.state.scholar, h = G.favorHomePoint();
      let at = null;
      for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (!at && Math.abs(x - h.x) + Math.abs(y - h.y) === 3 && G.isWildTile(x, y)) at = { x, y };
      G.map.px = at.x; G.map.py = at.y; G.map.tiles[at.y][at.x].revealed = true;
      G.state.journey = null; s.animal = null; G.state.worldMonsters = []; G.state.systemArrived = true; s.day = 40; s.knackChosen = true;
      s.kcal = 2200; s.activeQuest = null; s.mx = 4; s.my = 4;
    });
    await H.sheets();
    await H.page.evaluate(() => {
      const G = Scattering.Game, s = G.state.scholar;
      G.genDetail = () => Array.from({ length: 9 }, () => Array(9).fill('grass'));
      G.tbfight = null; G.state.alienEncounter = null; G.state.tbfight = null; G.state.village.party = [];
      const id = G.state.village.roster.find(x => x !== G.villagerId);
      const go = G.tbBeginTurn, adv = G.tbAdvanceAsync; G.tbBeginTurn = G.tbAdvanceAsync = () => {}; G.startBetrayalCombat(id, { aggressor: 'npc' }); G.tbBeginTurn = go; G.tbAdvanceAsync = adv; // you first
      const f = G.tbfight, m = f.fighters.find(o => o.kind === 'hostile'), p = G.tbFighter('p');
      f.fighters = [p, m]; f.order = ['p', m.key]; f.turnIdx = 0; Object.assign(m, { mx: 5, my: 4, _talked: true, _begged: true });
      Object.assign(p, { mx: 4, my: 4 }); p.hp = s.health = 100; window.__blows = 0;
      const hit = G.tbDamage; G.tbDamage = function (k, n, l, by) { if (by === m.key || k === 'p') window.__blows++; return hit.apply(this, arguments); };
      G.tbBeginTurn(); Scattering.ui.rerender();
    });
    await H.page.waitForTimeout(600); await H.shot('faces-you');
    await H.tap('[data-pl-fc^="end:hold"]');
    await H.page.waitForFunction(() => { const G = Scattering.Game; return !G.tbfight || (G.tbfight.round > 2 || window.__blows > 0) && G.tbIsPlayerTurn(); }, null, { timeout: 15000 }).catch(() => {});
    const r = await H.page.evaluate(() => ({ blows: window.__blows, hp: (Scattering.Game.tbFighter('p') || {}).hp }));
    H.check('they strike when it is their turn', r.blows > 0, JSON.stringify(r));
    await H.fits('after their turn'); await H.shot('struck');
  },
};

(async () => {
  const run = await P.open({ out: arg('out', path.join(os.tmpdir(), 'phone-attacker-browser')), seed: Number(arg('seed', '4242')) });
  for (const h of [736, 844]) for (const k of Object.keys(SCENES)) await run.session(h, k, SCENES[k]);
  await run.close('phone-attacker-browser');
})().catch(e => { console.error(e); process.exit(1); });
