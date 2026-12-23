// The same typical evening on the real evening fire (src/js/playloop.js), by trusted touch. Taps and swipes counted per task.
'use strict';
const CFG = Object.assign({ asks: [['aid', 'signal'], ['shelter', 'standdown']], grainLink: 'link_mgpspl3c834', grainVillage: 'village_spl_31_71510', famine: 'village_1', person: 'olivia_bennett' }, JSON.parse(process.env.TASKS || '{}'));
module.exports.run = async function (H) {
  const out = {}; let t0 = H.taps, s0 = H.swipes;
  const done = (k, extra) => { out[k] = Object.assign({ taps: H.taps - t0, swipes: H.swipes - s0 }, extra || {}); t0 = H.taps; s0 = H.swipes; };
  const tapIn = async (sel, why) => {
    // A village folded into 'Quiet tonight' or 'N more villages': open the fold first.
    for (const f of ['quiet', 'more-v']) if (!(await H.has(sel)) && await H.has(`[data-pl-line="${f}"]`) && !(await H.page.$(`[data-pl-line^="v:"][data-pl-infold]`))) { await H.swipeTo(`[data-pl-line="${f}"]`); await H.tap(`[data-pl-line="${f}"]`, 'open the fold: ' + f); }
    await H.swipeTo(sel); await H.tap(sel, why);
  };
  const lineOpen = async (id, why) => { if (!(await H.has(`[data-pl-panel="${id}"]`))) await tapIn(`[data-pl-line="${id}"]`, why); };
  for (const [i, [ask, c]] of CFG.asks.entries()) {
    if (!(await H.has(`[data-plh-ask="${ask}"][data-c="${c}"]`))) {
      if (await H.has(`[data-pl-line="ask:${ask}"]`)) await tapIn(`[data-pl-line="ask:${ask}"]`, 'A: ' + ask);
      else if (await H.has('[data-pl-line="asks"]')) await tapIn('[data-pl-line="asks"]', 'A: Tonight');
      if (!(await H.has(`[data-plh-ask="${ask}"][data-c="${c}"]`)) && await H.has(`[data-pl-line="ask:${ask}"]`)) await tapIn(`[data-pl-line="ask:${ask}"]`, 'A: ' + ask);
    }
    if (!(await H.has(`[data-plh-ask="${ask}"][data-c="${c}"]`))) { done('A' + i + ' ask: ' + ask, { notShown: true }); continue; }
    if (i === 0) await H.shot('ask-open');
    await tapIn(`[data-plh-ask="${ask}"][data-c="${c}"]`, 'A: answer ' + ask);
    done('A' + i + ' ask: ' + ask, { stayedUp: await H.has(`[data-plh-ask="${ask}"]`) });
  }
  await lineOpen('stores', 'C: Stores');
  if (await H.has('.pl-counter [data-pl-stash]:not([disabled])')) { await H.shot('stores-open'); await tapIn('.pl-counter [data-pl-stash]:not([disabled])', 'C: counter top choice'); done('C counter: one haul'); } else done('C counter: one haul', { noCounter: true });
  done('C2 counter: cleared so Haven\'s people shows', { notNeeded: true });
  await lineOpen('v:' + CFG.famine, 'D: Stonebridge'); await H.shot('village-open'); await tapIn(`[data-plh-gather="famine:${CFG.famine}"]`, 'D: Send Stonebridge 2,000 kcal'); done('D famine: Stonebridge');
  await lineOpen('v:' + CFG.grainVillage, 'E: The Red Table'); await tapIn(`[data-plh-gather="grain:${CFG.grainLink}"]`, 'E: grain'); done('E grain: The Red Table');
  await lineOpen('people', "F: Haven's people"); await tapIn(`[data-plh-person="${CFG.person}"]`, 'F: a person'); await H.shot('person-open'); await tapIn('[data-plh-do="talk"]', 'F: Talk');
  const talking = await H.has('[data-plh="talk-end"]');
  await H.shot('talk');
  if (talking) await tapIn('[data-plh="talk-end"]', 'F: End it');
  await tapIn('[data-pl-line="people"]', 'F: close'); done('F talk with one person', { talkOpened: talking });
  await H.tap('[data-pl="fire"]', 'G: Go to the fire'); for (let k = 0; k < 4 && await H.has('[data-sheetbtn]'); k++) await H.tap('[data-sheetbtn]', 'sheet');
  await H.shot('night'); await H.tap('[data-pl="sleep"]', 'G: Sleep'); done('G fire and sleep');
  return out;
};
