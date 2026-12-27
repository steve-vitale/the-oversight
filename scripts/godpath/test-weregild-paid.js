'use strict';
// The price of staying comes out of real food (w16 2026-12-27, the lead's
// decision). Until now a villager's 3000 kcal came from nobody's stores, and
// yours put 3000 in the pantry whatever you had. Haven's food, everybody's
// stores and your pack are added up before and after: a verdict makes none.
// Usage: node scripts/godpath/test-weregild-paid.js [seed]
const K = require('./lib'), T = K.reporter('weregild-paid');

(async () => {
  const G = await K.load({ seed: Number(process.argv[2] || process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village, s = G.state.scholar, me = G.villagerId, hx = v.px ?? 4, hy = v.py ?? 4, bs = G.betrayalState();
  const ids = v.roster.filter(id => id !== me && !(G.vpOf(id) || {}).dead), [a, b] = ids;
  const said = []; { const real = G.say; G.say = function (t) { said.push(String(t)); return real.apply(this, arguments); }; }
  const spoke = re => said.some(x => re.test(x));
  T.eq = (n, x, y) => T.ok(n, x === y, x + ' not ' + y);
  const kc = l => (l || []).reduce((n, i) => n + (i.kcalEach || 0) * (i.units || 0), 0);
  const own = id => kc((v.ownStores || {})[id]), all = () => kc(v.pantry) + kc(s.inventory) + ids.reduce((n, id) => n + own(id), 0);
  const dried = (units, spoilDay) => ({ name: 'Dried greens', kcalEach: 100, units, spoilDay, foodKind: 'plant', foodState: 'preserved', safe: true, edible: true, kg: 0.03 });
  const nuts = (units, o) => Object.assign({ name: 'Trail mix', kcalEach: 250, units, spoilDay: 50, safe: true, edible: true, kg: 0.05 }, o);
  let n = 0;
  const judge = o => {
    v.away = {}; bs.unheard = []; bs.grievances = []; v.pantry = [dried(3, 9)]; v.ownStores = {}; v.ownRemainder = {};
    for (const id of ids) { G.npcSetNode(id, hx, hy); v.trust[id] = 50; }
    G.map.px = hx; G.map.py = hy; s.insideHaven = true; s.exiled = !!o.exiled; s.day = 5; s.kcal = 1800; s.inventory = o.pack || []; G.over = null;
    G.justiceState().amendsCredit = 0; for (const id of Object.keys(o.stores || {})) v.ownStores[id] = o.stores[id];
    const c = { id: 'wp' + (++n), day: 5, status: 'open', charge: 'theft', accuser: ids[2], target: ids[2], accused: o.accused, belief: {}, evidence: [], inconsistencies: [], bribes: [], exposedBribes: [], foundBribes: [], playerRole: 'juror' };
    for (const id of o.out || []) v.away[id] = { nx: hx + 1, ny: hy, purpose: 'forage', role: 'gather', sinceDay: 5, sincePart: 0, duration: 2 }, G.npcSetNode(id, hx + 1, hy);
    bs.cases = [c]; said.length = 0; const total = all(), pantry = kc(v.pantry); G.resolveCase(c.id, 'weregild');
    return { c, made: () => all() - total, got: () => kc(v.pantry) - pantry };
  };

  T.section('a villager');
  { const j = judge({ accused: [a], stores: { [a]: [dried(20, 30), dried(20, 12)] } });
    T.eq('Haven gets the price', j.got(), 3000); T.eq('out of their own store', own(a), 1000); T.eq('and no food is made', j.made(), 0);
    T.ok('the soonest to turn goes first, and keeps its age', v.ownStores[a].length === 1 && v.ownStores[a][0].spoilDay === 30 && v.pantry.some(i => i.spoilDay === 12 && i.units === 20), JSON.stringify(v.pantry));
    T.eq('the pantry count agrees', v.pantryKcal, kc(v.pantry)); T.ok('paid whole, nothing is said to be missing', !spoke(/falls short|no food/), said.join(' | ')); }
  { const j = judge({ accused: [a], stores: { [a]: [dried(8, 30)] } });
    T.eq('less put by: all of it, and no more', j.got(), 800); T.eq('nothing made', j.made(), 0); T.eq('their store is empty', own(a), 0);
    T.ok('and it says it fell short', spoke(/They bring out what they had put by\. It falls short of the price/), said.join(' | ')); }
  { const j = judge({ accused: [a] }); T.eq('nothing put by: Haven gets nothing', j.got(), 0);
    T.ok('and it says so', spoke(/They have no food put by to give/), said.join(' | ')); T.eq('they are still judged', v.trust[a], 30); }

  T.section('two of them');
  { const j = judge({ accused: [a, b], stores: { [a]: [dried(40, 30)], [b]: [dried(5, 30)] } });
    T.eq('one price', j.got(), 3000); T.ok('shared, and whoever has more covers the rest', own(b) === 0 && own(a) === 1500, own(a) + ' ' + own(b)); T.eq('nothing made', j.made(), 0); }
  { const j = judge({ accused: [a, b], out: [b], stores: { [a]: [dried(10, 30)], [b]: [dried(50, 30)] } });
    T.eq('one is out: the one there gives what they have', j.got(), 1000); T.eq('the other store is not touched before they know', own(b), 5000);
    delete v.away[b]; G.npcSetNode(b, hx, hy); said.length = 0; G.mootWordTick();
    T.ok('told, they pay only what was still missing', j.got() === 3000 && own(b) === 3000 && j.made() === 0, j.got() + ' ' + own(b)); T.ok('and it is said to be paid, not short', spoke(/They pay it in the open/) && !spoke(/falls short/), said.join(' | ')); }
  { const j = judge({ accused: [a], out: [a], stores: { [a]: [dried(4, 30)] } }); delete v.away[a]; G.npcSetNode(a, hx, hy); said.length = 0; G.mootWordTick();
    T.ok('told later and short, that is said too', j.got() === 400 && j.made() === 0 && spoke(/It falls short of the price/), said.join(' | ')); }
  { const j = judge({ accused: [a, b], out: [b], stores: { [a]: [dried(40, 30)], [b]: [dried(50, 30)] } }); delete v.away[b]; G.npcSetNode(b, hx, hy); said.length = 0; G.mootWordTick();
    T.ok('all paid before they hear: they owe nothing, and it says it is paid', j.got() === 3000 && own(b) === 5000 && spoke(/there was a price\. It has been paid already/) && !spoke(/They pay it in the open/), said.join(' | ')); }

  T.section('you');
  { const j = judge({ accused: [me], pack: [nuts(20), { name: 'Rope', units: 1, kg: 1 }] });
    T.eq('Haven gets the price', j.got(), 3000); T.eq('out of your pack', kc(s.inventory), 2000); T.eq('nothing made', j.made(), 0);
    T.eq('not out of your belly', s.kcal, 1800); T.ok('the rest of the pack stays', s.inventory.some(i => i.name === 'Rope')); T.eq('amends for the whole of it', G.justiceState().amendsCredit, 30); }
  { const j = judge({ accused: [me], pack: [nuts(4), nuts(9, { name: 'Old meat', spoilDay: 2 }), nuts(9, { name: 'Strange meat', foodKind: 'meat', edible: false }), nuts(1, { name: 'The duck', bonded: true })] });
    T.eq('nobody takes what has turned, what may not be food, or what you are bonded to', j.got(), 1000); T.eq('it is all still yours', s.inventory.length, 3);
    T.ok('and it says you fell short', spoke(/You turn out the food in your pack\. It falls short of the price/), said.join(' | ')); T.eq('amends for what you gave', G.justiceState().amendsCredit, 10); }
  { const j = judge({ accused: [me] }); T.ok('an empty pack: nothing, said, and no amends', j.got() === 0 && spoke(/You have no food on you to give/) && G.justiceState().amendsCredit === 0, said.join(' | ')); }
  { const j = judge({ accused: [me], exiled: true, pack: [nuts(20)] }); T.ok('already sent away, nothing is taken from you out there', j.got() === 0 && kc(s.inventory) === 5000); }
  { const j = judge({ accused: [me, a], pack: [nuts(20)], stores: { [a]: [dried(40, 30)] } }); T.ok('the same share for you as for a villager', kc(s.inventory) === 3500 && own(a) === 2500 && j.made() === 0, kc(s.inventory) + ' ' + own(a)); }

  T.section('an older save');
  { v.ownStores = { [a]: [dried(40, 30)] }; T.eq('a case already paid is not paid again', G.weregildPaid({ weregildDone: true }, [a]).paid, 0); T.eq('their store is whole', own(a), 4000); }
  T.section('no rolls');
  { const real = Math.random; let d = 0; Math.random = () => { d++; return real(); }; G.weregildPaid({}, [a, me]); Math.random = real; T.eq('draws', d, 0); }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
