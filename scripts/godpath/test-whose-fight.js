// test-whose-fight.js — a kind counts as faced by Haven when Haven faced it.
//
// deedState().wavesFaced is read by the seat at the Table. It is fed by every
// fieldFight that ends in a kill, a rout or a retreat, and that included the
// fights of other havens' parties over held ground (heldPlaces.js havensTry),
// which Haven had no part in. This drives that real daily path, then our own.
//
// Proves:
//   1. another haven's party fights a wave-5 beast and gets away: Haven has
//      not faced it, and a seat that waits only for a wave-5 kind stays shut
//   2. the same beast, met by one of ours who gets away: faced
//   3. one of ours leading, with another haven's people beside them: faced
//   4. one of ours dying to it is still not faced (unchanged)
//
// Run: node scripts/godpath/test-whose-fight.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-whose-fight');

(async () => {
  const G = await K.load({ seed: 7 });
  K.newRun(G);
  const COUNTS = ['vFlee', 'mFlee', 'vKill'];
  const faced = () => G.deedState().wavesFaced;
  const fives = (G.data.monsters || []).filter(m => m.wave === 5 && !m.titan);
  const quiet = fn => { const o = console.log; console.log = () => {}; try { return fn(); } finally { console.log = o; } };
  // The lesser seat as the game judges it, for a Haven with every other bar met
  // and no wave-5 kind but what the real deeds hold for `id`.
  const seatWith = (id) => {
    const w = {};
    [4, 4, 3, 2].forEach((n, i) => { for (let k = 0; k < n; k++) w['w' + (i + 1) + '_' + k] = i + 1; });
    if (faced()[id]) w[id] = faced()[id];
    const deeds = Object.assign({}, G.deedState(), { wavesFaced: w, contestsSurvived: 3 });
    const prog = Object.assign({}, G.progState(), { crises: { a: true, b: true }, sentimentTaught: true });
    const g = Object.create(G, Object.getOwnPropertyDescriptors({
      deedState: () => deeds, progState: () => prog, deedGateReady: () => ({ ok: false }),
      scaleRank: () => 'regional', integrationStage: () => 2,
      _ladderSeatRead: () => ({ live: 1, peak: 1, counted: 0, line: '', capstone: null }),
    }));
    return g.tableSeat().seat;
  };
  const fights = [];
  const real = G.fieldFight;
  G.fieldFight = function (...a) { const r = real.apply(this, a); fights.push({ lead: a[0], id: a[1] && a[1].id, outcome: r && r.outcome }); return r; };

  T.section('1. another haven tries the ground');
  const C = G.data.earlyVariety.held;
  const p = G.heldEnsure().find(x => !x.cleared);
  const hv = (G.state.otherVillages || []).find(o => o && o.x != null && !o.dead && !o.gone);
  T.ok('the scene has held ground and another haven', !!p && !!hv);
  // A haven nobody has met yet is a place on the map; this one is lived in.
  G.genVillageRoster(hv); hv.generated = true;
  hv.pantryKcal = 1e6; hv.famine = null;
  C.havenTry = 5; C.havenReach = 20;
  const beast = fives[0];
  let got = null;
  for (let i = 0; i < 60 && !got; i++) {
    p.cleared = null; p.holder.id = beast.id; p.holder.maxHp = beast.hp[0]; p.holder.hp = beast.hp[0];
    delete faced()[beast.id];
    const from = fights.length;
    quiet(() => G.heldHavensTry());
    got = fights.slice(from).find(f => f.id === beast.id && COUNTS.includes(f.outcome)) || null;
  }
  T.ok('their party fought it and it ended in a way that counts', !!got && String(got.lead).startsWith('aid:'), JSON.stringify(got));
  T.ok('Haven has not faced it', !faced()[beast.id], JSON.stringify(faced()));

  T.ok('and the seat that waits only for a wave-5 kind stays shut', seatWith(beast.id) === 'none', seatWith(beast.id));

  T.section('2-4. the same beast, met by ours');
  const roster = G.state.village.roster.filter(id => id !== G.villagerId);
  const meet = (def, want, opts) => {
    for (let i = 0; i < 80; i++) {
      const vid = roster[i % roster.length];
      delete faced()[def.id];
      const m = { id: def.id, hp: def.hp[0], maxHp: def.hp[0], tx: 1, ty: 1, mx: 4, my: 4 };
      const r = quiet(() => G.fieldFight(vid, def, m, opts || {}));
      if (r && want.includes(r.outcome)) return r.outcome;
    }
    return null;
  };
  let o = meet(beast, COUNTS);
  T.ok('one of ours got away from it: faced', !!o && faced()[beast.id] === 5, String(o));
  T.ok('and that opens the seat', seatWith(beast.id) === 'lesser', seatWith(beast.id));
  const theirs = 'aid:' + hv.id + ':1';
  o = meet(beast, COUNTS, { allies: 1, allyVids: [theirs], foreignAllies: { [theirs]: { villageId: hv.id, name: hv.name } }, allyFromStart: true });
  T.ok('ours led with one of theirs beside them: faced', !!o && faced()[beast.id] === 5, String(o));
  o = meet(beast, ['vDie']);
  T.ok('one of ours died to it: not faced, as before', o === 'vDie' && !faced()[beast.id], String(o));
  T.done();
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
