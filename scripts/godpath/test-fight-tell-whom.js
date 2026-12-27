#!/usr/bin/env node
// THE FIGHT SAYS WHOM A KNOWN BLOW GOES FOR, WHEN SOMEBODY IS BESIDE YOU
// (w14 2026-12-26). Terms: evidence/2026-12-25/ally-aim/README.md. No wrong
// claim is allowed. Real fights with every animal that opens one, one helper
// and three: the bearer steps or stands, the line is read at the last moment
// the bearer can act, and then the blow is let fall.
//   - nobody has moved since: the one named is the one it goes for.
//   - somebody moved, fell or ran since: whoever is nearest then is counted
//     apart, with what changed. "Just now" is all the line promised.
//   ALL=1       the falling, running and ordered helper against every kind, not a third
//   --control   the name is whoever stands farthest: must fail
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const K = require('./lib.js'), F = require('../lib/fight-fixture'), CONTROL = process.argv.includes('--control');
(async () => {
  const SEED = Number(process.env.SEED || 9101), G = await K.load({ seed: SEED }), C = globalThis.Scattering.combat;
  const T = K.reporter('fight-tell-whom' + (CONTROL ? ' (control)' : '')), ok = (c, l, x) => T.ok(l, !!c, x && JSON.stringify(x));
  const page = { document: { createElement: () => ({}), head: { appendChild() {} } }, window: {} }, had = {};
  for (const k of Object.keys(page)) { had[k] = k in globalThis; if (!had[k]) globalThis[k] = page[k]; }
  vm.runInThisContext(fs.readFileSync(path.join(__dirname, '../../src/js/playloop-fight.js'), 'utf8'));
  for (const k of Object.keys(page)) if (!had[k]) delete globalThis[k];
  const line = globalThis.Scattering.PlayLoopFight.tellLine;
  if (CONTROL) { const real = G.fightScene; G.fightScene = function () { const s = real.apply(this, arguments), f = G.tbfight; for (const r of s.foes) if (r.tell && r.tell.goes) { const m = G.tbFighter(r.key), o = f.fighters.filter(x => x.alive && !x.fled && C.isFoe(m, x)).sort((a, b) => G.fighterDistTo(m, b.mx, b.my) - G.fighterDistTo(m, a.mx, a.my))[0]; r.tell.goes = Object.assign({}, r.tell.goes, { key: o.key }); } return s; }; }
  // Whom the blow finds: everybody its squares were tested on, or who was struck.
  let watch = null, actor = null;
  const cells = G.fighterInCells, turn = G.tbMonsterTurn, hurt = G.tbDamage;
  const nearest = m => { const q = C.nearestEnemy(G.tbfight.fighters, m); return q && q.f.key; };
  G.fighterInCells = function (o) { if (watch && !watch.landed && actor === watch.m && !watch.hit.size) watch.near = nearest(watch.m); const r = cells.apply(this, arguments); if (watch && !watch.landed && actor === watch.m && r && o && o.key) watch.hit.add(o.key); return r; };
  G.tbDamage = function (k) { if (watch && !watch.landed && actor === watch.m) watch.hit.add(k); return hurt.apply(this, arguments); };
  const board = f => f.fighters.filter(o => o.kind !== 'monster').map(o => [o.key, o.mx, o.my, o.alive, o.fled].join()).join(';');
  G.tbMonsterTurn = function (m) {
    const was = actor; actor = m;
    if (watch && !watch.landed && watch.m === m) { watch.before = board(G.tbfight); watch.near = nearest(m); }
    try { return turn.apply(this, arguments); } finally { actor = was; if (watch && watch.m === m && m.telegraph !== watch.tg) watch.landed = true; }
  };
  const n = { closest: 0, held: 0, you: 0, other: 0, moved: 0, movedSame: 0, movedOther: 0 }, wrong = [], kinds = new Set(), why = { fell: 0, ran: 0, ordered: 0 }, words = [];
  const ids = G.data.monsters.map(m => m.id);
  // still: nobody else takes a turn between the line and the blow. Else the
  // round runs as it does, with one helper made to fall, run or follow an order.
  const play = (id, i, party, event) => {
    Math.random = K.H.mulberry32(SEED * 7919 + i * 104729 + id.length * 31 + party);
    try { if (!F.meet(G, id, { i, known: true, hp: 4000, party })) return; } catch (e) { return; }
    const f = G.tbfight; if (!f) return;
    const foe = f.fighters.find(x => x.kind === 'monster'); if (foe) { foe.hp = foe.maxHp = 9000; }
    for (let g = 0; G.tbfight === f && !f.over && g < 16; g++) {
      for (const o of f.fighters) if (o.kind !== 'monster' && o.alive) o.hp = o.maxHp; G.state.scholar.health = 100;
      if (!G.tbIsPlayerTurn()) { G.tbAdvance(); continue; }
      const p = G.tbFighter('p'), moves = G.fightChoices().choices.filter(c => c.group === 'move');
      if (g % 2 && moves.length) G.fightChoose(moves[g % moves.length].id);
      if (G.tbfight !== f || f.over || !G.tbIsPlayerTurn()) continue;
      const sc = G.fightScene(), row = sc.foes.find(x => x.tell && x.tell.landsNext && x.tell.goes), said = row && line(row, sc.foes.length > 1);
      if (row) {
        const m = G.tbFighter(row.key), go = row.tell.goes, at = board(f);
        watch = { m, tg: m.telegraph, hit: new Set(), landed: false };
        words.push(said);
        const o = f.fighters.find(x => x.kind === 'villager' && x.alive && !x.fled);
        if (event && o) {
          if (event === 'fell') { o.hp = 0; o.alive = false; } else if (event === 'ran') o.fled = true;
          else { try { if (!G.inParty(o.villagerId)) G.state.village.party.push(o.villagerId); } catch (e) { console.warn('party', e.message); } G.orderMember(o.villagerId, 'distract'); }
        }
        if (!event) { G.tbMonsterTurn(m); p.acted = true; p.moveLeft = 0; } else {
          const end = G.fightChoices().choices.find(c => c.group === 'end'); if (!end) break; G.fightChoose(end.id);
          for (let h = 0; G.tbfight === f && !f.over && !G.tbIsPlayerTurn() && h < 40; h++) G.tbAdvance();
        }
        if (watch.landed && watch.hit.size) {
          kinds.add(id); n[go.closest ? 'closest' : 'held']++; n[go.who === 'you' ? 'you' : 'other']++;
          if (event) why[event === 'order' ? 'ordered' : event]++;
          const same = watch.before === at;
          if (same || !go.closest) { if (!watch.hit.has(go.key)) { const t = f.fighters.find(x => x.key === go.key); if (t.alive && !t.fled) wrong.push(`${id} ${event || 'still'}: "${said}" named ${go.key}, found ${[...watch.hit]}`); } }
          else { n.moved++; n[watch.near === go.key ? 'movedSame' : 'movedOther']++; if (!watch.hit.has(watch.near)) wrong.push(`${id} ${event}: nearest was ${watch.near}, it found ${[...watch.hit]}`); }
        }
        watch = null;
      }
      const end = G.tbfight === f && !f.over && G.tbIsPlayerTurn() && G.fightChoices().choices.find(c => c.group === 'end');
      if (end) G.fightChoose(end.id);
    }
    G.tbfight = null;
  };
  for (const id of ids) for (const party of [1, 3]) play(id, party, party, null);
  const still = { ...n };
  for (const id of [...kinds].filter((_, i) => process.env.ALL || i % 3 === 0)) for (const party of [1, 3]) for (const ev of ['fell', 'ran', 'order']) play(id, party + 2, party, ev);
  console.log('  still', JSON.stringify(still), '| all', JSON.stringify(n), '| between', JSON.stringify(why), '| kinds', kinds.size, [...kinds].join());
  console.log('  e.g.', [...new Set(words)].sort((a, b) => b.length - a.length).slice(0, 4).join(' | '));
  ok(still.closest >= 20 && still.held >= 20 && still.you >= 10 && still.other >= 10, 'enough blows of both sorts, at you and at others', still);
  ok(why.fell >= 5 && why.ran >= 5 && why.ordered >= 5, 'and enough with a helper falling, running or under an order in between', why);
  ok(!wrong.length, 'no wrong claim', wrong.slice(0, 5).concat(String(wrong.length)));
  ok(words.every(w => !/closest/.test(w) || /for whoever is closest: .+, just now|at where you stand: (you are|.+ is) closest just now/.test(w)) && words.some(w => /closest: you, just now|you are closest just now/.test(w)) && words.some(w => / for you — /.test(w)), 'the nearest is only ever "just now"; one it is held on is simply named', words.slice(0, 3));
  {
    // One blow, looked at four ways. A beast wound up at whoever is nearest: a helper.
    F.meet(G, 'belltoad', { i: 0, known: true, party: 1 });
    const f = G.tbfight, m = f.fighters.find(x => x.kind === 'monster'), v = f.fighters.find(x => x.kind === 'villager'), p = G.tbFighter('p');
    Object.assign(m, { mx: 4, my: 4 }); Object.assign(v, { mx: 4, my: 5 }); Object.assign(p, { mx: 1, my: 1 });
    m.telegraph = { kind: 'squares', cells: [], dmg: [1, 2], turnsLeft: 1, pattern: { type: 'single', range: 2 }, attackName: 'Lunge' };
    const goes = () => { const t = G.fightScene().foes[0].tell; return t && t.goes; }, knows = G.encTelegraphKnown;
    G.encTelegraphKnown = () => true; const a = goes(); Object.assign(p, { mx: 3, my: 4 }); Object.assign(v, { mx: 8, my: 8 }); const b = goes();
    ok(a && a.key === v.key && b && b.key === 'p' && b.who === 'you', 'it follows the board', [a, b]);
    G.encTelegraphKnown = () => false; ok(!goes(), 'a blow not yet known names nobody', goes());
    G.encTelegraphKnown = () => true; v.fled = true; ok(!goes(), 'alone with it, the line is as it was', goes()); v.fled = false;
    m.telegraph.pattern = { type: 'beam', sweep: true }; m.telegraph.firing = 1; ok(!goes(), 'a sweeping beam names nobody', goes());
    G.encTelegraphKnown = knows; G.tbfight = null;
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
