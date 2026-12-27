'use strict';
// FIRST BITE WORDS (w11 2026-12-26, the lead's words call; agent decision,
// not Steve's words). The first raw bite of a plant that carries a raw risk
// (prose that says it must be cooked, or a raw acorn), or whose data names a
// detox (bitter manioc), is never called "edible". If the bite made them ill,
// the line says they know what it does to them raw (the illness line has
// named the cause); if not, only what a mouth can feel. A plant safe raw
// keeps its old words. Words only: what is eaten, learned and risked is
// unchanged.
// Prepared scene (labelled): a new run, plants named by sight, items built
// by the game's own forage-item builder, eaten by the single Eat (eatOne),
// the gut's roll fixed each way (exposeBody) so both outcomes are read.
const K = require('./lib'), T = K.reporter('first bite words');
(async () => {
  const G = await K.load({ seed: 20261226 });
  K.newRun(G);
  const s = G.state.scholar, day = s.day, plant = id => G.data.plants.find(p => p.id === id);
  const heard = []; const say0 = G.say; G.say = function (t) { heard.push(String(t)); return say0.apply(this, arguments); };
  const ex0 = G.exposeBody;
  const bite = (pid, sick) => {
    delete G.state.codex.plants[pid]; G.identifyPlant(pid, 'observation');
    s.inventory = s.inventory.filter(i => !(i.kcalEach > 0));
    const it = G.foodForageItem(plant(pid), true, 2, 200, day); s.inventory.push(it); s.kcal = 0; s.health = 100;
    heard.length = 0; G.exposeBody = function (who, kind) { return kind === 'gut' ? sick : ex0.apply(this, arguments); };
    const hp = s.health; G.eatOne(s.inventory.indexOf(it)); G.exposeBody = ex0;
    return { it, said: heard.join(' / '), hurt: s.health < hp, learned: !!(G.state.codex.plants[pid] || {}).prepKnown };
  };

  T.section('1. a plant that must be cooked, eaten raw');
  T.ok('(stinging nettle carries a raw risk here)', !!G.foodForageItem(plant('stinging_nettle'), true, 1, 100, day).diseaseRisk);
  let b = bite('stinging_nettle', true);
  T.ok('made ill: the illness line names the cause, and the fever is promised once (the fever\'s own line)', /The .* was raw \(it needed cooking\)\. \(-\d+ health\)/.test(b.said) && (b.said.match(/Fever by nightfall/g) || []).length === 1 && b.hurt, b.said);
  T.ok('and the first-bite line does not call it edible; they know what it does to them raw', !/edible/i.test(b.said) && /you know what it does to you raw/.test(b.said), b.said);
  b = bite('stinging_nettle', false);
  T.ok('not made ill: not called edible, no word of risk', !/edible|risky|fever/i.test(b.said), b.said);
  T.ok('only what a mouth feels: hard going raw, it sits heavy', /is hard going raw, and sits heavy\. It gives \d+ kcal per/.test(b.said), b.said);
  T.ok('what the bite teaches is unchanged (the first bite still learns its preparation)', b.learned);

  T.section('2. bitter manioc (a detox in its data), eaten raw');
  b = bite('bitter_cassava', false);
  T.ok('not called edible; bitter and numbing, as the root is', !/edible/i.test(b.said) && /is bitter, and leaves your mouth numb/.test(b.said), b.said);
  T.ok('and no word of cyanide or poison', !/cyanide|poison/i.test(b.said), b.said);

  T.section('3. a plant safe raw keeps its words');
  b = bite('dandelion', false);
  T.ok('the dandelion\'s first bite reads as it did', /Eating it teaches you: .* gives \d+ kcal per|edible now/.test(b.said) && !/sits heavy|leaves your mouth numb/.test(b.said), b.said);
  G.say = say0;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
