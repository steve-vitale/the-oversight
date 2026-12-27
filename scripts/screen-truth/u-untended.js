'use strict';
// Someone lying hurt at Haven with nobody to tend them is a standing fact on
// the Haven's people line (w12 2026-12-25; havenLife.js havenUntended). It
// was a log line that the last-three rule pushed off on a busy day.
// PREPARED: the evening at Haven; the medic out on a trip (as the post rule
// sends them), nobody else who can tend, one resident at 45 HP at the fire.
const { SCENES } = require('../screen-truth-check');
SCENES['u-untended'] = async (P, ok) => {
  const r = await P.prep(G => {
    const v = G.state.village;
    if (G.state.journey) G.journeyEnd();
    G.dayPart = 2;
    for (const k of ['pendingBeg', 'pendingFold', 'pendingRaidDefense', 'pendingPetition', 'pendingAidOffer']) G.state[k] = null;
    G.map.px = v.px ?? 4; G.map.py = v.py ?? 4;
    const ids = (v.roster || []).filter(id => id !== G.villagerId && !(G.vpOf(id) || {}).dead);
    for (const id of ids) G.getPerson(id).formerOccupation = 'clerk';
    const medic = ids[0], hurt = ids[1];
    G.getPerson(medic).formerOccupation = 'nurse'; v.medicDuty = medic;
    v.away = v.away || {};
    for (const id of ids) if (id !== hurt && G.magicTarget && G.magicTarget(id, 'healing.amount', 100) > 100) v.away[id] = { purpose: 'forage', sinceDay: G.state.scholar.day, sincePart: 0, duration: 99 };
    v.away[medic] = { purpose: 'forage', sinceDay: G.state.scholar.day, sincePart: 0, duration: 4 };
    G.hasAbility = (h => function (id) { return /^(triage|field_medicine|herbal_remedy)$/.test(id) ? false : h.call(this, id); })(G.hasAbility);
    v.health = v.health || {}; v.health[hurt] = 45; v.sick = {};
    return { hurt, untended: G.havenUntended ? G.havenUntended() : null, ref: G.firstRef(hurt) };
  });
  await P.page.waitForTimeout(500);
  for (let i = 0; i < 6 && await P.has('.pl-ask'); i++) await P.tap('button', 'Not now');
  const line = await P.page.evaluate(() => { const l = document.querySelector('[data-pl-line="people"]'); return l ? l.innerText.replace(/\s+/g, ' ') : ''; });
  await P.shot('u-untended-line');
  ok('the people line says it, in words', /1 hurt, untended/.test(line), { line, r });
  await P.tap('[data-pl-line="people"]');
  const text = await P.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
  await P.shot('u-untended-open');
  ok('opened, it names who lies hurt and that nobody tends them', /lies hurt, and nobody at Haven is tending them/.test(text), text.slice(0, 300));
  ok('one screen: nothing scrolls', await P.page.evaluate(() => document.documentElement.scrollHeight <= innerHeight));
};
