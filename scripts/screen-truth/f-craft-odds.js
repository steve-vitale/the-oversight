'use strict';
// F (blind study 1): the craft row read "Make (100%)", then the press said
// "Need 1 vine". The row shows have and need for each material, the button
// names what is short and cannot be pressed; with everything in the pack it
// says the odds in words, craft's own.
// The menu's Pack is now the play loop's own pack (w10 0d46a97484): the recipe
// sits under its Make line, one press per recipe ([data-pk-craft]); the same
// claims hold there, from the same Game.craftRead.
const { SCENES } = require('../screen-truth-check');
SCENES['f-craft-odds'] = async (P, ok) => {
  ok('first light is up', await P.has('[data-pl="setout"]'));
  // PREPARED: a recipe the bearer knows by heart (level 3), its materials
  // in the pack but one short.
  const rec = await P.prep((G) => {
    const s = G.state.scholar, r = (G.data.recipes || []).find(x => x.id === 'arrow') || (G.data.recipes || []).find(x => x.materials && Object.keys(x.materials).length >= 2);
    G.state.codex.recipes = G.state.codex.recipes || {};
    G.state.codex.recipes[r.id] = Object.assign({}, G.state.codex.recipes[r.id], { level: 3 });
    const mats = Object.entries(r.materials);
    s.inventory = mats.map(([m, n], i) => ({ material: m, name: m, units: i === mats.length - 1 ? n - 1 : n, kg: 0.1, spoilDay: 9999 })).filter(it => it.units > 0);
    return { id: r.id, name: r.name, last: mats[mats.length - 1] };
  });
  await P.tap('[data-pl="menu"]');
  await P.tap('[data-pl-menu="pack"]');
  await P.tap('[data-pk-line="make"]');
  await P.page.waitForSelector(`[data-pk-craft="${rec.id}"]`, { timeout: 8000 }).catch(() => {});
  const row = () => P.page.evaluate((id) => { const b = document.querySelector(`[data-pk-craft="${id}"]`); return b ? { btn: ((b.querySelector('span') || {}).textContent || '').trim(), disabled: b.disabled, row: b.textContent.replace(/\s+/g, ' ').trim() } : null; }, rec.id);
  let r = await row();
  ok('one short: the button names it and cannot be pressed', !!r && r.disabled && r.btn === `${rec.name}: need 1 ${rec.last[0]}`, r);
  ok('the row shows have and need for each material', !!r && r.row.indexOf(`${rec.last[1] - 1}/${rec.last[1]} ${rec.last[0]} (short)`) >= 0, r);
  await P.shot('f-craft-short');
  // PREPARED: the missing one is found.
  await P.prep((G, last) => { const it = G.state.scholar.inventory.find(i => i.material === last[0]); if (it) it.units = last[1]; else G.state.scholar.inventory.push({ material: last[0], name: last[0], units: last[1], kg: 0.1, spoilDay: 9999 }); }, rec.last);
  await P.page.waitForTimeout(300);
  r = await row();
  const esc = rec.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  ok('everything in the pack: Make, with the odds in words', !!r && !r.disabled && new RegExp(`^Make ${esc} · (sure|likely|even odds|long odds)$`).test(r.btn), r);
  ok('no percentage on the craft press', !!r && !/%/.test(r.row), r);
  await P.shot('f-craft-odds');
};
