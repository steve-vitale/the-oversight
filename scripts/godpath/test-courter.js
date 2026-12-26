// test-courter: the courting style (scripts/policies/courter.js, w10
// 2026-12-25) on the real engine. It filters the talk card's answers to a
// villager's link idea and shares food once a visit at a neighbour's fire.
// 1. Regard short, the week fed: only "Not now" is left of the link answers,
//    so the play loop's own linkAnswer says not now. Control: unfiltered, the
//    play loop binds.
// 2. Equals offered, the week fed: only equals is left; linkAnswer takes it.
// 3. Equals offered, Haven short of the week: not now (equals kept for later).
// 4. An understanding already holds: the card offers no equals and never
//    says "Never equals after"; the answers are left as they are.
// 5. While they are wary (food on the card, no codex), the week fed: a share
//    (700 kcal from the pack), once a visit; it raises their trust. Once
//    their codex is offered: no share (control: a share there moves trust
//    only, never regard).
// 6. Short of the week: no share. Allied: no share.
// 7. Through the style's view of the game, the play loop's talk card and
//    capable's held conversation read the filtered answers, the chooser hook
//    answers the link idea first, and a write lands on the real game.
//    Control: capable's own ranking puts bind first.
// Run: node scripts/godpath/test-courter.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-courter');
const { courter, courtAnswers, shareFirst, WEEK } = require('../policies/courter');
const { links } = require('../policies/playloop');

