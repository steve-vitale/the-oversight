#!/usr/bin/env node
// test-crowd-favorite-villager.js — Crowd Favorite for a villager (Steve
// 2026-12-28, question UI: "A villager's audience is the people who know and
// watch them."). On the real engine (buildarounds.js socialMult / crowdOf,
// godpath.js VERBS.broadcast and the villager's Cheese Wheel kit, through
// tbVillagerAbility):
//   a villager's crowd is the people at Haven with a warm tie to them; a
//   stranger with no tie and someone away do not count;
//   one formula for both: 1 + crowd / (10 / assemblyMult);
//   without Crowd Favorite there is no crowd multiplier;
//   their Live Broadcast emboldens allies longer with Haven watching, and
//   their Cheese Wheel says Haven is watching and hits harder than the
//   same throw with nobody watching;
//   the bearer's crowd is still their fans.
//   node scripts/godpath/test-crowd-favorite-villager.js
//   node scripts/godpath/test-crowd-favorite-villager.js --control   # the old bearer-only rule: must fail
'use strict';
const K = require('./lib');
const CONTROL = process.argv.includes('--control');

(async () => {
  const T = K.reporter('crowd-favorite-villager' + (CONTROL ? ' (control)' : ''));
  const G = await K.load({ seed: 2814, narration: true });
  const S = globalThis.Scattering, BA = S.buildarounds;
  if (CONTROL) {
    const assemblyMult = BA.assemblyMult;
    BA.socialMult = function (game) {
      if (!game.hasAbility || !game.hasAbility('crowd_favorite')) return 1;
      return 1 + ((game.state.scholar.fans || 0)) / (10 / assemblyMult(game, 'socialite'));
    };
  }
  K.newRun(G);
  const first = JSON.stringify(G.state);
  let s, v, me, id, watchers, stranger, away;
  function fresh(theirs, watched) {
    G.over = false; G.tbfight = null; G.state = JSON.parse(first); s = G.state.scholar; v = G.state.village; me = G.villagerId;
    const adults = v.roster.filter(x => x !== me && G.npcAge(x) >= 18);
    id = adults[0]; stranger = adults[1]; away = adults[2]; watchers = adults.slice(3, 11);
    s.day = 20; s.health = 100; s.kcal = 3000; s.abilities = []; s.fans = 0;
    G.state.systemArrived = true;
    v.roster = [me, id, ...watchers, stranger, away].filter(Boolean);
    v.party = [id]; v.followers = []; v.away = away ? { [away]: { day: 19 } } : {};
    v.groups = watched ? [{ members: [id, ...watchers, away].filter(Boolean) }] : [];
    v.conflicts = []; v.bonds = {};
    v.positions = { [id]: { mx: 8, my: 8 } }; v.health = { [id]: 100 }; v.npcAbilities = { [id]: theirs.slice() };
    v.pantry = [{ name: 'Prepared stores', units: 200, kcalEach: 500, safe: true, spoilDay: 9999 }];
    G.npcNeeds(id).hunger = 0;
  }
  T.ok('a village to watch', (() => { fresh([], true); return watchers.length >= 6 && !!stranger && !!away; })());

  fresh(['crowd_favorite', 'live_broadcast', 'cheese_wheel'], true);
  const crowd = BA.crowdOf ? BA.crowdOf(G, id) : [];
  T.ok('their crowd is the people at Haven who know them', watchers.every(w => crowd.includes(w)), crowd.join(','));
  T.ok('a stranger with no tie and someone away do not count', !crowd.includes(stranger) && !crowd.includes(away) && !crowd.includes(id));
  const mult = BA.socialMult(G, id);
  const expect = 1 + crowd.length / (10 / BA.assemblyMult(G, 'socialite', id));
  T.ok('one formula: 1 + crowd / (10 / assemblyMult)', crowd.length > 0 && Math.abs(mult - expect) < 1e-9 && mult > 1, [mult, expect]);
  fresh(['live_broadcast', 'cheese_wheel'], true);
  T.ok('without Crowd Favorite, no crowd', BA.socialMult(G, id) === 1);
  fresh([], false); s.fans = 20; s.abilities = [{ id: 'crowd_favorite', name: 'crowd_favorite', level: 1, xp: 0 }];
  T.ok('the bearer\'s crowd is still their fans', BA.socialMult(G) > 1 && BA.socialMult(G) === BA.socialMult(G, me), BA.socialMult(G));

  // Live Broadcast on the board: how long the bearer is emboldened.
  function board(theirs, watched) {
    fresh(theirs, watched);
    K.fight(G, 'moderator', { party: true, px: 4, py: 4, mx: 8, my: 8 });
    const f = G.tbfight, n = f.fighters.find(x => x.villagerId === id);
    f.noFlee = true; n.mx = 0; n.my = 0;
    return { f, n, p: G.tbFighter('p'), m: f.fighters.find(x => x.kind === 'monster') };
  }
  const rally = (watched) => {
    const { n, p } = board(['crowd_favorite', 'live_broadcast'], watched);
    const ab = G.abilityDef('live_broadcast'), act = ab.actions.find(a => a.do === 'broadcast');
    p.rallyBuff = 0;
    const said = K.captureSays(G);
    S.Godpath.VERBS.broadcast(act, ab, null, n);
    said.restore();
    return { rounds: p.rallyBuff || 0, said: said.join(' ') };
  };
  const loud = rally(true), quiet = rally(false);
  T.ok('their broadcast emboldens longer with Haven watching', loud.rounds > quiet.rounds, [loud.rounds, quiet.rounds]);
  T.ok('and says Haven is watching', /Haven is watching/.test(loud.said) && !/Haven is watching/.test(quiet.said), loud.said.slice(0, 200));

  // Cheese Wheel through the villager's own turn.
  const wheel = (watched) => {
    const { f, n, m } = board(['crowd_favorite', 'cheese_wheel'], watched);
    // the fight's opening turns may already have thrown it: a fresh throw, measured
    f._gpVUses = {}; v.npcCheeseDay = {}; m.hp = m.maxHp = 400; m.alive = true;
    const said = K.captureSays(G);
    const before = m.hp, r0 = Math.random;
    Math.random = () => 0.5; // the same throw both times: only the crowd differs
    try { G.tbVillagerAbility(n); } finally { Math.random = r0; }
    said.restore();
    return { dealt: before - m.hp, said: said.join(' ') };
  };
  const w1 = wheel(true), w0 = wheel(false);
  T.ok('their Cheese Wheel flies on Haven\'s noise', /Cheese Wheel/.test(w1.said) && /Haven is watching/.test(w1.said) && !/Haven is watching/.test(w0.said), w1.said.slice(0, 200));
  const cm = (() => { fresh(['crowd_favorite', 'cheese_wheel'], true); return BA.socialMult(G, id); })();
  T.ok('and the same throw hits harder by the crowd', w0.dealt > 0 && Math.abs(w1.dealt - w0.dealt * cm) <= cm + 1 && cm > 1.2, [w1.dealt, w0.dealt, cm]);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
