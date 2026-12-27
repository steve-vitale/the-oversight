'use strict';
// A trust change said in the log as a number reaches the screen in words
// (w12 2026-12-25; systemFeed.js screenWords). PREPARED: a line said at
// Haven as the engine says them, "(Trust +5.)" and "trust -15"; the play
// loop's line and the people panel must read words. This is the control for
// the runner's "no trust number on screen" check: without the converter it
// fails.
const { SCENES } = require('../screen-truth-check');
SCENES['v-trust-words'] = async (P, ok) => {
  await P.prep(G => {
    const v = G.state.village;
    if (G.state.journey) G.journeyEnd();
    G.dayPart = 2;
    for (const k of ['pendingBeg', 'pendingFold', 'pendingRaidDefense', 'pendingPetition', 'pendingAidOffer']) G.state[k] = null;
    G.map.px = v.px ?? 4; G.map.py = v.py ?? 4;
    G.say('They count the grain twice, then nod. (Trust +5.) Word comes back from the ridge: REFUSED the call (aid, trust -15).');
    return true;
  });
  await P.page.waitForTimeout(500);
  const text = await P.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  await P.shot('v-trust-words');
  ok('the line reads in words', /Trust grows a little/.test(text) && /trust falls/.test(text), text.slice(0, 400));
};
