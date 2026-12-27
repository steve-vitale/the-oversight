'use strict';
// The Table's seat row at the fire says, in words, what sitting today would
// do and whether waiting still adds to it (table.js tableSeatRead, w10
// 2026-12-26; the lead's call). No number and no name of a price term in
// the read; the row is whole on the one phone screen, and the seat is still
// taken by touch from it.
const { SCENES } = require('../screen-truth-check');
SCENES['table-seat-read'] = async (P, ok) => {
  // PREPARED (test-table-entry's rig, in the page): day 100, the System come,
  // the Table set and a lesser seat earned (deeds, contests, crises, the
  // ladder); the evening at Haven with nothing pending. The door's price is
  // held low (the read must follow the sitting's own resolution: this door
  // would not carry), and the run's last rise is today.
  const set = await P.prep(G => {
    const s = G.state.scholar, v = G.state.village, pg = G.progState();
    if (G.state.journey) G.journeyEnd();
    G.dayPart = 2;
    for (const k of ['pendingBeg', 'pendingFold', 'pendingRaidDefense', 'pendingPetition', 'pendingAidOffer']) G.state[k] = null;
    G.map.px = v.px ?? 4; G.map.py = v.py ?? 4;
    s.day = 100; s.kcal = 1800; s.health = 100; s.integration = 40; s.insideHaven = true; s.monster = null;
    G.state.systemArrived = true; G.state.networkLive = true;
    pg.arc = 4; pg.tableWaiting = true; pg.tableDone = false; pg.table = {}; pg.sentimentTaught = true; pg.feastSurgeUsed = true; pg.crises = { raid: true, illness: true };
    pg.deeds = { wavesFaced: {}, contestsSurvived: 3 };
    for (const [w, n] of [[1, 4], [2, 4], [3, 3], [4, 2], [5, 1]]) for (const m of G.data.monsters.filter(m => m.wave === w).slice(0, n)) pg.deeds.wavesFaced[m.id] = w;
    const half = Math.ceil(G.ladderCfg().thresholds[0] / 2);
    G.state.waveLedger = { 3: { points: 2 * half, perType: {}, perTypeX: {} } };
    G.playerTracks().field.xp = 12 * half + G._ladderLean(G.villagerId, 'field', 'player');
    const add = G.data.tableBeats.price.barAdd | 0;
    const real = G.tablePrice.bind(G);
    window.__open = 0;
    G.tablePrice = id => Object.assign({}, real(id), { open: window.__open });
    G._seatReachCache = null;
    pg.tableReadMark = { best: G.tableSeatBest().margin, day: 100 };
    const pv = G.tablePreview();
    return { pv, span: G.overtimeInterval() };
  });
  ok('prepared: a lesser seat ready at Haven, with the read', !!(set && set.pv && set.pv.ready && set.pv.read), set);
  await P.page.waitForTimeout(500);
  for (let i = 0; i < 6 && await P.has('.pl-ask'); i++) await P.tap('button', 'Not now');
  await P.tap('[data-pl-line="table"]');
  const row = () => P.page.evaluate(() => {
    const b = [...document.querySelectorAll('[data-plh-gather="table:seat"]')].find(x => x.getClientRects().length);
    if (!b) return null;
    const sm = b.querySelector('small'), r = b.getBoundingClientRect();
    return { text: b.innerText, sub: sm ? sm.textContent : '', top: Math.round(r.top), bottom: Math.round(r.bottom), cut: !!sm && sm.scrollHeight > sm.clientHeight + 1, inner: innerHeight, disabled: b.disabled };
  });
  const near = await row();
  const readOf = r => ((r && r.sub) || '').split('. ').slice(1).join('. ');
  ok('the seat row says the table would not be moved, and that the case is still growing', !!near && /Today the table would not be moved\. Your case is still growing\./.test(near.sub), near);
  ok('the read has no number and names no term of the price', !!near && !/\d/.test(readOf(near)) && !/standing|veteran|kill|synerg|discover|practice|keepsake|bearer|people|price/i.test(readOf(near)), readOf(near));
  ok('the row is whole and on the screen', !!near && near.top >= 0 && near.bottom <= near.inner && !near.cut, near);
  console.log('     shot ' + await P.shot('table-seat-read-near-' + (near ? near.inner : 0)));
  // PREPARED: a full overtime span has passed with no rise in price.
  await P.prep((G, a) => { const pg = G.progState(); G.state.scholar.day = 100 + a.span; G._seatReachCache = null; pg.tableReadMark = { best: G.tableSeatBest().margin, day: 100 }; return true; }, { span: set.span });
  if (!(await row())) await P.tap('[data-pl-line="table"]');
  const stop = await row();
  ok('after a span with no rise, the row says the case has stopped growing', !!stop && /Your case has stopped growing; waiting only costs\./.test(stop.sub), stop);
  ok('still whole and on the screen', !!stop && stop.top >= 0 && stop.bottom <= stop.inner && !stop.cut, stop);
  console.log('     shot ' + await P.shot('table-seat-read-stopped-' + (stop ? stop.inner : 0)));
  // PREPARED: the price raised past what the best door needs; the read must
  // now say the table would hear you out (the sitting's own reach).
  const up = await P.prep(G => { window.__open = 20; G._seatReachCache = null; const b = G.tableSeatBest(); return { carries: b && b.carries }; });
  if (!(await row())) await P.tap('[data-pl-line="table"]');
  const hear = await row();
  ok('with a price that carries, the row says the table would hear you out', !!up && up.carries && !!hear && /Today the table would hear you out\./.test(hear.sub), { up, hear });
  ok('whole and on the screen', !!hear && hear.top >= 0 && hear.bottom <= hear.inner && !hear.cut, hear);
  // The seat is still taken from the row, by touch.
  await P.tap('[data-plh-gather="table:seat"]'); await P.sheets();
  const after = await P.page.evaluate(() => ({ text: document.body.innerText.slice(0, 600), table: !!document.querySelector('.pl-table'), choices: !!(Scattering.Game.state.scholar.tableChoices || {}).options, phase: (Scattering.Game.tableState() || {}).phase || null }));
  ok('touching the row takes the seat: the Table opens', after.table || after.choices || (after.phase && after.phase !== 'none'), after);
  console.log('     shot ' + await P.shot('table-seat-read-sat-' + (stop ? stop.inner : 0)));
};
