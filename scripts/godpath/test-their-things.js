'use strict';
// What a neighbour owns (src/js/theirThings.js, w15 2026-12-27, the lead's
// order [needs-eyes]): the same things whenever anybody looks, carried on a
// raid, worn in both kinds of fight, taken home from the dead, brought along
// when somebody joins Haven.
// Usage: node scripts/godpath/test-their-things.js [--control-bare | --control-line]
const K = require('./lib'), T = K.reporter('their-things');
const BARE = process.argv.includes('--control-bare'), LINE = process.argv.includes('--control-line');

(async () => {
  const G = await K.load({ seed: 7 });
  K.newRun(G);
  const E = globalThis.Scattering.equipment, D = G.data.items, v = G.state.village, def = id => D.find(i => i.id === id);
  for (const o of G.state.otherVillages) if (!Array.isArray(o.roster)) G.genVillageRoster(o);
  if (BARE) G.raiderGear = () => ({ bonus: 0, melee: 0, ranged: 0, armor: 0 }); // the rule taken out: they come with nothing
  const ov = G.state.otherVillages[0], snap = JSON.stringify(G.state);

  T.section('made once, and nothing else moves');
  const lists = () => JSON.stringify(Object.keys(G).filter(k => /^_used/.test(k)).sort().map(k => [k, G[k] instanceof Map || G[k] instanceof Set ? [...G[k]] : Object.values(G[k] || {}).map(x => [...x])]));
  const without = () => { const s = JSON.parse(JSON.stringify(G.state)); for (const o of s.otherVillages) for (const p of o.roster || []) delete p.things; return JSON.stringify(s); };
  const was = [lists(), JSON.stringify(G.data), without()], real = Math.random; let coins = 0;
  Math.random = () => { coins++; return real(); };
  const first = ov.roster.map(p => JSON.stringify(G.neighbourThings(ov, p)));
  Math.random = real;
  T.ok('no coin of the game\'s own is spent', coins === 0, String(coins));
  T.ok('no name, story or trait is used up', lists() === was[0]);
  T.ok('nothing else in the world changes', JSON.stringify(G.data) === was[1] && without() === was[2]);
  T.ok('they own something', first.filter(x => /[a-z]_?[a-z]+"/.test(x.replace(/"(items|stashed)"/g, ''))).length === first.length, first[0]);
  T.ok('and not all of them the same', new Set(first).size > ov.roster.length / 2);
  T.ok('nobody is listed with a keepsake: those are made with the person', ov.roster.every(p => p.things.items.concat(p.things.stashed).every(id => def(id) && def(id).class !== 'sentimental')));
  G.state = JSON.parse(snap); for (let i = 0; i < 7; i++) Math.random();
  const ov2 = G.state.otherVillages[0];
  T.ok('asked on another day and in another order, the same things', ov2.roster.slice().reverse().every(p => JSON.stringify(G.neighbourThings(ov2, p)) === first[ov2.roster.indexOf(p)]));

  // A village made plain: who has what is set, so what it does can be counted.
  const give = (p, items) => { p.things = { items: items.slice(), stashed: [] }; p.temperament = 'steady'; };
  const set = () => {
    G.state = JSON.parse(snap); G.tbfight = null; G.over = false;
    const o = G.state.otherVillages[0], go = o.roster.filter(p => p.alive !== false && p.age >= 18).slice(0, 4), h = G.state.village;
    G.state.scholar.day = 20; G.state.scholar.health = 100; G.map.px = h.px ?? 4; G.map.py = h.py ?? 4; h.away = {}; h.health = {}; G.stockPantry(60000, 'test');
    give(go[0], ['machete', 'denim_jacket']); give(go[1], ['hunting_spear']); give(go[2], ['stone_knife']); give(go[3], []);
    G.state.pendingRaidDefense = { villageId: o.id, champion: go[0].name, raiders: go.slice(1).map(p => p.name.split(' ')[0]), party: go.map(p => ({ id: p.id, name: p.name, temperament: p.temperament })), demand: 5000, day: 20 };
    return { o, go };
  };
  T.section('what they came with, at the treeline');
  let { o, go } = set();
  const card = () => (G.havenAsks().find(q => /^raiddef/.test(q.id)) || {}).text || '';
  T.ok('the card says how they are armed, before you answer', /one machete/i.test(card()) && /one hunting spear/i.test(card()) && /one empty-handed/.test(card()), card());
  T.ok('no figure of anybody\'s gear is in it', !/\d/.test(card().replace(/~[\d,]+ kcal/, '')), card());
  { const h = G.state.village, px = G.map.px; G.map.px = px + 1; for (const id of h.roster) h.away[id] = { nx: 0, ny: 0 };
    T.ok('nobody there to look, nothing said of it', !/machete|empty-handed|turn a blow/i.test(card()), card()); G.map.px = px; h.away = {}; }

  T.section('on the board');
  ({ o, go } = set()); G.answerRaidDefense('fight');
  const f = id => G.tbfight.fighters.find(x => x.villagerId === id), mach = def('machete').weapon.bonus, spear = def('hunting_spear').weapon.bonus, coat = def('denim_jacket').armor.protection;
  T.ok('what each one has is what each one fights with', f(go[0].id).wbonus === mach && f(go[1].id).wbonus === spear && f(go[3].id).wbonus === 0, go.map(p => f(p.id).wbonus).join());
  T.ok('and wears', f(go[0].id).varmor === coat && f(go[3].id).varmor === 0, go.map(p => f(p.id).varmor).join());
  T.ok('the hand drawn is the hand that strikes', (G.fighterInHand(f(go[0].id)) || {}).id === 'machete' && (G.fighterInHand(f(go[1].id)) || {}).id === 'hunting_spear' && G.fighterInHand(f(go[3].id)) === null);
  G.tbfight = null;

  T.section('in the line, when you are away');
  const line = items => { ({ o, go } = set()); give(go[0], items); const met = [], ff = G.fieldFight; if (LINE) G.armorReduction = () => 0; const ar = G.armorReduction;
    G.fieldFight = (vid, mdef, hm) => { met.push({ hp: hm.hp, dmg: mdef.attack.damage.slice() }); return { outcome: 'mFlee', vTaken: 0 }; };
    try { G._raidLineFight(o, [{ id: go[0].id, name: go[0].name, temperament: 'steady' }], [v.roster.find(id => id !== G.villagerId)]); } finally { G.fieldFight = ff; }
    return met[0]; };
  const R = G.data.migration.raids.raider, plain = line([]), coated = line(['denim_jacket']), armed = line(['machete']);
  T.ok('with nothing, as it always was', plain.hp === R.hpMax && plain.dmg.join() === [R.dmgMin, R.dmgMax].join(), JSON.stringify(plain));
  T.ok('a coat that stops a share of each blow takes that much more hitting', coated.hp === Math.round(R.hpMax * (coat + 6) / 6), coated.hp + ' of ' + plain.hp);
  T.ok('a machete adds what it adds for one of Haven\'s', armed.dmg.join() === [R.dmgMin + Math.round(mach / 2), R.dmgMax + Math.round(mach / 2)].join(), armed.dmg.join());

  T.section('Haven goes by its own chests first');
  for (const at of ['on the board', 'in the line']) {
    ({ o, go } = set()); const h = G.state.village, away = at !== 'on the board', ff = G.fieldFight;
    if (away) G.map.px = (h.px ?? 4) + 1;
    h.wood = 0; const ids = G._musterAway(4, 'defense'), q = ids.map(id => G.vpOf(id)); for (const p of q) { p.items = []; p.stashed = ['hunting_spear', 'denim_jacket']; E.autoEquip(p, D); }
    let met = null; G.fieldFight = function (vid) { met = met || E.weaponBonusOf(G.vpOf(vid), D); return ff.apply(this, arguments); };
    try { G.answerRaidDefense('fight'); } finally { G.fieldFight = ff; }
    if (!away) { const mine = G.tbfight.fighters.filter(x => ids.includes(x.villagerId)); met = Math.min(...mine.map(x => x.wbonus)); T.ok(at + ', and wears it', mine.length > 1 && mine.every(x => x.varmor >= coat), mine.map(x => x.varmor).join()); }
    T.ok(at + ', what was in the chest is in the hand', met === spear, String(met));
    G.tbfight = null;
  }
  ({ o, go } = set()); { const q = G._musterAway(4, 'defense').map(id => G.vpOf(id)); for (const p of q) { p.items = []; p.stashed = ['hunting_spear']; E.autoEquip(p, D); } G.answerRaidDefense('give');
    T.ok('nobody arms for a raid you pay off', q.every(p => p.stashed.length === 1)); }

  T.section('what the dead had');
  ({ o, go } = set());
  const all = () => o.roster.flatMap(p => (p.things ? p.things.items.concat(p.things.stashed) : [])).sort().join();
  for (const p of o.roster) G.neighbourThings(o, p);
  const before = all();
  G.raidDeadThings(o, go, [go[0].id]);
  T.ok('goes home on somebody who lived', go[3].things.items.includes('machete') || go[2].things.items.includes('machete') || go[1].things.items.includes('machete'), JSON.stringify(go.map(p => p.things)));
  T.ok('moved, not copied and not lost', all() === before);
  T.ok('and is off the dead', !go[0].things.items.length);
  T.ok('it goes to the one it helps most', go[3].things.items.includes('machete'), JSON.stringify(go[3].things));
  ({ o, go } = set()); G.raidDeadThings(o, go, go.map(p => p.id));
  T.ok('nobody left alive carries nothing home', !go.some(p => p.things.items.length) && !o.roster.some(p => !go.includes(p) && p.things && p.things.items.includes('machete')));
  ({ o, go } = set()); { const pr = G.state.pendingRaidDefense; G._raidSettle(pr, o, G._raidFoes(pr, o), { dead: [], wounded: [], fled: [], theirDead: 1, theirFled: 3, theirKnelt: 0, fallenFoes: [go[0].id], standing: 0, left: 4 }); }
  T.ok('a raid that is settled does this by itself', go[3].things.items.includes('machete') && !go[0].things.items.length);

  T.section('one of them joins Haven');
  ({ o, go } = set());
  const mig = G.takeMigrant(o.id, go[0].name, { faceId: go[0].id }), nid = 'visjoin_20'; G.state.village.roster.push(nid);
  G.ensureRosterPerson(nid, { name: go[0].name, keepName: true, age: go[0].age }); const came = G.bringTheirThings(nid, mig.face), p = G.vpOf(nid);
  T.ok('with what they owned there', came && p.items.includes('machete') && E.weaponBonusOf(p, D) === mach && E.armorOf(p, D) >= coat, JSON.stringify(p.items));
  T.ok('and their own keepsakes, and no other gear made up for them', p.items.concat(p.stashed).filter(x => def(x.itemId || x.id || x).class !== 'sentimental').sort().join() === 'denim_jacket,machete', p.items.concat(p.stashed).join());
  { const s = set(); o = s.o; const ids = G.takeCaptives(o.id); const c = ids.map(id => G.vpOf(id));
    T.ok('the same for people carried off', ids.length > 0 && c.every(q => q && q.fullPool && q.fullPool.length === q.items.length + q.stashed.length), ids.join()); }
  T.section('and one of Haven\'s goes to them');
  ({ o, go } = set());
  { const vid = G.state.village.roster.find(id => id !== G.villagerId), q = G.vpOf(vid); q.items = ['machete']; q.stashed = ['work_gloves'];
    G.removeVillager(vid, 'left', { dest: o.id }); const at = o.roster[o.roster.length - 1];
    T.ok('taking what they had', at.fromHaven && at.things && at.things.items.join() === 'machete' && at.things.stashed.join() === 'work_gloves', JSON.stringify(at.things)); }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
