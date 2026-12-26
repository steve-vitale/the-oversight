// test-no-way-no-catch: an animal with no way through to you cannot run you
// down, and one that does stands where it could have walked (fightChoices.js
// comesTo). A tiger two squares wide stood behind trees for 60 steps, unable to
// reach the bearer, while the run was refused 8 times: "it never stops"
// (missed-count at 736, w5 2026-12-26).
'use strict';
const K = require('./lib'), T = K.reporter('no-way-no-catch');
// w5's saved fight, seed 86515 tile 7,0: the tiger at 1,1 to 2,2, the bearer at 4,4.
const SAVED = ['........#', '#..##....', '#..#.#...', '..#..#.##', '...#.#.##', '......#..', '..####...', '.....#...', '.........'];
// A pocket in the woods with a way in one square wide, then two.
const NARROW = ['....#....', '....#....', '.........', '....#....', '#####....', '.........', '.........', '.........', '.........'];
const WIDE = ['....#....', '....#....', '.........', '.........', '#####....', '.........', '.........', '.........', '.........'];
const CLOSED = NARROW.map((r, y) => y === 2 ? '....#....' : r);

(async () => {
  const G = await K.load({ seed: 7, narration: true });
  K.newRun(G);
  const s = G.state.scholar, h = G.gardenHome ? G.gardenHome() : { x: 4, y: 4 };
  const at = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([x, y]) => ({ x: h.x + x, y: h.y + y })).find(t => G.tileAt(t.x, t.y) && !G.isSafeTile(t.x, t.y));
  Object.assign(G.state, { systemArrived: true, worldMonsters: [] });
  const clean = JSON.stringify(G.state);
  const lay = (id, rows, b, you, def) => {
    for (const k of Object.keys(G.state)) delete G.state[k];
    Object.assign(G.state, JSON.parse(clean)); G.tbfight = null; G.pendingEncounter = null; G.over = false; G.map.px = at.x; G.map.py = at.y;
    const d = G.genDetail(at.x, at.y), sc = G.state.scholar;
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) d[y][x] = rows[y][x] === '#' ? 'tree' : null;
    Object.assign(sc, { day: 20, health: 100, insideHaven: false, inventory: [], mx: you[0], my: you[1], monster: { id, mx: b[0], my: b[1] } });
    G.startCombat(id);
    const f = G.tbfight, m = f.fighters.find(q => q.kind === 'monster'), p = G.tbFighter('p');
    f.fighters = f.fighters.filter(q => q === m || q === p); f.order = ['p', m.key]; f.turnIdx = 0;
    Object.assign(m, { mx: b[0], my: b[1], telegraph: null, stunned: 0 }, def ? { mdef: Object.assign({}, m.mdef, def) } : {});
    Object.assign(p, { mx: you[0], my: you[1], hp: 100, acted: false }); G.log = [];
    return { f, m, p };
  };
  const button = () => (G.fightChoices().choices || []).find(c => c.id === 'escape:haul') || {};
  const catches = () => G.fightEscapePlan('haul').caught.length === 1;
  // Every square a body this size can walk to, counted here on its own.
  const walk = (m, rows, from) => {
    const n = G.fighterSize(m), fit = (x, y) => x >= 0 && y >= 0 && x + n <= 9 && y + n <= 9 && [...Array(n * n).keys()].every(i => rows[y + Math.floor(i / n)][x + i % n] !== '#');
    const seen = new Set([from.join()]), q = [from];
    for (const [x, y] of q) for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) if (!seen.has((x + dx) + ',' + (y + dy)) && fit(x + dx, y + dy)) { seen.add((x + dx) + ',' + (y + dy)); q.push([x + dx, y + dy]); }
    return seen;
  };

  T.section('the tiger behind the trees');
  {
    let r = lay('sweeps_week', SAVED, [1, 1], [4, 4]);
    const e = G.fightEscapePlan('haul'), b = button();
    T.ok('the run is offered as clear, and says why', e.clear && /^It has no way through to you\. You get clear\./.test(b.promise) && !b.risky, b.promise);
    const o = G.fightEscape('haul');
    T.ok('and pressing it gets you clear, unhurt', o.clear && r.f.over && r.f.result === 'fled' && r.p.hp === 100, JSON.stringify(o));
    T.ok('it says so', /has no way through to you/.test(G.log.join('\n')), G.log.slice(-4).join(' | '));
    lay('sweeps_week', SAVED, [1, 1], [4, 4], { flight: true });
    T.ok('control: one that could fly over them still never stops', catches() && /it never stops/.test(button().promise), button().promise);
  }

  T.section('a gap one square wide');
  lay('sweeps_week', NARROW, [6, 5], [0, 0]);
  T.ok('a body two wide has no way in', G.fightEscapePlan('haul').clear);
  lay('sweeps_week', WIDE, [6, 5], [0, 0]);
  T.ok('control: two squares wide, and it has', catches());
  lay('hushwolf', NARROW, [6, 5], [0, 0]);
  T.ok('a wolf goes through the same narrow gap', catches());
  lay('hushwolf', CLOSED, [6, 5], [0, 0]);
  T.ok('closed, the wolf has no way either: any width', G.fightEscapePlan('haul').clear);
  lay('bulldozer', CLOSED, [6, 5], [0, 0]);
  T.ok('what breaks its way through is not held', !G.fightEscapePlan('haul').lost.some(x => x.noWay));

  T.section('caught, it stands where it could have walked');
  {
    // Free squares beside the bearer lie across the trees; the way round comes in elsewhere.
    const rows = ['.........', '.........', '..####...', '..#......', '..#......', '..#......', '..####...', '.........', '.........'], from = [0, 4], you = [3, 4];
    const { f, m, p } = lay('sweeps_week', rows, from, you);
    const can = walk(m, rows, from), was = m.hp;
    // The old rule: the nearest free square beside you, by the crow's flight.
    const old = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && G.tbCanOccupy(m, you[0] + dx, you[1] + dy)) old.push([you[0] + dx, you[1] + dy]);
    T.ok('fixture: it has a way', catches());
    let to = null; const adv = G.tbAfterPlayerAction; G.tbAfterPlayerAction = () => { to = [m.mx, m.my]; };
    const o = G.fightEscape('haul'); G.tbAfterPlayerAction = adv;
    T.ok('it is beside you, on a square its whole body could walk to', !o.clear && to && can.has(to.join()) && G.fighterDistTo(m, p.mx, p.my) === 1, JSON.stringify([to, old]));
    T.ok('and the fight goes on', !f.over && m.alive && m.hp === was && /runs you down: it never stops/.test(G.log.join('\n')));
  }

  T.section('the button counts reach as the blow does');
  {
    // Trees everywhere but under the two of them: it cannot take a step, so whether it
    // can get at you is only whether its blow is declared from where it stands.
    // Whatever measures the blow (today a wide one's top left square), the two agree.
    let n = 0, blow = 0, apart = [];
    for (const id of ['sweeps_week', 'cliffhanger', 'rut_king', 'hushwolf']) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const kind = G.data.monsters.find(q => q.id === id), size = kind.size || 1, b = [4 + dx, 4 + dy];
      if (b[0] + size > 9 || b[1] + size > 9 || (dx <= 0 && dx + size > 0 && dy <= 0 && dy + size > 0)) continue;
      const rows = [...Array(9)].map((_, y) => [...Array(9)].map((_, x) => (x === 4 && y === 4) || (x >= b[0] && x < b[0] + size && y >= b[1] && y < b[1] + size) ? '.' : '#').join(''));
      // One plain blow, two squares long, and quick enough to be a danger to a runner.
      const hit = { name: 'Swipe', damage: [5, 5], pattern: { type: 'direct', range: 2, windup: 1 } };
      const { f, m } = lay(id, rows, b, [4, 4], { attack: hit, attacks: [hit], speed: 6, relentless: true, follows: true, waterAffinity: null, scentHunter: false, encounter: {} });
      m.speed = 6; m.moveAtk = hit;
      const caught = G.fightEscapePlan('haul').caught.length === 1;
      f.turnIdx = 1; G.tbMonsterTurn(m);
      n++; if (m.telegraph) blow++;
      if (!!m.telegraph !== caught) apart.push([id, dx, dy, caught ? 'the button says it reaches' : 'it strikes, the button says it cannot']);
    }
    console.log(`  ${n} places, struck from ${blow}`);
    T.ok('from every side, at every distance', n > 200 && blow > 30 && blow < n && !apart.length, JSON.stringify(apart.slice(0, 4)) + ' ' + apart.length);
  }

  T.section('the button and what happens agree, on any ground');
  {
    const R = K.H.mulberry32(31), ids = ['sweeps_week', 'hushwolf', 'rut_king', 'bulldozer', 'sweeps_week+wings', 'moderator'];
    let n = 0, shut = 0, got = 0, across = 0, bad = [];
    const real = G.fightEscapePlan;
    for (let i = 0; i < 300; i++) {
      const id = ids[i % ids.length], dense = 0.2 + R() * 0.25, rows = [...Array(9)].map(() => [...Array(9)].map(() => R() < dense ? '#' : '.').join(''));
      const free = []; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (rows[y][x] === '.' && rows[y][x + 1] === '.' && rows[y + 1][x] === '.' && rows[y + 1][x + 1] === '.') free.push([x, y]);
      const you = [Math.floor(R() * 9), Math.floor(R() * 9)]; if (rows[you[1]][you[0]] === '#') continue;
      const far = free.filter(([x, y]) => Math.max(Math.abs(x - you[0]), Math.abs(y - you[1])) > 2); if (!far.length) continue;
      const from = far[Math.floor(R() * far.length)], { m, p } = lay(id.split('+')[0], rows, from, you, /wings/.test(id) ? { flight: true } : null);
      const e = real('haul'), says = button().promise || ''; if (!e.ok) continue;
      n++;
      const held = e.lost.some(x => x.noWay), can = walk(m, rows, from); if (held) shut++;
      if (held && [...can].some(k => { const [x, y] = k.split(',').map(Number), n = G.fighterSize(m); return Math.max(x - you[0], you[0] - x - n + 1, y - you[1], you[1] - y - n + 1) <= 1; })) bad.push([i, id, 'held, yet it could walk up to you']);
      let to = null; const adv = G.tbAfterPlayerAction; G.tbAfterPlayerAction = () => { to = [m.mx, m.my]; };
      const o = G.fightEscape('haul'); G.tbAfterPlayerAction = adv;
      if (!!o.clear !== e.clear || held !== /no way through/.test(says) || (e.clear !== /You get clear/.test(says))) bad.push([i, id, says]);
      if (to) { got++; if (!can.has(to.join())) { if (/wings|bulldozer/.test(id)) across++; else bad.push([i, id, 'set down at', to.join()]); } }
    }
    console.log(`  ${n} boards: no way ${shut}, caught ${got}, over the trees ${across}`);
    T.ok('enough of each', n > 100 && shut >= 10 && got >= 20 && across >= 3);
    T.ok('no button and outcome disagree, and none that walks is set down across the trees', !bad.length, JSON.stringify(bad.slice(0, 3)));
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
