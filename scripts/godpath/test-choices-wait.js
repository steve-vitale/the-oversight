#!/usr/bin/env node
// A gift's choice at its bottom is for good, so it is never lost: gifts that
// get there while another waits stand in line, oldest first, through a save,
// a "Not yet", a gift let go, a successor and an older save that lost one.
// Usage: node scripts/godpath/test-choices-wait.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('choices-wait');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 9;
const blobs = new Map(); globalThis.localStorage = { get length() { return blobs.size; }, key: i => [...blobs.keys()][i] ?? null, getItem: k => blobs.get(k) ?? null, setItem: (k, v) => blobs.set(k, String(v)), removeItem: k => blobs.delete(k) };
(async () => {
  const G = await K.load({ seed }); let s, h;
  const gift = (id, level) => ({ id, name: G.data.abilities.find(a => a.id === id).name, level, xp: 0 });
  const start = (...ids) => { K.newRun(G); K.openSlots(G, 6); s = G.state.scholar; s.abilities = ids.map(id => gift(id, 2)); s.pendingEvolution = null; s.evolutionChoices = null; };
  const grow = id => G.gainAbilityXP(id, 12); // the use that takes it down
  const said = fn => { h = K.captureSays(G); try { fn(); } finally { h.restore(); } return h.join(' | '); };
  const line = () => G.evolutionsWaiting().map(a => a.id).join();
  const pick = () => said(() => G.chooseEvolution(s.evolutionChoices[0].id));

  start('rain_dancer', 'photosynthesis', 'war_cry');
  grow('photosynthesis'); const told = said(() => grow('war_cry')); grow('rain_dancer');
  T.ok('the first to get there stays open, the rest stand behind it', s.pendingEvolution === 'photosynthesis' && line() === 'photosynthesis,war_cry,rain_dancer', [s.pendingEvolution, line()].join(' / '));
  T.ok('and the bearer is told it waits', /waits its turn behind Photosynthesis/.test(told), told);
  T.ok('the choices shown are that gift\'s own', s.evolutionChoices.every(c => G.evolutionChoicesFor('photosynthesis').some(e => e.id === c.id)));
  const next = pick();
  T.ok('one answered, the next oldest comes up and is said once', s.pendingEvolution === 'war_cry' && /War Cry has been waiting/.test(next) && s.evolutionChoices[0].family === 'combat', next);

  T.ok('it is told, not put under the same finger', s.evolutionDeferred === true);

  const later = said(() => G.chooseEvolution('defer'));
  T.ok('not yet: it steps behind the others and is still owed', s.pendingEvolution === 'rain_dancer' && line() === 'rain_dancer,war_cry' && /Not yet\. War Cry waits/.test(later), [line(), later].join(' / '));
  G.chooseEvolution('defer'); T.ok('and round to it again', s.pendingEvolution === 'war_cry');
  pick(); pick(); T.ok('all answered, none waits', !s.pendingEvolution && !s.evolutionChoices && !line() && s.abilities.every(a => a.evolution), line());

  start('photosynthesis'); s.evolutionDeferred = true; grow('photosynthesis'); T.ok('a new one with none waiting opens by itself', s.evolutionDeferred === false); const alone = said(() => G.chooseEvolution('defer'));
  T.ok('one alone: not yet leaves it open where it was', s.pendingEvolution === 'photosynthesis' && s.evolutionChoices.length === 2 && alone.split('|').length === 1, alone);
  T.ok('and a quiet dawn does not bring it up again', said(() => G.settleGifts('player', 3000, 2000)).indexOf('hotosynthesis') < 0 && s.pendingEvolution === 'photosynthesis');

  // through a real save; and one written before the line, its first choice replaced
  const reload = () => { G.save(); const was = s, ok = G.load(G.state.runKey); s = G.state.scholar; if (ok === false || s === was) throw Error('the save did not come back'); };
  start('photosynthesis', 'war_cry'); grow('photosynthesis'); grow('war_cry'); reload();
  T.ok('a save keeps the line', s.pendingEvolution === 'photosynthesis' && line() === 'photosynthesis,war_cry', line());
  for (const a of s.abilities) delete a.ripe; delete s.ripeCount;
  s.pendingEvolution = 'war_cry'; s.evolutionChoices = G.evolutionChoicesFor('war_cry').map(c => ({ id: c.id, name: c.name, verb: 'old words' })); reload();
  T.ok('an older save: the lost one is owed again, the open one stays open in today\'s words', s.pendingEvolution === 'war_cry' && line() === 'photosynthesis,war_cry' && s.evolutionChoices.every(c => c.verb !== 'old words'), [s.pendingEvolution, line()].join(' / '));
  pick(); T.ok('and comes up when that is answered', s.pendingEvolution === 'photosynthesis');
  start('photosynthesis', 'war_cry'); for (const a of s.abilities) a.level = 3; reload();
  T.ok('an older save with nothing open: the choice is offered on load', s.pendingEvolution === 'photosynthesis');

  // let go of: its choice goes with it, not the next one's
  start('photosynthesis', 'war_cry'); grow('photosynthesis'); grow('war_cry');
  s.abilities = s.abilities.filter(a => a.id !== 'photosynthesis'); G.settleGifts('player', 3000, 2000);
  T.ok('a gift that is gone gives up its place', s.pendingEvolution === 'war_cry' && line() === 'war_cry', line());
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
