#!/usr/bin/env node
// The play-loop bot plays the way a phone player does (whole-game review
// 2026-12-17, evidence/2026-12-17/sense-review; Steve 2026-12-17: "ver few
// things in this should be 'dice3 driven"). Each check stages what the
// screen shows and asserts what the bot presses:
//  1. an unaware monster, fit, of a kind your side has beaten (the player's
//     memory of the last fight with it): first strike;
//  2. a monster the screen does not draw (lurking) is not answered at all;
//  3. an unaware monster at the day's place, the pantry short: the place is
//     worked beside it (the risk a player takes); a full pantry: left;
//  4. fishing is on the forage, hunt and explore days, and casts go on
//     while they bring something;
//  5. found gear is worn (the pack sheet's Equip, real engine);
//  6. companions are asked along in conversation, most trusted first;
//  7. evening asks are answered from the card and the village (no coin);
//  8. the quiet woods are investigated when fit and the pantry can spare it;
//  9. a stranger the card names as a beam-carrier is run from;
// 10. at Haven the bearer drinks and eats before the night takes its cut;
// 11. the Table's door is scored without a coin.
// Usage: node scripts/test-playloop-sense.js
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
const PL = require(path.join(ROOT, 'scripts', 'policies', 'playloop.js'));
const S = PL.sense;

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
// No coin anywhere in a judged answer: the policy's random source throws.
function noCoin(fn) {
  const was = global.__policyRandom;
  let used = 0;
  global.__policyRandom = () => { used++; return 0.5; };
  try { return { r: fn(), used }; } finally { global.__policyRandom = was; }
}

// A place with one monster on it, as the standoff read draws it.
function monsterP(sd, o) {
  o = o || {};
  const calls = [];
  const sc = { day: 4, health: o.hp == null ? 90 : o.hp };
  const P = {
    calls,
    over: () => false, inCombat: () => false, part: () => 0, playerMonster: () => o.here || null,
    st: () => ({ scholar: sc, village: { party: o.party || [] }, codex: { monsters: o.codex || {} }, journey: o.journey || null }),
    status: () => ({ pantryDays: o.days == null ? 4 : o.days }),
    standoffRead: () => sd,
    standoffStrike: () => { calls.push('strike'); return { ok: true }; },
    standoffGoPlan: () => { calls.push('goplan'); return { kind: 'walk' }; },
    standoffWalkOut: () => { calls.push('walkout'); return { ok: true }; },
    standoffMove: (id) => { calls.push('move:' + id); return { ok: true }; },
  };
  return P;
}

