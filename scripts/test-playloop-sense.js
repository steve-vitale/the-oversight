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
    // The way out under its eye: the edge is a walk away until walked (o.go overrides).
    standoffGoPlan: () => { calls.push('goplan'); return o.go ? o.go(calls) : (calls.includes('walkout') ? { ok: true, kind: 'edge' } : { ok: true, kind: 'walk' }); },
    standoffWalkOut: () => { calls.push('walkout'); return o.walkOut ? o.walkOut(calls) : { ok: true }; },
    standoffMove: (id) => { calls.push('move:' + id); return o.move ? o.move(id, calls) : { ok: true }; },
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
  // 3b. Leaving under its eye: only a move the screen draws is pressed.
  {
    const caught = { ok: false, kind: 'caught', why: 'Close enough to cut you off' };
    const sd = (moves) => ({ mid: 'network_limb', aware: 'warning', shown: true, moves: moves.map(id => ({ id })) });
    // Into cover drawn: taken, and out of its sight the leave is clean.
    const a = monsterP(sd(['cover']), { go: (c) => c.includes('move:cover') ? { ok: true, kind: 'clean' } : caught }), ca = {};
    const ra = S.handleMonster(a, ca);
    ok('caught at the edge, cover drawn: into cover, then leave', ra === 'leave' && a.calls.includes('move:cover') && !a.calls.includes('move:back') && ca.plSlip_cover === 1, JSON.stringify({ ra, calls: a.calls }));
    // Only Close in drawn (a Herald at 3 paces): Back off is not pressed.
    const b = monsterP(sd(['close']), { go: () => caught, move: () => ({ ok: false, stop: 'none' }) }), cb = {};
    const rb = S.handleMonster(b, cb);
    ok('caught, only Close in drawn: nothing undrawn is pressed, stuck', rb === 'stuck' && !b.calls.some(x => /^move:/.test(x)) && cb.plSlipNone === 1, JSON.stringify({ rb, calls: b.calls }));
    // The walk to the edge stopped: back off when it is drawn, then read again.
    const c = monsterP(sd(['back']), { go: (k) => k.includes('move:back') ? { ok: true, kind: 'edge' } : { ok: true, kind: 'walk' }, walkOut: () => ({ ok: false, stop: 'seen' }) }), cc = {};
    const rc = S.handleMonster(c, cc);
    ok('the walk out stopped, back off drawn: backed off, then leave', rc === 'leave' && c.calls.indexOf('walkout') < c.calls.indexOf('move:back') && cc.plSlip_back === 1, JSON.stringify({ rc, calls: c.calls }));
    // Nothing drawn but Close in, the pack chip at 27 of 28 kg: the woods'
    // pickings are dropped (heaviest first, never food or gear), and at a
    // lighter pack the edge reads clean.
    {
      const inv = [
        { name: 'Crossbow', kg: 11, units: 1 },
        { material: 'stick', name: 'Stick', kg: 0.2, units: 1 },
        { name: 'Acorns', kg: 0.5, units: 4, kcalEach: 100 },
        { material: 'branch', name: 'Branch', kg: 0.5, units: 20 },
        { material: 'bark', name: 'Bark strip', kg: 0.3, units: 10 },
        { material: 'stick', name: 'Stick', kg: 0.2, units: 20, bonded: true },
      ];
      const kgOf = () => Math.round(inv.reduce((k, i) => k + i.kg * i.units, 0) * 10) / 10;
      const e = monsterP(sd(['close']), { go: () => (kgOf() < 21 ? { ok: true, kind: 'edge' } : caught) }), ce = {};
      const sc = e.st().scholar; sc.inventory = inv;
      const st0 = e.st;
      e.st = () => Object.assign(st0(), { scholar: sc });
      e.status = () => ({ pantryDays: 4, packKg: kgOf(), packCap: 28 });
      const dropped = [];
      e.dropItem = (i) => { dropped.push(inv[i].name); inv.splice(i, 1); };
      const kg0 = kgOf();
      const re = S.handleMonster(e, ce);
      ok('cut off, pack 27/28: the woods\' pickings dropped, then leave', kg0 >= 27 && re === 'leave' && ce.plShed === 1 && dropped.length && dropped.every(n => n === 'Branch' || n === 'Bark strip' || n === 'Stick') && inv.some(i => i.name === 'Crossbow') && inv.some(i => i.name === 'Acorns') && inv.some(i => i.bonded) && kgOf() < 21, JSON.stringify({ re, dropped, kg: kgOf(), calls: e.calls }));
      const f2 = monsterP(sd(['close']), { go: () => caught }), cf2 = {};
      f2.status = () => ({ pantryDays: 4, packKg: 10, packCap: 28 });
      f2.dropItem = () => { throw new Error('dropped at a light pack'); };
      ok('cut off at a light pack: nothing dropped, stuck', S.handleMonster(f2, cf2) === 'stuck' && !cf2.plShed);
    }
    // Still cut off after the tries: stuck, counted.
    const d = monsterP(sd(['back']), { go: () => caught }), cd = {};
    ok('still cut off after the tries: stuck', S.handleMonster(d, cd) === 'stuck' && cd.plSlipStill === 1 && d.calls.filter(x => x === 'move:back').length === 3, JSON.stringify(d.calls));
  }
  // 3c. Home with a heavy pack: the materials go into the hall's stash.
  {
    const mk = (cap) => {
      const inv = [
        { name: 'Crossbow', kg: 4, units: 1 },
        { material: 'stick', name: 'Stick', kg: 0.2, units: 1 }, { material: 'stick', name: 'Stick', kg: 0.2, units: 1 },
        { material: 'branch', name: 'Branch', kg: 0.5, units: 12 },
        { material: 'bark', name: 'Bark strip', kg: 0.3, units: 6 },
        { name: 'Acorns', kg: 0.5, units: 4, kcalEach: 100 },
        { material: 'vine', name: 'Vine', kg: 0.1, units: 2, bonded: true },
      ];
      const kgOf = () => Math.round(inv.reduce((k, i) => k + i.kg * i.units, 0) * 10) / 10;
      const given = [];
      const P = {
        status: () => ({ packKg: kgOf(), packCap: cap }),
        st: () => ({ scholar: { inventory: inv } }),
        donateMaterial: (mat, n) => { given.push(mat + 'x' + n); for (let i = inv.length - 1; i >= 0 && n > 0; i--) if (inv[i].material === mat && !inv[i].bonded) { const k = Math.min(n, inv[i].units); inv[i].units -= k; n -= k; if (!inv[i].units) inv.splice(i, 1); } },
      };
      return { P, inv, kgOf, given };
    };
    const h = mk(28), ch = {};
    const kg0 = h.kgOf();
    const n = PL.staff.stashHome(h.P, ch);
    ok('home, pack past half: materials stashed, heaviest first, food and gear kept', kg0 >= 14 && n >= 1 && h.given[0] === 'branchx12' && h.kgOf() < 14 && h.inv.some(i => i.name === 'Crossbow') && h.inv.some(i => i.name === 'Acorns') && h.inv.some(i => i.bonded) && ch.plStashHome === 1, JSON.stringify({ kg0, n, given: h.given, kg: h.kgOf() }));
    const l = mk(60), cl = {};
    ok('home, pack under half: nothing stashed', PL.staff.stashHome(l.P, cl) === 0 && !l.given.length);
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
  // 8. The quiet woods, weighed on the flame (lead 2026-12-18: worth it
  // with flame, else bar the door; the design changed from "fit and fed").
  {
    const mk = (hp, days, flame) => {
      const did = [];
      const P = {
        areaActions: () => [{ label: 'Investigate the quiet woods', cx: 2, cy: 2 }],
        areaPrepare: () => true, areaDo: (x, y, l) => { did.push(l); return { ok: true }; },
        nearFire: () => !!flame,
      };
      return { P, did, st: { health: hp, pantryDays: days } };
    };
    const was = process.env.PL_NOQUIET; delete process.env.PL_NOQUIET;
    const a = mk(90, 4, true), ca = {}; const ra = S.quietWoods(a.P, ca, a.st);
    const b = mk(90, 4, false), cb = {}; const rb = S.quietWoods(b.P, cb, b.st);
    const c = mk(90, 1, true); const rc = S.quietWoods(c.P, {}, c.st);
    const h = mk(30, 4, true); const rh = S.quietWoods(h.P, {}, h.st);
    process.env.PL_QUIET_ANY = '1';
    let rx, x, y, ry;
    try { x = mk(90, 4, false); rx = S.quietWoods(x.P, {}, x.st); y = mk(50, 4, true); ry = S.quietWoods(y.P, {}, y.st); } finally { delete process.env.PL_QUIET_ANY; }
    if (was != null) process.env.PL_NOQUIET = was;
    ok('a fire where the bearer stands and the pantry can spare the morning: the quiet woods are investigated', ra && a.did[0] === 'Investigate the quiet woods' && ca.plQuietInvestigated === 1, JSON.stringify({ ra, did: a.did }));
    ok('no flame: the door is barred (nothing pressed), however fit', !rb && !b.did.length && cb.plQuietBarred === 1 && cb.plQuietNoFlame === 1, JSON.stringify(cb));
    ok('flame, but the pantry short: not today', !rc && !c.did.length);
    ok('flame: the pack flinches, so a hurt bearer still goes', rh && h.did.length === 1);
    ok('PL_QUIET_ANY=1 (the old read): fit without flame goes, hurt does not', rx && x.did.length === 1 && !ry && !y.did.length);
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
    // These read the price rule itself (the bots' default is now the seat
    // row, the lead 2026-12-26): TABLE_SIT_RULE=price for these two checks.
    const wasRule = process.env.TABLE_SIT_RULE; process.env.TABLE_SIT_RULE = 'price';
    ok('the Table: no sit on day 130 at a weak price (the late sit is the shared judgment\'s, not the play loop\'s)', TJ.priceReady(late) === true && PL.field.surface(late).tableJudge() === false);
    ok('the Table: a door at its price is taken on day 40', PL.field.surface(strong).tableJudge() === true);
    if (wasRule == null) delete process.env.TABLE_SIT_RULE; else process.env.TABLE_SIT_RULE = wasRule;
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

  // The play loop's last coins (lead 2026-12-18, round 4 item 5): the kind
  // of day, the dawn's plan, dusk, the unpriced creep, the snares and the
  // fire's gatherings are each read off the screen and the state. No coin
  // is drawn (noCoin) and each reading turns the choice.
  {
    const PLS = PL.sense;
    const pl = (x, y, extra) => ({ target: Object.assign({ x, y }, extra || {}), path: [{ x, y }] });
    const K = (o) => [{ id: 'forage', plans: [pl(1, 1), pl(2, 2)] }, { id: 'hunt', plans: [pl(3, 3)] },
      { id: 'explore', plans: [o && o.spot ? pl(5, 5, { landmark: 'lair' }) : pl(5, 5)].concat(o && o.spot2 ? [pl(6, 6)] : []) }, { id: 'visit', plans: [pl(7, 7, { village: 'v1' })].concat(o && o.two ? [pl(8, 8, { village: 'v2' })] : []) }];
    const mkP = (o) => {
      const calls = [];
      const sc = { day: o.day == null ? 20 : o.day, health: o.hp == null ? 90 : o.hp, equipped: o.eq || {} };
      const view = { state: { scholar: sc, otherVillages: [], village: {} }, playerAtHaven: () => false, pantryKcal: () => o.kcal || 0 };
      return {
        calls, view,
        st: () => ({ scholar: sc, village: o.village || {}, journey: null, switchboard: o.sw || null }),
        status: () => ({ pantryDays: o.days, inventory: o.inv || [] }),
        placeRisk: (x, y) => (o.risk || {})[x + ',' + y] || { level: 'none', say: '' },
        journeyKinds: () => K(o),
        placeGains: (x, y) => ((o.gains || {})[x + ',' + y] || []).map(a => Object.assign({ who: 'you' }, a)),
        scatterActive: () => false,
        journeyStart: () => { calls.push('start'); throw new Error('stop'); },
        havenGatherings: () => o.gs || [],
        havenGatherDo: (id) => { calls.push(id); return { ok: true }; },
        havenPeople: () => [],
        fieldStoreActions: () => o.acts || [],
        fieldStoreDo: (id) => { calls.push(id); return { ok: true }; },
        fieldStoreBuryOptions: () => [{ id: 'bury:food:berries' }],
        snaresOnMap: () => o.snares || [],
        woodCount: () => o.wood || 0,
      };
    };
    const kindOf = (o, ctx) => { const P = mkP(o); const c = ctx || {}; const t = noCoin(() => PLS.chooseKind(P, c, P.status())); return { id: t.r && t.r.id, used: t.used, plan: t.r && t.r.plans[0] }; };
    const k0 = kindOf({ days: 1 });
    ok('kind: short pantry, no day out yet: forage, no coin drawn', k0.id === 'forage' && k0.used === 0, JSON.stringify(k0));
    const outF = { day: 19, kind: 'forage', target: { x: 1, y: 1 } };
    const fo = { plFoodOut: outF, plForageOut: outF };
    ok('kind: the last forage day brought nothing home: hunt', kindOf({ days: 1 }, Object.assign({}, fo)).id === 'hunt');
    ok('kind: the last forage day fed Haven: forage again', kindOf({ days: 1, gains: { '1,1': [{ day: 19, units: 3 }] } }, Object.assign({}, fo)).id === 'forage');
    ok('kind: after a hunt day, forage again (hunting is not sticky)', kindOf({ days: 1, gains: { '3,3': [{ day: 20, kg: 40 }] } }, { plForageOut: outF, plFoodOut: { day: 20, kind: 'hunt', target: { x: 3, y: 3 } } }).id === 'forage');
    ok('kind: a carcass\'s weight counts as food brought in', PLS.outFed(mkP({ gains: { '3,3': [{ day: 19, kg: 40 }] } }), { day: 19, kind: 'hunt', target: { x: 3, y: 3 } }) === true);
    ok('kind: food on another day does not count for that day out', kindOf({ days: 1, gains: { '1,1': [{ day: 12, units: 3 }] } }, Object.assign({}, fo)).id === 'hunt');
    ok('kind: someone else\'s telling of the place is not the bearer\'s day', kindOf({ days: 1, gains: { '1,1': [{ day: 19, units: 3, who: 'v_2' }] } }, Object.assign({}, fo)).id === 'hunt');
    const fedDawn = { plDawnKind: 'forage' };
    ok('kind: three days in the pantry, a found spot, the last day out was for food: explore it', kindOf({ days: 4, spot: true }, Object.assign({}, fedDawn)).id === 'explore');
    ok('kind: three days, a found spot, but the last day out was not for food: food first', kindOf({ days: 4, spot: true }, { plDawnKind: 'explore' }).id === 'forage');
    ok('kind: three days and no spot: food', kindOf({ days: 4 }).id === 'forage');
    ok('kind: short pantry and a found spot: food first', kindOf({ days: 1, spot: true }).id === 'forage');
    ok('kind: deep pantry after a food day, a neighbour never visited: visit', kindOf({ days: 8 }, Object.assign({}, fedDawn)).id === 'visit');
    ok('kind: deep pantry, but the last day out was a visit: food (the pantry is eaten from daily)', kindOf({ days: 8 }, { plDawnKind: 'visit' }).id === 'forage');
    ok('kind: deep pantry, no day out yet: food first', kindOf({ days: 8 }).id === 'forage');
    ok('kind: deep pantry after a food day, the neighbour visited five days ago: explore', kindOf({ days: 8 }, { plDawnKind: 'hunt', plVisitDay: { v1: 15 } }).id === 'explore');
    ok('kind: deep pantry after a food day, visited a week ago: visit again', kindOf({ days: 8 }, { plDawnKind: 'forage', plVisitDay: { v1: 13 } }).id === 'visit');
    ok('kind: deep pantry, one neighbour visited three days ago and one never: explore (one visit a week)', kindOf({ days: 8, two: true }, { plDawnKind: 'forage', plVisitDay: { v1: 17 } }).id === 'explore');
    const v2 = kindOf({ days: 8, two: true }, { plDawnKind: 'forage', plVisitDay: { v1: 12 } });
    ok('kind: a week since the last visit: the neighbour never visited goes first', v2.id === 'visit' && v2.plan.target.village === 'v2', JSON.stringify(v2));
    ok('kind: deep pantry, explored on the last day out: food', kindOf({ days: 8 }, { plDawnKind: 'explore', plVisitDay: { v1: 15 } }).id === 'forage');
    { const P = mkP({ days: 1 }); const c = { plDawnKind: 'forage' }; PLS.rememberOut(P, c, 'hunt', { x: 3, y: 3 }, true); const d1 = c.plDawnKind; PLS.rememberOut(P, c, 'visit', { x: 7, y: 7, village: 'v1' }); ok('kind: a dusk outing is not the day\'s own (the dawn kind stays); the dawn\'s is', d1 === 'forage' && c.plDawnKind === 'visit' && c.plVisitDay.v1 === 20, JSON.stringify(c)); }
    // A found spot that showed nothing to do (w9 2026-12-25): a lair with
    // something already in it. The trace (77108) walked to one 42 times.
    {
      const lair = { x: 5, y: 5, landmark: 'lair' };
      // The visit, then the first dawn after it (where what it can see is read).
      const seenNothing = (o) => { const c = { plDawnKind: 'forage' }; PLS.spotSeen(mkP(o), c, { target: lair }, false); kindOf(o, c); c.plDawnKind = 'forage'; return c; };
      const c1 = seenNothing({ days: 4, spot: true });
      ok('spot: its last visit showed nothing to do: not gone back to, food instead', kindOf({ days: 4, spot: true }, c1).id === 'forage', JSON.stringify(c1));
      ok('spot: control, never visited: gone to', kindOf({ days: 4, spot: true }, { plDawnKind: 'forage' }).id === 'explore');
      const c2 = seenNothing({ days: 4, spot: true });
      const news = kindOf({ days: 4, spot: true, risk: { '5,5': { level: 'low', say: 'the Bear that was there left' } } }, c2);
      ok('spot: news of the place (what the dawn row says of it changed): gone back to', news.id === 'explore' && news.plan.target.landmark === 'lair', JSON.stringify(news));
      const c3 = seenNothing({ days: 4, spot: true });
      const kit = kindOf({ days: 4, spot: true, eq: { weapon: { itemId: 'spear', name: 'Spear' } } }, c3);
      ok('spot: it has taken up a weapon it did not have: gone back to', kit.id === 'explore', JSON.stringify(kit));
      const c4 = seenNothing({ days: 4, spot: true });
      const meal = kindOf({ days: 4, spot: true, inv: [{ name: 'Berries', units: 3, kcalEach: 60 }, { name: 'Sticks', units: 4 }, { name: 'Stone', units: 2 }] }, c4);
      ok('spot: food and materials in the pack are not what it lacked: still not gone back to', meal.id === 'forage', JSON.stringify(meal));
      const own = { plDawnKind: 'forage' };
      PLS.spotSeen(mkP({ days: 4, spot: true }), own, { target: lair }, false);
      const o1 = kindOf({ days: 4, spot: true, risk: { '5,5': { level: 'high', say: 'you saw a Jaguar here' } } }, own); own.plDawnKind = 'forage';
      const o2 = kindOf({ days: 4, spot: true, risk: { '5,5': { level: 'high', say: 'you saw a Jaguar here' } } }, own);
      ok('spot: its own visit\'s telling (the keeper met) is not news', o1.id === 'forage' && o2.id === 'forage', JSON.stringify([o1.id, o2.id]));
      const fade = { plDawnKind: 'forage' };
      PLS.spotSeen(mkP({ days: 4, spot: true }), fade, { target: lair }, false);
      kindOf({ days: 4, spot: true, risk: { '5,5': { level: 'high', say: 'you saw a Jaguar here' } } }, fade); fade.plDawnKind = 'forage';
      ok('spot: the risk only fading with time is not news', kindOf({ days: 4, spot: true, risk: { '5,5': { level: 'low', say: 'you saw a Jaguar here' } } }, fade).id === 'forage');
      const c5 = seenNothing({ days: 4, spot: true });
      PLS.spotSeen(mkP({ days: 4, spot: true }), c5, { target: lair }, true);
      ok('spot: a later visit where a choice was pressed forgets it', kindOf({ days: 4, spot: true }, c5).id === 'explore', JSON.stringify(c5));
      const c6 = seenNothing({ days: 8, spot: true, spot2: true });
      c6.plVisitDay = { v1: 15 };
      const other = kindOf({ days: 8, spot: true, spot2: true }, c6);
      ok('spot: on a map day it is passed over for the next place to explore', other.id === 'explore' && other.plan.target.x === 6, JSON.stringify(other));
      // Wired at the place: workPlace remembers a spot that offered nothing
      // pressable, and forgets it when it offers something.
      const at = (acts) => {
        const c = {}; const sc = { day: 20, health: 90, inventory: [] };
        const P = Object.assign(mkP({ days: 4 }), { st: () => ({ scholar: sc, village: {}, journey: null }), part: () => 0, over: () => false, inCombat: () => false,
          placeSkillActions: () => [], landmarkHereActions: () => acts, landmarkAct: () => ({ ok: true }), areaActions: () => [] });
        c.plToday = { kind: 'explore', target: lair };
        try { PLS.workPlace(P, c, 'visit'); } catch (e) { c.after = e.message; }
        return c;
      };
      ok('spot: at the place, only "Something else is already here": remembered', !!(at([{ poi: 'p1', id: 'rouse', ok: false, why: 'Something else is already here.' }]).plSpotNothing || {})['5,5']);
      ok('spot: at the place, a choice it can press: not remembered', !((at([{ poi: 'p1', id: 'claim', ok: true }]).plSpotNothing || {})['5,5']));
    }
    // The dawn's plan.
    const plan = (o, ctx) => { const P = mkP(o); const k = K(o)[0]; const t = noCoin(() => PLS.pickPlan(P, ctx, k)); return { at: t.r.target.x, used: t.used }; };
    const p1 = plan({ days: 1 }, { plFoodOut: outF });
    ok('plan: the first route is the place that gave nothing last time: the second route, no coin', p1.at === 2 && p1.used === 0, JSON.stringify(p1));
    ok('plan: the first route fed Haven last time: taken again', plan({ days: 1, gains: { '1,1': [{ day: 19, units: 2 }] } }, { plFoodOut: outF }).at === 1);
    ok('plan: no day out to read: the first route', plan({ days: 1 }, {}).at === 1);
    // Dusk.
    const dusk = (o, ctx) => { const P = mkP(o); let r; const t = noCoin(() => { try { r = PLS.duskOut(P, ctx); } catch (e) { r = e.message; } return r; }); return { went: P.calls.includes('start'), used: t.used }; };
    const today = { day: 20, kind: 'forage', target: { x: 1, y: 1 } };
    const d0 = dusk({ days: 1 }, { plOut: today });
    ok('dusk: short, fit, the day\'s place gave nothing: out after dark, no coin', d0.went && d0.used === 0, JSON.stringify(d0));
    ok('dusk: the day\'s place fed Haven: stays in', !dusk({ days: 1, gains: { '1,1': [{ day: 20, units: 4 }] } }, { plOut: today }).went);
    ok('dusk: a day spent exploring is not made up in the dark: stays in', !dusk({ days: 1 }, { plOut: { day: 20, kind: 'explore', target: { x: 5, y: 5 } } }).went);
    ok('dusk: no day out at all: stays in', !dusk({ days: 1 }, {}).went);
    ok('dusk: three days in the pantry: stays in', !dusk({ days: 3 }, { plOut: today }).went);
    ok('dusk: hurt: stays in', !dusk({ days: 1, hp: 50 }, { plOut: today }).went);
    // The unpriced creep onto held ground.
    const creep = (days, hp) => {
      const acts = [];
      const fakeP = {
        heldHereActions: () => [{ held: 'h1', id: 'creep', ok: true }],
        st: () => ({ scholar: { day: 9, health: hp } }),
        status: () => ({ pantryDays: days }),
        heldAct: (h, id) => { acts.push(id); return { ok: true, kcal: 300 }; },
      };
      const t = noCoin(() => PL.held.handleHeld(fakeP, {}));
      return { crept: acts.includes('creep'), used: t.used };
    };
    const c0 = creep(1, 90);
    ok('creep (unpriced): fit and the pantry short: creeps, no coin', c0.crept && c0.used === 0, JSON.stringify(c0));
    ok('creep (unpriced): the pantry holds three days: does not', !creep(3, 90).crept);
    ok('creep (unpriced): under 85 health: does not', !creep(1, 80).crept);
    // Snares and stashes.
    const fs0 = (o) => { const P = mkP(o); const t = noCoin(() => PLS.fieldStores(P, {})); return { calls: P.calls, used: t.used }; };
    const robA = [{ id: 'rob:t1' }];
    const r0 = fs0({ days: 1, acts: robA });
    ok('snares: another haven\'s catch is taken when the pantry is short, no coin', r0.calls.includes('rob:t1') && r0.used === 0, JSON.stringify(r0));
    ok('snares: and left when the pantry holds three days', !fs0({ days: 3, acts: robA }).calls.includes('rob:t1'));
    ok('snares: one is set while fewer than three of yours are out', fs0({ days: 4, acts: [{ id: 'set:snare' }], snares: [{ mine: true }, { mine: true }] }).calls.includes('set:snare'));
    ok('snares: none set with three out', !fs0({ days: 4, acts: [{ id: 'set:snare' }], snares: [{ mine: true }, { mine: true }, { mine: true }] }).calls.includes('set:snare'));
    ok('stash: buried when the pantry is deep and fewer than two stashes are out', fs0({ days: 8, acts: [{ id: 'bury' }], snares: [{ mine: true, stash: true }] }).calls.includes('bury:food:berries'));
    ok('stash: not with two out', !fs0({ days: 8, acts: [{ id: 'bury' }], snares: [{ mine: true, stash: true }, { mine: true, stash: true }] }).calls.length);
    ok('stash: not when the pantry is not deep', !fs0({ days: 5, acts: [{ id: 'bury' }] }).calls.length);
    // The fire's gatherings.
    const gath = (o, ctx, days) => { const P = mkP(Object.assign({ days }, o)); const c = ctx || {}; const t = noCoin(() => PLS.gatherings(P, c, days)); return { calls: P.calls, used: t.used, ctx: c }; };
    const g0 = gath({ gs: [{ id: 'shelter', sub: '12/12 housed', ok: true }] }, {}, 4);
    ok('gathering: shelter built when everyone is housed, no coin', g0.calls.includes('shelter') && g0.used === 0, JSON.stringify(g0.calls));
    ok('gathering: no shelter with roofs to spare', !gath({ gs: [{ id: 'shelter', sub: '10/12 housed', ok: true }] }, {}, 4).calls.length);
    const grainG = [{ id: 'grain:l1', sub: 'Their trust', ok: true }];
    ok('gathering: grain to a link when the pantry is deep', gath({ gs: grainG }, {}, 12).calls.includes('grain:l1'));
    ok('gathering: no grain when it is not', !gath({ gs: grainG }, {}, 6).calls.length);
    const arrG = [{ id: 'arrears:l1', ok: true }, { id: 'forgive:l1', ok: true }];
    ok('gathering: an old debt called in while the pantry is not deep', JSON.stringify(gath({ gs: arrG }, {}, 3).calls) === '["arrears:l1"]');
    ok('gathering: forgiven when Haven has food to spare', JSON.stringify(gath({ gs: arrG }, {}, 20).calls) === '["forgive:l1"]');
    ok('gathering: neither in between', !gath({ gs: arrG }, {}, 10).calls.length);
    ok('gathering: the feast bundle bought out when 8 days are left after paying', gath({ gs: [{ id: 'buyout', ok: true }], kcal: 40000 }, {}, 16).calls.includes('buyout'));
    ok('gathering: not when paying leaves under 8 days', !gath({ gs: [{ id: 'buyout', ok: true }], kcal: 14000 }, {}, 16).calls.length);
    const nb = (warm, allied, famine) => [{ id: 'bow:v1', sub: warm ? 'They think well of us' : '', ok: true }, { id: 'askbow:v1', sub: '', ok: true },
      { id: 'covenant:v1', ok: true }, { id: 'trade:v1', ok: true }].concat(allied ? [] : [{ id: 'understanding:v1', ok: true }]).concat(famine ? [{ id: 'famine:v1', ok: true }] : []);
    const u0 = gath({ gs: nb(true) }, {}, 4);
    ok('neighbours: one that thinks well of Haven is offered an understanding, no coin', JSON.stringify(u0.calls) === '["understanding:v1"]' && u0.used === 0, JSON.stringify(u0.calls));
    ok('neighbours: one that does not is not asked (a cold ask costs their regard)', !gath({ gs: nb(false) }, {}, 4).calls.length);
    ok('neighbours: not asked again within a fortnight', !gath({ gs: nb(true), day: 30 }, u0.ctx, 4).calls.length);
    ok('neighbours: allies are offered a covenant', JSON.stringify(gath({ gs: nb(true, true) }, {}, 4).calls) === '["covenant:v1"]');
    ok('neighbours: a covenant that came to nothing: a trade league next', JSON.stringify(gath({ gs: nb(true, true), day: 40 }, { plCovenantTried: { v1: 20 }, plGatherDay: { 'propose:v1': 20 } }, 4).calls) === '["trade:v1"]');
    ok('neighbours: starving allies who think well of Haven are asked to bow', gath({ gs: nb(true, true, true) }, {}, 4).calls.includes('askbow:v1'));
    // The row says the log in words (2026-12-28; updated on purpose): the bot
    // reads the office's own counts from state, never the row's prose.
    const relay = (routed, ctx) => gath({ gs: [{ id: 'relay:log', sub: 'Atlas holds it: carried a few messages straight through', ok: true }], sw: { routed, delayed: 0, edited: 0 } }, ctx, 4);
    const rl0 = relay(2);
    ok('relay: its log is read when its counts move', rl0.calls.includes('relay:log') && !relay(2, rl0.ctx).calls.length && relay(3, rl0.ctx).calls.includes('relay:log'));
    // The block card (item 6): only what it draws is pressed.
    ok('block card: a creek with no wood offers no bridge', !PLS.blockOffered(mkP({ wood: 0 }), { blockType: 'creek' }));
    ok('block card: four wood bridges it; rubble is cleared', PLS.blockOffered(mkP({ wood: 4 }), { blockType: 'creek' }) && PLS.blockOffered(mkP({}), { blockType: 'rubble' }));
    const blockRun = (wood) => {
      let walks = 0; const pressed = [];
      const sc = { day: 3, health: 90, hydration: 100 };
      const fakeP = {
        over: () => false, inCombat: () => false, part: () => 0,
        st: () => ({ scholar: sc, journey: { kind: 'explore', at: 0, path: [{ x: 3, y: 0 }, { x: 3, y: -1 }] }, village: {} }),
        heldHereActions: () => [], standoffRead: () => null, woodCount: () => wood,
        clearBlockage: () => { pressed.push('clear'); return { ok: false }; },
        journeyWalk: (home) => { walks++; pressed.push(home ? 'home' : 'on'); return walks === 1 || (!home && walks === 3) ? { stop: 'blocked', blocked: { blockType: 'creek', x: 3, y: 0 } } : { stop: 'home' }; },
        areaActions: () => [], status: () => ({}), counterOptions: () => null, placeSkillActions: () => [], equipment: () => null,
      };
      const cx = { plToday: { kind: 'explore', target: { x: 3, y: -1 }, worked: true } };
      let err = null;
      try { PL.day.continueDay(fakeP, cx); } catch (e) { err = e.message; }
      return { pressed, err, cx };
    };
    // The lair's keeper drawn at the day's spot, the pantry deep: the place
    // is left unworked (handleMonster 'leave'), and the spot is remembered
    // as one that showed nothing to do (w9 2026-12-25).
    const lairRun = () => {
      const sc = { day: 30, health: 90, hydration: 100 };
      let walks = 0;
      const sd = { mid: 'x', aware: 'unaware', shown: true };
      const fakeP = Object.assign(monsterP(sd, { days: 6, journey: { kind: 'explore', at: 1, path: [{ x: 5, y: 5 }] } }), {
        st: () => ({ scholar: sc, journey: walks ? null : { kind: 'explore', at: 1, path: [{ x: 5, y: 5 }] }, village: {}, codex: { monsters: {} } }),
        heldHereActions: () => [], woodCount: () => 0, placeRisk: () => ({ level: 'some', say: 'something lives here' }),
        journeyWalk: () => { walks++; return { stop: 'home' }; }, journeyAtHome: () => true,
        areaActions: () => [], status: () => ({ pantryDays: 6, inventory: [] }), counterOptions: () => null, placeSkillActions: () => [], equipment: () => null,
      });
      const cx = { plToday: { kind: 'explore', target: { x: 5, y: 5, landmark: 'lair' } } };
      let err = null;
      try { PL.day.continueDay(fakeP, cx); } catch (e) { err = e.message; }
      return { err, cx };
    };
    const lr = lairRun();
    ok('spot: left unworked under the keeper\'s eye: remembered as nothing to do', !!(lr.cx.plSpotNothing || {})['5,5'] && lr.cx.plLeftUnworked === 1, JSON.stringify({ err: lr.err, spot: lr.cx.plSpotNothing, left: lr.cx.plLeftUnworked }));
    const b0 = blockRun(0);
    ok('block card: a creek it offers nothing for is turned from at once (Turn for home), never "cleared"', !b0.err && b0.pressed[0] === 'on' && b0.pressed[1] === 'home' && !b0.pressed.includes('clear') && b0.cx.plBlockNoOffer === 1, JSON.stringify(b0));
    const b4 = blockRun(4);
    ok('block card: with four wood the bridge is pressed first', !b4.err && b4.pressed[1] === 'clear', JSON.stringify(b4.pressed));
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
      const pk0 = Game.pantryKcal();
      // What the bedtime take itself moves out of the pantry. Since work food
      // (agent/w9, merged 2026-12-18) villagers bring their finds home as
      // items during the same evening, so the pantry's net can rise while
      // the bearer eats from it; the claim is read at the take.
      let bedTakenKcal = 0;
      const tfb0 = Game.takeFromPantryBulk;
      Game.takeFromPantryBulk = function (sel) { const b = Game.pantryKcal(); const r = tfb0.apply(this, arguments); if (sel && sel.water == null) bedTakenKcal += b - Game.pantryKcal(); return r; };
      global.__policyRandom = global.__policyRandom || (() => 0.5);
      // A theft read today: the evening also posts the watch.
      const dc = { notes: [], plTheftDay: s.day };
      const wasB = process.env.PL_NOBEDTIME; delete process.env.PL_NOBEDTIME;
      PL.playloop.daily(Game, dc);
      if (wasB != null) process.env.PL_NOBEDTIME = wasB;
      Game.takeFromPantryBulk = tfb0;
      ok('the watch, wired: the evening at Haven posts it after a theft read, on a natural', nats.includes(dc.plWatchWho) && (dc.plWatchPosted || 0) === 1 && (dc.plWatchFor_theft || 0) === 1, JSON.stringify({ posted: dc.plWatchPosted, asks: dc.plWatchAsk, short: dc.plWatchShort, held: dc.plWatchHeld, errs: dc.plErrors, theft: dc.plTheftDay }));
      ok('the evening at Haven drinks and eats from the stores before the night', (dc.plBedDrinks || 0) >= 1 && s.hydration >= 70 && (dc.plBedTakes || 0) >= 1 && bedTakenKcal > 0 && s.kcal > 600, JSON.stringify({ hyd: s.hydration, kcal: s.kcal, drinks: dc.plBedDrinks, takes: dc.plBedTakes, errs: dc.plErrors, pk0, pk1: Game.pantryKcal(), bedTakenKcal }));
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
    // 12 fights, not 3 (2026-12-22): which fight shows an opening for a verb is
    // the draw's, and 3 fights could hold none. The claim is unchanged.
    const fights = () => { const ctx = { notes: [] }; for (let i = 0; i < 12; i++) {
      F.meet(Game, 'gallowdeer', { i: 0, known: true, kit: { weapon: 'hunting_spear' } });
      for (const id of ['rage', 'trade_of_blows', 'unbreakable']) K.giveAbility(Game, id, { force: true });
      Game.state.scholar.kcal = 3000;
      const f0 = Game.tbfight; let g = 0;
      while (Game.tbfight === f0 && f0 && !f0.over && !Game.over && g++ < 60) driveFights(Game, PL.playloop, ctx);
      if (Game.tbfight === f0 && f0 && !f0.over) Game.tbEnd('fled');
    } return ctx; };
    let on = {}, off = {};
    await quietLog(async () => { on = fights(); process.env.PL_NOBUILDKIT = '1'; try { off = fights(); } finally { delete process.env.PL_NOBUILDKIT; } });
    ok('the kit in a real fight: the build\'s own verbs are pressed; none with the kit off', (on.plKitUsed || 0) >= 1 && !(off.plKitUsed), JSON.stringify({ on: Object.keys(on).filter(k => /plKit_/.test(k)), off: off.plKitUsed || 0, used: on.plKitUsed || 0, fights: on.plChoiceFights || 0 }));
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
