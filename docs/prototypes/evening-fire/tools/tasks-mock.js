// The same typical evening on the mock-up, by trusted touch.
'use strict';
const CFG = Object.assign({ asks: [['aid', 'signal'], ['shelter', 'standdown']], grainLink: 'link_mgpspl3c834', grainVillage: 'village_spl_31_71510', famine: 'village_1', person: 'olivia_bennett' }, JSON.parse(process.env.TASKS || '{}'));
const RT = CFG.grainVillage, REDTABLE = 'grain:' + CFG.grainLink, SB = CFG.famine, PERSON = CFG.person;
module.exports.run = async function (H) {
  const out = {}; let t0 = H.taps, s0 = H.swipes;
  const done = (k, extra) => { out[k] = Object.assign({ taps: H.taps - t0, swipes: H.swipes - s0 }, extra || {}); t0 = H.taps; s0 = H.swipes; };
  const tapIn = async (sel, why) => {
    // A village folded into 'Quiet tonight' or 'N more villages': open the fold first.
    for (const f of ['quiet', 'more-v']) if (!(await H.page.$(sel)) && await H.page.$(`[data-fx-line="${f}"]`)) { await H.swipeTo(`[data-fx-line="${f}"]`); await H.tap(`[data-fx-line="${f}"]`, 'open the fold: ' + f); }
    await H.swipeTo(sel); await H.tap(sel, why); };
  for (const [i, [ask, c]] of CFG.asks.entries()) { if (!(await H.page.$(`[data-fx-line="ask:${ask}"]`)) && await H.page.$('[data-fx-line="asks"]')) await tapIn('[data-fx-line="asks"]', 'Tonight'); else await tapIn(`[data-fx-line="ask:${ask}"]`, 'A: ' + ask); if (i === 0) await H.shot('ask-open'); await tapIn(`[data-fx-do="ask:${ask}>${c}"]`, 'A: answer ' + ask); done('A' + i + ' ask: ' + ask); }
  const hasCounter = await H.page.evaluate(() => !!EVENINGS[ui.ev].counter);
  if (hasCounter) { await tapIn('[data-fx-line="stores"]', 'C: Stores'); await H.shot('stores-open'); await tapIn('[data-fx-do^="counter>"]:not([disabled])', 'C: counter top choice'); done('C counter: one haul'); } else done('C counter: one haul', { noCounter: true });
  done('C2 counter: cleared so Haven\'s people shows', { notNeeded: true });
  await tapIn(`[data-fx-line="v:${SB}"]`, 'D: Stonebridge'); await H.shot('village-open'); await tapIn(`[data-fx-do="v:${SB}>famine:${SB}"]`, 'D: Send Stonebridge 2,000 kcal'); done('D famine: Stonebridge');
  await tapIn(`[data-fx-line="v:${RT}"]`, 'E: The Red Table'); await tapIn(`[data-fx-do="v:${RT}>${REDTABLE}"]`, 'E: grain'); done('E grain: The Red Table');
  await tapIn('[data-fx-line="people"]', "F: Haven's people"); await tapIn(`[data-fx-person="${PERSON}"]`, 'F: a person'); await H.shot('person-open'); await tapIn(`[data-fx-do="p:${PERSON}:talk"]`, 'F: Talk'); await tapIn('[data-fx-line="people"]', 'F: close'); done('F talk with one person');
  await H.tap('[data-fx="fire"]', 'G: Go to the fire'); await H.shot('night'); await H.tap('[data-fx="sleep"]', 'G: Sleep'); done('G fire and sleep');
  return out;
};
