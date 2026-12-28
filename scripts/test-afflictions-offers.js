#!/usr/bin/env node
// test-afflictions-offers.js — the classic affliction panel's care reaches the
// play loop (lane fights, 2026-12-28). app.js renderAfflictionsSection offered
// examine, treat, folk remedies, medicine, tick removal and villager care; the
// play loop's pack shows the same offers from Game.afflictionOffers() and runs
// them through Game.afflictionDo(), the panel's own calls.
//
//   node scripts/test-afflictions-offers.js
//   node scripts/test-afflictions-offers.js --control   # offers nothing: must fail
'use strict';
const K = require('./godpath/lib');
const CONTROL = process.argv.includes('--control');

(async () => {
  const T = K.reporter('afflictions-offers' + (CONTROL ? ' (control)' : ''));
  const Game = await K.load({ seed: 9101 });
  K.newRun(Game);
  if (CONTROL) Game.afflictionOffers = () => ({ rows: [] });
  const s = Game.state.scholar, keys = () => [].concat(...Game.afflictionOffers().rows.map(r => r.acts.map(a => a.key)));
  T.ok('well, nothing is offered', Game.afflictionOffers().rows.length === 0 || CONTROL);
  const ST = (Game.data.statusEffects || {}).statuses || [];
  const dz = (Array.isArray(ST) ? ST.map(e => e.id) : Object.keys(ST)).find(id => id !== 'tick_attached' && id !== 'disease' && Game.seIsDisease(id) && (Game.seDef(id) || {}).pool === 'mundane');
  Game.applyStatus('scholar', dz, { force: true, chance: 1 });
  const sickRow = Game.afflictionOffers().rows.find(r => r.who === 'you' && !r.alien && r.label !== 'Tick attached');
  T.ok(`a sickness (${dz}) is a row with the folk remedies anyone can try`, !!sickRow && ['folk:rest', 'folk:fluids', 'folk:tea', 'folk:fast'].every(k => keys().includes(k)), keys());
  T.ok('unnamed, it is shown by its symptom, not its name', sickRow && (Game.isDiagnosed('scholar', dz) || !new RegExp((Game.seDef(dz) || {}).name || '^$', 'i').test(sickRow.label)), sickRow && sickRow.label);
  s.inventory.push({ itemId: 'antibiotics', name: 'Antibiotics', medType: 'antibiotic', doses: 2, units: 1 });
  T.ok('a dosed medicine you carry is offered', keys().includes('med:antibiotic'));
  K.giveAbility(Game, 'field_medicine', { force: true });
  T.ok('a healing ability you hold is offered as a treatment', keys().includes('treat:field_medicine'));
  const r1 = Game.afflictionDo('folk:rest');
  T.ok('a folk remedy runs', r1.ok);
  Game.applyStatus('scholar', 'tick_attached', { force: true, chance: 1 });
  T.ok('an attached tick can be removed', keys().includes('removetick'));
  Game.afflictionDo('removetick');
  T.ok('removing it takes it off', !Game.hasStatus('scholar', 'tick_attached'));
  const vid = (Game.state.village.roster || []).find(x => x !== Game.villagerId) || (Game.state.village.roster || [])[0];
  Game.state.village.sick = Object.assign(Game.state.village.sick || {}, { [vid]: {} });
  T.ok('a sick villager can be tended', keys().includes('vtend:' + vid));
  T.ok('what is not offered is not run', !Game.afflictionDo('vtend:nobody').ok);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
