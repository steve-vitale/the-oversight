'use strict';
// A calm animal does not raise an alarm (w11 2026-12-23): the deer's sight
// line read "a deer, white tail raised in alarm" beside "Hasn't seen you".
// Its awareness is the modelled truth, so the label's alarm clause drops
// while it is calm and returns once it has noticed you or runs.
const K = require('./lib'), T = K.reporter('calm-prey-words');
(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const deer = (o) => Object.assign({ id: 'white_tailed_deer', mx: 8, my: 4, aware: 0, pstate: 'graze' }, o);
  const def = (G.data.animals || []).find(a => a.id === 'white_tailed_deer');
  T.ok('control: the deer\'s authored sight line carries the alarm clause', /,\s*white tail raised in alarm$/.test(def.description) && /alarm/.test(G.encDescribeAnimal(def)));
  const calm = G.encAnimalLabel(deer());
  T.ok('a grazing deer that has not seen you raises no alarm', !/alarm/.test(calm) && /deer|quadruped/.test(calm), calm);
  T.ok('watching you, the alarm is up', /raised in alarm/.test(G.encAnimalLabel(deer({ aware: 0.6 }))));
  T.ok('bolting, the alarm is up', /raised in alarm/.test(G.encAnimalLabel(deer({ pstate: 'bolt' }))));
  const quiet = (G.data.animals || []).find(a => a.description && !/alarm/.test(a.description) && /,/.test(a.description));
  T.ok('a sight line without an alarm clause is unchanged, calm or not', !!quiet && G.encAnimalLabel({ id: quiet.id, aware: 0, pstate: 'graze' }) === G.encAnimalLabel({ id: quiet.id, aware: 0.95, pstate: 'graze' }), quiet && quiet.id);
  T.done();
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
