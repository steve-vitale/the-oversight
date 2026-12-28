'use strict';
// The Finale's crew fight that ends without a win: the screen says who got away
// or is still to face, who fell, and the dead stay dead when you come back.
// The fight itself ends when they fall or you leave, never because the ones
// left on your side stand a step out of reach.
const K = require('./lib');
const T = K.reporter('finale-got-away');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  const said = [], say = G.say; G.say = function (t) { said.push(String(t)); return say.apply(this, arguments); };
  const id = m => (m.mdef || {}).id, foes = () => G.tbfight.fighters.filter(x => x.kind === 'monster'), foe = k => foes().find(m => id(m) === k);
  const piece = () => G.worldMonsters().filter(w => w.id === 'finale_crew');
  // A mustered dozen at the crew's place.
  const place = c => {
    K.newRun(G); if (G.tbfight && !G.tbfight.over) G.tbEnd('fled');
    G.tbfight = null; G.state.journey = null; G.state.worldMonsters = []; G.map.px = 6; G.map.py = 4; G.state.scholar.day = 80; G.state.systemArrived = true;
    const A = G.state.otherVillages.filter(o => o && o.id !== 'haven')[0];
    G.state.titans = { omens: { finale: { stage: 3, day: 78, warned: {} } }, slain: {}, campaigns: { finale: Object.assign({ started: true, crew: false, opening: false, startNeed: 12 }, c) }, musters: { finale: { day: 79, outfitted: {}, haven: [], allies: Array.from({ length: 12 }, (_, i) => ({ villageId: A.id, vid: 'b' + i, name: 'Bo ' + i, hp: 80, provisioned: true, ate: true })) } } };
    G.spawnWorldMonster({ id: 'finale_crew' }, 6, 4, { titan: true });
  };
  const start = () => { G.startCombat('finale_crew'); return foes(); };
  // ends: monster id -> 'dead' | 'away' | health left.
  const end = (ends, result) => {
    for (const m of foes()) { const e = ends[id(m)]; if (e === 'dead') { m.alive = false; m.hp = 0; } else if (e === 'away') m.fled = true; else if (e) m.hp = e; }
    said.length = 0; G.tbEnd(result);
    return { line: said.find(x => /not finished|falls back/.test(x)) || '', c: G.state.titans.campaigns.finale };
  };
  const crew = (ends, result) => { place(); start(); return end(ends, result); };

  T.section('one gets away');
  let r = crew({ finale_crew: 'dead', spoiler: 'dead', network_note: 'away' }, 'routed');
  T.ok('it says who got away', /Got away: The Network Note\./.test(r.line), r.line);
  T.ok('and who fell', /Fell: The Commercial Break; The Spoiler\./.test(r.line), r.line);
  T.ok('and that it is not finished', /It is not finished\..*Whoever is left has to be faced again/.test(r.line) && !r.c.crew, r.line);
  T.ok('and never that you fell back', !said.some(x => /falls back/.test(x)), r.line);

  T.section('nobody fell');
  r = crew({ finale_crew: 'away', spoiler: 'away', network_note: 'away' }, 'routed');
  T.ok('all of them are named, and nobody is said to have fallen', /Got away: The Commercial Break; The Spoiler; The Network Note\./.test(r.line) && !/Fell:/.test(r.line), r.line);

  T.section('you leave');
  place(); start(); foe('network_note').hp -= 5;
  T.ok('with all of them up it says so, short enough for the button', /Still to face: all three, one of them hurt\.$/.test(G.assaultLeaveNote()), G.assaultLeaveNote());
  place(); start(); foe('finale_crew').alive = false; foe('finale_crew').hp = 0; foe('spoiler').hp = 100;
  const leave = G.assaultLeaveNote();
  T.ok('before you do, it says what leaving means: who is still to face, and how hurt', /^The assault ends\. Still to face: The Spoiler \(badly hurt\); The Network Note\.$/.test(leave), leave);
  const run = G.fightChoices ? G.fightChoices().choices.filter(c => /^escape:/.test(c.id)) : [];
  T.ok('on the way out itself', run.length > 0 && run.every(c => c.promise.includes('Still to face: The Spoiler')), run.map(c => c.promise).join(' | '));
  r = end({}, 'fled');
  T.ok('then it is the coalition that falls back, and who is left is said', /The node holds\. Still to face: The Spoiler \(badly hurt\); The Network Note\. The coalition falls back in good order/.test(r.line) && !/Got away/.test(r.line), r.line);

  T.section('one screen to the end');
  const home = G.playerAtHaven; G.playerAtHaven = () => true;
  try {
    place(); start(); const whole = G.fightInPlace(); foe('finale_crew').alive = false; foe('finale_crew').hp = 0;
    T.ok('a step from Haven, the fight stays in the place screen when the Break falls', whole && G.fightInPlace());
    // Design change on purpose (C11 2026-12-27): a fight at Haven is on
    // the place screen too once raids passed parity, so the same two on no
    // march at Haven no longer leave it (was: 'control: ... are not').
    G.state.titans._fight = null; T.ok('the same two on no march, at Haven, stay on it too', G.fightInPlace());
    G.state.titans._fight = { campaign: 'finale_crew', titan: null, day: 80 }; foe('spoiler').hp = 100; end({}, 'fled');
  } finally { G.playerAtHaven = home; }

  T.section('the dead stay dead');
  T.ok('the place on the map is still there, at once', piece().length === 1 && piece()[0].tx === 6 && piece()[0].ty === 4, JSON.stringify(piece()));
  T.ok('under the name of whoever is left', G.monsterDisplayName('finale_crew') === 'the rest of the crew' && G.worldPieceLook(piece()[0]) === 'spoiler', G.monsterDisplayName('finale_crew'));
  if (G.titanRestoreAbsent) G.titanRestoreAbsent();
  T.ok('dawn does not put a second one there', piece().length === 1);
  let on = start();
  T.ok('the Break is not in the next fight, the others are', on.map(id).sort().join() === 'network_note,spoiler', on.map(id).join());
  T.ok('hurt as you left them', foe('spoiler').hp === 100, String(foe('spoiler').hp));
  T.ok('and the turn order holds nobody who is not there', G.tbfight.order.every(k => G.tbFighter(k)) && !!G.tbFighter(G.tbfight.order[G.tbfight.turnIdx]), G.tbfight.order.join());
  T.ok('it says who it is', said.some(x => /What is left of the crew: The Spoiler \(badly hurt\); The Network Note/.test(x)));
  r = end({ spoiler: 'dead' }, 'fled'); on = start();
  T.ok('and again after the next one falls', on.map(id).join() === 'network_note' && piece().length === 0, on.map(id).join());
  r = end({ network_note: 'dead' }, 'won');
  T.ok('the last of them ends it', r.c.crew === true && piece().length === 0 && G.worldMonsters().some(w => w.id === 'finale_opening'), JSON.stringify(r.c));

  T.section('an older save');
  place({ crewWounds: [{ id: 'network_note', hp: 300 }] }); on = start();
  T.ok('a Break that had already come back stays as it is', on.map(id).sort().join() === 'finale_crew,network_note', on.map(id).join());

  T.section('nobody has run');
  place(); start(); foe('finale_crew').alive = false; foe('finale_crew').hp = 0;
  const f = G.tbfight, p = G.tbFighter('p');
  for (const x of f.fighters) if (x.kind === 'ally' || x.kind === 'villager') x.fled = true;
  foe('spoiler').mx = foe('spoiler').my = 0; foe('network_note').mx = 1; foe('network_note').my = 0; for (const m of foes()) { m.telegraph = null; m.approach = { gap: 1, round: 0, met: true }; }
  const max = G.tbGridMax(); p.mx = p.my = max; f.round = 40;
  T.ok('with your last ones out of reach the fight goes on', !G.tbEndCheck() && !f.over && !foes().some(m => m.fled), String(f.result));
  // It cannot stand still for ever: they come to you, and the way out is there.
  let hit = 0; const gap = () => Math.min(...f.fighters.filter(m => m.kind === 'monster').filter(m => m.alive).map(m => G.fighterDistTo(m, p.mx, p.my) - G.tbMonsterReach(m))), g0 = gap(); let n = 0, out = true;
  while (!f.over && n++ < 400 && gap() > 0 && !hit) { if (p.hp < p.maxHp) hit = f.round; if (G.tbIsPlayerTurn()) { out = out && G.fightChoices().choices.some(c => /^escape:/.test(c.id)); G.tbPlayerWait(); } else G.tbAdvance(); }
  T.ok('they come to you, and strike', g0 > 0 && (gap() <= 0 || hit || f.result === 'lost') && f.round <= 70, `${g0} out of reach, then ${gap()}, hit in round ${hit}, now ${f.round}, ${f.result}`);
  T.ok('and you can leave at any turn', out);

  T.section('all of them fall');
  r = crew({ finale_crew: 'dead', spoiler: 'dead', network_note: 'dead' }, 'won');
  T.ok('neither is said, and the crew is done', !r.line && r.c.crew === true, r.line);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
