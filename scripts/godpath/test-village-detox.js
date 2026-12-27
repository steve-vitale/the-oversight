'use strict';
// VILLAGE DETOX (w11 2026-12-26, the lead's call (b); agent decision, not
// Steve's words). The village does the detox the way it cooks: at the
// nightly meal (villageEats) the cook, who must be at home that night,
// works the counter's detox when they know the plant (plantKnownBy). It
// uses the same step as the bearer's detoxFood (detoxStep), the hearth
// serves for the roast, and the finished food goes to the pantry for the
// meal. The bearer is held to the same bar: their detox shows only when
// they know the preparation (codex L2 or prepKnown).
// Prepared scene (labelled): a new run at Haven; cassava roots (built by
// the game's own forage item builder, the bearer at L1) on the counter; the
// night's cook chosen by the game's own villageCookId; what the cook knows,
// the hearth and the day are set by the scene. The meal is the game's own
// villageEats.
// --control: the cook's step is switched off (villageDetox does nothing);
// the roots must then stay on the counter.
const K = require('./lib'), T = K.reporter('village detox');
(async () => {
  const G = await K.load({ seed: 20261234 });
  K.newRun(G);
  const control = process.argv.includes('--control');
  if (control) G.villageDetox = function () { return { started: 0, finished: 0 }; };
  const s = G.state.scholar, v = G.state.village, C = G.state.codex.plants = G.state.codex.plants || {};
  const plant = G.data.plants.find(p => p.id === 'cassava');
  const heard = []; const say0 = G.say; G.say = function (t) { heard.push(String(t)); return say0.apply(this, arguments); };
  const cook = G.villageCookId(v);
  T.ok('(prepared: the village has a cook tonight)', !!cook, JSON.stringify(v.roster));
  const knowsNot = () => { for (const k of ['taught', 'familiar', 'plantKnowledge']) if (v[k] && v[k][cook]) v[k][cook] = v[k][cook].filter(p => p !== 'cassava'); };
  const hearth = lit => { G.havenHearthCold = () => !lit; };
  const roots = () => {
    C.cassava = { level: 1 };
    s.prepStash = [];
    const it = G.foodForageItem(plant, true, 3, plant.caloriesPerUnit, s.day || 1);
    s.prepStash.push(it);
    return it;
  };
  const night = () => { heard.length = 0; G.villageEats(); return heard.join(' / '); };
  const inPantry = it => (v.pantry || []).includes(it);

  T.section('1. a cook who knows cassava turns the counter\'s roots into Garri, over its days');
  knowsNot(); G.villagerLearnsPlant(cook, 'cassava', 'test');
  T.ok('(prepared: the cook knows cassava)', G.plantKnownBy(cook, 'cassava'));
  hearth(true);
  let it = roots();
  const day0 = s.day || 1;
  let said = night();
  T.ok('the first night: grated and set to ferment, still on the counter', it.detoxFrom === day0 && G.prepStash().includes(it) && !it.detoxed, `${it.detoxFrom} | ${said.slice(0, 300)}`);
  T.ok('the log names the cook and the step', said.includes(G.displayName(cook)) && /grates the .*cassava.* and sets it to ferment/i.test(said), said.slice(0, 400));
  s.day = day0 + 1; said = night();
  T.ok('a night later the mash is still fermenting: no day is skipped', !it.detoxed && G.prepStash().includes(it), `${it.detoxed} | ${said.slice(0, 200)}`);
  s.day = day0 + 2;
  said = night();
  T.ok('on its day it is pressed and roasted into Garri, safe', it.detoxed && it.name === 'Garri' && !it.diseaseRisk, JSON.stringify({ d: it.detoxed, n: it.name, r: it.diseaseRisk }));
  T.ok('and it leaves the counter for the pantry (the meal can draw it)', !G.prepStash().includes(it) && (inPantry(it) || (it.units || 0) < 3), `${G.prepStash().length} ${inPantry(it)} ${it.units} | ${said.slice(0, 300)}`); // in the pantry, or already drawn by tonight's meal
  T.ok('the log says so', /presses and roasts the fermented mash: Garri/.test(said), said.slice(0, 400));

  T.section('2. a cook who does not know it leaves it untouched');
  knowsNot();
  T.ok('(prepared: the cook does not know cassava)', !G.plantKnownBy(cook, 'cassava'));
  s.day = day0 + 10; it = roots(); said = night();
  T.ok('the roots wait on the counter, not started', it.detoxFrom == null && G.prepStash().includes(it), `${it.detoxFrom} | ${said.slice(0, 200)}`);

  T.section('3. a cold hearth does not roast');
  G.villagerLearnsPlant(cook, 'cassava', 'test');
  const d3 = s.day = day0 + 20; it = roots(); night();
  T.ok('(started on a lit hearth)', it.detoxFrom === d3);
  hearth(false); s.day = d3 + 2; night();
  T.ok('ready, but the hearth is cold: not roasted, still on the counter', !it.detoxed && G.prepStash().includes(it));
  hearth(true); s.day = d3 + 3; night();
  T.ok('the hearth lit again: roasted', it.detoxed === true);

  T.section('4. the cook must be home that night');
  s.day = day0 + 30; it = roots();
  v.away = v.away || {};
  const others = (v.roster || []).filter(id => id !== G.villagerId);
  for (const id of others) v.away[id] = true;
  night();
  T.ok('everyone away: nobody works the counter', it.detoxFrom == null, String(it.detoxFrom));
  for (const id of others) delete v.away[id];

  T.section('5. the bearer is held to the same bar');
  s.day = day0 + 40; it = roots();
  const nf0 = G.nearFire; G.nearFire = () => true;
  G.map.px = v.px ?? 4; G.map.py = v.py ?? 4; // PREPARED: at Haven, by the counter
  for (const id of v.roster || []) if (id !== G.villagerId && G.objOf(id)) Object.assign(G.objOf(id), { kind: 'REST', purpose: 'rest', state: 'indoor', indoor: true, partsLeft: 9 });
  C.cassava = { level: 1 };
  T.ok('at L1 the bearer cannot do the detox', G.detoxFood(0) === null && it.detoxFrom == null);
  let c = G.counterOptions ? G.counterOptions() : null;
  T.ok('and the counter shows the step shut, saying why (cassava\'s danger already shows)', !!(c && c.options) && c.options.some(o => o.verb === 'detox' && o.blocked === 'you do not know how it is prepared') && !c.options.some(o => o.verb === 'detox' && !o.blocked), JSON.stringify(c && c.options));
  C.cassava = { level: 2 };
  c = G.counterOptions ? G.counterOptions() : null;
  T.ok('at L2 the counter offers it, open', !!(c && c.options && c.options.some(o => o.verb === 'detox' && /Grate and ferment/.test(o.label) && !o.blocked)), JSON.stringify(c && c.options && c.options.map(o => o.label)));
  T.ok('and the bearer does it', G.detoxFood(0) === it && it.detoxFrom === s.day);
  G.nearFire = nf0;
  G.say = say0;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
