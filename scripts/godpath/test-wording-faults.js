'use strict';
// WORDING FAULTS (w15's list, w11 2026-12-26; agent decision, the lead's
// order, not Steve's words). Each section is a prepared case (labelled) that
// showed the fault, the fixed words, and a control that the case reached the
// path. scripts/mutants.json puts each old line back; this test kills each.
//   1. a bleed that kills said "falls" and the grave before "is losing blood"
//   2. the fight card said "It watches you · it feels skittish" about a person
//   3. any stun on a friend read "is on the line" (the warranty caller's call)
//   4. a tiger "bolts" on a clean miss, then "does not run"; and an unseen
//      predator's glimpse was the sentence's subject ("Stripes resolving out
//      of the bamboo is ON you"): it is "It" until known
//   5. a hunter's or fisher's food trip said "heads out to forage"
// (6, "An amur tiger" lower-cased, was not found: no source, no change. 7, the
// long dawn list, is a screen: scripts/screen-truth/w11-dawn-long-list.js.)
const fs = require('fs'), path = require('path'), vm = require('vm');
const K = require('./lib'), T = K.reporter('wording faults');
(async () => {
  const G = await K.load({ seed: 20261241 });
  K.newRun(G);

  T.section('1. the wound speaks before the fall');
  {
    K.fight(G, 'hushwolf', { party: true });
    const v = G.tbfight.fighters.find(x => x.kind === 'villager');
    T.ok('(prepared: a friend is in the fight)', !!v);
    const L = K.captureSays(G);
    G.applyStatus(v, 'bleed', { turns: 3, source: 'a cut' });
    G.seTickFighter(v); delete v._ticked; // the first tick spares (first_tick_spares)
    v.hp = 1; L.length = 0;
    G.seTickFighter(v);
    L.restore();
    const blood = L.findIndex(t => /is losing blood/.test(t)), fall = L.findIndex(t => /\bfalls\b/.test(t));
    T.ok('(control: the bleed killed them, and both lines are said)', v.alive === false && blood >= 0 && fall >= 0, L.join(' / '));
    T.ok('"is losing blood" comes before "falls"', blood >= 0 && blood < fall, L.join(' / '));
  }

  T.section('2. a person on the fight card is "they", with no beast\'s feel');
  {
    // The page's own sentence (playloop-fight.js is not in the node build).
    const page = { document: { createElement: () => ({}), head: { appendChild() {} } }, window: {} };
    const had = {};
    for (const k of Object.keys(page)) { had[k] = k in globalThis; if (!had[k]) globalThis[k] = page[k]; }
    vm.runInThisContext(fs.readFileSync(path.join(__dirname, '../../src/js/playloop-fight.js'), 'utf8'));
    for (const k of Object.keys(page)) if (!had[k]) delete globalThis[k];
    const line = globalThis.Scattering.PlayLoopFight.tellLine;
    K.newRun(G);
    const them = G.state.village.roster.filter(x => x !== G.villagerId && G.npcAge(x) >= 18)[0];
    G.startBetrayalCombat(them, { aggressor: 'npc' });
    const foe = (G.fightScene() || { foes: [] }).foes.find(f => f.key === 'h_' + them);
    T.ok('(prepared: one of your own turned on you, on the card)', !!foe, JSON.stringify((G.fightScene() || {}).foes));
    const said = foe ? line(Object.assign({}, foe, { seesYou: true, stunned: false }), false) : '';
    // A turned villager's bearing shows when they have one (w13, tbPanicBearing):
    // "They watch you, set on this." With none to read, the plain person line.
    T.ok('the card says "They watch you", with their bearing if any', said === (foe && foe.bearing ? 'They watch you, ' + foe.bearing + '.' : 'They watch you.'), said);
    const plain = foe ? line(Object.assign({}, foe, { bearing: null, seesYou: true, stunned: false }), false) : '';
    T.ok('no bearing to read: "They watch you."', plain === 'They watch you.', plain);
    T.ok('no beast\'s feel for a person', foe && !foe.feel, foe && foe.feel);
    const reel = foe ? line(Object.assign({}, foe, { stunned: true }), false) : '';
    T.ok('stunned, they reel', reel === 'They reel, stunned.', reel);
    const two = foe ? line(Object.assign({}, foe, { seesYou: true, stunned: false }), true) : '';
    const nm = foe.name.charAt(0).toUpperCase() + foe.name.slice(1);
    T.ok('with others on the card, by name', two === nm + ' watches you' + (foe.bearing ? ', ' + foe.bearing : '') + '.', two);
    const two0 = foe ? line(Object.assign({}, foe, { bearing: null, seesYou: true, stunned: false }), true) : '';
    T.ok('with others, no bearing: by name', two0 === nm + ' watches you.', two0);
    G.tbEnd('fled');
    K.newRun(G);
    K.fight(G, 'hushwolf');
    const beast = (G.fightScene() || { foes: [] }).foes[0];
    const bsaid = beast ? line(Object.assign({}, beast, { seesYou: true, stunned: false }), false) : '';
    T.ok('control: a beast still watches you, with its feel', /^It watches you · it feels /.test(bsaid), bsaid);
    G.tbEnd('fled');
  }

  T.section('3. only the caller\'s line is a call');
  {
    K.newRun(G);
    K.fight(G, 'hushwolf', { party: true });
    const v = G.tbfight.fighters.find(x => x.kind === 'villager');
    const turn = (prep) => { const L = K.captureSays(G); prep(); G.tbVillagerTurn(v); L.restore(); return L.join(' / '); };
    const stun = turn(() => { G.applyStatus(v, 'stun', { turns: 1, source: 'a blow', silent: true }); });
    T.ok('(control: the stun took the turn)', /loses the turn/.test(stun) && !((v.stunned || 0) > 0), stun);
    T.ok('a blow\'s stun is not a phone call', !/on the line/.test(stun) && /reels, and loses the turn/.test(stun), stun);
    G.tbEnd('fled');
    // A real call: the warranty caller dialed this friend (the wrong number),
    // and its pitch lands on them. PREPARED: the dial is set to them and they
    // stand beside it, so the pitch connects on its first turn.
    K.newRun(G);
    const m = K.fight(G, 'warranty_caller', { party: true, mx: 6, my: 4 });
    const w = G.tbfight.fighters.find(x => x.kind === 'villager');
    w.mx = 5; w.my = 4; w.hp = w.maxHp = 200;
    m.beamPhase = 'pitch'; m.wcDialKey = w.key; m.wcLastHp = m.hp;
    let L = K.captureSays(G); G.tbMonsterTurn(m); L.restore();
    const rang = L.join(' / ');
    T.ok('(prepared: the pitch connected with the friend)', /is on the line — the voice won't stop\. Hit the caller/.test(rang) && (w.stunned || 0) > 0, rang);
    T.ok('the call marks who is on the line, and by whom', w.onLineBy === m.key, w.onLineBy);
    L = K.captureSays(G); G.tbVillagerTurn(w); L.restore();
    const call = L.join(' / ');
    T.ok('their turn goes to the call', /is on the line — the voice won't stop, and they can't hang up/.test(call), call);
    T.ok('and the call ends with the turn it took', !w.onLineBy, w.onLineBy);
    G.tbEnd('fled');
  }

  T.section('4. the land\'s predator does not bolt, then stay');
  {
    K.newRun(G);
    const said = []; const fb = G.feedback; G.feedback = (m) => { said.push(String(m)); };
    const strikes = (region, id, until) => {
      G.state.region = region; const got = [], s = G.state.scholar; // newRun made a new scholar
      for (let i = 0; i < 300 && got.length < 3; i++) {
        s.mx = 4; s.my = 4; s.health = 100; s.kcal = 2000;
        s.equipped = s.equipped || {}; s.equipped.weapon = { itemId: 'stone_knife' };
        s.animal = { id, mx: 5, my: 4, aware: 0, stamina: 1, pstate: 'graze', edgeTurns: 0, wild: true };
        // PREPARED: each strike meets it unseen; three meetings teach what it is (canShow)
        if (G.state.codex && G.state.codex.animalEncounters) delete G.state.codex.animalEncounters[id];
        said.length = 0;
        G.huntAnimal();
        if (said.some(l => until.test(l))) got.push(said.join(' / '));
      }
      return got;
    };
    const tiger = strikes('east_asia', 'amur_tiger', /^Missed!/);
    T.ok('(prepared: the tiger is the land\'s predator, missed clean)', G.isRegionPredator('amur_tiger') && tiger.length > 0, tiger[0]);
    T.ok('a clean miss at it never says "bolts"', tiger.length > 0 && tiger.every(t => !/bolts/.test(t)), tiger[0]);
    T.ok('it stays, and says so once', tiger.length > 0 && tiger.every(t => /does not run/.test(t)), tiger[0]);
    T.ok('unseen for what it is, it is "It": never its glimpse as a subject', tiger.every(t => /\bIt is ON you\b/.test(t) || !/ON you/.test(t)) && tiger.every(t => /Missed! It is still there\./.test(t) && /\bIt does not run\b/.test(t)) && tiger.every(t => !/Stripes resolving[^/]* (is|does|turns)\b/.test(t)), tiger[0]);
    T.ok('(control: the maul came at close range)', tiger.some(t => /ON you/.test(t)), tiger[0]);
    const known0 = G.encAnimalKnown;
    G.encAnimalKnown = function (id) { return id === 'amur_tiger' ? true : known0.apply(this, arguments); }; // PREPARED: the tiger known
    const knownT = strikes('east_asia', 'amur_tiger', /^Missed!/);
    G.encAnimalKnown = known0;
    T.ok('known, it is its own description', knownT.length > 0 && knownT.every(t => /Missed! An enormous orange-and-black striped cat/.test(t)), knownT[0]);
    const prey = strikes('na_eastern_woodlands', 'white_tailed_deer', /^Missed!/);
    T.ok('control: prey still bolts on a clean miss', prey.length > 0 && prey.every(t => /Missed! .* bolts\./.test(t)), prey[0]);
    G.feedback = fb;
  }

  T.section('5. a hunter\'s and a fisher\'s food trip say what they go to do');
  {
    K.newRun(G);
    const v = G.state.village, hx = v.px ?? 4, hy = v.py ?? 4, me = G.villagerId, s = G.state.scholar;
    const ids = v.roster.filter(id => id !== me && !(G.vpOf(id) || {}).dead);
    G.map.px = hx; G.map.py = hy;
    const go = (id, role) => {
      v.away = {}; v.assignments = {}; v.health = v.health || {}; v.health[id] = 100;
      G.npcSetNode(id, hx, hy);
      G.dayPart = 0; s.dayTicks = 5; s.actionClock = 0;
      const o = Object.assign(G.objOf(id), { kind: 'FORAGE', purpose: 'forage', state: 'ready', indoor: false, foodRole: role, tx: hx + 1, ty: hy, tightness: 1, partsLeft: 3, companion: null, targetVid: null });
      const L = K.captureSays(G); G.objDepart(id, o, hx, hy, true); L.restore();
      return L.find(t => /heads out/.test(t)) || '';
    };
    const hunt = go(ids[0], 'hunt'), fish = go(ids[1], 'fish'), gather = go(ids[2], 'gather');
    T.ok('(prepared: three set out from Haven, each said a line)', !!hunt && !!fish && !!gather, [hunt, fish, gather].join(' / '));
    T.ok('the hunter heads out to hunt', /heads out to hunt\. "/.test(hunt) && !/forage/.test(hunt), hunt);
    T.ok('the fisher heads out to fish', /heads out to fish\. "/.test(fish) && !/forage/.test(fish), fish);
    T.ok('control: a gatherer still heads out to forage', /heads out to forage\. "/.test(gather), gather);
  }
  T.section('6. any animal unseen for what it is is "It", never its glimpse as a subject');
  {
    K.newRun(G);
    G.state.region = 'na_eastern_woodlands';
    const lines = []; const fb = G.feedback, sy = G.say;
    G.feedback = (m) => { lines.push(String(m)); };
    G.say = function (m) { lines.push(String(m)); };
    const unk = {};
    for (const d of G.data.animals) for (const k of ['unknown', 'unknownCalm']) if (d[k]) unk[d.id + ':' + k] = String(d[k]);
    // A sample of the lines: stalking, near and clean misses and the answer
    // (encMissReact), and the animals' own turns (animalTurn), on a wary deer
    // and a territorial goose.
    const run = (id, known) => {
      const k0 = G.encAnimalKnown;
      if (known != null) G.encAnimalKnown = function (x) { return x === id ? known : k0.apply(this, arguments); }; // PREPARED
      const s = G.state.scholar, got = [];
      try {
        for (let i = 0; i < 60; i++) {
          s.mx = 4; s.my = 4; s.health = 100; s.kcal = 2000; s.equipped = s.equipped || {}; s.equipped.weapon = { itemId: 'stone_knife' };
          s.animal = { id, mx: 4 + (i % 3 === 0 ? 2 : 1), my: 4, aware: i % 2 ? 0.8 : 0, stamina: 1, pstate: 'graze', edgeTurns: 0, wild: true };
          lines.length = 0;
          if (i % 3 === 0) G.stalkAnimal(); else G.huntAnimal();
          got.push(...lines);
        }
      } finally { G.encAnimalKnown = k0; }
      return got;
    };
    const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
    const glimpseSubject = (t) => Object.values(unk).some(g => t.indexOf(cap(g)) === 0 || t.indexOf(' ' + cap(g) + ' ') >= 0 || new RegExp('(— |but |sound: )' + g.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' ').test(t));
    const deer = run('white_tailed_deer', false), goose = run('canada_goose', false);
    const both = deer.concat(goose);
    T.ok('(prepared: unseen, both animals said lines)', deer.length > 20 && goose.length > 20, `${deer.length} ${goose.length}`);
    const bad = both.filter(glimpseSubject);
    T.ok('no line makes a glimpse its subject', bad.length === 0, bad.slice(0, 3).join(' / '));
    T.ok('it is "It": "It hasn\'t noticed" / "It is watching you now"', both.some(t => /You take a quiet step, low and slow\. It (hasn't noticed|is watching you now)/.test(t)), both.slice(0, 4).join(' / '));
    T.ok('and mid-sentence, "it"', both.some(t => /(So close — it jinks|but it was already gone|sound: it lifts)/.test(t)) || both.some(t => /Missed! It /.test(t)), both.filter(t => /Missed|close/.test(t)).slice(0, 3).join(' / '));
    const kd = run('white_tailed_deer', true);
    T.ok('control: known, the deer is its description', kd.some(t => /(^|— |\. )A deer, white tail raised in alarm|a deer, white tail raised in alarm (jinks|lifts|was|hasn't|is)/.test(t)), kd.slice(0, 4).join(' / '));
    G.feedback = fb; G.say = sy;
  }
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
