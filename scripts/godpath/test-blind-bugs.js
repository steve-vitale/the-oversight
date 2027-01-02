'use strict';
// Bugs from the blind study of the tile day (22 players, screen only,
// 2027-01-02; D:/owtmp/fun/blind/VERDICTS.md). Each section is one bug:
//  A  the stores line and "Haven eats about N a day more than its people
//     bring in" read one measured draw: what the stores really lost, the
//     bearer's own transfers put back (the old count missed work food,
//     which reaches the pantry on trips and duties, so it read ~22,600 a
//     day while the stores fell ~8,600).
//  C  Haven's count never drops without a word (six players: 12 to 11/10
//     on stepping into the hall, nothing said): a leaver who goes while the
//     bearer is out is told when the bearer comes home, as Haven knows it;
//     the home line's count keeps the dead the bearer has not heard of.
//  E  the fire's haul says what came home today (p22: 45 unknown shoots
//     carried in, "You brought nothing home today"): the day's haul is read
//     before the door unloads it, every trip home today counted.
//  F  Head home under a monster's eye is never a way home that only repeats
//     the refusal (p20: "The walk stops: watched.", pressed again, nothing):
//     the way out is the engine's walk to the edge, then the leg.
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

  // ---- C: who went while you were out is said when you come home.
  {
    K.newRun(G);
    const v3 = G.state.village, s3 = G.state.scholar;
    const others = () => (v3.roster || []).filter(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
    const count0 = G.havenHeadcount();
    // Out: one step off Haven's tile, by the game's own travel.
    if (s3.insideHaven) G.exitBuilding();
    const hx = v3.px ?? 4, hy = v3.py ?? 4;
    const tgt = (G.travelTargets() || []).find(t => !(t.x === hx && t.y === hy));
    T.ok('fixture: a tile to walk to from Haven', !!tgt);
    G.travelTo(tgt.x, tgt.y);
    T.ok('fixture: the bearer is off Haven\'s tile', !G.bearerOnHavenTile(), JSON.stringify([G.map.px, G.map.py]));
    // One of Haven's walks out for good (membership.js leaverLands, the end of objPick LEAVE's walk-out).
    const vid = others()[0], nm = G.displayName(vid);
    G.log = [];
    G.leaverLands(vid);
    const saidOut = G.log.map(String).filter(l => l.includes(nm));
    T.ok('C: out on the land, the bearer does not hear a leaving at Haven as it happens, and their journal does not have it', saidOut.length === 0, saidOut.join(' | '));
    const rec = (v3.departed || []).filter(r => r.vid === vid).pop();
    T.ok('C: the leaving is held for the bearer, marked as gone while they were out', rec && rec.away && !rec.told, JSON.stringify(rec));
    T.ok('C: the count is Haven\'s truth: one fewer', G.havenHeadcount() === count0 - 1, G.havenHeadcount() + ' vs ' + count0);
    // Home: the arrival says who went and how, as its last line.
    G.log = [];
    G.travelTo(hx, hy);
    const last = String(G.log[G.log.length - 1] || '');
    T.ok('C: coming home, the arrival\'s last line says who went while you were out, and how', last.indexOf('While you were out: ' + nm + ' ') === 0 && /left Haven/.test(last), last);
    T.ok('C: it is said once', rec.told === 'home', String(rec.told));
    G.log = [];
    if (!s3.insideHaven) G.enterBuilding();
    const hall = G.log.map(String);
    T.ok('C: stepping into the hall at once, the hall\'s line carries it (the one on screen), and it is not said a third time', hall.length && hall[hall.length - 1].indexOf('You step into the Haven hall. While you were out: ' + nm) === 0 && hall.filter(l => l.includes('While you were out')).length === 1, hall.join(' | '));
    // At Haven when someone goes: said then, and not again.
    const vid2 = others()[0], nm2 = G.displayName(vid2);
    G.log = [];
    G.leaverLands(vid2);
    const saidHome = G.log.map(String).filter(l => l.includes(nm2));
    const rec2 = (v3.departed || []).filter(r => r.vid === vid2).pop();
    T.ok('C: at Haven, a leaving is said as it happens', saidHome.length === 1 && /doesn't come back/.test(saidHome[0]) && rec2 && !rec2.away, saidHome.join(' | ') + ' ' + JSON.stringify(rec2));
    G.log = [];
    G.exitBuilding(); G.enterBuilding();
    T.ok('C: a leaving said at Haven is not said again at the door', !G.log.map(String).some(l => l.includes(nm2) && /While you were out/.test(l)), G.log.join(' | '));
    // The dead the bearer has not heard of still count.
    const vid3 = others()[0], p3 = G.getPerson(vid3);
    const c1 = G.havenHeadcount();
    p3.dead = true;
    v3.deathNews = v3.deathNews || {}; v3.deathNews[vid3] = { vid: vid3, day: s3.day, bearer: false, heard: false }; // fixture: a death out on the land, word not home yet
    T.ok('C: the dead the bearer has not heard of are still counted', G.havenHeadcount() === c1, G.havenHeadcount() + ' vs ' + c1);
    v3.deathNews[vid3].bearer = true;
    T.ok('C: once the bearer knows, the count drops', G.havenHeadcount() === c1 - 1, G.havenHeadcount() + ' vs ' + c1);
    // The failing control: the old count (the living on the roster) drops at once.
    v3.deathNews[vid3].bearer = false;
    const oldCount = (v3.roster || []).filter(id => { const p = G.getPerson(id); return !(p && (p.dead || p.departed)); }).length;
    T.ok('C (control): the roster\'s living count would show the unheard death', oldCount === c1 - 1, oldCount + ' vs ' + c1);
    delete v3.deathNews[vid3]; p3.dead = false;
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

  // ---- F: a watched way home walks to the edge first, then goes.
  {
    K.newRun(G);
    const s4 = G.state.scholar;
    if (s4.insideHaven) G.exitBuilding();
    const home = { x: G.map.px, y: G.map.py };
    let away = null;
    for (const [dx, dy] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) {
      const t = G.tileAt(home.x + dx, home.y + dy);
      if (t && !(G.isSafeTile && G.isSafeTile(home.x + dx, home.y + dy))) { away = { x: home.x + dx, y: home.y + dy }; break; }
    }
    G.travelTo(away.x, away.y);
    T.ok('fixture: stood on a place off Haven', !!away && G.map.px === away.x && G.map.py === away.y);
    G.state.village.positions = {}; // fixture: nobody else on this board, so the monster watches you
    const detail = G.genDetail(G.map.px, G.map.py);
    const open = (x, y) => x >= 0 && y >= 0 && x <= 8 && y <= 8 && !G.cellProps(detail[y] && detail[y][x]).blocks;
    const cells = [];
    for (let y = 0; y <= 8; y++) for (let x = 0; x <= 8; x++) if (open(x, y)) cells.push([x, y]);
    const d = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
    const edge = (p) => p[0] === 0 || p[1] === 0 || p[0] === 8 || p[1] === 8;
    const clear = () => { let m; while ((m = G.playerMonster())) G.removeWorldMonster(m); };
    const place = (M, P) => { clear(); G.spawnWorldMonster({ id: 'gallowdeer' }, G.map.px, G.map.py, { mx: M[0], my: M[1], stance: 'territorial', warned: true }); s4.mx = P[0]; s4.my = P[1]; };
    // A spot mid-board the deer watches, with the engine's walk to an edge
    // out of its reach (the place's own trees decide; the engine is asked).
    let lane = null;
    for (const M of cells) { if (lane) break; for (const P of cells) {
      if (edge(P) || d(M, P) < 3 || !G.canSee(M[0], M[1], P[0], P[1])) continue;
      place(M, P);
      const gp = G.standoffGoPlan();
      if (G.standoffLeave().kind === 'blocked' && gp.kind === 'walk' && /edge/.test(gp.why)) { lane = [M, P]; break; }
    } }
    T.ok('fixture: a watched spot mid-board with a walk to the edge', !!lane);
    if (lane) {
      const plan = { kind: 'home', target: home, path: [home], legs: 1 };
      // Control: the leg alone refuses, and pressing again refuses again.
      place(lane[0], lane[1]);
      G.journeyStart(plan);
      const r1 = G.journeyLeg(), r2 = G.journeyLeg();
      T.ok('F control: watched mid-board, the leg alone is refused every time (the dead Head home)', r1 && r1.interrupted === 'watched' && r2 && r2.interrupted === 'watched' && G.map.px === away.x, JSON.stringify([r1, r2]));
      // The way out: the walk to the edge, then the leg.
      const said = [], realSay = G.say;
      G.say = function (t, ...rest) { said.push(String(t)); return realSay.call(this, t, ...rest); };
      let out, r3;
      try {
        out = G.standoffGoOut();
        r3 = (out.ok && !G.inCombat()) ? G.journeyLeg() : null;
      } finally { G.say = realSay; }
      const stoppedHonestly = !out.ok && ['seen', 'fight', 'blocked'].includes(out.stop);
      T.ok('F: going out walks real steps to the edge (or stops, said, when it turns on you)', (out.ok && out.kind === 'walk' && edge([s4.mx, s4.my])) || stoppedHonestly, JSON.stringify(out) + ' at ' + s4.mx + ',' + s4.my);
      T.ok('F: from the edge the way home is no longer refused', stoppedHonestly || (r3 && r3.interrupted !== 'watched'), JSON.stringify(r3) + ' said ' + JSON.stringify(said.slice(-3)));
      T.ok('F: no step of it is the bare refusal again', !said.some(t => /^Not with the .* watching you/.test(t)) || stoppedHonestly, JSON.stringify(said));
      // Nobody watching: going out walks nothing and lets the leg go.
      clear();
      const s0 = [s4.mx, s4.my];
      const out0 = G.standoffGoOut();
      T.ok('F: with nothing watching, going out walks nothing', out0.ok && out0.kind === 'clean' && s4.mx === s0[0] && s4.my === s0[1], JSON.stringify(out0));
      if (G.journeyEnd) G.journeyEnd();
    }
    clear();
  }

  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
