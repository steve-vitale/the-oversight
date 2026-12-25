'use strict';
// Whoever came by muster walks in on what they mustered against until their own
// temper can act (engine/combat.js villagerDecide walkIn; titans.js placeBlade
// stamps `mustered`). Their temper is not rewritten, the hurt do not walk in,
// and nobody in an ordinary fight is changed.
const K = require('./lib'), T = K.reporter('muster-walk-in');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const C = globalThis.Scattering.combat, open = () => false;
  const titan = o => Object.assign({ key: 'm_0', kind: 'monster', alive: true, fled: false, battleSize: 10, hp: 900, maxHp: 900, mx: 13, my: 6 }, o);
  const bearer = { key: 'p', kind: 'player', alive: true, fled: false, hp: 100, maxHp: 100, mx: 1, my: 10 };
  const blade = o => Object.assign({ key: 'a_x', kind: 'ally', villagerId: 'x', alive: true, fled: false, speed: 3, hp: 100, maxHp: 100, mx: 2, my: 10, ai: 'helpful', fleeLine: 0.7, mustered: true }, o);
  const run = (b, m, turns, danger) => {
    const seen = [];
    for (let i = 0; i < turns; i++) {
      const d = C.villagerDecide(b, [bearer, b, m], open, danger || new Set(), null, 24);
      for (const [x, y] of d.moves) { b.mx = x; b.my = y; }
      seen.push(d.action.type);
    }
    return { off: C.distanceToBody(b.mx, b.my, m), seen };
  };

  T.section('the helpful walk in, then act as they always do');
  const h = blade(), hr = run(h, titan(), 6);
  T.ok('a mustered helpful blade 11 squares off reaches it and strikes', hr.off <= 1 && hr.seen.includes('strike'), JSON.stringify(hr));
  T.ok('their temper is still their own', h.ai === 'helpful');
  const plain = run(blade({ mustered: false }), titan(), 6);
  T.ok('control: the same blade who did not muster stays by the bearer and never strikes', plain.off > 3 && !plain.seen.includes('strike'), JSON.stringify(plain));
  const hurtFriend = blade(); bearer.hp = 50;
  const d = C.villagerDecide(hurtFriend, [bearer, hurtFriend, titan()], open, new Set(), null, 24);
  T.ok('a hurt bearer still comes first for the helpful', d.action.type === 'help');
  bearer.hp = 100;

  T.section('the cautious walk to the edge of what they back off from, and no nearer');
  const c = run(blade({ ai: 'cautious', fleeLine: 0.5 }), titan(), 8);
  T.ok('they stand 5 squares off and wait', c.off === 5 && c.seen.every(a => a === 'wait'), JSON.stringify(c));
  const c0 = run(blade({ ai: 'cautious', fleeLine: 0.5, mustered: false }), titan(), 8);
  T.ok('control: not mustered, they do not come closer', c0.off === 11, JSON.stringify(c0));

  T.section('falling back wins over walking in');
  const w = run(blade({ hp: 60 }), titan(), 6);
  T.ok('a helpful blade hurt past their own line does not walk in', w.off > 3, JSON.stringify(w));
  const w0 = run(blade({ hp: 75 }), titan(), 6);
  T.ok('control: hurt, but not past it, they do', w0.off <= 1, JSON.stringify(w0));

  T.section('a marked square on the way: they wait for the blow');
  const wall = new Set(); for (let y = 0; y <= 24; y++) for (let x = 4; x <= 6; x++) wall.add(x + ',' + y);
  const stop = blade(), sr = run(stop, titan(), 3, wall);
  T.ok('a helpful blade halts short of the marks and does not turn back', stop.mx === 3 && sr.seen.every(a => a === 'wait'), JSON.stringify([stop.mx, stop.my, sr]));
  const on = run(stop, titan(), 5);
  T.ok('the blow lands, the marks clear, and they walk on', on.off <= 1, JSON.stringify(on));
  const gap = new Set([...wall].filter(k => !k.endsWith(',10'))), through = blade();
  run(through, titan(), 4, gap);
  T.ok('control: a clear way through the marks is taken', through.mx > 6, String(through.mx));

  T.section('the brave are as they were');
  const b1 = run(blade({ ai: 'brave', fleeLine: 0.4 }), titan(), 4), b2 = run(blade({ ai: 'brave', fleeLine: 0.4, mustered: false }), titan(), 4);
  T.ok('mustered or not, the same turns', JSON.stringify(b1) === JSON.stringify(b2), JSON.stringify([b1, b2]));

  T.section('the muster stamps its own, wherever they come from');
  const vid = (G.state.village.roster || []).find(id => id !== G.villagerId);
  const def = G.titanDef('herald');
  G.startCombat && (G.tbfight = { id: 't', fighters: [Object.assign({}, bearer, { mx: 4, my: 4 }), { key: 'v_' + vid, kind: 'villager', villagerId: vid, name: 'Here', alive: true, fled: false, hp: 80, maxHp: 100, mx: 5, my: 5 }, titan({ battleSize: undefined, mx: 8, my: 8 })], order: ['p'], round: 1, over: false });
  const st = (G.state.titans = G.state.titans || {}, G.state.titans.musters = G.state.titans.musters || {}, G.state.titans);
  st.musters.herald = { allies: [{ vid: 'far_1', villageId: 'v_far', name: 'Far', hp: 90 }], haven: [vid], turned: {} };
  G.titanInjectAllies('herald');
  const far = G.tbfight.fighters.find(f => f.villagerId === 'far_1'), here = G.tbfight.fighters.filter(f => f.villagerId === vid);
  T.ok('fixture: the herald is a titan', !!def);
  T.ok('a blade from another village is stamped', !!far && far.mustered === true, JSON.stringify(far));
  T.ok('one of ours already in the fight is stamped, and stays one body', here.length === 1 && here[0].mustered === true && here[0].kind === 'villager', JSON.stringify(here));
  T.ok('the bearer is not', !G.tbfight.fighters.find(f => f.key === 'p').mustered);
  T.done();
})();
