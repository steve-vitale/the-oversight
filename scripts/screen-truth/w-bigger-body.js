'use strict';
// A villager whose gift gave them a bigger body (evolutions.json Titan, +30):
// sound at 100 they read as whole, healed to 130 as more than whole, never as
// someone hurt; hurt still reads hurt. Roster and a companion's row.
const { SCENES } = require('../screen-truth-check');
SCENES['w-bigger-body'] = async (P, ok) => {
  // PREPARED: the System has come, one companion holds a turned gift, and the
  // two lists are laid on the page as the classic screen draws them.
  const show = async (hp) => P.prep((G, hp) => {
    const v = G.state.village, id = v.roster.find(x => x !== G.villagerId && G.npcAge(x) >= 18);
    const gift = G.data.abilities.find(a => G.evolutionFamilyFor(a.id) === 'system_dark').id;
    G.state.systemArrived = true; G.state.scholar.day = 30;
    v.npcAbilities = v.npcAbilities || {}; v.npcAbilities[id] = [gift]; v.npcGifts = v.npcGifts || {}; v.npcGifts[id] = { [gift]: { level: 3, n: 0, evo: 'system_dark__titan' } };
    v.health = v.health || {}; v.health[id] = hp; v.partyUnlocked = true; G.state.scholar.codexUnlocked = true; v.party = [id]; v.followers = [];
    if (G.takeRosterSnapshot) G.takeRosterSnapshot(true);
    if (!G.isPartyPanelOpen()) G.togglePartyPanel();
    let d = document.getElementById('w-body'); if (!d) { d = document.createElement('div'); d.id = 'w-body'; d.style.cssText = 'position:fixed;inset:0;z-index:99999;overflow:auto;background:#111;padding:12px'; document.body.appendChild(d); }
    const box = document.createElement('div'); box.innerHTML = G.officeRosterHTML(); const row = box.querySelector(`[data-roster-id="${id}"]`);
    d.innerHTML = '<div style="position:relative;height:120px">' + G.partyPanelHTML().replace('class="party-pop"', 'class="party-pop" style="position:static"') + '</div>' + (row ? row.outerHTML : 'no row');
    const bar = d.querySelector('.pp-hpbar'), fill = bar && bar.firstElementChild;
    return { cap: G.villagerMaxHealth(id), row: row && row.textContent.replace(/\s+/g, ' '), companion: d.querySelector('.pp-row') && d.querySelector('.pp-row').textContent, low: !!bar && bar.classList.contains('low'), width: fill && fill.style.width };
  }, hp);
  const sound = await show(100); await P.shot('w-bigger-body-100');
  ok('sound at a hundred reads whole', sound.cap === 130 && /🟢 100\/100/.test(sound.row) && sound.width === '100%' && !sound.low, sound);
  const big = await show(130); await P.shot('w-bigger-body-130');
  ok('healed past it reads bigger', /🟢 130\/130/.test(big.row) && big.width === '100%' && /130/.test(big.companion), big);
  const hurt = await show(45); await P.shot('w-bigger-body-45');
  ok('hurt still reads hurt', /45\/100/.test(hurt.row) && hurt.low && hurt.width === '45%', hurt);
  await P.page.evaluate(() => document.getElementById('w-body').remove());
};
