// The typical evening (late save, day 88), on today's real play-loop evening, by trusted touch. Taps counted per task.
'use strict';
const CFG = Object.assign({ asks: [['aid', 'signal'], ['shelter', 'standdown']], grainLink: 'link_mgpspl3c834', famine: 'village_1', person: 'olivia_bennett' }, JSON.parse(process.env.TASKS || '{}'));
const REDTABLE = 'grain:' + CFG.grainLink, STARVING = 'famine:' + CFG.famine, PERSON = CFG.person;
module.exports.run = async function (H) {
  const out = {}; let t0 = H.taps, s0 = H.swipes;
  const done = (k, extra) => { out[k] = Object.assign({ taps: H.taps - t0, swipes: H.swipes - s0 }, extra || {}); t0 = H.taps; s0 = H.swipes; };
  t0 = H.taps; s0 = H.swipes;
  const answer = async (ask, c, why) => {
    await H.tap(`[data-plh-ask="${ask}"][data-c="${c}"]`, why);
    const still = await H.has(`[data-plh-ask="${ask}"]`);
    const line = await H.page.evaluate(() => { const l = document.querySelector('.pl-evening .pl-line'); return l ? l.innerText : ''; });
    if (still) await H.tap(`[data-plh-later="${ask}"]`, 'the same ask stays up after the answer: Not now');
    return { stayedUp: still, line };
  };
  for (const [i, [ask, c]] of CFG.asks.entries()) { for (let k = 0; k < 3 && !(await H.has(`[data-plh-ask="${ask}"]`)); k++) await H.page.waitForTimeout(300); done('A' + i + ' ask: ' + ask, await H.has(`[data-plh-ask="${ask}"]`) ? await answer(ask, c, 'A: answer ' + ask) : { notShown: true }); }
  await H.shot('after-asks');
  if (await H.has('.pl-counter [data-pl-stash]:not([disabled])')) { await H.tap('.pl-counter [data-pl-stash]:not([disabled])', 'C: counter top choice'); done('C counter: one haul'); } else done('C counter: one haul', { noCounter: true });
  // Haven's people is hidden while anything is on the counter. Clear it by its top choice while it has one.
  let chore = 0; const cleared = [];
  while (await H.has('.pl-counter [data-pl-stash]:not([disabled])') && chore < 12) { const l = await H.page.locator('.pl-counter .pl-body').first().innerText().catch(() => '?'); cleared.push(l.replace(/\s+/g, ' ').slice(0, 60)); await H.tap('.pl-counter [data-pl-stash]:not([disabled])', 'counter chore'); chore++; }
  const stuck = await H.has('.pl-counter');
  done('C2 counter: cleared so Haven\'s people shows', { items: cleared, counterStillUp: stuck });
  await H.shot('after-counter');
  if (stuck && process.env.TODAY_MODE === 'cleared') {
    await H.page.evaluate(() => { Scattering.Game.prepStash().length = 0; Scattering.ui.rerender(); });
    H.prepared.push('PREPARED: the counter\'s leftovers emptied (prepStash) so the play loop shows Haven\'s people (w11 recipe)');
  }
  if (await H.has('[data-plh="list"]')) {
    await H.tap('[data-plh="list"]', "D: Haven's people");
    await H.swipeTo(`[data-plh-gather="${STARVING}"]`); await H.tap(`[data-plh-gather="${STARVING}"]`, 'D: Send Stonebridge 2,000 kcal'); done('D famine: Stonebridge');
    await H.swipeTo(`[data-plh-gather="${REDTABLE}"]`); await H.tap(`[data-plh-gather="${REDTABLE}"]`, 'E: grain to The Red Table'); done('E grain: The Red Table');
    await H.swipeTo(`[data-plh-person="${PERSON}"]`); await H.tap(`[data-plh-person="${PERSON}"]`, 'F: a person'); await H.tap('[data-plh-do="talk"]', 'F: Talk');
    await H.shot('talk');
    const talking = await H.has('[data-plh="talk-end"]');
    if (talking) await H.tap('[data-plh="talk-end"]', 'F: End it');
    await H.tap('[data-plh="close"]', 'F: Close'); done('F talk with one person', { talkOpened: talking });
  } else {
    // The only way on: the counter's "Everyone at Haven", the classic view.
    await H.tap('[data-pl="classic"]', 'D: Everyone at Haven (classic view)'); await H.page.waitForTimeout(600);
    await H.shot('classic');
    for (let k = 0; k < 3 && await H.has('[data-x]'); k++) await H.tap('[data-x]', 'close the classic sheet');
    await H.tap('[data-field-panel="place"]', 'D: Place panel'); await H.page.waitForTimeout(500);
    await H.swipeTo(`[data-aid-village="${CFG.famine}"]`); await H.tap(`[data-aid-village="${CFG.famine}"]`, 'D: Send 2,000 kcal (Stonebridge)'); done('D famine: Stonebridge', { via: 'classic' });
    await H.page.waitForTimeout(400); if (!(await H.has(`[data-link-tend="${CFG.grainLink}"]`))) { await H.tap('[data-field-panel="place"]', 'E: Place panel again'); }
    await H.swipeTo(`[data-link-tend="${CFG.grainLink}"]`); await H.tap(`[data-link-tend="${CFG.grainLink}"]`, 'E: Send grain (The Red Table)'); done('E grain: The Red Table', { via: 'classic' });
    await H.shot('classic-after');
    await H.tap('#pl-return', 'Back to the day'); await H.page.waitForTimeout(500);
    done('F talk with one person', { reachable: await H.has('[data-plh="list"]'), note: 'Haven\'s people still hidden behind the counter card; talk is in the classic roster (not counted)' });
  }
  await H.tap('[data-pl="fire"]', 'G: Go to the fire'); for (let k = 0; k < 4 && await H.has('[data-sheetbtn]'); k++) await H.tap('[data-sheetbtn]', 'sheet');
  await H.shot('night');
  await H.tap('[data-pl="sleep"]', 'G: Sleep'); done('G fire and sleep');
  return out;
};
