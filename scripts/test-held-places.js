#!/usr/bin/env node
// Held places (ledger C10; Steve 2026-12-16: "Some places need to basically
// be unlocked by defeating monsters, then replaced by the usual probability
// of spawn on that place. This allows scouting  or intel mechanics to have a
// real use. And just because you find a monster at a place doesn't mean
// there aren't ways to stealth around it, but sometimes you alert it to your
// presence and it aggro a you.").
// Proves on the real engine (heldPlaces.js):
//   placement: seeded, fitted to the ground (kind's tile types), holders from
//     the monster data (territorial, wave 1 at the start, distinct), off
//     Haven and other havens, and the same on a second call;
//   holders scale with the world's wave: each wave unlockedWave opens adds
//     its own cohort of held places with that wave's residents, once, never
//     under your feet and unknown until learned;
//   the fight choice says what you can tell before it starts (who is with
//     you, whether you know how it fights);
//   at rest a holder is no world monster (no wandering, no raids, no cap);
//   nothing shows until known (heldKnown, map marks, journeys), then scouting
//     the next stop learns it and the dawn offers the way there;
//   arriving puts the holder on its ground; it never wanders off it, and
//     leaving rests it again with its wounds;
//   creeping in is a real roll against its senses: heard -> the ordinary
//     fight (startCombat) with the holder; unheard -> part of the prize as
//     real pack items, said honestly (unknown plants are handfuls, not kcal);
//   slipping past while unseen rolls the same senses;
//   fleeing puts it back wounded; winning clears it ("yours to take"), the
//     take gives the rest, and the place is ordinary ground after (no holder,
//     the ordinary spawn roll runs there);
//   villagers on held ground fight the holder through the world's own tick,
//     can clear it, and tell it at the fire;
//   another haven near it can clear it (a real fieldFight) and the word
//     reaches you as a rumour;
//   with no "held" data the whole system passes through (run with --off in a
//     second process: one harness per process).
// Usage: node scripts/test-held-places.js [seed]
const path = require('path');
const { spawnSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
const { captureSays } = require(path.join(ROOT, 'scripts', 'godpath', 'lib.js'));

let pass = 0, fail = 0, skip = 0;
// A scene this world cannot stage (no other haven was generated in it) is
// skipped out loud, never passed; the default seed must stage every scene.
function skipped(name, why) { skip++; console.log('skip - ' + name + ' :: ' + why); }
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}
const OFF = process.argv.includes('--off');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 7;
function withRandom(v, fn) { const r = Math.random; Math.random = () => v; try { return fn(); } finally { Math.random = r; } }
// The held roll is the first draw of a creep or a slip; everything after it
// (the fight it starts) draws from the seeded stream as in play.
function firstDraw(v, fn) { const r = Math.random; let used = false; Math.random = function () { if (used) return r(); used = true; return v; }; try { return fn(); } finally { Math.random = r; } }
const holdersOnMap = (G) => G.worldMonsters().filter(m => m && m.holds);
// quietLog is async (it restores console.log a microtask later); these
// steps are synchronous, so hush them synchronously.
function hush(fn) { const o = console.log; console.log = () => {}; try { return fn(); } finally { console.log = o; } }

// Prepared scene: stand on a walkable neighbour of (x,y), then step onto it
// with the real travelTo (the arrival pipeline runs as in play).
function stepOnto(G, x, y) {
  if (G.tbfight && !G.tbfight.over) G.tbEnd('fled');
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    const nx = x + dx, ny = y + dy;
    const t = G.tileAt(nx, ny);
    if (!t || (G.isSafeTile && G.isSafeTile(nx, ny))) continue;
    if ((G.state.otherVillages || []).some(v => v.x === nx && v.y === ny)) continue;
    if (G.heldPlaceAt(nx, ny)) continue;
    G.map.px = nx; G.map.py = ny;
    G.state.journey = null;
    hush(() => G.travelTo(x, y));
    if (G.map.px === x && G.map.py === y) return true;
  }
  return false;
}
function stepOff(G, p) {
  if (G.tbfight && !G.tbfight.over) G.tbEnd('fled');
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    const nx = p.x + dx, ny = p.y + dy;
    const t = G.tileAt(nx, ny);
    if (!t || G.heldPlaceAt(nx, ny)) continue;
    hush(() => G.travelTo(nx, ny));
    if (G.map.px === nx && G.map.py === ny) return true;
  }
  return false;
}

