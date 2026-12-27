#!/usr/bin/env node
// THE FIGHT SAYS "WHERE YOU STAND" WHEN IT IS WHERE YOU STAND (w14 2026-12-25).
// The line under the foe's name said a blow was coming "at where you stand"
// exactly when the blow would miss, and said nothing when it would land:
// clearSquare answers "does it miss", and the scene read it as "does it hit".
//
// Real fights with foes whose blow is known. Each turn: read the line, stand
// still, end the turn, and see which squares the blow then tests you against.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const K = require('./lib.js');
const F = require('../lib/fight-fixture');
(async () => {
  const G = await K.load({ seed: 9101 });
  const { ok: _ok, done } = K.reporter('fight-tell-where');
  const ok = (c, l, x) => _ok(l, !!c, x && JSON.stringify(x));
  // The page's own sentence: the screen file isn't part of the node build.
  // It waits for a page, so it is shown an empty one while it loads.
  const page = { document: { createElement: () => ({}), head: { appendChild() {} } }, window: {} };
  const had = {};
  for (const k of Object.keys(page)) { had[k] = k in globalThis; if (!had[k]) globalThis[k] = page[k]; }
  vm.runInThisContext(fs.readFileSync(path.join(__dirname, '../../src/js/playloop-fight.js'), 'utf8'));
  for (const k of Object.keys(page)) if (!had[k]) delete globalThis[k];
  const line = globalThis.Scattering.PlayLoopFight.tellLine;
  let watch = null, actor = null;
  const origIn = G.fighterInCells;
  G.fighterInCells = function (o, set) {
    const r = origIn.apply(this, arguments);
    if (watch && actor === watch.m && o && o.key === 'p' && r) {
      const own = new Set((watch.tg.cells || []).map(c => c.cx + ',' + c.cy));
      if ([...set].every(k => own.has(k))) watch.hit = true;
    }
    return r;
  };
  const origTurn = G.tbMonsterTurn;
  G.tbMonsterTurn = function (m) {
    const was = actor; actor = m;
    try { return origTurn.apply(this, arguments); }
    finally { actor = was; if (watch && watch.m === m && m.telegraph !== watch.tg) watch.landed = true; }
  };
  const n = { saidHit: 0, saidMiss: 0, quietHit: 0, quietMiss: 0 }, wrong = [];
  const FOES = ['callback', 'belltoad', 'murkcap', 'gallowdeer', 'stiltstalker', 'bulldozer', 'mirror_stag', 'redactor'].filter(id => (G.data.monsters || []).some(m => m.id === id));
  // The second meeting brings two people of Haven (w8 2026-12-27): every beast now
  // closes to its own blow, so a bearer alone is nearly always inside it and the
  // misses this claim needs came from beasts stopping short. With a party, some
  // blows go for a helper and miss the bearer who stood still.
  // A third meeting replays the first one's draw with the party beside you (w8
  // 2026-12-27): the belltoad's Lunge, re-aimed at the nearest as it lands, named
  // you as the nearest and never said it lands where you stand.
  for (const id of FOES) for (let i = 0; i < 3; i++) {
    Math.random = K.H.mulberry32(9101 * 7919 + (i === 2 ? 0 : i) * 104729 + id.length);
    try { F.meet(G, id, { i: i === 2 ? 0 : i, known: true, hp: 4000, party: i ? 2 : 0 }); } catch (e) { wrong.push(id + ' would not start: ' + e.message); continue; }
    const f = G.tbfight;
    for (let g = 0; f && G.tbfight === f && !f.over && g < 24; g++) {
      if (!G.tbIsPlayerTurn()) { G.tbAdvance(); continue; }
      // In every other fight the bearer steps off the marks when they can. (Most
      // of the misses here used to be the toad and the Callback bursting out of
      // their own reach; they come close enough now, w15 2026-12-26.)
      if (i) {
        const p = G.tbFighter('p'), marks = new Set(f.fighters.flatMap(o => (o.kind === 'monster' && o.alive && o.telegraph && o.telegraph.cells) || []).map(c => c.cx + ',' + c.cy));
        if (marks.has(p.mx + ',' + p.my)) {
          const st = p.moveLeft || 0, out = [];
          for (let y = p.my - st; y <= p.my + st; y++) for (let x = p.mx - st; x <= p.mx + st; x++) if (x >= 0 && y >= 0 && x <= G.tbGridMax() && y <= G.tbGridMax() && !marks.has(x + ',' + y)) out.push([x, y]);
          for (const [x, y] of out) { G.tbPlayerMove(x, y); if (p.mx === x && p.my === y) break; }
        }
      }
      const sc = G.fightScene(), row = sc.foes.find(x => x.tell && x.known && x.tell.landsNext && !x.tell.firing);
      const m = row && G.tbFighter(row.key), ptype = m && ((m.telegraph || {}).pattern || {}).type;
      // Its own squares, whoever it aims at: a blow that goes for the person
      // has no squares to stand in, and the line must not claim any.
      watch = m && m.telegraph.kind !== 'direct' && ptype !== 'lockon' && !m.telegraph.unavoidable ? { m, tg: m.telegraph, hit: false, landed: false } : null;
      const said = row ? line(row, sc.foes.length > 1) : '';
      const end = G.fightChoices().choices.find(c => c.group === 'end');
      if (!end) break;
      G.fightChoose(end.id);
      for (let h = 0; G.tbfight === f && !f.over && !G.tbIsPlayerTurn() && h < 40; h++) G.tbAdvance();
      if (watch && watch.landed) {
        const says = /where you stand/.test(said);
        n[(says ? 'said' : 'quiet') + (watch.hit ? 'Hit' : 'Miss')]++;
        if (says !== watch.hit) wrong.push(`${id} ${i} round ${f.round}: "${said}" and it ${watch.hit ? 'landed on you' : 'missed'}`);
      }
      watch = null;
    }
    if (G.tbfight === f) G.tbfight = null;
  }
  ok(n.saidHit >= 5, 'blows that landed where you stood were told so', n);
  ok(n.quietMiss >= 5, 'and blows that missed claimed nothing', n);
  ok(!n.saidMiss, 'never "at where you stand" for a blow that misses', wrong.slice(0, 4));
  ok(!n.quietHit, 'never silent about one that lands on you', wrong.slice(0, 4));
  ok(!wrong.some(w => /would not start/.test(w)), 'every fight opened', wrong.slice(0, 4));
  done();
})();
