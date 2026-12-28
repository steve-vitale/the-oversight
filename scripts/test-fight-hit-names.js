#!/usr/bin/env node
// test-fight-hit-names.js — the fight log names whoever is hit by a name, never
// by the monster's internal id (lead 2026-12-28: "Rahul hits finale for 6."
// on the Table's trial card, whose title reads "The Finale"). The source is
// game.js tbDamage's hit line and encShortLabel: 25 monsters' encounter
// shortName is only their id ("finale", "spool", "strike"), which is not a
// name. Now an id-only shortName is no label, and the hit line names the
// target as the card does ("the Finale"); a real short label keeps its
// article ("the hum-mouse").
//
// For every monster in monsters.json, with the System arrived (true names
// shown), one of Haven's people hits it once through the engine's tbDamage.
//
//   node scripts/test-fight-hit-names.js
'use strict';
const K = require('./godpath/lib');
const F = require('./lib/fight-fixture');

(async () => {
  const T = K.reporter('fight-hit-names');
  const Game = await K.load({ seed: 9101 });
  const all = Game.data.monsters || [];
  const big = (md) => !!(md.campaignOnly || (Game.isTitan && Game.isTitan(md.id)));
  const idLeaks = [], unnamed = [], lines = {};
  for (let i = 0; i < all.length; i++) {
    const md = all[i];
    let mf = null;
    try { mf = big(md) ? F.meetTitan(Game, md.id, { i, known: true }) : F.meet(Game, md.id, { i, known: true }); } catch (e) { unnamed.push(md.id + ': ' + e.message); continue; }
    if (!mf || !Game.tbfight) { unnamed.push(md.id + ': no fight'); continue; }
    Game.state.systemArrived = true;
    const t = Game.tbfight.fighters.find(x => x.kind === 'monster' && (x.mdef || {}).id === md.id && x.alive) || mf;
    t.hp = Math.max(t.hp, 500);
    const said = K.captureSays(Game);
    Game.tbDamage(t.key, 3, 'Rahul', null);
    said.restore();
    const line = said.find(l => /^Rahul hits /.test(l));
    lines[md.id] = line || null;
    if (!line) { unnamed.push(md.id + ': no hit line (' + said.slice(0, 2).join(' / ') + ')'); continue; }
    const who = line.replace(/^Rahul hits /, '').replace(/ for \d+\.$/, '');
    const bare = who.replace(/ \d+$/, '').replace(/^the /, '');
    // The id as written ("finale"); a display name that only shares its word
    // ("Gavel", "Dustboar") is that monster's name.
    if (bare === md.id && bare !== md.name) idLeaks.push(md.id + ': ' + line);
  }
  T.ok('every monster is hit once and the line is said', unnamed.length === 0, unnamed.join(' | '));
  T.ok('no hit line names a monster by its internal id', idLeaks.length === 0, idLeaks.join(' | '));
  T.ok('the Finale is "the Finale", as its card title reads', lines.finale === 'Rahul hits the Finale for 3.', lines.finale);
  T.ok('a real short label keeps its article (the hum-mouse)', /^Rahul hits the hum-mouse( \d+)? for 3\.$/.test(lines.hummice || ''), lines.hummice);
  // Before the System: the strange descriptor, never a true name or an id.
  F.meetTitan(Game, 'finale', { i: 1, known: false });
  Game.state.systemArrived = false;
  const fin = Game.tbfight.fighters.find(x => x.kind === 'monster' && (x.mdef || {}).id === 'finale');
  fin.hp = Math.max(fin.hp, 500);
  const said = K.captureSays(Game);
  Game.tbDamage(fin.key, 3, 'Rahul', null);
  said.restore();
  const l0 = said.find(l => /^Rahul hits /.test(l)) || '';
  T.ok('before the System, the descriptor, not "finale" or "the Finale"', l0 && !/\bfinale\b/i.test(l0), l0);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
