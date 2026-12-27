'use strict';
// WORDING FAULTS (w15's list, w11 2026-12-26; agent decision, the lead's
// order, not Steve's words). Each section is a prepared case (labelled) that
// showed the fault, the fixed words, and a control that the case reached the
// path. scripts/mutants.json puts each old line back; this test kills each.
//   1. a bleed that kills said "falls" and the grave before "is losing blood"
//   2. the fight card said "It watches you · it feels skittish" about a person
//   3. any stun on a friend read "is on the line" (the warranty caller's call)
//   4. a tiger "bolts" on a clean miss, then "does not run"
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
    T.ok('the card says "They watch you."', said === 'They watch you.', said);
    T.ok('no beast\'s feel for a person', foe && !foe.feel, foe && foe.feel);
    const reel = foe ? line(Object.assign({}, foe, { stunned: true }), false) : '';
    T.ok('stunned, they reel', reel === 'They reel, stunned.', reel);
    const two = foe ? line(Object.assign({}, foe, { seesYou: true, stunned: false }), true) : '';
    T.ok('with others on the card, by name', two === foe.name.charAt(0).toUpperCase() + foe.name.slice(1) + ' watches you.', two);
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
    // PREPARED: the field the caller's connect sets (game.js, the wrong number).
    const call = turn(() => { v.stunned = 1; v.onLineBy = 'm_0'; });
    T.ok('the caller\'s call still is one', /is on the line/.test(call), call);
    T.ok('and the call ends with the turn it took', !v.onLineBy, v.onLineBy);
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
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
