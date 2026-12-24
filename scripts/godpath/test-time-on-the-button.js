'use strict';
// What a press costs is said before the press (blind study 1): D2, "Test
// cautiously" said nothing of its time while Nibble did; D3, a stray tap on
// the feast row hosted a feast that spent the pantry and the afternoon. The
// counter's test choices say their time in words (never ticks: players do
// not know what a tick is, 2026-12-24), and the test never takes more;
// the feast card (havenFeastCard) names who comes, the cost and the time,
// by the same reckoning hostFeast spends.
// Prepared scene (labelled): a new run at Haven, day 3, a bag of unknown
// greens on the counter, the pantry stocked.
const K = require('./lib'), T = K.reporter('time on the button');
(async () => {
  const G = await K.load({ seed: 20261226 });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village;
  G.map.px = v.px ?? 4; G.map.py = v.py ?? 4;
  s.prepStash = [];
  const bag = () => ({ lump: { stinging_nettle: { units: 3, day: s.day } }, lumpForm: 'leafy', units: 3, kg: 0.1, spoilDay: s.day + 3, name: 'Bag of unfamiliar greens', foodKind: 'plant', foodState: 'unknown', edible: false, kcalEach: 0 });
  s.prepStash.push(bag());
  // Nobody at Haven does the counter's work this part.
  for (const id of v.roster || []) if (id !== G.villagerId) Object.assign(G.objOf(id), { kind: 'REST', purpose: 'rest', state: 'indoor', indoor: true, partsLeft: 9 });
  const c = G.counterOptions();
  const opt = (verb) => c && c.options.find(o => o.verb === verb);
  const saysTime = (o, ticks) => !!o && o.detail.endsWith(G.timeWords(ticks)) && !/tick/.test(o.detail);
  const most = G.testCautiouslyTicks(c.item, false);
  T.ok('prepared: the bag is the counter\'s item', c && c.item && c.item.lump, JSON.stringify(c && c.options.map(o => o.verb)));
  const test = opt('test'), rush = opt('rush'), nib = opt('nibble');
  T.ok('"Test cautiously" says its time in words, as Nibble does', most > 0 && saysTime(test, most) && / up to /.test(test.detail) && saysTime(nib, 8), test && test.detail + ' | ' + (nib && nib.detail));
  T.ok('"Rush it" says its time in words', saysTime(rush, G.testCautiouslyTicks(c.item, true)), rush && rush.detail);
  // The test takes no more than it said (the careful protocol can end sooner).
  const clock = () => (s.day * 512) + (s.dayTicks || 0);
  let t0 = clock();
  const known0 = G.plantKnown('stinging_nettle');
  G.counterDo('test', c.idx);
  T.ok('prepared: the plant was unknown, so the test ran', !known0, 'known before');
  const took = clock() - t0;
  T.ok('the careful test takes no more than the label says, and most of it', took > 0 && took <= most && took >= 4, `took ${took}, said up to ${most} (${G.timeWords(most)})`);

  // D3: the feast card, then the feast.
  K.newRun(G);
  const s2 = G.state.scholar, v2 = G.state.village;
  G.map.px = v2.px ?? 4; G.map.py = v2.py ?? 4;
  G.dayPart = 1; s2.dayTicks = 128 + 100; // midday, late in the part
  v2.pantry = v2.pantry || [];
  v2.pantry.push({ name: 'Smoked venison', plantId: 'meat_white_tailed_deer', foodKind: 'meat', foodState: 'preserved', edible: true, safe: true, units: 40, kcalEach: 400, kg: 0.2, spoilDay: s2.day + 60 });
  const row = G.havenGatherings().find(x => x.id === 'feast');
  const card = G.havenFeastCard();
  T.ok('the feast card names who comes, by name', card.ok && card.come.length > 0 && card.come.every(n => typeof n === 'string' && n.length), JSON.stringify(card));
  T.ok('the row and the card say the same cost', row && row.label.indexOf(card.cost.toLocaleString()) >= 0, row && row.label);
  T.ok('late in midday the card says it ends the day', card.endsDay && /ends the day/.test(card.timeText), card.timeText);
  const kcal0 = G.pantryKcal ? G.pantryKcal() : 0, clk0 = s2.day * 512 + (s2.dayTicks || 0);
  const r = G.havenGatherDo('feast');
  T.ok('the feast is held', r && r.ok, JSON.stringify(r && r.result && r.result.why));
  T.ok('it costs what the card said', r && r.result && Math.abs(r.result.spent - card.cost) <= Math.max(50, card.cost * 0.05), `spent ${r && r.result && r.result.spent}, card ${card.cost}, pantry ${kcal0}`);
  T.ok('it came as the card said: the same guests', r && r.result && r.result.showed.length === card.come.length, `${r && r.result && r.result.showed.length} vs ${card.come.length}`);
  T.ok('it takes the ticks the card said', s2.day * 512 + (s2.dayTicks || 0) - clk0 === card.ticks, `${s2.day * 512 + (s2.dayTicks || 0) - clk0} vs ${card.ticks}`);
  T.ok('and the day is past its daylight, as the card said', G.dayPart >= 2, 'part ' + G.dayPart);
  // Early in the day the card says how long, in words.
  K.newRun(G);
  G.map.px = G.state.village.px ?? 4; G.map.py = G.state.village.py ?? 4;
  G.dayPart = 0; G.state.scholar.dayTicks = 10;
  const early = G.havenFeastCard();
  T.ok('early in the day the card says how long in words, not "ends the day"', !early.endsDay && early.timeText === `It takes ${G.timeWords(early.ticks)}.` && !/tick/.test(early.timeText), early.timeText);
  const erow = G.havenGatherings().find(x => x.id === 'feast');
  T.ok('the feast row says the same time as the card', erow && erow.sub === `Everyone at Haven, ${G.timeWords(early.ticks)}`, erow && erow.sub);
  const said = [1, 10, 20, 40, 80, 120, 200, 400].map(t => G.timeWords(t));
  T.ok('time is said in words players use: no ticks, no "day-part"', said.every(w => !/tick|day-part/.test(w)) && said[5] === 'about six hours', said.join(' | '));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
