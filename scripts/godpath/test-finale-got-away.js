'use strict';
// The Finale's crew fight ends without a win because one of them got away: the
// screen says who, who fell, and that it is not finished. It used to say the
// coalition fell back. When the bearer is the one who leaves, it still does.
const K = require('./lib');
const T = K.reporter('finale-got-away');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  const said = [], say = G.say; G.say = function (t) { said.push(String(t)); return say.apply(this, arguments); };
  // The crew fight of a mustered dozen; ends: monster id -> 'dead' | 'away'.
  const NAME = { finale_crew: 'The Commercial Break', spoiler: 'The Spoiler', network_note: 'The Network Note' };
  G.monsterDisplayName = id => NAME[id] || id;
  const crew = (ends, result) => {
    K.newRun(G); if (G.tbfight && !G.tbfight.over) G.tbEnd('fled');
    G.tbfight = null; G.state.journey = null; G.state.worldMonsters = []; G.map.px = 6; G.map.py = 4; G.state.scholar.day = 80;
    const A = G.state.otherVillages.filter(o => o && o.id !== 'haven')[0];
    G.state.titans = { omens: { finale: { stage: 3, day: 78, warned: {} } }, campaigns: { finale: { started: true, crew: false, opening: false, startNeed: 12 } }, musters: { finale: { day: 79, outfitted: {}, haven: [], allies: Array.from({ length: 12 }, (_, i) => ({ villageId: A.id, vid: 'b' + i, name: 'Bo ' + i, hp: 80, provisioned: true, ate: true })) } } };
    G.startCombat('finale_crew');
    for (const m of G.tbfight.fighters.filter(x => x.kind === 'monster')) {
      const e = ends[(m.mdef || {}).id];
      if (e === 'dead') { m.alive = false; m.hp = 0; } else if (e === 'away') m.fled = true;
    }
    said.length = 0; G.tbEnd(result);
    return { line: said.find(x => /not finished|falls back/.test(x)) || '', all: said.join(' | '), c: G.state.titans.campaigns.finale };
  };

  T.section('one gets away');
  let r = crew({ finale_crew: 'dead', spoiler: 'dead', network_note: 'away' }, 'routed');
  T.ok('it says who got away', /Got away: The Network Note\./.test(r.line), r.line);
  T.ok('and who fell', /Fell: The Commercial Break; The Spoiler\./.test(r.line), r.line);
  T.ok('and that it is not finished', /It is not finished\..*The crew has to be faced again/.test(r.line) && !r.c.crew, r.line);
  T.ok('and never that you fell back', !/falls back/.test(r.all), r.line);

  T.section('nobody fell');
  r = crew({ finale_crew: 'away', spoiler: 'away', network_note: 'away' }, 'routed');
  T.ok('all of them are named, and nobody is said to have fallen', /Got away: The Commercial Break; The Spoiler; The Network Note\./.test(r.line) && !/Fell:/.test(r.line), r.line);

  T.section('you leave');
  r = crew({ finale_crew: 'dead' }, 'fled');
  T.ok('then it is the coalition that falls back', /The coalition falls back in good order/.test(r.line) && !/Got away/.test(r.line), r.line);

  T.section('all of them fall');
  r = crew({ finale_crew: 'dead', spoiler: 'dead', network_note: 'dead' }, 'won');
  T.ok('neither is said, and the crew is done', !r.line && r.c.crew === true, r.line);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
