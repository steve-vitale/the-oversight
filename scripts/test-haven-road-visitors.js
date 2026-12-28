#!/usr/bin/env node
// test-haven-road-visitors.js: who comes up the road to Haven, in the play
// loop (ledger C7/C8, world lane; the goal of 2026-12-28, Steve: "It's the
// new version, simpler than the original to access and play, but without
// losing and of the depth below the surface."). The classic Haven panel drew
// wayfarers (wayfarers.js wayfarerHtml) and visitors (betrayal.js
// visitorHtml); the play loop had neither. They are evening asks now
// (havenLife.js 'wayfarer', 'visitor'), drawn at the fire like every ask:
// 1. A wayfarer's ask carries wayfarerChoices' own buttons (costs and
//    refusals on them) and answering runs wayfarerChoose: the meal is paid
//    from the stores, the wayfarer is answered, the ask is gone.
// 2. A smooth talker's tell shows only to a bearer who reads lies.
// 3. A visitor: welcome (500 kcal from the stores), invite, turn away, each
//    through visitorInteract; a trader's cart lists its wares and a press
//    buys one (visitorBuyWare); selling lists the pack's food with the
//    trader's open appraisal (traderSell).
// 4. The fire draws every ask (havenFireLines asks), so these reach the
//    evening screen with no screen code of their own.
// Mutants: haven-wayfarer-unasked, haven-visitor-unasked, haven-wayfarer-tell-leak.
'use strict';
const K = require('./godpath/lib');
const T = K.reporter('haven-road-visitors');

