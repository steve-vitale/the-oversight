'use strict';
// What the classic Haven panel's membership line and stash buttons offered,
// in the play loop on the phone (C7/C8, world lane 2026-12-28).
//  world-away-fire: Haven's people away tonight are a line under the fire's
//   business, by name, with what membership keeps for them; it is not a press.
//  world-stash-take: at first light at Haven the pack has Haven's stash; a
//   touch on Take moves five logs into the pack.
const { SCENES } = require('../screen-truth-check');

SCENES['world-away-fire'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  // PREPARED: one of Haven's people is on loan three days (membership's own loan record).
  const who = await P.prep(G => {
    const id = (G.state.village.roster || []).find(x => x !== G.villagerId);
    G.mshipState().loaned = { vid: id, untilDay: G.state.scholar.day + 3 };
    return G.displayName(id);
  });
  for (let i = 0; i < 6 && await P.has('.pl-ask'); i++) await P.tap('button', 'Not now');
  await P.tap('[data-pl-line="people"]');
  await P.page.waitForTimeout(300);
  if (!await P.has('[data-plh-gather="away"]') && await P.has('[data-plh="list"]')) await P.tap('[data-plh="list"]');
  await P.page.waitForSelector('[data-plh-gather="away"]', { timeout: 6000 }).catch(() => {});
  await P.page.evaluate(() => { const e = document.querySelector('[data-plh-gather="away"]'); if (e) e.scrollIntoView({ block: 'center' }); });
  await P.page.waitForTimeout(200);
  const row = await P.page.evaluate(() => { const e = document.querySelector('[data-plh-gather="away"]'); return e ? { t: e.textContent.replace(/\s+/g, ' ').trim(), disabled: e.disabled } : null; });
  await P.shot('world-away-fire');
  ok('who is away tonight is a line in Haven\'s people, by name, and not a press', !!row && row.disabled && row.t.indexOf('Away tonight: ' + who) === 0, { row, who });
  ok('it says what membership keeps for them', !!row && /Still Haven's, no check-ins: pantry share/.test(row.t), row);
};

SCENES['world-stash-take'] = async (P, ok) => {
  ok('first light is up', await P.has('[data-pl="setout"]'));
  // PREPARED: seven logs given to Haven's stash through its own donate call.
  await P.prep(G => { const st = G.stashState(); for (const k of Object.keys(st.materials)) st.materials[k] = 0; G.addMaterial('wood', 7); G.donateMaterial('wood', 7); });
  await P.tap('[data-pl="menu"]');
  await P.tap('[data-pl-menu="pack"]');
  await P.page.waitForSelector('[data-pk-line="stash"]', { timeout: 6000 }).catch(() => {});
  ok('the pack has a line for Haven\'s stash', await P.has('[data-pk-line="stash"]'));
  await P.tap('[data-pk-line="stash"]');
  await P.page.waitForSelector('[data-pk-stash="mat:wood"]', { timeout: 6000 }).catch(() => {});
  const b = await P.page.evaluate(() => { const e = document.querySelector('[data-pk-stash="mat:wood"]'); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null; });
  await P.shot('world-stash-open');
  ok('its row says what a touch takes and what the stash holds', /^Take 5 wood logs\s*7 in the stash$/.test(b || ''), b);
  const had = await P.page.evaluate(() => Scattering.Game.materialCount('wood'));
  await P.tap('[data-pk-stash="mat:wood"]');
  await P.page.waitForTimeout(400);
  const after = await P.page.evaluate(() => ({ pack: Scattering.Game.materialCount('wood'), stash: Scattering.Game.stashState().materials.wood, text: document.body.innerText.replace(/\s+/g, ' ') }));
  await P.shot('world-stash-taken');
  ok('a touch moves five logs from the stash into the pack', after.pack === had + 5 && after.stash === 2, { had, pack: after.pack, stash: after.stash });
  ok('one screen: nothing scrolls', await P.page.evaluate(() => document.documentElement.scrollHeight <= innerHeight));
};

// world-commons-dawn (C7 doneWhen 1): another haven working Haven's ground
// is learned in the play loop. commonsTick runs as the day ends; at first
// light its line is in the strip or the opened list (said overnight).
SCENES['world-commons-dawn'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  // PREPARED: one neighbour's crews have stripped the shared ground past the first rumour's mark (commons state, as noteSharedStrain leaves it).
  await P.prep(G => { const ov = G.state.otherVillages[0]; ov.commons = { strainUs: 6, strainThem: 0, tension: 10, deal: null, depleteMult: 1, strainTiles: [], rumorStage: 0 }; });
  for (let i = 0; i < 6 && await P.has('.pl-ask'); i++) await P.tap('button', 'Not now');
  await P.tap('[data-pl="fire"]'); await P.sheets();
  ok('the night is up', await P.has('[data-pl="sleep"]'));
  await P.tap('[data-pl="sleep"]'); await P.sheets();
  await P.page.waitForSelector('[data-pl="setout"]', { timeout: 10000 }).catch(() => {});
  ok('first light is up', await P.has('[data-pl="setout"]'));
  const said = await P.page.evaluate(() => (Scattering.Game.log || []).some(e => /Fresh-cut stems/.test(e.text || '')));
  ok('fixture: the commons said its first rumour overnight', said);
  if (await P.has('[data-pl="dawn-cast"]')) await P.tap('[data-pl="dawn-cast"]');
  await P.page.waitForTimeout(300);
  const seen = await P.page.evaluate(() => [...document.querySelectorAll('.pl-cast-line')].map(p => p.textContent).filter(t => /Fresh-cut stems/.test(t)));
  await P.page.evaluate(() => { const e = [...document.querySelectorAll('.pl-cast-line')].find(p => /Fresh-cut stems/.test(p.textContent)); if (e) e.scrollIntoView({ block: 'center' }); });
  await P.shot('world-commons-dawn');
  ok('first light tells you someone else works Haven\'s ground', seen.length >= 1, seen);
};
