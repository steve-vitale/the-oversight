#!/usr/bin/env node
// Loot with a source and a use (ledger C17, w14 2026-12-23): ammunition made
// and shared by Haven's people, foods with a place in the world, armor given
// from a person's card, and two villager habits (taking up a fallen friend's
// gun, showing how a bow is strung) that were behind flags no browser set.
// Every source is checked beside the case where it must NOT happen.
'use strict';
const K = require('./lib.js');
(async () => {
  const G = await K.load({ seed: 82001, narration: true });
  const { ok: _ok, done } = K.reporter('loot-sources');
  const ok = (cond, label) => _ok(label, !!cond);
  const start = () => { K.newRun(G); const s = G.state.scholar, v = G.state.village; s.day = 10;
    const ids = v.roster.filter(id => id !== G.villagerId);
    for (const id of ids) { const p = G.getPerson(id); p.items = []; p.equipped = {}; v.trust[id] = 40; }
    v.workTag = {}; v.ammoCraft = {}; v.weaponCraft = {}; v.arrowCraftCd = {}; (v.skills = v.skills || {});
    s.inventory = []; s.equipped = {};
    const m = G.stashState().materials; Object.assign(m, { stick: 40, stone: 20, fiber: 20 });
    return { s, v, ids, m }; };
  const wear = (o, id) => { const d = G.data.items.find(i => i.id === id); (o.equipped = o.equipped || {}).ranged = { itemId: id, id, name: d.name }; };
  const heard = (fn) => { const say = G.say, out = []; G.say = function (t) { out.push(String(t)); return say.apply(this, arguments); }; try { fn(); } finally { G.say = say; } return out.join('\n'); };

  // --- a sling and an empty pack: the one back from the creek
  let { s, v, ids, m } = start();
  ok(G.playerAtHaven(), 'the bearer is at Haven');
  wear(s, 'sling');
  ok(G.havenAmmoShareDay().length === 0, 'control: nobody passed any stones today, so nobody brings any');
  v.workTag[ids[0]] = { day: 10, task: 'water' };
  let said = heard(() => { const g = G.havenAmmoShareDay(); ok(g.length === 1 && g[0].how === 'stones' && g[0].from === ids[0], 'the one who fetched water brings stones for the sling'); });
  ok(G.ammoCount('stone') === 5, 'five stones are in the pack: ' + G.ammoCount('stone'));
  ok(/stones/.test(said) && /sling/.test(said), 'and it is said: ' + said.slice(0, 90));
  ok(G.havenAmmoShareDay().length === 0, 'control: a pack with stones in it is not topped up');
  ({ s, v, ids, m } = start()); wear(s, 'sling'); v.workTag[ids[0]] = { day: 10, task: 'water' }; v.trust[ids[0]] = -5;
  ok(G.havenAmmoShareDay().length === 0, 'control: someone who cannot stand the bearer brings nothing');
  ({ s, v, ids, m } = start()); v.workTag[ids[0]] = { day: 10, task: 'water' };
  ok(G.havenAmmoShareDay().length === 0, 'control: no sling, no stones');

  // --- a bow and no arrows: whoever has the craft
  ({ s, v, ids, m } = start()); wear(s, 'crude_bow');
  ok(G.havenAmmoShareDay().length === 0 && m.stick === 40, 'control: with nobody who has the craft, no arrows and no wood spent');
  v.ammoCraft[ids[1]] = { arrow: 1 }; v.weaponCraft[ids[1]] = { bow: 1 };
  ok(G.havenAmmoShareDay().length === 0 && m.stick === 40, 'control: someone who has only seen it done does not learn on Haven\'s wood');
  v.ammoCraft[ids[1]] = { arrow: 2 };
  let made = null, days = 0;
  while (!made && days < 4) { const g = G.havenAmmoShareDay(); made = g.find(x => x.mat === 'arrow'); days++; s.day += 3; }
  ok(made && made.from === ids[1] && G.ammoCount('arrow') === 5, `the fletcher makes five arrows for the bearer (after ${days} sitting(s))`);
  ok(m.stick === 40 - 2 * days && m.stone === 20 - days && m.fiber === 20 - days, 'from Haven\'s own pile, at the recipe\'s price');
  // the volley can spend them
  ok(G.spendAmmo('arrow', 1) && G.ammoCount('arrow') === 4, 'the arrows are ammunition the bow can spend');
  ({ s, v, ids, m } = start()); wear(s, 'crude_bow'); v.ammoCraft[ids[1]] = { arrow: 2 }; m.stick = 1;
  ok(G.havenAmmoShareDay().length === 0 && m.stone === 20, 'control: an empty pile makes nothing');

  // --- another villager's empty bow, and who is liked best
  ({ s, v, ids, m } = start()); v.ammoCraft[ids[0]] = { arrow: 2 };
  wear(G.getPerson(ids[1]), 'crude_bow'); wear(s, 'crude_bow');
  v.trust[ids[0]] = 90; let to = null;
  for (let i = 0; i < 4 && !to; i++) { const g = G.havenAmmoShareDay(); to = g[0] && g[0].to; s.day += 3; }
  ok(to === G.villagerId, 'the maker sees to the one they like best first');
  ({ s, v, ids, m } = start()); v.ammoCraft[ids[0]] = { arrow: 2 }; wear(G.getPerson(ids[1]), 'crude_bow'); to = null;
  for (let i = 0; i < 4 && !to; i++) { const g = G.havenAmmoShareDay(); to = g[0] && g[0].to; s.day += 3; }
  ok(to === ids[1] || G.pairAffinity(ids[0], ids[1]) < 0, 'with the bearer supplied, another archer at home is seen to');

  // --- wired: the village's day reaches it
  ({ s, v, ids, m } = start()); wear(s, 'sling'); v.workTag[ids[0]] = { day: 10, task: 'forage' };
  G.villagerBuildDay();
  ok(G.ammoCount('stone') === 5, 'the village\'s own day runs it');

  // --- the foods: each has a place it comes from
  const EV = G.data.earlyVariety || {};
  const text = JSON.stringify(EV);
  const kinds = ((EV.landmarks || {}).kinds) || [];
  const kind = (id) => kinds.find(k => k.id === id) || {};
  const search = (k) => { s.inventory = []; G._lmGive(kind(k).reward, 'Salvage'); return s.inventory.map(i => i.itemId).filter(Boolean); };
  const wreck = search('wreck'), cache = search('cache');
  ok(['trail_mix_bag', 'peanut_butter', 'crowbar'].every(i => wreck.includes(i)), 'a wreck holds a road trip\'s food: ' + wreck.join(', '));
  ok(cache.filter(i => i === 'canned_beans').length === 2 && cache.includes('venison_jerky') && cache.includes('snare_wire'), 'the buried cache is what its text says: ' + cache.join(', '));
  ok(s.inventory.every(i => !(i.kcalEach > 0) || i.spoilDay > s.day), 'and none of it is spoiled');
  for (const id of ['dried_apples', 'hardtack', 'canned_beans', 'peanut_butter', 'trail_mix_bag', 'venison_jerky']) {
    const e = G.marketDeliveryEntry(id);
    ok(e && e.safe === true && e.kcalEach > 0 && e.kg > 0, `${id} arrives as good food with a weight (${e.kcalEach} kcal, ${e.kg} kg)`);
  }
  const trader = (EV.wayfarers && EV.wayfarers.archetypes || []).find(a => a.id === 'pack_trader') || {};
  for (const want of ['hardtack', 'dried_apples', 'arrow']) {
    const o = (trader.offers || []).find(x => x.item === want);
    ok(!!o, `the pack trader carries ${want}`); if (!o) continue;
    ({ s, v, ids, m } = start()); m.wood = 40; v.pantry = [{ name: 'Dried beans', kcalEach: 300, units: 20, spoilDay: 400, safe: true, edible: true }];
    const wf = { id: 'wf_t', arch: 'pack_trader', people: [{ id: 'x1', name: 'Road Person' }], offer: o, day: 10, leavesDay: 11 };
    G.wayfarerState().active = [wf];
    const before = G._wfWood();
    G.wayfarerChoose(wf.id, 'trade');
    const got = s.inventory.find(i => i.itemId === want);
    ok(got && got.units === o.units, `trading for it puts ${o.units} ${want} in the pack`);
    if (o.giveWood) ok(G._wfWood() === before - o.giveWood, `and costs ${o.giveWood} logs`);
  }

  // --- armor from the person's card
  ({ s, v, ids, m } = start());
  const armor = G.data.items.find(i => i.armor && !i.weapon && i.class !== 'relic');
  ok(!G.havenPersonActs(ids[0]).some(a => a.id === 'giftarmor'), 'control: no armor in the pack, no such row on the card');
  s.inventory = [{ itemId: armor.id, name: armor.name, units: 1, kg: 1, kcalEach: 0 }];
  const act = G.havenPersonActs(ids[0]).find(a => a.id === 'giftarmor');
  ok(act && act.opts.length === 1 && act.opts[0].label === armor.name, 'the card offers the piece in the pack: ' + armor.name);
  const r = G.havenPersonDo(ids[0], 'giftarmor', String(act.opts[0].id));
  const p = G.getPerson(ids[0]);
  ok(r.ok && !s.inventory.some(i => i.itemId === armor.id) && (p.items.some(i => (i.itemId || i) === armor.id) || Object.values(p.equipped).some(e => e && (e.itemId || e.id) === armor.id)), 'and it becomes theirs');

  // The choice says whether they would wear it, by the same fitting the gift
  // runs, and the line after is a sentence (w14 2026-12-24).
  {
    const sayer = (fn) => { const o = G.say, out = []; G.say = function (t) { out.push(String(t)); return o.apply(this, arguments); }; try { fn(); } finally { G.say = o; } return out.join(' | '); };
    const A = G.data.items.filter(i => i.armor && !i.weapon && i.class !== 'relic' && globalThis.Scattering.equipment.slotForItem(i) === 'torso').sort((a, b) => a.armor.protection - b.armor.protection);
    const poor = A[0], good = A[A.length - 1], q = G.getPerson(ids[1]);
    const row = (d) => { s.inventory = [{ itemId: d.id, name: d.name, units: 1, kg: 1, kcalEach: 0 }]; return G.havenPersonActs(ids[1]).find(a => a.id === 'giftarmor').opts[0]; };
    q.items = []; q.equipped = {};
    const before = JSON.stringify([q.items, q.equipped]);
    ok(row(poor).sub === 'Theirs to keep' && JSON.stringify([q.items, q.equipped]) === before, 'someone with nothing on would wear it, and looking changes nothing');
    let line = sayer(() => G.havenPersonDo(ids[1], 'giftarmor', '0'));
    ok(/ on there and then\. (It fits|They fit)\./.test(line) && !/[.!?] [a-z]/.test(line), 'they put it on, said in a sentence', line);
    row(good); G.havenPersonDo(ids[1], 'giftarmor', '0');
    ok(/wear better already/.test(row(poor).sub), 'control: someone in better is said to be, before you give it away', row(poor).sub);
    line = sayer(() => G.havenPersonDo(ids[1], 'giftarmor', '0'));
    ok(/ away with their things\./.test(line), 'and then it goes in with their things', line);
  }

  // --- the two habits are on in play
  ok(G._rearmCellsOn() === true, 'villagers take up a fallen friend\'s gun in play');
  process.env.REARM_CELLS = '0'; ok(G._rearmCellsOn() === false, 'control: a measurement can still turn it off'); delete process.env.REARM_CELLS;
  ({ s, v, ids, m } = start());
  const dead = { id: 'c1', villagerId: 'gone', name: 'Gone', node: { x: v.px != null ? v.px : 4, y: v.py != null ? v.py : 4 }, items: [{ itemId: 'searcaster', units: 1 }, { itemId: 'fusion_cell', units: 2 }] };
  const oc = G.corpses, op = G.corpseIsPerson; G.corpses = () => [dead]; G.corpseIsPerson = () => true;
  let took; try { took = G.villagerRearmHavenSweep(); } finally { G.corpses = oc; G.corpseIsPerson = op; }
  ok(took.length === 1 && took[0].gun && took[0].cells === 2, 'someone at Haven takes up the gun and its cells');
  ({ s, v, ids, m } = start()); v.weaponCraft = { [ids[0]]: { bow: 1 } };
  G.getPerson(ids[1]).items = [{ itemId: 'hunting_spear', units: 1 }];
  G.villagerWeaponCraftDay();
  ok(((v.weaponCraft || {})[ids[1]] || {}).bow === 1, 'one who knows the bow shows a spear-holder how it is strung');
  process.env.BOWKNOW = '0';
  ({ s, v, ids, m } = start()); v.weaponCraft = { [ids[0]]: { bow: 1 } }; G.getPerson(ids[1]).items = [{ itemId: 'hunting_spear', units: 1 }];
  G.villagerWeaponCraftDay(); delete process.env.BOWKNOW;
  ok(!(((v.weaponCraft || {})[ids[1]] || {}).bow), 'control: with it off nobody is shown');
  done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
