'use strict';
// C46 (world lane, 2026-12-28): wave 3 at the Table's lesser seat may be met
// by later kinds beyond their own bars, as waves 1 and 2 are (Steve's pick in
// the question UI, 2026-12-28; table.js lesserWaveGaps). On the phone: with
// two wave-3 kinds of three faced and spare wave-4 and wave-5 kinds, the seat
// row is at the fire and is taken by touch; with nothing spare (control) the
// row is not there.
const { SCENES } = require('../screen-truth-check');
SCENES['table-wave3'] = async (P, ok) => {
  // PREPARED (table-seat-read's rig, in the page): day 120, the System come,
  // the Table waiting; contests, crises, the keepsake lesson and the ladder
  // met. Only the kinds faced change between the two cases.
  const prep = (G, a) => {
    const s = G.state.scholar, v = G.state.village, pg = G.progState();
    if (G.state.journey) G.journeyEnd();
    G.dayPart = 2;
    for (const k of ['pendingBeg', 'pendingFold', 'pendingRaidDefense', 'pendingPetition', 'pendingAidOffer']) G.state[k] = null;
    G.map.px = v.px ?? 4; G.map.py = v.py ?? 4;
    s.day = 120; s.kcal = 1800; s.health = 100; s.integration = 40; s.insideHaven = true; s.monster = null;
    G.state.systemArrived = true; G.state.networkLive = true;
    pg.arc = 4; pg.tableWaiting = true; pg.tableDone = false; pg.table = {}; pg.sentimentTaught = true; pg.feastSurgeUsed = true; pg.crises = { raid: true, illness: true };
    pg.deeds = { wavesFaced: {}, contestsSurvived: 3 };
    a.w.forEach((n, i) => { for (const m of G.data.monsters.filter(m => m.wave === i + 1).slice(0, n)) pg.deeds.wavesFaced[m.id] = i + 1; });
    const half = Math.ceil(G.ladderCfg().thresholds[0] / 2);
    G.state.waveLedger = { 3: { points: 2 * half, perType: {}, perTypeX: {} } };
    G.playerTracks().field.xp = 12 * half + G._ladderLean(G.villagerId, 'field', 'player');
    G._seatReachCache = null;
    const seat = G.tableSeat();
    return { seat: seat.seat, d: seat.detail, short: G.lesserShort(seat.detail) };
  };
  const row = () => P.page.evaluate(() => {
    const b = [...document.querySelectorAll('[data-plh-gather="table:seat"]')].find(x => x.getClientRects().length);
    if (!b) return null;
    const r = b.getBoundingClientRect();
    return { text: b.innerText, top: Math.round(r.top), bottom: Math.round(r.bottom), inner: innerHeight };
  });
  const openTable = async () => {
    await P.page.waitForTimeout(400);
    for (let i = 0; i < 6 && await P.has('.pl-ask'); i++) await P.tap('button', 'Not now');
    if (await P.has('[data-pl-line="table"]')) await P.tap('[data-pl-line="table"]');
  };

  // Control: wave 3 short, nothing spare.
  const c = await P.prep(prep, { w: [4, 4, 2, 2, 1] });
  ok('prepared control: 4/4/2/2/1 kinds, no seat', !!c && c.seat === 'none' && c.d.w3 === 2, c);
  await openTable();
  const cr = await row();
  ok('control: no seat row at the fire', !cr, cr);
  console.log('     shot ' + await P.shot('table-wave3-control'));

  // The case: wave 3 short, later kinds spare (27105 ended 11/4/2/7/4).
  const s = await P.prep(prep, { w: [4, 4, 2, 4, 3] });
  ok('prepared: 4/4/2/4/3 kinds, the lesser seat', !!s && s.seat === 'lesser' && s.d.w3 === 2 && s.short.length === 0, s);
  await openTable();
  const r = await row();
  ok('the seat row is at the fire, whole on the screen', !!r && r.top >= 0 && r.bottom <= r.inner, r);
  console.log('     shot ' + await P.shot('table-wave3-seat'));
  await P.tap('[data-plh-gather="table:seat"]'); await P.sheets();
  const after = await P.page.evaluate(() => ({ table: !!document.querySelector('.pl-table'), choices: !!(Scattering.Game.state.scholar.tableChoices || {}).options, phase: (Scattering.Game.tableState() || {}).phase || null }));
  ok('touching the row takes the seat: the Table opens', after.table || after.choices || (after.phase && after.phase !== 'none'), after);
  console.log('     shot ' + await P.shot('table-wave3-sat'));
};
