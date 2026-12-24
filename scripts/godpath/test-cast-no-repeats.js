// test-cast-no-repeats: no two people in a cast are given the same dream,
// wound, year or kin line, and Vermont is hill country (blind study 1 item M1,
// 2026-12-23: "the exact same dream", "salt marshes" for rural Vermont).
//
// Run: node scripts/godpath/test-cast-no-repeats.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-cast-no-repeats');

(async () => {
  const G = await K.load({ seed: 84106 });
  const LS = G.data.lifeseeds;
  let casts = 0, dupWant = 0, dupWound = 0, dupEvent = 0, dupKin = 0, dupLand = 0, marsh = 0, towns = 0;
  // A filled line back to its template: names and places are the only holes.
  const rx = t => new RegExp('^' + t.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/(the )?\{[a-z]+\}/g, '.+').replace('longer than they do', 'longer than .+') + '$');
  const tmpl = (list, line) => { const i = list.findIndex(t => rx(t).test(line)); return i < 0 ? line : i; };
  const dup = xs => xs.length - new Set(xs).size;
  for (let i = 0; i < 12; i++) {
    G.genRoster('rural Vermont');
    const cast = G.generatedRoster; casts++;
    const ls = cast.map(c => c.lifeseed);
    dupWant += dup(ls.map(l => tmpl(LS.wants, l.want)));
    dupWound += dup(ls.map(l => tmpl(LS.wounds, l.wound)));
    dupEvent += dup(ls.map(l => tmpl(LS.events, l.event)));
    dupKin += dup([].concat(...ls.map(l => l.people.map(p => p.relation + ':' + tmpl((LS.kin.find(k => k.relation === p.relation) || { fates: [] }).fates, p.fate)))));
    towns += dup(ls.map(l => l.hometown));
    for (const l of new Set(ls.map(l => l.regionLand))) if (cast.filter(c => c.backstory.includes(l)).length > 1) dupLand++;
    if (cast.some(c => c.lifeseed.regionId === 'new_england_inland' && /salt marsh|rocky shore/.test(c.backstory))) marsh++;
    if (i === 0) T.ok('fixture: a cast of people from Vermont', cast.length >= 4 && ls.filter(l => l.regionId === 'new_england_inland').length >= 4, ls.map(l => l.regionId));
  }
  T.ok('no dream twice in a cast', dupWant === 0, dupWant);
  T.ok('no wound twice', dupWound === 0, dupWound);
  T.ok('no year twice', dupEvent === 0, dupEvent);
  T.ok('no kin line twice (the sister who had just moved to the city)', dupKin === 0, dupKin);
  T.ok('no hometown twice', towns === 0, towns);
  T.ok('the land is described once a cast', dupLand === 0, dupLand);
  T.ok('Vermont is not a salt marsh', marsh === 0, marsh);
  T.ok('coastal New England is still there', (() => { const r = G.lifeseedRegion({ homeRegion: 'Portland, Maine', originTags: ['maine'] }); return r.id === 'new_england' && /salt marshes/.test(r.land); })());
  // control: with the memory of what was given out wiped before each person, repeats come back
  const gen = G.genLifeseed; let again = 0;
  G.genLifeseed = function () { this._usedSeedLines = new Map(); return gen.apply(this, arguments); };
  for (let i = 0; i < 20; i++) { G.genRoster('rural Vermont'); const w = G.generatedRoster.map(c => c.lifeseed); again += dup(w.map(l => tmpl(LS.wants, l.want))) + dup(w.map(l => l.hometown)); }
  G.genLifeseed = gen;
  T.ok('control: without that memory they repeat', again > 0, again);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
