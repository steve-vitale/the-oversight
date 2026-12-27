#!/usr/bin/env node
// The count of a bearer left standing alone (scripts/lib/stood-alone.js, w14
// 2026-12-27) counts it whatever took the others, so both arms of a panel can
// be compared, and changes nothing in the fight it watches.
'use strict';
const { spawnSync } = require('child_process');
const K = require('./lib.js'), F = require('../lib/fight-fixture'), { attach } = require('../lib/stood-alone');
(async () => {
  const G = await K.load({ seed: 9301 });
  const { ok: _ok, done } = K.reporter('stood-alone');
  const ok = (c, l, x) => _ok(l, !!c, x && JSON.stringify(x));
  const verbs = ['tbVillagerTurn', 'tbMonsterTurn', 'tbRoundWrap'].map(n => [n, G[n]]);
  // Two people beside you, a beast that lasts, and after the second round `take` says what becomes of them.
  function play(take, watch, party) {
    for (const [n, f] of verbs) G[n] = f;
    const rows = [], s = watch ? attach(G, r => rows.push(r)) : null;
    Math.random = K.H.mulberry32(9301 * 31);
    const m = F.meet(G, 'belltoad', { i: 1, known: true, hp: 9000, party: party == null ? 2 : party }), f = G.tbfight;
    m.hp = m.maxHp = 9000;
    let taken = false; const line = [];
    for (let g = 0; G.tbfight === f && !f.over && g < 400 && f.round < 7; g++) {
      if (!taken && f.round >= 3) { taken = true; f.fighters.filter(q => q.kind === 'villager').forEach(take); }
      if (G.tbIsPlayerTurn()) { const e = G.fightChoices().choices.find(c => c.group === 'end'); if (!e) break; G.fightChoose(e.id); } else G.tbAdvance();
      line.push(f.fighters.map(q => [q.key, q.mx, q.my, Math.round(q.hp)].join()).join(' '));
    }
    if (s) s.close();
    G.tbfight = null;
    return { rows, line: line.join('|'), next: Math.random() };
  }
  const none = () => {}, down = v => { v.hp = 0; v.alive = false; }, ran = v => { v.fled = true; }, back = v => { v.fled = true; v.wentBack = true; };
  if (process.argv[2] === '--play') { const r = play(down, process.argv[3] === 'watched'); console.log('PLAYED ' + r.line + ' ' + r.next); process.exit(0); }
  const one = t => play(t, true).rows[0] || {};
  const D = one(down), R = one(ran), B = one(back), N = one(none);
  ok(D.alone && D.aloneRounds >= 2 && D.down === 2 && !D.ran && !D.back, 'both down: alone, and it says why', D);
  ok(R.alone && R.aloneRounds >= 2 && R.ran === 2 && !R.back, 'both ran, which can happen without anybody going back: alone', R);
  ok(B.alone && B.aloneRounds >= 2 && B.back === 2 && !B.ran, 'both went back: alone', B);
  ok(D.aloneRounds === R.aloneRounds && R.aloneRounds === B.aloneRounds, 'the same rounds, whatever took them', [D, R, B].map(r => r.aloneRounds));
  ok(N.ours === 2 && !N.alone && !N.aloneRounds, 'control: with people still beside you, not alone', N);
  let k = 0; const half = play(v => { if (!k++) down(v); }, true).rows[0] || {};
  ok(half.down === 1 && !half.alone, 'control: with one of two left, not alone', half);
  ok(play(none, true, 0).rows.length === 0, 'a fight you went into alone is not one you were left alone in');
  // Each from a fresh start: one process carries things over from fight to fight.
  const fresh = how => String(spawnSync(process.execPath, [__filename, '--play', how], { encoding: 'utf8', timeout: 60000 }).stdout).split('\n').find(l => l.startsWith('PLAYED ')) || '';
  const a = fresh('watched'), b = fresh('unwatched');
  ok(a === b && a.length > 100, 'watched or not, every body and every die is the same');
  done();
})().catch(e => { console.error(e); process.exit(1); });
