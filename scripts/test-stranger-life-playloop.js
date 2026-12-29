#!/usr/bin/env node
// test-stranger-life-playloop.js — C2: the alien players' life past the
// standoff is played in the play loop (ledger alienPlayers). A stranger seen
// coming on a place (alienPlayers.js strangerSight, standoff.js) and fought
// (strangerFight) is played on the place screen's card (fightChoices.js
// fightInPlace: a person is kind 'hostile'), not the classic grid; what the
// fight's end says (the defeat beat, the armour stripped off the body, the
// reveal it brings, the crowd) is in the place screen's line source after
// the last press (systemFeed.js playLines); the dead stay dead (no new
// sighting); a group of rivals comes in turn, each fight on the card
// (apStartGroupEncounter, the tbEnd chain on state.alienGroup).
// A reveal the line under the place cut short reaches first light whole:
// test-alien-reveal-dawn.js. Their gear on the card: test-stranger-gear.js.
//
//   node scripts/test-stranger-life-playloop.js [seed]
//   node scripts/test-stranger-life-playloop.js --control   # strangers sent to the grid: must fail
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
const B = require(path.join(ROOT, 'scripts', 'lib', 'fight-choice-bot.js'));
const CONTROL = process.argv.includes('--control');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 7;

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}
const text = (e) => (e && typeof e === 'object') ? String(e.text || '') : String(e || '');

(async () => {
  const { Game: G } = await loadGame({ seed, narration: true });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  if (CONTROL) { const ip = G.fightInPlace; G.fightInPlace = function () { const f = G.tbfight; return f && f.fighters.some(m => m.alienPid) ? false : ip.apply(this, arguments); }; }
  // Prepared scene: the System has come and wave 1 is behind you; a wild
  // place beside Haven with nothing else on it.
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

  // Prepared scene (2026-12-29, world P1): the armour comes off the body six
  // times in ten (alienPlayers.js apOnCombatEnd, Math.random() < 0.6); seed 7
  // was picked as one where it did, and the draws moved when every village
  // came to live each day. The strip is made sure here, at its own draw, on
  // the default seed only; the claims are about what the place screen says.
  if (seed === 7) {
    const oce = G.apOnCombatEnd;
    G.apOnCombatEnd = function () { const mr = Math.random; let first = true; Math.random = () => { if (first) { first = false; return 0; } return mr(); }; try { return oce.apply(this, arguments); } finally { Math.random = mr; } };
  }
  // One fight played from the card only. The strangers are left on 3 health
  // so the card's own strikes finish them (a prepared kill: the reward path).
  const P = { fightChoices: () => G.fightChoices(), fightChoose: (id) => G.fightChoose(id) };
  function play(label) {
    const f0 = G.tbfight;
    if (!f0 || f0.over) return { started: false };
    for (let g = 0; g < 40 && !f0.over && !G.tbIsPlayerTurn(); g++) G.tbAdvance();
    const r = { started: true, pids: f0.fighters.filter(x => x.alienPid).map(x => x.alienPid), inPlace: !!G.fightInPlace(), mark: null, grid: 0 };
    const v = G.fightChoices();
    r.drawn = !!(v && v.mine && v.choices.length); if (process.env.SHOW) console.log(v.choices.map(c => c.id + '=' + c.label).join(' | '));
    r.strike = !!(v && v.choices.some(c => /^(act:strike|move:close):ap_/.test(c.id)) && v.choices.some(c => /^act:talk:ap_/.test(c.id)));
    f0.fighters.filter(x => x.alienPid).forEach(x => { x.hp = 3; });
    s.health = G.maxHealth();
    const st = B.state({});
    let g = 0;
    while (G.tbfight === f0 && !f0.over && g++ < 300) {
      if (G.tbIsPlayerTurn()) {
        // The card is the only control: a turn the card does not take is a turn on the grid.
        if (!G.fightInPlace()) { r.grid++; G.tbPlayerWait(); continue; }
        r.mark = { at: G.log[G.log.length - 1] };
        if (!B.turn(P, st)) G.tbPlayerWait();
      } else G.tbAdvance();
    }
    r.over = !!f0.over;
    r.lines = r.mark ? G.playLines(r.mark).map(x => x.text) : [];
    console.log('# ' + label + ': ' + r.pids.join(',') + ' in place ' + r.inPlace + ', grid turns ' + r.grid + '; after the last press: ' + r.lines.length + ' lines');
    return r;
  }

  // ---- one stranger, through the standoff ----
  const pid = 'pip_quindle';
  s.health = G.maxHealth();
  ok('a stranger is seen coming on the place (the standoff)', G.strangerSight(pid) && !!G.strangerHere());
  ok('the standoff opens their fight', !!G.strangerFight());
  const one = play('one');
  ok('their fight is played on the place screen\'s card, not the grid', one.inPlace && one.grid === 0, JSON.stringify({ inPlace: one.inPlace, grid: one.grid }));
  ok('the card draws choices for it: a way at them (close in or strike) and words for them', one.drawn && one.strike);
  ok('the fight ends', one.over);
  const has = (re) => one.lines.some(t => re.test(t));
  ok('the defeat beat is said on the place screen after the last press', has(/goes still|lies still|is dead/));
  // The armour comes off the body six times in ten (apOnCombatEnd); the
  // default seed is one where it does.
  const stripped = has(/You strip alien \w+ from their body/);
  if (seed === 7) ok('the armour stripped off the body is said there (seed 7 strips it)', stripped);
  else console.log('# seed ' + seed + ': armour stripped ' + stripped);
  if (stripped) {
    ok('the reveal it brings is said there, by name', has(/You understand now: that wasn't human\. That was Pip Quindle/));
    ok('the armour is in the pack', (s.inventory || []).some(it => /^alien_/.test(it && (it.itemId || it.id))));
    ok('they are known now', G.apKnowsAlien(pid));
  }
  ok('they are dead', G.apIsDead(pid));
  ok('the dead are not seen coming again', !G.strangerSight(pid));

  // ---- a group of rivals, in turn ----
  s.health = G.maxHealth();
  const pids = ['sarge', 'howl', 'bibi'];
  ok('a group of rivals arrives', !!G.apStartGroupEncounter(pids));
  const seen = [];
  for (let k = 0; k < pids.length + 1; k++) {
    const r = play('group ' + k);
    if (!r.started) break;
    seen.push(r);
  }
  ok('each of the group is fought in turn', seen.length === pids.length && seen.every((r, i) => r.pids[0] === pids[i] && r.over), JSON.stringify(seen.map(r => r.pids)));
  ok('every one of their fights is on the card', seen.length === pids.length && seen.every(r => r.inPlace && r.grid === 0 && r.drawn), JSON.stringify(seen.map(r => [r.inPlace, r.grid, r.drawn])));
  ok('the group is done once all are down', !G.state.alienGroup && (!G.tbfight || G.tbfight.over));

  console.log((fail ? 'FAIL' : 'PASS') + ' stranger-life-playloop' + (CONTROL ? ' (control)' : '') + ': ' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
