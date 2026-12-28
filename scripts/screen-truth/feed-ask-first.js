'use strict';
// The audience trial's offer (a 3-day ask) leads first light, ahead of older
// must-show lines of equal weight, and what matters past the five offered is
// reachable in the opened list (feed lane 2026-12-28; systemFeed.js
// missedTake / missRank). Before, a phone scene lost the offer to older lines:
// it was only in Messages, marked dropped.
// PREPARED: the System arrived, integration past 40 and no trial running;
// the audience's nightly encore (checkAudienceEncore, a coin) stubbed to say
// seven lines through the lanes' must-show flag (comms.js mustShowSaid, as
// the roads and corruption say theirs) and then offer its trial, through the
// engine's own offerAudienceTrial.
const { SCENES } = require('../screen-truth-check');
SCENES['feed-ask-first'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  await P.prep(G => {
    const s = G.state.scholar, pg = G.progState();
    G.state.systemArrived = true; s.integration = 50; pg.trial = null; pg.trialCd = 0;
    G.checkAudienceEncore = function () {
      if (this.progState().trial) return;
      for (let i = 1; i <= 7; i++) this.mustShowSaid('the roads', () => this.say('Dust hangs over the far road, sign ' + i + ' of traffic.'));
      this.offerAudienceTrial('audience');
    };
  });
  for (let i = 0; i < 6 && await P.has('.pl-ask'); i++) await P.tap('button', 'Not now');
  await P.tap('[data-pl="fire"]'); await P.sheets();
  ok('the night is up', await P.has('[data-pl="sleep"]'));
  await P.tap('[data-pl="sleep"]'); await P.sheets();
  await P.page.waitForSelector('[data-pl="setout"]', { timeout: 10000 }).catch(() => {});
  ok('first light is up', await P.has('[data-pl="setout"]'));
  const fx = await P.page.evaluate(() => {
    const L = Scattering.Game.log || [];
    const i = L.findIndex(e => /AUDIENCE TRIAL/.test(e.text || '')), j = L.findIndex(e => /sign 1 of traffic/.test(e.text || ''));
    return { trial: i, first: j, ask: i >= 0 ? L[i].missAsk : null };
  });
  ok('fixture: seven must-show lines, then the trial, said overnight', fx.trial > fx.first && fx.first >= 0 && fx.ask != null, fx);
  const strip = await P.page.evaluate(() => { const s = document.querySelector('[data-pl="dawn-cast"]'); return s ? s.textContent : ''; });
  await P.shot('feed-ask-first-strip');
  ok('the strip leads with the trial', /AUDIENCE TRIAL/.test(strip), strip);
  ok('one screen: nothing scrolls', await P.page.evaluate(() => document.documentElement.scrollHeight <= innerHeight));
  await P.tap('[data-pl="dawn-cast"]');
  await P.page.waitForTimeout(300);
  const list = await P.page.evaluate(() => {
    const secs = [...document.querySelectorAll('.pl-dawn-list .pl-sec')].map(s => ({ head: (s.querySelector('.pl-eyebrow') || {}).textContent, lines: [...s.querySelectorAll('.pl-cast-line')].map(p => p.textContent) }));
    return secs;
  });
  const said = list.find(s => s.head === 'Said overnight') || { lines: [] }, also = list.find(s => s.head === 'Also said overnight') || { lines: [] };
  await P.shot('feed-ask-first-list');
  ok('opened: the trial first among what was said overnight', /AUDIENCE TRIAL/.test(said.lines[0] || ''), list);
  const traffic = said.lines.concat(also.lines).filter(t => /of traffic/.test(t)).length;
  ok('opened: five offered, the rest that matter reachable below (all seven must-show lines there)', said.lines.length === 5 && also.lines.length >= 3 && traffic === 7, { said: said.lines.length, also: also.lines.length, traffic, also_lines: also.lines.map(t => t.slice(0, 50)) });
  // The last of the reachable lines, scrolled to inside the opened list by touch.
  const box = await P.page.evaluate(() => { const l = document.querySelector('.pl-dawn-list'); if (!l) return null; const b = l.getBoundingClientRect(); return { x: b.x + b.width / 2, top: b.top, bottom: b.bottom }; });
  for (let i = 0; box && i < 4; i++) await P.swipe(box.x, box.bottom - 30, box.x, box.top + 30);
  const lastIn = await P.page.evaluate(() => { const e = [...document.querySelectorAll('.pl-also .pl-cast-line')].pop(), l = document.querySelector('.pl-dawn-list'); if (!e || !l) return false; const a = e.getBoundingClientRect(), b = l.getBoundingClientRect(); return a.bottom <= b.bottom + 1 && a.top >= b.top - 1; });
  await P.shot('feed-ask-first-also');
  ok('a swipe in the opened list brings the last reachable line into view', lastIn);
  const missed = await P.page.evaluate(() => (Scattering.Game._miss || []).filter(x => /of traffic|AUDIENCE TRIAL/.test(x.text)).map(x => ({ t: x.text.slice(0, 40), dropped: !!x.dropped, more: !!x.more, listed: x.listed })));
  ok('no must-show line marked dropped', missed.length === 8 && missed.every(x => !x.dropped && x.listed === 'dawn'), missed);
  ok('one screen with the list open: the page does not scroll', await P.page.evaluate(() => document.documentElement.scrollHeight <= innerHeight));
};
