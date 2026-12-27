#!/usr/bin/env node
'use strict';
// A strike lands or misses from causes you can read, not a roll (w13
// 2026-12-26; Steve 2026-12-17: "Very few things dice-driven."; the bands are
// the lead's decision). encounters.js encStrike/encStrikeRead/encStrikeBand,
// food.js preyReaction's flinch line. Proves on the real engine:
//   - odds that clearly favour you are a clean shot: it always lands;
//   - odds that clearly don't are a sure miss: it never lands, and the chip
//     names why (it will hear you first, the wrong tool, beyond you yet);
//   - only the balanced middle is a hard shot, decided by a per-species tally,
//     the same whatever the dice;
//   - an animal alert past the flinch line bolts at your move; one below it
//     never does, whatever the dice;
//   - reading the strike for the chip changes nothing;
//   - the chip says it before you act, in words with no numbers.
// Usage: node scripts/godpath/test-hunt-read.js [seed]
const K = require('./lib'), T = K.reporter('hunt-read');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 7;

(async () => {
  const G = await K.load({ seed });
  K.newRun(G);
  const s = G.state.scholar;
  G.genDetail = () => Array.from({ length: 9 }, () => Array(9).fill('grass'));
  const said = [];
  for (const fn of ['say', 'feedback']) { const o = G[fn]; G[fn] = function (m) { said.push(String(m)); return o.apply(this, arguments); }; }
  // The behavior hooks (a rat snake pours away, a flock scatters) are their own reactions; set them aside.
  const sr = G.encStrikeReact;
  G.encStrikeReact = function (a) { return G.preyReaction(a); };
  s.huntXPSeeded = true; s.huntXP = 0; s.abilities = []; s.backgroundAbilities = [];
  // Every strike teaches Tracker, and its level moves both the odds and the flinch; hold it at none
  // so each check reads one state.
  const al = G.abilityLevel; G.abilityLevel = function (id) { return id === 'tracker' ? 0 : al.apply(this, arguments); };
  const put = (id, o, you) => {
    s.huntXP = 0; // practice from earlier strikes in this test would move the odds
    s.health = 100; s.kcal = 2400; s.mx = (you || [4, 4])[0]; s.my = (you || [4, 4])[1];
    s.animal = Object.assign({ id, mx: 5, my: 4, aware: 0, stamina: 2, pstate: 'graze', edgeTurns: 0, hunger: 40, turns: 3, wild: true }, o || {});
    said.length = 0;
    return s.animal;
  };
  const withDice = (d, f) => { const mr = Math.random; Math.random = () => d; try { return f(); } finally { Math.random = mr; } };
  // A kill is a carcass landed (an animal that left also clears s.animal).
  let landed = 0; const lk = G.landKill; G.landKill = function () { landed++; return lk.apply(this, arguments); };
  const strike = (id, o, dice) => { put(id, o); const l0 = landed; withDice(dice == null ? 0.5 : dice, () => G.huntAnimal()); return { killed: landed > l0, text: said.join(' ') }; };
  const readStrike = () => (G.encStrikeRead ? G.encStrikeRead() : null);
  const band = (id, o) => { put(id, o); return (G.encStrikeBand && G.encStrikeBand(readStrike())) || {}; };
  const clearTally = () => { if (G.state.causeTally) delete G.state.causeTally.hunt; };
  // Set the species' tally: an empty one would miss a clean shot, a full one would land a sure miss,
  // if the band ever fell through to the tally.
  const setTally = (id, v) => { G.state.causeTally = G.state.causeTally || {}; (G.state.causeTally.hunt = G.state.causeTally.hunt || {})[id] = v; };

  T.section('a clean shot');
  const easy = band('box_turtle', { aware: 0 });
  T.ok('an easy animal, unaware, at hand: a clean shot', easy.kind === 'clean' && easy.word === 'a clean shot', JSON.stringify(easy));
  const easyHits = [0, 0.999].map(d => { setTally('box_turtle', 0); return strike('box_turtle', { aware: 0 }, d).killed; });
  T.ok('a clean shot lands whatever the dice', easyHits.every(Boolean), JSON.stringify(easyHits));

  T.section('a sure miss');
  const wrong = band('american_woodcock', { aware: 0 });
  T.ok('a hard bird barehanded: a sure miss, the wrong tool', wrong.kind === 'miss' && wrong.word === 'the wrong tool for it', JSON.stringify(wrong));
  const wrongHits = [0, 0.999].map(d => { setTally('american_woodcock', 0.9999); return strike('american_woodcock', { aware: 0 }, d).killed; });
  T.ok('a sure miss never lands, whatever the dice', wrongHits.every(k => !k), JSON.stringify(wrongHits));
  const alert = band('box_turtle', { aware: 0.95 });
  T.ok('an animal that knows you are there: it bolts at your move', alert.kind === 'miss' && /bolt at your move/.test(alert.word), JSON.stringify(alert));

  T.section('a hard shot: the balanced middle, by tally');
  const mid = band('nine_banded_armadillo', { aware: 0 });
  T.ok('a medium animal barehanded: a hard shot', mid.kind === 'hard' && mid.word === 'a hard shot', JSON.stringify(mid));
  const odds = (readStrike() || { chance: 0.4 }).chance;
  // What a kill teaches (codex depth, knowledge, practice) moves later odds; put the learner back
  // before each strike so only the tally carries over.
  const keep = JSON.stringify({ s, codex: G.state.codex || null });
  const reset = () => { const k = JSON.parse(keep); for (const key of Object.keys(s)) if (!(key in k.s)) delete s[key]; Object.assign(s, k.s); G.state.codex = k.codex; };
  const seq = (d) => { clearTally(); const out = []; for (let i = 0; i < 4; i++) { reset(); out.push(strike('nine_banded_armadillo', { aware: 0 }, d).killed ? 1 : 0); } reset(); return out.join(''); };
  const a0 = seq(0), a1 = seq(0.999);
  T.ok('the same strikes land in the same order whatever the dice', a0 === a1, a0 + ' vs ' + a1);
  T.ok('over the run they land about as often as the odds say', Math.abs(a0.split('').filter(c => c === '1').length / 4 - odds) <= 0.25 + 1e-9, a0 + ' odds ' + odds.toFixed(2));

  T.section('the flinch line');
  const jumpy = [0, 0.999].map(d => { clearTally(); put('cottontail_rabbit', { aware: 0.88 }); return withDice(d, () => G.preyReaction(Object.assign({}, s.animal), true)); });
  T.ok('alert past the line: it bolts, whatever the dice', jumpy.every(Boolean), JSON.stringify(jumpy));
  const calm = [0, 0.999].map(d => { put('cottontail_rabbit', { aware: 0.2 }); return withDice(d, () => G.preyReaction(Object.assign({}, s.animal), true)); });
  T.ok('calm below the line: it never bolts, whatever the dice', calm.every(b => !b), JSON.stringify(calm));
  // The live strike asks the same line (the dry read above could agree while the strike still rolled).
  const live = (aware) => [0, 0.999].map(d => { put('cottontail_rabbit', { aware }); return !!withDice(d, () => G.preyReaction(Object.assign({}, s.animal))); });
  const liveJumpy = live(0.88), liveCalm = live(0.2);
  T.ok('at the strike itself: alert bolts and calm holds, whatever the dice', liveJumpy.every(Boolean) && liveCalm.every(b => !b), JSON.stringify([liveJumpy, liveCalm]));

  T.section('the read changes nothing');
  put('nine_banded_armadillo', { aware: 0.3 });
  s.cleanShotReady = true; delete s.huntXPSeeded;
  const before = JSON.stringify([s, G.state.causeTally || null]);
  const r = readStrike();
  const after = JSON.stringify([s, G.state.causeTally || null]);
  T.ok('reading the strike leaves the bearer, the animal and the tally as they were', before === after && r && r.chance > 0, r && r.chance);
  s.huntXPSeeded = true; s.cleanShotReady = false;

  T.section('the chip says it first');
  const chip = (id, o) => { put(id, o); const fr = G.fieldRead(); return (fr.animal && fr.animal.shot) || ''; };
  const c1 = chip('box_turtle', { aware: 0 }), c2 = chip('nine_banded_armadillo', { aware: 0 }), c3 = chip('american_woodcock', { aware: 0 });
  T.ok('the chip says a clean shot', c1 === 'a clean shot', c1);
  T.ok('the chip says a hard shot', c2 === 'a hard shot', c2);
  T.ok('the chip names why a strike cannot land', c3 === 'the wrong tool for it', c3);
  const far = (() => { put('box_turtle', { aware: 0, mx: 8, my: 8 }, [0, 0]); const fr = G.fieldRead(); return (fr.animal && fr.animal.shot) || ''; })();
  T.ok('out of reach, the chip says nothing about the shot', far === '', far);
  T.ok('no numbers in any of it', [c1, c2, c3].every(w => !/\d/.test(w)), [c1, c2, c3].join(' | '));

  G.encStrikeReact = sr;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
