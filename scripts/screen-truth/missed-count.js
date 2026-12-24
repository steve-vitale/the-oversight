'use strict';
// How many "missed" lines a player is offered (blind study 1 follow-up,
// 2026-12-24: "+49 more" at the dawn of day 2). Plays days 1-10 by touch
// with no prepared state: out at first light, the place's first choices,
// home, the fire, sleep. At each night and first light it counts the lines
// systemFeed.js missedTake put on the list (shown) and those it left to
// Messages (dropped). A measurement: it fails only if the run cannot be played.
const { SCENES } = require('../screen-truth-check');
SCENES['missed-count'] = async (P, ok) => {
  const counts = [];
  const take = () => P.page.evaluate(() => {
    const G = Scattering.Game, out = { night: 0, dawn: 0, nightDropped: 0, dawnDropped: 0 };
    for (const x of G._miss || []) {
      if (!x.listed || x._counted) continue;
      x._counted = true;
      const k = x.listed === 'night' ? 'night' : x.listed === 'dawn' ? 'dawn' : null;
      if (!k) continue;
      if (x.dropped) out[k + 'Dropped']++; else { out[k]++; (out.lines = out.lines || []).push(x.text.slice(0, 110)); }
    }
    return { day: G.state.scholar.day, over: !!G.over, ...out };
  });
  let steps = 0, lastDay = 0;
  const did = [], placeTaps = {};
  const go = async (what, sel, text) => { did.push(what); await P.tap(sel, text); };
  while (steps++ < 400) {
    const st = await take();
    if (st.night || st.dawn || st.nightDropped || st.dawnDropped) counts.push(st);
    if (st.over || st.day > 10) break;
    lastDay = st.day;
    if (await P.has('[data-sheetbtn]')) { await P.sheets(); continue; }
    if (await P.has('.pl-decision .pl-choice')) { await go('decision', '.pl-decision .pl-choice'); continue; }
    if (await P.has('[data-pl="sleep"]')) { await go('sleep', '[data-pl="sleep"]'); continue; }
    if (await P.has('[data-pl="fire"]')) { await go('fire', '[data-pl="fire"]'); continue; }
    if (await P.has('[data-pl="setout"]')) { await go('setout', '[data-pl="setout"]'); continue; }
    if (await P.has('.pl-place')) {
      // Three of the place's first choices a day, then home.
      placeTaps[st.day] = placeTaps[st.day] || 0;
      if (placeTaps[st.day] < 3 && await P.has('.pl-place .pl-choice:not(.dim)')) { placeTaps[st.day]++; await go('place', '.pl-place .pl-choice:not(.dim)'); continue; }
      if (await P.has('button', 'Head home')) { await go('home', 'button', 'Head home'); continue; }
    }
    // A fight on the road: run for it (the walker measures lines, not fights), or wait out a turn.
    if (await P.has('button', 'Run for it')) { await go('run', 'button', 'Run for it'); continue; }
    if (await P.has('button', 'Continue')) { await go('continue', 'button', 'Continue'); continue; }
    if (await P.has('button', 'Wait')) { await go('fightwait', 'button', 'Wait'); continue; }
    if (await P.has('[data-pl="stay"]')) { await go('stay', '[data-pl="stay"]'); continue; }
    if (await P.has('[data-pl="line"]')) { await go('line', '[data-pl="line"]'); continue; }
    did.push('wait');
    await P.page.waitForTimeout(400);
  }
  if (lastDay < 10) { console.log('STUCK ' + did.slice(-12).join(',')); await P.shot('missed-count-stuck'); }
  const sum = (k) => counts.reduce((t, c) => t + c[k], 0);
  console.log('MISSED-COUNT ' + JSON.stringify({ lastDay, counts, night: sum('night'), dawn: sum('dawn'), nightDropped: sum('nightDropped'), dawnDropped: sum('dawnDropped') }));
  ok('days 1 to 10 were played by touch', lastDay >= 10, { lastDay, steps });
};
