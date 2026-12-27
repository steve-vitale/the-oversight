'use strict';
// First light at Haven after somebody missed the first ones (tableTalk.js
// gap:early, w10 2026-12-26): the line says they still walk and that meeting
// them matters, never that they are gone, and points only at a kind Haven has
// not yet stood in front of, here ground a scout knows one keeps. Read whole
// in the First light list; Set out stays on the one phone screen.
const { SCENES } = require('../screen-truth-check');
SCENES['table-talk-early'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  await P.tap('[data-pl="fire"]'); await P.sheets();
  ok('the night is up', await P.has('[data-pl="sleep"]'));
  // PREPARED: day 40 after the System came (its beats and show spent), every bar of the lesser seat met (the later waves exactly, so nothing stands in for the first)
  // but the first kinds (tableSeat stubbed to that detail), the early talk
  // already said; a place held by an early kind Haven has not faced is known
  // from a scout (held intel as the scout leaves it). The line itself comes
  // from the real day's end on Sleep.
  const set = await P.prep((G) => {
    const s = G.state.scholar, home = G.favorHomePoint();
    G.state.systemArrived = true; s.day = 40;
    // The run's scheduled beats up to now are behind it, the pilot has aired
    // and this week's show is spent: the dawn is the night's word alone.
    for (const ev of (s.timedEvents || [])) if (ev.day <= 41) ev.done = true;
    G.state.firedEvents = G.state.firedEvents || {};
    for (const ev of G.data.events.events) if ((ev.scheduledDay || 0) <= 41) G.state.firedEvents[ev.id] = Object.assign({}, G.state.firedEvents[ev.id], { done: true, lastDay: 40 });
    G.state.pilotAired = true; G.state.showBudget = { week: Math.floor(40 / 7), used: 2 };
    G.state.tableTalk = { said: { who: 3, heard: 8, enough: 14 }, gapDay: 0 };
    G.tableSeat = () => ({ seat: 'none', detail: { w1: 3, w2: 5, w3: 3, w4: 2, w5: 1, contestsN: 3, crisesN: 2, rank: 'regional', stage: 2, foodDeeds: true, ladderPeakStage: 1 } });
    const faced = G.deedState().wavesFaced;
    const hp = (G.heldEnsure() || []).find(p => p.holder && ((G.data.monsters.find(m => m.id === p.holder.id) || {}).wave || 1) === 1 && (p.x !== home.x || p.y !== home.y));
    if (!hp) return null;
    delete faced[hp.holder.id];
    G.state.village.monsterSightings = {};
    G.state.held.intel[hp.id] = { state: 'held', mid: hp.holder.id, how: 'scouted', who: 'you', day: s.day, x: hp.x, y: hp.y };
    return { mid: hp.holder.id };
  });
  ok('prepared: a seat short only of the first kinds, one of them on known ground', !!set, set);
  await P.tap('[data-pl="sleep"]'); await P.sheets();
  await P.page.waitForSelector('.pl-dawn', { timeout: 10000 }).catch(() => {});
  const said = await P.page.evaluate(() => (Scattering.Game.nightWord() || []).filter(w => w.kind === 'talk').map(w => w.text));
  ok('somebody missed the first ones that night', said.length === 1 && /still out there/.test(said[0]), said);
  ok('they are not said to be gone', !/any more|anymore|gone/.test(said[0] || ''), said);
  ok('meeting them matters, in world words, no count and no name for it', /asks what Haven has stood in front of/.test(said[0] || '') && !/table|seat|chair|wave|\d/i.test(said[0] || ''), said);
  ok('and where one keeps that nobody here has stood in front of', /keeps to its own ground out to the \w+\. Nobody here has stood in front of it yet\./.test(said[0] || ''), said);
  const fit = await P.page.evaluate(() => ({ page: document.documentElement.scrollHeight, inner: innerHeight, go: (document.querySelector('[data-pl="setout"]') || { getBoundingClientRect: () => ({ bottom: 1e9 }) }).getBoundingClientRect().bottom }));
  ok('first light fits one screen with Set out on it', fit.page <= fit.inner + 1 && fit.go <= fit.inner, fit);
  console.log('     shot ' + await P.shot('table-talk-early-' + fit.inner));
  await P.tap('[data-pl="dawn-cast"]'); await P.sheets();
  const list = await P.page.evaluate(() => [...document.querySelectorAll('.pl-sec')].map(s => ({ head: (s.querySelector('.pl-eyebrow') || {}).textContent, lines: [...s.querySelectorAll('.pl-cast-line')].map(p => { const b = p.getBoundingClientRect(); return { text: p.textContent, cut: p.scrollHeight > p.clientHeight + 1, bottom: b.bottom }; }) })));
  const first = (list.find(s => s.head === 'First light') || { lines: [] }).lines.find(l => l.text === said[0]);
  ok('read whole in the First light list', !!first && !first.cut, { first, list });
  ok('on the screen, not under it', !!first && first.bottom <= await P.page.evaluate(() => innerHeight), first);
  console.log('     shot ' + await P.shot('table-talk-early-list-' + fit.inner));
};