(async () => {
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const home = { x: G.map.px, y: G.map.py };

  if (OFF) {
    delete G.data.earlyVariety.held;
    ok('off: no held data places nothing', G.heldEnsure().length === 0 && !G.state.held);
    for (let y = 0; y < G.map.tiles.length; y++) for (let x = 0; x < G.map.tiles[0].length; x++) G.markSeen(x, y, 'shared', 'test');
    const n = home.x + 1 <= 8 ? { x: home.x + 1, y: home.y } : { x: home.x - 1, y: home.y };
    hush(() => G.travelTo(n.x, n.y));
    ok('off: travel learns nothing and plans nothing held', !G.state.held && !(G.journeyKinds() || []).some(k => k.plans.some(pl => pl.target && pl.target.held)));
    ok('off: no choices drawn', (G.heldHereActions() || []).length === 0 && G.heldMapMarks().length === 0);
    console.log(`\n${pass} passed, ${fail} failed${skip ? `, ${skip} skipped` : ''}`);
    process.exit(fail ? 1 : 0);
  }

  // ---------- placement ----------
  const C = G.data.earlyVariety.held;
  const places = G.heldEnsure();
  ok('the start places only the wave-1 cohort, by the data count', places.length >= C.cohorts['1'][0] && places.length <= C.cohorts['1'][1] && places.every(p => p.cohort === 1), places.length);
  const again = G.heldEnsure();
  ok('placement is stable (same places on the next call)', again === places || JSON.stringify(again.map(p => p.id)) === JSON.stringify(places.map(p => p.id)));
  let fit = true, why = '';
  const seenHolders = new Set();
  for (const p of places) {
    const kind = C.kinds.find(k => k.id === p.kind);
    const t = G.tileAt(p.x, p.y);
    const d = Math.abs(p.x - home.x) + Math.abs(p.y - home.y);
    const md = G.data.monsters.find(m => m.id === p.holder.id);
    if (!kind || !t || kind.types.indexOf(t.type) < 0) { fit = false; why += ` ${p.id} tile ${t && t.type}`; }
    if (d < C.minDist || d > C.maxDist) { fit = false; why += ` ${p.id} dist ${d}`; }
    if (!md || md.behavior !== 'territorial' || (md.wave || 1) !== 1) { fit = false; why += ` ${p.id} holder ${p.holder.id}`; }
    if ((G.state.otherVillages || []).some(v => v.x === p.x && v.y === p.y)) { fit = false; why += ` ${p.id} on a haven`; }
    if (seenHolders.has(p.holder.id)) { fit = false; why += ` ${p.id} repeats ${p.holder.id}`; }
    seenHolders.add(p.holder.id);
    if (!(p.prize.left > 0) || p.cleared) { fit = false; why += ` ${p.id} not held`; }
  }
  ok('each place fits its ground, distance and holder (territorial, wave 1, distinct, off havens)', fit, why);
  ok('at rest no holder is a world monster (no wandering, no raids)', holdersOnMap(G).length === 0);

  // ---------- later waves bring their own held ground ----------
  // (Opened here so the scenes below have held ground of several waves.)
  {
    const H = G.state.held;
    const n0 = places.length;
    const ids0 = places.map(p => p.id);
    const uw = G.unlockedWave;
    G.unlockedWave = () => 3;
    try {
      G.heldEnsure();
      ok('a wave opens on its own day, not mid-day', places.length === n0 && G.heldEnsure().length === n0);
      G.state.scholar.day += 1;
      const now = G.heldEnsure();
      const fresh = now.filter(p => ids0.indexOf(p.id) < 0);
      const w2 = fresh.filter(p => p.cohort === 2), w3 = fresh.filter(p => p.cohort === 3);
      const want2 = C.cohorts['2'][0], want3 = C.cohorts['3'][0];
      let wfit = true, wwhy = '';
      for (const p of fresh) {
        const md = G.data.monsters.find(m => m.id === p.holder.id);
        const d = Math.abs(p.x - home.x) + Math.abs(p.y - home.y);
        const reach = Math.min(C.reachMax, C.maxDist + C.reachPerWave * (p.cohort - 1));
        if (!md || (md.wave || 1) !== p.cohort || md.behavior !== 'territorial') { wfit = false; wwhy += ` ${p.id} holder ${p.holder.id} w${md && md.wave}`; }
        if (d < C.minDist || d > reach) { wfit = false; wwhy += ` ${p.id} dist ${d}`; }
        if (p.x === G.map.px && p.y === G.map.py) { wfit = false; wwhy += ` ${p.id} underfoot`; }
        if (!(p.prize.left > 0) || p.cleared) { wfit = false; wwhy += ` ${p.id} not held`; }
      }
      ok('waves 2 and 3 each add their own cohort of held places', w2.length >= want2 && w3.length >= want3 && fresh.length === w2.length + w3.length, `${w2.length}+${w3.length} of ${fresh.length}`);
      ok('a cohort is held by its own wave\'s residents, within its reach, never underfoot', wfit, wwhy);
      ok('new held ground is unknown until learned', fresh.every(p => !G.heldKnown(p.x, p.y)));
      ok('new holders rest off the map', fresh.every(p => !holdersOnMap(G).some(m => m.holds === p.id)));
      const n1 = now.length;
      G.state.scholar.day += 1;
      ok('a wave\'s cohort comes once', G.heldEnsure().length === n1);
      delete H.cohorts;
      G.unlockedWave = () => 2;
      G.state.scholar.day += 1;
      ok('a save from before cohorts (waves 1-2 from the start) gains no second wave-2 cohort', G.heldEnsure().length === n1 && H.cohorts[1] && H.cohorts[2]);
    } finally { G.unlockedWave = uw; }
  }

  // ---------- the dawn keeps its ordinary ways ----------
  // Held ground is a choice beside the day's ordinary ways, never all of
  // them: with every held place known, each kind gains at most one held way
  // (the nearest), the ordinary ways it had stay on offer behind it, and a
  // way the day offers that ends on known held ground is marked held.
  {
    const I = G.state.held.intel, saved = JSON.parse(JSON.stringify(I));
    for (const k of Object.keys(I)) delete I[k];
    const open = places.filter(p => !p.cleared);
    // Prepared: the held places and the ground around them known, so there
    // is a way to each; the rest of the map stays as it was (explore's own
    // ways are the unexplored ones).
    const hidden = [];
    for (const p of open) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const t = G.tileAt(p.x + dx, p.y + dy);
      if (t && !t.revealed) { hidden.push(t); t.revealed = true; }
    }
    const at = (pl) => pl.target.x + ',' + pl.target.y;
    const kindsNow = () => (G.journeyKinds() || []).map(k => ({ id: k.id, plans: (k.plans || []).filter(pl => pl && pl.target) }));
    const before = kindsNow();
    for (const p of open) I[p.id] = { state: 'held', mid: p.holder.id, how: 'told', who: null, day: G.state.scholar.day, x: p.x, y: p.y };
    const after = kindsNow();
    const info = JSON.stringify(after.map(k => [k.id, k.plans.map(pl => at(pl) + (pl.target.held ? 'H' : ''))]));
    const addedIn = (id) => { const b = (before.find(k => k.id === id) || { plans: [] }).plans.map(at); return (after.find(k => k.id === id) || { plans: [] }).plans.filter(pl => pl.target.held && !b.includes(at(pl))).length; };
    const exB = (before.find(k => k.id === 'explore') || { plans: [] }).plans.map(at);
    const exA = (after.find(k => k.id === 'explore') || { plans: [] }).plans.map(at);
    const addable = open.filter(p => !exB.includes(p.x + ',' + p.y) && G.journeyPlanTo('explore', { x: p.x, y: p.y })).length;
    ok('several held places with a way to them (the scene)', addable >= 2, `${addable} ${info}`);
    ok('the dawn adds one held way to a kind, not all of them', after.every(k => addedIn(k.id) <= 1) && addedIn('explore') === 1, info);
    ok('and keeps the ordinary ways it had', exB.length >= 1 && exB.filter(t => exA.includes(t)).length >= Math.min(exB.length, 2), JSON.stringify(exB) + ' ' + info);
    // Prepared: a held place stands where the day already offers a way.
    const way = (before.find(k => k.id === 'forage') || { plans: [] }).plans.find(pl => !open.some(p => p.x === pl.target.x && p.y === pl.target.y));
    const P0 = open[0], px = P0.x, py = P0.y;
    if (way) {
      P0.x = way.target.x; P0.y = way.target.y;
      I[P0.id] = Object.assign({}, I[P0.id], { x: P0.x, y: P0.y });
      const fw = (kindsNow().find(k => k.id === 'forage') || { plans: [] }).plans.find(pl => at(pl) === at(way));
      ok('a way the day offers that ends on known held ground is marked held', !!(fw && fw.target.held === P0.id && /, held$/.test(fw.target.spot || '')), JSON.stringify(fw && fw.target));
      P0.x = px; P0.y = py;
    } else ok('a forage way for the marking scene', false, info);
    for (const k of Object.keys(I)) delete I[k];
    Object.assign(I, saved);
    for (const t of hidden) t.revealed = false;
  }

  // ---------- nothing shows until known ----------
  ok('unknown: heldKnown is empty for every place', places.every(p => !G.heldKnown(p.x, p.y)));
  ok('unknown: no map marks', G.heldMapMarks().length === 0);
  for (let y = 0; y < G.map.tiles.length; y++) for (let x = 0; x < G.map.tiles[0].length; x++) G.markSeen(x, y, 'shared', 'test');
  ok('unknown: the dawn offers no held ground', !(G.journeyKinds() || []).some(k => k.plans.some(pl => pl.target && pl.target.held)));

  // Order: a place whose holder does not see you arrive is the creeping
  // place (A); another for scouting first (B); a third for villagers (V).
  // ---------- scouting the next stop ----------
  // B: held ground the dawn can route to from Haven (no blocked crossing).
  const B = places.slice(1).find(p => G.journeyPlanTo && G.journeyPlanTo('explore', { x: p.x, y: p.y })) || places[1];
  let scouted = null;
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    const nx = B.x + dx, ny = B.y + dy;
    if (!G.tileAt(nx, ny) || G.heldPlaceAt(nx, ny) || (G.isSafeTile && G.isSafeTile(nx, ny))) continue;
    if (!stepOnto(G, nx, ny)) continue;
    if (G.inCombat()) G.tbEnd('fled');
    G.state.journey = { kind: 'explore', path: [{ x: B.x, y: B.y }], at: 0, target: { x: B.x, y: B.y } };
    const a = (G.heldHereActions() || []).find(x => x.id === 'scout');
    if (!a) { G.state.journey = null; continue; }
    const k0 = G.state.scholar.kcal;
    const says = captureSays(G);
    scouted = G.heldAct('scout', 'scout');
    says.restore();
    ok('scouting is offered for the next stop, priced as a while', /^Scout /.test(a.label) && /a while/.test(a.why), a.label + ' / ' + a.why);
    ok('scouting finds the holder and says what holds it', scouted && scouted.ok && scouted.state === 'held' && says.some(l => /Something holds it/.test(l)), JSON.stringify(scouted));
    ok('scouting costs food', G.state.scholar.kcal < k0);
    G.state.journey = null;
    break;
  }
  ok('scouting ran', !!scouted);
  const kb = G.heldKnown(B.x, B.y);
  ok('scouted: known as held, by scouting', kb && kb.state === 'held' && kb.how === 'scouted' && kb.mid === B.holder.id, JSON.stringify(kb));
  ok('scouted: a route passing it says so; a route ending there leaves it to the destination line', /^Held on the way/.test(G.heldRouteNote({ path: [{ x: B.x, y: B.y }, { x: home.x, y: home.y }], target: { x: home.x, y: home.y } })) && G.heldRouteNote({ path: [{ x: B.x, y: B.y }], target: { x: B.x, y: B.y } }) === '');
  ok('scouted: the map marks it', G.heldMapMarks().some(m => m.x === B.x && m.y === B.y && m.state === 'held'));
  stepOnto(G, home.x === 0 ? 1 : home.x - 1, home.y);
  ok('scouted: the dawn offers the way to it', (G.journeyKinds() || []).some(k => k.plans.some(pl => pl.target && pl.target.held === B.id)));
  ok('scouted ground never shows on a place nobody has looked at', places.filter(p => p !== B).every(p => !G.heldKnown(p.x, p.y)));

  // ---------- arriving: the holder on its ground ----------
  let A = null;
  for (const p of places) {
    if (p === B) continue;
    if (!stepOnto(G, p.x, p.y)) continue;
    if (G.inCombat()) { G.tbEnd('fled'); }
    let sd = G.standoffRead();
    // Seen on arrival: get out of its sight first (the standoff's own cover).
    for (let i = 0; i < 3 && sd && !G.inCombat() && !(sd.aware === 'unaware' || sd.aware === 'lost'); i++) {
      if (!(sd.moves || []).some(mv => mv.id === 'cover')) break;
      hush(() => G.standoffMove('cover'));
      sd = G.standoffRead();
    }
    if (G.inCombat()) G.tbEnd('fled');
    const creep = (G.heldHereActions() || []).find(x => x.id === 'creep');
    if (sd && creep && creep.ok) { A = p; break; }
    stepOff(G, p);
  }
  ok('a held place whose holder has not seen you arrive', !!A);
  if (!A) { console.log(`\n${pass} passed, ${fail} failed${skip ? `, ${skip} skipped` : ''}`); process.exit(1); }
  const mA = holdersOnMap(G).find(m => m.holds === A.id);
  ok('arriving puts the holder on its ground', !!mA && mA.tx === A.x && mA.ty === A.y && mA.id === A.holder.id);
  ok('arriving learns it (seen)', (G.heldKnown(A.x, A.y) || {}).how === 'seen');
  const acts = G.heldHereActions();
  const creep = acts.find(x => x.id === 'creep'), fightA = acts.find(x => x.id === 'fight');
  // Short enough for one line at 390 wide (round 5: a sighting card on the
  // same arrival pushed the two-line choices 6px past an 844 screen); the
  // browser pilot browser-fit.js measures the lines themselves.
  ok('the place offers creep in and fight for it, each priced', creep && fightA && creep.label === 'Creep in for it' && fightA.label === 'Strike first' && creep.why && fightA.why, JSON.stringify(acts));
  {
    // Staged: the same holder in plain sight of you, curious (it watches).
    const pm = G.playerMonster(), st0 = pm.stance, cs0 = G.canSee;
    pm.stance = 'curious'; G.canSee = () => true;
    let seenActs = [], aw = null;
    try { aw = (G.standoffRead() || {}).aware; seenActs = G.heldHereActions() || []; } finally { pm.stance = st0; G.canSee = cs0; }
    const sc = seenActs.find(x => x.id === 'creep'), sf = seenActs.find(x => x.id === 'fight');
    ok('seen: creep in says it sees you (hide first), and the fight is no first strike', aw === 'watching' && sc && sf && !sc.ok && sc.why === 'It sees you · hide first' && sf.label === 'Fight for it' && sf.ok, aw + ' ' + JSON.stringify(seenActs));
  }
  ok('an unknown kind of beast is priced honestly ("It may hear you")', creep.priced || creep.why === 'It may hear you', creep.why);
  const od = fightA.odds || {};
  ok('the fight says what you can tell first: who is with you and whether you know how it fights', typeof od.allies === 'number' && typeof od.knows === 'boolean' && typeof od.combat === 'number' && (od.allies ? fightA.why.indexOf(od.allies + ' with you') === 0 : /^alone\b/.test(fightA.why)) && (od.knows === / · you know it$/.test(fightA.why)), fightA.why + ' ' + JSON.stringify(od));
  {
    // A wild one that wandered onto the held ground, first on the tile
    // (holdout 73158 on 18abe05c3: "[held] actions TypeError ... reading
    // 'p'"): the place's own choices are still priced against its holder.
    const wild = (G.data.monsters || []).find(d => !d.titan && d.id !== mA.id && !(G.isTitan && G.isTitan(d.id)));
    const wm = { id: wild.id, tx: A.x, ty: A.y, wave: 1, mx: 8, my: 8, hp: 10, maxHp: 10, stance: 'grazing', lostSight: 0 };
    G.worldMonsters().unshift(wm);
    const wn = [], cw = console.warn; console.warn = (...a) => { wn.push(a.join(' ')); };
    let wa = [], aw = null;
    try { aw = G.heldAlert('creep'); wa = G.heldHereActions() || []; } finally { console.warn = cw; G.worldMonsters().splice(G.worldMonsters().indexOf(wm), 1); }
    const wc = wa.find(x => x.id === 'creep');
    ok('a wanderer first on held ground: the creep is still priced against the holder, with no warning', G.playerMonster() === mA && wc && typeof wc.alert === 'number' && wc.alert > 0 && aw && aw.p === wc.alert && !wn.some(w => /\[held\]/.test(w)), JSON.stringify({ wc, aw, wn: wn.slice(0, 2) }));
  }
  const tx = mA.tx, ty = mA.ty;
  for (let i = 0; i < 4; i++) G.wanderWorldMonsters();
  ok('the holder never wanders off its ground', mA.tx === tx && mA.ty === ty && G.worldMonsters().indexOf(mA) >= 0);
  const cap0 = G.worldMonsterCap();
  // The leaving choice says its price (the slip).
  const go = G.standoffGoPlan();
  ok('leaving unseen is priced (it may hear you slip away)', go && /hear you/i.test(go.why || ''), go && go.why);

  // ---------- slipping past (unseen, on arrival) ----------
  {
    const slip0 = G.state.held.log.slips, al0 = G.state.held.log.slipAlerts;
    const lv = firstDraw(0, () => G.standoffTryLeave());
    ok('slipping away unseen can still alert it (the same senses)', lv && lv.caught && G.inCombat() && G.state.held.log.slips === slip0 + 1 && G.state.held.log.slipAlerts === al0 + 1, JSON.stringify(lv) + ' ' + A.holder.id + ' over=' + !!(G.tbfight && G.tbfight.over) + ' log=' + (G.log || []).slice(-3).map(l => l.text || l).join(' | '));
    if (G.inCombat()) {
      const pf = G.tbFighter('p'), mf0 = G.tbfight.fighters.find(f => f.kind === 'monster');
      const dd = pf && mf0 ? G.fighterDistTo(mf0, pf.mx, pf.my) : 99;
      ok('heard slipping away: it crosses its ground to you', dd <= 1, `dist ${dd} ${mf0 && (mf0.mdef || {}).id} size ${mf0 && (mf0.size || (mf0.mdef || {}).size)} at ${mf0 && [mf0.mx, mf0.my]} you ${pf && [pf.mx, pf.my]}`);
      G.tbEnd('fled');
    }
    // Back another time: it has settled; creep from where it cannot see you.
    stepOff(G, A);
    stepOnto(G, A.x, A.y);
    if (G.inCombat()) G.tbEnd('fled');
    let sd = G.standoffRead();
    for (let i = 0; i < 3 && sd && !(sd.aware === 'unaware' || sd.aware === 'lost'); i++) {
      if (!(sd.moves || []).some(mv => mv.id === 'cover')) break;
      hush(() => G.standoffMove('cover'));
      if (G.inCombat()) G.tbEnd('fled');
      sd = G.standoffRead();
    }
    ok('back on its ground, unseen again', !!sd && (sd.aware === 'unaware' || sd.aware === 'lost'), sd && sd.aware);
  }

  // ---------- creeping in: unheard ----------
  const inv0 = G.state.scholar.inventory.length;
  const left0 = A.prize.left;
  // LATE-WAR DEED (Steve 2026-12-19, "Yes, deeds count"): prepared, the
  // holder is a wave-4 thing, so taking from it unseen is a late-war creep.
  const wave0 = A.holder.wave;
  A.holder.wave = 4;
  G.state.lateWar = null;
  let says = captureSays(G);
  const r1 = firstDraw(0.999, () => G.heldAct(A.id, 'creep'));
  says.restore();
  const lwCreeps = () => ((G.state.lateWar || {}).deeds || []).filter(d => d.deed === 'creep');
  ok('late war: creeping a wave-4 held place unseen is a creep deed for the bearer', lwCreeps().length === 1 && lwCreeps()[0].who === G.villagerId && lwCreeps()[0].wave === 4, JSON.stringify(G.state.lateWar));
  ok('creeping unheard takes part of the prize as real pack items', r1 && r1.ok && !r1.alerted && G.state.scholar.inventory.length > inv0 && A.prize.left < left0 && A.prize.left > 0, JSON.stringify(r1));
  ok('the creep is counted', G.state.held.log.creeps === 1 && G.state.held.log.creepKcal > 0);
  const got = G.state.scholar.inventory.slice(inv0);
  const unknownFood = got.some(it => it && !(it.kcalEach > 0));
  const said = says.join(' ');
  ok('what it says is what you can tell (no kcal for food you cannot read)', unknownFood ? !/kcal/.test(said) : /kcal|fish|kg|,/.test(said), said);
  const lore = G.placeYield ? G.placeYield(A.x, A.y) : null;
  ok('the place remembers what it gave (placeLore)', !!(lore && lore.best), JSON.stringify(lore && lore.best));
  ok('the holder is still there, untouched', holdersOnMap(G).some(m => m.holds === A.id) && !A.cleared);

  // ---------- creeping in: heard -> the ordinary fight ----------
  // Out of its sight first, as the arrival did (the standoff's own cover).
  for (let i = 0, sd = G.standoffRead(); i < 3 && sd && !G.inCombat() && !(sd.aware === 'unaware' || sd.aware === 'lost'); i++, sd = G.standoffRead()) {
    if (!(sd.moves || []).some(mv => mv.id === 'cover')) break;
    hush(() => G.standoffMove('cover'));
  }
  if (G.inCombat()) G.tbEnd('fled');
  says = captureSays(G);
  G.state.lateWar = null; // so the control is not hidden by the same-day dedupe
  const r2 = firstDraw(0, () => G.heldAct(A.id, 'creep'));
  says.restore();
  ok('heard: it comes for you through the ordinary fight (startCombat)', r2 && r2.alerted && G.inCombat() && G.tbfight.fighters.some(f => f.kind === 'monster' && ((f.mdef && f.mdef.id) || f.monsterId || f.id) === A.holder.id), JSON.stringify(r2));
  ok('heard: it says so', says.some(l => /hears you, and comes for you/.test(l)), says.join(' | '));
  ok('late war control: a heard creep is no deed', lwCreeps().length === 0, JSON.stringify(G.state.lateWar));
  A.holder.wave = wave0;
  {
    const pf = G.tbFighter('p'), mf2 = G.tbfight.fighters.find(f => f.kind === 'monster');
    const dd = pf && mf2 ? G.fighterDistTo(mf2, pf.mx, pf.my) : 99;
    ok('heard creeping in: you are at its side when it turns', dd <= 1, `dist ${dd}`);
  }
  ok('the fight holds its place (worldOrigin)', G.tbfight.worldOrigin && G.tbfight.worldOrigin.holds === A.id);
  // ---------- fleeing: back on its ground, wounded ----------
  const mf = G.tbfight.fighters.find(f => f.kind === 'monster');
  mf.hp = Math.max(1, Math.round(mf.hp * 0.6));
  const hpWounded = mf.hp;
  G.tbEnd('fled');
  const back = holdersOnMap(G).find(m => m.holds === A.id);
  ok('fled: the holder is back on its ground, not cleared', !!back && !A.cleared);
  ok('fled: it keeps its wounds', A.holder.hp <= hpWounded + 1 && A.holder.hp < A.holder.maxHp, `${A.holder.hp} / ${A.holder.maxHp}`);
  ok('the roaming cap leaves room for the holder', G.worldMonsterCap() === cap0);

  // ---------- leaving rests it ----------
  stepOff(G, A);
  ok('leaving: the holder rests (no world monster off its ground)', holdersOnMap(G).length === 0);

  // ---------- winning clears it; the take; ordinary ground ----------
  stepOnto(G, A.x, A.y);
  if (!G.inCombat()) G.heldAct(A.id, 'fight');
  ok('fight for it starts the ordinary fight', G.inCombat());
  {
    const pf = G.tbFighter('p'), mf2 = G.tbfight.fighters.find(f => f.kind === 'monster');
    const dd = pf && mf2 ? G.fighterDistTo(mf2, pf.mx, pf.my) : 99;
    ok('the fight opens at its side (you went to it), not across the clearing', dd <= 1, `dist ${dd}`);
  }
  for (const f of G.tbfight.fighters) if (f.kind === 'monster') { f.hp = 0; f.alive = false; }
  says = captureSays(G);
  try { G.tbEndCheck(); } catch (e) { console.log('tbEndCheck', e.message); }
  if (G.tbfight && !G.tbfight.over) G.tbEnd('won');
  says.restore();
  ok('won: the place is cleared, by you', A.cleared && A.cleared.how === 'you', JSON.stringify(A.cleared));
  ok('won: "yours to take now"', says.some(l => /yours to take now/.test(l)), says.join(' | '));
  ok('won: known as open again', (G.heldKnown(A.x, A.y) || {}).state === 'clear');
  const tk = (G.heldHereActions() || []).find(x => x.id === 'take');
  ok('the take is offered, priced as a while', tk && tk.ok && /a while/.test(tk.why), JSON.stringify(tk));
  const inv1 = G.state.scholar.inventory.length;
  const r3 = G.heldAct(A.id, 'take');
  ok('the take gives the rest of the prize', r3 && r3.ok && r3.kcal > 0 && G.state.scholar.inventory.length > inv1 && A.prize.left === 0, JSON.stringify(r3));
  ok('taken: nothing more to take until it grows back', !(G.heldHereActions() || []).some(x => x.id === 'take'));
  // Ordinary ground after: no holder comes back; wild monsters reach it as anywhere.
  stepOff(G, A);
  stepOnto(G, A.x, A.y);
  ok('cleared: no holder comes back on arrival', !holdersOnMap(G).some(m => m.holds === A.id));
  if (G.inCombat()) G.tbEnd('fled');
  for (const m of G.worldMonsters().filter(m => m.tx === A.x && m.ty === A.y)) G.removeWorldMonster(m);
  // Design change 2026-12-17 (dice census): nothing spawns from nowhere on
  // entry; a wild monster on the next ground over that hears you comes. So
  // the ordinary ground is proved by its cause: a hungry pack next door, and
  // you noisy.
  let spawned = false;
  {
    const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: A.x + dx, y: A.y + dy })).find(p => G.map.tiles[p.y] && G.map.tiles[p.y][p.x] && !G.isSafeTile(p.x, p.y) && !(G.heldAt && G.heldAt(p.x, p.y)));
    const wolf = (G.data.monsters || []).find(m => m.id === 'hushwolf');
    if (nb && wolf) { const w = G.spawnWorldMonster(wolf, nb.x, nb.y); if (w) w.stance = 'hungry'; }
    G.state.scholar.noisyUntil = G.state.scholar.day;
  }
  // The world holds still for this step (its wander could carry the pack
  // off before it hears you): the prepared scene is the pack next door.
  const tick0 = G.worldTick; G.worldTick = function () {};
  for (let i = 0; i < 30 && !spawned; i++) {
    withRandom(0.0001, () => { try { hush(() => G.checkEncounter()); } catch (e) { console.log('checkEncounter', e.message); } });
    spawned = G.worldMonsters().some(m => m.tx === A.x && m.ty === A.y && !m.holds) || G.inCombat();
    if (G.inCombat()) G.tbEnd('fled');
  }
  G.worldTick = tick0;
  ok('cleared: ordinary ground (a wild monster next door that hears you comes onto it)', spawned);
  for (const m of G.worldMonsters().filter(m => m.tx === A.x && m.ty === A.y)) G.removeWorldMonster(m);
  // It grows back after its refill days (a stand or a pool).
  const kindA = C.kinds.find(k => k.id === A.kind);
  if (kindA.refillDays > 0) {
    G.state.scholar.day += kindA.refillDays;
    ok('it grows back after its days', (G.heldHereActions() || []).some(x => x.id === 'take'));
    G.state.scholar.day -= kindA.refillDays;
  }

  // ---------- villagers meet held ground ----------
  const V = places.find(p => p !== A && p !== B && !p.cleared) || (B.cleared ? null : B);
  stepOff(G, A);
  hush(() => { G.state.journey = null; });
  G.map.px = home.x; G.map.py = home.y;
  if (V) {
    const v = G.state.village;
    const ids = v.roster.filter(id => id !== G.villagerId).slice(0, 3);
    for (const id of ids) G.npcSetNode(id, V.x, V.y);
    V.holder.hp = Math.min(V.holder.hp, 12); // a worn-down holder: the fight should end
    for (let i = 0; i < 12 && !V.cleared; i++) hush(() => G.villagerMonsterTick());
    ok('villagers on held ground fight the holder through the world tick', V.met > 0, `met ${V.met}`);
    ok('villagers can clear it', V.cleared && V.cleared.how === 'villager', JSON.stringify(V.cleared));
    ok('the holder is not left roaming after', !holdersOnMap(G).some(m => m.holds === V.id));
    const tell = G.state.held.tells.find(t => t.id === V.id);
    ok('they carry it home to tell', !!tell);
    for (const id of ids) G.npcSetNode(id, home.x, home.y);
    for (const id of ids) { if (v.away) delete v.away[id]; }
    const known0 = G.heldKnown(V.x, V.y);
    says = captureSays(G);
    const heard = G.heldHearFire();
    says.restore();
    const kv = G.heldKnown(V.x, V.y);
    ok('at the fire it is told, and known', heard.length > 0 && kv && kv.how === 'told' && kv.state === 'clear' && (!known0 || known0.how !== 'told'), JSON.stringify(kv) + ' ' + says.join(' | '));
  } else ok('a third place for villagers', false);

  // ---------- another haven clears one ----------
  const Hp = places.find(p => !p.cleared);
  const hv = (G.state.otherVillages || []).filter(o => o && o.generated);
  if (Hp && hv.length) {
    // Every haven in reach tries held ground now, met or not (P1 2026-12-29);
    // this scene is about the word from one Haven knows, so the fires Haven
    // has not met sit this one out (prepared scene; their own tries are
    // test-villages-live's), and are put back after.
    const unmet = (G.state.otherVillages || []).filter(o => o && !o.generated && !o.gone);
    unmet.forEach(o => { o.gone = true; });
    C.havenTry = 1; C.havenReach = 20;
    Hp.holder.hp = 1;
    for (let i = 0; i < 3 && !Hp.cleared; i++) hush(() => G.endDay());
    ok('another haven goes after held ground near it (a real fight)', (G.state.held.log.havenTries || 0) > 0);
    ok('and can clear it', Hp.cleared && Hp.cleared.how === 'haven', JSON.stringify(Hp.cleared));
    const ru = (G.state.scholar.rumors || []).find(r => r && r.heldId === Hp.id);
    ok('the word comes as a rumour', !!ru);
    // The wait is about the word, not the body: the bearer is kept fed and
    // watered, and Haven's store stocked, through it (on the merged w9 +
    // garden-revamp-goals tree the word took longer to arrive, and the empty
    // Haven scattered in the wait; prepared scene, no claim changed).
    const feed = () => { const sc = G.state.scholar; sc.kcal = Math.max(sc.kcal || 0, 2000); sc.hydration = Math.max(sc.hydration || 0, 80); sc.health = Math.max(sc.health || 0, 80); sc.energy = Math.max(sc.energy || 0, 70); if (G.pantryKcal() < 20000) G.stockPantry(20000, 'Prepared stores'); };
    for (let i = 0; i < 4 && (G.heldKnown(Hp.x, Hp.y) || {}).how !== 'neighbour'; i++) { feed(); hush(() => G.endDay()); }
    const kh = G.heldKnown(Hp.x, Hp.y);
    ok('a delivered rumour is known (neighbour)', kh && kh.how === 'neighbour' && kh.state === 'clear', JSON.stringify(kh));
    unmet.forEach(o => { delete o.gone; });
  } else if (!Hp) ok('a held place left for the haven test', false);
  else if (seed === 7) ok('the default world has another haven for the haven test', false, `${hv.length}`);
  else skipped('another haven clears one', `seed ${seed} generated no other haven; seed 7 stages it`);

  // ---------- a plant you cannot read is never said in kcal ----------
  {
    const Sp = places.find(p => p.kind === 'stand' && p !== A);
    if (Sp) {
      if (!Sp.cleared) Sp.cleared = { day: G.state.scholar.day, by: 'test', how: 'test' };
      Sp.prize.left = 1; Sp.prize.takenDay = null;
      const pk = G.plantKnown;
      G.plantKnown = () => false;
      try {
        stepOnto(G, Sp.x, Sp.y);
        if (G.inCombat()) G.tbEnd('fled');
        const sx = captureSays(G);
        const rt = G.heldAct(Sp.id, 'take');
        sx.restore();
        const line = sx.join(' ');
        ok('an unread plant is said as what you can tell (no kcal)', rt && rt.ok && !/kcal/.test(line) && /\(\d+ [a-z ]+, /i.test(line), line);
      } finally { G.plantKnown = pk; }
    } else ok('a stand for the unread-plant check', false, places.map(p => p.kind).join(','));
  }

  // ---------- the report and the off switch ----------
  const rep = G.heldReport();
  ok('the report counts places, clears and who cleared', rep.places === places.length && rep.cleared >= 2 && rep.by.you >= 1);
  const off = spawnSync(process.execPath, [__filename, String(seed), '--off'], { encoding: 'utf8' });
  const offOk = off.status === 0;
  ok('with no held data everything passes through (--off run)', offOk, (off.stdout || '').split('\n').filter(l => /FAIL/.test(l)).join(' | ') + (off.stderr || '').slice(0, 300));

  console.log(`\n${pass} passed, ${fail} failed${skip ? `, ${skip} skipped` : ''}`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
