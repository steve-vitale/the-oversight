#!/usr/bin/env node
// Strangers met in the place, and the beam you can answer (review
// 2026-12-17, evidence/2026-12-17/sense-review #3: the stranger's beam was
// the bearer's top killer, 29 of 74 deaths, 8 of 11 from 90+ HP, with the
// warning on the same turn as the hit and no standoff). Steve: "It should
// be a fight. A hard one." / "contests are to be played, not as RNG." /
// 2026-12-17: "ver few things in this should be 'dice3 driven".
// Proves on the real engine (alienPlayers.js, encounters.js, standoff.js):
//   the beam is RAISED on one alien turn (pointed down a lane at the
//     bearer; it hurts no one) and FIRES on the next, down that lane: the
//     bearer still in it is hit, one who stepped out of it or got behind
//     beam-blocking ground is not;
//   who raises it is who they are and the fight, never a roll: no clear
//     line, no raise; the cruel raise it whenever they can; anyone else
//     only once it is serious (hurt, a long fight, one of theirs fallen);
//   a beam that finds the bearer at 90%+ leaves them standing on 10%; the
//     same beam from lower kills;
//   the fight choice screen offers "Out of" the raised beam (it is seen);
//   a stranger on a place is seen coming through the standoff (checkEncounter
//     routes the arrival there): a hunter closes and starts the fight beside
//     you, a watcher watches and makes up their mind, cover loses them,
//     talk turns away anyone not cruel, and a strike from cover moves first.
// Usage: node scripts/test-stranger-standoff.js [seed]
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}
function hush(fn) { const o = console.log; console.log = () => {}; try { return fn(); } finally { console.log = o; } }
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 7;

