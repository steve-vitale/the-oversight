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
  // Where the rest of your side stands: a blow that takes whoever is nearest as it
  // lands is told "just now", and the nearest can change when they move.
  const others = () => (G.tbfight ? G.tbfight.fighters : []).filter(o => o.key !== 'p' && o.kind !== 'monster' && o.alive && !o.fled).map(o => o.key + '@' + o.mx + ',' + o.my).sort().join(' ');
  const origIn = G.fighterInCells;
  G.fighterInCells = function (o, set) {
    const r = origIn.apply(this, arguments);
    if (watch && actor === watch.m && watch.atLand == null) watch.atLand = others();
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
  const n = { saidHit: 0, saidMiss: 0, quietHit: 0, quietMiss: 0, nearestMoved: 0 }, wrong = [];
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
      watch = m && m.telegraph.kind !== 'direct' && ptype !== 'lockon' && !m.telegraph.unavoidable ? { m, tg: m.telegraph, hit: false, landed: false, closest: !!(row.tell.goes && row.tell.goes.closest), atTell: others(), atLand: null } : null;
      const said = row ? line(row, sc.foes.length > 1) : '';
      const end = G.fightChoices().choices.find(c => c.group === 'end');
      if (!end) break;
      G.fightChoose(end.id);
      for (let h = 0; G.tbfight === f && !f.over && !G.tbIsPlayerTurn() && h < 40; h++) G.tbAdvance();
      // A "whoever is closest, just now" blow whose nearest moved before it landed
      // (w8 2026-12-27): the line told the board as it stood; counted apart.
      if (watch && watch.landed && watch.closest && watch.atLand != null && watch.atLand !== watch.atTell) { n.nearestMoved++; watch = null; continue; }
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
  // PREPARED (w8 2026-12-27): the belltoad's Lunge, re-aimed at the nearest as it
  // lands, wound up on a companion's square; you are now the nearest and nobody
  // moves. The line must say it lands where you stand, and it must land on you.
  {
    Math.random = K.H.mulberry32(9101);
    F.meet(G, 'belltoad', { i: 0, known: true, hp: 4000, party: 1 });
    const f = G.tbfight, m = f && f.fighters.find(o => o.kind === 'monster'), p = G.tbFighter('p');
    const ally = f && f.fighters.find(o => o.kind !== 'monster' && o !== p && o.alive && !o.fled);
    const lunge = m && ((m.mdef.attacks || []).find(a => a.name === 'Lunge'));
    let said = '', hurt = false, here = null;
    if (f && m && ally && lunge) {
      f.fighters = f.fighters.filter(o => o === m || o === p || o === ally); f.order = [p, ally, m].map(o => o.key); f.turnIdx = 0;
      Object.assign(m, { mx: 3, my: 4, stunned: 0, hp: 1e5, maxHp: 1e5 }); Object.assign(p, { mx: 2, my: 4, hp: 1e5, maxHp: 1e5 }); Object.assign(ally, { mx: 7, my: 4, hp: 1e5, maxHp: 1e5, speed: 0 });
      m.telegraph = { kind: 'squares', cells: [{ cx: ally.mx, cy: ally.my }], dmg: lunge.damage, attackName: lunge.name, pattern: lunge.pattern, turnsLeft: 1, aim: null, dir: null, aimKey: null, angle: null, firing: 0, cueText: null };
      const row = G.fightScene().foes.find(x => x.key === m.key);
      here = row && row.tell ? row.tell.here : null; said = row ? line(row, false) : '';
      const hp = p.hp; G.tbMonsterTurn(m); hurt = p.hp < hp;
    }
    ok(here === true && /where you stand/.test(said) && hurt, 'prepared: the nearest is you, so the Lunge is told at where you stand, and lands', { here, said, hurt });
    // Few enough words that a 736 px phone keeps Back off on the card. The scene
    // tell-whom is the proof on the screen; this holds the line to the length it passed at.
    ok(/at where you stand: you are closest just now/.test(said) && said.length <= 96, 'and told in few enough words to leave the choices on the card', [said.length, said]);
    if (G.tbfight === f) G.tbfight = null;
  }
  done();
})();
