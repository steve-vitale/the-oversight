#!/usr/bin/env node
// Held places (ledger C10; Steve 2026-12-16: "Some places need to basically
// be unlocked by defeating monsters, then replaced by the usual probability
// of spawn on that place. This allows scouting  or intel mechanics to have a
// real use. And just because you find a monster at a place doesn't mean
// there aren't ways to stealth around it, but sometimes you alert it to your
// presence and it aggro a you.").
// Proves on the real engine (heldPlaces.js):
//   placement: seeded, fitted to the ground (kind's tile types), holders from
//     the monster data (territorial, early waves, distinct), off Haven and
//     other havens, and the same on a second call;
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

let pass = 0, fail = 0;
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
    console.log(`\n${pass} passed, ${fail} failed`);
    process.exit(fail ? 1 : 0);
  }

  // ---------- placement ----------
  const C = G.data.earlyVariety.held;
  const places = G.heldEnsure();
  ok('places are made from the data count', places.length >= C.count[0] && places.length <= C.count[1], places.length);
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
    if (!md || md.behavior !== 'territorial' || (md.wave || 1) > C.waves[1]) { fit = false; why += ` ${p.id} holder ${p.holder.id}`; }
    if ((G.state.otherVillages || []).some(v => v.x === p.x && v.y === p.y)) { fit = false; why += ` ${p.id} on a haven`; }
    if (seenHolders.has(p.holder.id)) { fit = false; why += ` ${p.id} repeats ${p.holder.id}`; }
    seenHolders.add(p.holder.id);
    if (!(p.prize.left > 0) || p.cleared) { fit = false; why += ` ${p.id} not held`; }
  }
  ok('each place fits its ground, distance and holder (territorial, early wave, distinct, off havens)', fit, why);
  ok('at rest no holder is a world monster (no wandering, no raids)', holdersOnMap(G).length === 0);

  // ---------- nothing shows until known ----------
  ok('unknown: heldKnown is empty for every place', places.every(p => !G.heldKnown(p.x, p.y)));
  ok('unknown: no map marks', G.heldMapMarks().length === 0);
  for (let y = 0; y < G.map.tiles.length; y++) for (let x = 0; x < G.map.tiles[0].length; x++) G.markSeen(x, y, 'shared', 'test');
  ok('unknown: the dawn offers no held ground', !(G.journeyKinds() || []).some(k => k.plans.some(pl => pl.target && pl.target.held)));

  // Order: a place whose holder does not see you arrive is the creeping
  // place (A); another for scouting first (B); a third for villagers (V).
  // ---------- scouting the next stop ----------
  const B = places[1];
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
  if (!A) { console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); }
  const mA = holdersOnMap(G).find(m => m.holds === A.id);
  ok('arriving puts the holder on its ground', !!mA && mA.tx === A.x && mA.ty === A.y && mA.id === A.holder.id);
  ok('arriving learns it (seen)', (G.heldKnown(A.x, A.y) || {}).how === 'seen');
  const acts = G.heldHereActions();
  const creep = acts.find(x => x.id === 'creep'), fightA = acts.find(x => x.id === 'fight');
  ok('the place offers creep in and fight for it, each priced', creep && fightA && /Creep in for/.test(creep.label) && /Fight it for/.test(fightA.label) && creep.why && fightA.why, JSON.stringify(acts));
  ok('an unknown kind of beast is priced honestly ("It may hear you")', creep.priced || creep.why === 'It may hear you', creep.why);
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
    ok('slipping away unseen can still alert it (the same senses)', lv && lv.caught && G.inCombat() && G.state.held.log.slips === slip0 + 1 && G.state.held.log.slipAlerts === al0 + 1, JSON.stringify(lv));
    if (G.inCombat()) {
      const pf = G.tbFighter('p'), mf0 = G.tbfight.fighters.find(f => f.kind === 'monster');
      const dd = pf && mf0 ? G.fighterDistTo(mf0, pf.mx, pf.my) : 99;
      ok('heard slipping away: it crosses its ground to you', dd <= 1, `dist ${dd}`);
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
  let says = captureSays(G);
  const r1 = firstDraw(0.999, () => G.heldAct(A.id, 'creep'));
  says.restore();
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
  says = captureSays(G);
  const r2 = firstDraw(0, () => G.heldAct(A.id, 'creep'));
  says.restore();
  ok('heard: it comes for you through the ordinary fight (startCombat)', r2 && r2.alerted && G.inCombat() && G.tbfight.fighters.some(f => f.kind === 'monster' && ((f.mdef && f.mdef.id) || f.monsterId || f.id) === A.holder.id), JSON.stringify(r2));
  ok('heard: it says so', says.some(l => /hears you, and comes for you/.test(l)), says.join(' | '));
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
  // Ordinary ground after: no holder comes back; the place's own spawn roll runs.
  stepOff(G, A);
  stepOnto(G, A.x, A.y);
  ok('cleared: no holder comes back on arrival', holdersOnMap(G).length === 0);
  if (G.inCombat()) G.tbEnd('fled');
  for (const m of G.worldMonsters().filter(m => m.tx === A.x && m.ty === A.y)) G.removeWorldMonster(m);
  let spawned = false;
  for (let i = 0; i < 30 && !spawned; i++) {
    withRandom(0.0001, () => { try { hush(() => G.checkEncounter()); } catch (e) { console.log('checkEncounter', e.message); } });
    spawned = G.worldMonsters().some(m => m.tx === A.x && m.ty === A.y && !m.holds) || G.inCombat();
    if (G.inCombat()) G.tbEnd('fled');
  }
  ok('cleared: the ordinary spawn roll runs on it (a wild monster can turn up there)', spawned);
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
    ok('the holder is not left roaming after', holdersOnMap(G).length === 0);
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
    C.havenTry = 1; C.havenReach = 20;
    Hp.holder.hp = 1;
    for (let i = 0; i < 3 && !Hp.cleared; i++) hush(() => G.endDay());
    ok('another haven goes after held ground near it (a real fight)', (G.state.held.log.havenTries || 0) > 0);
    ok('and can clear it', Hp.cleared && Hp.cleared.how === 'haven', JSON.stringify(Hp.cleared));
    const ru = (G.state.scholar.rumors || []).find(r => r && r.heldId === Hp.id);
    ok('the word comes as a rumour', !!ru);
    for (let i = 0; i < 4 && (G.heldKnown(Hp.x, Hp.y) || {}).how !== 'neighbour'; i++) hush(() => G.endDay());
    const kh = G.heldKnown(Hp.x, Hp.y);
    ok('a delivered rumour is known (neighbour)', kh && kh.how === 'neighbour' && kh.state === 'clear', JSON.stringify(kh));
  } else ok('a held place and another haven for the haven test', false, `${!!Hp} ${hv.length}`);

  // ---------- the report and the off switch ----------
  const rep = G.heldReport();
  ok('the report counts places, clears and who cleared', rep.places === places.length && rep.cleared >= 2 && rep.by.you >= 1);
  const off = spawnSync(process.execPath, [__filename, String(seed), '--off'], { encoding: 'utf8' });
  const offOk = off.status === 0;
  ok('with no held data everything passes through (--off run)', offOk, (off.stdout || '').split('\n').filter(l => /FAIL/.test(l)).join(' | ') + (off.stderr || '').slice(0, 300));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
