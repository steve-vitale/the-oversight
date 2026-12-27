#!/usr/bin/env node
// THE HERALD ANNOUNCES (the lead's order from the authored text, w14
// 2026-12-25). A trumpet note opens the fight. The first omen takes everybody
// by surprise; once one has landed, each blow is told in its own written
// words, and a line that counts rounds counts the ones left. No other foe
// does this, and none shows a blow nobody has lived through.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const K = require('./lib.js');
const F = require('../lib/fight-fixture');
(async () => {
  const G = await K.load({ seed: 9101 });
  const { ok: _ok, done } = K.reporter('herald-omens');
  const ok = (c, l, x) => _ok(l, !!c, x && JSON.stringify(x));
  const page = { document: { createElement: () => ({}), head: { appendChild() {} } }, window: {} }, had = {};
  for (const k of Object.keys(page)) { had[k] = k in globalThis; if (!had[k]) globalThis[k] = page[k]; }
  vm.runInThisContext(fs.readFileSync(path.join(__dirname, '../../src/js/playloop-fight.js'), 'utf8'));
  for (const k of Object.keys(page)) if (!had[k]) delete globalThis[k];
  const line = globalThis.Scattering.PlayLoopFight.tellLine;
  const says = []; const S0 = G.say; G.say = function (t) { says.push(String(t)); return S0.apply(this, arguments); };
  const H = G.data.monsters.find(m => m.id === 'herald'), TRUMPET = 'A low trumpet note, felt in the teeth.';

  // Stand and let it come: what the line says each turn, and how long it takes.
  function stand(id, known, seeds, turns, before) {
    const rows = [];
    for (let i = 0; i < seeds; i++) {
      Math.random = K.H.mulberry32(9101 * 31 + i * 104729 + id.length);
      says.length = 0;
      if (id === 'herald') F.meetTitan(G, id, { i, known, hp: 9000 }); else F.meet(G, id, { i, known, hp: 9000 });
      const f = G.tbfight; if (!f) { rows.push({ i, none: true }); continue; }
      const m = f.fighters.find(x => x.kind === 'monster' && (x.mdef || {}).id === id);
      const open = says.slice();
      if (before) before(m);
      for (let g = 0; G.tbfight === f && !f.over && g < turns;) {
        if (!G.tbIsPlayerTurn()) { G.tbAdvance(); continue; }
        g++;
        const row = G.fightScene().foes.find(x => x.key === m.key), tg = m.telegraph;
        rows.push({ i, g, open, known: G.encTelegraphKnown(m), tg, move: tg && tg.attackName, warning: row && row.tell && row.tell.warning, name: row && row.tell && row.tell.name, said: row ? line(row, false) : '', m });
        const end = G.fightChoices().choices.find(c => c.group === 'end'); if (!end) break;
        G.fightChoose(end.id);
        const r = rows[rows.length - 1];
        for (let h = 0; G.tbfight === f && !f.over && !G.tbIsPlayerTurn() && h < 60; h++) G.tbAdvance();
        r.landed = !!tg && m.telegraph !== tg;
      }
      if (G.tbfight === f) G.tbfight = null;
    }
    return rows;
  }

  const fresh = stand('herald', false, 3, 22), told = fresh.filter(r => r.tg && r.known), blind = fresh.filter(r => r.tg && !r.known);
  ok(fresh.length && fresh.every(r => r.open.includes(TRUMPET)), 'the trumpet is heard as it opens', fresh[0] && fresh[0].open);
  ok(blind.length >= 3 && blind.every(r => !r.warning && !r.name && /gathers itself/.test(r.said)), 'the first omen takes you by surprise: no words, no name, only that it gathers itself', blind.map(r => r.said).slice(0, 3));
  const firstLand = {}; for (const r of fresh) if (r.landed && firstLand[r.i] == null) firstLand[r.i] = r.g;
  ok(told.length >= 6 && told.every(r => firstLand[r.i] < r.g), 'it is known only after one has landed', firstLand);
  const word = r => ((H.attacks.find(a => a.name === r.move) || {}).telegraph || '').replace(/(two|three) rounds/, '# rounds');
  ok(told.every(r => r.warning && r.warning.replace(/(one|two|three) rounds?/, '# rounds') === word(r) && r.said.startsWith(r.warning)), 'after that each blow has its own words', told.map(r => [r.move, r.said]).slice(0, 2));
  const felt = r => fresh.some(q => q.i === r.i && q.g < r.g && q.landed && q.move === r.move);
  ok(told.some(felt) && told.some(r => !felt(r)) && told.every(r => r.name === (felt(r) ? r.move : 'the attack')), "and its own name once that very blow has landed, 'the attack' before", told.map(r => [r.move, r.name, felt(r)]).slice(0, 6));

  // With people beside you it still says whom the blow is for, as every foe's line does.
  const aim = (goes, here) => line({ key: 'm_0', name: 'The Herald', known: true, seesYou: true, tell: { name: 'the attack', warning: 'The sky goes white.', here, goes } }, false);
  ok(aim({ key: 'v', who: 'Mara', closest: false }, false) === 'The sky goes white. It goes for Mara.' && aim({ key: 'v', who: 'Mara', closest: true }, false) === 'The sky goes white. It goes for whoever is closest: Mara, just now.' && aim({ key: 'v', who: 'Mara', closest: false }, true) === 'The sky goes white. You are standing in it.', 'its own words are followed by whom it goes for, or that you stand in it', aim({ who: 'Mara' }, false));

  // The Naming, below half its health: the rounds it counts are the rounds there are.
  const low = stand('herald', true, 4, 22, m => { m.hp = Math.floor(m.maxHp * 0.45); }).filter(r => r.move === 'The Naming');
  const runs = []; for (const r of low) { const l = runs[runs.length - 1]; if (l && l[0].tg === r.tg) l.push(r); else runs.push([r]); }
  const whole = runs.filter(x => x[x.length - 1].landed);
  ok(whole.length >= 2 && whole.every(x => x.length === 3), 'you have three turns from the inhale to the word, as it says', whole.map(x => x.length));
  ok(whole.every(x => x.map(r => (/(one|two|three) rounds?/.exec(r.said) || [])[1]).join() === 'three,two,one'), 'and it counts them down', whole.map(x => x.map(r => r.said.slice(-40))));

  // Nobody else.
  const other = [].concat(...['callback', 'belltoad'].map(id => stand(id, false, 2, 12)));
  const winding = other.filter(r => r.tg);
  ok(winding.some(r => !r.known) && winding.some(r => r.known) && winding.every(r => !r.warning), 'no other foe speaks its warning, learned or not', winding.length);
  ok(winding.filter(r => !r.known).every(r => !r.name && /gathers itself/.test(r.said)), 'and none shows a blow nobody has lived through', winding.filter(r => !r.known).map(r => r.said).slice(0, 3));
  ok(!other.some(r => r.open.includes(TRUMPET)), 'and no trumpet');
  ok(G.data.monsters.filter(m => (m.encounter || {}).announces).map(m => m.id).join() === 'herald', 'only the Herald announces itself');

  // Its data does something now.
  ok(G.stanceFor(H) === 'territorial' && H.follows === false, 'it keeps its ground and does not follow, as its text says');
  ok(G.monsterCue('herald', 'warn') === 'The sky goes white where it will strike.', 'its warning cue is the authored line');
  const pages = ['unknown', 'observed', 'slain'].map(k => H.codexStages[k]);
  ok(pages.every(t => t && t.length > 20) && new Set(pages).size === 3, 'the codex has a page for each stage');
  ok(!/\bTable\b|Network/i.test(pages.join(' ')), 'and none names what waits at the end');
  const land = new Set((G.data.biomes || G.data.regions || []).map(b => b.id));
  ok(!land.size || H.biomes.every(b => land.has(b)), 'its lands are real ones', H.biomes);
  done();
})();
