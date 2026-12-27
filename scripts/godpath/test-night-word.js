// test-night-word: dawn tells what the night brought, a set snare can be
// looked at where it stands, and a villager who waits for you at sunup can be
// walked out with (blind study 1 items P, W and U, 2026-12-23).
//
// The real engine from the sim harness: a snare set with the game's own call
// and a real night; the errand the wake-up speech gives; a promised pantry
// run built and accepted by the conversation's own calls. The night's rolls
// are pinned only to choose which of the engine's own outcomes is read.
// Controls: with the listener taken off checkTraps the dawn is silent; with
// nobody waiting no plan is offered.
//
// Run: node scripts/godpath/test-night-word.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-night-word');

(async () => {
  const G = await K.load({ seed: 84100, narration: true });
  const s = () => G.state.scholar;
  const fresh = () => {
    K.newRun(G);
    G.state.worldMonsters = []; G.state.activeContest = null; s().activeQuest = null;
    const v = G.state.village; v.npcInside = {}; v.positions = {};
    return v;
  };
  const wild = () => { for (let y = 0; y < G.map.tiles.length; y++) for (let x = 0; x < G.map.tiles[y].length; x++) if (G.isWildTile(x, y) && G.map.tiles[y][x].type === 'meadow') return { x, y }; return null; };
  const goTo = p => { G.map.px = p.x; G.map.py = p.y; };
  const home = () => { const h = G.favorHomePoint(); goTo(h); };
  const roll = (v, fn) => { const r = Math.random; Math.random = () => v; try { return fn(); } finally { Math.random = r; } };
  const dawnOf = () => { s().day += 1; G.dayPart = 0; }; // checkTraps runs at the day's end, before the day turns

  T.section('the snare');
  fresh();
  const at = wild();
  goTo(at);
  (s().tools = s().tools || []).push({ recipeId: 'snare', uses: 10 });
  G.fieldStoreDo('set:snare');
  const tile = G.tileAt(at.x, at.y);
  T.ok('fixture: a snare of yours stands in the meadow', (tile.traps || []).length === 1);
  let acts = G.fieldStoreActions();
  T.ok('the place offers to check it, said as set today, not pushed first', acts.some(a => /^check:/.test(a.id) && a.sub === 'Set today' && !a.now), JSON.stringify(acts));
  tile.wildlife = { cottontail_rabbit: 4 };
  const caught = (G.data.recipes.find(r => r.id === 'snare').catches || [])[0];
  tile.wildlife = { [caught]: 4 };
  roll(0.999, () => G.checkTraps()); dawnOf(); home();
  let w = G.nightWord();
  T.ok('a night it took nothing is told: which trap, where', w.length === 1 && w[0].kind === 'empty' && /snare/.test(w[0].text) && /took nothing/.test(w[0].text), JSON.stringify(w));
  goTo(at);
  acts = G.fieldStoreActions();
  T.ok('the day after, checking it comes first here', acts.some(a => /^check:/.test(a.id) && a.now && a.sub === 'Set yesterday'), JSON.stringify(acts));
  const inv = s().inventory.length;
  let r = G.fieldStoreDo('check:0');
  T.ok('checking says it is empty and gives nothing', r.ok && /empty/.test(r.line) && s().inventory.length === inv, r.line);
  T.ok('looked at once, it no longer leads', !G.fieldStoreActions().some(a => a.now));
  K.ripeTraps(G); G.checkTraps(); dawnOf(); home(); // its nights have come (no catch roll since 2026-12-27)
  w = G.nightWord();
  T.ok('a catch is told at dawn in the engine\'s own words', w.some(i => i.kind === 'trap' && /Your Snare/i.test(i.text) && !/TRAP:/.test(i.text)) && !w.some(i => i.kind === 'empty'), JSON.stringify(w));
  goTo(at);
  r = G.fieldStoreDo('check:0');
  T.ok('at the snare: it took its catch in the night', /took its catch/.test(r.line), r.line);
  r = G.fieldStoreDo('lift:0');
  T.ok('it can be taken up, with the wear it has', r.ok && !(tile.traps || []).some(q => !q.owner) && s().tools.some(t => t.recipeId === 'snare' && t.uses === 9), JSON.stringify(s().tools));
  tile.traps = [{ recipeId: 'pit_trap', mx: 4, my: 4, setDay: 1, uses: 4 }];
  T.ok('a pit cannot be packed', !G.fieldStoreActions().some(a => /^lift:/.test(a.id)));

  T.section('waking away from Haven');
  fresh();
  const far = wild(), ps = () => ({ recipeId: 'snare', mx: 4, my: 4, setDay: s().day, uses: 10, quietTold: true });
  G.tileAt(at.x, at.y).traps = [];
  G.tileAt(far.x, far.y).traps = [ps()];
  goTo(far);
  const night = (note) => { roll(0.999, () => G.checkTraps()); if (note) G.nightNote('word', note); dawnOf(); };
  night('Ursula waited at the door.');
  let woke = G.nightWordHere();
  T.ok('you are told of the snare you slept beside, and nothing of Haven', woke.length === 1 && /snare here took nothing/i.test(woke[0].text) && !G.nightWord().some(i => /Ursula/.test(i.text)), JSON.stringify([woke, G.nightWord()]));
  const beyond = { x: far.x === 0 ? 1 : far.x - 1, y: far.y };
  goTo(beyond);
  T.ok('walked on, it is not said again', G.nightWordHere().length === 0);
  night('Nothing else.');
  T.ok('a night away from it: whether it stands empty is not known', G.nightWordHere().length === 0 && !G.nightWord().some(i => /snare/i.test(i.text)), JSON.stringify(G.nightWord()));
  home();
  w = G.nightWord();
  T.ok('home again, both nights\' news is waiting', w.some(i => /Ursula/.test(i.text)) && w.some(i => /Nothing else/.test(i.text)), JSON.stringify(w));
  night(); w = G.nightWord();
  T.ok('kept until a first light at home', w.some(i => /Ursula/.test(i.text)), JSON.stringify(w));
  night(); w = G.nightWord();
  T.ok('control: told at home once, it is not told again', !w.some(i => /Ursula/.test(i.text)), JSON.stringify(w));
  G.tileAt(far.x, far.y).traps = [];

  T.section('the errand');
  let v = fresh(); home();
  const giver = v.roster.find(id => id !== G.villagerId);
  s().activeQuest = { type: 'bring', plant: 'dandelion', qty: 3, giver, giverName: 'x', text: '' };
  T.ok('what someone is waiting on is told', G.nightWord().some(i => i.kind === 'errand' && /still waiting on/.test(i.text)), JSON.stringify(G.nightWord()));
  s().activeQuest = { type: 'visit', tileType: 'creek', giver, visited: true, text: '' };
  T.ok('an errand done, not yet reported, is told', G.nightWord().some(i => /waiting to hear what you saw/.test(i.text)));
  s().activeQuest.visited = false;
  const e = G.nightWord().find(i => i.kind === 'errand');
  T.ok('one not yet done says so; the way there is offered only when a creek is known', e && /still wants to know/.test(e.text) && (!e.go || G.tileAt(e.go.target.x, e.go.target.y).type === 'creek'), JSON.stringify(e));
  s().activeQuest = null;
  T.ok('control: no errand, no trap, nobody waiting: nothing is told', G.nightWord().length === 0, JSON.stringify(G.nightWord()));

  T.section('the meeting');
  const setup = () => {
    v = fresh(); home();
    const vid = v.roster.find(id => id !== G.villagerId);
    const f = G.convoBuildFavor(vid, { kind: 'forage_help', urgency: 2 });
    G.convoStoreFavor(f);
    const c = G.convoFavorCommit(vid, f);
    return { vid, f: v.favorLedger[vid], c };
  };
  let m = setup();
  T.ok('fixture: the pantry run is promised', m.f && m.f.state === 'promised' && !!m.f.spot, JSON.stringify({ c: m.c, st: m.f && m.f.state, spot: m.f && m.f.spot }));
  T.ok('the day it is promised, nobody is at the door yet', G.dawnMeetings().length === 0);
  dawnOf();
  // the p4 case: they are inside, you are out on the grounds
  s().insideHaven = false; G.npcSetInside(m.vid, true);
  G.attemptWaitingOutings();
  T.ok('fixture: the automatic attempt could not start it through the door', !m.f.forageRun && m.f.state === 'promised');
  w = G.nightWord();
  T.ok('dawn says who is waiting and the ground they named, first', w[0] && w[0].kind === 'meet' && w[0].text.includes(m.f.spot), JSON.stringify(w[0]));
  const plan = G.dawnMeetingPlan();
  T.ok('the way out is aimed at that ground', plan && plan.outing === m.vid && plan.target.x === m.f.spotAt.x && plan.target.y === m.f.spotAt.y && plan.legs > 0, JSON.stringify(plan && plan.target));
  const go = G.goWithThem(m.vid);
  T.ok('going with them starts the outing, on your side of the door', go.ok && !!m.f.forageRun && G.npcInside(m.vid) === false && G.travelingWith().includes(m.vid), JSON.stringify(go));
  goTo(m.f.spotAt); G.placePartyAtPlayer();
  G.tileAt(m.f.spotAt.x, m.f.spotAt.y).stock = 5;
  const oc = G.outingChoices();
  T.ok('on that ground the two of you can work it', oc.length === 1 && oc[0].vid === m.vid && /^Work this ground with/.test(oc[0].label), JSON.stringify(oc));
  // known food in both packs, as a worked patch leaves it
  const bit = { name: 'Dandelion', plantId: 'dandelion', units: 4, kcalEach: 25, edible: true, spoilDay: s().day + 5 };
  m.f.forageRun.playerHaul = [Object.assign({}, bit)]; m.f.forageRun.partnerHaul = [Object.assign({}, bit)]; m.f.forageRun.forageCount = 1;
  s().inventory.push(Object.assign({}, bit));
  home(); G.placePartyAtPlayer();
  const un = G.outingUnload();
  T.ok('home: both shares go in without a press, and the word is kept', un.length === 1 && m.f.state === 'fulfilled' && v.promises[m.vid].kept === true, JSON.stringify({ un, st: m.f.state }));

  m = setup(); dawnOf(); s().insideHaven = false; G.npcSetInside(m.vid, true); G.attemptWaitingOutings();
  G.checkPromises(); // the day's end, never having gone
  dawnOf();
  w = G.nightWord().filter(i => i.kind === 'word');
  T.ok('not going: they say something about it at the next dawn, before the promise breaks', w.length === 1 && m.f.state === 'promised' && /"/.test(w[0].text), JSON.stringify(w));
  T.ok('and they are at the door once more', G.dawnMeetings().length === 1);
  G.checkPromises(); dawnOf();
  w = G.nightWord().filter(i => i.kind === 'word');
  T.ok('the second time the word is broken and dawn says that', m.f.state === 'broken' && w.length === 1 && /Promises rot/.test(w[0].text) && !/trust/.test(w[0].text), JSON.stringify(w));
  T.ok('control: with the promise broken nobody waits and no way out is offered', G.dawnMeetings().length === 0 && G.dawnMeetingPlan() === null);

  m = setup(); dawnOf(); s().insideHaven = true; G.npcSetInside(m.vid, true); G.attemptWaitingOutings(); G.goWithThem(m.vid);
  m.f.forageRun.forageCount = 1;
  const t0 = v.trust[m.vid];
  const bare = G.outingUnload();
  T.ok('ground worked together that gave nothing: closed, not broken, no trust lost', bare.length === 1 && v.promises[m.vid].kept === 'released' && m.f.state === 'moot' && v.trust[m.vid] === t0, JSON.stringify({ bare, k: v.promises[m.vid].kept }));
  G.checkPromises(); dawnOf(); G.checkPromises(); dawnOf();
  T.ok('and nobody calls it a broken word later', !G.nightWord().some(i => /Promises rot/.test(i.text)));

  T.section('what you call them');
  G.state.systemArrived = false; v.knownNames = {};
  const real = G.displayName, call = d => { G.displayName = () => d; try { return G.callName('x'); } finally { G.displayName = real; } };
  T.ok('a name gives its first name; a description gives its short, never "A"', call('Ursula Voss') === 'Ursula' && call('A woman, maybe 30s, with a limp') === 'the one with a limp' && call('A man, maybe 50s') === 'the man', [call('A woman, maybe 30s, with a limp'), call('A man, maybe 50s')].join(' | '));

  T.section('the spot');
  const spot = words => { const f = { kind: 'forage_help', spot: words }; const p = G.outingSpot(f); const h = G.favorHomePoint(); return { t: G.tileAt(p.x, p.y).type, dx: p.x - h.x, dy: p.y - h.y }; };
  const wants = {};
  for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) wants[G.tileAt(x, y).type] = 1;
  const cr = spot('the creek bend, past the treeline');
  T.ok('a creek bend is a creek when the land has one', !wants.creek || cr.t === 'creek', JSON.stringify(cr));
  T.ok('the east treeline lies east', spot('the east treeline').dx >= 0, JSON.stringify(spot('the east treeline')));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
