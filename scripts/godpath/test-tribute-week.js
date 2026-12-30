// test-tribute-week.js: the week's tribute, read by who the master is
// (src/js/tributeWeek.js, w8 2026-12-25; the lead's approval of the
// famine-tribute proposal).
//
//   1. one card when the week is due: at most four answers, each priced in
//      Haven's nights or people; the master's answer is not on it
//   2. a steady master and a fed Haven: Haven's nothing is short (trust -6),
//      said every time, no roll
//   3. a steady master's wagons see a hungry Haven and wait (no trust lost);
//      CONTROL: without the master's reading the hungry Haven is charged as
//      a fed one
//   4. a hard master takes the shelf down to the nights its leader's temper
//      leaves, never below tonight and tomorrow, and writes the rest down
//   5. a starving master takes what it is owed whatever its temper; a
//      refusal then feeds its resolve to raid
//   6. hands: a real person away for real days, counted as the week by a fed
//      master; someone whose temper will not serve a master Haven barely
//      trusts refuses, and nobody goes
//   7. asking for time: a steady master gives it
//   8. grain the other way: only a fed, rich, kindly led master with a long
//      bond; CONTROL: the same master without the stores sends nothing
//   9. the master calls on the obligation for a reason: its own food low
//      (more food); a fed master with a cool bond does not call
//  10. a bow's counter-offer says what a week of it leaves Haven
//  11. no roll anywhere in the week's answer
//  12. the crowded morning: spoiled stores sicken several at once; one line
//      names them, and the master's answer is still offered at first light
//  13. the week's end is settled after the next week's first day: the
//      settled week keeps its own answer and what was paid for it
//  14. old debt stays until paid: a payment covers the week first and the
//      rest goes to the debt; a full week no longer wipes it; the card says
//      what is owed both ways round, in food; an old save's debt stays
//  15. tribute is conserved: what leaves Haven (paid, taken by a starving or
//      a hard master, a call answered) reaches the master's pantry, and what
//      a vassal sends Haven leaves its pantry; the two pantries' total is
//      unchanged across each; a starving master's famine lifts once it
//      holds a night a head
//  16. a starving master takes by its own nights: at most what brings its
//      stores to 3 nights a head, never more than the week owed
//  17. silence from a hungry Haven: its people ask for time themselves; the
//      master waits, the debt grows, trust -2, said at first light; worse
//      than answering; above 3 nights silence is short as before
//  18. asking for time by Haven's case: under 3 nights word goes and nobody
//      leaves (never worse than silence at 0, 1 or 2 nights); at 3 nights or
//      more the speaker walks there for timeDays, every week it is asked,
//      and the debt grows; the card says which before the choice
//
// Run: node scripts/godpath/test-tribute-week.js
'use strict';
const K = require('./lib');
const T0 = K.reporter('test-tribute-week');
const T = Object.assign({}, T0, { ok: (l, c, e) => T0.ok(l, c, e == null || typeof e === 'string' ? e : JSON.stringify(e)) });

