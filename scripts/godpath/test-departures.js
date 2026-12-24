'use strict';
// Who left Haven or died, and why, said once on the night or at first light
// (blind study 1, B3: the count went 12 to 11 and nothing said who). Every
// removal passes betrayal.js removeVillager; noteDeparture keeps a line as
// Haven would know it, departuresTake says it once. Real callers: a lethal
// hurtVillager, a leaver (membership.js leaverLands), an ambush murder
// (simNpcAmbush) and an exile (severMembership).
const K = require('./lib'), T = K.reporter('departures');
(async () => {
  const G = await K.load({ seed: 20261225 });
  K.newRun(G);
  const v = G.state.village;
  const day = G.state.scholar.day;
  G.departuresTake(day, 'night'); // settle anything the new run did
  const others = () => (v.roster || []).filter(id => id !== G.villagerId);
  const pick = () => others()[0];
  const nameOf = (id) => String(G.displayName(id));

  // A death in the world, with its cause.
  const dead = pick(), deadName = nameOf(dead);
  G.hurtVillager(dead, 99999, 'monster', null, { monsterName: 'a beast' });
  T.ok('a lethal hurt takes them off the roster', !v.roster.includes(dead));

  // A leaver walks away.
  const leaver = pick(), leaverName = nameOf(leaver);
  const left = G.leaverLands(leaver);
  T.ok('the leaver is gone from the roster', !v.roster.includes(leaver), JSON.stringify(left));

  // An ambush murder: Haven does not know it was murder yet.
  const target = pick(), targetName = nameOf(target);
  const leader = others().find(id => id !== target);
  const realResolve = G.npcAmbushResolve;
  G.npcAmbushResolve = () => ({ outcome: 'killed' }); // force the outcome; the rest is the real path
  try { G.simNpcAmbush({ id: 'plot-t', leader, target, accomplices: [], kind: 'ambush' }); }
  finally { G.npcAmbushResolve = realResolve; }
  T.ok('the ambushed are off the roster', !v.roster.includes(target));

  const night = G.departuresTake(day, 'night');
  const has = (re) => night.some(t => re.test(t));
  T.ok('the night names the dead, with how they died', has(new RegExp(deadName + ' was killed by a beast')), JSON.stringify(night));
  T.ok('the night names the leaver', has(new RegExp(leaverName + ' left Haven')), JSON.stringify(night));
  T.ok('the ambushed only "did not come back" (no murder named before it is heard)',
    has(new RegExp(targetName + ' went out and did not come back')) && !night.some(t => /murder|ambush|killed/i.test(t) && t.indexOf(targetName) >= 0), JSON.stringify(night));
  T.ok('taken once: the night does not say them again', G.departuresTake(day, 'night').length === 0);

  // Overnight: an exile, said at first light.
  const ex = pick(), exName = nameOf(ex);
  G.severMembership(ex, 'exiled');
  const dawn = G.departuresTake(day + 1, 'dawn');
  T.ok('first light names one sent away overnight', dawn.some(t => t.indexOf(exName + ' was sent away from Haven') === 0), JSON.stringify(dawn));
  // Many who go the same way at once are one line, never a list of
  // strangers by description (the scatter sends most of Haven off together).
  const v2 = G.state.village;
  const rec = (name, how) => { v2.departed = (v2.departed || []).concat([{ vid: 'x' + name, name, how, day: day + 2, cause: null, dest: false, told: null }]); };
  for (const n of ['A person, maybe 50s, with grey hair', 'A person, maybe 30s, with a scar', 'Someone']) rec(n, 'scattered');
  const strangers = G.departuresTake(day + 2, 'night');
  T.ok('three strangers who scattered are one line with a count', strangers.length === 1 && strangers[0] === '3 people left Haven for the wild, alone.', JSON.stringify(strangers));
  for (const n of ['Mei', 'Raj', 'A person, maybe 40s, with a limp']) rec(n, 'exiled');
  const mixed = G.departuresTake(day + 2, 'dawn');
  T.ok('known names first, then the rest counted, the verb plural', mixed.length === 1 && mixed[0] === 'Mei, Raj and 1 other were sent away from Haven.', JSON.stringify(mixed));
  // Two who fled, one to another village and one into the wild: the lines
  // differ, so they stay two lines.
  v2.departed = v2.departed.concat([{ vid: 'xA', name: 'Ana', how: 'fled', day: day + 2, cause: null, dest: true, told: null }, { vid: 'xB', name: 'Bo', how: 'fled', day: day + 2, cause: null, dest: false, told: null }]);
  const apart = G.departuresTake(day + 2, 'night');
  T.ok('two who went different ways are two lines', apart.length === 2 && apart.includes('Ana ran from Haven to another village.') && apart.includes('Bo ran from Haven.'), JSON.stringify(apart));
  for (const n of ['Mei', 'Raj']) rec(n, 'fled');
  const two = G.departuresTake(day + 2, 'night');
  T.ok('two known names are joined with "and"', two[0] === 'Mei and Raj ran from Haven.', JSON.stringify(two));

  // A tribute before the Table is announced: the Table does not exist for
  // the player yet (Steve 2026-10-14, STEVE-ANSWERS.md), so it is not named.
  const pg = G.progState();
  pg.tableAnnounced = false;
  const tribute = { name: 'Ana', how: 'tribute' };
  T.ok('a tribute before the Table is announced does not name it', !/table/i.test(G.departureText(tribute)) && /tribute/.test(G.departureText(tribute)), G.departureText(tribute));
  pg.tableAnnounced = true;
  T.ok('once the Table is announced, the tribute names it', /given to the Table/.test(G.departureText(tribute)), G.departureText(tribute));
  pg.tableAnnounced = false;
  // The bearer's own death is the "who fell" card's, never a Gone line.
  const bearerName = nameOf(G.villagerId);
  G.noteDeparture(G.villagerId, 'killed');
  const afterBearer = G.departuresTake(day + 1, 'dawn');
  T.ok('the bearer is not said again under Gone from Haven', !afterBearer.some(t => t.indexOf(bearerName) === 0), JSON.stringify(afterBearer));
  T.ok('every removal kept a record', (v.departed || []).length >= 4, JSON.stringify(v.departed));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