(async () => {
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  G.state.systemArrived = true;
  G.state.waveKills = { 1: 10 };
  // Prepared scene: the first wild neighbour of Haven with open ground.
  const hx = G.map.px, hy = G.map.py;
  let placed = false;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]) {
    if (G.tbfight && !G.tbfight.over) G.tbEnd('fled');
    G.map.px = hx; G.map.py = hy;
    hush(() => G.travelTo(hx + dx, hy + dy));
    if (G.tbfight && !G.tbfight.over) G.tbEnd('fled');
    if (G.map.px === hx + dx && G.map.py === hy + dy && !(G.isSafeTile && G.isSafeTile(G.map.px, G.map.py))) { placed = true; break; }
  }
  ok('prepared scene: on a wild place beside Haven', placed, JSON.stringify([G.map.px, G.map.py]));
  const s = G.state.scholar;
  const clearMonster = () => { try { const m = G.playerMonster(); if (m) G.removeWorldMonster(m); } catch (e) { console.warn('remove', e); } s.monster = null; };
  clearMonster();
  const detail = G.genDetail(G.map.px, G.map.py);
  const open = (x, y) => x >= 0 && y >= 0 && x <= 8 && y <= 8 && detail[y] && detail[y][x] && !G.cellProps(detail[y][x]).blocks;
  // A clear column for the beam lane: alien at (x, y0), bearer below.
  let col = null;
  for (let x = 0; x <= 8 && !col; x++) for (let y = 0; y <= 4 && !col; y++) {
    if ([0, 1, 2, 3].every(k => open(x, y + k)) && open(x + 1, y + 2) && G.canSee(x, y, x, y + 3)) {
      const lane = G.tbBeamCells(x, y, x, y + 3).cells;
      if (lane.some(c => c.cx === x && c.cy === y + 3)) col = { x, y };
    }
  }
  ok('prepared scene: a clear lane on this place', !!col);
  const fight = (pid, pAt, aAt, extra) => {
    const pF = { key: 'p', kind: 'player', name: 'You', alive: true, hp: 100, maxHp: 100, mx: pAt[0], my: pAt[1] };
    const aF = Object.assign({ key: 'ap_' + pid, kind: 'hostile', alienPid: pid, name: 'Stranger', alive: true, fled: false, hp: 100, maxHp: 100, mx: aAt[0], my: aAt[1], apTurns: 2 }, extra || {});
    G.tbfight = { fighters: [pF, aF], over: false, _beamCooldown: 0, round: 1 };
    s.health = 100;
    return { pF, aF };
  };

  // ---- the raise, then the fire ----
  // Howl here, not Vex: since 2026-12-24 Vex keeps the beam until the prey is
  // hurt (minds.js apBeamKept, test-stranger-gear.js), and Howl raises it at anyone.
  {
    const { pF, aF } = fight('howl', [col.x, col.y + 3], [col.x, col.y]);
    const raised = hush(() => G.apMaybeBeamAttack(aF));
    ok('the cruel raise the beam at you when there is a line', raised === true && aF.telegraph && aF.telegraph.kind === 'apBeam' && aF.telegraph.aimKey === 'p', JSON.stringify(aF.telegraph));
    ok('the raise alone hurts no one', pF.hp === 100);
    hush(() => G.apFireBeam(aF));
    ok('still in its lane on the next turn, the beam finds you', pF.hp < 100, String(pF.hp));
  }
  {
    const { pF, aF } = fight('howl', [col.x, col.y + 3], [col.x, col.y]);
    hush(() => G.apMaybeBeamAttack(aF));
    pF.mx = col.x + 1; pF.my = col.y + 2; // one step out of the lane
    const r = hush(() => G.apFireBeam(aF));
    ok('stepped out of the lane, the beam finds no one', pF.hp === 100 && r && r.hit === null, JSON.stringify(r));
  }
  {
    // Out of its sight before it fires: canSee breaks the lane.
    const { pF, aF } = fight('howl', [col.x, col.y + 3], [col.x, col.y]);
    hush(() => G.apMaybeBeamAttack(aF));
    const rs = G.canSee;
    G.canSee = function (ax, ay, bx, by) { return !(by >= col.y + 2) && rs.apply(this, arguments); };
    const r = hush(() => G.apFireBeam(aF));
    G.canSee = rs;
    ok('behind something it cannot see past, the beam stops short', pF.hp === 100 && r && r.hit === null, JSON.stringify(r));
  }

  // ---- who raises it, and when: no roll ----
  {
    const { aF } = fight('sarge', [col.x, col.y + 3], [col.x, col.y]);
    const r0 = Math.random; let draws = 0; Math.random = () => { draws++; return 0; };
    const why = G.apBeamWhy(aF, G.tbFighter('p'));
    const raised = hush(() => G.apMaybeBeamAttack(aF));
    Math.random = r0;
    ok('a steady person at full health, early in the fight, does not raise it (and draws no die)', why === '' && raised === false && draws === 0, JSON.stringify({ why, raised, draws }));
    aF.hp = 50;
    ok('hurt below 60%, they do', G.apBeamWhy(aF, G.tbFighter('p')) === 'hurt');
    aF.hp = 100; aF.apTurns = 4;
    ok('a long fight (their 4th turn), they do', G.apBeamWhy(aF, G.tbFighter('p')) === 'long');
    aF.apTurns = 2; aF._enraged = true;
    ok('enraged, they do', G.apBeamWhy(aF, G.tbFighter('p')) === 'enraged');
  }
  {
    const { aF } = fight('vex_marlowe', [col.x, col.y + 3], [col.x, col.y]);
    const rs = G.canSee; G.canSee = () => false;
    const why = G.apBeamWhy(aF, G.tbFighter('p'));
    G.canSee = rs;
    ok('no line to you (out of sight), even the cruel do not raise it', why === '');
  }

  // ---- a strong weapon, through your armor (C45; Steve 2026-12-28: "Why
  // don't they just behave like strong weapons?"): no floor from full; what
  // you wear takes its share as of any blow ----
  {
    const { pF, aF } = fight('howl', [col.x, col.y + 1], [col.x, col.y]);
    hush(() => G.apMaybeBeamAttack(aF));
    const r0 = Math.random; Math.random = () => 0.99; // the heaviest strike: 16 + the weapon
    hush(() => G.apFireBeam(aF));
    Math.random = r0;
    ok('a beam that finds the bearer whole and unarmored can finish them (no floor)', !(pF.hp > 0) && pF.alive === false, JSON.stringify({ hp: pF.hp, alive: pF.alive }));
    G.over = false; s.health = 100;
  }
  {
    s.equipped = Object.assign({}, s.equipped, { torso: { itemId: 'riot_gear', units: 1 } });
    const { pF, aF } = fight('howl', [col.x, col.y + 1], [col.x, col.y]);
    hush(() => G.apMaybeBeamAttack(aF));
    const r0 = Math.random; Math.random = () => 0.99;
    hush(() => G.apFireBeam(aF));
    Math.random = r0;
    ok('the same beam on someone in riot gear: they are hurt and standing', pF.alive !== false && pF.hp > 0 && pF.hp < 100 && s.health === pF.hp, JSON.stringify({ hp: pF.hp }));
    delete s.equipped.torso;
    G.over = false; s.health = 100;
  }

  // ---- the choice screen offers a way out of the raised beam ----
  {
    const { aF } = fight('howl', [col.x, col.y + 3], [col.x, col.y]);
    G.tbfight = null;
    // A real fight, then the raise on its alien.
    hush(() => G.apStartEncounter('howl', { at: { mx: col.x, my: col.y }, met: true }));
    const real = G.tbfight && G.tbfight.fighters.find(f => f.alienPid);
    const p = G.tbFighter('p');
    if (real && p) {
      p.mx = col.x; p.my = col.y + 2; real.mx = col.x; real.my = col.y; real.apTurns = 2;
      G.tbfight._beamCooldown = 0;
      hush(() => G.apMaybeBeamAttack(real));
      // The bearer's turn.
      const v = G.fightChoices ? G.fightChoices() : null;
      const ids = ((v && v.choices) || []).map(c => c.id);
      ok('the fight choices offer "Out of" the raised beam', !!(v && v.mine) && ids.includes('move:clear'), JSON.stringify({ mine: v && v.mine, ids: ids.slice(0, 14) }));
    } else ok('the fight choices offer "Out of" the raised beam (fight started)', false, 'no fight');
    if (G.tbfight && !G.tbfight.over) G.tbEnd('fled');
    G.tbfight = null; void aF;
  }

  // ---- seen coming: the standoff ----
  const reset = () => { if (G.tbfight && !G.tbfight.over) G.tbEnd('fled'); G.tbfight = null; G.state.strangerNear = null; G.over = false; s.health = 100; s.mx = 4; s.my = 4; clearMonster(); delete G.state.alienEncounter; };
  {
    reset();
    const okSight = hush(() => G.strangerSight('vex_marlowe'));
    const sd = G.standoffRead();
    ok('a stranger is met on the place: shown, coming, four to six paces off, with talk among the moves', okSight && sd && sd.mid === 'stranger' && sd.shown && sd.aware === 'coming' && sd.dist >= 4 && sd.dist <= 6 && sd.moves.some(m => m.id === 'talk'), JSON.stringify(sd && { aware: sd.aware, dist: sd.dist, moves: sd.moves.map(m => m.id) }));
    ok('no fight has started yet', !G.inCombat());
    let n = 0;
    while (!G.inCombat() && G.state.strangerNear && n++ < 12) hush(() => G.monsterTurn());
    ok('a hunter closes on its own turns and starts the fight beside you', G.inCombat() && !!G.tbfight.fighters.find(f => f.alienPid === 'vex_marlowe'), String(n));
  }
  {
    reset();
    hush(() => G.strangerSight('sarge'));
    const sd0 = G.standoffRead();
    for (let i = 0; i < 5; i++) hush(() => G.monsterTurn());
    const sd1 = G.standoffRead();
    ok('a watcher watches from a distance and starts nothing', sd0.aware === 'watching' && sd1 && sd1.aware === 'watching' && sd1.dist >= 3 && !G.inCombat(), JSON.stringify({ a: sd1 && sd1.aware, d: sd1 && sd1.dist }));
    hush(() => G.monsterTurn());
    ok('watched long enough, they make up their mind and come', G.standoffRead() && G.standoffRead().aware === 'coming');
  }
  {
    reset();
    hush(() => G.strangerSight('sarge'));
    const t = hush(() => G.standoffMove('talk'));
    ok('talk turns away someone who is not cruel', t.stop === 'gone' && !G.state.strangerNear && !G.inCombat(), JSON.stringify(t));
    reset();
    hush(() => G.strangerSight('vex_marlowe'));
    const t2 = hush(() => G.standoffMove('talk'));
    ok('the cruel smile and keep coming', t2.stop !== 'gone' && !!G.state.strangerNear, JSON.stringify(t2));
  }
  {
    reset();
    hush(() => G.strangerSight('vex_marlowe'));
    const rs = G.canSee; G.canSee = () => false;
    let n = 0;
    while (G.state.strangerNear && n++ < 8) hush(() => G.monsterTurn());
    G.canSee = rs;
    ok('out of a hunter\'s sight, it loses you in four turns and is gone', !G.state.strangerNear && !G.inCombat() && n === 4, String(n));
  }
  {
    reset();
    hush(() => G.strangerSight('vex_marlowe'));
    const rs = G.canSee; G.canSee = () => false;
    const sd = G.standoffRead();
    const r = hush(() => G.standoffStrike());
    G.canSee = rs;
    const a = G.tbfight && G.tbfight.fighters.find(f => f.alienPid === 'vex_marlowe');
    ok('a strike from cover moves first: they spend a turn finding you', sd.aware === 'lost' && r.first && !!a && G.inCombat(), JSON.stringify({ aware: sd.aware, first: r.first }));
  }
  // ---- pulling away from a hunter who carries a beam (lead 2026-12-17:
  // "a cruel stranger who is set on you shouldn't just let you walk off"; superseded for one who keeps the beam, lead 2026-12-26) ----
  {
    // Howl, who keeps nothing back. Vex keeps hers for someone already hurt
    // (minds.js apBeamKept, on the place too since 2026-12-26: test-fight-faults).
    // A lane off the place's edge: stranger at (x, y), you three below.
    let mid = null;
    for (let x = 1; x <= 7 && !mid; x++) for (let y = 1; y <= 4 && !mid; y++) {
      if ([0, 1, 2, 3].every(k => open(x, y + k)) && y + 3 <= 7 && G.canSee(x, y, x, y + 3)) mid = { x, y };
    }
    ok('prepared scene: a clear lane away from the edge', !!mid);
    const setUp = (pid, lastD) => {
      reset();
      hush(() => G.strangerSight(pid));
      const n = G.state.strangerNear;
      n.intent = 'hunt'; n.mx = mid.x; n.my = mid.y; n.lastD = lastD;
      s.mx = mid.x; s.my = mid.y + 3;
      return n;
    };
    // You gained a pace on them (2 then 3): they stop and raise it. In riot
    // gear, so the shot it fires (C45: a strong weapon through your armor)
    // leaves you in the fight it starts.
    s.equipped = Object.assign({}, s.equipped, { torso: { itemId: 'riot_gear', units: 1 } });
    let n = setUp('howl', 2);
    hush(() => G.monsterTurn());
    ok('pulling away in their sight, a hunter with a beam stops and raises it (no step, no fight)', n.raised === true && n.mx === mid.x && n.my === mid.y && !G.inCombat(), JSON.stringify({ raised: n.raised, at: [n.mx, n.my] }));
    const lv = G.standoffLeave();
    ok('leaving says the raised weapon is on you, before you commit', lv.ok === false && lv.kind === 'caught' && /raised/.test(lv.why), JSON.stringify(lv));
    const rd = G.standoffRead();
    ok('the place names the raised weapon as the state you are in (not "coming")', rd && rd.label === 'Weapon raised at you', JSON.stringify(rd && { aware: rd.aware, label: rd.label }));
    hush(() => G.monsterTurn());
    const a = G.tbfight && G.tbfight.fighters.find(f => f.alienPid === 'howl');
    ok('still in their line on their next turn: it fires and the fight is on', G.inCombat() && !!a, JSON.stringify({ fight: G.inCombat() }));
    ok('the shot, through riot gear, leaves you standing and hurt', s.health > 0 && s.health < 100, String(s.health));
    delete s.equipped.torso;
    // Answered: out of their line before their next turn.
    n = setUp('howl', 2);
    hush(() => G.monsterTurn());
    const rs = G.canSee; G.canSee = () => false;
    hush(() => G.monsterTurn());
    const lv2 = G.standoffLeave();
    G.canSee = rs;
    ok('out of their line, they lower it: no shot, no fight, and you can go', n.raised === false && !G.inCombat() && lv2.ok === true, JSON.stringify({ raised: n.raised, lv2 }));
    // Not pulling away (the gap held at 3, off the edge): they come on.
    n = setUp('howl', 3);
    hush(() => G.monsterTurn());
    ok('standing your ground, they close instead of raising', !n.raised && (n.mx !== mid.x || n.my !== mid.y), JSON.stringify({ raised: n.raised, at: [n.mx, n.my] }));
    // A hunter with no beam has nothing to raise.
    s.flags = s.flags || {}; s.flags.trackedBy = 'old_tam';
    n = setUp('old_tam', 2);
    hush(() => G.monsterTurn());
    ok('a hunter without a beam has nothing to raise', !n.raised, JSON.stringify({ beam: G.apHasBeam('old_tam'), raised: n.raised }));
    delete s.flags.trackedBy;
    // Turning to go in an armed hunter's sight is when they raise it: no
    // slipping off before their turn.
    n = setUp('howl', 3);
    const lv3 = G.standoffLeave();
    ok('leaving in an armed hunter\'s sight says they will raise it as you turn', lv3.ok === false && lv3.kind === 'raise' && /raise/.test(lv3.why), JSON.stringify(lv3));
    const tl = hush(() => G.standoffTryLeave());
    ok('turning to go: they raise it, you are still on the place, no fight yet', tl.ok === false && n.raised === true && G.state.strangerNear === n && !G.inCombat(), JSON.stringify({ tl, raised: n.raised }));
    // A watcher (not hunting) has nothing raised at you as you go.
    n = setUp('sarge', 3); n.intent = 'watch';
    const lv4 = G.standoffLeave();
    ok('a watcher does not raise a weapon as you go', lv4.kind !== 'raise' && !n.raised, JSON.stringify(lv4));
    reset();
  }
  {
    // Wired: the arrival goes through the place, not straight to a fight.
    reset();
    const roll = G.apRollEncounter;
    G.apRollEncounter = () => 'sarge';
    const an = s.animal; s.animal = null;
    const rnd = Math.random; Math.random = () => 0.99; // no beast turns up in their place
    hush(() => G.checkEncounter());
    Math.random = rnd; G.apRollEncounter = roll; s.animal = an;
    ok('checkEncounter meets a stranger on the place (no fight yet)', !!G.state.strangerNear && G.state.strangerNear.pid === 'sarge' && !G.inCombat(), JSON.stringify({ near: G.state.strangerNear, fight: G.inCombat(), mon: !!G.playerMonster() }));
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
