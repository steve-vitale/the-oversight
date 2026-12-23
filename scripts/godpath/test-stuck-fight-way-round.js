'use strict';
// A FIGHT ACROSS THE WATER ENDS (w10's seed 9641, day 55: the play-loop bot
// pressed Hold still 20,823 times against a Stranger that stood at 90/90 HP,
// "stunned", for 200+ rounds). Three causes, each proven here on the real
// runtime with a prepared field: water from the top edge down to one ford.
//  1. Everyone stepped by straight-line distance (engine/combat.js
//     stepToward). Across water no step is nearer as the crow flies, so the
//     Stranger stood at the bank. It now takes the first step of the walk
//     round. Control: the old rule (straightStep) leaves it at the bank.
//  2. The card offered "Toward it" only for a square nearer in a straight
//     line, so a player across water had Back off and no way to close. It
//     now offers "The way round", whose promise (steps still to walk) is
//     checked against findPath. Control: without that choice the player
//     never reaches it.
//  3. A Stranger's turn (tbAlienTurn) never read a stun: it acted through
//     it and the stun never wore off. Now the stun costs the turn and wears
//     off. Control: an unstunned Stranger moves on the same turn.
const K = require('./lib'), T = K.reporter('stuck-fight-way-round');

(async () => {
  const G = await K.load({ seed: 9641 });
  const C = globalThis.Scattering.combat;
  // Water down column 4 from the top edge; the ford is the bottom row.
  const GRID = [];
  for (let y = 0; y <= 8; y++) { const row = []; for (let x = 0; x <= 8; x++) row.push(x === 4 && y < 8 ? 'water' : 'grass'); GRID.push(row); }
  G.genDetail = () => GRID;
  G.apMaybeBeamAttack = () => false; // the beam's lane is its own test; this is about the ground

  function fight(opts) {
    G.tbfight = null;
    K.newRun(G); G.state.systemArrived = true;
    const v = G.state.village;
    G.ensureVillagerPositions();
    for (const who of v.roster) v.positions[who] = { mx: 0, my: 8 };
    G.state.scholar.mx = 7; G.state.scholar.my = 1;
    const advance = G.tbAdvance; G.tbAdvance = () => {};
    try { G.apStartEncounter(G.data.alienPlayers[0].id, { at: { mx: 1, my: 1 }, met: true }); }
    finally { G.tbAdvance = advance; }
    const f = G.tbfight;
    f.fighters = f.fighters.filter(x => x.key === 'p' || x.kind === 'hostile');
    f.order = C.turnOrder(f.fighters);
    const p = G.tbFighter('p'), m = f.fighters.find(x => x.kind === 'hostile');
    p.mx = 7; p.my = 1; m.mx = 1; m.my = 1; m.hesitate = 0; m.stunned = 0;
    p.hp = p.maxHp = 100000; // the walk is the question, not the blows
    if (opts && opts.bound) m._bound = 1e9;
    if (opts && opts.turn) for (let i = 0; i < 8; i++) { const v = G.fightChoices(); if (v && v.mine) break; G.tbAdvance(); }
    return { f, p, m };
  }
  // Play rounds the way the card does: the player's press, then everyone else.
  function play(c, rounds, press) {
    for (let i = 0; i < rounds * 6 && !c.f.over; i++) {
      if (G.tbfight !== c.f) break;
      const v = G.fightChoices();
      if (v && v.mine) {
        const pick = press ? press(v) : null;
        if (pick) G.fightChoose(pick.id);
        const w = G.fightChoices();
        if (w && w.mine) G.fightChoose('end:hold');
      } else G.tbAdvance();
      if (c.f.round > rounds) break;
    }
  }
  const near = (a, b) => Math.max(Math.abs(a.mx - b.mx), Math.abs(a.my - b.my)) <= 1;

  // 1. engine: the walk round, against the old straight rule
  {
    const wall = (x, y) => GRID[y][x] === 'water';
    const walk = (step) => { let x = 1, y = 1, n = 0; while (n < 30 && Math.max(Math.abs(x - 7), Math.abs(y - 1)) > 1) { const s = step(x, y, 7, 1, wall, null, 8); if (!s) break; x = s.x; y = s.y; n++; } return { x, y, n }; };
    const now = walk(C.stepToward), old = walk(C.straightStep);
    T.ok('the step walks round the water to the far bank', Math.max(Math.abs(now.x - 7), Math.abs(now.y - 1)) <= 1, JSON.stringify(now));
    T.ok('control: the old straight step stands at the bank', old.x === 3 && Math.max(Math.abs(old.x - 7), Math.abs(old.y - 1)) > 1, JSON.stringify(old));
    // open ground: the same step the old rule took, every square
    const open = () => false;
    let same = true;
    for (let y = 0; y <= 8; y++) for (let x = 0; x <= 8; x++) {
      if (x === 4 && y === 4) continue;
      const a = C.stepToward(x, y, 4, 4, open, null, 8), b = C.straightStep(x, y, 4, 4, open, null, 8);
      if (JSON.stringify(a) !== JSON.stringify(b)) same = false;
    }
    T.ok('on open ground the step is the old one exactly', same);
    const shut = (x, y) => x === 4; // no ford: no walk round
    T.ok('with no way round the old step stands', JSON.stringify(C.stepToward(3, 1, 7, 1, shut, null, 8)) === JSON.stringify(C.straightStep(3, 1, 7, 1, shut, null, 8)));
  }

  // 1b. runtime: a Stranger across the water reaches a player who holds still
  {
    const c = fight();
    play(c, 12, null);
    T.ok('a Stranger across the water reaches you through the ford', near(c.m, c.p) || c.f.over, `stranger ${c.m.mx},${c.m.my} round ${c.f.round}`);
    const step = C.stepToward;
    C.stepToward = C.straightStep;
    const d = fight();
    play(d, 12, null);
    C.stepToward = step;
    T.ok('control: on the old step it stands at the bank for twelve rounds', !near(d.m, d.p) && !d.f.over && d.m.mx <= 3, `stranger ${d.m.mx},${d.m.my}`);
  }

  // 2. the card: the way round, its promise kept, and the fight closed
  {
    const c = fight({ bound: true, turn: true });
    const v0 = G.fightChoices();
    const way = (v0.choices || []).find(x => x.check && x.check.kind === 'route');
    T.ok('across the water the card offers the way round', !!way && /^move:close:/.test(way.id), JSON.stringify({ mine: v0.mine, mv: c.p.moveLeft, ids: (v0.choices || []).map(x => x.id) }));
    T.ok('its promise counts steps, with no bare number in brackets', !!way && /more to reach it\.$/.test(way.promise) && !/\(\d+\)/.test(way.promise), way && way.promise);
    T.ok('control: no square this turn is nearer in a straight line', !(v0.choices || []).some(x => x.check && (x.check.kind === 'dist' || x.check.kind === 'close')));
    let promises = 0, kept = 0;
    play(c, 12, (v) => {
      const ch = (v.choices || []).find(x => /^move:close:/.test(x.id));
      if (!ch) return null;
      if (ch.check && ch.check.kind === 'route') {
        G.fightChoose(ch.id);
        promises++;
        const goals = [];
        for (let y = 0; y <= 8; y++) for (let x = 0; x <= 8; x++) if (GRID[y][x] !== 'water' && G.fighterDistTo(c.m, x, y) <= ch.check.range && !(x === c.m.mx && y === c.m.my)) goals.push([x, y]);
        const walk = Math.min(...goals.map(([x, y]) => { const pth = G.findPath(c.p.mx, c.p.my, x, y); return pth ? pth.length : 99; }));
        if (c.p.mx === ch.dest[0] && c.p.my === ch.dest[1] && walk === ch.check.d) kept++;
        return null;
      }
      return ch;
    });
    T.ok('the way round was walked, its promise kept every time', promises >= 2 && kept === promises, `${kept}/${promises}`);
    T.ok('the player reaches the Stranger across the water', G.fighterDistTo(c.m, c.p.mx, c.p.my) <= 1, `you ${c.p.mx},${c.p.my}`);
    const d = fight({ bound: true, turn: true });
    play(d, 12, (v) => (v.choices || []).find(x => /^move:close:/.test(x.id) && !(x.check && x.check.kind === 'route')) || null);
    T.ok('control: without the way round the player never closes', G.fighterDistTo(d.m, d.p.mx, d.p.my) > 1, `you ${d.p.mx},${d.p.my}`);
  }

  // 3. a stun costs a Stranger the turn, and wears off
  {
    const c = fight();
    G.applyStatus(c.m, 'stun', { rounds: 1, source: 'a test blow' });
    T.ok('the stun lands on the Stranger', c.m.stunned === 1);
    const at = [c.m.mx, c.m.my];
    G.tbAlienTurn(c.m);
    T.ok('stunned, the Stranger loses the turn', c.m.mx === at[0] && c.m.my === at[1], `${c.m.mx},${c.m.my}`);
    T.ok('and the stun wears off', !(c.m.stunned > 0), String(c.m.stunned));
    G.tbAlienTurn(c.m);
    T.ok('next turn it walks again', c.m.mx !== at[0] || c.m.my !== at[1], `${c.m.mx},${c.m.my}`);
    T.ok('and carries no stale stun', !(G.seList ? G.seList(c.m) : (c.m.statuses || [])).some(s => s.id === 'stun'), JSON.stringify(c.m.statuses || []));
    const d = fight();
    G.tbAlienTurn(d.m);
    T.ok('control: an unstunned Stranger moves on that same turn', d.m.mx !== 1 || d.m.my !== 1, `${d.m.mx},${d.m.my}`);
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