(async () => {
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 7) });
  K.newRun(G);
  G.state.systemArrived = true;
  const v = G.state.village;
  const asksOf = kind => (G.havenAsks() || []).filter(a => a.kind === kind);
  const pantry = () => (G.pantryKcalLive ? G.pantryKcalLive() : v.pantryKcal) || 0;
  if (G.stockPantry) G.stockPantry(20000); else v.pantryKcal = 20000;

  // ---- 1. a wayfarer ----
  T.section('a wayfarer');
  const ws = G.wayfarerState(); ws.active = [];
  const wf = G.spawnWayfarer('hungry_stranger', { quiet: true });
  T.ok('a wayfarer came up the road', !!wf, JSON.stringify(wf));
  let a = asksOf('wayfarer').find(x => x.id === 'wayfarer:' + wf.id);
  const cs = G.wayfarerChoices(wf.id);
  T.ok('Haven asks about them, by name and trade', !!a && a.text.includes(wf.people[0].name) && a.text.includes(wf.people[0].occ), a && a.text);
  T.ok('the ask carries wayfarerChoices\' own buttons, costs and refusals on them', !!a && JSON.stringify(a.choices.map(c => [c.id, c.label, c.ok, c.why || ''])) === JSON.stringify(cs.map(c => [c.id, c.label, c.ok !== false, c.why || ''])), JSON.stringify(a && a.choices));
  const meal = cs.find(c => c.id === 'meal');
  const before = pantry();
  const r = G.havenAnswer(a.id, 'meal');
  T.ok('sharing a meal runs wayfarerChoose: the stores pay', r.ok && wf.choice === 'meal' && pantry() < before, JSON.stringify({ r, choice: wf.choice, before, after: pantry(), label: meal && meal.label }));
  T.ok('answered, the ask is gone', !asksOf('wayfarer').some(x => x.id === a.id));

  // ---- 2. the smooth talker's tell ----
  T.section('a tell, only to a lie-reader');
  ws.active = []; ws.last = null;
  const st = G.spawnWayfarer('smooth_talker', { quiet: true });
  st.thief = true;
  a = asksOf('wayfarer').find(x => x.id === 'wayfarer:' + st.id);
  T.ok('without the knack, no tell on the card', !!a && !a.tell && a.text === st.people.map(p => `${p.name} (${p.occ})`).join(' and ') + '.', a && a.text);
  const _has = G.hasAbility;
  G.hasAbility = function (id) { return id === 'lie_detector' ? true : _has.apply(this, arguments); };
  a = asksOf('wayfarer').find(x => x.id === 'wayfarer:' + st.id);
  const tell = G._wfTell(st);
  T.ok('a bearer who reads lies sees the tell on the card', !!tell && !!a && a.tell === true && a.text.includes(tell), a && a.text);
  G.hasAbility = _has;
  G.havenAnswer(a.id, 'away');
  T.ok('turned away, the road takes them', !asksOf('wayfarer').length && st.choice != null, JSON.stringify(st.choice));

  // ---- 3. visitors ----
  T.section('a visitor');
  const d = G.state.scholar.day;
  v.visitors = [{ id: 'vis_t1', type: 'curious', name: 'a curious walker', day: d, leavesDay: d + 1 }];
  a = asksOf('visitor')[0];
  T.ok('Haven asks about a visitor', !!a && a.id === 'visitor:vis_t1' && /curious walker/.test(a.text), JSON.stringify(a));
  T.ok('welcome, invite to stay and turn away, as the classic panel had', !!a && JSON.stringify(a.choices.map(c => c.id)) === JSON.stringify(['welcome', 'invite', 'away']), JSON.stringify(a && a.choices.map(c => c.id)));
  const b2 = pantry();
  G.havenAnswer(a.id, 'welcome');
  T.ok('welcome runs visitorInteract: food shared from the stores, the visitor goes on', (v.visitors || []).length === 0 && b2 - pantry() >= 400, JSON.stringify({ b2, after: pantry() }));

  T.section('a trader');
  let vis = null;
  for (let i = 0; i < 300 && !vis; i++) { v.visitors = []; const c = G.considerStrangers ? G.considerStrangers() : null; vis = (v.visitors || []).find(x => G.tradeSpirit(x) > 0) || null; }
  if (!vis) { v.visitors = [{ id: 'vis_tr', type: 'trader', name: 'a hawker', day: d, leavesDay: d + 1, entrepreneurial: true }]; vis = v.visitors[0]; }
  v.visitors = [vis];
  a = asksOf('visitor')[0];
  T.ok('a trader offers the cart and a sale', !!a && ['trade', 'sell', 'welcome', 'away'].every(id => a.choices.some(c => c.id === id)) && !a.choices.some(c => c.id === 'invite'), JSON.stringify(a && a.choices.map(c => c.id)));
  G.havenAnswer(a.id, 'trade');
  a = asksOf('visitor')[0];
  const wares = G.visitorWares(vis);
  const buys = a ? a.choices.filter(c => /^ware:/.test(c.id)) : [];
  T.ok('the cart is open: each ware unsold is a choice at the trader\'s price', vis.trading && buys.length === wares.filter(w => !w.sold).length && buys.length > 0 && buys.every(c => { const w = wares[+c.id.split(':')[1]]; return c.label.includes(String(G.goodsTradePrice(w.price, vis)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')); }), JSON.stringify(buys.map(c => c.label)));
  const inv = G.state.scholar.inventory = G.state.scholar.inventory || [];
  inv.push({ id: 'dried_meat', name: 'Dried meat', units: 20, kcalEach: 600, kg: 0.1, food: true });
  const pick = buys[0], wi = +pick.id.split(':')[1];
  G.havenAnswer(a.id, pick.id);
  T.ok('a press buys it (visitorBuyWare): the ware is sold', !!wares[wi].sold, JSON.stringify(wares[wi]));
  G.havenAnswer(a.id, 'shelve');
  a = asksOf('visitor')[0];
  G.havenAnswer(a.id, 'sell');
  a = asksOf('visitor')[0];
  const sells = a ? a.choices.filter(c => /^stack:/.test(c.id)) : [];
  const stock = G.traderSellStock(vis);
  T.ok('selling lists the pack\'s food with the trader\'s appraisal', vis.selling && sells.length === stock.length && sells.length > 0 && sells.every((c, i) => c.sub === String(stock[i].ap.line).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim() || c.why.includes(String(stock[i].ap.line).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim())), JSON.stringify(sells));
  const open = sells.find(c => c.ok);
  if (open) {
    const tab = vis.credit || 0;
    G.havenAnswer(a.id, open.id);
    T.ok('a sale (traderSell) puts the price on the trader\'s tab', (vis.credit || 0) > tab, JSON.stringify({ tab, now: vis.credit }));
  } else T.ok('a sale (traderSell): the appraisal priced nothing this run (no sale shown dim, with why)', sells.every(c => c.ok === false && c.why));

  // ---- 4. the fire draws them ----
  T.section('the evening fire');
  const fl = G.havenFireLines({ news: [] });
  T.ok('the fire carries the visitor\'s ask with every other ask', (fl.asks || []).some(x => x.kind === 'visitor'), JSON.stringify((fl.asks || []).map(x => x.kind)));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
