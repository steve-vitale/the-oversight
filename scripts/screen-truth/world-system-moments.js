'use strict';
// Progression's milestones reach the play loop on the phone (world lane
// 2026-12-28, C13): the audience trial the System offers overnight is said at
// first light, where the classic log carried it; before, the play loop dropped
// it unread (systemFeed missWeight under 3).
// PREPARED: the System arrived, integration past 40 and no trial running;
// the audience's nightly encore (checkAudienceEncore, a coin) stubbed to offer
// its trial, through the engine's own offerAudienceTrial.
const { SCENES } = require('../screen-truth-check');
SCENES['world-system-moments'] = async (P, ok) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  await P.prep(G => {
    const s = G.state.scholar, pg = G.progState();
    G.state.systemArrived = true; s.integration = 50; pg.trial = null; pg.trialCd = 0;
    G.checkAudienceEncore = function () { if (!this.progState().trial) this.offerAudienceTrial('audience'); };
  });
  for (let i = 0; i < 6 && await P.has('.pl-ask'); i++) await P.tap('button', 'Not now');
  await P.tap('[data-pl="fire"]'); await P.sheets();
  ok('the night is up', await P.has('[data-pl="sleep"]'));
  await P.tap('[data-pl="sleep"]'); await P.sheets();
  await P.page.waitForSelector('[data-pl="setout"]', { timeout: 10000 }).catch(() => {});
  ok('first light is up', await P.has('[data-pl="setout"]'));
  const said = await P.page.evaluate(() => (Scattering.Game.log || []).some(e => /AUDIENCE TRIAL/.test(e.text || '')));
  ok('fixture: the System offered its trial overnight', said);
  if (await P.has('[data-pl="dawn-cast"]')) await P.tap('[data-pl="dawn-cast"]');
  await P.page.waitForTimeout(300);
  const lines = await P.page.evaluate(() => [...document.querySelectorAll('.pl-cast-line, p')].map(p => p.textContent));
  const miss = await P.page.evaluate(() => (Scattering.Game._miss || []).filter(x => /AUDIENCE TRIAL|NEURAL CREEP/.test(x.text)).map(x => ({ t: x.text.slice(0, 30), listed: x.listed, seen: x.seen, w: Scattering.Game.missWeight(x.text, x.e) })));
  const seen = lines.filter(t => /AUDIENCE TRIAL|NEURAL CREEP/.test(t));
  await P.page.evaluate(() => { const e = [...document.querySelectorAll('.pl-cast-line')].find(p => /AUDIENCE TRIAL|trial/i.test(p.textContent)); if (e) e.scrollIntoView({ block: 'center' }); });
  await P.shot('world-system-moments');
  ok('first light says what the System did overnight (its trial, the stage turning)', seen.length >= 1, { seen, miss });
  ok('one screen: nothing scrolls', await P.page.evaluate(() => document.documentElement.scrollHeight <= innerHeight));
};
