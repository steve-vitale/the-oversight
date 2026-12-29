#!/usr/bin/env node
// test-stranger-body-name.js — a stranger killed in a fight lies there as
// 'Stranger' (alienPlayers.js: not known yet, so not named: "If you don't
// know, it doesn't show"). Once their armour comes off and they are known
// (apRevealAlien), the place says their name for the body, not "Stranger
// found dead here": corpses.js keeps the body's alienPid, apRevealAlien
// names their body, journeys.js liveBody reads the body's name now.
//
//   node scripts/test-stranger-body-name.js [seed]
//   node scripts/test-stranger-body-name.js --control   # the reveal leaves the body unnamed: must fail
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
const B = require(path.join(__dirname, 'lib', 'fight-choice-bot.js'));
const CONTROL = process.argv.includes('--control');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 7;

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}

(async () => {
  const { Game: G } = await loadGame({ seed, narration: true });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  // Prepared scene (as test-stranger-life-playloop.js): the System has come,
  // wave 1 is behind you, a wild place beside Haven with nothing on it.
  G.state.systemArrived = true;
  G.state.waveKills = { 1: 10 };
  const hx = G.map.px, hy = G.map.py, s = G.state.scholar;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    G.map.px = hx; G.map.py = hy;
    await quietLog(() => G.travelTo(hx + dx, hy + dy));
    if (G.tbfight && !G.tbfight.over) G.tbEnd('fled');
    if (!(G.isSafeTile && G.isSafeTile(G.map.px, G.map.py)) && (G.map.px !== hx || G.map.py !== hy)) break;
  }
  try { const m = G.playerMonster(); if (m) G.removeWorldMonster(m); } catch (e) { console.warn('[test] clear monster', e.message); }
  s.monster = null;
  ok('prepared scene: a wild place beside Haven', !(G.isSafeTile && G.isSafeTile(G.map.px, G.map.py)));

  const pid = 'pip_quindle';
  const name = G.apPersona(pid).name, first = name.split(' ')[0];
  // What the place says of the body in the moment before they are known.
  let before = null;
  const reveal = G.apRevealAlien;
  G.apRevealAlien = function (p, how) {
    if (p === pid && !before) before = G.placeRisk(G.map.px, G.map.py, 'light');
    if (CONTROL) { const keep = G.corpses().map(c => c.name); const r = reveal.apply(this, arguments); G.corpses().forEach((c, i) => { c.name = keep[i]; }); return r; }
    return reveal.apply(this, arguments);
  };

  // Prepared scene (2026-12-29, world P1): the armour comes off the body six
  // times in ten (alienPlayers.js apOnCombatEnd, Math.random() < 0.6); seed 7
  // was picked as one where it did, and the draws moved when every village
  // came to live each day. The strip is made sure here, at its own draw, on
  // the default seed only; the claims below are about what the place says.
  if (seed === 7) {
    const oce = G.apOnCombatEnd;
    G.apOnCombatEnd = function () { const mr = Math.random; let first = true; Math.random = () => { if (first) { first = false; return 0; } return mr(); }; try { return oce.apply(this, arguments); } finally { Math.random = mr; } };
  }
  s.health = G.maxHealth();
  ok('a stranger is seen coming (the standoff) and fought', G.strangerSight(pid) && !!G.strangerHere() && !!G.strangerFight());
  const f0 = G.tbfight, P = { fightChoices: () => G.fightChoices(), fightChoose: (id) => G.fightChoose(id) };
  f0.fighters.filter(x => x.alienPid).forEach(x => { x.hp = 3; });
  const st = B.state({});
  for (let g = 0; G.tbfight === f0 && !f0.over && g < 300; g++) {
    if (G.tbIsPlayerTurn()) { if (!B.turn(P, st)) G.tbPlayerWait(); } else G.tbAdvance();
  }
  ok('the fight ends with them dead', !!f0.over && G.corpses().some(c => c.alienPid === pid));
  // Seed 7 strips the armour (six times in ten), which brings the reveal.
  ok('the armour came off and they are known', G.apKnowsAlien(pid));
  ok('before they were known, the body was a stranger\'s ("Stranger found dead here")', before && /^Stranger found dead here$/.test(before.say), JSON.stringify(before));
  const risk = G.placeRisk(G.map.px, G.map.py, 'light');
  ok('once known, the place names the body: "' + first + ' found dead here"', risk.say === first + ' found dead here', risk.say);
  ok('and the why says the whole name', risk.why === name + ' was found dead here.', risk.why);
  ok('no Stranger left in what the place says', !/Stranger/.test(risk.say + ' ' + risk.why));
  const body = G.corpses().find(c => c.alienPid === pid);
  ok('the body itself carries their name', body && body.name === name, body && body.name);

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