(async () => {
  const G = await K.load({ seed: 64302 });
  K.newRun(G);
  G.say = () => {};
  const S = G.state;
  const ovs = (S.otherVillages || []).filter(o => o && !o.extinct && o.id !== 'haven');
  for (const o of ovs) o.generated = true;
  const ov = ovs[0];
  const unlink = () => { const h = G.hierarchyState(); h.length = 0; };
  const unally = () => { const m = G.mshipState(); m.allies = []; };
  const fill = kcal => { S.village.pantry = [{ name: 'Foraged food', kcalEach: kcal, units: 1 }]; };
  const days = () => (G._fullStatus || G.status).call(G).pantryDays || 0;
  const vid = (S.village.roster || []).find(id => id !== G.villagerId && G.commLevel(id).level !== 'none') ||
    (S.village.roster || []).find(id => id !== G.villagerId);
  const stage = () => { S.village.linkRaises = { [vid]: { villageId: ov.id, day: S.scholar.day } }; const c = G.convoGet(vid); if (c) c.linkRaiseSpoken = true; };
  const choices = () => { stage(); return G.bondChoices(vid); };
  const P = { status: () => (G._fullStatus || G.status).call(G), st: () => G.state };
  const linkIds = ch => ch.map(c => c.id).filter(id => /^link:/.test(id));
  // Food in the pantry for many weeks, or for a few days.
  const fed = () => { fill(400000); return days(); };
  const short = () => { for (const k of [6000, 4000, 2500, 1600]) { fill(k); if (days() < WEEK) return days(); } return days(); };

  T.section('1. regard short, the week fed: not now');
  unlink(); unally();
  // The most regard short of 10, so they would still bow (judgeLink's settled
  // score rises with regard) and the control has a bind to take.
  ov.opinion = 9;
  T.ok('fixture: the week is fed', fed() >= WEEK, days());
  T.ok('fixture: regard short (understanding shut on regard)', G.allianceBlock(ov.id).gate === 'regard', G.allianceBlock(ov.id));
  let ch = choices();
  T.ok('fixture: no equals on the card, bind says never equals after', !ch.some(c => c.id === 'link:equals') && /Never equals after/.test((ch.find(c => c.id === 'link:accept') || {}).label || ''), ch.map(c => c.label));
  const ctx = {};
  const kept = courtAnswers(G, ctx, ch);
  T.ok('only not now is left of the link answers', JSON.stringify(linkIds(kept)) === '["link:decline"]', linkIds(kept));
  T.ok('the other answers are untouched', kept.filter(c => !/^link:/.test(c.id)).length === ch.filter(c => !/^link:/.test(c.id)).length);
  T.ok('the play loop then says not now', (links.linkAnswer(P, {}, kept) || {}).id === 'link:decline');
  T.ok('fixture: they would bow (no "likely refuse")', !/likely refuse/.test((ch.find(c => c.id === 'link:accept') || {}).label || ''), (ch.find(c => c.id === 'link:accept') || {}).label);
  T.ok('control: unfiltered, the play loop binds', (links.linkAnswer(P, {}, ch) || {}).id === 'link:accept');

  T.section('2. equals offered, the week fed: equals');
  ov.opinion = 60; fed();
  ch = choices();
  T.ok('fixture: equals on the card', ch.some(c => c.id === 'link:equals'), linkIds(ch));
  const kept2 = courtAnswers(G, ctx, ch);
  T.ok('only equals is left', JSON.stringify(linkIds(kept2)) === '["link:equals"]', linkIds(kept2));
  T.ok('the play loop takes equals', (links.linkAnswer(P, {}, kept2) || {}).id === 'link:equals');

  T.section('3. equals offered, short of the week: not now');
  const d3 = short();
  T.ok('fixture: under a week of food, and the feast in the pantry', d3 < WEEK && G.allianceBlock(ov.id).ok, { days: d3, block: G.allianceBlock(ov.id) });
  ch = choices();
  T.ok('fixture: equals on the card', ch.some(c => c.id === 'link:equals'), linkIds(ch));
  const kept3 = courtAnswers(G, ctx, ch);
  T.ok('only not now is left', JSON.stringify(linkIds(kept3)) === '["link:decline"]', linkIds(kept3));

  T.section('4. an understanding holds: left as it is');
  fed(); G.formAlliance(ov.id);
  ch = choices();
  T.ok('fixture: allied, no equals, no "never equals after"', !ch.some(c => c.id === 'link:equals') && !/Never equals after/.test((ch.find(c => c.id === 'link:accept') || {}).label || ''), ch.map(c => c.label));
  T.ok('every answer is left', JSON.stringify(courtAnswers(G, ctx, ch).map(c => c.id)) === JSON.stringify(ch.map(c => c.id)));
  unally();

  T.section('5. food shared while they are wary, not once their codex is offered');
  const ov2 = ovs[1] || ovs[0];
  const stand = o => { if (G.map) { G.map.px = o.x; G.map.py = o.y; } };
  const pack = kcal => { S.scholar.inventory = (S.scholar.inventory || []).filter(i => !(i && i.name === 'Trail ration')); S.scholar.inventory.push({ id: 'ration', name: 'Trail ration', kcalEach: kcal, units: 1, kg: 0.5 }); };
  ov2.opinion = 0; ov2.trust = 0; stand(ov2); pack(700); fed();
  const ids5 = (G.villageCard(ov2.id).actions || []).map(a => a.id);
  T.ok('fixture: wary, the card offers food and no codex', ids5.includes('sharefood') && !ids5.includes('study'), ids5);
  const k0 = G.playerPackKcal(), t0 = ov2.trust || 0;
  const c5 = {};
  shareFirst(G, c5, ov2.id);
  T.ok('a share, once', c5.crShare === 1 && c5.crShareKcal === 700, JSON.stringify(c5));
  T.ok('the food left the pack (700 kcal)', k0 - G.playerPackKcal() === 700, k0 - G.playerPackKcal());
  // A share feeds their trust (betrayal.js villageShareFood: +10 for a day's
  // food, +4 more if their pot was empty); trust opens their codex.
  T.ok('their trust rose by a day\'s food', (ov2.trust || 0) - t0 >= 10, { t0, t1: ov2.trust });
  // Still wary on the same visit (trust put back): no second share.
  pack(700); ov2.trust = 0;
  shareFirst(G, c5, ov2.id);
  T.ok('the same visit, still wary: no second share', c5.crShare === 1, JSON.stringify(c5));
  S.scholar.day += 1; ov2.trust = 20; pack(700); fed();
  const ids5b = (G.villageCard(ov2.id).actions || []).map(a => a.id);
  T.ok('fixture: they know us now, the card offers food and their codex', ids5b.includes('sharefood') && ids5b.includes('study'), ids5b);
  const c5b = {}, r5 = ov2.opinion || 0, k5 = G.playerPackKcal();
  shareFirst(G, c5b, ov2.id);
  T.ok('their codex offered: no food shared (it would add nothing toward equals)', !c5b.crShare && G.playerPackKcal() === k5, JSON.stringify(c5b));
  // control: a share at that fire moves trust and leaves their regard where it was
  const tB = ov2.trust || 0;
  G.villageCardAction(ov2.id, 'sharefood', { giftKcal: 700 });
  T.ok('control: food shared there moves trust only, not regard', (ov2.trust || 0) > tB && (ov2.opinion || 0) === r5, { trust: [tB, ov2.trust], regard: [r5, ov2.opinion] });

  T.section('6. short of the week, or allied: no share');
  const c6 = {};
  ov2.trust = 0;
  S.scholar.day += 1; short(); pack(700);
  shareFirst(G, c6, ov2.id);
  T.ok('short of the week: nothing shared', !c6.crShare, JSON.stringify(c6));
  S.scholar.day += 1; fed(); ov2.trust = 0; G.formAlliance(ov2.id);
  shareFirst(G, c6, ov2.id);
  T.ok('allied: nothing shared', !c6.crShare, JSON.stringify(c6));
  unally();

  T.section('7. the style\'s view of the game');
  T.ok('the style plays every play-loop hook', ['setup', 'upkeep'].every(k => typeof courter[k] === 'function') && courter.id === 'courter');
  unlink(); ov.opinion = 0; fed(); stage();
  let seenTs = null, wrote = null;
  const realTs = G.havenTalkState;
  G.havenTalkState = () => ({ active: true, choices: G.bondChoices(vid) });
  const probe = { id: 'probe', upkeep(Game) { seenTs = Game.havenTalkState(vid); Game.state.crProbe = 1; wrote = G.state.crProbe; } };
  const PLmod = require('../policies/playloop');
  const realUp = PLmod.playloop.upkeep;
  PLmod.playloop.upkeep = probe.upkeep;
  try { require('../policies/courter').courter.upkeep(G, {}); } finally { PLmod.playloop.upkeep = realUp; G.havenTalkState = realTs; delete S.crProbe; }
  T.ok('the play loop reads the filtered answers', !!seenTs && JSON.stringify(linkIds(seenTs.choices)) === '["link:decline"]', seenTs && linkIds(seenTs.choices));
  T.ok('a write through the view lands on the real game', wrote === 1, wrote);
  // capable's held conversations answer most link ideas (competent.js ranks
  // "Bind them" at 100). Through the style: the menu holds only not now, and
  // the chooser hook gives it first.
  unlink(); unally(); ov.opinion = 9; fed(); stage();
  let menu = null, hook = null;
  const probe2 = { upkeep(Game, cx) { menu = Game.convoChoices(vid); hook = cx.talkOverride; } };
  PLmod.playloop.upkeep = probe2.upkeep;
  const cx7 = {};
  try { require('../policies/courter').courter.upkeep(G, cx7); } finally { PLmod.playloop.upkeep = realUp; }
  T.ok('fixture: the real menu holds bind', (G.convoChoices(vid) || []).some(c => c.id === 'link:accept'), (G.convoChoices(vid) || []).map(c => c.id));
  T.ok('the held conversation\'s menu holds no bind, only not now of the link answers', !!menu && JSON.stringify(linkIds(menu)) === '["link:decline"]', menu && linkIds(menu));
  T.ok('the chooser hook answers not now first', typeof hook === 'function' && (hook(G, vid, G.convoChoices(vid)) || {}).id === 'link:decline');
  const { talkChoiceScore } = require('../policies/competent');
  T.ok('control: capable\'s own ranking puts bind first', talkChoiceScore('link:accept') > talkChoiceScore('link:decline') && talkChoiceScore('link:accept') > talkChoiceScore('link:equals'));

  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
