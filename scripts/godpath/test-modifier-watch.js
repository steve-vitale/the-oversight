'use strict';
// The modifier watch (w10 2026-12-27): game.js modTarget tells an observer
// which held modifiers changed a value, so a census can see a passive
// ability at work. It must stay observer-only: the same seeded run with the
// watch on and off ends in the same state and leaves the same draws.
// PREPARED (part 1): a fresh run, the ability placed in a slot. Part 2 runs
// the capable bot 20 days per arm, one harness per process.
// Usage: node scripts/godpath/test-modifier-watch.js
const cp = require('child_process'), path = require('path');
const K = require('./lib'), T = K.reporter('modifier watch');
const DAYS = 20;
(async () => {
  if (process.argv.includes('--child')) {
    const seed = Number(process.argv[process.argv.indexOf('--seed') + 1]);
    const arm = process.argv[process.argv.indexOf('--arm') + 1];
    const H = require('../sim-harness'), C = require('../sweep-compare'), gear = require('../gear-usage-audit');
    const base = C.POLICY_REGISTRY.capable; let G; const heard = {};
    C.POLICY_REGISTRY.capable = { ...base, setup(g, ctx) {
      G = g;
      if (arm !== 'off') g._modWatch = (target, mods) => {
        for (const m of mods) if (m.gift) heard[m.gift] = (heard[m.gift] || 0) + 1;
        if (arm === 'draws') Math.random(); // the control: a watch that is not neutral
      };
      if (base.setup) return base.setup(g, ctx);
    } };
    const r = await H.quietLog(() => C.runComparison({ seeds: [seed], policies: ['capable'], days: DAYS, origin: 'Columbus, Ohio' }));
    console.log('@@WATCH@@' + JSON.stringify({ hash: gear.gameplayHash(G.state), row: r.runs[0], random: Array.from({ length: 16 }, () => Math.random()), heard }));
    return;
  }

  T.section('the watch hears a held modifier that changes a value');
  const G = await K.load({ seed: 12 });
  K.newRun(G);
  const s = G.state.scholar, id = 'hollow_bones', target = 'carry.weight_mult';
  s.abilities = (s.abilities || []).filter(a => (a.id || a) !== id);
  const heard = [];
  G._modWatch = (t, mods) => heard.push({ t, gifts: mods.map(m => m.gift) });
  const without = G.modTarget(target, 1);
  T.ok('control: not held, it is not heard', !heard.some(h => h.gifts.includes(id)) && heard.length === 1, JSON.stringify(heard));
  K.giveAbility(G, id); heard.length = 0;
  const withIt = G.modTarget(target, 1);
  T.ok('held: the value changes and the watch names the ability', withIt !== without && heard.length === 1 && heard[0].t === target && heard[0].gifts.includes(id), JSON.stringify({ withIt, without, heard }));
  heard.length = 0; G.modTarget('no.such_target', 7);
  T.ok('a target nothing touches hears no ability', heard.length === 1 && !heard[0].gifts.length, JSON.stringify(heard));
  const M = globalThis.Scattering.modifiers;
  T.ok('an add of 0 or a multiply of 1 is not applying', M.applying('x', [{ target: 'x', op: 'add', value: 0 }, { target: 'x', op: 'multiply', value: 1 }, { target: 'x', op: 'add', value: 2, gift: 'g' }]).map(m => m.gift).join() === 'g');
  T.ok('a modifier whose condition is unmet is not applying', !M.applying('x', [{ target: 'x', op: 'add', value: 2, condition: 'biome:a' }], { biome: 'b' }).length);
  delete G._modWatch;
  heard.length = 0; G.modTarget(target, 1);
  T.ok('with no watch set nothing is called', !heard.length);

  T.section('observer-neutral: 20 days of the capable bot, watch off, on and drawing');
  for (const seed of [11, 42]) {
    const run = arm => {
      const r = cp.spawnSync(process.execPath, [__filename, '--child', '--seed', String(seed), '--arm', arm], { cwd: path.resolve(__dirname, '../..'), env: process.env, encoding: 'utf8', maxBuffer: 1 << 26 });
      const line = (r.stdout || '').split('\n').find(l => l.startsWith('@@WATCH@@'));
      if (!line) throw Error('child ' + arm + ' failed: ' + (r.stderr || '').slice(-800));
      return JSON.parse(line.slice(9));
    };
    const off = run('off'), on = run('on');
    const n = Object.values(on.heard).reduce((a, b) => a + b, 0);
    T.ok(`seed ${seed}: the watch heard held modifiers at work`, n > 0 && Object.keys(on.heard).length > 0, JSON.stringify(on.heard).slice(0, 300));
    T.ok(`seed ${seed}: the same end state and outcome`, off.hash === on.hash && JSON.stringify(off.row) === JSON.stringify(on.row));
    T.ok(`seed ${seed}: the same draws after`, JSON.stringify(off.random) === JSON.stringify(on.random));
    if (seed === 11) {
      const draws = run('draws');
      T.ok('control: a watch that draws is caught', draws.hash !== off.hash || JSON.stringify(draws.random) !== JSON.stringify(off.random));
    }
  }
  T.done();
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
