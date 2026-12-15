#!/usr/bin/env node
'use strict';
const K = require('./lib'), T = K.reporter('deed-hint');
(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) }); K.newRun(G);
  G.state.systemArrived = true;
  const s = G.state.scholar; s.day = 85;
  const source = K.readSrc('src/js/app.js');
  const actual = source.match(/  function renderTracksSection\(\) \{[\s\S]*?\r?\n  \}/)?.[0];
  if (!actual) throw new Error('actual Tracks renderer missing');
  const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const render = () => Function('Game', 'esc', actual + '\nreturn renderTracksSection();')(G, esc);
  T.ok('unnamed build reveals no deity objective', !render().includes('data-godpath-deed'));
  s.abilities = ['second_wind', 'survivor', 'symbiote', 'back_from_the_brink'].map(id => ({ id, level: 1 }));
  G.recognizeClass('player');
  // THE BUILD IS THE GATE (Steve 2026-11-17: deeds "Probably don't need them
  // if too complicating"): live, the objective is the synergies still to find.
  s.synergies = []; G.recomputeActiveSynergies();
  // DESIGN CHANGE ON PURPOSE (Steve 2026-12-14, "growth is felt, not
  // named" / "Yes probably stop showing that"): the You sheet never shows
  // the class or the objective. The engine reader still computes it.
  T.ok('live: the objective is the path synergies still to find (0/2)', /find 2 more synergies that use this path's abilities \(0\/2\)/.test(G.godpathDeedHint('player')), G.godpathDeedHint('player'));
  T.ok('the You sheet shows neither the objective nor the class', !render().includes(G.godpathDeedHint('player')) && !render().includes(G.classLine('player')) && !/\d+\/\d+/.test(render()));
  T.ok('live: no deed text is shown', !render().includes(G.data.godpaths.paths.survivalist.god.deed.hint));
  // DESIGN CHANGE ON PURPOSE: the checks below prove the deed-gated mode,
  // still a data switch (rules.capstone.deedGates).
  K.deedGates(G, true);
  T.ok('known class computes the actual authored objective without naming unknown abilities', G.godpathDeedHint('player').includes(G.data.godpaths.paths.survivalist.god.deed.hint) && !G.godpathDeedHint('player').includes('Ember Heart'));
  T.ok('deed-gated: the objective stays off the You sheet', !render().includes(G.data.godpaths.paths.survivalist.god.deed.hint));
  G.hurtVillager(G.villagerId, 999, 'contest');
  T.ok('real refusal updates the progress to the remaining dawn', G.godpathDeedHint('player').includes('You refused death. Live to see another dawn.'));
  s.day++;
  T.ok('completed deed still distinguishes the remaining build/day gates', G.godpathDeedHint('player').includes('Deed fulfilled. Your build and the day still matter.'));
  const deed = G.data.godpaths.paths.survivalist.god.deed;
  const hint = deed.hint; deed.hint = '<img src=x onerror=bad()> & "deed"';
  delete G.state.village.godpathDeeds;
  T.ok('authored objective content never reaches the You sheet', !render().includes('img src=x') && !render().includes('&lt;img'));
  deed.hint = hint;
  s.godhood = { active: ['unkillable'], recognized: { unkillable: 84 } };
  T.ok('old recognized gods show no retroactive unfinished objective', !render().includes('data-godpath-deed'));
  T.done();
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
