#!/usr/bin/env node
// equipment-browser.js: the classic gear calls from the play loop's pack, by
// trusted touch at 390x844 and 390x736 (lane fights, C11 equipment).
// The classic view's gear was equip (weapon and armour), equipAccessory,
// unequip and the armory gifts (app.js); the play loop's pack calls the same
// (playloop-pack.js). PREPARED, labelled: a new run with a spear and hide
// armour in the pack, saved and Continued.
// Checked: the pack opens from the ••• menu; the spear's row Equips it into
// its slot (slotForItem); the armour's Wear puts it on the torso; the worn row takes
// it off again; saved, reloaded and Continued, the spear is still equipped.
//   PLAYWRIGHT=<package> [CHROME=<exe>] node scripts/equipment-browser.js [--out <dir>]
'use strict';
const os = require('os'), path = require('path');
const P = require('./lib/phone-touch');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i >= 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', path.join(os.tmpdir(), 'equipment-browser')));

(async () => {
  const run = await P.open({ out: OUT, seed: 4242 });
  const idxOf = (H, id) => H.page.evaluate(i => Scattering.Game.state.scholar.inventory.findIndex(x => x && x.itemId === i), id);
  async function openItem(H, id) {
    const idx = await idxOf(H, id);
    const lines = await H.page.evaluate(() => [...document.querySelectorAll('[data-pk-line]')].map(b => b.dataset.pkLine));
    for (const l of lines) {
      if (await H.has(`[data-pk-item="${idx}"]`)) break;
      await H.tap(`[data-pk-line="${l}"]`);
    }
    await H.tap(`[data-pk-item="${idx}"]`);
  }
  for (const h of [844, 736]) {
    await run.session(h, 'gear', async H => {
      await H.newRun(() => {
        const G = Scattering.Game, s = G.state.scholar, items = G.data.items;
        const give = (id) => { const d = items.find(x => x.id === id); s.inventory.push({ itemId: id, name: d.name, units: 1, kg: d.kg || 1 }); };
        give('shard_spear'); give('hide_armor');
        s.equipped = Object.assign({}, s.equipped || {}, { melee: null, torso: null });
      });
      await H.tap('[data-pl="menu"]');
      await H.tap('[data-pl-menu="pack"]');
      await openItem(H, 'shard_spear');
      H.check('the spear offers Equip', await H.has('[data-pk-v="equipw"]'));
      await H.shot('spear');
      await H.tap('[data-pk-v="equipw"]');
      const eq1 = await H.page.evaluate(() => Object.entries(Scattering.Game.state.scholar.equipped || {}).filter(([k, v]) => v && v.itemId === 'shard_spear').map(([k]) => k));
      H.check('tapped, the spear is equipped (its slot, slotForItem)', eq1.length === 1, eq1);
      await openItem(H, 'hide_armor');
      await H.tap('[data-pk-v="equipa"]');
      H.check('the armour is worn (torso)', await H.page.evaluate(() => ((Scattering.Game.state.scholar.equipped || {}).torso || {}).itemId === 'hide_armor'));
      await H.shot('worn');
      const lines = await H.page.evaluate(() => [...document.querySelectorAll('[data-pk-line]')].map(b => b.dataset.pkLine));
      for (const l of lines) { if (await H.has('[data-pk-off="torso"]')) break; await H.tap(`[data-pk-line="${l}"]`); }
      await H.tap('[data-pk-off="torso"]');
      H.check('the worn row takes it off', await H.page.evaluate(() => !(Scattering.Game.state.scholar.equipped || {}).torso && Scattering.Game.state.scholar.inventory.some(x => x && x.itemId === 'hide_armor')));
      await H.shot('off');
      // Saved, reloaded and Continued by touch: the spear is still equipped.
      const k = await H.page.evaluate(() => { const G = Scattering.Game; if (Scattering.state.save(G.state) !== true) throw Error('save refused'); return G.state.runKey; });
      await H.page.reload();
      await H.page.waitForFunction(() => document.querySelector('[data-load]'), null, { timeout: 60000 });
      await H.tap('button[data-load="' + k + '"]');
      await H.page.waitForTimeout(1500);
      H.check('after Continue the spear is still equipped', await H.page.evaluate(() => Object.values(Scattering.Game.state.scholar.equipped || {}).some(v => v && v.itemId === 'shard_spear')));
    });
  }
  await run.close('equipment-browser');
})().catch(e => { console.error(e); process.exit(1); });
