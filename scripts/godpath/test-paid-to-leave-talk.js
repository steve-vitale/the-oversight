#!/usr/bin/env node
'use strict';
// Paid to Leave settles a hostile talk (C38, 2026-12-28). Steve's pick for
// the Crowd Favorite + Haggle pairing: "Settle a hostile talk with goods at
// Haggle's price, the crowd counted." Neither half acts on the board, so the
// pairing did nothing (OPEN-QUESTIONS, w13 2026-12-25). Now a cruel stranger
// who would keep coming takes goods and goes. The price is the System's own
// for sending a foe back (Bribe's Pay Off), at Haggle's price, divided by the
// watching crowd as Crowd Favorite counts it (buildarounds socialMult).
// Scenes: a holder with an audience, the same holder alone, a holder short
// of goods, and someone without the pairing. The failing control is the
// game before: the cruel one keeps coming whatever you hold.
// Usage: node scripts/godpath/test-paid-to-leave-talk.js [seed]
const K = require('./lib'), T = K.reporter('paid-to-leave-talk');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 20261228;

(async () => {
  const G = await K.load({ seed });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village;
  const BA = globalThis.Scattering.buildarounds;
  const bribe = G.data.abilities.find(a => a.id === 'bribe');
  const base = bribe.actions.find(a => a.id === 'pay_off').cost.kcal;
  const hold = (on) => {
    s.abilities = (s.abilities || []).filter(e => !['crowd_favorite', 'haggle'].includes((e && e.id) || e));
    if (on) { K.giveAbility(G, 'crowd_favorite', { force: true }); K.giveAbility(G, 'haggle', { force: true }); }
    s.synergies = (s.synergies || []).filter(x => x !== 'paid_to_leave');
    s.activeSynergies = (s.activeSynergies || []).filter(x => x !== 'paid_to_leave');
    if (on) { s.synergies.push('paid_to_leave'); s.activeSynergies.push('paid_to_leave'); }
  };
  const stores = (kcal) => {
    v.pantry = kcal ? [{ id: 'jerky', name: 'Jerky', kcalEach: 100, units: Math.round(kcal / 100) }] : [];
    s.inventory = (s.inventory || []).filter(i => !(i && i.kcalEach > 0));
  };
  const held = () => (v.pantry || []).reduce((t, i) => t + i.kcalEach * i.units, 0);
  const meet = () => { G.state.strangerNear = { pid: 'vex_marlowe', mx: 4, my: 1, intent: 'hunt' }; };
  const says = []; const sy = G.say; G.say = function (t) { says.push(String(t)); return sy.apply(this, arguments); };

  T.section('1. a holder, people watching');
  hold(true); stores(1000); s.fans = 10; meet();
  const crowd = Math.max(1, BA.socialMult(G));
  const want = Math.max(1, Math.round(G.modTarget('trade.price_mult', base, {}) / crowd));
  T.ok('the crowd counts: Crowd Favorite\'s own multiplier is above 1', crowd > 1, String(crowd));
  T.ok('Haggle\'s price is below the full price', G.modTarget('trade.price_mult', base, {}) < base);
  let r = G.strangerTalk();
  T.ok('the hostile talk is settled: they go', r.turned === true && !G.state.strangerNear, JSON.stringify(r));
  T.ok(`the price is ${want} kcal of goods (${base} at Haggle's price over the crowd)`, r.paid === want, String(r.paid));
  T.ok('the stores give it in whole pieces, no more than one piece over', held() <= 1000 - want && held() > 1000 - want - 100, String(held()));
  T.ok('the line says what was paid', says.some(t => t.includes(want + ' kcal of goods')));

  T.section('2. the same holder, nobody watching');
  stores(1000); s.fans = 0; meet();
  const alone = Math.max(1, Math.round(G.modTarget('trade.price_mult', base, {}) / Math.max(1, BA.socialMult(G))));
  r = G.strangerTalk();
  T.ok(`alone it costs more: ${alone}`, r.paid === alone && alone > want, `${r.paid} vs ${want}`);

  T.section('3. a holder short of goods');
  stores(0); s.fans = 10; meet();
  r = G.strangerTalk();
  T.ok('nothing to pay with: they keep coming', !r.turned && !!G.state.strangerNear, JSON.stringify(r));

  T.section('4. no pairing');
  hold(false); stores(1000); s.fans = 10; meet();
  r = G.strangerTalk();
  T.ok('without it the cruel one keeps coming', !r.turned && !!G.state.strangerNear, JSON.stringify(r));
  T.ok('and nothing is taken', held() === 1000, String(held()));
  T.section('5. the price is on the Talk choice before you press');
  // On a wild place beside Haven, no monster there (the standoff reads only off safe ground).
  { let at = null; for (const [x, y] of [[4, 5], [5, 4], [3, 4], [4, 3], [5, 5], [3, 3]]) { if (!at && G.tileAt(x, y) && !G.isSafeTile(x, y)) at = { x, y }; } G.map.px = at.x; G.map.py = at.y; s.insideHaven = false; for (const m of G.worldMonsters().filter(q => q.tx === at.x && q.ty === at.y)) G.removeWorldMonster(m); }
  const talkWhy = () => { G.state.strangerNear = { pid: 'vex_marlowe', tx: G.map.px, ty: G.map.py, mx: 4, my: 1, intent: 'hunt' }; const mv = (G.standoffMoves() || []).find(x => x.id === 'talk'); return mv ? mv.why : null; };
  hold(true); stores(1000); s.fans = 10;
  const shown = Math.max(1, Math.round(G.modTarget('trade.price_mult', base, {}) / Math.max(1, BA.socialMult(G))));
  let why = talkWhy();
  T.ok(`a holder sees the price on Talk: ${shown} kcal of goods`, !!why && why.includes(shown + ' kcal of goods'), String(why));
  T.ok('and seeing it takes nothing', held() === 1000, String(held()));
  stores(0); why = talkWhy();
  T.ok('a holder who cannot cover it sees no price', !!why && !/kcal/.test(why), String(why));
  hold(false); stores(1000); why = talkWhy();
  T.ok('without the pairing no price is shown', !!why && !/kcal/.test(why), String(why));
  G.state.strangerNear = null;
  G.say = sy;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