(async () => {
  // 1. First strike: at a kind your side has beaten (the player's memory).
  {
    const sd = { mid: 'gallowdeer', name: 'Gallowdeer', aware: 'unaware', shown: true };
    const beat = () => ({ plKinds: { gallowdeer: 'beaten' } });
    const a = monsterP(sd, {}), ca = beat();
    const ra = S.handleMonster(a, ca);
    ok('unaware, fit, a kind beaten before: the bot strikes first', ra === 'fight' && a.calls[0] === 'strike' && ca.plFirstStrikes === 1, JSON.stringify({ ra, calls: a.calls }));
    const b = monsterP(sd, { party: ['v1'], codex: { gallowdeer: { roundsSeen: 3 } } }), cb = {};
    ok('unaware, someone beside you, a kind only stood against: no first strike', S.handleMonster(b, cb) !== 'fight' && !b.calls.includes('strike'), JSON.stringify(b.calls));
    const b2 = monsterP(sd, {}), cb2 = { plKinds: { gallowdeer: 'hurt' } };
    ok('unaware, a kind that hurt you last time: no first strike', S.handleMonster(b2, cb2) !== 'fight' && !b2.calls.includes('strike'));
    process.env.PL_STRIKE_WIDE = '1';
    let w;
    try { const pw = monsterP(sd, { party: ['v1'] }); w = [S.handleMonster(pw, {}), pw.calls[0]]; } finally { delete process.env.PL_STRIKE_WIDE; }
    ok('PL_STRIKE_WIDE=1 keeps the old read (someone beside you)', w[0] === 'fight' && w[1] === 'strike', JSON.stringify(w));
    const d = monsterP(Object.assign({}, sd, { aware: 'watching' }), {});
    ok('it has seen you: no first strike', S.handleMonster(d, beat()) !== 'fight' && !d.calls.includes('strike'));
    const e = monsterP(sd, { hp: 40 });
    ok('hurt: no first strike', S.handleMonster(e, beat()) !== 'fight' && !e.calls.includes('strike'));
    const f = monsterP(Object.assign({}, sd, { aware: 'lost' }), {});
    ok('it lost you: first strike', S.handleMonster(f, beat()) === 'fight' && f.calls[0] === 'strike');
    // The read decides, never a coin; the fun laws' forced arm (w13,
    // PLAYLOOP_FORCE_STANDOFF) still forces one answer, once.
    const g = noCoin(() => S.handleMonster(monsterP(sd, {}), beat()));
    ok('the first strike draws no coin', g.r === 'fight' && g.used === 0, JSON.stringify(g));
    // The memory: how the fight went, read once it is over.
    const KP = (o) => ({ inCombat: () => false, over: () => !!o.over, playerMonster: () => o.here || null,
      st: () => ({ scholar: { villagerId: o.vid || 'b1', health: o.hp == null ? 80 : o.hp }, village: { roster: new Array(o.roster == null ? 10 : o.roster).fill('x') } }) });
    const kind = (o) => { const c = {}; S.kindBegan(KP({}), c, 'gallowdeer'); return [S.kindOver(KP(o), c), (c.plKinds || {}).gallowdeer]; };
    ok('the memory: gone, everyone home, the bearer above half: beaten', kind({}).join() === 'beaten,beaten');
    ok('the memory: someone lost: hurt', kind({ roster: 9 })[1] === 'hurt');
    ok('the memory: the bearer fell: hurt', kind({ vid: 'b2' })[1] === 'hurt');
    ok('the memory: under half health: hurt', kind({ hp: 40 })[1] === 'hurt');
    ok('the memory: it is still on the place: hurt', kind({ here: { id: 'gallowdeer' } })[1] === 'hurt');
    ok('the memory: nothing begun, nothing read', S.kindOver(KP({}), {}) === null);
    // Wired: the standoff reads how the last one went before it strikes again.
    const cw = beat();
    const w1 = S.handleMonster(monsterP(sd, {}), cw);
    const p2 = monsterP(sd, { here: { id: 'gallowdeer' }, hp: 90 });
    const w2 = S.handleMonster(p2, cw);
    ok('the memory, wired: struck, and it was still there after: the next one is not struck', w1 === 'fight' && w2 !== 'fight' && !p2.calls.includes('strike') && cw.plKinds.gallowdeer === 'hurt', JSON.stringify({ w1, w2, kinds: cw.plKinds }));
    const was = process.env.PLAYLOOP_FORCE_STANDOFF;
    try {
      process.env.PLAYLOOP_FORCE_STANDOFF = '0:strike';
      // (the forced fight leaves it on the place: the memory reads it as hurt)
      const h = monsterP(sd, { here: { id: 'gallowdeer' } }), ch = {};
      const hs = [S.handleMonster(h, ch), S.handleMonster(monsterP(sd, { here: { id: 'gallowdeer' } }), ch)];
      process.env.PLAYLOOP_FORCE_STANDOFF = '0:leave';
      const k = monsterP(sd, {}), ck = beat();
      const kl = S.handleMonster(k, ck);
      ok('the forced standoff: strike once where the read would leave, leave where it would strike', hs[0] === 'fight' && hs[1] !== 'fight' && ch.forced_PLAYLOOP_FORCE_STANDOFF === 4 && kl === 'leave' && !k.calls.includes('strike'), JSON.stringify({ hs, kl }));
    } finally { if (was == null) delete process.env.PLAYLOOP_FORCE_STANDOFF; else process.env.PLAYLOOP_FORCE_STANDOFF = was; }
  }
  // 2. Lurking: not drawn, not answered.
  {
    const P = monsterP({ mid: 'x', aware: 'lurking', shown: false }, { party: ['v1'] }), cx = {};
    const r = S.handleMonster(P, cx);
    ok('a lurker the screen does not draw is not answered', r === 'none' && P.calls.length === 0 && cx.plMonsterHidden === 1 && !cx.plMonsterMet, JSON.stringify({ r, calls: P.calls }));
  }
  // 3. Working beside an unaware monster.
  {
    const sd = { mid: 'x', aware: 'unaware', shown: true };
    const journey = { kind: 'forage', at: 3, path: [1, 2, 3] };
    const short = monsterP(sd, { days: 1, journey }), cs = { plToday: { kind: 'forage', worked: false } };
    ok('at the day\'s place, pantry short, it has not seen you: work beside it', S.handleMonster(short, cs) === 'work' && cs.plWorkNear === 1 && !short.calls.length, JSON.stringify(short.calls));
    const full = monsterP(sd, { days: 6, journey }), cf = { plToday: { kind: 'forage', worked: false } };
    ok('the pantry deep: the place is left', S.handleMonster(full, cf) === 'leave');
    const watched = monsterP(Object.assign({}, sd, { aware: 'coming' }), { days: 1, journey }), cw = { plToday: { kind: 'forage', worked: false } };
    ok('it is coming for you: the place is left', S.handleMonster(watched, cw) === 'leave');
    const onWay = monsterP(sd, { days: 1, journey: { kind: 'forage', at: 1, path: [1, 2, 3] } }), co = { plToday: { kind: 'forage', worked: false } };
    ok('on the way, not yet at the place: left', S.handleMonster(onWay, co) === 'leave');
  }
  // 4. Fishing.
  {
    const FA = S.FOOD_ACTS;
    ok('fishing is on forage, hunt and explore days', ['forage', 'hunt', 'explore'].every(k => (FA[k] || []).includes('Fish')), JSON.stringify(FA));
    ok('fishing comes before the search on a forage day', FA.forage.indexOf('Fish') >= 0 && FA.forage.indexOf('Fish') < FA.forage.indexOf('Search'));
    const sc = { inventory: [] };
    let casts = 0;
    const P = {
      over: () => false, inCombat: () => false, part: () => 0, standoffRead: () => null,
      st: () => ({ scholar: sc }),
      fieldChoices: () => [{ group: 'fish', id: 'cast:pool' }],
      fieldDo: () => { casts++; if (casts <= 2) sc.inventory.push({ name: 'fish', kg: 0.5, units: 1 }); return { ok: true }; },
    };
    const cx = {};
    S.fieldFish(P, cx, 2);
    ok('casts go on while they bring fish, and stop at an empty one', casts === 3 && cx.plFishGot === 2, JSON.stringify({ casts, got: cx.plFishGot }));
  }
  // 6. Companions.
  {
    const v = { party: [], partyMax: 3, trust: { a: 25, b: 60, c: 90 }, health: { a: 100, b: 100, c: 100 }, sick: { c: true } };
    const talks = [];
    let open = null;
    const P = {
      over: () => false, inCombat: () => false, st: () => ({ village: v, scholar: { day: 9 } }),
      havenPeople: () => ['a', 'b', 'c'].map(vid => ({ vid, acts: [{ id: 'talk', ok: true }] })),
      havenPersonDo: (vid) => { talks.push(vid); open = vid; return { ok: true }; },
      havenTalkState: (vid) => (open === vid ? { active: true, choices: [{ id: 'ask:goal' }, { id: 'invite_party' }] } : null),
      havenTalkReply: (vid, id) => { if (id === 'invite_party') v.party.push(vid); return { ok: true }; },
      havenTalkEnd: () => { open = null; },
    };
    const cx = {};
    const was = process.env.PL_NOPARTY; delete process.env.PL_NOPARTY;
    S.partyUp(P, cx);
    if (was != null) process.env.PL_NOPARTY = was;
    ok('companions asked along: the most trusted well people, two of them', v.party.join(',') === 'b,a' && cx.plInviteJoined === 2 && !talks.includes('c'), JSON.stringify({ party: v.party, talks, cx }));
  }
  // 7. Evening asks: from the card and the village, never a coin.
  {
    const H = (days, kcal, people) => ({
      status: () => ({ pantryDays: days, rosterCount: people }), st: () => ({ scholar: { health: 90 } }),
      havenPeople: () => Array.from({ length: people }, (_, i) => ({ vid: 'p' + i })), view: { pantryKcal: () => kcal },
    });
    const beg = { kind: 'beg', text: 'Ana of Ridge begs food (~1,500 kcal).', choices: [{ id: 'give' }, { id: 'refuse' }] };
    const raid = { kind: 'raiddef', text: 'Raiders at the treeline — ~2,000 kcal or blood.', choices: [{ id: 'give' }, { id: 'hold' }, { id: 'fight' }] };
    const fav = { kind: 'favor', text: '3,000 kcal of tribute.', choices: [{ id: 'pay' }, { id: 'refuse' }] };
    const ans = (P, a) => noCoin(() => (S.askChoice(P, a, {}) || {}).id);
    const deep = H(12, 120000, 10), thin = H(2, 8000, 10), few = H(1, 3000, 4);
    const r = [ans(deep, beg), ans(thin, beg), ans(deep, raid), ans(thin, raid), ans(few, raid), ans(deep, fav), ans(thin, fav)];
    ok('a beggar is fed only when the stores barely feel it', r[0].r === 'give' && r[1].r === 'refuse', JSON.stringify(r));
    ok('raiders are paid when it is cheap, met by a line when Haven has the people, fought by a few with nothing to give', r[2].r === 'give' && r[3].r === 'hold' && r[4].r === 'fight', JSON.stringify(r));
    ok('the System\'s tribute is paid only from deep stores', r[5].r === 'pay' && r[6].r === 'refuse', JSON.stringify(r));
    ok('no answer used the coin', r.every(x => x.used === 0), JSON.stringify(r.map(x => x.used)));
    // The muster card (one press shown): the barred night is kept, then people
    // go back to work; stood down at once when the pantry cannot carry it; a
    // threat once stood down is not called back in (no flip every evening).
    const mustered = { kind: 'shelter', text: '9 inside, the hall door barred.', choices: [{ id: 'standdown' }] };
    const stood = { kind: 'shelter', text: 'A gallowdeer hunts the treeline and the village is out in it — your call.', choices: [{ id: 'muster' }] };
    const onDay = (P, d) => Object.assign({}, P, { st: () => ({ scholar: { health: 90, day: d } }) });
    const mctx = {};
    const kept = [10, 11, 12].map(d => noCoin(() => (S.askChoice(onDay(deep, d), mustered, mctx) || {}).id || null).r);
    const again = noCoin(() => (S.askChoice(onDay(deep, 30), mustered, mctx) || {}).id || null).r;
    const sh = [ans(thin, mustered), ans(deep, stood), ans(thin, stood)].map(x => x.r || null);
    ok('the muster: two barred nights kept from deep stores, then stood down; a new muster later starts its own count', kept.join(',') === ',,standdown' && again === null, JSON.stringify(kept) + ' ' + again);
    ok('the muster: stood down at once when the pantry is short; a stood-down threat is never called back in', sh.join(',') === 'standdown,,', JSON.stringify(sh));
    // A challenge: someone trusted is let lead; anyone else is held off.
    const ch = (name) => ({ kind: 'challenge', eyebrow: name + ' is challenging your lead', text: '"Let ME run the hunting."', choices: [{ id: 'yield' }, { id: 'stand' }] });
    const town = Object.assign(H(8, 60000, 6), { havenPeople: () => [{ vid: 'a', name: 'Ana' }, { vid: 'b', name: 'Bo' }], st: () => ({ scholar: { health: 90 }, village: { trust: { a: 70, b: 20 } } }) });
    ok('a challenger you trust leads; another is held off', ans(town, ch('Ana')).r === 'yield' && ans(town, ch('Bo')).r === 'stand');
    // Restitution priced in thousands ("~12k kcal food") is read as 12,000.
    const just = { kind: 'justice', text: 'Village justice', choices: [{ id: 'pay', label: 'Pay restitution (~12k kcal food)' }, { id: 'refuse', label: 'Refuse' }] };
    ok('restitution in thousands is read as thousands', ans(H(12, 100000, 8), just).r === 'refuse' && ans(H(12, 200000, 8), just).r === 'pay');
    // The put-off ("later") is not a coin either: the same evening gives the same answers.
    const asks = [beg, raid].map((a, i) => Object.assign({ id: 'k' + i }, a));
    const run = () => { const got = []; const P = Object.assign(H(12, 120000, 10), { over: () => false, inCombat: () => false, havenAsks: () => asks.filter(a => !got.some(g => g[0] === a.id)), havenAnswer: (id, c) => { got.push([id, c]); return { ok: true }; }, st: () => ({ scholar: { health: 90 } }) }); const u = noCoin(() => S.eveningAsks(P, {})).used; return JSON.stringify(got) + (u ? ' coin:' + u : ''); };
    const e1 = run(), e2 = run();
    ok('the evening\'s asks get the same answers every time, with no coin', e1 === e2 && !/coin:/.test(e1) && e1.includes('"k0","give"') && e1.includes('"k1","give"'), e1 + ' / ' + e2);
  }
  // 8. The quiet woods.
  {
    const mk = (hp, days) => {
      const did = [];
      const P = {
        areaActions: () => [{ label: 'Investigate the quiet woods', cx: 2, cy: 2 }],
        areaPrepare: () => true, areaDo: (x, y, l) => { did.push(l); return { ok: true }; },
      };
      return { P, did, st: { health: hp, pantryDays: days } };
    };
    const was = process.env.PL_NOQUIET; delete process.env.PL_NOQUIET;
    const a = mk(90, 4), ca = {}; const ra = S.quietWoods(a.P, ca, a.st);
    const b = mk(50, 4); const rb = S.quietWoods(b.P, {}, b.st);
    const c = mk(90, 1); const rc = S.quietWoods(c.P, {}, c.st);
    if (was != null) process.env.PL_NOQUIET = was;
    ok('fit, the pantry can spare the morning: the quiet woods are investigated', ra && a.did[0] === 'Investigate the quiet woods' && ca.plQuietInvestigated === 1, JSON.stringify({ ra, did: a.did }));
    ok('hurt, or the pantry short: not today', !rb && !b.did.length && !rc && !c.did.length);
  }
  // 9. Strangers: a first one is fought as the card reads; once one has
  // killed a bearer (or left one under half), the next is run from.
  {
    const sc = { villagerId: 'b1', health: 100 };
    const pressed = [];
    const view = { fight: 'f1', mine: true, scene: { foes: [{ name: 'Stranger', feel: 'it feels skittish' }], you: { hp: 100, maxHp: 100 } },
      choices: [{ id: 'move:close:ap_x' }, { id: 'escape:haul', check: { clear: false, blows: [] } }, { id: 'escape:drop', check: { clear: true, blows: [] } }, { id: 'escape:edge', check: { clear: true, blows: [1] } }] };
    const P = { st: () => ({ scholar: sc }), over: () => false, fightChoose: (id) => { pressed.push(id); return { ok: true }; } };
    const cx = {};
    const was = process.env.PL_NOSTRANGER; delete process.env.PL_NOSTRANGER;
    S.strangerMet(P, cx, view);
    const first = S.strangerRun(P, cx, view); const firstPressed = pressed.length;
    sc.villagerId = 'b2'; sc.health = 100; // the bearer fell; the next one carries on
    S.strangerOver(P, cx);
    S.strangerMet(P, cx, Object.assign({}, view, { fight: 'f2' }));
    const second = S.strangerRun(P, cx, view);
    const beast = S.strangerRun(P, cx, Object.assign({}, view, { scene: { foes: [{ name: 'Gallowdeer' }] } }));
    if (was != null) process.env.PL_NOSTRANGER = was;
    ok('a first stranger is fought as the card reads', !first && firstPressed === 0, JSON.stringify(pressed));
    ok('after a stranger killed a bearer, the next one is run from by the clearest way out', second && pressed[0] === 'escape:drop' && cx.plStrangerKilled === 1 && cx.plStrangerRan === 1, JSON.stringify({ pressed, cx }));
    ok('a beast is not run from on that memory', !beast && pressed.length === 1);
    const sc2 = { villagerId: 'c1', health: 100 }, cx2 = {};
    const P2 = { st: () => ({ scholar: sc2 }), over: () => false };
    S.strangerMet(P2, cx2, view); sc2.health = 70; S.strangerOver(P2, cx2);
    const light = !!cx2.plStrangerFeared;
    S.strangerMet(P2, cx2, view); sc2.health = 20; S.strangerOver(P2, cx2);
    ok('a stranger that costs a little is not feared; one that leaves you under half is', !light && cx2.plStrangerFeared && cx2.plStrangerHurt === 1, JSON.stringify(cx2));
  }
  // 10. Bedtime at Haven: drink the pack's bottles, and with an empty pack
  // take food from the stores and eat before the night.
  {
    const sc = { day: 9, hydration: 22, kcal: 1000, water: [{ quality: 'clean' }, { quality: 'risky' }], inventory: [] };
    const vil = { pantry: [{ name: 'Stew', kcalEach: 500, units: 10, spoilDay: 20 }, { name: 'Raw haunch', kcalEach: 900, units: 3, foodState: 'raw', spoilDay: 11 }, { name: 'Jerky', kcalEach: 300, units: 4, spoilDay: 12 }], water: { clean: 30 } };
    const took = [];
    const P = {
      over: () => false, inCombat: () => false, st: () => ({ scholar: sc, village: vil }), status: () => ({ kcalCap: 2400 }),
      drinkWater: () => { const i = sc.water.findIndex(b => b.quality === 'clean'); const j = i >= 0 ? i : 0; sc.water.splice(j, 1); sc.hydration = Math.min(100, sc.hydration + 50); },
      takeFromPantryBulk: (sel) => { took.push(sel); for (const [k, q] of Object.entries(sel)) { if (k === 'water') { for (let i = 0; i < q; i++) sc.water.push({ quality: 'clean' }); continue; } const it = vil.pantry[+k]; sc.inventory.push(Object.assign({}, it, { units: q })); } },
      eat: () => { for (const it of sc.inventory) while (it.units > 0 && sc.kcal < 2400) { it.units--; sc.kcal += it.kcalEach; } },
    };
    const cx = {};
    const was = process.env.PL_NOBEDTIME; delete process.env.PL_NOBEDTIME;
    S.bedtime(P, cx);
    if (was != null) process.env.PL_NOBEDTIME = was;
    const foodTake = took.find(t => !t.water) || {};
    ok('thirsty at bedtime: it drinks a clean bottle (the meter up), the risky one kept', sc.hydration >= 70 && cx.plBedDrinks === 1 && sc.water.some(b => b.quality === 'risky'), JSON.stringify({ hyd: sc.hydration, water: sc.water, cx }));
    ok('hungry with an empty pack: food from the stores, what spoils first, never the raw haunch, eaten', foodTake['2'] >= 1 && !foodTake['1'] && sc.kcal >= 2000 && cx.plBedTakes === 1 && cx.plBedMeals === 1, JSON.stringify({ took, kcal: sc.kcal }));
    ok('bottles refilled from the well when the cistern has water to spare', took.some(t => t.water) && sc.water.length >= 2, JSON.stringify(took));
    const sc2 = { day: 9, hydration: 90, kcal: 2300, water: [{ quality: 'clean' }, { quality: 'clean' }], inventory: [] };
    const P2 = Object.assign({}, P, { st: () => ({ scholar: sc2, village: vil }), takeFromPantryBulk: (sel) => took.push(['fed', sel]), drinkWater: () => took.push(['fed', 'drink']) });
    const n0 = took.length;
    S.bedtime(P2, {});
    ok('fed and watered: nothing taken, nothing drunk', took.length === n0, JSON.stringify(took.slice(n0)));
  }
  // 10, stranded: one step outside the gate with no journey, the bot
  // presses "Head home" (the meal and the stores are in the hall).
  {
    const walked = [];
    let home = false, jr = null;
    const P = {
      over: () => false, inCombat: () => false, journeyAtHome: () => home, st: () => ({ journey: jr, scholar: { day: 3 }, village: {} }),
      journeyWalk: (h) => { walked.push(h); jr = { kind: 'home', at: 0, path: [1] }; return { stop: 'interrupted', interrupted: 'watched' }; },
    };
    const cx = {};
    const was = process.env.PL_NOSTRANDED; delete process.env.PL_NOSTRANDED;
    const r = S.strandedHome(P, cx);
    home = true; jr = null;
    const r2 = S.strandedHome(P, {});
    if (was != null) process.env.PL_NOSTRANDED = was;
    ok('stranded outside the gate: it heads home, and the walk is carried on', r && walked[0] === true && cx.plStrandedHome === 1 && cx.plToday && cx.plToday.kind === 'home', JSON.stringify({ walked, cx }));
    ok('at home: nothing to do', !r2 && walked.length === 1);
  }
  // 11. The Table's door, no coin: the best score wins, a tie goes to the first door.
  {
    const sc = { tableChoices: { frame: 'f', prompt: '', options: [{ id: 'path:beloved' }, { id: 'path:feared' }, { id: 'path:third' }] } };
    const chose = [];
    const P = {
      over: () => false, inTableFight: () => false, tableState: () => ({}), st: () => ({ scholar: sc }),
      tableScore: (o) => ({ 'path:beloved': 3, 'path:feared': 5, 'path:third': 5 })[o.id],
      chooseTableOption: (id) => { chose.push(id); sc.tableChoices = null; },
    };
    const cx = {};
    S.tableScreen(P, cx);
    ok('the Table: the best-scored door, a tie to the first on the screen', chose[0] === 'path:feared' && cx.plTablePath === 'feared', JSON.stringify(chose));
    // (a, w5 2026-12-17) The seat is taken on the price, not the calendar: on
    // day 130 with no door at its price the shared judgment's late sit says
    // go; the play loop's own read waits. A strong door is still taken.
    const fakeTable = (day, open) => ({ state: { scholar: { day } }, data: { tableBeats: { price: { barAdd: 10 } } },
      tableEarnedPaths: () => [{ id: 'beloved', earned: true }], tablePrice: () => ({ open }) });
    const TJ = require(path.join(ROOT, 'scripts', 'policies', 'table-judgment.js'));
    const late = fakeTable(130, 2), strong = fakeTable(40, 12);
    ok('the Table: no sit on day 130 at a weak price (the late sit is the shared judgment\'s, not the play loop\'s)', TJ.priceReady(late) === true && PL.field.surface(late).tableJudge() === false);
    ok('the Table: a door at its price is taken on day 40', PL.field.surface(strong).tableJudge() === true);
  }

  // (w13 2026-12-17) The counter by what the village needs: a put-away the
  // pantry refuses is not pressed again; road food is packed when the pack
  // is light; unknown flesh is tested only when the pantry is short.
  {
    const home = (o) => {
      const pressed = [], stash = { n: o.stash || 1 };
      const P = {
        over: () => false, hardSeasonAhead: () => false,
        status: () => ({ pantryDays: o.days, rosterCount: 8 }), view: { pantryKcal: () => 50000 }, havenPeople: () => [],
        st: () => ({ scholar: { day: 9, health: 90, prepStash: Array.from({ length: stash.n }, (_, i) => ({ name: 'f' + i })), inventory: o.pack || [] }, village: { pantry: [] } }),
        counterOptions: () => (stash.n > 0 ? { options: o.flesh ? [{ verb: 'meattest', idx: 0 }] : [], idx: 0, putAway: { verb: 'putaway', idx: -1 }, batch: [{ verb: 'packfood', idx: 0 }] } : null),
        counterDo: (verb) => { pressed.push(verb); if (verb === 'packfood' || (verb === 'putaway' && !o.full)) stash.n--; return { ok: true }; },
      };
      const cx = {};
      S.counterHome(P, cx);
      return { pressed: pressed.join(','), cx };
    };
    const full = home({ days: 8, full: true, stash: 3 }), light = home({ days: 8, full: true, stash: 1, pack: [] });
    const fed = home({ days: 8, full: true, stash: 2, pack: [{ kcalEach: 900, units: 4 }] });
    ok('the counter: a put-away the pantry refuses is pressed once, then road food while the pack is light', full.pressed === 'putaway,packfood,packfood,packfood' && light.pressed === 'putaway,packfood' && full.cx.putawayRefusedDay === 9 && full.cx.plPutawayRefused === 1, JSON.stringify([full.pressed, light.pressed]));
    ok('the counter: a full pack and a full pantry: nothing more is pressed', fed.pressed === 'putaway', fed.pressed);
    ok('the counter: finished food goes to a pantry that takes it', home({ days: 8, stash: 2 }).pressed === 'putaway,putaway');
    ok('the counter: unknown flesh is tested when the pantry is short, left when it is deep', home({ days: 2, flesh: true, stash: 1, full: true }).pressed.startsWith('meattest') && !home({ days: 8, flesh: true, stash: 1, full: true }).pressed.includes('meattest'));
  }

  // (b, w7 2026-12-17) The build's fight kit: the abilities the build holds,
  // read from their sheets and ranked by buildScore.
  {
    const A = { 'rage.unleash_rage': 'Your next three strikes deal double damage.', 'unbreakable.brace': 'Plant your feet. Reduce next incoming damage by 60%.', 'trade_of_blows.settle_debt': 'Cash in: deal bonus damage equal to 50% of damage taken this fight. Once per fight.', 'game_sense.read_stance': 'Read its stance.', 'trade_of_blows.open_trade': 'Take 10 damage voluntarily. Your next 3 attacks deal +50% damage.' };
    const BS = { rage: 8, unbreakable: 7, trade_of_blows: 9, game_sense: 2, scream_cheese: 9.5 };
    const P = { abilityAct: (aid, act) => (A[aid + '.' + act] ? { effect: A[aid + '.' + act] } : null), buildScore: (aid) => BS[aid] || 0 };
    const card = (o) => ({ scene: { you: { hp: o.hp || 90, maxHp: 100, kcal: o.kcal == null ? 3000 : o.kcal }, foes: [{ key: 'm_0', look: o.look || 'unhurt', tell: o.tell ? { landsNext: true } : null }] },
      choices: (o.ab || ['rage.unleash_rage', 'unbreakable.brace', 'game_sense.read_stance']).map(k => ({ id: 'act:ability:' + k, cost: { kcal: 20 } })) });
    const strike = [{ id: 'act:strike:m_0' }];
    const pick = (o, plan, st) => { const k = S.buildKit(P, {}); st = st || { used: {}, turn: 1, hp0: 100, loaded: false }; const r = k(card(o), st, plan || null, o.reach === false ? [] : strike); return r && r.key; };
    ok('the kit: rage before the blow against a strong foe in reach', pick({}) === 'rage.unleash_rage');
    ok('the kit: of two loaders, the one the build ranks higher', pick({ ab: ['rage.unleash_rage', 'trade_of_blows.open_trade'] }) === 'trade_of_blows.open_trade' && pick({ ab: ['trade_of_blows.open_trade', 'rage.unleash_rage'] }) === 'trade_of_blows.open_trade');
    ok('the kit: no rage on a foe nearly down, nor with nothing in reach, nor under the hunger gate', !pick({ look: 'nearly down' }) && !pick({ reach: false }) && !pick({ kcal: 400 }));
    ok('the kit: a guard when its blow lands next', pick({ tell: true, ab: ['unbreakable.brace', 'game_sense.read_stance'] }) === 'unbreakable.brace');
    ok('the kit: a cash-in once the fight has cost a quarter of your health', pick({ hp: 70, ab: ['trade_of_blows.settle_debt'] }) === 'trade_of_blows.settle_debt' && !pick({ hp: 90, ab: ['trade_of_blows.settle_debt'] }));
    const st = { used: {}, turn: 1, hp0: 100, loaded: false };
    pick({}, null, st);
    ok('the kit: a loader once a fight', !pick({ ab: ['rage.unleash_rage'] }, null, st));
    ok('the kit: a plan verb the build ranks higher keeps its turn', !pick({}, { key: 'scream_cheese.scream' }) && pick({}, { key: 'game_sense.read_stance' }) === 'rage.unleash_rage');
    const was = process.env.PL_NOBUILDKIT; process.env.PL_NOBUILDKIT = '1';
    const off = S.buildKit(P, {}); if (was == null) delete process.env.PL_NOBUILDKIT; else process.env.PL_NOBUILDKIT = was;
    ok('the kit: PL_NOBUILDKIT=1 is the plan alone', off === null);
  }

  // The watch (lead, from w5's dice conversions): a player asks one person to
  // patrol when there is reason to (a theft read, strangers in Haven, stores
  // worth taking), through the card's "Could you patrol for threats?".
  {
    const card = (vid, sub, ok) => ({ vid, acts: [{ id: 'talk', ok: true }, { id: 'ask', ok: ok !== false, opts: [{ id: 'fish', sub: '' }, { id: 'patrol', sub }] }] });
    const WP = (o) => {
      o = o || {};
      const asked = [];
      const village = { visitors: o.visitors || [], assignments: o.asg || {}, _psychoState: o.psycho || {} };
      return { asked, view: { log: o.log || [] },
        st: () => ({ scholar: { day: o.day == null ? 20 : o.day }, village }),
        status: () => ({ pantryDays: o.days == null ? 4 : o.days, rosterCount: o.roster == null ? 10 : o.roster }),
        havenPeople: () => o.people || [card('weak', 'Not their strength'), card('plain', ''), card('nat', 'A natural'), card('busy', 'A natural')],
        havenPersonDo: (vid, id, arg) => { asked.push(vid + ':' + id + ':' + arg); return { ok: !(o.refuse || []).includes(vid) }; } };
    };
    const line = t => Object.assign(new String(t), { text: t });
    const run = (o, cx) => { const P = WP(o); cx = cx || {}; if (o.theft) cx.plTheftDay = o.day == null ? 20 : o.day; S.readNight(P, cx); const r = noCoin(() => S.postWatch(P, cx)); return { P, cx, who: r.r, used: r.used }; };
    let t = run({ days: 4 });
    ok('the watch: no reason, no ask', t.who === null && !t.P.asked.length);
    t = run({ days: 20 });
    ok('the watch: deep stores alone send no one on the patrol (a hunt)', t.who === null && !t.P.asked.length, JSON.stringify(t.P.asked));
    process.env.PL_WATCH_WIDE = '1';
    try { t = run({ days: 20, asg: { busy: { task: 'cook' } } }); } finally { delete process.env.PL_WATCH_WIDE; }
    ok('the watch: PL_WATCH_WIDE=1 keeps the old stores reason', t.who === 'nat' && t.cx.plWatchFor_stores === 1, JSON.stringify(t.P.asked));
    t = run({ theft: 1, asg: { busy: { task: 'cook' } } });
    ok('the watch: a known thief posts one on a natural, through the card, no coin', t.who === 'nat' && t.P.asked.join() === 'nat:ask:patrol' && t.cx.plWatchFor_theft === 1 && t.used === 0, JSON.stringify(t.P.asked));
    t = run({ visitors: [{ id: 'x' }] });
    ok('the watch: strangers in Haven alone send no one (their theft is never seen)', t.who === null && !t.P.asked.length, JSON.stringify(t.P.asked));
    process.env.PL_WATCH_WIDE = '1';
    try { t = run({ visitors: [{ id: 'x' }], people: [card('weak', 'Not their strength'), card('plain', '')] }); } finally { delete process.env.PL_WATCH_WIDE; }
    ok('the watch: PL_WATCH_WIDE=1 keeps strangers and any patroller not "Not their strength"', t.who === 'plain' && t.cx.plWatchFor_strangers === 1, JSON.stringify(t.P.asked));
    t = run({ theft: 1, people: [card('weak', 'Not their strength'), card('plain', '')] });
    ok('the watch: only someone the card calls "A natural" is sent on the hunt', t.who === null && !t.P.asked.length, JSON.stringify(t.P.asked));
    const nightLog = [line('Dawn.'), line('🌙 Something went missing from the pantry in the night. Nobody was on watch, and nobody saw who.')];
    // The read is the game's own mark of the night it said the theft line
    // (state), never the line (sims silence say; browser and sims alike).
    const cx = {};
    t = run({ log: nightLog, day: 30 }, cx);
    ok('the watch: a theft line in the log alone posts nothing', t.who === null && cx.plTheftDay == null && !cx.plTheftMarked, JSON.stringify(cx));
    const cm = {};
    t = run({ day: 40, psycho: { q: { stage: 1, lastActDay: 40 } } }, cm);
    S.readNight(t.P, cm);
    ok('the watch: the night the game marked a theft posts a watch, and counts once', t.who === 'nat' && cm.plTheftMarked === 1 && cm.plWatchFor_theft === 1 && cm.plTheftDay === 40, JSON.stringify(cm));
    ok('the watch: the theft reason ends after a week', S.watchReasons(WP({ day: 48 }), cm).length === 0 && S.watchReasons(WP({ day: 47 }), cm).join() === 'theft');
    const cb = {};
    run({ log: nightLog.slice(), day: 40, psycho: { q: { stage: 1, lastActDay: 40 } } }, cb);
    ok('the watch: a theft both said and marked is one theft', cb.plTheftMarked === 1, JSON.stringify(cb));
    const cz = {};
    run({ day: 40, psycho: { q: { stage: 0 } } }, cz);
    ok('the watch: no theft marked, none read', !cz.plTheftMarked && cz.plTheftDay == null, JSON.stringify(cz));
    t = run({ theft: 1, refuse: ['nat'] });
    ok('the watch: a refusal moves to the next on the card', t.who === 'busy' && t.P.asked.join() === 'nat:ask:patrol,busy:ask:patrol', JSON.stringify(t.P.asked));
    t = run({ theft: 1, asg: { plain: { task: 'patrol' } } });
    ok('the watch: one already on patrol holds it', t.who === 'held' && !t.P.asked.length);
    t = run({ theft: 1, roster: 4 });
    ok('the watch: a village too small to spare one posts none', t.who === null && !t.P.asked.length);
    t = run({ theft: 1, people: [card('a', 'A natural', false)] });
    ok('the watch: no one the card lets you ask, no ask', t.who === null && !t.P.asked.length);
    process.env.PL_NOWATCH = '1';
    try { t = run({ theft: 1 }); } finally { delete process.env.PL_NOWATCH; }
    ok('the watch: PL_NOWATCH=1 posts none', t.who === null && !t.P.asked.length);
  }

  // Held take: what the bearer could tell of it comes from the place's lore
  // (state), never the narration (lead 2026-12-18: sims silence say).
  {
    const H = PL.held;
    const run = (filed, logLine) => {
      const lore = [];
      const log = logLine ? [{ text: logLine }] : [];
      const fakeP = {
        heldHereActions: () => [{ held: 'h1', id: 'take', ok: true }],
        st: () => ({ scholar: { day: 9, health: 90 } }),
        status: () => ({ px: 3, py: 2 }),
        view: { log },
        placeGains: (x, y) => (x === 3 && y === 2 ? lore.map(a => Object.assign({}, a)) : []),
        heldAct: () => { lore.push(Object.assign({ act: 'forage', day: 9, who: 'you', kcal: 0 }, filed)); return { ok: true, kcal: 900 }; },
      };
      const cx = {};
      H.handleHeld(fakeP, cx);
      return (cx.plHeldFood || {}).h1;
    };
    ok('held take: food the bearer can read (its kcal filed in the place lore) is known as food', run({ kcal: 900 }) === true);
    ok('held take: handfuls of something unnamed (no kcal filed) are not', run({ units: 6 }) === false);
    ok('held take: a "kcal" line in the log alone moves nothing', run({ units: 6 }, 'You take it. (About 900 kcal.)') === false);
  }

  // Real engine: gear (5) and the Table's score (11).
  const { Game } = await loadGame({ seed: 61901, mode: 'test-playloop-sense', fullTelemetry: false });
  await setupGame(Game);
  await quietLog(async () => {
    const P = PL.field.surface(Game);
    // 5. Found gear is worn: a spear and a coat in the pack.
    const s = Game.state.scholar;
    const defs = Game.data.items || [];
    const weapon = defs.find(d => d.id === 'hunting_spear');
    const armor = defs.find(d => d.armor && Scattering_slot(d) === 'body') || defs.find(d => d.armor);
    s.equipped = {};
    for (const d of [weapon, armor].filter(Boolean)) s.inventory.push({ itemId: d.id, name: d.name, units: 1, kg: d.kg || 1 });
    const was = process.env.PL_NOGEAR; delete process.env.PL_NOGEAR;
    const cx = {};
    const n = S.wearGear(P, cx);
    if (was != null) process.env.PL_NOGEAR = was;
    const worn = Object.values(s.equipped || {}).filter(Boolean).map(x => x.itemId || x.id || x);
    ok('found gear is worn through the pack sheet\'s Equip', !!weapon && n >= 1 && worn.includes('hunting_spear') && cx.plGearWorn >= 1, JSON.stringify({ n, worn, cx }));
    // 11. The door's score, the same whatever the coin says.
    const o = { id: 'path:beloved', label: 'Beloved' };
    const coin = global.__policyRandom;
    global.__policyRandom = () => 0.95; const s1 = P.tableScore(o, {}, '', {});
    global.__policyRandom = () => 0.05; const s2 = P.tableScore(o, {}, '', {});
    global.__policyRandom = coin;
    ok('the Table\'s door is scored without the coin', s1 === s2, JSON.stringify({ s1, s2 }));
    // The watch, wired: after a theft read, the card's ask posts a real patrol.
    // Some villagers are made natural patrollers (the card's 'A natural' reads
    // villagerCompetence >= 1.3); the watch sends no one else. The evening
    // below asks people for work first, so it gets more than one.
    const vc0 = Game.villagerCompetence;
    const nats = ((Game.state.village || {}).roster || []).filter(id => id !== Game.villagerId).slice(-4), natId = nats[0];
    Game.villagerCompetence = function (vid, tid) { return nats.includes(vid) && tid === 'patrol' ? 1.4 : vc0.apply(this, arguments); };
    if (Game.playerAtHaven()) {
      const v = Game.state.village;
      for (const id of v.roster || []) { (v.trust = v.trust || {})[id] = 60; (v.health = v.health || {})[id] = 100; }
      v.assignments = {};
      const wc = { plTheftDay: s.day };
      const who = S.postWatch(P, wc);
      const a = who && v.assignments[who];
      ok('the watch: the card\'s ask posts a real patrol in the game, on the natural', who === natId && !!a && a.task === 'patrol' && wc.plWatchPosted === 1, JSON.stringify({ who, a, wc, roster: P.status().rosterCount }));
      v.assignments = {};
    } else ok('the watch, wired (skipped: the bearer is not at Haven)', false);
    // 10, wired: the evening at Haven (the policy's daily) puts the bedtime
    // drink and meal before the night.
    if (Game.journeyAtHome() && !Game.state.journey) {
      s.hydration = 20; s.kcal = 600;
      s.water = [{ liters: 1, quality: 'clean', source: 'Haven well' }, { liters: 1, quality: 'clean', source: 'Haven well' }];
      s.inventory = s.inventory.filter(i => !((i.kcalEach || 0) > 0));
      // What leaves the stores for the bearer (the garden's own harvest can
      // fill the pantry the same evening since w9's real-rate garden, so the
      // pantry total is not the read): every take from the pantry, in kcal.
      let tookK = 0; const take0 = Game.takeFromPantry, bulk0 = Game.takeFromPantryBulk;
      const spy = (fn) => function () { const k0 = Game.pantryKcal(); const r = fn.apply(this, arguments); tookK += Math.max(0, k0 - Game.pantryKcal()); return r; };
      Game.takeFromPantry = spy(take0); Game.takeFromPantryBulk = spy(bulk0);
      global.__policyRandom = global.__policyRandom || (() => 0.5);
      // A theft read today: the evening also posts the watch.
      const dc = { notes: [], plTheftDay: s.day };
      const wasB = process.env.PL_NOBEDTIME; delete process.env.PL_NOBEDTIME;
      PL.playloop.daily(Game, dc);
      if (wasB != null) process.env.PL_NOBEDTIME = wasB;
      ok('the watch, wired: the evening at Haven posts it after a theft read, on a natural', nats.includes(dc.plWatchWho) && (dc.plWatchPosted || 0) === 1 && (dc.plWatchFor_theft || 0) === 1, JSON.stringify({ posted: dc.plWatchPosted, asks: dc.plWatchAsk, short: dc.plWatchShort, held: dc.plWatchHeld, errs: dc.plErrors, theft: dc.plTheftDay }));
      ok('the evening at Haven drinks and eats from the stores before the night', (dc.plBedDrinks || 0) >= 1 && s.hydration >= 70 && (dc.plBedTakes || 0) >= 1 && tookK > 0 && s.kcal > 600, JSON.stringify({ hyd: s.hydration, kcal: s.kcal, drinks: dc.plBedDrinks, takes: dc.plBedTakes, tookK, errs: dc.plErrors }));
      Game.takeFromPantry = take0; Game.takeFromPantryBulk = bulk0;
      // The night often falls inside the day's last wait, before the evening
      // call: the last part at home (the policy's upkeep) is bedtime too.
      for (let i = 0; i < 4 && (Game.dayPart || 0) < 3 && !Game.over; i++) Game.endDayPart();
      if (Game.journeyAtHome() && Game.dayPart === 3) {
        s.hydration = 20;
        s.water = [{ liters: 1, quality: 'clean', source: 'Haven well' }, { liters: 1, quality: 'clean', source: 'Haven well' }];
        const uc = { notes: [] };
        PL.playloop.upkeep(Game, uc);
        ok('the last part at home is bedtime too (the policy\'s upkeep)', (uc.plBedDrinks || 0) >= 1 && s.hydration >= 70, JSON.stringify({ hyd: s.hydration, drinks: uc.plBedDrinks, part: Game.dayPart }));
      } else ok('the last part at home is bedtime too', false, JSON.stringify({ part: Game.dayPart, home: Game.journeyAtHome() }));
    } else ok('the evening at Haven drinks and eats (skipped: the bearer is not home)', false, 'set-up left the bearer away');
    Game.villagerCompetence = vc0;
  });
  function Scattering_slot(d) { try { return globalThis.Scattering.equipment.slotForItem(d); } catch (e) { return null; } }

  // (b) Real engine: a bearer holding rage, trade of blows and unbreakable
  // uses them in a fight in place (the fixture starts a fresh run each meet);
  // with PL_NOBUILDKIT=1 the same fights use none.
  {
    const F = require(path.join(ROOT, 'scripts', 'lib', 'fight-fixture.js'));
    const K = require(path.join(ROOT, 'scripts', 'godpath', 'lib.js'));
    const { driveFights } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
    const fights = () => { const ctx = { notes: [] }; for (let i = 0; i < 3; i++) {
      F.meet(Game, 'gallowdeer', { i: 0, known: true, kit: { weapon: 'hunting_spear' } });
      for (const id of ['rage', 'trade_of_blows', 'unbreakable']) K.giveAbility(Game, id, { force: true });
      Game.state.scholar.kcal = 3000;
      const f0 = Game.tbfight; let g = 0;
      while (Game.tbfight === f0 && f0 && !f0.over && !Game.over && g++ < 60) driveFights(Game, PL.playloop, ctx);
      if (Game.tbfight === f0 && f0 && !f0.over) Game.tbEnd('fled');
    } return ctx; };
    let on = {}, off = {};
    await quietLog(async () => { on = fights(); process.env.PL_NOBUILDKIT = '1'; try { off = fights(); } finally { delete process.env.PL_NOBUILDKIT; } });
    ok('the kit in a real fight: the build\'s own verbs are pressed; none with the kit off', (on.plKitUsed || 0) >= 1 && !(off.plKitUsed), JSON.stringify({ on: Object.keys(on).filter(k => /plKit_/.test(k)), off: off.plKitUsed || 0 }));
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
