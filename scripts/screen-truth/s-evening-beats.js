'use strict';
// A decision opened in the evening is drawn where the player is (lead
// 2026-12-24, after going to the fire opened one the night could not draw
// and Sleep woke at once). PREPARED: before each real evening press a crisis
// is queued (challengeCrisis, deferred: no pump). The press itself opens it:
// the stores' gather, a person's act, a step around Haven. Each time the card
// must be on the evening screen, pinned open. Then: a card already waiting
// keeps "Go to the fire" on the evening; a card held during the night (woken
// before dawn) leaves the night so it can be answered; the day still ends.
// Haven's asks (an answer) and the gate (feeding the river trader) are
// evening presses too (lead 2026-12-24); each must open the queued card.
const { SCENES } = require('../screen-truth-check');
const state = (P) => P.page.evaluate(() => {
  const G = Scattering.Game;
  return { day: G.state.scholar.day, q: (G.state.challengeQueue || []).length, beat: (G.state.activeContest || {}).beatId || null,
    card: [...document.querySelectorAll('[data-pl-contest]')].filter(b => b.getClientRects().length).length,
    evening: !!document.querySelector('.pl-evening'), night: !!document.querySelector('[data-pl="sleep"]') };
});
const queue = (P) => P.prep((G) => { G.state.challengeQueue = []; G.state.activeContest = null; G.challengeCrisis('schism', { name: 'Kin' }); return (G.state.challengeQueue || []).length; });
const answer = async (P) => { await P.tap('[data-pl-contest]'); await P.sheets(); };
const openLine = async (P, id, want) => { if (!(await P.has(want))) { await P.tap(`[data-pl-line="${id}"]`); await P.sheets(); } };

SCENES['evening-beat-drawn'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  ok('the evening at Haven is up', await P.has('.pl-evening'));
  const presses = [
    ['the stores (a gather)', 'stores', '[data-plh-gather]:not([data-plh-gather="feast"])'],
    ['a person (their first act)', 'people', '[data-plh-person]'],
    ['around Haven (a step)', 'around', '[data-pl-act]'],
  ];
  for (const [name, line, sel] of presses) {
    await openLine(P, line, sel);
    if (line === 'people') { await P.tap('[data-plh-person]'); await P.sheets(); }
    const target = line === 'people' ? '[data-plh-do]' : sel;
    const there = await P.has(target);
    const q = await queue(P);
    const before = await state(P);
    ok(`${name}: prepared, the crisis is queued and not open`, there && q === 1 && !before.beat && !before.card, { there, before });
    await P.tap(target); await P.sheets();
    const after = await state(P);
    ok(`${name}: the press opens it, and its card is on the evening screen`, after.beat === 'schism' && after.card > 0 && after.evening && !after.night, after);
    await P.shot('evening-beat-' + line);
    await answer(P);
    const done = await state(P);
    ok(`${name}: answered, the card is gone`, !done.beat && !done.card, done);
    for (let i = 0; i < 4; i++) {
      const shut = ['[data-plh="talk-end"]', '[data-plh="talk-back"]', '[data-plh="back"]', '[data-plh="close"]'];
      let hit = null; for (const s of shut) if (!hit && await P.has(s)) hit = s;
      if (!hit) break; await P.tap(hit); await P.sheets();
    }
  }
  // Haven's asks and the gate (lead 2026-12-24): an answer to what Haven is
  // waiting on, and feeding the river trader, are evening presses too.
  const presses2 = [
    ['Haven\'s asks (an answer)', 'ask:challenge', '[data-plh-ask]', (G) => { const who = (G.state.village.roster || []).find(id => id !== G.villagerId); G.state.village.challenge = { cid: who, task: 'forage' }; return !!who; }, (G) => !(G.state.village.challenge || {}).cid],
    ['the gate (feed the trader)', 'pending', '[data-pl-trader="feed"]', (G) => { G.state.scholar.riverTrader = { day: G.state.scholar.day || 1, greeted: false }; return true; }, (G) => !!(G.state.scholar.riverTrader || {}).greeted],
  ];
  for (const [name, line, sel, set, took] of presses2) {
    await P.prep(set);
    await openLine(P, line, sel);
    const there = await P.has(sel);
    const q = await queue(P);
    const before = await state(P);
    ok(`${name}: prepared, the crisis is queued and not open`, there && q === 1 && !before.beat && !before.card, { there, before });
    await P.tap(sel); await P.sheets();
    const after = await state(P);
    ok(`${name}: the press opens it, and its card is on the evening screen`, after.beat === 'schism' && after.card > 0 && after.evening && !after.night, after);
    ok(`${name}: the press itself was taken`, await P.prep(took), name);
    await P.shot('evening-beat-' + (sel.includes('trader') ? 'gate' : 'asks'));
    await answer(P);
    const done = await state(P);
    ok(`${name}: answered, the card is gone`, !done.beat && !done.card, done);
  }
  // A card waiting: the fire keeps the evening.
  await P.prep((G) => { G.state.challengeQueue = []; G.challengeCrisis('schism', { name: 'Kin' }); G.challengePump(); });
  await P.tap('[data-pl="fire"]'); await P.sheets();
  const kept = await state(P);
  ok('a card waiting: Go to the fire keeps the evening, the card drawn', kept.beat === 'schism' && kept.card > 0 && kept.evening && !kept.night, kept);
  await P.shot('evening-beat-fire-kept');
  await answer(P);
  await P.tap('[data-pl="fire"]'); await P.sheets();
  const night = await state(P);
  ok('answered: Go to the fire opens the night', night.night && !night.beat, night);
  // Held during the night: Sleep wakes, the night gives way to the card.
  await P.prep((G) => { G.state.challengeQueue = []; G.challengeCrisis('schism', { name: 'Kin' }); G.challengePump(); });
  await P.tap('[data-pl="sleep"]'); await P.sheets();
  const woke = await state(P);
  ok('a card held at night: Sleep wakes and the card is drawn, not the night', woke.beat === 'schism' && woke.card > 0 && !woke.night && woke.day === night.day, woke);
  await P.shot('evening-beat-woke');
  await answer(P);
  await P.tap('[data-pl="fire"]'); await P.sheets();
  await P.tap('[data-pl="sleep"]'); await P.sheets();
  const dawn = await state(P);
  ok('answered: the night ends in a new day', dawn.day === night.day + 1 && !dawn.night, dawn);
};
