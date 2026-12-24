#!/usr/bin/env node
// test-playloop-roads.js: villagers' own roads at the evening and the fire
// (ledger C6; Steve 2026-12-15: "Each villager needs to pursue their own
// path to success and power. To varying degree of selfishness depending on
// personality."), on the real engine (src/js/playloop-roads.js):
// 1. The dawn (Game.endDay, the real wrap chain) records each villager's
//    road; nothing new since: nothing said.
// 2. What a day adds, through the game's own calls (npcGrantAbility, a
//    track level, a synergy, a calling, a god, a power used), is said by the
//    villager, felt and never named: no ability, synergy or path name, no
//    numbers, no "level".
// 3. Their sharing temperament sets whose the power is: a selfish villager
//    keeps it, a generous one gives it to Haven; when their calling is the
//    bearer's road they say so, as a rival or as company.
// 4. The lines are pure reads; the fire's section and the evening's line
//    carry them (S.PlayLoopRoads), and playloop.js draws both.
// Mutants: roads-* in scripts/mutants.json.
'use strict';
const fs = require('fs');
const path = require('path');
const K = require('./godpath/lib');
const T = K.reporter('playloop-roads');

(async () => {
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 7) });
  const S = globalThis.Scattering;
  K.newRun(G);
  G.state.systemArrived = true;
  const v = G.state.village;
  const people = v.roster.filter(id => id !== G.villagerId && !(G.getPerson(id) || {}).dead);
  const setSharing = (vid, sh) => { G.getPerson(vid).personality = Object.assign({}, G.getPerson(vid).personality, { sharing: sh }); };
  const [a, b, c] = people;
  setSharing(a, 'selfish'); setSharing(b, 'generous'); setSharing(c, 'pragmatic');
  const esc = s => String(s);

  // ---- 1. the dawn records each road ----
  T.section('the dawn');
  G.endDay();
  T.ok('the dawn records every living villager\'s road', !!(v.roadSnap && v.roadSnap.people && people.every(id => v.roadSnap.people[id])), JSON.stringify(Object.keys((v.roadSnap || {}).people || {}).length));
  T.ok('nothing new since the dawn: nothing said', G.villagerRoadsTonight().length === 0, JSON.stringify(G.villagerRoadsTonight()));

  // ---- 2. what the day adds, felt not named ----
  T.section('felt, never named');
  const abilities = G.data.abilities || [], synergies = G.data.synergies || [];
  const names = new Set();
  for (const x of abilities) { names.add(String(x.id)); if (x.name && String(x.name).length > 4) names.add(String(x.name).toLowerCase()); }
  for (const x of synergies) { names.add(String(x.id)); if (x.name && String(x.name).length > 4) names.add(String(x.name).toLowerCase()); }
  const pathIds = Object.keys((S.GODPATHS || {}).paths || {});
  const named = (text) => {
    const low = text.toLowerCase();
    const hit = [...names].find(n => n.length > 4 && new RegExp('\\b' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(low));
    const p = pathIds.find(id => new RegExp('\\b' + id + '\\b').test(low));
    return hit || p || (/\d/.test(text) ? 'a number' : null) || (/\blevel\b|\bxp\b|\bsynergy\b|\bability\b/.test(low) ? 'a game word' : null);
  };
  const pick = (vid) => G.villagerRoadsTonight().find(r => r.vid === vid);
  const hunterCard = abilities.find(x => x.lane === 'magic' && x.path === 'hunter' && !(x.unlock && x.unlock.type === 'ascension'));
  G.npcGrantAbility(a, hunterCard.id);
  let r = pick(a);
  T.ok('a new power is told by the one who got it', r && r.kind === 'ability', JSON.stringify(r));
  T.ok('it is felt in the terms of its road (the hunter\'s tracks)', r && /tracks/.test(r.text), r && r.text);
  T.ok('it names nothing', r && !named(r.text), r && named(r.text));
  // a track level (tracks.js npcXp granted), nothing else
  G.endDay();
  const xb = G.npcXp(b); xb.granted.craft = (xb.granted.craft || 0) + 1;
  r = pick(b);
  T.ok('a level is told as hands that learned', r && r.kind === 'level' && /hands/.test(r.text), JSON.stringify(r));
  T.ok('it names nothing', r && !named(r.text), r && named(r.text));
  // a synergy, a calling, a god: the most telling is said
  G.endDay();
  v.npcSynergies = v.npcSynergies || {}; v.npcSynergies[c] = (v.npcSynergies[c] || []).concat(['hammer_and_anvil']);
  r = pick(c);
  T.ok('two powers grown into one are told as such', r && r.kind === 'synergy', JSON.stringify(r));
  v.npcGodpath = v.npcGodpath || {}; v.npcGodpath[c] = { path: 'brawler', subclass: null, since: 1 };
  r = pick(c);
  T.ok('a calling found outranks it', r && r.kind === 'cls', JSON.stringify(r));
  v.npcGodhood = v.npcGodhood || {}; v.npcGodhood[c] = { recognized: {}, active: [{ id: 'unkillable' }] };
  r = pick(c);
  T.ok('a god\'s ascension outranks everything', r && r.kind === 'god', JSON.stringify(r));
  T.ok('no line names anything', G.villagerRoadsTonight().every(x => !named(x.text)), JSON.stringify(G.villagerRoadsTonight().map(x => [x.text, named(x.text)])));
  T.ok('the most telling news comes first', G.villagerRoadsTonight()[0].kind === 'god');
  // a power used out in the world today (the villager's own record)
  G.endDay();
  T.ok('a new dawn: yesterday is not news', G.villagerRoadsTonight().length === 0, JSON.stringify(G.villagerRoadsTonight()));
  G.tele('godpath_verb', { ability: 'leech', verb: 'leech_stance', who: a });
  r = pick(a);
  T.ok('a power used today is told', r && r.kind === 'used', JSON.stringify(r));

  // ---- 3. temperament: whose the power is; the bearer's road ----
  T.section('temperament');
  const CODA_SELF = /It is mine|Nobody else gets a say|decides who it is for/;
  const CODA_GIVE = /Haven's too|keeps one of us alive|not just for me/;
  const lineFor = (vid) => G.roadVoice(vid, 'ability', { path: 'forager' });
  T.ok('a selfish villager keeps it for themselves', CODA_SELF.test(lineFor(a)) && !CODA_GIVE.test(lineFor(a)), lineFor(a));
  T.ok('a generous villager gives it to Haven', CODA_GIVE.test(lineFor(b)) && !CODA_SELF.test(lineFor(b)), lineFor(b));
  T.ok('a pragmatic villager is neither', !CODA_SELF.test(lineFor(c)) && !CODA_GIVE.test(lineFor(c)), lineFor(c));
  // the bearer's own road: named a class on the villager's calling
  // the selfish one walks the hunter's road: two more of its powers
  for (const x of abilities.filter(x => x.lane === 'magic' && x.path === 'hunter' && x.id !== hunterCard.id && !(x.unlock && x.unlock.type === 'ascension')).slice(0, 2)) G.npcGrantAbility(a, x.id);
  const call = G.villagerCalling(a);
  const s = G.state.scholar;
  s.godpath = { path: call && call.path, subclass: null, since: 1 };
  T.ok('fixture: the selfish villager has a calling', !!(call && call.path), JSON.stringify(call));
  T.ok('on the bearer\'s road, the selfish one is a rival', /Only one of us gets to the end/.test(lineFor(a)), lineFor(a));
  const callB = G.villagerCalling(b);
  s.godpath = callB && callB.path ? { path: callB.path, subclass: null, since: 1 } : null;
  T.ok('on the bearer\'s road, the generous one is company', !callB || /Nobody should walk it alone/.test(lineFor(b)), lineFor(b));
  s.godpath = { path: 'none_of_theirs', subclass: null, since: 1 };
  T.ok('off the bearer\'s road, no word of it', !/same road/i.test(lineFor(a)), lineFor(a));
  s.godpath = null;

  // ---- 4. pure reads, and what the screens draw ----
  T.section('the screens');
  const before = JSON.stringify(G.state);
  G.villagerRoadsTonight(); G.villagerRoadSnapshot(); G.roadVoice(a, 'used');
  const night = S.PlayLoopRoads.nightSec(G, esc, 1), evening = S.PlayLoopRoads.eveningLine(G, esc);
  T.ok('reading the roads changes nothing', JSON.stringify(G.state) === before);
  const top = G.villagerRoadsTonight()[0];
  T.ok('the fire\'s section carries the most telling one, by name', /Their own roads/.test(night) && night.includes(top.name) && night.includes(top.text), night);
  T.ok('the evening\'s line carries its first sentence, by name', evening.includes(top.name) && evening.includes(top.text.split(/(?<=[.!?])\s/)[0]) && !evening.includes(top.text), evening);
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'playloop.js'), 'utf8');
  T.ok('playloop.js draws the fire\'s section on the night screen', /S\.PlayLoopRoads\.nightSec\(g, esc, 1\)/.test(src) && /roads: \{ name: 'Their own roads', n: roadsN, short: roads,/.test(src) && /\$\{sec\('roads'\)\}/.test(src)); // the night's sections fold (fitNight, w10 2026-12-24): drawn through sec('roads')
  // The evening fire (w10 2026-12-23, design changed on purpose): a villager's word on their own road is on their own row in Haven's people, its first sentence in quotes, and the people line says a word is waiting.
  const plh = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'playloop-haven.js'), 'utf8');
  T.ok('the evening fire puts their word on their own row in Haven\'s people', /g\.villagerRoadsTonight\(\)/.test(src) && /H\.peoplePanel\(roads, fl\.haven\.fire\)/.test(src) && /R\[p\.vid\] \? \`“\$\{first\(R\[p\.vid\]\)\}”\`/.test(plh) && /A word from /.test(src));
  const idx = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  T.ok('index.html loads it before the play loop and the time settlement', idx.indexOf('playloop-roads.js') > 0 && idx.indexOf('playloop-roads.js') < idx.indexOf('timeSettlement.js') && idx.indexOf('playloop-roads.js') < idx.indexOf('src/js/playloop.js'));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
