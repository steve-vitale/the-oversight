#!/usr/bin/env node
// test-first-grave-truth.js (w9 2026-12-25): the first grave says no burial
// that has not happened. The first resident death fires the crisis "The
// first grave"; its card said "The hole is dug" and offered "Fill the grave
// yourself" ("You do not let anyone else lift the shovel") while the body
// could still lie out where it fell, unburied (the lead: "a plain untruth
// today"). Now:
//   - a death away from Haven: the line says they lie out where they fell
//     and there is no body to bury yet; the card's away words offer a vigil,
//     words and work, and nothing in them digs or fills a grave;
//   - a death at Haven's fire: a grave has to be dug, "Dig the grave
//     yourself"; nothing in it says the body was laid in or the grave filled
//     (Bury them stays the body's own row);
//   - control: the same crisis fires once per run either way.
// Prepared scenes on non-goal seed 64061.
// Usage: node scripts/test-first-grave-truth.js
'use strict';
const path = require('path');
const K = require(path.join(__dirname, 'godpath', 'lib.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
const J = (o) => JSON.stringify(o);
// Words that say a grave was filled or a body laid in it.
const BURIED = /hole is dug|fill the grave|filled|lay (them|her|him) in|into the grave|buried/i;

(async () => {
  const Game = await K.load({ seed: 64061 });
  K.newRun(Game);
  const roster = (Game.state.village.roster || []).filter(id => id !== Game.villagerId);
  ok('scene: residents to lose', roster.length >= 4, J(roster));
  const hav = Game.havenNodeXY();
  const card = () => (Game.state.challengeQueue || []).find(q => q.kind === 'crisis' && q.id === 'first-grave');
  const words = (c) => [c.text].concat((c.choices || []).map(x => [x.label, x.sub, (x.do || {}).note].join(' '))).join(' ');
  // What the bearer is told: every line said, as the log draws it.
  const said = []; const say0 = Game.say; Game.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
  const lineSince = (n) => said.slice(n).join(' ');
  // A witness at Haven carries the word, and the bearer is at the fire, so
  // both know by the next part (death news, w9 2026-12-25: the first grave
  // waits for word; this test changed on purpose to bring it).
  const W = roster[3];
  const die = (vid, node) => { const c = Game.registerDeath({ kind: 'villager', villagerId: vid, name: Game.displayName(vid), cause: 'a Black Bear', node, mx: 5, my: 4, witnesses: W ? [W] : [] }); if (Game.deathNewsTick) Game.deathNewsTick(); return c; };

  // 1. Away from Haven.
  const away = { x: hav.x + 1, y: hav.y };
  let n0 = said.length;
  const cA = die(roster[0], away);
  const a = card();
  ok('away: the first grave fires', !!cA && !!a, J(a && a.id));
  ok('away: the line says they lie where they fell, no body to bury yet', /out where they fell\. There is no body to bury yet/.test(lineSince(n0)), lineSince(n0).slice(0, 300));
  ok('away: the card says there is no body here to bury', !!a && /no body here to bury yet/.test(a.text), a && a.text);
  ok('away: a vigil, words and work are offered', !!a && J(a.choices.map(c => c.label)) === J(['Keep the vigil yourself', 'Speak for the dead', 'Send everyone back to work']), a && J(a.choices.map(c => c.label)));
  ok('away: nothing on the card digs, fills or lays them in a grave', !!a && !BURIED.test(words(a)) && !/dig/i.test(words(a)), a && words(a));
  ok('away: the body still lies where it fell, unburied', !cA.buried && cA.node.x === away.x && cA.node.y === away.y, J(cA.node));
  // Once per run, as before.
  const q0 = (Game.state.challengeQueue || []).length;
  die(roster[1], away);
  ok('control: the crisis fires once per run', (Game.state.challengeQueue || []).filter(q => q.id === 'first-grave').length === 1 && (Game.state.challengeQueue || []).length === q0, J((Game.state.challengeQueue || []).map(q => q.id)));

  // 2. At Haven's fire (the run's crisis cleared, as a new run would have it).
  delete Game.progState().crises['first-grave'];
  Game.state.challengeQueue = (Game.state.challengeQueue || []).filter(q => q.id !== 'first-grave');
  n0 = said.length;
  const cH = die(roster[2], { x: hav.x, y: hav.y });
  const h = card();
  ok('home: the first grave fires', !!cH && !!h, J(h && h.id));
  ok('home: the line says the grave will be dug, not that it was', /will dig its first grave/.test(lineSince(n0)) && !/digs its first grave/.test(lineSince(n0)), lineSince(n0).slice(0, 300));
  ok('home: a grave has to be dug; dig it yourself', !!h && /^A grave has to be dug\./.test(h.text) && h.choices[0].label === 'Dig the grave yourself', h && J([h.text, h.choices[0].label]));
  ok('home: nothing on the card says the grave was filled or the body laid in', !!h && !BURIED.test(words(h)), h && words(h));
  ok('home: Bury stays the body\'s own act', !cH.buried, J(cH.buried));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
