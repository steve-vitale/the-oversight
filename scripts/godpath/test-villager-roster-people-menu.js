'use strict';
// The play loop's "People" row opens the System's villager roster
// (villager-roster.js). Before the System arrives the roster is not
// available and officeRosterHTML() is empty (rule after_the_system), so on
// day 1 the row opened an empty card. The menu now shows People only when
// the roster is available, as the classic view already gates its roster
// button on state.systemArrived.
//
// playloop.js does not load in node (it needs a document), so the menu's
// gate is read from source here; the rendered menu was checked at 390x844
// with trusted touch (evidence/2026-12-16/people-menu/README.md).
const K = require('./lib');
const T = K.reporter('People menu: no empty roster before the System');

(async () => {
  const G = await K.load({ seed: 7 });
  K.newRun(G);
  T.ok('day 1: the System has not arrived', !G.state.systemArrived && G.state.scholar.day === 1);
  T.ok('day 1: the roster is not available', G.officeRoster().available === false);
  T.ok('day 1: the roster markup is empty (the card had nothing to show)', G.officeRosterHTML() === '');
  G.state.systemArrived = true;
  T.ok('after the System: the roster is available', G.officeRoster().available === true);
  T.ok('after the System: the card says something, even before a snapshot', G.officeRosterHTML().length > 0);

  const pl = K.readSrc('src/js/playloop.js');
  const sheet = pl.slice(pl.indexOf('function menuSheet('), pl.indexOf('function menuSheet(') + 1400);
  T.ok('the menu reads the roster availability', /officeRoster\(\)\.available/.test(sheet));
  T.ok('People is added only when the roster is available', /roster \? \[\['people', 'People'\]\] : \[\]/.test(sheet) && !/\['pack', 'Pack'\], \['people', 'People'\]/.test(sheet));
  T.ok('the People handler still opens the roster', /k === 'people' && u\.openRoster/.test(pl));

  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
