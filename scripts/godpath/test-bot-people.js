'use strict';
// The bots and the people in a fight (w14 2026-12-24). The harness's own
// fight driver strikes whoever is fighting your side, a person as well as a
// beast, and never someone who has given up. Prepared: a real Stranger's fight
// (apStartEncounter), the bearer alone beside them, a policy that leaves the
// turn to the driver. And the road bot's bearer stands with a coalition by
// their own choice, without shutting everyone else in.
const K = require('./lib'), T = K.reporter('bot-people');
const H = require('../sim-harness');

(async () => {
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 7) });
  const stage = () => {
    K.newRun(G);
    G.state.systemArrived = true;
    G.state.scholar.mx = 4; G.state.scholar.my = 4;
    G.state.village.roster = [];
    G.apStartEncounter('howl', { at: { mx: 5, my: 4 }, met: true });
    const f = G.tbfight, foe = f && f.fighters.find(x => x.kind === 'hostile'), p = f && G.tbFighter('p');
    if (!foe || !p) throw new Error('No Stranger fight was staged');
    // Together, unhurt enough to last, and no friend to do it for them.
    for (const q of f.fighters) if (q !== foe && q !== p) q.fled = true;
    p.hp = p.maxHp = 400; foe.hp = foe.maxHp = 90; foe.mx = p.mx + (p.mx < 8 ? 1 : -1); foe.my = p.my;
    return { f, foe, p };
  };
  // Drive with a policy that never finishes its own turn; count the swings.
  const drive = () => {
    const real = G.tbPlayerStrike, at = [];
    G.tbPlayerStrike = function (k) { const t = this.tbFighter(k); at.push(t && t.kind); return real.apply(this, arguments); };
    try { H.driveFights(G, { fight: () => false }, { notes: [] }); } finally { G.tbPlayerStrike = real; }
    return at;
  };

  T.section('a person fighting you is an enemy');
  {
    const { f, foe } = stage();
    T.ok('the staged enemy is a person, and by the old rule (kind monster) nobody is there to strike', foe.kind === 'hostile' && !f.fighters.some(x => x.kind === 'monster' && x.hp > 0));
    T.ok('by side they are the one enemy', H.foesOf(f).length === 1 && H.foesOf(f)[0] === foe);
    const hp0 = foe.hp, at = drive();
    T.ok('the driver swings at them', at.length > 0 && at.every(k => k === 'hostile'), JSON.stringify(at.slice(0, 5)));
    T.ok('and they are the worse for it', foe.hp < hp0, hp0 + ' -> ' + foe.hp);
  }

  T.section('someone who has given up is not');
  {
    const { f, foe } = stage();
    foe.yielded = true;
    T.ok('they are still there and alive', foe.alive && foe.hp > 0 && f.fighters.includes(foe));
    T.ok('nobody is left to strike', H.foesOf(f).length === 0);
    const hp0 = foe.hp, at = drive();
    T.ok('the driver never swings at them', at.length === 0 && foe.hp === hp0, at.length + ' swings, ' + hp0 + ' -> ' + foe.hp);
  }

  T.section('nor are friends, the down or the gone');
  {
    const { f, foe, p } = stage();
    const mate = Object.assign({}, p, { key: 'v_x', kind: 'villager', alive: true, fled: false, hp: 50 }), blade = Object.assign({}, mate, { key: 'a_x', kind: 'ally' });
    f.fighters.unshift(mate, blade);
    T.ok('friends listed first are passed over', H.foesOf(f).length === 1 && H.foesOf(f)[0] === foe);
    foe.fled = true;
    T.ok('one who ran is gone', H.foesOf(f).length === 0);
    foe.fled = false; foe.hp = 0;
    T.ok('one who is down is down', H.foesOf(f).length === 0);
  }

  T.section('the road bot stands; its friends may still leave');
  {
    const R = require('../endgame-reach'), C = require('../policies/capable');
    const FS = G.fighterState;
    G.fighterState = function () { const st = FS.apply(this, arguments); st.fear = 0; st.curve.aiTag = 'brave'; return st; };
    const party = () => {
      K.newRun(G);
      const v = G.state.village, me = G.villagerId, id = v.roster.find(x => x !== me);
      G.ensureVillagerPositions();
      for (const x of v.roster) v.positions[x] = { mx: 8, my: 8 };
      v.positions[id] = { mx: 2, my: 3 };
      const foe = K.fight(G, 'hushwolf', { party: true }), f = G.tbfight, hurt = f.fighters.find(x => x.villagerId === id && x.kind === 'villager'), p = G.tbFighter('p');
      if (!hurt) throw new Error('The friend did not join');
      foe.hp = foe.maxHp = 2000; f.round = 6;
      // Someone brave and not frightened (fighterState above): only the read of a
      // hopeless fight sends them home. (Fright and a cautious nature have
      // their own way out, which the seal never stopped.)
      Object.assign(hurt, { hp: 15, maxHp: 100, ai: 'brave', _taken: 85, _dealt: 0, _warCried: true });

      return { f, foe, hurt, p };
    };
    let c = party();
    R.standWithThem(c.f);
    T.ok('the road fight is not sealed', !G.contestFleeSealed({ fight: c.f }) && !c.f.noFlee);
    G.tbVillagerTurn(c.hurt);
    T.ok('a badly hurt friend with no hope in it can leave', c.hurt.fled === true);
    c = party();
    R.standWithThem(c.f); c.f.noFlee = true;
    G.tbVillagerTurn(c.hurt);
    T.ok('control: under the old flag the same friend is held in', !c.hurt.fled && G.contestFleeSealed({ fight: c.f }));
    // The bearer's own nerve: capable would run here, and does not while it holds.
    c = party(); c.p.hp = 20; c.p.maxHp = 100;
    const flees = () => { const ctx = { notes: [] }, st = C.fightState(G, ctx, c.f); st.turn = 1; return !!C.shouldFlee(G, ctx, st, c.f, c.p, [c.foe]); };
    T.ok('capable on its own would run', flees());
    R.standWithThem(c.f);
    T.ok('standing with them, it does not', !flees());
    const H2 = { road: {} };
    T.ok('with fewer than three blades up it stops standing, and may run', R.roadTurn(G, c.f, H2) === false && !c.f._roadHold && H2.road.retreats === 1 && flees());
    G.fighterState = FS;
  }
  G.tbfight = null;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