(async () => {
  const G = await K.load({ seed: 7 });
  K.newRun(G);
  const said = K.captureSays(G);
  const s = G.state.scholar, v = G.state.village;
  const C = G.tributeWeekCfg();
  T.ok('the config is loaded', C && C.hungryNights === 3, C);

  // A master village and a link with Haven bowed to it.
  function setup(o) {
    o = o || {};
    s.day = 14;
    const ov = { id: 'vm', name: 'Eichenau', population: 10, day: 1, pantryKcal: o.mk == null ? 60000 : o.mk, opinion: o.opinion == null ? 10 : o.opinion, generated: true, roster: [] };
    G.state.otherVillages = [ov];
    const m = G.mshipState(); m.loaned = null; m.lastLinkWeek = null; m.links = [];
    try { G.state.raids = null; } catch (e) { console.warn(e.message); }
    const l = G._formLink('vm', { asSubordinate: true, tributeKcalPerWeek: 5000 }, null);
    const f = G.ensureFaces(ov); f.leaderTemper = o.temper || 'steady';
    l.trust = o.trust == null ? 45 : o.trust;
    s.day = 21;
    v.pantry = []; G.stockPantry(o.hk == null ? 40000 : o.hk, 'test stores', { pieceKcal: 500 });
    v.burnHistory = [8000];
    v.famine = false;
    said.length = 0;
    return { ov, l };
  }
  const shelf = () => G._tributeShelf();
  const weekEnd = () => { s.day = 28; G.linkTick(); };

  T.section('1. one card when the week is due, at most four answers, each priced');
  {
    const { l } = setup();
    const asks = G.havenAsks().filter(a => a.kind === 'tributeweek');
    T.ok('the due week is one card', asks.length === 1, asks.map(a => a.id));
    const a = asks[0] || { choices: [] };
    const ids = a.choices.map(c => c.id);
    T.ok('at most four answers, from pay, part, one other, refuse', ids.length <= 4 && ids.every(x => ['pay', 'part', 'hands', 'time', 'refuse'].includes(x)) && ids.filter(x => x === 'hands' || x === 'time').length <= 1, ids);
    T.ok('pay and refuse are always there', ids.includes('pay') && ids.includes('refuse'), ids);
    T.ok('food answers say what they leave Haven in nights', a.choices.filter(c => c.id === 'pay' || c.id === 'part').every(c => /Haven has food for|bring in what it eats/.test(c.sub)), a.choices.map(c => c.sub));
    T.ok('the other answer says its cost in days and people', a.choices.filter(c => c.id === 'hands' || c.id === 'time').every(c => /days away/.test(c.sub)), a.choices.map(c => c.sub));
    T.ok('refuse says what Haven keeps', /Haven keeps its|bring in what it eats/.test((a.choices.find(c => c.id === 'refuse') || {}).sub || ''));
    T.ok('the card shows Haven\'s side only: no master answer, no temper', !/steady|bold|wait|turn round|take .* off|hungry/i.test(a.text + a.choices.map(c => c.label).join(' ')), a.text);
    T.ok('the old row is gone: no "Pay tribute to" row', !(G.havenGatherings() || []).some(g => /^tribute:/.test(g.id)), (G.havenGatherings() || []).filter(g => /^tribute:/.test(g.id)));
    G.havenAnswer('tributeweek:' + l.id, 'refuse');
    T.ok('answered, the card is gone for the week', !G.havenAsks().some(x => x.kind === 'tributeweek'));
  }

  T.section('2. a steady master and a fed Haven: nothing sent is short');
  {
    const { l } = setup({ hk: 40000 });
    G.answerTributeWeek(l.id, 'refuse');
    weekEnd();
    T.ok('arrears are the week', l.arrears === 5000, l.arrears);
    T.ok('trust -6', l.trust === 39, l.trust);
    T.ok('it is said, every time (no roll)', said.some(x => /wagons come for the week and go home short/.test(x)), said.slice(-3));
    T.ok('nothing is taken from the shelf', shelf() === 40000, shelf());
  }

  T.section('3. a steady master sees a hungry Haven and waits');
  {
    const { l } = setup({ hk: 16000 });
    T.ok('Haven is hungry to its eyes (2 nights)', G.masterRead(l).havenHungry === true, G.pantryDaysEstimate());
    G.answerTributeWeek(l.id, 'refuse');
    weekEnd();
    T.ok('the week is written down as owed', l.arrears === 5000, l.arrears);
    T.ok('no trust lost', l.trust === 45, l.trust);
    T.ok('the wagons turn round, said', said.some(x => /see Haven's shelves and turn round/.test(x)), said.slice(-3));
  }
  {
    const keep = G.tributeWeekSettle;
    G.tributeWeekSettle = undefined;
    const { l } = setup({ hk: 16000 });
    G.answerTributeWeek(l.id, 'refuse');
    weekEnd();
    T.ok('CONTROL: without the master\'s reading, the hungry Haven is charged as a fed one', l.trust === 39, l.trust);
    G.tributeWeekSettle = keep;
  }

  T.section('4. a hard master takes the shelf down to its floor');
  {
    const { l } = setup({ temper: 'bold', hk: 24000 });
    const floor = C.hardKeepNights * 8000;
    G.answerTributeWeek(l.id, 'refuse');
    weekEnd();
    T.ok('it takes the week while the shelf is above the floor', shelf() === 19000 && l.arrears === 0, { shelf: shelf(), arrears: l.arrears });
    T.ok('trust -6', l.trust === 39, l.trust);
    const { l: l2 } = setup({ temper: 'bold', hk: 19000 });
    G.answerTributeWeek(l2.id, 'refuse');
    weekEnd();
    T.ok('it leaves tonight and tomorrow (2 nights) on the shelf and writes the rest down', shelf() === floor && l2.arrears === 5000 - (19000 - floor), { shelf: shelf(), arrears: l2.arrears, floor });
    const { l: l3 } = setup({ temper: 'hotheaded', hk: 11000 });
    G.answerTributeWeek(l3.id, 'refuse');
    weekEnd();
    T.ok('a hotheaded leader too leaves tonight and tomorrow: from 11,000 (under 2 nights) it takes nothing and writes the week down', shelf() === 11000 && l3.arrears === 5000, { shelf: shelf(), arrears: l3.arrears });
    T.ok('the keep is data: hardKeepNights 2', C.hardKeepNights === 2, C.hardKeepNights);
    const { l: l4 } = setup({ temper: 'steady', opinion: -30, hk: 11000 });
    T.ok('a grudge makes a steady master hard', G.masterRead(l4).hard === true);
  }

  T.section('5. a starving master takes what it is owed');
  {
    const { ov, l } = setup({ temper: 'gentle', mk: 2000, hk: 16000 });
    T.ok('it is hungry itself', G.masterRead(l).mHungry === true);
    G.answerTributeWeek(l.id, 'refuse');
    weekEnd();
    T.ok('it takes the week off a hungry Haven, gentle or not', shelf() === 11000 && l.arrears === 0, { shelf: shelf(), arrears: l.arrears });
    const RS = G.raidState();
    T.ok('the refusal feeds its resolve to raid', ((RS.villages[ov.id] || {}).intent || 0) > 0, RS.villages[ov.id]);
    T.ok('said', said.some(x => /people are hungry too/.test(x)), said.slice(-3));
  }

  T.section('6. hands are a real person, away for real days');
  {
    const { l } = setup({ temper: 'bold', hk: 40000 });
    const card = G.tributeWeekCard(l);
    T.ok('a hard master is answered with hands', card.choices.some(c => c.id === 'hands'), card.choices.map(c => c.id));
    const r = G.answerTributeWeek(l.id, 'hands');
    const m = G.mshipState();
    T.ok('someone went, for the configured days', r.went === true && m.loaned && m.loaned.vid === r.vid && m.loaned.untilDay === 21 + C.handsDays, { r, loaned: m.loaned });
    T.ok('they are away from Haven', G.awayMembers ? G.awayMembers().some(x => (x.id || x.vid || x) === r.vid) : true);
    weekEnd();
    T.ok('a fed master counts their days as the week: no arrears, nothing taken', l.arrears === 0 && shelf() === 40000, { arrears: l.arrears, shelf: shelf() });
    G.loanedReturnTick();
    T.ok('they come home when their days are served', !G.mshipState().loaned);
  }
  {
    const { l } = setup({ temper: 'bold', hk: 40000, trust: 22 });
    const keepT = G.npcTemper;
    G.npcTemper = () => 'hotheaded';
    const r = G.answerTributeWeek(l.id, 'hands');
    G.npcTemper = keepT;
    T.ok('a hotheaded person will not work the fields of a master Haven trusts this little', r.went === false && !G.mshipState().loaned, r);
    T.ok('they say so', said.some(x => /will not go/.test(x)), said.slice(-2));
    weekEnd();
    T.ok('the week is then short, as nothing sent', l.lastSettle && l.lastSettle.short === 5000 && !l.lastSettle.served, l.lastSettle);
  }
  {
    const { l } = setup({ temper: 'bold', mk: 2000, hk: 40000 });
    G.answerTributeWeek(l.id, 'hands');
    weekEnd();
    T.ok('a starving master wants food, not hands: it takes the week', l.lastSettle && l.lastSettle.took === 5000 && !l.lastSettle.served, l.lastSettle);
  }

  T.section('7. asking for time');
  {
    const { l } = setup({ temper: 'steady', hk: 40000 });
    const card = G.tributeWeekCard(l);
    T.ok('a steady master can be asked for time', card.choices.some(c => c.id === 'time'), card.choices.map(c => c.id));
    const r = G.answerTributeWeek(l.id, 'time');
    T.ok('the speaker goes for the configured days', r.went && G.mshipState().loaned.untilDay === 21 + C.timeDays, G.mshipState().loaned);
    weekEnd();
    T.ok('it gives time: owed, no trust lost', l.arrears === 5000 && l.trust === 45 && l.lastSettle.deferred, l.lastSettle);
  }

  T.section('8. grain the other way');
  {
    const { ov, l } = setup({ temper: 'gentle', mk: 600000, hk: 16000, trust: 65 });
    const before = ov.pantryKcal;
    G.answerTributeWeek(l.id, 'refuse');
    weekEnd();
    T.ok('a fed, rich, kindly led master with a long bond sends grain to a hungry Haven', l.lastSettle.grain === 5000 && shelf() === 21000, l.lastSettle);
    T.ok('out of its own pantry', ov.pantryKcal === before - 5000, ov.pantryKcal);
  }
  {
    const { l } = setup({ temper: 'gentle', mk: 100000, hk: 16000, trust: 65 });
    G.answerTributeWeek(l.id, 'refuse');
    weekEnd();
    T.ok('CONTROL: the same master without the stores sends nothing', l.lastSettle.grain === 0, l.lastSettle);
  }
  {
    const { l } = setup({ temper: 'steady', mk: 600000, hk: 16000, trust: 65 });
    G.answerTributeWeek(l.id, 'refuse');
    weekEnd();
    T.ok('a steady leader with the stores does not', l.lastSettle.grain === 0, l.lastSettle);
  }

  T.section('9. the master calls on the obligation for a reason');
  {
    const { l } = setup({ temper: 'steady', mk: 20000, trust: 30 });
    G.payTribute(l.id, 5000);
    weekEnd();
    T.ok('its own food low: it calls for more food', l.pendingDemand && l.pendingDemand.kind === 'tribute', l.pendingDemand);
  }
  {
    const { l } = setup({ temper: 'steady', mk: 600000, trust: 30 });
    G.payTribute(l.id, 5000);
    weekEnd();
    T.ok('a fed master with a cool bond does not call', !l.pendingDemand, l.pendingDemand);
  }

  T.section('10. a bow\'s counter-offer says what a week of it leaves');
  {
    setup();
    G.state.pendingCounter = { targetId: 'vm', asSubordinate: true, tributeKcalPerWeek: 5000, terms: 'Haven bows, 5,000 kcal a week.' };
    const a = G.havenAsks().find(x => x.kind === 'counter');
    T.ok('the counter card prices a week in nights', a && /A week of it: 5,000 kcal\. Haven has food for/.test(a.text), a && a.text);
    G.state.pendingCounter = null;
  }

  T.section('11. no roll in the week\'s answer');
  {
    const runs = [];
    for (const rnd of [() => 0, () => 0.999]) {
      const { l } = setup({ temper: 'bold', hk: 11000 });
      G.answerTributeWeek(l.id, 'refuse');
      const keep = Math.random;
      Math.random = rnd;
      try { weekEnd(); } finally { Math.random = keep; }
      runs.push(JSON.stringify([l.lastSettle, l.trust, l.arrears, !!l.pendingDemand]));
    }
    T.ok('the same week answers the same whatever the dice', runs[0] === runs[1], runs);
  }

  T.section('12. the crowded morning: spoiled stores, several sick, the master\'s word due');
  {
    // The famine this card is for: hungry, the stores spoiled, the week's
    // end. The day's sickness from one meal is one line with its names
    // (game.js sayMealFold), and the master's answer is offered at first
    // light among them (systemFeed.js missWeight).
    const { l } = setup();
    G.answerTributeWeek(l.id, 'time');
    G.mshipState().loaned = null;
    s.day = 28;
    v.pantry = []; G.stockPantry(30000, 'old stores', { pieceKcal: 500, foodKind: 'meat' });
    for (const p of v.pantry) p.spoilDay = 20;
    v.sick = {};
    G._miss = [];
    said.length = 0;
    G.villageEats();
    const sick = Object.keys(v.sick || {}).length;
    const spoiledLines = said.filter(t => /spoiled stores/.test(t));
    T.ok('several residents sicken from the spoiled stores', sick >= 3, sick);
    T.ok('one line says who ate from them, by name', spoiledLines.length === 1 && /of them ate from the spoiled stores: .+ and /.test(spoiledLines[0]), spoiledLines);
    const named = ((spoiledLines[0] || '').match(/stores: ([^.]*)\./) || [])[1] || '';
    T.ok('at most three names on the line, the rest counted', named.split(/, | and /).filter(x => !/others?$/.test(x)).length <= 3 && (sick <= 3 || /and (one other|\w+ others)$/.test(named)), named);
    T.ok('the cook\'s blame is one line too', said.filter(t => /cooked that meal/.test(t)).length <= 1, said.filter(t => /cooked that meal/.test(t)));
    G.linkTick();
    // The harness silences say (sim-harness); in the game say is emit's
    // narration, so the night's lines go to the same write path here.
    for (const t of said) G.emit(t, 'narration');
    // And the night's open questions, as the phone's crowded morning had
    // them (k-tribute-crowded): three asks that outrank chatter.
    for (const q of ['Vera wants to know who tends the sick tonight.', 'Jorge asks you whether the triage tent goes up. (Answer at Haven)', 'The cameras are on: what does Haven show them? (Answer at Haven)']) G.emit(q, 'narration');
    s.day = 29;
    const m = G.missedDawn(29);
    const offered = (m.top || []).concat(m.rest || []);
    T.ok('the master\'s answer is offered at first light among them', offered.some(t => /^Eichenau('s wagons see Haven's shelves| hears Haven out)/.test(t)), offered);
    // Feed lane 2026-12-28: at equal weight the newer comes first now, so
    // of the two sickness lines (both 4) the cook's (newer) is offered and
    // the fold naming who ate stays reachable past the five (more), never
    // dropped. This asserted the fold among the five (oldest first).
    T.ok('and the sickness is offered too', offered.some(t => /are sick/.test(t)) && (m.more || []).some(t => /spoiled stores/.test(t)), { offered, more: m.more });
    // CONTROL: told one line per person (the old narration), one meal's
    // sickness takes every place first light has, before anything else
    // the night held is weighed.
    G._miss = [];
    // The question is asked before the meal (newer first at equal weight,
    // feed lane 2026-12-28): the meal's six lines still take every place.
    G.missNote({ text: 'Someone wants to know whether the east field is dug this week.', type: 'narration' });
    for (let i = 0; i < 6; i++) G.missNote({ text: `🤢 ${['Jorge', 'Sanne', 'Jesse', 'Kofi', 'Aki', 'Yara'][i]} ate the spoiled stores. It was that or starve — now it's both.`, type: 'narration' });
    const c = G.missedDawn(29);
    const cl = (c.top || []).concat(c.rest || []);
    T.ok('CONTROL: one line per person fills first light with one meal', cl.length === 5 && cl.every(t => /spoiled/.test(t)), cl);
  }

  T.section('13. the week\'s end is settled after the next week\'s card: the settled week keeps its own answer and payments');
  {
    // The weekly tick runs on the first night of the next week (endDay of
    // day 35 settles week 4). A bot or player who answers the new week's
    // card that first day must not wipe the week being settled. Found by
    // the 16's ledger check on 79804 (w8 2026-12-25): Haven sent nothing on
    // day 28, paid week 5 on day 35, and week 4 settled as paid.
    const { l } = setup({ hk: 60000 });
    const m = G.mshipState();
    s.day = 28; m.lastLinkWeek = 4;
    G.answerTributeWeek(l.id, 'refuse');
    s.day = 35;
    const paid5 = G.answerTributeWeek(l.id, 'pay');
    const trust0 = l.trust; // after the new week's +3
    T.ok('the new week is paid on its first day', paid5.ok && paid5.kcal === 5000, paid5);
    G.linkTick();
    T.ok('the week that ended is settled as Haven answered it: nothing sent, short', l.lastSettle && l.lastSettle.week === 4 && l.lastSettle.short === 5000, l.lastSettle);
    T.ok('and the master answers that week (a fed steady master: trust -6, owed)', l.trust === trust0 - 6 && l.arrears === 5000, { trust: l.trust, trust0, arrears: l.arrears });
    // Partial payment in the settled week survives the next week's payment.
    const r2 = setup({ hk: 60000 });
    s.day = 28; G.mshipState().lastLinkWeek = 4;
    G.answerTributeWeek(r2.l.id, 'part');
    s.day = 35;
    G.answerTributeWeek(r2.l.id, 'pay');
    G.linkTick();
    // Time asked in the settled week is still the answer the master hears.
    const r3 = setup({ hk: 60000 });
    s.day = 28; G.mshipState().lastLinkWeek = 4;
    const asked = G.answerTributeWeek(r3.l.id, 'time');
    G.mshipState().loaned = null;
    s.day = 35;
    G.answerTributeWeek(r3.l.id, 'pay');
    const t3 = r3.l.trust;
    G.linkTick();
    T.ok('time asked in the settled week is heard though the next week is answered: owed, no trust lost', asked.ok && r3.l.lastSettle && r3.l.lastSettle.week === 4 && r3.l.lastSettle.deferred && r3.l.trust === t3, { asked, settle: r3.l.lastSettle, trust: r3.l.trust, t3 });
    T.ok('a part paid in the settled week is counted though the next week is paid', r2.l.lastSettle && r2.l.lastSettle.week === 4 && r2.l.lastSettle.short === 2500, r2.l.lastSettle);
  }

  T.section('14. old debt stays until paid; a payment covers the week first');
  {
    // An old save: a debt written down before paidByWeek existed.
    const { ov, l } = setup({ hk: 60000 });
    delete l.paidByWeek; l.arrears = 4000;
    const card = G.tributeWeekCard(l);
    T.ok('the card says what Haven owes from past weeks, in food', /Haven still owes Eichenau 4,000 kcal from past weeks\./.test(card.text), card.text);
    const pd = card.choices.find(c => c.id === 'paydebt');
    T.ok('the card offers the week and the old debt as its own answer, after the three in sight', pd && /9,000 kcal/.test(pd.label) && card.choices.indexOf(pd) >= 3 && card.choices.slice(0, 3).some(c => c.id === 'pay'), card.choices.map(c => c.id + ':' + c.label));
    const r = G.answerTributeWeek(l.id, 'pay');
    T.ok('paying the week in full pays the week only', r.ok && r.kcal === 5000 && l.tributePaidWeek === 3, { r, pw: l.tributePaidWeek });
    T.ok('and the old debt stays as it was (an old save keeps its arrears)', l.arrears === 4000, l.arrears);
    weekEnd();
    T.ok('the week settles paid and the old debt is still there', l.lastSettle == null || l.lastSettle.week !== 3 || !(l.lastSettle.short > 0), l.lastSettle);
    T.ok('nothing forgives it at the week\'s end', l.arrears === 4000, l.arrears);

    // The pay-debt answer: the week first, the rest to the debt.
    const r2 = setup({ hk: 60000 });
    r2.l.arrears = 4000;
    const a2 = G.answerTributeWeek(r2.l.id, 'paydebt');
    T.ok('the week and the old debt: 9,000 kcal leaves the shelf', a2.ok && a2.kcal === 9000, a2);
    T.ok('5,000 is the week\'s, 4,000 the debt\'s', r2.l.tributePaidKcal === 5000 && r2.l.paidByWeek[3] === 5000 && r2.l.arrears === 0 && r2.l.tributePaidWeek === 3, { paid: r2.l.tributePaidKcal, byWeek: r2.l.paidByWeek, arrears: r2.l.arrears });
    T.ok('and it is said aloud: the old debt is paid', said.some(x => /4,000 kcal more goes to Eichenau, and the old debt is paid\./.test(x)), said.slice(-4));

    // A payment over the week, short of the whole debt.
    const r3 = setup({ hk: 60000 });
    r3.l.arrears = 4000;
    const p3 = G.payTribute(r3.l.id, 6000);
    T.ok('6,000 paid: the week takes 5,000 first, the debt 1,000', p3 === 6000 && r3.l.tributePaidKcal === 5000 && r3.l.arrears === 3000, { p3, paid: r3.l.tributePaidKcal, arrears: r3.l.arrears });
    T.ok('and Haven is told what it still owes', said.some(x => /Haven still owes 3,000 kcal\./.test(x)), said.slice(-3));
    // A payment short of the week goes to the week, not the debt.
    const r4 = setup({ hk: 60000 });
    r4.l.arrears = 4000;
    G.payTribute(r4.l.id, 2000);
    T.ok('2,000 paid toward a 5,000 week: all of it is the week\'s; the debt is untouched', r4.l.tributePaidKcal === 2000 && r4.l.arrears === 4000 && r4.l.tributePaidWeek !== 3, { paid: r4.l.tributePaidKcal, arrears: r4.l.arrears });
    // A week already current: no amount named keeps the pantry's food; an
    // amount named goes to the debt.
    G.payTribute(r4.l.id, 3000);
    said.length = 0;
    const p5 = G.payTribute(r4.l.id);
    T.ok('the week current, no amount named: nothing leaves the shelf', p5 === 0 && r4.l.arrears === 4000 && said.some(x => /already current/.test(x)), { p5, arrears: r4.l.arrears, said });
    const p6 = G.payTribute(r4.l.id, 1500);
    T.ok('the week current, 1,500 named: all of it goes to the old debt', p6 === 1500 && r4.l.arrears === 2500 && r4.l.paidByWeek[3] === 5000, { p6, arrears: r4.l.arrears, byWeek: r4.l.paidByWeek });
    // No debt and a current week: the old answer stands.
    r4.l.arrears = 0;
    T.ok('no debt, week current: already current, nothing paid', G.payTribute(r4.l.id, 1000) === 0, r4.l.arrears);

    // The other way round: a village under Haven owes Haven.
    const r6 = setup({ hk: 60000 });
    G.state.otherVillages.push({ id: 'vs', name: 'Birkenhain', population: 6, day: 1, pantryKcal: 20000, opinion: 0, generated: true, roster: [] });
    G.mshipState().links.push({ id: 'lk_vs', primary: 'haven', subordinate: 'vs', status: 'active', kind: 'tribute', tributeKcalPerWeek: 2000, arrears: 2500, trust: 40, history: [] });
    const c6 = G.tributeWeekCard(r6.l);
    T.ok('the card also says what a village under Haven owes Haven, in food', /Birkenhain owes Haven 2,500 kcal\./.test(c6.text) && !/Haven still owes/.test(c6.text), c6.text);
    G.mshipState().links = G.mshipState().links.filter(x => x.id !== 'lk_vs');
  }

  T.section('15. tribute is conserved: it reaches the master');
  {
    const total = ov => shelf() + Math.round(ov.pantryKcal || 0);
    // Paid: the week from a fed Haven.
    let { ov, l } = setup({ hk: 40000, mk: 60000 });
    let t0 = total(ov);
    G.answerTributeWeek(l.id, 'pay');
    T.ok('paid: 5,000 leaves the shelf and lands in the master\'s pantry', shelf() === 35000 && ov.pantryKcal === 65000, { shelf: shelf(), mk: ov.pantryKcal });
    T.ok('paid: the two pantries\' total is unchanged', total(ov) === t0, { before: t0, after: total(ov) });
    // Taken by a starving master at the week's end.
    ({ ov, l } = setup({ temper: 'gentle', mk: 2000, hk: 16000 }));
    ov.famine = true;
    t0 = total(ov);
    G.answerTributeWeek(l.id, 'refuse'); weekEnd();
    T.ok('taken by a starving master: the total across the settle is unchanged', total(ov) === t0 && ov.pantryKcal === 7000, { before: t0, after: total(ov), mk: ov.pantryKcal });
    T.ok('it is still short of a night a head (7,000 for 10), so its famine stands', ov.famine === true);
    // Taken by a hard master.
    ({ ov, l } = setup({ temper: 'bold', hk: 30000, mk: 60000 }));
    t0 = total(ov);
    G.answerTributeWeek(l.id, 'refuse'); weekEnd();
    T.ok('taken by a hard master: the total across the settle is unchanged', total(ov) === t0 && ov.pantryKcal > 60000, { before: t0, after: total(ov), mk: ov.pantryKcal });
    // A starving master fed past a night a head: its famine lifts.
    ({ ov, l } = setup({ temper: 'gentle', mk: 16000, hk: 40000 }));
    ov.famine = true;
    G.answerTributeWeek(l.id, 'pay');
    T.ok('paid to a starving master that now holds a night a head (21,000 for 10): its famine lifts', ov.famine === false && ov.pantryKcal === 21000, { famine: ov.famine, mk: ov.pantryKcal });
    // A call on the obligation, answered.
    ({ ov, l } = setup({ hk: 40000, mk: 60000 }));
    l.pendingDemand = { kind: 'tribute', costKcal: 2500, day: s.day };
    t0 = total(ov);
    G.answerDemand(l.id, true);
    T.ok('a call answered: 2,500 reaches the master; the total is unchanged', total(ov) === t0 && ov.pantryKcal === 62500, { before: t0, after: total(ov), mk: ov.pantryKcal });
    // A vassal's tribute to Haven leaves its own pantry.
    ({ ov, l } = setup({ hk: 30000, mk: 60000 }));
    G.mshipState().links = [];
    G.state.nationalLive = false;
    // UPDATED ON PURPOSE 2026-12-29 (world P2, linked week): a village
    // lives each night by the daily rule, so by the week's end it has lived
    // to the last night (day 27 at the scholar's 28) and its week asks no
    // new days of it; the tribute is measured from what that life left.
    // (Before, day 1 made the light week run 7 abstract days of production.)
    const vs = { id: 'vs', name: 'Birkenhain', population: 6, day: 27, pantryKcal: 20000, opinion: 0, generated: true, roster: [] };
    G.state.otherVillages.push(vs);
    G.mshipState().links.push({ id: 'lk_vs', primary: 'haven', subordinate: 'vs', status: 'active', kind: 'tribute', tributeKcalPerWeek: 2000, arrears: 0, trust: 40, history: [], day: 1 });
    // Their own week (their meals and fields, _linkedVillageWeek) runs
    // first; the tribute is measured from where it leaves them.
    const lw = G._linkedVillageWeek; let own = null;
    G._linkedVillageWeek = function () { const r = lw.apply(this, arguments); own = { vs: vs.pantryKcal, shelf: shelf() }; return r; };
    weekEnd();
    G._linkedVillageWeek = lw;
    T.ok('a vassal\'s week: 2,000 leaves its pantry and reaches Haven\'s shelf; the total is unchanged', !!own && Math.round(own.vs - vs.pantryKcal) === 2000 && shelf() - own.shelf === 2000, { own, vs: vs.pantryKcal, shelf: shelf() });
    // TRIBUTE ARRIVES AS SENT (Steve 2026-12-28, C22: "Remove it: tribute
    // arrives as sent."): on the national stage too, the System adds no
    // quarter on the road; these dealings create no food.
    vs.pantryKcal = 20000; vs.day = 34; G.mshipState().links[0].tributePaidWeek = -1; G.mshipState().links[0].arrears = 0; G.mshipState().links[0].history = [];
    G.state.nationalLive = true; own = null;
    G._linkedVillageWeek = function () { const r = lw.apply(this, arguments); own = { vs: vs.pantryKcal, shelf: shelf() }; return r; };
    s.day = 35; G.linkTick(); G._linkedVillageWeek = lw;
    const sent = own ? Math.round(own.vs - vs.pantryKcal) : null, came = own ? shelf() - own.shelf : null;
    T.ok('national: 2,000 leaves them and 2,000 reaches Haven, as sent', sent === 2000 && came === 2000, { sent, came });
    const hist = JSON.stringify(G.mshipState().links[0].history || []);
    T.ok('and the record claims no gain on the road', /paid\. The pantry grows\./.test(hist) && !/System's roads|a quarter more/.test(hist), hist.slice(-300));
    G.state.nationalLive = false;
    s.day = 35;
    // The grain cannot be laid in (the deposit fails): it goes back to
    // them, never lost on the road.
    vs.pantryKcal = 20000; vs.day = 41; G.mshipState().links[0].tributePaidWeek = -1; G.mshipState().links[0].arrears = 0;
    const dp = G.depositPantryPieces; own = null;
    G._linkedVillageWeek = function () { const r = lw.apply(this, arguments); own = { vs: vs.pantryKcal, shelf: shelf() }; return r; };
    G.depositPantryPieces = function (vv, it) { if (it && /^Tribute grain/.test(it.name || '')) throw new Error('test: no room'); return dp.apply(this, arguments); };
    s.day = 42; G.linkTick();
    G.depositPantryPieces = dp; G._linkedVillageWeek = lw;
    T.ok('a deposit that fails puts the grain back in their stores; nothing vanishes', !!own && Math.round(vs.pantryKcal) === Math.round(own.vs) && shelf() === own.shelf, { own, vs: vs.pantryKcal, shelf: shelf() });
    G.mshipState().links = [];
  }

  T.section('16. a starving master takes by its own nights');
  {
    // Two people, 9,000 in store, in famine: 3 nights a head is 12,000, so
    // it needs 3,000 of the 5,000 owed.
    let { ov, l } = setup({ temper: 'gentle', mk: 9000, hk: 40000 });
    ov.population = 2; ov.famine = true;
    G.answerTributeWeek(l.id, 'refuse'); weekEnd();
    T.ok('it takes 3,000, what brings it to 3 nights a head', shelf() === 37000 && ov.pantryKcal === 12000, { shelf: shelf(), mk: ov.pantryKcal });
    T.ok('the other 2,000 of the week is written down as owed', l.arrears === 2000, l.arrears);
    // Ten people and 2,000: it needs far more than the week; it takes the week.
    ({ ov, l } = setup({ temper: 'gentle', mk: 2000, hk: 40000 }));
    G.answerTributeWeek(l.id, 'refuse'); weekEnd();
    T.ok('never more than the week owed (5,000), however short it is', shelf() === 35000 && l.arrears === 0, { shelf: shelf(), arrears: l.arrears });
    T.ok('the cap is data: starvingTakeNights 3', C.starvingTakeNights === 3, C.starvingTakeNights);
  }

  T.section('17. silence from a hungry Haven');
  {
    let { ov, l } = setup({ hk: 16000 });
    weekEnd();
    T.ok('nobody answered and Haven is hungry: the master waits; the week is owed', shelf() === 16000 && l.arrears === 5000 && l.lastSettle && l.lastSettle.selfAsked === true, { shelf: shelf(), arrears: l.arrears, ls: l.lastSettle });
    T.ok('a little worse than being asked: trust -2', l.trust === 43, l.trust);
    T.ok('said: Haven\'s people asked for time themselves', said.some(x => /Nobody at Haven answered Eichenau's wagons\. Its people asked for time themselves/.test(x)), said.slice(-3));
    const sl = said.find(x => /Nobody at Haven answered/.test(x)) || '';
    T.ok('it weighs as a master\'s answer at first light (5 or more)', G.missWeight(sl) >= 5, G.missWeight(sl));
    // Answering beats it: the bearer's own "pay nothing" from a hungry Haven
    // costs no trust (section 3), and asking for time costs none.
    ({ ov, l } = setup({ hk: 16000 }));
    G.answerTributeWeek(l.id, 'refuse'); weekEnd();
    T.ok('answering beats silence: the same week answered costs no trust', l.trust === 45 && l.arrears === 5000, { trust: l.trust, arrears: l.arrears });
    // Above three nights, silence is short as before.
    ({ ov, l } = setup({ hk: 40000 }));
    weekEnd();
    T.ok('a fed Haven\'s silence is short as before (trust -6, owed)', l.trust === 39 && l.arrears === 5000 && !(l.lastSettle || {}).selfAsked, { trust: l.trust, arrears: l.arrears });
    // A starving master still takes from a silent hungry Haven, by its nights.
    ({ ov, l } = setup({ temper: 'gentle', mk: 2000, hk: 16000 }));
    weekEnd();
    T.ok('a starving master still takes from a silent hungry Haven', shelf() === 11000 && !(l.lastSettle || {}).selfAsked, { shelf: shelf() });
  }

  T.section('18. asking for time, by Haven\'s case');
  {
    const away = () => { const m = G.mshipState(); return !!(m.loaned && s.day < (m.loaned.untilDay || 0)); };
    for (const n of [0, 1, 2]) {
      let { ov, l } = setup({ hk: n * 8000 });
      const card = G.tributeWeekCard(l), tc = card.choices.find(c => c.id === 'time') || {};
      T.ok(`${n} night(s): the card says word goes and nobody leaves`, /Nobody leaves Haven/.test(tc.sub || '') && /Send word with/.test(tc.label || ''), tc);
      const r = G.answerTributeWeek(l.id, 'time');
      const gone = away();
      weekEnd();
      const asked = { trust: l.trust, arrears: l.arrears, shelf: shelf(), gone };
      ({ ov, l } = setup({ hk: n * 8000 }));
      weekEnd();
      const silent = { trust: l.trust, arrears: l.arrears, shelf: shelf(), gone: false };
      T.ok(`${n} night(s): asking is never worse than silence: same wait and debt, trust kept, nobody away`, r.ok && r.word && !asked.gone && asked.arrears === silent.arrears && asked.shelf === silent.shelf && asked.trust === 45 && silent.trust === 43, { asked, silent });
    }
    // The line: 3 nights is fed; the speaker walks there.
    {
      const { l } = setup({ hk: 24000 });
      const tc = G.tributeWeekCard(l).choices.find(c => c.id === 'time') || {};
      T.ok('3 nights: the card says the speaker is away 2 days', /2 days away/.test(tc.sub || '') && !/Nobody leaves/.test(tc.sub || ''), tc);
      const r = G.answerTributeWeek(l.id, 'time');
      T.ok('3 nights: the speaker walks there for timeDays', r.ok && !r.word && G.mshipState().loaned && G.mshipState().loaned.untilDay === 21 + C.timeDays, G.mshipState().loaned);
    }
    // Waiting while fed still costs something each week.
    {
      const { l } = setup({ hk: 60000 });
      G.answerTributeWeek(l.id, 'time');
      const first = G.mshipState().loaned && G.mshipState().loaned.untilDay;
      weekEnd();
      const r2 = G.answerTributeWeek(l.id, 'time');
      const second = G.mshipState().loaned && G.mshipState().loaned.untilDay;
      s.day = 35; G.linkTick();
      T.ok('fed, asked two weeks running: the speaker is away 2 days each week', first === 23 && r2.ok && second === 30, { first, second, r2 });
      T.ok('and the debt grows by each week: 10,000 owed', l.arrears === 10000, l.arrears);
    }
  }

  T.done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
