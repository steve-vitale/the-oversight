'use strict';
// Fetching meat Haven knows is safe is food work (w16 2026-12-24, the lead's
// call): somebody who saw the body, or was told of it at Haven, weighs going
// for it as they weigh any food trip, on what it brings home a part of the
// day, beside the walk, how long it keeps and what others are bringing
// (foodStore.js haulWorkWeight, villager-mapmem.js mapmemHaulCandidate).
// Usage: node scripts/godpath/test-known-meat.js [seed]
const K = require('./lib'), T = K.reporter('known-meat');

(async () => {
  const G = await K.load({ seed: Number(process.argv[2] || process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village, day = (G.state.scholar || {}).day || 1;
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
  const ids = (v.roster || []).filter(id => id !== G.villagerId && !(G.vpOf(id) || {}).dead);
  // someone who walks at least two tiles for food, and anyone else
  const vid = ids.find(id => G.npcMaxDist(id) >= 2 && (G.foodWorkPick(id, 0) || []).some(c => c.kind === 'FORAGE'));
  const other = ids.find(id => id !== vid && G.npcMaxDist(id) >= 2);
  T.ok('fixture: two people who walk out for food', !!(vid && other), JSON.stringify({ vid, other }));
  if (!vid || !other) return T.done();
  // the body's meat halves in the butchering; safe kinds are in the codex
  G.state.codex = G.state.codex || {}; G.state.codex.monsters = G.state.codex.monsters || {};
  G.state.codex.monsters.dustboar = { foodSafe: true, foodSafeHow: 'tested' };
  const sx = hx > 4 ? -1 : 1;
  const body = (id, mid, kcal, dist, spoil) => {
    const c = { id, kind: 'monster', monsterId: mid, name: 'a body', descriptor: 'a body', node: { x: hx + sx * dist, y: hy }, mx: 4, my: 4,
      dayDied: day, cause: 'combat', looted: false, buried: false,
      items: [{ plantId: 'meat_' + mid, foodKind: 'meat', foodState: 'carcass', edible: false, units: 1, kcalEach: 0, hiddenKcal: kcal, spoilDay: day + (spoil == null ? 3 : spoil), kg: 10, name: 'Carcass' }] };
    G.corpses().push(c); return c;
  };
  const clear = () => { G.state.corpses = []; v.mapmem = {}; v.away = {}; for (const id of ids) { const o = G.objOf(id); o.kind = 'idle'; o.state = 'idle'; o.targetRef = null; } };
  const setPantry = (kcal) => { v.pantry = kcal > 0 ? [{ name: 'Dried food', foodKind: 'plant', foodState: 'preserved', edible: true, kcalEach: 500, units: Math.round(kcal / 500), spoilDay: day + 400 }] : []; };
  // what this person's choice was made from, and what they chose, over n mornings
  const choose = (who, n) => {
    const kinds = {}; let cands = null;
    const orig = G.vbrainScorePick;
    G.vbrainScorePick = function (id, cs) { if (!cands) cands = cs.map(c => ({ kind: c.kind, w: c.w, foodWork: c.foodWork, site: c.site })); return orig.apply(this, arguments); };
    try {
      for (let i = 0; i < n; i++) {
        const o = G.objOf(who); o.kind = 'idle'; o.state = 'idle';
        const nd = G.npcNeeds(who); nd.hunger = 20; nd.fatigue = 0; if (nd.rest != null) nd.rest = 0;
        G.objPick(who, hx, hy);
        const k = G.objOf(who).kind; kinds[k] = (kinds[k] || 0) + 1;
      }
    } finally { G.vbrainScorePick = orig; }
    const of = k => (cands || []).find(c => c.kind === k) || null;
    return { kinds, haul: of('HAUL'), forage: of('FORAGE') };
  };
  const living = ids.length + 1, twoDays = living * 2000 * 2;

  T.section('a short Haven sends someone for meat it knows is safe');
  clear(); setPantry(twoDays);
  T.ok('fixture: two days of food is short of what Haven wants, and well past the old famine line', G.havenFoodNeed() > 0 && twoDays > 5000);
  let c = body('km-big', 'dustboar', 40000, 2);
  G.mapmemRemember(vid, c);
  let r = choose(vid, 40);
  T.ok('they weigh it as food work, in the same scale as their food trip', !!(r.haul && r.haul.foodWork && r.forage && r.haul.w > r.forage.w * 0.5), JSON.stringify([r.haul && r.haul.w, r.forage && r.forage.w]));
  T.ok('and they go for it', (r.kinds.HAUL || 0) > 0, JSON.stringify(r.kinds));
  const bigNear = r.haul ? r.haul.w : 0;
  { const real = G.haulWorkWeight; G.haulWorkWeight = () => null; // control: hauling as side work, as it was
    const q = choose(vid, 40); G.haulWorkWeight = real;
    T.ok('control: weighed as side work it gives way and nobody goes', !(q.kinds.HAUL > 0) && q.haul && !q.haul.foodWork, JSON.stringify(q.kinds)); }

  T.section('only somebody who knows');
  // (whoever sets out tells the hall, so start with nobody told)
  v.mapmem[other] = { sites: [] };
  r = choose(other, 40);
  T.ok('someone who never saw it or heard of it does not weigh it', !r.haul && !r.kinds.HAUL, JSON.stringify(r.kinds));
  G.mapmemTell(vid, other);
  r = choose(other, 1);
  T.ok('told at Haven, they do, by what they were told is there', !!(r.haul && r.haul.foodWork && r.haul.site.secondhand && r.haul.site.toldBy === vid));

  T.section('weighed on what it brings home');
  clear(); c = body('km-small', 'dustboar', 1400, 2); G.mapmemRemember(vid, c);
  r = choose(vid, 40);
  T.ok('a small body two tiles off is worth much less than an ordinary food trip', !!(r.haul && r.forage) && r.haul.w < r.forage.w * 0.5 && r.haul.w < bigNear / 5, JSON.stringify([r.haul && r.haul.w, r.forage && r.forage.w, bigNear]));
  clear(); c = body('km-near', 'dustboar', 40000, 1); G.mapmemRemember(vid, c);
  r = choose(vid, 1);
  T.ok('the same body one tile off is worth more: less walking', r.haul && r.haul.w > bigNear, JSON.stringify([r.haul && r.haul.w, bigNear]));
  clear(); c = body('km-huge', 'dustboar', 4000000, 2); G.mapmemRemember(vid, c);
  const site = G.mapmemOf(vid).sites[0];
  const useful = G.huntMeatUseful(site.estKcal, []);
  T.ok('meat Haven could not eat or rack in time counts for nothing', useful < site.estKcal && G.haulWorkWeight(vid, site, 2) === G.haulWorkWeight(vid, Object.assign({}, site, { estKcal: site.estKcal * 2 }), 2), String(useful));
  clear(); c = body('km-late', 'dustboar', 40000, 2, 0); G.mapmemRemember(vid, c); { const p0 = G.dayPart; G.dayPart = 1; r = choose(vid, 1); G.dayPart = p0; }
  T.ok('a body that turns before they could reach it is not weighed', !r.haul);
  clear(); c = body('km-tomorrow', 'dustboar', 40000, 2, 1); G.mapmemRemember(vid, c);
  T.ok('one two tiles off that keeps till tomorrow is: they are there today', !!choose(vid, 1).haul);
  // The body's raw meat is swept at the dawn of its spoil day (isSpoiled), so
  // an evening's start for one that turns tomorrow finds nothing.
  { const p0 = G.dayPart; G.dayPart = 3;
    T.ok('in the evening the same body is not: at dawn it has turned', !G.mapmemHaulCandidate(vid, hx, hy));
    G.dayPart = p0; const s = G.state.scholar; s.day += 1;
    T.ok('and at that dawn the game calls it spoiled, and there is nothing on it to fetch', G.isSpoiled(c.items[0], 0) && G.bodyMeatKcal(c) === 0 && G.takeBodyMeat(c, 99).kcal === 0);
    s.day -= 1; T.ok('while tonight it is still meat', G.bodyMeatKcal(c) > 0); }

  T.section('one person is enough, and a fed Haven sends nobody');
  // 20,000 kcal of meat, one back's load (C20: the cut keeps 60%)
  clear(); c = body('km-one', 'dustboar', Math.round(20000 / G.cleanBase()), 2); G.mapmemRemember(vid, c); G.mapmemRemember(other, c);
  { const o = G.objOf(other); o.kind = 'HAUL'; o.state = 'out'; o.targetRef = c.id; }
  r = choose(vid, 1);
  T.ok('nobody follows a hauler already on the way to it', !r.haul);
  G.objOf(other).kind = 'idle'; G.objOf(other).targetRef = null;
  T.ok('fixture: without the first hauler it is weighed', !!choose(vid, 1).haul);
  setPantry(living * 2000 * 40);
  r = choose(vid, 1);
  T.ok('a Haven with food for its people leaves it lie', G.havenFoodNeed() === 0 && !r.haul, String(G.havenFoodNeed()));

  T.section('strange flesh is not food yet');
  clear(); setPantry(twoDays);
  G.state.codex.monsters.dustboar = {};
  c = body('km-strange', 'dustboar', 40000, 2); G.mapmemRemember(vid, c);
  { const q = G.mapmemHaulCandidate(vid, hx, hy);
    T.ok('still offered, for what might be learned', !!q);
    const real = G.objFreshKillUnrevealed; G.objFreshKillUnrevealed = () => false;
    r = choose(vid, 1); G.objFreshKillUnrevealed = real;
    T.ok('but not weighed as food', !!(r.haul && !r.haul.foodWork)); }
  { // no two for one load, strange meat too (w5 2026-12-25; seed 89611: three
    // people set out for one body of 150 kcal)
    const seek = (kcal, first) => { clear(); const b = body('km-odd' + kcal, 'dustboar', kcal, 2); G.mapmemRemember(vid, b); if (first) { const o = G.objOf(other); o.kind = 'HAUL'; o.state = 'out'; o.targetRef = b.id; } return !!G.mapmemHaulCandidate(vid, hx, hy); };
    T.ok('a strange body small enough for one back sends one person', seek(1400, false) && !seek(1400, true));
    T.ok('a big one still draws a second', seek(400000, true));
    clear(); }
  T.section('fetch before killing again');
  G.state.codex.monsters.dustboar = { foodSafe: true, foodSafeHow: 'tested' };
  { // a hunter by the picks: every food trip of theirs is a hunt
    const pick0 = G.foodWorkPick, room = G.carryRoomKcal(vid);
    G.foodWorkPick = function () { return [{ kind: 'FORAGE', w: 6, foodRole: 'hunt' }]; };
    const third = ids.find(i => i !== vid && i !== other);
    clear(); v.mapmem = {}; c = body('km-full', 'dustboar', Math.ceil(room / G.cleanBase()) + 200, 1);
    r = choose(vid, 20);
    T.ok('meat nobody told them of: they hunt', !!r.forage && !r.haul && !r.kinds.HAUL, JSON.stringify(r.kinds));
    const huntW = (r.forage || {}).w;
    G.mapmemRemember(vid, c); r = choose(vid, 20);
    T.ok('a full load they left themselves: they fetch it, as strongly as they would have hunted', !r.forage && !!r.haul && Math.abs(r.haul.w - huntW) < 1e-6 && r.kinds.HAUL > 0 && !r.kinds.FORAGE, JSON.stringify([r.haul && r.haul.w, huntW, r.kinds]));
    { const real = G.mapmemFullLoad; G.mapmemFullLoad = () => null; const q = choose(vid, 20); G.mapmemFullLoad = real;
      T.ok('control: without it they walk past it and hunt', !!q.forage && (q.kinds.FORAGE || 0) > 0, JSON.stringify(q.kinds)); }
    // the load is spoken for: the next hunter who knows of it hunts
    v.mapmem = {}; G.mapmemRemember(vid, c); G.mapmemRemember(other, c);
    const o1 = G.objOf(vid); o1.kind = 'HAUL'; G.objHaulFromSite(vid, hx, hy, o1, G.mapmemOf(vid).sites[0]);
    r = choose(other, 1);
    T.ok('two do not set out for one load', !r.haul && !!r.forage && G.mapmemFullLoad(other, hx, hy) === null);
    { const real = G.objState; G.objState = () => ({}); const q = G.mapmemFullLoad(other, hx, hy); G.objState = real;
      T.ok('control: not knowing it is spoken for, the second would go', !!q); }
    // danger they know of still counts
    v.mapmem = {}; o1.kind = 'idle'; o1.state = 'idle'; G.mapmemRemember(vid, c); const ar = G.mapmemArmed;
    v.monsterSightings = { [other]: [{ mid: 'dustboar', tx: c.node.x, ty: c.node.y, day: G.state.scholar.day, part: 0 }] }; G.mapmemArmed = () => false;
    T.ok('unarmed, they do not go where a beast was fought yesterday', G.mapmemFullLoad(vid, hx, hy) === null);
    G.mapmemArmed = ar; v.monsterSightings = {};
    // somebody else emptied it, and nobody said: they go, find nothing, and say so
    c.items.forEach(i => { i.units = 0; }); G.mapmemRemember(other, c);
    v.mapmem[other] = { sites: [Object.assign({}, G.mapmemOf(vid).sites[0], { toldBy: vid, secondhand: true })] };
    T.ok('they go by what they know, not by what is on it now', !!G.mapmemFullLoad(vid, hx, hy));
    const nn = G.npcNode; G.npcNode = () => ({ nx: hx, ny: hy }); v.haulNews = [];
    o1.kind = 'HAUL'; G.objHaulFromSite(vid, hx, hy, o1, G.mapmemOf(vid).sites[0]); o1.state = 'out';
    G.mapmemHaulAt(vid); G.objReturnEffect(vid, 'haul'); G.npcNode = nn;
    T.ok('home, they say there was nothing left', G.haulNews().some(n => /nothing left of it/.test(n.text)), JSON.stringify(G.haulNews().map(n => n.text)));
    T.ok('and nobody who heard thinks of it as meat any more', !G.mapmemOf(vid).sites.length && !G.mapmemOf(other).sites.length);
    G.foodWorkPick = pick0; }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
