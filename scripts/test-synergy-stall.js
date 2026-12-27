#!/usr/bin/env node
'use strict';
// test-synergy-stall.js: no synergy stalls (w16 2026-12-26). It used to replay one
// long run and print why attempts stop at 1 or 2, or never start with both legs
// held; it claimed nothing. The claim is the game's own rule (game.js, ABILITY
// SYNERGIES): 3 combined uses, or 3 days running, unlock it, and the first two
// tease. So every way into every synergy, held and used for three days by the means
// a player has, is found, and on its third combined use.
// The means: a leg with a button is used by it; one the game notes as you live
// (its own calls, read from the source here) is noted; a technique, skill, item or
// synergy leg is only held; one with none of these waits for the dawn.
// Usage: node scripts/test-synergy-stall.js
const fs = require('fs'), path = require('path');
const K = require('./godpath/lib'), T = K.reporter('synergy-stall');
const JS = path.join(__dirname, '../src/js');
const src = fs.readdirSync(JS).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(JS, f), 'utf8')).join('\n');
const LIVED = new Set([...src.matchAll(/(?:(?:noteAbilityUse|gainAbilityXP|noteGiftUse)\('|data-aff="treat:)([a-z_]+)['"]/g)].map(m => m[1]));
// STALLED TODAY (found by this test, reported to the lead 2026-12-26, not yet fixed):
// a passive gift with a technique, skill or item, or two synergies together. Nothing
// notes any leg, and the dawn passes over them (dawnSynergyResonance wants two bare
// gifts), so holding them does nothing, ever. Whoever mends one takes it off here.
const STALLED = ['trailblazers_promise (tech:trail_blazing + pathfinder)', 'stones_remember (tech:ruin_reading + lie_detector)', 'green_highway (tech:trail_blazing + skill:foraging + pathfinder)', 'one_person_army (unstoppable + fear_itself)', 'static_edge (pact + item:hardlight_knife)'];
(async () => {
  const G = await K.load({ seed: 20261011, mode: 'god' });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village, cx = G.state.codex, syns = G.data.synergies, ids = new Set(syns.map(x => x.id));
  const clean = { techniques: {}, skills: '{}', equipped: JSON.stringify(s.equipped || {}) }; // a skill can stand for a gift (synergyLegLevel)
  G.say = () => {}; G.sysSay = () => {};
  const button = id => { const d = G.data.abilities.find(a => a.id === id); return !!d && ((d.actions || []).length > 0 || G.activatableAbilities().some(a => (a.abilityId || a.id) === id)); };
  // hold(syn, legs): exactly these legs, nothing found yet but the synergies among them
  const hold = (syn, legs) => {
    const lvl = syn.minLevel || 1;
    s.abilities = []; s.synergies = []; s.synergyAttempts = {}; s.abilityUseLog = [];
    cx.techniques = Object.assign({}, clean.techniques); cx.skills = JSON.parse(clean.skills); s.equipped = JSON.parse(clean.equipped);
    for (const r of legs) {
      if (r.startsWith('tech:')) cx.techniques[r.slice(5)] = cx.techniques[r.slice(5)] || { known: true };
      else if (r.startsWith('skill:')) cx.skills[r.slice(6)] = Object.assign({}, cx.skills[r.slice(6)], { level: Math.max(lvl, ((cx.skills[r.slice(6)] || {}).level || 0)) });
      else if (r.startsWith('item:')) s.equipped.melee = { itemId: r.slice(5), id: r.slice(5) };
      else if (ids.has(r)) s.synergies.push(r);
      else s.abilities.push({ id: r, name: r, level: lvl, xp: 0 });
    }
  };
  // live(syn, legs, days, use) -> the day it was found, or 0. One day: each leg that can be used is, in the order the pair asks for, then the night.
  const live = (syn, legs, days, use) => {
    hold(syn, legs);
    const order = (syn.discovery_method || {}).order || [], at = r => { const i = order.findIndex(o => o === r || o === r.replace(/^(tech|skill):/, '')); return i < 0 ? 99 : i; };
    for (let d = 1; d <= days; d++) {
      s.day = v.day = 30 + d; G.dayPart = 1;
      for (const r of [...legs].sort((a, b) => at(a) - at(b))) if (!/:/.test(r) && !ids.has(r) && use(r)) G.noteAbilityUse(r, { target: 'someone' });
      if (s.synergies.includes(syn.id)) return d;
      G.dawnSynergyResonance();
      if (s.synergies.includes(syn.id)) return d;
    }
    return 0;
  };
  const means = r => button(r) || LIVED.has(r);
  const ways = syns.flatMap(syn => (syn.requires_any || [syn.requires || []]).map(legs => ({ syn, legs, name: syn.id + ' (' + legs.join(' + ') + ')' })));
  T.ok('fixture: every synergy has a way in, and says how it is found', ways.length >= syns.length && syns.length > 50 && syns.every(x => x.discovery_method && ways.some(w => w.syn === x && w.legs.length > 1)), syns.length + ' ' + ways.length);
  T.ok('fixture: the game\'s own calls are read from it', LIVED.size >= 10 && LIVED.has('leech') && LIVED.has('tracker'), [...LIVED].join());
  const count = syn => { const a = s.synergyAttempts; return a[syn.discovery_method.type === 'sustained' ? syn.id + '_days' : syn.id] || 0; };
  const found = ways.map(w => { const day = live(w.syn, w.legs, 3, means); return Object.assign({ day, uses: count(w.syn) }, w); });
  const stalled = found.filter(w => !w.day).map(w => w.name).sort();
  T.ok(`none stalls: of ${ways.length} ways in, all are found in three days but the ${STALLED.length} named above`, stalled.join() === STALLED.slice().sort().join(), 'stalled: ' + stalled.join(', '));
  T.ok('and those never start: no first stirring, nothing to go on', found.filter(w => !w.day).every(w => !w.uses), found.filter(w => !w.day).map(w => w.uses).join());
  const wrong = found.filter(w => w.day && w.uses !== 3);
  T.ok('each is found on its third combined use, no sooner and no later', !wrong.length, wrong.map(w => w.name + ' ' + w.uses).join(', '));
  const apart = ways.filter(w => w.legs.some(r => live(w.syn, w.legs.filter(x => x !== r), 4, means)) && !(w.syn.requires_any && w.syn.requires_any.length > 1));
  T.ok('control: with a leg missing, nothing is found however long it is used', !apart.length, apart.map(w => w.name).join(', '));
  T.done();
})().catch(e => { console.error(e.stack); process.exit(1); });
