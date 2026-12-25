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
  T.ok('and that it is not finished', /It is not finished\..*The crew has to be faced again/.test(r.line) && !r.c.crew, r.line);
  T.ok('and never that you fell back', !said.some(x => /falls back/.test(x)), r.line);

  T.section('nobody fell');
  r = crew({ finale_crew: 'away', spoiler: 'away', network_note: 'away' }, 'routed');
  T.ok('all of them are named, and nobody is said to have fallen', /Got away: The Commercial Break; The Spoiler; The Network Note\./.test(r.line) && !/Fell:/.test(r.line), r.line);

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
