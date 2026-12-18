#!/usr/bin/env node
// Where strangers walk (review 2026-12-17; Steve 2026-12-17: "ver few
// things in this should be 'dice3 driven"). The stranger's arrival was an
// 8% roll a place (15% with a sadistic rival due) and a weighted draw for
// who. Proves on the real engine (alienPlayers.js apStrangersHere,
// apRollEncounter, apRollGroupEncounter):
//   no dice are drawn; each stranger keeps haunts fixed for the run, fewer
//   early and more late on the difficulty curve; on a haunt, on their day,
//   they meet you, and not on the days they keep in; the sporting rule
//   stands; a sadistic rival you have met finds you anywhere on their day;
//   a group of three or more is heard from next door to a haunt, one person
//   is not; a team of rivals is two or three of the strangers who would
//   each meet you there.
// Usage: node scripts/test-stranger-haunts.js [seed]
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 7;

(async () => {
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  G.state.systemArrived = true;
  G.unlockedWave = () => 3;
  G.apReadinessCheck = () => ({ ready: true }); // past the readiness gate (its own test)
  const s = G.state.scholar, v = G.state.village;
  const ap = G.apState();
  ap.met = {}; ap.lastHuntDay = {}; ap.haunts = {};
  s.flags = s.flags || {}; delete s.flags.trackedBy;
  v.party = []; v.followers = [];
  const at = (x, y) => { G.map.px = x; G.map.py = y; };

  // No dice.
  const rnd0 = Math.random; let draws = 0;
  Math.random = function () { draws++; return rnd0(); };
  try { s.day = 30; for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { at(x, y); G.apRollEncounter(); } } finally { Math.random = rnd0; }
  ok('no dice decide who meets you, anywhere', draws === 0, 'draws ' + draws);

  // Haunts: fixed, fewer early, more late.
  ap.haunts = {};
  s.day = 1; const early = G.apHaunts('sarge');
  s.day = 90; const late = G.apHaunts('sarge');
  s.day = 1; const early2 = G.apHaunts('sarge');
  ok('haunts: fewer early, more late, the same places all run', early.length < late.length && JSON.stringify(early2) === JSON.stringify(early) && JSON.stringify(late.slice(0, early.length)) === JSON.stringify(early), JSON.stringify({ early, late }));
  ok('haunts are wild places', late.every(([x, y]) => !G.isSafeTile(x, y)));

  // On a haunt on their day: met; on a day they keep in: not.
  s.day = 30;
  const h = G.apHaunts('sarge')[0];
  let outDay = 30; while (!G.apOutToday('sarge', outDay) && outDay < 40) outDay++;
  let inDay = outDay + 1; while (G.apOutToday('sarge', inDay) && inDay < 50) inDay++;
  at(h[0], h[1]);
  s.day = outDay;
  const meet = G.apStrangersHere().map(c => c.pid);
  ok('on their haunt, on their day, they meet you', meet.includes('sarge'), JSON.stringify(meet));
  s.day = inDay;
  ok('on a day they keep in, they do not', !G.apStrangersHere().some(c => c.pid === 'sarge'));
  ok('the cruel go out every second day, the rest every third', G.apOutToday('vex_marlowe', 10) !== G.apOutToday('vex_marlowe', 11) && [0, 1, 2].filter(k => G.apOutToday('sarge', 30 + k)).length === 1);
  // Sporting rule.
  s.day = outDay; ap.lastHuntDay.sarge = outDay - 1;
  ok('the sporting rule stands: not two days running', !G.apStrangersHere().some(c => c.pid === 'sarge'));
  ap.lastHuntDay = {};

  // A tracker finds you anywhere on their day.
  let far = null;
  for (let y = 0; y < 9 && !far; y++) for (let x = 0; x < 9 && !far; x++) {
    if (G.isSafeTile(x, y)) continue;
    if (G.apHaunts('vex_marlowe').some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) <= 1)) continue;
    far = [x, y];
  }
  let vday = 30; while (!G.apOutToday('vex_marlowe', vday) && vday < 40) vday++;
  s.day = vday; at(far[0], far[1]);
  ok('a sadistic stranger you have not met keeps to their haunts', !G.apStrangersHere().some(c => c.pid === 'vex_marlowe'));
  ap.met.vex_marlowe = { encounters: 1 };
  const tr = G.apStrangersHere();
  ok('once met, a sadistic rival finds you anywhere on their day, first', tr.length && tr[0].pid === 'vex_marlowe' && tr[0].why === 'tracking', JSON.stringify(tr));
  ok('and apRollEncounter names them', G.apRollEncounter() === 'vex_marlowe');
  delete ap.met.vex_marlowe;

  // Noise: a group is heard from next door to a haunt.
  s.day = outDay;
  let nb = null;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const x = h[0] + dx, y = h[1] + dy;
    if (x < 0 || x > 8 || y < 0 || y > 8 || G.isSafeTile(x, y)) continue;
    if (G.apHaunts('sarge').some(([a, b]) => a === x && b === y)) continue;
    nb = [x, y]; break;
  }
  at(nb[0], nb[1]);
  const alone = G.apStrangersHere().some(c => c.pid === 'sarge');
  const ids = (v.roster || []).filter(id => id !== G.villagerId);
  v.party = ids.slice(0, 2);
  const grp = G.apStrangersHere().find(c => c.pid === 'sarge');
  ok('alone, next door to a haunt: not heard', !alone);
  ok('three of you next door to a haunt: heard, and they come', grp && grp.why === 'noise', JSON.stringify(grp));
  v.party = [];

  // A team of rivals: two established rivals who both track you.
  // Two sadistic strangers who go out on the same days (bounded search).
  const cruel = ['vex_marlowe', 'countess_sable', 'rax_dentist'];
  let pair = null, gday = null;
  for (let i = 0; i < cruel.length && !pair; i++) for (let j = i + 1; j < cruel.length && !pair; j++) {
    for (let d = 60; d < 64; d++) if (G.apOutToday(cruel[i], d) && G.apOutToday(cruel[j], d)) { pair = [cruel[i], cruel[j]]; gday = d; break; }
  }
  ok('prepared: two cruel strangers out on the same day', !!pair);
  s.day = gday; at(far[0], far[1]);
  ap.met = { [pair[0]]: { encounters: 2 }, [pair[1]]: { encounters: 3 } };
  ap.lastGroupDay = -999;
  const team = G.apRollGroupEncounter();
  ok('a team of rivals: the established rivals who would each meet you here', Array.isArray(team) && team.length === 2 && team.includes(pair[0]) && team.includes(pair[1]), JSON.stringify({ team, pair }));
  ap.met = { [pair[0]]: { encounters: 2 }, [pair[1]]: { encounters: 1 } };
  ok('one established rival is no team', G.apRollGroupEncounter() === null);

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
