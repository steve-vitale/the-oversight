#!/usr/bin/env node
// A fight at or beside Haven is not sealed (2026-12-17, one rule for bots and
// players). The phone grid always let a player run from a Haven fight
// (tbBarrierExit); the choice engine the bots read (fightChoices sealed())
// also sealed every fight within one square of Haven, so bots died where a
// player could leave (evidence/2026-12-17/fights-monsters-w7, item 4).
// Leaving has a price: the monster you leave stays, and the people at home
// meet it without you (Game.havenLeftBehind). The arena and noFlee stay
// sealed.
// Proves on the real engine (fightChoices.js, game.js startCombat/tbEnd/
// tbBarrierExit, resolveWildMonsterEncounter):
//   on the Haven tile the escape is offered and its promise names the price;
//   a clean escape puts the monster back at the door, a villager at home
//   meets it in a real fight, and a survivor lingers at the treeline;
//   with nobody fit at home it lingers unmet;
//   a won fight leaves nothing at the door;
//   beside Haven, a monster that keeps its own ground stays there (no price
//   stated, no door); one that was coming goes on to the door;
//   the grid's barrier exit from Haven pays the same price;
//   noFlee and the arena are still sealed.
// Usage: node scripts/test-haven-not-sealed.js [seed]
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
const { captureSays } = require(path.join(ROOT, 'scripts', 'godpath', 'lib.js'));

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
  const s = G.state.scholar;
  const v = G.state.village;
  const hx = G.map.px, hy = G.map.py;
  ok('prepared scene: the bearer starts at Haven', G.playerAtHaven() && (v.px ?? 4) === hx && (v.py ?? 4) === hy);
  const says = captureSays(G);
  const md = (id) => (G.data.monsters || []).find(m => m.id === id);
  const healAll = () => { v.health = v.health || {}; for (const id of v.roster || []) { v.health[id] = 100; } v.away = {}; };
  const clearHere = (x, y) => { for (const m of G.worldMonsters().filter(m => m.tx === x && m.ty === y)) G.removeWorldMonster(m); s.monster = null; };
  const endAny = () => { if (G.tbfight && !G.tbfight.over) hush(() => G.tbEnd('fled')); G.tbfight = null; };
  const toPlayer = (f0) => { let g = 0; while (G.tbfight === f0 && !f0.over && !G.tbIsPlayerTurn() && g++ < 40) hush(() => G.tbAdvance()); return G.tbfight === f0 && !f0.over && G.tbIsPlayerTurn(); };
  // Meet a boar on the bearer's own tile, three squares off, so no free
  // blow lands as you turn (the escape's other prices are not under test).
  // It has already run this bearer down once, so it tires at the first run
  // (chasePersistence spent, as fightChoices pursuitLeft and the grid read).
  function meet(id, x, y, opts) {
    endAny();
    G.map.px = x; G.map.py = y; G.state.journey = null;
    clearHere(x, y);
    s.health = 100; s.mx = 2; s.my = 4;
    const m = G.spawnWorldMonster(md(id), x, y, { mx: 5, my: 4 });
    if (opts && opts.stance) m.stance = opts.stance;
    hush(() => G.startCombat(m.id));
    const f0 = G.tbfight;
    const p = f0 && G.tbFighter('p');
    if (p) { p.mx = 2; p.my = 4; }
    const mx = (opts && opts.near) ? 3 : 5;
    for (const x2 of (f0 && f0.fighters) || []) if (x2.kind === 'monster') { x2.mx = mx; x2.my = 4; x2._pursuit = 1; }
    return { m, f0, turn: f0 ? toPlayer(f0) : false };
  }
  const escapes = () => (G.fightChoices().choices || []).filter(c => c.group === 'escape');

  // 1. The Haven tile: a creature that does not chase (it is a turtle).
  healAll();
  {
    const { m, f0, turn } = meet('bulldozer', hx, hy);
    ok('scene 1: a fight on the Haven tile, the bearer to move', !!f0 && turn);
    ok('scene 1: the lifted wild monster is remembered', f0 && f0.havenOrigin === m);
    const e = escapes();
    const haul = e.find(c => c.id === 'escape:haul');
    ok('on the Haven tile the escape is offered', !!haul, JSON.stringify(G.fightEscapePlan('haul')));
    ok('its promise names the price', haul && /people at home meet it without you/.test(haul.promise) && haul.check.leavesHaven === true, haul && haul.promise);
    const hp0 = Object.assign({}, v.health);
    says.length = 0;
    const receipts = [], fb0 = G.feedback;
    G.feedback = function (t) { receipts.push(String(t)); return fb0.apply(this, arguments); };
    const r = hush(() => G.fightEscape('haul'));
    G.feedback = fb0;
    ok('the escape gets clear and ends the fight', r && r.ok && r.clear && f0.over && f0.result === 'fled', JSON.stringify(r));
    ok('the bearer is still standing', s.health > 0 && !G.over);
    const door = says.find(l => /goes on to Haven's door/.test(l));
    const met = says.find(l => /meets it at the door/.test(l));
    ok('it goes on to the door', !!door, says.slice(-6).join(' | '));
    ok('a villager at home meets it there', !!met, says.slice(-6).join(' | '));
    const receipt = receipts.find(t => /^You escaped\./.test(t)) || '';
    ok('the escape receipt you land on says what happened at home', /goes on to Haven's door/.test(receipt) && /meets it at the door/i.test(receipt), receipt);
    const inWorld = G.worldMonsters().indexOf(m) >= 0;
    const hurt = (v.roster || []).some(id => (v.health[id] || 100) < (hp0[id] || 100)) || !inWorld || /stands it down|dies there|barely/.test(met || '');
    ok('the door fight is real: someone is hurt, or it is down or driven off', hurt);
    if (inWorld && m.tx === hx && m.ty === hy) ok('still standing at Haven, it lingers at the treeline', m.lingering === true && says.some(l => /eat from the stores every night/.test(l)));
    else ok('it did not stay at Haven unlingering', !(inWorld && m.tx === hx && m.ty === hy && !m.lingering));
  }

  // 2. Nobody fit at home: it lingers unmet.
  {
    v.health = v.health || {}; for (const id of v.roster || []) v.health[id] = 30;
    says.length = 0;
    const { m, f0, turn } = meet('bulldozer', hx, hy);
    ok('scene 2: the bearer to move', turn);
    const r = hush(() => G.fightEscape('haul'));
    ok('scene 2: clean escape', r && r.clear && f0.result === 'fled');
    ok('nobody at home is fit: said so', says.some(l => /Nobody at home is fit to meet it/.test(l)), says.slice(-5).join(' | '));
    ok('unmet, it is back at Haven and lingers', G.worldMonsters().indexOf(m) >= 0 && m.tx === hx && m.ty === hy && m.lingering === true);
    clearHere(hx, hy);
    healAll();
  }

  // 3. Control: a won fight leaves nothing at the door.
  {
    says.length = 0;
    const { m, f0 } = meet('bulldozer', hx, hy);
    for (const x of f0.fighters) if (x.kind === 'monster') { x.hp = 0; x.alive = false; }
    hush(() => G.tbEnd('won'));
    G.tbfight = null;
    ok('control: a won fight sends nothing to the door', !says.some(l => /goes on to Haven's door|meets it at the door/.test(l)) && G.worldMonsters().indexOf(m) < 0);
  }

  // 4. Beside Haven: ground-keepers stay; one that was coming goes on.
  let side = null;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const x = hx + dx, y = hy + dy;
    if (x < 0 || y < 0 || x > 8 || y > 8 || G.isSafeTile(x, y)) continue;
    side = [x, y]; break;
  }
  ok('prepared scene: a square beside Haven', !!side);
  if (side) {
    {
      says.length = 0;
      const { m, f0, turn } = meet('bulldozer', side[0], side[1], { stance: 'territorial' });
      ok('scene 4a: beside Haven, a fight the bearer can leave', turn && G.playerAtHaven() && !!escapes().length);
      const haul = escapes().find(c => c.id === 'escape:haul');
      ok('a ground-keeper beside Haven: no price stated', haul && !haul.check.leavesHaven && !/people at home/.test(haul.promise), haul && haul.promise);
      hush(() => G.fightEscape('haul'));
      ok('it keeps its own ground and goes to no door', f0.result === 'fled' && G.worldMonsters().indexOf(m) >= 0 && m.tx === side[0] && m.ty === side[1] && !m.lingering && !says.some(l => /door/.test(l)), says.slice(-4).join(' | '));
      clearHere(side[0], side[1]);
    }
    {
      says.length = 0;
      const { m, f0, turn } = meet('bulldozer', side[0], side[1], { stance: 'hunting' });
      const haul = escapes().find(c => c.id === 'escape:haul');
      ok('scene 4b: one that was coming: the price is stated', turn && haul && haul.check.leavesHaven === true);
      hush(() => G.fightEscape('haul'));
      ok('it goes on to the door', f0.result === 'fled' && says.some(l => /goes on to Haven's door/.test(l)), says.slice(-4).join(' | '));
      clearHere(hx, hy); clearHere(side[0], side[1]);
      healAll();
    }
  }

  // 5. The grid: running off the board from the Haven tile pays the same.
  // The tired boar gives up at the first crossing, so it stays at Haven.
  {
    says.length = 0;
    const { m, f0, turn } = meet('bulldozer', hx, hy, { near: true });
    const p = G.tbFighter('p');
    const gm = G.tbGridMax();
    const ways = [];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = hx + dx, y = hy + dy;
      if (x < 0 || y < 0 || x > 8 || y > 8) continue;
      const t = G.tileAt(x, y);
      if (t && (t.type === 'haven' || t.isHaven)) continue;
      ways.push([dx, dy]);
    }
    ok('scene 5: the bearer to move, a way off the board', turn && !!p && ways.length > 0);
    if (p && ways.length) {
      // A blocked far side (a creek without a bridge) refuses the crossing;
      // try the next edge, as a player would.
      for (const [dx, dy] of ways) {
        if (G.map.px !== hx || G.map.py !== hy || f0.over) break;
        p.mx = dx > 0 ? gm : dx < 0 ? 0 : 4;
        p.my = dy > 0 ? gm : dy < 0 ? 0 : 4;
        p.moveLeft = Math.max(1, p.moveLeft || 0);
        hush(() => G.tbBarrierExit(dx, dy));
      }
      const away = G.map.px !== hx || G.map.py !== hy;
      ok('the grid lets you leave a Haven fight', away && f0.over && f0.result === 'fled', JSON.stringify({ px: G.map.px, py: G.map.py, over: f0.over, res: f0.result }));
      ok('what you left goes on to the door and is met', says.some(l => /goes on to Haven's door/.test(l)) && (says.some(l => /meets it at the door|Nobody at home/.test(l))), says.slice(-6).join(' | '));
      G.map.px = hx; G.map.py = hy;
      clearHere(hx, hy);
      healAll();
    }
  }

  // 6. Still sealed: noFlee and the arena.
  {
    const { f0, turn } = meet('bulldozer', hx, hy, { near: true });
    f0.noFlee = true;
    ok('noFlee at Haven is sealed', turn && /Sealed/.test(G.fightEscapePlan('haul').why || '') && !escapes().length);
    f0.noFlee = false;
    G.state.arenaContest = { id: 'test' };
    ok('the arena is sealed', /Sealed/.test(G.fightEscapePlan('haul').why || '') && !escapes().length);
    G.state.arenaContest = null;
    ok('neither: open again', G.fightEscapePlan('haul').ok === true);
    endAny();
  }

  says.restore();
  console.log(`\nhaven-not-sealed: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
