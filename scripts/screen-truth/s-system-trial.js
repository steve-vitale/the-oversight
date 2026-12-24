'use strict';
// The System's trial on the phone (lead 2026-12-24): "Pick one" now has a
// card to pick on: three trials with their cost, or turn it down.
// PREPARED: the day-22-27 offer (scheduled when the System arrives, day 7)
// is put on tonight's list of timed events. The rest is real: the fire, Sleep, endDay fires the offer,
// and the beat opens after the night (challengePump after sleep).
const { SCENES } = require('../screen-truth-check');
const offer = async (P) => {
  await P.tap('[data-pl="stay"]'); await P.sheets();
  await P.page.waitForSelector('.pl-evening', { timeout: 8000 }).catch(() => {});
  await P.tap('[data-pl="fire"]'); await P.sheets();
  await P.prep((G) => { const s = G.state.scholar; s.timedEvents = s.timedEvents || []; let ev = s.timedEvents.find(e => e.id === 'trial_offer'); if (!ev) { ev = { id: 'trial_offer', type: 'challenge' }; s.timedEvents.push(ev); } ev.day = s.day; ev.done = false; });
  await P.tap('[data-pl="sleep"]'); await P.page.waitForTimeout(1500); await P.sheets();
  return P.page.evaluate(() => ((Scattering.Game.state.scholar.trialOffer || {}).options || []).map(o => o.label));
};
const card = (P) => P.page.evaluate(() => [...document.querySelectorAll('[data-pl-contest]')].filter(b => b.getClientRects().length).map(b => b.textContent.replace(/\s+/g, ' ').trim()));

SCENES['trial-turn-down'] = async (P, ok) => {
  const labels = await offer(P);
  const btns = await card(P);
  ok('the card shows the three trials, each with its cost (the morning, about six hours), and Turn it down', btns.length === 4 && labels.every((l, i) => btns[i].indexOf(l) === 0 && /the morning, about six hours · −250 kcal/.test(btns[i])) && /^Turn it down.*costs nothing/.test(btns[3]), btns);
  const said = await P.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  ok('the card says Haven\'s food in nights before the choice', /Pick one, or turn it down\. Haven has food for (under a night|1 night|\d+ nights)\./.test(said), said.slice(0, 300));
  ok('the whole card fits the phone screen', await P.page.evaluate(() => [...document.querySelectorAll('[data-pl-contest]')].every(b => { const r = b.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })));
  await P.shot('trial-card');
  const k0 = await P.page.evaluate(() => Scattering.Game.state.scholar.kcal);
  await P.tap('[data-pl-contest="3"]'); await P.sheets();
  const after = await P.page.evaluate(() => ({ offer: Scattering.Game.state.scholar.trialOffer, kcal: Scattering.Game.state.scholar.kcal, card: !!document.querySelector('[data-pl-contest]'), body: document.body.innerText.replace(/\s+/g, ' ').slice(0, 400) }));
  ok('turned down: the card is gone, the offer answered, no food spent', !after.card && !after.offer && after.kcal === k0, after);
  const lead = await P.page.evaluate(() => { const l = document.querySelector('.pl-cast-strip .pl-cast-line'); return l ? l.textContent : ''; });
  ok('turned down: the strip leads with it', /Declined\. On camera/.test(lead), lead);
  await P.shot('trial-turned-down');
};

SCENES['trial-take'] = async (P, ok) => {
  const labels = await offer(P);
  const k0 = await P.page.evaluate(() => Scattering.Game.state.scholar.kcal);
  await P.tap('[data-pl-contest="0"]'); await P.sheets();
  const after = await P.page.evaluate(() => ({ offer: Scattering.Game.state.scholar.trialOffer, kcal: Scattering.Game.state.scholar.kcal, card: !!document.querySelector('[data-pl-contest]'), body: document.body.innerText.replace(/\s+/g, ' ').slice(0, 500) }));
  ok('taken: the trial ran and was paid for, and the card is gone', !after.card && !after.offer && k0 - after.kcal >= 250, { k0, after, labels });
  const lead = await P.page.evaluate(() => { const l = document.querySelector('.pl-cast-strip .pl-cast-line'); return l ? l.textContent : ''; });
  ok('taken: the strip leads with how the trial went', /TRIUMPH|successful failure|BEAUTIFULLY|endure it hurt|burn it|restart the argument|feasts tonight|replicates your meal|trust \+5|another 100 kcal|cost you: −10 health/.test(lead), lead);
  await P.shot('trial-taken');
};
