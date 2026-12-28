// field lane (C14): a beast's carcass in the play loop, by trusted CDP touch
// at 390x736 and 390x844. Prepared: a new run, the bearer on the nearest wild
// ground, a hushwolf's carcass laid beside them as tbKillRewards lays one
// (registerDeath kind monster + monsterCarcassEntries + generatePossessions).
// By touch: the place shows "Search the carcass", the body sheet opens, Food,
// the carcass, Take; the pack then holds it with its verbs.
// PLAYWRIGHT=<playwright package> node evidence/2026-12-28/field-carcass/touch-recipe.js [outDir]
'use strict';
const path = require('path'), os = require('os');
const P = require(path.join(__dirname, '..', '..', '..', 'scripts', 'lib', 'phone-touch.js'));
const OUT = process.argv[2] || path.join(os.tmpdir(), 'field-carcass-touch');

(async () => {
  const run = await P.open({ out: OUT, seed: 4242 });
  for (const h of [736, 844]) {
    await run.session(h, 'carcass', async H => {
      const { page } = H;
      await H.newRun(() => {
        const G = Scattering.Game, v = G.state.village, s = G.state.scholar;
        const hx = v.px ?? 4, hy = v.py ?? 4; let best = null, bd = 1e9;
        for (let y = 0; y < G.map.tiles.length; y++) for (let x = 0; x < G.map.tiles[y].length; x++) {
          if (!G.isWildTile(x, y)) continue; const d = Math.abs(x - hx) + Math.abs(y - hy); if (d && d < bd) { bd = d; best = { x, y }; }
        }
        G.map.px = best.x; G.map.py = best.y; G.tileAt(best.x, best.y).revealed = true; s.animal = null; s.monster = null;
        s.mx = 4; s.my = 4;
        const mdef = G.data.monsters.find(m => m.id === 'hushwolf');
        const c = G.registerDeath({ kind: 'monster', monsterId: mdef.id, monsterName: mdef.name, name: G.monsterDisplayName(mdef.id), mx: 5, my: 4, cause: 'combat', killerId: G.villagerId });
        for (const me of G.monsterCarcassEntries(mdef)) c.items.push(me);
        return c.id;
      });
      H.check('place screen up', await H.has('.pl-place'));
      H.check('the carcass is said on the place', /lies dead here/.test(await H.text('.pl-place') || ''), await H.text('.pl-dead'));
      H.check('Search the carcass is on the screen', await H.has('[data-pl-body][data-bv="search"]'));
      await H.fits('the place with a carcass');
      await H.shot('place');
      await H.tap('[data-pl-body][data-bv="search"]');
      H.check('the body sheet opens on the carcass', /On the carcass/.test(await H.text('.pl-body-sheet h1') || ''), await H.text('.pl-body-sheet h1'));
      await H.shot('sheet');
      await H.tap('[data-pk-line="unknown"]');
      await H.tap('[data-pkb-item]');
      await H.shot('item');
      const t0 = await page.evaluate(() => { const s = Scattering.Game.state.scholar; return { n: s.inventory.length, t: s.dayTicks }; });
      await H.tap('[data-pkb-v="take"]');
      const t1 = await page.evaluate(() => { const s = Scattering.Game.state.scholar; const it = s.inventory[s.inventory.length - 1]; return { n: s.inventory.length, t: s.dayTicks, it: it && it.name, st: it && it.foodState }; });
      H.check('Take: the carcass in the pack, after the first handling\'s time', t1.n === t0.n + 1 && t1.st === 'carcass' && t1.t - t0.t === 8, [t0, t1]);
      await H.shot('taken');
      await H.tap('[data-pk="close"]');
      H.check('back on the place, the carcass still offers what is left', await H.has('[data-pl-body][data-bv="search"]'));
      await H.shot('after');
    });
  }
  await run.close('field-carcass');
})();
