#!/usr/bin/env node
// THE REUNION IS A PACK AND A MIRROR (w14 2026-12-26). Two commits each gave
// it an entry in monsterBehaviors.json under one key, and the second hid the
// first: with three or more on your side it never went for the one standing
// apart, though its own data and its codex say it does. Both hooks run now.
//   --control   the entry as it was, the mirror alone: must fail
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const K = require('./lib.js'), F = require('../lib/fight-fixture'), CONTROL = process.argv.includes('--control');
(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) }), T = K.reporter('reunion-pack' + (CONTROL ? ' (control)' : ''));
  const ok = (c, l, x) => T.ok(l, !!c, x && JSON.stringify(x));
  // One key, one entry: a repeated key silently drops the earlier one.
  const twice = [], seen = {}, text = K.readSrc('src/data/monsterBehaviors.json').replace(/\r/g, '');
  for (const m of text.matchAll(/^ {4}"([a-z0-9_]+)": \{/gm)) { if (seen[m[1]]) twice.push(m[1]); seen[m[1]] = 1; }
  ok(Object.keys(seen).length > 50 && !twice.length, 'no animal has two entries, one hiding the other', twice);
  if (CONTROL) G.data.monsterBehaviors.behaviors.reunion.preTurnHooks = ['sigReunion'];
  const said = [], say = G.say; G.say = function (t) { said.push(String(t)); return say.apply(this, arguments); };
  const warned = () => said.filter(t => /heads turn as one/.test(t));
  // who: the squares your side stands on, the bearer first. The pack starts
  // eight squares or so away, beyond the reach of a blow.
  const setup = (who, id = 'reunion') => {
    if (!F.meet(G, id, { i: 0, known: true, hp: 4000, party: who.length - 1 })) return null;
    const d = G.genDetail(G.map.px, G.map.py); for (const row of d) for (let x = 0; x < row.length; x++) row[x] = 'g';
    const f = G.tbfight, side = f.fighters.filter(o => o.kind !== 'monster'), pack = f.fighters.filter(o => o.kind === 'monster');
    if (side.length !== who.length) return null;
    side.forEach((o, i) => { o.mx = who[i][0]; o.my = who[i][1]; o.hp = o.maxHp = 4000; });
    pack.forEach((o, i) => { o.mx = 0; o.my = i * 3; o.telegraph = null; });
    said.length = 0;
    return { f, side, pack };
  };
  const APART = [[4, 1], [5, 1], [5, 2], [6, 8]], TIGHT = [[4, 1], [5, 1], [5, 2], [4, 2]];
  let s = setup(APART);
  ok(s && s.pack.length === 3, 'it brings as many as you brought, three at most', s && s.pack.length);
  for (const m of s.pack) G.mbRunPreTurn(m);
  ok(s.pack.every(m => m.packFocusKey === s.side[3].key), 'every one of them turns to the one standing apart', s.pack.map(m => m.packFocusKey));
  ok(warned().length >= 1 && /stay together/.test(warned()[0]) && warned()[0].includes(s.side[3].name), 'and you are told, by name, with what to do about it', warned());
  ok(warned().length === 1, 'the pack says it once in a round, not once for each of them', warned().length);
  for (let r = 0; r < 3; r++) { s.f.round++; for (const m of s.pack) G.mbRunPreTurn(m); }
  ok(warned().length === 1, 'nor again on the rounds after', warned().length);
  // The turn itself: closer to the one apart, though others stand nearer.
  s = setup(APART);
  const m = s.pack[0], gap = o => G.fighterDistTo(m, o.mx, o.my), far = s.side[3], was = [gap(s.side[0]), gap(far)];
  // Its first turn may call the others instead: watch until it goes for somebody.
  for (let i = 0; i < 4 && !m.telegraph && gap(far) === was[1] && gap(s.side[0]) === was[0]; i++) G.tbMonsterTurn(m);
  ok(was[0] < was[1] && gap(far) < was[1] && (!m.telegraph || m.telegraph.targetKey === far.key), 'its turn goes at the one apart, past somebody nearer', { was, now: [gap(s.side[0]), gap(far)], at: m.telegraph && m.telegraph.targetKey });
  s = setup([[6, 8], [4, 1], [5, 1], [5, 2]]); for (const x of s.pack) G.mbRunPreTurn(x);
  ok(s.pack.every(x => x.packFocusKey === 'p') && /toward you/.test(warned()[0] || ''), 'when that is you, it says you', warned());
  // The card's sign, read off the board (fightChoices.js packSign).
  const sign = () => ((G.fightScene() || {}).signs || []).filter(t => /The pack turns on/.test(t));
  ok(sign().join() === 'The pack turns on you, standing apart.', 'the card says so while you stand there', sign());
  // And the button that answers it is up front, only then (playloop-fight.js pickMain).
  const page = { document: { createElement: () => ({}), head: { appendChild() {} } }, window: {} }, had = {};
  for (const k of Object.keys(page)) { had[k] = k in globalThis; if (!had[k]) globalThis[k] = page[k]; }
  vm.runInThisContext(fs.readFileSync(path.join(__dirname, '../../src/js/playloop-fight.js'), 'utf8'));
  for (const k of Object.keys(page)) if (!had[k]) delete globalThis[k];
  // The others within a walk, so the step back to them is there to take.
  const beside = max => { s.f.turnIdx = s.f.order.indexOf('p'); s.side[0].moveLeft = 3; s.side[0].acted = false; const l = G.fightChoices().choices, c = l.find(x => x.id === 'move:together'); return { there: !!c, front: globalThis.Scattering.PlayLoopFight.pickMain(l, max).main.includes(c), apart: !!(c && c.check.apart) }; };
  s.side[0].mx = 6; s.side[0].my = 5; let b = beside(3);
  ok(sign().length && b.there && b.front, 'and the step back beside one of them is up front', b);
  s.side[0].mx = 6; s.side[0].my = 4; b = beside(3);
  ok(!sign().length && b.there && !b.front, 'no longer once the sign is gone, though it can still be chosen', b);
  s.side[0].mx = 6; s.side[0].my = 2;
  ok(!sign().length, 'and stops as soon as you are back with them', sign());
  s = setup(APART); ok(!sign().length, 'nothing is said before the pack has turned', sign());
  for (const x of s.pack) G.mbRunPreTurn(x);
  s.side[0].mx = 3; b = beside(3); ok(sign().length && b.there && !b.front, 'nor when it is a friend who stands apart', b); s.side[0].mx = 4;
  s.side[3].name = 'Benoit Marsh'; ok(sign().join() === 'The pack turns on Benoit, standing apart.', 'a friend by the name you call them', sign());
  s.side[3].name = 'A person, maybe 50s, with a buzz cut'; s.side[1].name = 'A person, maybe 50s, with calloused knuckles';
  ok(/^The pack turns on a person \([^)]+\), standing apart\.$/.test(sign().join()), 'two you cannot tell apart: where they are', sign());
  for (const x of s.pack) x.alive = false; ok(!sign().length, 'and it goes with the pack', sign());
  s = setup(TIGHT); for (const x of s.pack) G.mbRunPreTurn(x);
  ok(s.pack.every(x => !x.packFocusKey) && !warned().length, 'stand together and nobody is singled out', warned());
  s = setup([[4, 1], [6, 8]]); for (const x of s.pack) G.mbRunPreTurn(x);
  ok(s.pack.every(x => !x.packFocusKey) && !warned().length, 'with one beside you there is no pack to split');
  s = setup(APART, 'hushwolf'); for (const x of s.pack) G.mbRunPreTurn(x);
  ok(s.pack.length > 2 && s.pack.every(x => x.packFocusKey === s.side[3].key) && warned().length === 1, 'the hushwolves the same: all of them turn, one line', [s.pack.length, warned().length]);
  // The mirror still has its turn after it.
  s = setup(APART); s.f.sigW4verbs = { strike: 3 };
  const hp = s.side[0].hp, used = G.mbRunPreTurn(s.pack[0]);
  ok(used === true && s.side[0].hp < hp && said.some(t => /YOUR MOVE, back at you/.test(t)), 'and it still turns your own move on you', { used, lost: hp - s.side[0].hp });
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
