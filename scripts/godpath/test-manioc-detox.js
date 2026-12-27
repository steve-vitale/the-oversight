'use strict';
// Into the pantry names what it puts away, and bitter manioc is not
// finished food until it is detoxed (blind study 1, H: p1 pressed "Into the
// pantry" reading "2 finished" and gave away the manioc kept back; Bitter
// Manioc counted as finished food). Its detox is plants.json data: grate
// and ferment, then after its days press and roast it into what keeps.
// Prepared scene (labelled): a new run at Haven, nobody free for the
// counter's work, known bitter manioc roots and cooked nettle on the
// counter.
const K = require('./lib'), T = K.reporter('manioc detox');
(async () => {
  const G = await K.load({ seed: 20261227 });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village;
  G.map.px = v.px ?? 4; G.map.py = v.py ?? 4;
  for (const id of v.roster || []) if (id !== G.villagerId) Object.assign(G.objOf(id), { kind: 'REST', purpose: 'rest', state: 'indoor', indoor: true, partsLeft: 9 });
  G.identifyPlant('bitter_cassava', 'taught');
  // The detox shows only to a bearer who knows how it is prepared (codex L2,
  // the same bar as a resident's: the lead's call (b), test-village-detox.js).
  G.state.codex.plants.bitter_cassava.level = 2;
  s.prepStash = [];
  const manioc = { name: 'Bitter Manioc', plantId: 'bitter_cassava', foodKind: 'plant', foodState: 'raw', edible: true, safe: false, units: 4, kcalEach: 350, kg: 0.4, spoilDay: s.day + 3 };
  const nettle = { name: 'Stinging Nettle', plantId: 'stinging_nettle', foodKind: 'plant', foodState: 'cooked', edible: true, safe: true, units: 4, kcalEach: 17, kg: 0.05, spoilDay: s.day + 5 };
  s.prepStash.push(manioc, nettle);
  T.ok('bitter manioc is not finished food', !G.isFinishedFood(manioc) && G.isUnprocessed(manioc));
  T.ok('the cooked nettle is', G.isFinishedFood(nettle));
  let c = G.counterOptions();
  T.ok('Into the pantry names what it puts away (the nettle, not the manioc)', c && c.putAway && c.putAway.detail === G.itemDisplayName(nettle) && !/manioc/i.test(c.putAway.detail), JSON.stringify(c && c.putAway));
  T.ok('the manioc is the counter\'s item, with the first step of its detox', c && c.item === manioc && c.options.some(o => o.verb === 'detox' && /Grate and ferment/.test(o.label) && /ferments 2 days/.test(o.detail)), JSON.stringify(c && c.options.map(o => o.label + ' / ' + o.detail)));
  G.counterDo('putaway');
  T.ok('putting away keeps the manioc on the counter', G.prepStash().includes(manioc) && !G.prepStash().includes(nettle), JSON.stringify(G.prepStash().map(x => x.name)));
  // Grate and ferment.
  const day0 = s.day;
  c = G.counterOptions();
  G.counterDo('detox', c.idx);
  T.ok('grated and set to ferment; still unprocessed', manioc.detoxFrom === day0 && G.isUnprocessed(manioc) && manioc.spoilDay >= day0 + 3);
  c = G.counterOptions();
  const press = c && c.options.find(o => o.verb === 'detox');
  T.ok('too soon to press: the step is shut, with the day it opens', press && press.label === 'Press and roast it' && press.blocked === `fermenting until day ${day0 + 2}`, JSON.stringify(press));
  T.ok('pressing early does nothing', G.detoxFood(c.idx) === null && !manioc.detoxed);
  // Two days on: press and roast.
  s.day = day0 + 2;
  c = G.counterOptions();
  const press2 = c && c.options.find(o => o.verb === 'detox');
  T.ok('after its days the step opens', press2 && !press2.blocked && /keeps ~3 months/.test(press2.detail), JSON.stringify(press2));
  G.counterDo('detox', c.idx);
  T.ok('pressed and roasted: farinha, finished food that keeps', manioc.detoxed && manioc.name === 'Manioc farinha' && G.isFinishedFood(manioc) && manioc.spoilDay >= s.day + 90, JSON.stringify(manioc));
  c = G.counterOptions();
  T.ok('now Into the pantry names it', c && c.putAway && /farinha/i.test(c.putAway.detail), JSON.stringify(c && c.putAway));
  // Many kinds: the button names two and counts the rest.
  s.prepStash.push(
    { name: 'Smoked fish', foodKind: 'meat', foodState: 'preserved', edible: true, safe: true, units: 2, kcalEach: 200, kg: 0.2, spoilDay: s.day + 30 },
    { name: 'Hickory nut', plantId: 'hickory_nut', foodKind: 'nut', foodState: 'shelled', edible: true, safe: true, units: 6, kcalEach: 40, kg: 0.02, spoilDay: s.day + 30 });
  c = G.counterOptions();
  T.ok('three kinds: two named and "1 more"', c && c.putAway && / and 1 more$/.test(c.putAway.detail) && c.putAway.detail.split(',').length === 2, c && c.putAway && c.putAway.detail);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
