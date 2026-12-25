#!/usr/bin/env node
// THE RERUN SAYS WHAT IT DOES (lead's orders, w14 2026-12-25): the reset count
// shows from the first round and is true; the margin notes are named for what
// they do; the reset says whose health goes back, and never names a function.
'use strict';
const K = require('./lib.js');
(async () => {
  const G = await K.load({ seed: 7 });
  const { ok: _ok, done } = K.reporter('rerun-words');
  const ok = (c, l, x) => _ok(l, !!c, x);
  const E = globalThis.MonsterBehaviorHooks, said = []; const S = G.say; G.say = function (t) { said.push(String(t)); return S.apply(this, arguments); };
  // PREPARED: alone with a Rerun that only counts its turns; a friend stands by when asked.
  const set = (friend) => {
    K.newRun(G); if (G.tbfight && !G.tbfight.over) G.tbEnd('fled'); G.tbfight = null; G.state.journey = null; G.state.worldMonsters = [];
    G.startCombat('rerun');
    const f = G.tbfight, p = G.tbFighter('p'), m = f.fighters.find(x => x.kind === 'monster');
    f.fighters = f.fighters.filter(x => x === p || x === m);
    if (friend) f.fighters.push({ key: 'b0', kind: 'villager', name: 'Bo', hp: 40, maxHp: 100, alive: true, mx: 0, my: 0, speed: 3 });
    return { f, p, m };
  };
  const row = () => ((G.fightScene && G.fightScene()) || {}).signs || [];
  const count = () => { const t = row().find(x => /TAKE/.test(x)) || ''; const q = /TAKE (\d+) · resets (this round|next round|in (\d) rounds)/.exec(t); return q ? { take: +q[1], k: q[2] === 'this round' ? 0 : q[2] === 'next round' ? 1 : +q[3], t } : { t }; };

  for (const first of ['bearer', 'rerun']) {
    const { f, p, m } = set();
    f.order = first === 'bearer' ? ['p', m.key] : [m.key, 'p']; f.turnIdx = f.order.indexOf('p');
    if (first === 'rerun') m.rrN = 1; // it has had its first turn
    const seen = [], claps = []; let base = f.rrTakes || 0;
    // Round by round: what the card says on the bearer's turn, then what happens.
    for (let r = 1; r <= 11; r++) {
      if (first === 'rerun' && r > 1) { E.rrTake(G, m); if (f.rrTakes > base) { base = f.rrTakes; claps.push(r); } }
      const c = count(); seen.push({ r, k: c.k, take: c.take });
      if (first === 'bearer') { E.rrTake(G, m); if (f.rrTakes > base) { base = f.rrTakes; claps.push(r); } }
      p.acted = false;
    }
    const wrong = seen.filter(s => { const next = claps.find(c => first === 'bearer' ? c >= s.r : c > s.r); return next != null && s.k !== next - s.r; });
    ok(seen[0].k != null && seen[0].take === 12, first + ' first: the count is up in round one, on take 12', JSON.stringify(seen[0]));
    ok(claps.length === 2 && !wrong.length, first + ' first: every round it named was the round it reset', JSON.stringify({ claps, wrong, seen }));
  }
  let s = set(true); s.f.order = ['p', s.m.key]; s.f.turnIdx = 0;
  const acts = G.fightSigActions().filter(a => /tbRrLeave/.test(a.key));
  ok(acts.length === 3 && acts.every(a => /^📝 Note: /.test(a.label) && /Costs your action/.test(a.hint)), 'three notes, each saying what it is and that it costs the action', JSON.stringify(acts.map(a => a.label)));
  // What the hints promise, measured against an even blow.
  const hit = () => { const b = s.m.hp; G.tbDamage(s.m.key, 100, 'test', 'p'); return b - s.m.hp; };
  s.m.hp = s.m.maxHp = 5000; s.m.armor = 0;
  const even = hit();
  G.tbRrLeaveMessage('big'); s.f.turnIdx = 0; s.p.acted = false;
  const big = hit(), after = hit();
  ok(Math.abs(big / even - 2) < .05 && Math.abs(after / even - 1) < .05, 'save the big hit: the next blow doubles, once', JSON.stringify({ even, big, after }));
  s = set(true); s.f.order = ['p', s.m.key]; s.f.turnIdx = 0; said.length = 0; s.m.rrN = 4; s.f.fighters.find(x => x.key === 'b0').hp = 7;
  E.rrTake(G, s.m);
  const all = said.join(' ');
  ok(/CLAP/.test(all) && !/tbRr/.test(all) && /left yourself no notes/.test(all), 'the reset names no function', all);
  ok(/Your people are not rewound/.test(all) && s.f.fighters.find(x => x.key === 'b0').hp === 7, 'it says our people are not rewound, and they are not', all);
  const d = JSON.stringify(G.data.monsters.find(x => x.id === 'rerun'));
  ok(!/will be late|reset stutters/.test(d), 'nothing promises a late reset');
  done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
