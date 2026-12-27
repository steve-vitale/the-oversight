'use strict';
// An ambusher that can follow comes to you; nothing in the roster stands through
// a fight doing nothing and saying nothing (game.js tbAmbushApproach).
//   --control  the approach taken out: must fail
const K = require('./lib');
const CONTROL = process.argv.includes('--control');
const T = K.reporter('ambusher-comes-closer' + (CONTROL ? ' (control)' : ''));

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  if (CONTROL) G.tbAmbushApproach = () => {};
  let said = []; const say = G.say; G.say = function (t) { said.push(String(t)); return say.apply(this, arguments); };
  // The bearer alone, on open ground, with one of them.
  const meet = (id, at, me) => {
    K.newRun(G, 'Columbus, Ohio');
    const det = G.genDetail(G.map.px, G.map.py); for (let y = 0; y < det.length; y++) for (let x = 0; x < det[y].length; x++) det[y][x] = 'grass';
    const started = G.startCombat(id);
    // startCombat runs opening turns. A fight the village already won is still
    // an ordinary fight: tbEnd clears tbfight, and the call still returns it.
    const f = G.tbfight || (started && started.fighters ? started : null);
    if (!f) return null;
    if (!G.tbfight || f.over) {
      said = [];
      return { f, p: (f.fighters || []).find(o => o.kind === 'player'), m: (f.fighters || []).find(o => o.kind === 'monster') };
    }
    for (const o of f.fighters) if (o.kind === 'villager') o.fled = true;
    const p = G.tbFighter('p'), m = f.fighters.find(o => o.kind === 'monster');
    p.hp = p.maxHp = 1e5; G.state.scholar.health = 1e5; m.hp = m.maxHp = 1e5; f.terraform = {};
    if (at) { m.mx = at[0]; m.my = at[1]; m.telegraph = null; p.mx = me[0]; p.my = me[1]; }
    said = [];
    return { f, p, m };
  };
  const turn = S => { const a = S.m.mx + ',' + S.m.my, hp = S.p.hp; said = []; G.tbMonsterTurn(S.m); return { moved: a !== S.m.mx + ',' + S.m.my, hurt: hp - S.p.hp, said: said.slice() }; };

  T.section('the anaconda');
  let S = meet('anaconda_empress', [0, 0], [8, 8]);
  const log = []; for (let i = 0; i < 6; i++) log.push(turn(S));
  const first = log.findIndex(r => r.hurt > 0);
  T.ok('it crosses the ground and gets to you', first > 0, JSON.stringify(log));
  T.ok('no turn of its own passes with nothing done', log.every(r => r.moved || r.hurt > 0));
  T.ok('the turn it arrives it says so and does not strike', first > 0 && log[first - 1].moved && log[first - 1].said.some(t => /right up to you/.test(t)), JSON.stringify(log[first - 1]));
  S = meet('anaconda_empress', [1, 1], [4, 3]);
  T.ok('touching you with its side is touching you', turn(S).hurt > 0);
  S = meet('anaconda_empress', [1, 1], [5, 3]);
  let r = turn(S);
  T.ok('two squares from its side is not', r.hurt === 0 && r.moved, JSON.stringify(r));

  T.section('what strikes without warning is not heard first');
  const heard = []; const aud = G.audioEvent; G.audioEvent = n => { heard.push(n); };
  S = meet('sweeps_week', [2, 2], [3, 3]); S.f.fighters.push({ key: 'v_far', kind: 'villager', villagerId: 'far', name: 'Far', alive: true, fled: false, hp: 80, maxHp: 80, speed: 3, mx: 6, my: 6 }); S.m.threatQueue = ['v_far']; S.m.moveTurnsUsed = 0; heard.length = 0;
  G.encScanThreats(S.m);
  T.ok('a tiger turning to you makes no sound', S.m.threatQueue[0] === 'p' && !heard.includes('tigerBreath'), heard.join(' '));
  S.m.moveTurnsUsed = 1; S.m.threatQueue = ['v_far']; G.encScanThreats(S.m);
  T.ok('once it has struck, it does', heard.includes('tigerBreath'), heard.join(' '));
  G.audioEvent = aud;

  T.section('the turtle still never moves');
  S = meet('speedbump_turtle', [3, 3], [5, 5]);
  let still = 0; while (still < 6 && G.tbfight && !G.tbfight.over && !turn(S).moved) still++;
  T.ok('its turns come and it stays put', still >= 2 && S.m.mx === 3 && S.m.my === 3, still);
  T.ok('and the data is what says so', S.m.mdef.follows === false);

  T.section('nothing in the roster stands there silent');
  const quiet = [], none = [];
  for (const d of G.data.monsters) {
    S = meet(d.id); if (!S) { none.push(d.id); continue; }
    let run = 0, worst = 0;
    for (let i = 0; i < 10 && G.inCombat() && !S.f.over; i++) {
      const ms = () => JSON.stringify(S.f.fighters.filter(o => o.kind === 'monster').map(o => [o.mx, o.my, !!o.telegraph]));
      const a = ms(), hp = S.p.hp; said = [];
      G.tbPlayerEndTurn(); for (let g = 0; g < 40 && G.inCombat() && !G.tbIsPlayerTurn(); g++) G.tbAdvance();
      run = a === ms() && S.p.hp >= hp && !said.length ? run + 1 : 0; worst = Math.max(worst, run);
    }
    if (worst > 2) quiet.push(d.id + ':' + worst);
  }
  T.ok('nobody idles in silence more than two rounds together', !quiet.length, quiet.join(' '));
  T.ok('the ones with no ordinary fight are the known ones', none.every(id => /^(nielsen|finale|herald|network_)/.test(id)), none.join(' '));
  T.section('on real ground');
  // The ground as the game makes it, trees and water and all, from places all over it.
  {
    K.newRun(G, 'Columbus, Ohio'); G.state.village.party = [];
    const snap = JSON.stringify(G.state); let fits = 0, came = 0, shut = 0, told = 0; const missed = [];
    for (let k = 0; k < 324; k++) {
      G.state = JSON.parse(snap); G.over = false; G.tbfight = null; G.map.px = k % 9; G.map.py = Math.floor(k / 9) % 9;
      G.state.scholar.insideHaven = false; G.startCombat('anaconda_empress'); const f = G.tbfight; if (!f) continue;
      for (const o of f.fighters) if (o.kind === 'villager') o.fled = true;
      const p = G.tbFighter('p'), m = f.fighters.find(o => o.kind === 'monster'), cells = G.genDetail(G.map.px, G.map.py), n = cells.length;
      p.hp = p.maxHp = 1e5; G.state.scholar.health = 1e5; m.hp = m.maxHp = 1e5;
      p.mx = (k * 5 + 1) % n; p.my = (k * 7 + (k >> 4) + 6) % n; m.mx = (k * 3 + (k >> 3) + 5) % n; m.my = (k * 11 + (k >> 5) + 2) % n;
      if (G.cellProps(cells[p.my][p.mx]).blocks || !G.tbCanOccupy(m, m.mx, m.my) || G.fighterDistTo(m, p.mx, p.my) < 3) continue;
      // Is there any way at all for a body this size?
      const from = [m.mx, m.my], seen = new Set([from.join()]), queue = [from]; let way = false;
      for (const [a, b] of queue) {
        m.mx = a; m.my = b; if (G.fighterDistTo(m, p.mx, p.my) <= 1) { way = true; break; }
        for (let c = 0; c < 9; c++) { const to = [a + c % 3 - 1, b + Math.floor(c / 3) - 1]; if (!seen.has(to.join()) && G.tbCanOccupy(m, to[0], to[1])) { seen.add(to.join()); queue.push(to); } }
      }
      [m.mx, m.my] = from; said = [];
      let near = false; for (let i = 0; i < 14 && !near; i++) { G.tbMonsterTurn(m); near = G.fighterDistTo(m, p.mx, p.my) <= 1; }
      if (way) { fits++; if (near) came++; else missed.push(k); } else { shut++; if (said.filter(t => /can't get any closer to you/.test(t)).length === 1) told++; }
    }
    T.ok('on real ground it comes from wherever its body can get through', fits >= 5 && came === fits, JSON.stringify({ fits, came, missed }));
    T.ok('and where it cannot, that is said, once', shut >= 1 && told === shut, JSON.stringify({ shut, told }));
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
