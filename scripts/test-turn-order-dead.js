'use strict';
// test-turn-order-dead.js: the dead leave the turn order at the top of each
// round, and no fight comes out any different (finite-followers 2026-12-31).
//
// Before, every fighter that fell stayed in f.order for the rest of the fight,
// so each round walked past every corpse (tbNextTurn looked each one up). On
// seed 11's walled-in Influencer the order grew by one dead fan every two
// rounds. Game.tbOrderDropDead drops them at the round wrap, where the cursor
// is at 0, keeps the living in their places and draws no dice.
//
// The proof: the same seeded fights run twice, each in its own process, once
// as the game is and once with tbOrderDropDead made a no-op (the old order).
// Every line said, every fighter's end state, the round, the result and the
// count of dice drawn must match, and the new run must have dropped the dead.
//   --control-resort   drop the dead by re-sorting with turnOrder (it draws
//                      dice for ties): the fights must then differ. Must fail.
//   --campaign         also a 60-day winseek campaign per seed (slow; evidence)
const { spawnSync } = require('child_process');
const path = require('path');
const crypto = require('crypto');
const MONSTERS = ['influencer', 'belltoad', 'union_rep', 'ad_break', 'focus_group', 'hushwolf', 'sunbasker'];
const SEEDS = [61001, 61002, 61003];

if (process.argv[2] === '--child') {
  const [, , , what, seedS, mode] = process.argv;
  const seed = Number(seedS);
  const H = require('./sim-harness');
  (async () => {
    const { Game: G } = await H.quietLog(() => H.loadGame({ seed, mode: 'godpath' }));
    const dropped = { n: 0 };
    const real = G.tbOrderDropDead;
    if (mode === 'old') G.tbOrderDropDead = () => 0;
    else if (mode === 'resort') G.tbOrderDropDead = function (f) { const b = f.order.length; f.order = globalThis.Scattering.combat.turnOrder(f.fighters); dropped.n += Math.max(0, b - f.order.length); return 0; };
    else G.tbOrderDropDead = function (f) { const n = real.call(this, f); dropped.n += n; return n; };
    let draws = 0; const R = Math.random; Math.random = function () { draws++; return R.apply(this, arguments); };
    const said = []; const say = G.say, sys = G.sysSay;
    G.say = function (t) { said.push(String(t)); return say.apply(this, arguments); };
    G.sysSay = function (t) { said.push('#' + String(t)); return sys.apply(this, arguments); };
    const out = [];
    const K = require('./godpath/lib');
    if (what === 'fights') {
      for (const id of MONSTERS) {
        if (!(G.data.monsters || []).some(m => m.id === id)) { out.push(id + ':absent'); continue; }
        K.newRun(G, 'Columbus, Ohio');
        G.state.scholar.day = 40;
        // a party fights beside you, so people fall as well as monsters
        K.fight(G, id, { party: true, hp: 3000 }); G.state.scholar.health = 3000;
        const f = G.tbfight;
        if (!f) { out.push(id + ':nofight'); continue; }
        for (let i = 0; i < 40 && G.tbfight === f && !f.over; i++) H.driveFights(G, {}, { notes: [] });
        out.push([id, f.round, f.result || '', f.over ? 1 : 0, f.fighters.map(x => [x.key, Math.round(x.hp || 0), x.alive ? 1 : 0, x.fled ? 1 : 0, x.mx, x.my].join(',')).join(';')].join('|'));
        if (G.tbfight && !G.tbfight.over) { try { G.tbEnd('fled'); } catch (e) { G.tbfight = null; } }
      }
    } else {
      const policy = require('./policies/winseek');
      await H.setupGame(G);
      const res = await H.quietLog(() => H.runDays(G, Object.assign({}, policy.winseek || policy), { days: 60 }));
      out.push(JSON.stringify({ days: res.days, end: res.endReason }));
      const s = G.state;
      out.push(JSON.stringify({ day: s.scholar.day, hp: s.scholar.health, inv: (s.scholar.inventory || []).length, roster: (s.village.roster || []).length, over: !!G.over }));
    }
    const digest = crypto.createHash('sha256').update(said.join('\n') + '\n' + out.join('\n')).digest('hex');
    process.stdout.write(JSON.stringify({ digest, draws, lines: said.length, dropped: dropped.n, out }) + '\n');
  })().catch(e => { console.error(e); process.exit(1); });
  return;
}

const control = process.argv.includes('--control-resort');
const cases = ['fights'].concat(process.argv.includes('--campaign') ? ['campaign'] : []);
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) { pass++; console.log('  ok   ' + m); } else { fail++; console.log('  FAIL ' + m + (x != null ? ' — ' + x : '')); } };
const child = (what, seed, mode) => {
  const r = spawnSync(process.execPath, [__filename, '--child', what, String(seed), mode], { encoding: 'utf8', maxBuffer: 1 << 28, cwd: path.join(__dirname, '..') });
  const line = (r.stdout || '').trim().split('\n').pop();
  try { return JSON.parse(line); } catch (e) { return { error: (r.stderr || '').slice(-800) }; }
};
console.log('turn-order-dead' + (control ? ' (control)' : ''));
let droppedTotal = 0;
for (const what of cases) for (const seed of (what === 'campaign' ? SEEDS.concat([11]) : SEEDS)) {
  const a = child(what, seed, control ? 'resort' : 'new'), b = child(what, seed, 'old');
  if (a.error || b.error) { ok(false, `${what} seed ${seed}: both runs finish`, a.error || b.error); continue; }
  droppedTotal += a.dropped;
  ok(a.digest === b.digest && a.draws === b.draws, `${what} seed ${seed}: the same fights, line for line (${a.lines} lines, ${a.draws} dice, ${a.dropped} dead keys dropped)`,
    `${a.digest.slice(0, 12)} vs ${b.digest.slice(0, 12)}, dice ${a.draws} vs ${b.draws}\n${a.out.filter((x, i) => x !== b.out[i]).slice(0, 2).join('\n')}`);
}
ok(droppedTotal > 0, 'the dead were in fact dropped from the order', droppedTotal);
console.log(`\nturn-order-dead: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
