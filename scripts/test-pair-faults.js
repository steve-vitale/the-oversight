#!/usr/bin/env node
// The pairs the pair count found held but doing nothing (w13 2026-12-25,
// evidence/2026-12-25/pair-count): each now changes the thing it names, for
// whoever holds it, read through the one resident reader (villager-magic.js
// magicTarget) the bearer's own numbers use. Steve: "Villagers and players
// should get the same XP, when in doubt we treat them the same way."
// Every check has its control: the same scene without the pair.
//
// Scenes marked PREPARED set up a state play does not reach today (a pair
// held without one of its own gifts, a disease the village table does not
// carry); they prove the reader, not that it changes a run.
'use strict';
const K = require('./godpath/lib.js');

(async () => {
  const T = K.reporter('pair-faults');
  const G = await K.load({ seed: 77611 });
  const resident = (gifts, pairs) => {
    K.newRun(G);
    const v = G.state.village;
    const vid = v.roster.find(id => id !== G.villagerId);
    v.npcAbilities = { [vid]: gifts.slice() };
    v.npcSynergies = { [vid]: (pairs || []).slice() };
    return vid;
  };
  const withRandom = (r, fn) => { const R = Math.random; Math.random = () => r; try { return fn(); } finally { Math.random = R; } };

  T.section('Clean Plate: a resident\'s gut reads the pair as the bearer\'s does');
  {
    const dose = (pairs) => {
      const vid = resident(['iron_stomach'], pairs);
      const doses = [], E = G.exposeBody;
      G.exposeBody = function (who, route, d) { if (who === vid && route === 'gut') doses.push(d); return false; };
      try { G.villagerFoodPoisoning(G.state.village, vid, { raw: [{ p: 0.2, name: 'raw meat' }] }); }
      finally { G.exposeBody = E; }
      return doses[0];
    };
    const on = dose(['clean_plate']), off = dose([]);
    T.ok('the raw meal doses an iron-stomach gut with the card\'s own quarter', Math.abs(off - 0.05) < 1e-9, off);
    // C37 (2026-12-28): a combination works at its family's strength, so the
    // card's x0.5 is x0.5 to the power of that strength (engine/modifiers.js).
    const kCP = globalThis.Scattering.modifiers.combinationStrength(G.data.synergies.find(x => x.id === 'clean_plate'));
    T.ok('with Clean Plate the dose halves again, at the food family\'s strength', Math.abs(on - 0.05 * Math.pow(0.5, kCP)) < 1e-9, { on, off, kCP });
  }

  T.section('The Long Con: a resident\'s snare catches as the bearer\'s');
  {
    const on = G.trapCatchChance(resident(['scarecrow'], ['the_long_con']));
    const off = G.trapCatchChance(resident(['scarecrow'], []));
    const kLC = globalThis.Scattering.modifiers.combinationStrength(G.data.synergies.find(x => x.id === 'the_long_con'));
    T.ok('with the pair the trap line catches half again as often, at the hunt family\'s strength (capped like the bearer\'s)', on > off && Math.abs(on - Math.min(0.95, off * Math.pow(1.5, kLC))) < 1e-9, { on, off, kLC });
  }

  // A resident in a turn-based fight, losing, with one gift on offer.
  const twin = (gift, pairs, r) => {
    const vid = resident([gift], pairs);
    G.state.village.party = [vid];
    const m = K.fight(G, 'hushwolf', { px: 3, py: 4, mx: 5, my: 4, party: true });
    const f = G.tbfight, vf = f.fighters.find(x => x.villagerId === vid);
    vf.hp = Math.floor(vf.maxHp * 0.3); vf.mx = 4; vf.my = 4;
    vf._warCried = false; vf._vStared = false; vf._vWalkedIn = false;
    const foes = f.fighters.filter(x => x.kind === 'monster');
    for (const x of foes) { x.alive = true; x.fled = false; x.stunned = 0; x.statuses = []; x.fearless = false; }
    const r0 = withRandom(r, () => G.tbVillagerAbilityCast(vf));
    return { cast: r0, stunned: foes.some(x => (x.statuses || []).some(s => s && s.id === 'stun')), fled: foes.some(x => !!x.fled) };
  };

  T.section('Fear Itself: a resident\'s war cry and stare break the foe\'s nerve');
  {
    const on = twin('war_cry', ['fear_itself'], 0.7), off = twin('war_cry', [], 0.7);
    T.ok('war cry: the same courage roll staggers the foe with the pair', on.cast && on.stunned, on);
    T.ok('control: without it the foe holds its nerve', off.cast && !off.stunned, off);
    const son = twin('intimidating_presence', ['fear_itself'], 0.7), soff = twin('intimidating_presence', [], 0.7);
    T.ok('stare down: the same look backs the foe off with the pair', son.cast && son.fled, JSON.stringify(son));
    T.ok('control: without it the foe meets the stare', soff.cast && !soff.fled, soff);
  }

  T.section('Rooms Go Quiet: a resident\'s Walk In carries the pair\'s resolve');
  {
    const on = twin('peacemaker', ['rooms_go_quiet'], 0.4), off = twin('peacemaker', [], 0.4);
    T.ok('with the pair the foe stands down (35% + twice the resolve)', on.cast && on.fled, on);
    T.ok('control: without it the same walk in goes wrong', off.cast && !off.fled, off);
  }

  T.section('Fever\'s End: a resident healer ends what their hands can touch (PREPARED)');
  {
    const cure = (pairs) => {
      const vid = resident(['field_medicine'], pairs);
      const v = G.state.village;
      const pid = v.roster.find(id => id !== G.villagerId && id !== vid);
      v.sick = { [pid]: { name: 'gut rot', daysLeft: 4, severity: 2 } };
      const st = G.stashState && G.stashState(); if (st) st.medicine = [];
      const tele = K.teleEvents(G, 'pair_payoff').length;
      const ok = !!G.medicDutyCureAttempt(vid, pid, id => G.displayName(id));
      return { ok, gone: !v.sick[pid], told: K.teleEvents(G, 'pair_payoff').length - tele };
    };
    const on = cure(['fevers_end']), off = cure([]);
    T.ok('field medicine only eases gut rot; with the pair the healer cures it, and it is counted', on.ok && on.gone && on.told === 1, on);
    T.ok('control: without the pair the same hands only ease it', !off.ok && !off.gone && off.told === 0, off);
    K.newRun(G);
    G.state.scholar.activeSynergies = ['fevers_end'];
    T.ok('the bearer reads the same number', G.magicTarget('player', 'healing.true_cure', 0) > 0);
    G.state.scholar.activeSynergies = [];
    G.state.scholar.synergies = ['fevers_end'];
    T.ok('control: a pair once found but not awake ends nothing', !(G.magicTarget('player', 'healing.true_cure', 0) > 0));
  }

  T.section('Stand Together: the pair awake now, not once found');
  {
    K.newRun(G);
    const s = G.state.scholar;
    s.synergies = ['stand_together']; s.activeSynergies = [];
    T.ok('found but asleep: the village bond grows at its usual rate', G.villageBondGrowth() === 2, G.villageBondGrowth());
    s.activeSynergies = ['stand_together'];
    T.ok('awake in the bearer: it grows twice as fast', G.villageBondGrowth() === 4, G.villageBondGrowth());
    s.synergies = []; s.activeSynergies = [];
    resident(['draw_fire', 'shield_wall'], ['stand_together']);
    T.ok('held by a living resident: the same', G.villageBondGrowth() === 4, G.villageBondGrowth());
    resident(['draw_fire', 'shield_wall'], []);
    T.ok('control: nobody holds it', G.villageBondGrowth() === 2, G.villageBondGrowth());
  }

  T.section('Paid to Leave: the foe its holder frightens with a war cry backs off');
  {
    const cry = (withPair) => {
      K.newRun(G);
      K.giveAbility(G, 'war_cry', { force: true });
      K.giveAbility(G, 'bribe', { force: true });
      const s = G.state.scholar;
      s.synergies = withPair ? ['paid_to_leave'] : [];
      G.recomputeActiveSynergies();
      if (!withPair) s.activeSynergies = (s.activeSynergies || []).filter(x => x !== 'paid_to_leave');
      const v = G.state.village;
      v.party = [v.roster.find(id => id !== G.villagerId)];
      K.fight(G, 'hushwolf', { px: 3, py: 4, mx: 5, my: 4, party: true });
      const foes = G.tbfight.fighters.filter(x => x.kind === 'monster' && x.alive && !x.fled);
      for (const x of foes) { x.fearless = false; x.mdef = Object.assign({}, x.mdef, { fearless: false, aggression: 'aggressive' }); }
      // A clear lane: where the pack and the party land is random, and a foe
      // with someone or a tree behind it rightly stops short. One foe, two
      // squares off, on the first row where the two squares behind it are open.
      foes.splice(1).forEach(x => { x.fled = true; });
      const p = G.tbfight.fighters.find(x => x.key === 'p'), foe = foes[0];
      const free = (x, y) => G.tbCanOccupy(foe, x, y) && !G.tbfight.fighters.some(o => o !== foe && o !== p && o.alive && !o.fled && o.mx === x && o.my === y);
      let lane = null;
      for (let y = 0; y <= G.tbGridMax() && !lane; y++) for (let x = 0; x + 4 <= G.tbGridMax() && !lane; x++) if ([0, 1, 2, 3, 4].every(k => free(x + k, y) || (p.my === y && p.mx === x + k))) lane = [x, y];
      T.ok('the board has a clear lane to try it on', !!lane);
      if (lane) { p.mx = lane[0]; p.my = lane[1]; foe.mx = lane[0] + 2; foe.my = lane[1]; }
      const at0 = foes.map(x => [x.mx, x.my]);
      withRandom(0.01, () => G.tbPlayerWarCry());
      const moved = foes.map((x, i) => Math.max(Math.abs(x.mx - at0[i][0]), Math.abs(x.my - at0[i][1])));
      return { active: (s.activeSynergies || []).includes('paid_to_leave'), stunned: foes.length > 0 && foes.every(x => (x.statuses || []).some(t => t && t.id === 'stun')), moved: Math.max(0, ...moved), foes: foes.length };
    };
    const on = cry(true), off = cry(false);
    T.ok('the pair is awake', on.active, on);
    T.ok("the war cry staggers the foe and the pair sends it two tiles back", on.stunned && on.moved === 2, JSON.stringify(on));
    T.ok('control: without the pair it is staggered where it stands', off.stunned && off.moved === 0 && !off.active, JSON.stringify(off));
  }

  T.section('Refuses Death and Undying Fury are counted when they change a death');
  {
    K.newRun(G);
    K.giveAbility(G, 'second_wind', { force: true });
    K.giveAbility(G, 'rage', { force: true });
    K.giveAbility(G, 'phoenix_clause', { force: true });
    const s = G.state.scholar;
    s.synergies = ['refuses_death', 'undying_fury'];
    G.recomputeActiveSynergies();
    const told = () => K.teleEvents(G, 'pair_payoff').map(e => e.id);
    s.rageActive = { rounds: 2 };
    s.health = 0; const a = G.maybeCheatDeath('combat');
    T.ok('the first second wind mid-rage stands the bearer up whole, and Undying Fury is counted', a && s.health === G.maxHealth() && told().join() === 'undying_fury', { a, hp: s.health, told: told() });
    s.rageActive = null;
    s.health = 0; const b = G.maybeCheatDeath('combat');
    T.ok('the second in a day happens only with Refuses Death, and it is counted', b && s.health === 1 && told().join() === 'undying_fury,refuses_death', JSON.stringify({ b, hp: s.health, told: told() }));
    K.newRun(G);
    K.giveAbility(G, 'second_wind', { force: true });
    G.state.scholar.health = 0; G.maybeCheatDeath('combat');
    G.state.scholar.health = 0; const c = G.maybeCheatDeath('combat');
    T.ok('control: without the pairs, one a day and nothing counted', !c && told().length === 0, { c, told: told() });
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
