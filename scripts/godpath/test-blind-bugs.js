'use strict';
// Bugs from the blind study of the tile day (22 players, screen only,
// 2027-01-02; D:/owtmp/fun/blind/VERDICTS.md). Each section is one bug:
//  A  the stores line and "Haven eats about N a day more than its people
//     bring in" read one measured draw: what the stores really lost, the
//     bearer's own transfers put back (the old count missed work food,
//     which reaches the pantry on trips and duties, so it read ~22,600 a
//     day while the stores fell ~8,600).
//  E  the fire's haul says what came home today (p22: 45 unknown shoots
//     carried in, "You brought nothing home today"): the day's haul is read
//     before the door unloads it, every trip home today counted.
// Real engine calls; fixtures set state only and are named.
const K = require('./lib'), T = K.reporter('blind bugs');
const pk = (v) => (v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0);
(async () => {
  const G = await K.load({ seed: 20270102, narration: true });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village;

  // ---- A: one measured draw behind both stores figures.
  {
    T.ok('A: the run starts with a mark on the stores', Number.isFinite(v.pantryMark) && v.pantryMark === pk(v), v.pantryMark + ' vs ' + pk(v));
    // Day 1, the bearer idle: the draw is what the stores lost.
    let before = pk(v);
    G.endDay();
    let after = pk(v), drew = v.burnHistory[v.burnHistory.length - 1];
    const oldCount = Math.max(0, (v.lastEat || 0) - (v.lastGive || 0));
    T.ok('A: an idle day\'s draw is what the stores lost', drew === Math.max(0, before - after), `drew ${drew}, stores ${before} -> ${after}`);
    // The failing control: the old count (meals less what the meal loop saw
    // given) is not what the stores lost, so the test tells the two apart.
    T.ok('A (control): the old meal count differs from the stores\' real loss on this run', Math.abs(oldCount - (before - after)) > 1000, `old ${oldCount}, real ${before - after}`);
    const t1 = G.pantryTrend();
    T.ok('A: after day 1 both figures cover day 1 and agree when the bearer brought nothing', t1 && t1.days === 1 && t1.net === drew && t1.change === after - before, JSON.stringify(t1));
    const nights = G.pantryDaysEstimate();
    T.ok('A: the stores line is the stores over the real draw', drew > 0 ? nights === Math.floor(after / drew) : nights === 999, `${nights} nights, ${after} / ${drew}`);
    // Day 2: the bearer brings food and gives it. Their gift is not Haven's
    // people's, and it does not shrink the draw.
    s.inventory.push({ name: 'Smoked fish', kcalEach: 500, units: 8, kg: 0.15, foodState: 'preserved', foodKind: 'fish', spoilDay: 9999, edible: true, safe: true });
    before = pk(v);
    const idx = s.inventory.length - 1;
    const gave0 = pk(v);
    G.donateToPantry(idx, 8);
    const gift = pk(v) - gave0;
    T.ok('fixture: the gift reached the stores', gift === 4000, String(gift));
    T.ok('A: the bearer\'s gift is counted as theirs', v.bearerPantryNet === 4000, String(v.bearerPantryNet));
    G.endDay();
    after = pk(v); drew = v.burnHistory[v.burnHistory.length - 1];
    T.ok('A: a day with the bearer\'s gift: the draw puts the gift back', drew === Math.max(0, before - after + gift), `drew ${drew}, stores ${before} -> ${after}, gift ${gift}`);
    T.ok('A: the bearer\'s count starts again each day-end', v.bearerPantryNet === 0, String(v.bearerPantryNet));
    // The homecoming haul is the bearer's too (returnToVillage pools all
    // but a day's food).
    {
      s.inventory.push({ name: 'Dried berries', kcalEach: 400, units: 15, kg: 0.1, foodState: 'preserved', foodKind: 'fruit', spoilDay: 9999, edible: true, safe: true });
      const inv0 = s.inventory.reduce((t, i) => t + (i.name === 'Dried berries' ? i.kcalEach * i.units : 0), 0), k0 = pk(v), c0 = v.bearerPantryNet || 0;
      G.returnToVillage();
      const inv1 = s.inventory.reduce((t, i) => t + (i.name === 'Dried berries' ? i.kcalEach * i.units : 0), 0);
      T.ok('A: the homecoming haul pooled is counted as the bearer\'s', inv0 - inv1 > 0 && (v.bearerPantryNet || 0) - c0 === inv0 - inv1 && pk(v) - k0 === inv0 - inv1, `pooled ${inv0 - inv1}, count ${(v.bearerPantryNet || 0) - c0}, stores +${pk(v) - k0}`);
    }
    // A take into the pack is the bearer's too.
    const row = (v.pantry || []).findIndex(i => (i.kcalEach || 0) > 0 && !(G.isSpoiled && G.isSpoiled(i)));
    if (row >= 0) {
      const k0 = pk(v), c0 = v.bearerPantryNet || 0;
      G.takeFromPantry(row);
      const took = k0 - pk(v);
      T.ok('A: a take into the pack is the bearer\'s, not Haven eating', took > 0 && (v.bearerPantryNet || 0) - c0 === -took, `took ${took}, count ${(v.bearerPantryNet || 0) - c0}`);
    }
    const w = G.pantryTrendText(), t2 = G.pantryTrend();
    const f = (n) => { const a = Math.abs(n), k = Math.pow(10, Math.max(0, Math.floor(Math.log10(a || 1)) - 1)); return (Math.round(a / k) * k).toLocaleString('en-US'); };
    T.ok('A: the words say the measured draw, the one the stores line divides by', t2.net > 0 ? w.includes('Haven eats about ' + f(t2.net) + ' kcal') && Math.round(G.pantryNetBurn()) === t2.net : /bring in what Haven eats/.test(w), w + ' | ' + G.pantryNetBurn());
    // An old save with no mark: its first day falls back, then it measures.
    delete v.pantryMark; v.pantryHist = [];
    G.endDay();
    T.ok('A: an old save\'s first day has a mark after it', Number.isFinite(v.pantryMark), String(v.pantryMark));
  }

  // ---- E: the fire's haul is what came home today.
  {
    const G2 = G; K.newRun(G2); // one harness a process: a new run on the same game
    const s2 = G2.state.scholar;
    if (s2.insideHaven) G2.exitBuilding();
    const shoot = (G2.data.plants || []).find(p => p.form === 'shoots') || (G2.data.plants || [])[0];
    const base = G2.packSnapshot();
    G2.addUnknownToLump(shoot, 45, s2.day || 1);
    s2.inventory.push({ name: 'Smoked fish', kcalEach: 500, units: 10, kg: 0.15, foodState: 'preserved', foodKind: 'fish', spoilDay: 9999, edible: true, safe: true });
    const carried = G2.packSnapshot();
    G2.returnToVillage();
    const after = G2.packSnapshot();
    const h = G2.haulToday();
    const row = (list, re) => (list || []).find(r => re.test(r.name));
    T.ok('E: the shoots carried home are in the day\'s haul', row(h.brought, /shoots/) && row(h.brought, /shoots/).units === 45 && row(h.brought, /shoots/).what === 'unknown', JSON.stringify(h.brought));
    T.ok('E: the known food carried home is in it, with its kcal', row(h.brought, /fish/i) && row(h.brought, /fish/i).kcal === 5000, JSON.stringify(h.brought));
    T.ok('E: the shoots went on the counter, and the haul says so', row(h.counter, /shoots/) && row(h.counter, /shoots/).units === 45 && !row(after, /shoots/), JSON.stringify(h.counter));
    const fishLeft = (row(after, /fish/i) || { units: 0 }).units;
    T.ok('E: the food past a day\'s keep went in the stores, and the haul says so', fishLeft < 10 && row(h.stores, /fish/i) && row(h.stores, /fish/i).units === 10 - fishLeft, JSON.stringify(h.stores) + ' left ' + fishLeft);
    // The failing control: the old fire set the pack left with against the
    // pack drawn outside after the door had unloaded it.
    T.ok('E (control): the pack after the door no longer shows the shoots, so the old reading said nothing came home', !G2.haulBetween(base, after).some(r => /shoots/.test(r.name)) && G2.haulBetween(base, carried).some(r => /shoots/.test(r.name)), JSON.stringify(G2.haulBetween(base, after)));
    // A second trip the same day: out the door, a carcass, home again.
    G2.enterBuilding();
    // In the hall, food taken from the stores into the pack goes out the
    // door with you: carried out, not brought home.
    const vv2 = G2.state.village, pr = (vv2.pantry || []).findIndex(i => (i.kcalEach || 0) > 0 && !(G2.isSpoiled && G2.isSpoiled(i)));
    let tookName = null;
    if (pr >= 0) { const before = G2.packSnapshot(); G2.takeFromPantry(pr); const got = G2.haulBetween(before, G2.packSnapshot()); tookName = got.length ? got[0].name : null; }
    T.ok('fixture: a take from the stores in the hall', !!tookName, String(tookName));
    G2.exitBuilding();
    s2.inventory.push({ name: 'deer carcass', foodState: 'carcass', foodKind: 'meat', kcalEach: 30000, units: 1, kg: 40, edible: false, spoilDay: (s2.day || 1) + 2 });
    G2.returnToVillage();
    const h2 = G2.haulToday();
    T.ok('E: a second trip home the same day adds to the haul; the first stays', row(h2.brought, /shoots/) && row(h2.brought, /shoots/).units === 45 && h2.brought.some(r => r.what === 'carcass'), JSON.stringify(h2.brought));
    T.ok('E: what you carry out the door is not haul (a take from the stores, the food kept from the first trip)', (!tookName || !h2.brought.some(r => r.name === tookName && !row(h.brought, new RegExp('^' + tookName.replace(/[^\w ]/g, '.') + '$')))) && (!row(h2.brought, /fish/i) || row(h2.brought, /fish/i).units === 10), JSON.stringify(h2.brought) + ' took ' + tookName);
    G2.enterBuilding();
    const h3 = G2.haulToday();
    T.ok('E: stepping into the hall after the door adds nothing twice', JSON.stringify(h3.brought) === JSON.stringify(h2.brought), JSON.stringify(h3.brought));
    // The next day starts a new haul.
    s2.day = (s2.day || 1) + 1;
    T.ok('E: a new day starts a new haul', G2.haulToday().brought.length === 0);
  }

  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
