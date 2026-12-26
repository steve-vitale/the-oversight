'use strict';
// A kill weighs what it weighs (killCarry.js, agent decision under the lead
// 2026-12-24): what does not fit in the pack lies where it fell; you take
// what fits, the people with you carry their own share, the rest stays and
// Haven's people may fetch it, by one weight rule for everyone.
// Usage: node scripts/godpath/test-kill-carry.js [seed]
const K = require('./lib'), T = K.reporter('kill-carry');

(async () => {
  const G = await K.load({ seed: Number(process.argv[2] || process.env.SEED || 7) });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village, day = s.day || 1;
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
  const said = []; const say0 = G.say; G.say = function (t) { said.push(String((t && t.text) || t || '')); return say0.apply(this, arguments); };
  const an = id => G.data.animals.find(a => a.id === id);
  const ids = v.roster.filter(id => id !== G.villagerId && !(G.vpOf(id) || {}).dead);
  const out = { x: hx > 4 ? hx - 2 : hx + 2, y: hy };
  const go = (x, y) => { G.map.px = x; G.map.py = y; s.animal = null; };
  const reset = () => { G.state.corpses = []; v.killShares = []; v.haulNews = []; v.mapmem = {}; v.party = []; v.followers = []; s.inventory = []; s.water = []; s.tools = []; s.prepStash = []; G.prepStash().length = 0; for (const id of ids) { const o = G.objOf(id); o.kind = 'idle'; o.state = 'idle'; o.targetRef = null; } said.length = 0; go(out.x, out.y); };
  const knife = () => s.inventory.push({ itemId: 'kitchen_knife', name: 'Kitchen knife', units: 1, kg: 0.3 });
  const kill = (id, how) => { const a = an(id); return G.landKill(G.foodCarcass(a, a.calories, day, how || 'hunted'), a); };
  const cap = () => G.packCapacity();

  T.section('at the kill');
  reset(); knife();
  let r = kill('cottontail_rabbit');
  T.ok('a small kill goes into the pack as it always did', !!an('cottontail_rabbit') && r.where === 'pack' && !G.killRead());
  G.learnTechnique('clean', 'trial');
  reset(); knife(); r = kill('moose');
  T.ok('a moose lies where it fell', r.where === 'ground' && r.body.node.x === out.x && !s.inventory.some(i => i.foodState === 'carcass'));
  s.inventory.push({ itemId: 'rope', name: 'Rope', units: 1, kg: 3, kcalEach: 0 }); const mk = G.killRead();
  T.ok('the card says what fits, what stays and until when', mk.canKg > 0 && mk.leftKg > 0 && Math.abs(mk.canKg + mk.leftKg - mk.totalKg) < 0.2 && mk.turns === 2, JSON.stringify([mk.canKg, mk.leftKg, mk.totalKg, mk.turns]));
  const rows = () => (G.fieldChoices() || []).filter(c => /^kill:/.test(c.id));
  T.ok('one card: take what fits, and tell Haven', rows().map(c => c.id).join() === 'kill:take,kill:tell', JSON.stringify(rows().map(c => [c.label, c.promise])));
  s.inventory.push({ itemId: 'rope', name: 'Rope', units: 1, kg: 4, kcalEach: 0 }); const mk2 = G.killRead();
  T.ok('a fuller pack takes less of it, and the card says so', mk2.leftKg > mk.leftKg + 3.4 && mk2.canKg < mk.canKg);
  const t0 = s.dayTicks || 0, promised = mk2.canKg;
  const did = G.fieldDo('kill:take');
  T.ok('one press takes what the card promised', did.ok && Math.abs(G.packWeight() - 7.3 - promised) < 0.6, JSON.stringify([G.packWeight(), promised]));
  T.ok('the pack is not past what it holds', G.packWeight() <= cap() + 1e-9, G.packWeight() + '/' + cap());
  T.ok('the cutting took its time', (s.dayTicks || 0) !== t0);
  T.ok('with no room for a portion more, the card offers no second go at it', !G.killRead() || G.killRead().canKg === 0 && !rows().some(c => c.id === 'kill:take' && c.ok !== false), JSON.stringify(rows().map(c => [c.label, c.promise])));
  const total = () => s.inventory.concat(...G.corpses().map(c => c.items), v.killShares.map(q => q.item)).filter(i => i.foodKind === 'meat').reduce((n, i) => n + (i.kcalEach || 0) * (i.units || 0), 0);
  T.ok('nothing doubled and nothing lost: pack and body are one animal', Math.abs(total() - an('moose').calories * G.butcherYieldFrac('hunted', 'moose')) < 60, String(total()));
  { const real = G.landKill; reset(); knife(); // control: into the pack whole, as it was
    G.landKill = it => { s.inventory.push(it); return { where: 'pack' }; }; kill('moose'); G.landKill = real;
    T.ok('control: put in whole, one moose breaks the pack', G.packWeight() > cap()); }
  reset(); knife(); for (let i = 0; i < 4; i++) kill('pirarucu', 'fished');
  T.ok('fish too big to lift lie on the bank as one pile, one card', G.corpses().length === 1 && G.killRead().count === 4);
  G.killTake();
  T.ok('and the pack holds what a pack holds', G.packWeight() <= cap() + 1e-9 && G.killRead().leftKg > 10);

  T.section('no blade');
  reset(); kill('moose'); kill('moose');
  T.ok('without a blade it stays whole and the card says why', rows()[0].ok === false && /blade/.test(rows()[0].promise));
  const mate = ids[0], mp = G.getPerson(mate), items0 = mp.items, age0 = mp.age;
  v.party = [mate]; const nn0 = G.npcNode; G.npcNode = function (id) { return id === mate ? { nx: G.map.px, ny: G.map.py } : nn0.apply(this, arguments); };
  mp.items = ['kitchen_knife'];
  T.ok("somebody with you has one: that will do", G.killRead().blade === mate && rows()[0].ok !== false);

  T.section('the people with you');
  mp.age = 35; v.health = v.health || {}; v.health[mate] = 100;
  const mateRoom = G.carryRoomOf(mate); r = G.killTake();
  T.ok('they carry their own share, no more than their own back takes', r.theirsKg > 0 && r.theirsKg <= mateRoom + 0.05 && G.carryRoomOf(mate) < mateRoom, JSON.stringify([r, mateRoom]));
  v.health[mate] = 55; const hurt = G.carryCapacityOf(mate); v.health[mate] = 100;
  T.ok('hurt, they carry less', hurt < G.carryCapacityOf(mate) * 0.7);
  mp.age = 68; const old = G.carryCapacityOf(mate); mp.age = 22; const young = G.carryCapacityOf(mate); mp.age = 35;
  T.ok('an older body carries less, a young one the same', old < G.carryCapacityOf(mate) && Math.abs(young - G.carryCapacityOf(mate)) < 1e-9);
  const share = v.killShares.reduce((n, q) => n + q.item.units, 0);
  go(hx, hy); G.killSharesHome();
  T.ok('home, their share goes on the counter without a press', share > 0 && !v.killShares.length && G.prepStash().filter(i => i.foodKind === 'meat').reduce((n, i) => n + i.units, 0) >= 1);

  T.section('what the pack already holds');
  reset(); v.party = []; knife(); s.inventory.push({ material: 'stone', name: 'Stone', units: 12, kg: 1, kcalEach: 0, spoilDay: 9999 });
  s.inventory.push({ itemId: 'rope', name: 'Rope', units: 1, kg: 1, kcalEach: 0 });
  kill('moose');
  const before = G.killRead().canKg;
  T.ok('the card names what would have to come out', rows().some(c => c.id === 'kill:drop' && /stone/.test(c.label)));
  G.fieldDo('kill:drop');
  T.ok('put down, it makes room for that much more, and stays with the body', G.killRead().canKg > before + 5 && G.corpses()[0].items.some(i => i.material === 'stone') && s.inventory.some(i => i.itemId === 'rope'));
  reset(); for (let i = 0; i < 3; i++) s.inventory.push(G.foodCarcass(an('moose'), 50000, day, 'hunted'));
  const heavy = G.packWeight(); go(hx, hy); G.killSharesHome(); go(out.x, out.y);
  T.ok('a pack already past its weight (an older save) keeps all it holds', s.inventory.length === 3 && G.packWeight() === heavy);

  T.section('telling Haven');
  reset(); knife(); kill('moose'); kill('moose'); G.killTake();
  const home = ids.filter(id => { const n = G.npcNode(id); return n && n.nx === hx && n.ny === hy; });
  go(hx, hy); G.killSharesHome();
  T.ok('not told, nobody at home knows of it', home.length > 0 && home.every(id => !G.mapmemOf(id).sites.length));
  go(out.x, out.y); G.fieldDo('kill:tell'); go(hx, hy); G.killSharesHome();
  const body = G.corpses()[0];
  T.ok('told at the kill, they hear it when you are home, once', home.every(id => G.mapmemOf(id).sites.some(q => q.ref === body.id && q.toldBy === G.villagerId)) && said.filter(t => /You tell them/.test(t)).length === 1);
  G.killSharesHome();
  T.ok('and only once', said.filter(t => /You tell them/.test(t)).length === 1);

  T.section('the errand');
  const [a, b, c3] = home; for (const id of [a, b, c3]) { v.health[id] = 100; }
  const site = id => G.mapmemOf(id).sites[0];
  const load = G.mapmemHaulLoad(a, site(a));
  T.ok('one trip brings one back\'s load at most', load > 0 && load <= G.carryRoomKcal(a) + 1 && load <= site(a).estKcal);
  const fetch = id => { const o = G.objOf(id); o.kind = 'HAUL'; G.objHaulFromSite(id, hx, hy, o, site(id)); o.state = 'out'; const nn = G.npcNode; G.npcNode = function (q) { return q === id ? { nx: out.x, ny: out.y } : nn.apply(this, arguments); }; G.mapmemHaulAt(id); G.npcNode = nn; return o; };
  G.state.corpses = []; const big = { id: 'african_buffalo', name: 'African buffalo', calories: 120000 };
  v.mapmem = {}; const bb = G.leaveKill(a, big, 120000, out.x, out.y, 'hunted'); for (const id of [b, c3]) G.mapmemRemember(id, bb);
  G.objOf(b).kind = 'HAUL'; G.objOf(b).state = 'out'; G.objOf(b).targetRef = bb.id;
  T.ok('a big body still has a load for a second back', G.mapmemHaulLoad(a, site(a)) > 5000);
  G.objOf(c3).kind = 'HAUL'; G.objOf(c3).state = 'out'; G.objOf(c3).targetRef = bb.id;
  const third = G.mapmemHaulLoad(a, site(a)), room3 = G.carryRoomKcal(b) + G.carryRoomKcal(c3);
  T.ok('less what the others already on the way will take', third <= Math.max(0, 60000 - room3) + 1);
  for (const id of [b, c3]) { G.objOf(id).kind = 'idle'; G.objOf(id).targetRef = null; }
  const net0 = G.bodyMeatKcal(bb), o1 = fetch(a);
  T.ok('they take what they can carry and leave the rest on the body', o1.haulKcal > 0 && o1.haulKcal <= G.carryRoomKcal(a) + 1 && Math.abs(net0 - o1.haulKcal - G.bodyMeatKcal(bb)) <= 2 && G.bodyMeatKcal(bb) > 0, JSON.stringify([net0, o1.haulKcal, G.bodyMeatKcal(bb)]));
  T.ok('and know what is left', site(a) && site(a).estKcal === G.bodyMeatKcal(bb));
  { const q = G.takeBodyMeat; const nb = G.leaveKill(b, Object.assign({}, big, { id: 'bison' }), 120000, out.x, out.y, 'hunted'); // control: no limit
    const whole = q({ kind: 'animal', items: nb.items.map(i => Object.assign({}, i)) }, Infinity);
    T.ok('control: with no weight rule one person brings all of it', whole.kcal >= 59999 && whole.leftKcal === 0); }
  v.pantry = []; G.objReturnEffect(a, 'haul');
  const news = G.haulNews();
  T.ok('the fire hears who went, for what, and what is left', news.length === 1 && / kg home, .* kg left lying/.test(news[0].text), JSON.stringify(news.map(n => n.text)));
  T.ok('and the meat is in the pantry once', Math.abs(v.pantry.reduce((n, i) => n + i.kcalEach * i.units, 0) - (net0 - G.bodyMeatKcal(bb))) < 60);

  T.section('what hunts there');
  v.mapmem = {}; G.mapmemRemember(a, bb); mp.items = items0; mp.age = age0; v.pantry = [];
  const armed0 = G.mapmemArmed; G.mapmemArmed = () => false; const d0 = G.npcMaxDist; G.npcMaxDist = () => 4;
  T.ok('fixture: offered', !!G.mapmemHaulCandidate(a, hx, hy));
  v.monsterSightings = { [b]: [{ mid: 'dustboar', tx: out.x, ty: out.y, day, part: 0 }] };
  T.ok('a beast fought there since yesterday keeps an unarmed person home', !G.mapmemHaulCandidate(a, hx, hy));
  G.mapmemArmed = () => true;
  T.ok('somebody armed still weighs it', !!G.mapmemHaulCandidate(a, hx, hy));
  G.mapmemArmed = armed0; G.npcMaxDist = d0; v.monsterSightings = {};

  T.section('a villager\'s own kill');
  G.state.corpses = []; v.mapmem = {};
  const t = G.tileAt(out.x, out.y); const near = []; for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const q = G.tileAt(x, y); if (q) { near.push([q, q.wildlife]); q.wildlife = {}; } }
  t.wildlife = { capybara: 5 }; const tier0 = G.occHuntTier; G.occHuntTier = () => 2; (G.state.village.huntStalk = G.state.village.huntStalk || {})[a] = { capybara: { n: 0.9, day } }; // days already on the trail: more than one back's worth comes down (huntRate)
  const got = G.takeGameNear(a, out.x, out.y, 'hunt', 4, 0.9, 3);
  T.ok('a hunter brings what one back carries and the rest lies there', got.takes >= 2 && got.kcal <= G.carryRoomKcal(a) + 1 && got.left > 0 && G.corpses().length === 1, JSON.stringify([got.kcal, got.left, G.carryRoomKcal(a)]));
  T.ok('they know where it lies', G.mapmemOf(a).sites.length === 1);
  G.occHuntTier = tier0; for (const [q, w] of near) q.wildlife = w;
  // The evening: the hunter, home, says what they left. End of day is the hook.
  const body2 = G.corpses()[0], b2 = home.find(id => id !== a), share0 = G.selfishness;
  const knows = id => G.mapmemOf(id).sites.find(q => q.ref === body2.id);
  G.npcNode = () => ({ nx: hx, ny: hy }); G.map.px = hx; G.map.py = hy;
  T.ok('fixture: only the hunter knows', !!knows(a) && !knows(b2) && body2.killerId === a);
  G.selfishness = () => 0.8; await G.endDay();
  T.ok('one who hoards keeps it to themselves', !knows(b2) && !body2.toldHaven);
  G.selfishness = () => 0.45; body2.items.forEach(i => { i.spoilDay = 999; }); G.mapmemOf(a).sites.forEach(q => { q.spoilBy = 999; });
  await G.endDay(); G.selfishness = share0;
  T.ok('anyone else, a trader too, tells whoever is home, in time to go', !!body2.toldHaven && !!knows(b2) && knows(b2).toldBy === a, JSON.stringify([body2.toldHaven, body2.items.length, G.mapmemOf(a).sites.length]));
  G.npcNode = nn0;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
