// test-camp-voices: the first sight of a camp and the first sit at its fire
// are said in that camp's own words, by what it lives on and how it is doing,
// and never twice in a run (blind study 1 item L, 2026-12-23).
//
// Run: node scripts/godpath/test-camp-voices.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-camp-voices');

(async () => {
  const G = await K.load({ seed: 84105, narration: true });
  K.newRun(G);
  const said = () => G.log.map(l => String(l.text || l));
  const vs = G.state.otherVillages; vs.forEach(v => G.ensureFaces(v)); const s = G.state.scholar;
  T.ok('fixture: several camps', vs.length >= 3, vs.length);

  T.section('through the real calls');
  G.log = [];
  for (const v of vs) { G.map.px = v.x; G.map.py = v.y; G.checkVillageProximity(); }
  const sights = said().filter(t => / — \d+ people, \d+ days? in\. /.test(t));
  T.ok('each camp is seen once', sights.length === vs.length, [sights.length, vs.length]);
  const strip = t => { for (const v of vs) t = t.split(v.name).join('#'); return t; };
  const open = sights.map(t => strip(t).split(/# — \d+ people/)[0]), end = sights.map(t => t.trim().split(/(?<=[.!?])\s/).pop());
  T.ok('no two open or close alike', new Set(open).size === open.length && new Set(end).size === Math.min(end.length, 7), JSON.stringify([open, end]));
  const sits = [];
  for (const v of vs) { G.map.px = v.x; G.map.py = v.y; v.trust = 0; v.lastTalkDay = null; const n = G.log.length; G.villageTalk(v.id); sits.push(strip(said().slice(n).join('\n'))); }
  const fixed = 'You sit with #. Wary eyes, polite nods.';
  T.ok('no two first sits are alike', new Set(sits.map(t => t.split('\n')[0])).size === vs.length, JSON.stringify(sits, null, 1));
  T.ok('every sit still says something of the welcome', sits.every(t => t.length > 80));

  T.section('what it is, how it is');
  const camp = (id, o) => Object.assign({ id, name: 'Testholt ' + id, population: 9, pantryKcal: 90000, knowledgeProfile: { focus: 'fisher' }, opinion: 0 }, o);
  const words = { fisher: /smoke racks|boat|scales|hook/, forager: /pickings|basket|walked past|three piles/, farmer: /beds|dirt|weeding|bench/, scavenger: /car seat|radio|measuring jug|keys/ };
  for (const f of Object.keys(words)) { G.state.campSaid = []; const t = G.campFirstSit(camp(f, { knowledgeProfile: { focus: f } })); T.ok('a ' + f + ' camp sounds like one', words[f].test(t), t); }
  G.state.campSaid = [];
  T.ok('a hungry camp shows it', /mostly water|holes in their belts|Nobody offers you food/.test(G.campFirstSit(camp('h', { pantryKcal: 0 }))));
  T.ok('control: a fed one does not', !/mostly water|holes in their belts|Nobody offers you food/.test(G.campFirstSit(camp('f'))));
  T.ok('one that thinks ill of Haven lets you feel it', /heard of Haven|checking it for cracks/.test(G.campFirstSit(camp('c', { opinion: -30, pantryKcal: 60000 }))));

  T.section('no repeats, and nothing cut');
  G.state.campSaid = [];
  const all = []; for (let i = 0; i < 10; i++) all.push(G.campFirstSit(camp('n' + i, { name: 'Same' })).split(/(?<=[.!?"])\s/)[0]);
  T.ok('ten camps of one kind: ten openings', new Set(all).size === 10, JSON.stringify(all));
  G.state.campSaid = [];
  let seen = ''; for (let i = 0; i < 12; i++) seen += G.campFirstSit(camp('o' + i, { name: 'Same' }));
  T.ok('the old words are still in the game', /Wary eyes, polite nods\./.test(seen) && /what the sky did last week/.test(seen) && /Let them learn your face\./.test(seen));
  let rolled = 0; const R = Math.random; Math.random = () => { rolled++; return R(); }; G.campFirstSit(camp('z')); Math.random = R;
  T.ok('no dice', rolled === 0, rolled);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
