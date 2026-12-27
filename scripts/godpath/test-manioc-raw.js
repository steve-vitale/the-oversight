'use strict';
// MANIOC RAW (w11 2026-12-26, the lead's call; agent decision, not Steve's
// words). Bitter manioc was the one manioc with no raw risk at all: eaten raw
// from the pack it gave its full value and never harmed. Now a plant whose
// data names a detox carries the undetoxed raw risk (the shape the sweet kind
// uses), cooking does not clear it, and only the detox does. Bitter manioc's
// danger is learned, never shown at identification ("If you don't know, it
// doesn't show."): made ill by it, or knowing the plant at L2 (taught,
// watched, practised). Cassava follows its own preparation (soak, ferment,
// roast into garri), which the village cook who knows it now works (the
// lead's call (b), test-village-detox.js). Prepared scene (labelled): a new run,
// the plants identified at L1 in the codex, the rows built by the game's own
// forage item builder, eaten by the single Eat (eatOne), the gut's load
// fixed each way (exposeBody).
const K = require('./lib'), T = K.reporter('manioc raw');
(async () => {
  const G = await K.load({ seed: 20261230 });
  K.newRun(G);
  const s = G.state.scholar, C = G.state.codex.plants = G.state.codex.plants || {};
  const plant = id => G.data.plants.find(p => p.id === id);
  const heard = []; const say0 = G.say; G.say = function (t) { heard.push(String(t)); return say0.apply(this, arguments); };
  const ex0 = G.exposeBody;
  const fresh = (id, level, keep) => { C[id] = keep ? Object.assign(C[id] || {}, { level }) : { level }; return G.foodForageItem(plant(id), true, 2, plant(id).caloriesPerUnit, s.day || 1); };
  const eat = (it, sick) => {
    s.inventory = s.inventory.filter(i => !(i.kcalEach > 0)); s.inventory.push(it); s.kcal = 0; s.health = 100;
    heard.length = 0; G.exposeBody = function (who, kind) { return kind === 'gut' ? sick : ex0.apply(this, arguments); };
    try { G.eatOne(s.inventory.indexOf(it)); } finally { G.exposeBody = ex0; }
    return { said: heard.join(' / '), hp: s.health, kcal: s.kcal };
  };

  T.section('1. bitter manioc, identified at L1, raw');
  let it = fresh('bitter_cassava', 1);
  T.ok('it carries the undetoxed raw risk', it.diseaseRisk && it.diseaseRisk.detox && it.diseaseRisk.p > 0 && it.diseaseRisk.dmg > 0, JSON.stringify(it.diseaseRisk));
  T.ok('the fire is not offered as the cure (no needs-cooking, no Cook)', !it.needsCooking, String(it.needsCooking));
  T.ok('identification shows no danger', !/Risky|cyanide|detox/i.test(G.foodMarker(it) + ' ' + it.prep), `${G.foodMarker(it)} | ${it.prep}`);
  let r = eat(it, true);
  T.ok('eaten raw, the gut objects: the risk\'s own harm', r.hp === 100 - it.diseaseRisk.dmg && /not detoxed \(cyanide\)\. \(-\d+ health\)/.test(r.said) && (r.said.match(/Fever by nightfall/g) || []).length === 1, `${r.hp} | ${r.said.slice(0, 300)}`);
  const it2 = fresh('bitter_cassava', 1, true);
  T.ok('made ill, the eater knows it now', G.rawDangerKnown('bitter_cassava'), JSON.stringify(C.bitter_cassava));
  T.ok('and the next root shows the danger', /Risky: not detoxed \(cyanide\)/.test(G.foodMarker(it2)), G.foodMarker(it2));
  r = eat(fresh('bitter_cassava', 1, true), false);
  T.ok('a raw root that does not make them ill gives its value, no harm', r.hp === 100 && r.kcal > 0, `${r.hp} ${r.kcal}`);

  T.section('2. told or practised: the plant known at L2');
  it = fresh('bitter_cassava', 2);
  T.ok('at L2 the danger shows without an illness', /Risky: not detoxed \(cyanide\)/.test(G.foodMarker(it)), G.foodMarker(it));

  T.section('3. the detox is what clears it');
  it = fresh('bitter_cassava', 2); // the bearer knows how it is prepared (L2): the detox's own bar
  s.prepStash = s.prepStash || []; s.prepStash.push(it);
  const nf0 = G.nearFire; G.nearFire = () => true; // PREPARED: a fire for the roast
  G.detoxFood(s.prepStash.indexOf(it));
  s.day = (s.day || 1) + 2;
  G.detoxFood(s.prepStash.indexOf(it));
  G.nearFire = nf0;
  s.prepStash.splice(s.prepStash.indexOf(it), 1);
  T.ok('detoxed into farinha, the risk is gone', it.detoxed && !it.diseaseRisk, JSON.stringify({ detoxed: it.detoxed, risk: it.diseaseRisk, name: it.name }));
  r = eat(it, true);
  T.ok('eaten, even with the gut loaded, no harm', r.hp === 100 && r.kcal > 0, `${r.hp} ${r.kcal} | ${r.said.slice(0, 200)}`);

  T.section('4. cassava follows its own preparation (the village cook can do it now)');
  it = fresh('cassava', 1);
  T.ok('it needs its detox, as its preparation says', G.needsDetox(it), JSON.stringify(plant('cassava').detox));
  T.ok('its danger shows at identification, with the detox named', /Risky: not detoxed/.test(G.foodMarker(it)) && /needs its detox/.test(it.prep), `${G.foodMarker(it)} | ${it.prep}`);
  s.inventory = s.inventory.filter(i => !(i.kcalEach > 0)); s.inventory.push(it); heard.length = 0;
  G.cookFood(s.inventory.indexOf(it));
  T.ok('plain cooking does not make it safe', !!it.diseaseRisk && it.foodState !== 'cooked', `${JSON.stringify(it.diseaseRisk)} ${it.foodState} | ${heard.join(' / ')}`);
  T.ok('its cooking class is a root\'s, not greens\'', (G.cookClassFor(it) || {}).key === 'tuber', JSON.stringify(G.cookClassFor(it)));

  T.section('5. sweet manioc keeps its rule');
  it = fresh('sweet_cassava', 1);
  T.ok('needs cooking, risky raw, shown', it.needsCooking && it.diseaseRisk && !it.diseaseRisk.detox && /Risky: raw \(it needed cooking\)/.test(G.foodMarker(it)), G.foodMarker(it));
  G.say = say0;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
