// test-haven-gate-restore.js: running in through Haven's gate ends the
// chase, not the monster (src/js/game.js tbBarrierExit, tbEnd,
// havenGateRestore; w8 2026-12-25, the lead's order). The fault it guards
// (ship set 1a83c54f23 and 73d77a9159): an ordinary monster that chased the
// bearer into Haven was marked fled and deleted from the world, while the
// screen said "The wild goes quiet".
//
//   1. a fight at Haven, out one square and back in: the monster is put
//      back beside Haven (never on the Haven tile), the same object, with
//      its wounds
//   2. met beside Haven, run straight in: back on its own square, wounded
//   3. met two squares out, in to Haven: back where the fight began
//   4. its square taken: the nearest free square, never Haven, never twice
//   5. a lingering raider is unchanged (the treeline, as before)
//   6. a titan piece is unchanged (worldOrigin restore)
//   7. a hostile person: no monster is invented or put back
//   8. run home and out again: the next fight starts from the wounds (no
//      heal), across a save and Continue between the fights
//   9. the words: "still out there" when it is; "the wild goes quiet" only
//      when nothing chased
//  10. the cap thins unhurt wanderers nobody has met first; a wounded or
//      met one only when nothing else is left (order only; same cap)
//  11. nothing thins in view: a monster within the ground you can see stays
//      until you are out of sight of it
//  12. the step out past monsters put back at the gate: that one step is
//      quiet; the next step near one meets it as usual
//
// Run: node scripts/godpath/test-haven-gate-restore.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-haven-gate-restore');
(async () => {
  const G = await K.load({ seed: 7, narration: true });
  const ID = 'buffering';
  let lines = [];
  function fresh() {
    K.newRun(G);
    if (G.tbfight && !G.tbfight.over) G.tbEnd('fled');
    G.tbfight = null; G.state.journey = null; G.state.worldMonsters = [];
    lines = [];
  }
  const S0 = G.say; G.say = function (t) { lines.push(String(t)); return S0.apply(this, arguments); };
  function place(at, extra) {
    G.map.px = at[0]; G.map.py = at[1];
    const w = Object.assign({ id: ID, tx: at[0], ty: at[1], hp: 200, maxHp: 200, mx: 4, my: 5 }, extra || {});
    G.state.worldMonsters.push(w); G.syncMonsterAlias && G.syncMonsterAlias();
    return w;
  }
  function start() { G.startCombat(ID); return G.tbfight; }
  function push(dx, dy) {
    const f = G.tbfight; if (!f || f.over) return;
    const p = G.tbFighter('p'); p.mx = dx < 0 ? 0 : dx > 0 ? G.tbGridMax() : p.mx; p.my = dy < 0 ? 0 : dy > 0 ? G.tbGridMax() : p.my; p.moveLeft = 3;
    if (f.order) { f.turn = f.order.indexOf('p'); f.idx = f.order.indexOf('p'); }
    G.tbBarrierExit(dx, dy);
  }
  const wound = (f, hp) => { const m = f.fighters.find(x => x.kind === 'monster'); m.hp = hp; return m; };
  const inWorld = () => G.state.worldMonsters.filter(m => m.id === ID);
  const hx = () => (G.state.village || {}).px ?? 4, hy = () => (G.state.village || {}).py ?? 4;

  T.section('1. a fight at Haven, out and back in');
  fresh(); let w = place([hx(), hy()]); let f = start(); wound(f, 120); push(-1, 0); push(1, 0);
  let wm = inWorld();
  T.ok('the fight ends with the bearer inside Haven', f.over && f.result === 'fled' && G.map.px === hx(), { over: f.over, r: f.result, px: G.map.px });
  T.ok('one monster is back in the world, the same object', wm.length === 1 && wm[0] === w, wm);
  T.ok('with its wounds (120 of 200)', wm[0] && wm[0].hp === 120, wm[0]);
  T.ok('never on the Haven tile: beside it', wm[0] && !(wm[0].tx === hx() && wm[0].ty === hy()) && Math.max(Math.abs(wm[0].tx - hx()), Math.abs(wm[0].ty - hy())) === 1, wm[0]);
  T.ok('the words say it is still out there, just outside the gate', lines.some(t => /is still out there, just outside the gate/.test(t)) && !lines.some(t => /The wild goes quiet/.test(t)), lines.slice(-3));

  T.section('2. met beside Haven, run straight in');
  fresh(); w = place([hx() - 1, hy()]); f = start(); wound(f, 90); push(1, 0);
  wm = inWorld();
  T.ok('back on its own square, wounded', wm.length === 1 && wm[0] === w && wm[0].tx === hx() - 1 && wm[0].ty === hy() && wm[0].hp === 90, wm);
  T.ok('the words: just outside the gate (its square is beside Haven)', lines.some(t => /is still out there, just outside the gate/.test(t)), lines.filter(t => /BARRIER/.test(t)));

  T.section('3. met two squares out, in to Haven');
  fresh(); w = place([hx() - 2, hy()]); f = start(); wound(f, 150); push(1, 0); push(1, 0);
  wm = inWorld();
  T.ok('the bearer is inside Haven', G.map.px === hx() && f.over, { px: G.map.px, over: f.over });
  T.ok('the monster is back where the fight began, wounded', wm.length === 1 && wm[0].tx === hx() - 2 && wm[0].ty === hy() && wm[0].hp === 150, wm);
  T.ok('the words: back where the fight began', lines.some(t => /is still out there, back where the fight began/.test(t)), lines.filter(t => /BARRIER/.test(t)));

  T.section('4. its square taken: the nearest free square, once');
  fresh(); w = place([hx() - 1, hy()]); f = start(); wound(f, 80);
  const other = { id: 'whisperling', tx: hx() - 1, ty: hy(), hp: 30, maxHp: 30 }; G.state.worldMonsters.push(other);
  push(1, 0);
  wm = inWorld();
  T.ok('put on a free square one step from where the fight began, not Haven', wm.length === 1 && wm[0] === w && !(wm[0].tx === hx() && wm[0].ty === hy()) && !(wm[0].tx === other.tx && wm[0].ty === other.ty) && Math.max(Math.abs(wm[0].tx - other.tx), Math.abs(wm[0].ty - other.ty)) === 1, wm);
  G.tbEnd && G.tbEnd('fled');
  T.ok('a second end of the same fight does not put it back twice', inWorld().length === 1 && G.havenGateRestore(f) === null, inWorld());
  const f2 = { enteredHaven: true, fightOrigin: { o: w, tx: w.tx, ty: w.ty }, fighters: [] };
  T.ok('another fight holding the same monster, already back, does not add it again', G.havenGateRestore(f2) === null && inWorld().length === 1, inWorld().length);

  T.section('5. a lingering raider is unchanged');
  fresh(); w = place([hx(), hy()], { lingering: true }); f = start(); push(-1, 0); push(1, 0);
  wm = inWorld();
  T.ok('it holds the treeline as before (on Haven, lingering)', wm.length === 1 && wm[0].lingering && wm[0].tx === hx() && wm[0].ty === hy(), wm);
  T.ok('and the lingerer has no gate origin', !f.fightOrigin, f.fightOrigin);

  T.section('6. a titan piece is unchanged');
  fresh(); w = place([hx() - 1, hy()], { titan: true }); f = start();
  T.ok('a titan piece keeps its own restore (worldOrigin), not the gate\'s', f && f.worldOrigin === w && !f.fightOrigin, { wo: !!(f && f.worldOrigin), fo: !!(f && f.fightOrigin) });
  G.tbEnd('fled');
  T.ok('fled: the titan piece is back once', G.state.worldMonsters.filter(m => m === w).length === 1, G.state.worldMonsters.length);

  T.section('7. a hostile person: nothing invented');
  fresh(); G.map.px = hx() - 1; G.map.py = hy();
  let hf = null;
  try { G.startCombat(ID); hf = G.tbfight; } catch (e) { hf = null; }
  if (hf) { hf.fighters.forEach(x => { if (x.kind === 'monster') { x.kind = 'hostile'; } }); }
  push(1, 0);
  T.ok('no tile monster lifted, none put back: the world stays empty', inWorld().length === 0 && !(hf && hf.fightOrigin), { wm: inWorld(), fo: hf && hf.fightOrigin });

  T.section('8. home and out again: the wounds stay, across a save and Continue');
  fresh(); w = place([hx() - 1, hy()]); f = start(); wound(f, 70); push(1, 0);
  G.save();
  T.ok('saved with the monster back outside', inWorld().length === 1 && inWorld()[0].hp === 70, inWorld());
  G.load(G.state.runKey);
  wm = inWorld();
  T.ok('after Continue it is still there, wounded and marked to keep its wounds', wm.length === 1 && wm[0].hp === 70 && wm[0].keptWounds, wm);
  G.map.px = wm[0].tx; G.map.py = wm[0].ty; f = start();
  const m2 = f && f.fighters.find(x => x.kind === 'monster');
  T.ok('the next fight starts from its wounds (70), not a fresh body', m2 && m2.hp === 70, m2 && { hp: m2.hp, max: m2.maxHp });
  // Mid-fight save: a flee in through the gate after Continue still puts it back.
  f.fighters.find(x => x.kind === 'monster').hp = 40;
  G.save(); G.load(G.state.runKey); f = G.tbfight;
  T.ok('a saved fight keeps where it began', f && f.fightOrigin && f.fightOrigin.tx === hx() - 1, f && f.fightOrigin);
  push(1, 0);
  wm = inWorld();
  T.ok('run in after Continue: back outside with 40, once', wm.length === 1 && wm[0].hp === 40 && wm[0].tx === hx() - 1, wm);

  T.section('9. the wild goes quiet only when nothing chased');
  fresh(); place([hx() - 1, hy()]); f = start();
  f.fighters.filter(x => x.kind === 'monster').forEach(x => { x.alive = false; x.hp = 0; });
  f.fighters.find(x => x.kind === 'monster').alive = true; f.fighters.find(x => x.kind === 'monster').hp = 0;
  T.ok('a monster at 0 hp is not reported as still out there', G.havenGateBack(f) === null);
  T.section('10. the cap thins unhurt strangers first');
  const capWas = G.worldMonsterCap, nodeWas = G.npcNode;
  G.npcNode = () => null;
  fresh(); G.map.px = hx(); G.map.py = hy();
  const far = [[0, 0], [8, 0], [0, 8], [8, 8]].filter(([x, y]) => Math.abs(x - hx()) + Math.abs(y - hy()) > 2);
  const mk = (at, extra) => { const o = Object.assign({ id: 'whisperling', tx: at[0], ty: at[1], hp: 30, maxHp: 30 }, extra || {}); G.state.worldMonsters.push(o); return o; };
  const C = mk(far[0], { hp: 12, keptWounds: true }), D = mk(far[1], { lostYou: true }), A = mk(far[2]), B = mk(far[3]);
  G.worldMonsterCap = () => 2;
  let gone = G.thinRoaming();
  T.ok('two over the cap: the two unmet, unhurt ones move on', gone.length === 2 && gone.includes(A) && gone.includes(B), gone.map(m => [m.tx, m.ty, m.hp]));
  T.ok('the wounded one and the one you ran from stay', G.state.worldMonsters.includes(C) && G.state.worldMonsters.includes(D));
  G.worldMonsterCap = () => 1;
  gone = G.thinRoaming();
  T.ok('nothing else left: then a met one goes, the oldest first', gone.length === 1 && gone[0] === C, gone.map(m => [m.tx, m.ty, m.hp]));

  T.section('11. nothing thins in view');
  fresh(); G.map.px = hx(); G.map.py = hy();
  const near = mk([hx() + 1, hy()]), farOne = mk(far[0]);
  G.worldMonsterCap = () => 1;
  gone = G.thinRoaming();
  T.ok('one over: the one out of sight goes, not the one beside you', gone.length === 1 && gone[0] === farOne && G.state.worldMonsters.includes(near), gone.map(m => [m.tx, m.ty]));
  G.worldMonsterCap = () => 0;
  gone = G.thinRoaming();
  T.ok('still over, but the only one left is in view: it waits', gone.length === 0 && G.state.worldMonsters.includes(near));
  G.map.px = far[0][0]; G.map.py = far[0][1];
  gone = G.thinRoaming();
  T.ok('out of sight of it: then it moves on', gone.length === 1 && gone[0] === near);
  G.worldMonsterCap = capWas; G.npcNode = nodeWas;

  T.section('12. the step out past monsters put back at the gate');
  // Two runs in through the gate leave two monsters back outside, side by
  // side; then the bearer walks out onto one and on to the other.
  function stirs(m, n) {
    const was = [m.mx, m.my, !!m.warned];
    // Only this monster counts: a tile's own creature may start its own fight.
    const itsFight = () => !!(G.tbfight && (G.tbfight.fighters || []).some(x => x.kind === 'monster' && (((x.mdef || {}).id || x.monsterId || x.id) === m.id)));
    for (let i = 0; i < n && !G.tbfight; i++) G.monsterTurn();
    return itsFight() || !!m.warned || m.mx !== was[0] || m.my !== was[1];
  }
  function gateTwo() {
    fresh();
    const a = place([hx() - 1, hy()]); let f1 = start(); wound(f1, 100); push(1, 0);
    const b = place([hx(), hy() + 1]); f1 = start(); wound(f1, 100); push(0, -1);
    G.map.px = hx(); G.map.py = hy();
    return [a, b];
  }
  function walk(x, y) {
    G.tbfight = null;
    G.travelTo(x, y);
    const s = G.state.scholar;
    return s;
  }
  let [ga, gb] = gateTwo();
  T.ok('both are back outside, both lost you', inWorld().length === 2 && ga.lostYou && gb.lostYou && ga.lostAtGate && gb.lostAtGate, inWorld().map(m => [m.tx, m.ty, m.lostYou]));
  walk(ga.tx, ga.ty);
  T.ok('stepping out onto the first: it still has lost you for this step', ga.lostYou && !ga.lostAtGate);
  T.ok('the other one no longer has: the step out ended it', !gb.lostYou && !gb.lostAtGate, gb);
  const sc = G.state.scholar; ga.mx = Math.min(8, (sc.mx ?? 4) + 1); ga.my = sc.my ?? 4;
  T.ok('the one whose ground you stepped onto stays quiet this step', !stirs(ga, 4) && !G.tbfight, { warned: ga.warned, fight: !!G.tbfight });
  // It wandered in the night to the square below you (the next step).
  gb.tx = ga.tx; gb.ty = ga.ty + 1;
  walk(gb.tx, gb.ty);
  T.ok('leaving the first one\'s ground ends its lost-you as well', !ga.lostYou);
  // The arrival's world step may drift it a square; it is the meeting on
  // this ground that is tested, so it is here, beside you.
  gb.tx = G.map.px; gb.ty = G.map.py; G.syncMonsterAlias();
  gb.mx = Math.min(8, (G.state.scholar.mx ?? 4) + 1); gb.my = G.state.scholar.my ?? 4;
  T.ok('the next step near one meets it as usual (it warns, closes or fights)', stirs(gb, 6), JSON.stringify({ at: [G.map.px, G.map.py], gb: [gb.tx, gb.ty, gb.mx, gb.my, gb.lostYou], s: [G.state.scholar.mx, G.state.scholar.my], warned: gb.warned, fight: !!G.tbfight }));
  // Control: the same second step with its lost-you left in place is quiet;
  // the contrast is the clearing, not the scene.
  [ga, gb] = gateTwo();
  walk(ga.tx, ga.ty); gb.lostYou = true;
  gb.tx = ga.tx; gb.ty = ga.ty + 1;
  walk(gb.tx, gb.ty);
  // The arrival's world step may drift it a square; it is the meeting on
  // this ground that is tested, so it is here, beside you.
  gb.tx = G.map.px; gb.ty = G.map.py; G.syncMonsterAlias();
  gb.mx = Math.min(8, (G.state.scholar.mx ?? 4) + 1); gb.my = G.state.scholar.my ?? 4;
  T.ok('control: had it kept lost-you, the same step would stay quiet', !stirs(gb, 6), JSON.stringify({ lost: gb.lostYou, warned: gb.warned, fight: G.tbfight && (G.tbfight.fighters || []).map(x => x.key + ':' + (x.mdef || {}).id), here: G.state.worldMonsters.filter(m => m.tx === G.map.px && m.ty === G.map.py).map(m => m.id + ':' + !!m.lostYou) }));
  T.section('13. a feud kept and a gate restore in one fight: one monster');
  // feudKept (godpath) only writes the two kinds into village.beastFeuds;
  // it never puts a monster on the map. The gate puts back the one it lifted.
  fresh(); w = place([hx() - 1, hy()]); f = start(); wound(f, 100);
  const m1 = f.fighters.find(x => x.kind === 'monster');
  const twin = Object.assign({}, m1, { key: 'm_feud', mx: 0, my: 0, hp: 50, alive: true });
  f.fighters.push(twin); f._feud = [m1.key, twin.key];
  const feudsBefore = Object.keys(G.state.village.beastFeuds || {}).length;
  push(1, 0);
  T.ok('the feud is kept (written to the village\'s memory)', Object.keys(G.state.village.beastFeuds || {}).length > feudsBefore || lines.some(t => /snapping at each other/.test(t)), G.state.village.beastFeuds);
  T.ok('and one monster of that kind is back outside, not two', inWorld().length === 1 && inWorld()[0] === w, inWorld().map(m => [m.tx, m.ty, m.hp]));

  T.section('14. the screen you land on: the gate\'s line, from the run');
  fresh(); w = place([hx() - 1, hy()]); f = start(); wound(f, 90);
  const day0 = G.state.scholar.day;
  push(1, 0);
  const gateSaid = lines.filter(t => /BARRIER CROSSED — you crash through into Haven/.test(t)).pop();
  T.ok('the run into Haven records the very line it said, for today', G.gateSaidFresh(day0) && G.gateSaidFresh(day0).line === gateSaid && f.gateLine === gateSaid && /still out there/.test(gateSaid), { rec: G.state.gateSaid, said: gateSaid });
  T.ok('not for another day', G.gateSaidFresh(day0 + 1) === null);
  fresh(); w = place([hx() - 2, hy()]); f = start(); push(-1, 0);
  T.ok('a run that ends elsewhere records no gate line', !G.gateSaidFresh(G.state.scholar.day) && !f.gateLine, { rec: G.state.gateSaid });

  T.section('15. the Run note: into Haven, you get in and it stays out');
  fresh(); w = place([hx() - 1, hy()]); f = start();
  const into = G.havenLeaveNote(f, 1, 0), away = G.havenLeaveNote(f, -1, 0), plain = G.havenLeaveNote(f);
  T.ok('east, into Haven: you get inside; it stays outside the gate', G.tbExitIntoHaven(1, 0) && /^You get inside; .+ stays outside the gate\.$/.test(into) && !/people at home/.test(into), into);
  T.ok('west, away from Haven: the old note (the people at home meet it)', !G.tbExitIntoHaven(-1, 0) && away === plain && /people at home meet it without you/.test(away), { away, plain });

  T.section('16. the breach card: gone only when it is');
  const cardText = () => { G.tbfight = null; G.state.activeContest = null; G.challengePumpSettled('test'); const ac = G.state.activeContest; return ac && ac.beatId === 'breach' ? ac.phases[0].text : null; };
  // Design changed on purpose (w15 2026-12-26, agent decision): the breach used
  // to fire for any fight on the ground beside Haven and say "It got INSIDE".
  // It fires on Haven's own ground, or when the thing comes to the gate.
  const queued = () => (G.state.challengeQueue || []).some(q => q.id === 'breach'), toldInside = () => lines.some(t => /THE BREACH\. It got INSIDE/.test(t)), toldGate = () => lines.some(t => /THE BREACH\. It came to Haven.s own gate/.test(t));
  fresh(); lines.length = 0; w = place([hx() - 1, hy()]); f = start(); wound(f, 90);
  T.ok('a fight on the ground beside Haven is no breach: nothing got inside', !queued() && !toldInside(), (G.state.challengeQueue || []).map(q => q.id));
  push(1, 0);
  T.ok('run in through the gate with it behind you: that is one, told as the gate, not as inside', queued() && toldGate() && !toldInside(), lines.filter(t => /BREACH/.test(t)));
  let card = cardText();
  T.ok('run in through the gate: the card says it is out there past the gate, not gone', card && /out there past the gate/.test(card) && !/The thing is gone/.test(card), card);
  fresh(); lines.length = 0; w = place([hx() - 1, hy()]); f = start();
  f.fighters.filter(x => x.kind === 'monster').forEach(x => { x.alive = false; x.hp = 0; });
  G.tbEnd('won');
  T.ok('killed on the ground beside Haven: no breach', !queued() && cardText() === null);
  fresh(); lines.length = 0; w = place([hx(), hy()]); G.map.px = hx(); G.map.py = hy(); f = start();
  T.ok('a fight on Haven\'s own ground is: it got inside', queued() && toldInside() && !toldGate(), lines.filter(t => /BREACH/.test(t)));
  f.fighters.filter(x => x.kind === 'monster').forEach(x => { x.alive = false; x.hp = 0; });
  G.tbEnd('won');
  card = cardText();
  T.ok('killed: the card says the thing is gone', card && /The thing is gone/.test(card), card);
  fresh(); w = place([hx() - 1, hy()]); f = start(); wound(f, 90); push(1, 0);
  G.state.worldMonsters = G.state.worldMonsters.filter(m => m !== w);
  card = cardText();
  T.ok('driven off, then gone from the world before the card opens: gone', card && /The thing is gone/.test(card), card);
  T.ok('the breach is once a run (fireCrisis dedupes): running in and out again queues no second card', (() => { fresh(); place([hx() - 1, hy()]); start(); push(1, 0); G.challengePumpSettled('t'); G.state.activeContest = null; place([hx() - 1, hy()]); G.map.px = hx() - 1; start(); push(1, 0); return !(G.state.challengeQueue || []).some(q => q.id === 'breach'); })(), (G.state.challengeQueue || []).map(q => q.id));

  T.section('17. the play loop wires them (playloop.js is not loaded in node: source check)');
  const plSrc = require('fs').readFileSync(require('path').join(__dirname, '..', '..', 'src', 'js', 'playloop.js'), 'utf8');
  T.ok('edgeRun asks the note by edge (havenLeaveNote(f, dx, dy))', /g\.havenLeaveNote\(f, dx, dy\)/.test(plSrc));
  T.ok('edgeRun drops "It may follow." on an edge into Haven', /into \? '' : 'It may follow\.'/.test(plSrc));
  T.ok('after the run, the landing screen leads with the gate\'s line, opened whole', /gateSaidFresh\(day\)[\s\S]{0,120}ui\.gateSaid = \{ day, line: gs\.line \}; ui\.beatSaid = null; ui\.dawnCastOpen = true;/.test(plSrc) && /if \(ui\.gateSaid && ui\.gateSaid\.day === st\.day\) word = \[\{ kind: 'gate', text: ui\.gateSaid\.line \}\]\.concat\(word\);/.test(plSrc));
  T.done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
