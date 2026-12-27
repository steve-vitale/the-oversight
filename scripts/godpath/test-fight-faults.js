#!/usr/bin/env node
'use strict';
// Six fight faults from the lead's list (2026-12-26), each as a prepared
// case beside its control:
//   the free blow at your back is no die: raised or not, which you can see,
//     and the card says when it would finish you;
//   one swing is answered once (a predator's close maul was followed by the
//     answer to the miss); Vex keeps her beam at one who leaves whole;
//   those who will not hit the nearly down hold every blow, not the plain one;
//   the rich with nothing left to buy with think of leaving; a stranger
//     stands in a village's field fight in the whole body they wear.
// Usage: node scripts/godpath/test-fight-faults.js [seed]
const K = require('./lib'), T = K.reporter('fight-faults');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 7;

(async () => {
  const G = await K.load({ seed });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village, me = G.villagerId;
  const others = v.roster.filter(x => x !== me && G.npcAge(x) >= 18);
  s.day = 85; G.state.systemArrived = true; v.party = []; v.npcAbilities = {}; s.abilities = []; s.backgroundAbilities = []; s.equipped = {};
  const said = []; const say0 = G.say, fb0 = G.feedback;
  G.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
  G.feedback = function (t) { said.push(String(t)); return fb0.apply(this, arguments); };
  const heard = (re) => said.some(l => re.test(l));

  T.section('one swing, one answer');
  {
    const region0 = G.state.region, rnd0 = Math.random;
    G.state.region = 'na_eastern_woodlands';
    // Every die the same: a knife's swing that misses, at a set distance.
    s.equipped = { weapon: { itemId: 'stone_knife' } };
    const swing = (d) => {
      s.mx = 1; s.my = 4; s.health = 100; said.length = 0;
      s.animal = { id: 'black_bear', mx: 1 + d, my: 4, aware: 0, stamina: 1, pstate: 'graze', edgeTurns: 0, wild: true };
      Math.random = () => 0.97;
      try { G.huntAnimal(); } finally { Math.random = rnd0; }
      return { lost: 100 - s.health, wounds: said.filter(l => /\(-\d+ HP\)/.test(l)).length, still: !!s.animal && s.animal.pstate, told: heard(/does not run/), said: said.slice() };
    };
    const near = swing(1);
    T.ok('a close swing that misses costs one wound, the maul', near.wounds === 1 && near.lost >= 8 && near.lost <= 17, JSON.stringify(near));
    T.ok('and it still comes on: a miss does not make it harmless', !!near.still && near.told && !near.said.some(l => /bolts/.test(l)), JSON.stringify(near));
    const a = { id: 'black_bear', mx: 5, my: 4, aware: 0, pstate: 'graze' };
    s.health = 100; said.length = 0; G.encMissReact(a, G.encAnimalDef('black_bear'));
    T.ok('control: a miss it has not yet answered is answered with a wound', s.health < 100 && a.pstate === 'advancing', String(s.health));
    s.animal = null; s.equipped = {}; G.state.region = region0;
  }

  const you = (o) => Object.assign({ key: 'p', kind: 'player', name: 'You', hp: 100, maxHp: 100, speed: 4, mx: 4, my: 4, alive: true, fled: false, moveLeft: 0 }, o);
  const pal = (o) => Object.assign({ key: 'v_a', kind: 'villager', villagerId: null, name: 'A friend', hp: 100, maxHp: 100, speed: 4, ai: 'brave', mx: 5, my: 4, alive: true, fled: false }, o);
  const them = (pid, o) => Object.assign(G.apBuildFighter(pid, 0, 0), { hp: 100, maxHp: 100, abilities: [], alienTech: [], apTurns: 0, apSpent: 0, telegraph: null }, o);
  G.genDetail = () => Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => 'grass'));
  const fight = (...fighters) => {
    said.length = 0;
    G.tbfight = { id: 'faults', fighters, order: fighters.map(x => x.key), turnIdx: 0, round: 2, over: false, result: null, terraform: {} };
    const p = fighters.find(x => x.key === 'p'); if (p) { s.mx = p.mx; s.my = p.my; s.health = p.hp; }
  };

  T.section('a beam kept for the hurt is kept as they leave');
  {
    const safe0 = G.isSafeTile; G.isSafeTile = () => false; // out in the land, not at Haven
    const place = (pid, hp, lastD) => {
      said.length = 0; G.tbfight = null; s.health = hp; s.mx = 4; s.my = 7;
      G.state.strangerNear = { pid, tx: G.map.px, ty: G.map.py, mx: 4, my: 4, intent: 'hunt', lastD };
      return G.state.strangerNear;
    };
    let n = place('vex_marlowe', 100, 2);
    T.ok('whole, and in her sight: nothing says she raises it as you turn', G.standoffLeave().kind === 'blocked', JSON.stringify(G.standoffLeave()));
    G.monsterTurn();
    T.ok('pulling away whole, she keeps it, is seen to, and comes on', !n.raised && heard(/Too fresh/) && n.my > 4, JSON.stringify({ raised: n.raised, my: n.my }));
    n = place('vex_marlowe', 100, 2); s.my = 8; G.monsterTurn();
    T.ok('at the edge, whole, she keeps it too', !n.raised, String(n.raised));
    n = place('vex_marlowe', 60, 2);
    T.ok('hurt, turning to go says she will raise it', G.standoffLeave().kind === 'raise', JSON.stringify(G.standoffLeave()));
    G.monsterTurn();
    T.ok('and pulling away hurt, she does', n.raised === true);
    n = place('howl', 100, 2); G.monsterTurn();
    T.ok('control: Howl keeps nothing back', n.raised === true);
    G.isSafeTile = safe0; G.state.strangerNear = null; s.health = 100;
  }

  T.section('restraint holds every blow');
  {
    // heavy strike: due on their third turn
    const winds = (pid, hp, o) => { const m = them(pid, Object.assign({ mx: 4, my: 4, apTurns: 2 }, o)); fight(you({ mx: 0, my: 8 }), pal({ hp }), m); G.apChooseTarget = () => G.tbfight.fighters[1]; G.tbAlienTurn(m); return m; };
    const pick0 = G.apChooseTarget;
    try {
      for (const pid of ['sarge', 'old_tam']) {
        const m = winds(pid, 15);
        T.ok(pid + ' does not wind up at someone nearly down', !(m.telegraph && m.telegraph.kind === 'apHeavy') && heard(/checks the blow/), JSON.stringify(m.telegraph && m.telegraph.kind));
        T.ok('control: at someone standing, ' + pid + ' does', (winds(pid, 100).telegraph || {}).kind === 'apHeavy');
      }
      T.ok('control: Kess spares nobody', (winds('kess', 15).telegraph || {}).kind === 'apHeavy');
      const sore = winds('sarge', 15, { _lastHurtBy: 'v_a' });
      T.ok('hurt by that very person, Sarge answers (as with the plain blow)', (sore.telegraph || {}).kind === 'apHeavy', JSON.stringify(sore.telegraph && sore.telegraph.kind));
      const full = winds('sarge', 100).telegraph.dmg, held = winds('old_tam', 100).telegraph.dmg;
      T.ok('Old Tam pulls the heavy strike as he pulls the plain one', held < full, JSON.stringify({ held, full }));
      const lands = (pid, hp) => { const m = winds(pid, 100), t = G.tbfight.fighters[1]; t.hp = hp; said.length = 0; G.tbAlienTurn(m); return hp - t.hp; };
      T.ok('nearly down by the time it falls: Old Tam turns it aside', lands('old_tam', 20) === 0 && heard(/checks the blow/));
      T.ok('control: it falls on one who still stands', lands('old_tam', 90) > 0);
    } finally { G.apChooseTarget = pick0; }
    const beam = (hp, pid) => { const p = you({ mx: 7, my: 4, hp }), m = them(pid || 'sarge', { mx: 4, my: 4, hp: 50, apTurns: 5 }); fight(p, m); G.tbfight._beamCooldown = 0; return { p, m, up: G.apMaybeBeamAttack(m, p) }; };
    T.ok('Sarge does not raise the beam at a bearer nearly down', beam(20).up === false && heard(/checks the blow/));
    const b = beam(100);
    T.ok('control: at one who stands, he does', b.up === true);
    b.p.hp = s.health = 20; const shot = G.apFireBeam(b.m);
    T.ok('nearly down since, he does not fire it', shot.dmg === 0 && b.p.hp === 20, JSON.stringify(shot));
    const k = beam(100, 'kess'); k.p.hp = s.health = 20;
    T.ok('control: Kess fires', (G.apFireBeam(k.m) || {}).hit === 'p');
    s.health = 100;
  }

  T.section('rich, with nothing left to buy with');
  {
    const ap = G.apState();
    const at = (pid, purse, hp) => {
      ap.met[pid] = { encounters: 0 }; if (purse != null) ap.met[pid].purse = purse;
      const m = them(pid, { mx: 4, my: 4, hp }); fight(you({ mx: 8, my: 8 }), m);
      G.apApplyWealthStance(pid, m);
      const look = G.apStareRead(pid, m, 0).turns; G.tbAlienTurn(m);
      return { stance: m._stance, enraged: !!m._enraged, look, gone: !!m.fled };
    };
    const spent = at('vex_marlowe', 0, 30), can = at('vex_marlowe', 1, 30), fresh = at('vex_marlowe', null, 30);
    T.ok('badly hurt with an empty purse, Vex breaks off and does not rage', spent.stance === 'retreating' && !spent.enraged && spent.gone, JSON.stringify(spent));
    T.ok('and a look would turn her, hurt', at('vex_marlowe', 0, 50).look === true);
    T.ok('control: with one more body to buy she rages and stays', can.stance === 'enraged' && can.enraged && !can.look && !can.gone, JSON.stringify(can));
    T.ok('control: so does one who has bought nothing yet', fresh.stance === 'enraged' && !fresh.gone, JSON.stringify(fresh));
    T.ok('whole, an empty purse changes nothing', at('vex_marlowe', 0, 100).stance === 'normal');
    delete ap.met.vex_marlowe;
  }

  T.section('a whole body in the field');
  {
    G.tbfight = null;
    const ff0 = G.fieldFight, t0 = G.npcTemper, n0 = G.npcNeeds, r0 = Math.random, ap = G.apState(), pid = 'vex_marlowe';
    let body = null, left = null;
    const go = (gone, mHpLeft) => {
      ap.met[pid] = { encounters: 0 }; if (gone) ap.met[pid].hurt = { missing: gone, day: s.day };
      G.apActive()[pid] = { enteredDay: 80, lastActionDay: 85 };
      G.npcTemper = () => 'bold'; G.npcNeeds = () => ({ fear: 0 }); Math.random = () => 0;
      G.fieldFight = (vid, mdef, m) => { body = { hp: m.hp, max: m.maxHp, def: mdef.hp }; return { outcome: 'vFlee', mHpLeft }; };
      try { G.apVillagerRetaliate(pid, others[0]); } finally { G.fieldFight = ff0; G.npcTemper = t0; G.npcNeeds = n0; Math.random = r0; }
      const e = (ap.met[pid].ends || []).slice(-1)[0]; left = e && e.hp;
    };
    const max = G.apBodyMax(pid);
    go(0, max / 2);
    T.ok('the village meets the body the bearer would', !!body && body.hp === max && body.max === max, JSON.stringify({ body, max }));
    T.ok('and what is left of it is written down as its share', left === 0.5, String(left));
    go(30, max - 30);
    T.ok('less what it is still missing', !!body && body.hp === max - 30 && body.max === max, JSON.stringify(body));
    delete ap.met[pid]; delete G.apActive()[pid];
    // The real field fight, one villager alone against each body.
    const wins = (hp) => {
      let w = 0;
      for (let i = 0; i < 40; i++) {
        K.newRun(G);
        const one = G.state.village.roster.filter(x => x !== G.villagerId)[i % 5];
        const r = G.fieldFight(one, { id: 'alien_' + pid, name: 'x', alienPid: pid, attack: { name: 'alien strike', damage: [10, 16] }, hp: [hp, hp], speed: 4, wave: 2 }, { name: 'x' }, {});
        if (r.outcome === 'vKill') w++;
      }
      return w;
    };
    const whole = wins(max), fifth = wins(20);
    T.ok('one villager alone does not fell a whole stranger every time', whole < 36, whole + '/40');
    T.ok('control: in the 20 health they used to be given, always', fifth >= 38, fifth + '/40');
  }

  T.section('the free blow at your back');
  {
    // Beside it, your turn, nothing of yours that slips or stops a blow.
    const scene = (id, hp, o) => {
      G.tbfight = null; G.over = false; G.won = false; K.newRun(G);
      const me = G.state.scholar; me.health = 100; me.equipped = {}; me.abilities = []; me.backgroundAbilities = []; me.inventory = [];
      const r = K.fight(G, id, { px: 4, py: 4, mx: 5, my: 4 }), p = G.tbFighter('p'), m = G.tbfight.fighters.find(x => x.kind === 'monster');
      p.hp = me.health = hp; m.telegraph = (o || {}).up ? { kind: 'test', dmg: m.mdef.attack.damage, cells: [], turnsLeft: 1, attackName: m.mdef.attack.name } : null;
      return { p, m, r };
    };
    const known0 = G.encTelegraphKnown; let felt = true;
    G.encTelegraphKnown = () => felt;
    const card = () => (G.fightChoices().choices || []).find(c => c.id === 'escape:haul');
    // What leaving took, over many tries: one answer, or a die.
    const takes = (id, hp, o) => {
      const seen = new Set();
      for (let i = 0; i < 12; i++) {
        scene(id, hp, o);
        const td = G.tbDamage; let first = null;
        G.tbDamage = function (k, n) { if (k === 'p' && first == null) first = n; return td.apply(this, arguments); };
        try { G.fightChoose('escape:haul'); } finally { G.tbDamage = td; }
        seen.add(first);
      }
      return [...seen];
    };
    try {
      const [lo, hi] = G.data.monsters.find(x => x.id === 'editor').attack.damage;
      const down = takes('editor', 100), up = takes('editor', 100, { up: true });
      T.ok('nothing raised, it lands at its lightest, every time', down.length === 1 && down[0] === lo, JSON.stringify(down));
      T.ok('already raised, at its hardest, every time', up.length === 1 && up[0] === hi, JSON.stringify(up));
      scene('editor', 100); const a = card();
      T.ok('the card says nothing is raised, and does not say it would finish you', /not raised, so its lightest/.test(a.promise) && !/would die/.test(a.promise) && a.check.finishes === false, a.promise);
      scene('editor', 100, { up: true }); const b = card();
      T.ok('the same health with its attack up: the card says that would finish you', /free blow, raised, so its hardest/.test(b.promise) && /You would die/.test(b.promise) && b.check.finishes === true, b.promise);
      scene('editor', 35); const c = card();
      T.ok('at 35 health the card says so before you press it', /You would die/.test(c.promise) && !/You get clear\./.test(c.promise), c.promise);
      scene('hushwolf', 35); const d = card();
      T.ok('control: a wolf at 35 health would not', !/would die/.test(d.promise) && d.check.blows.length === 1, d.promise);
      felt = false; scene('editor', 35); const e = card();
      T.ok('never felt it: the card says you do not know, and not that it kills', /Not yet felt/.test(e.promise) && !/would die/.test(e.promise) && e.check.finishes === false, e.promise);
    } finally { G.encTelegraphKnown = known0; }
    // The word is kept: what it says would finish you does.
    G.encTelegraphKnown = () => true;
    let said1 = 0, died = 0, lied = 0;
    for (const id of ['editor', 'mirror_stag', 'hushwolf', 'moderator']) for (const hp of [20, 40, 70, 95]) for (const up of [false, true]) {
      scene(id, hp, { up }); const q = card(); if (!q || !q.check.blows.length) continue;
      const p = G.tbFighter('p'), td = G.tbDamage; let left = null;
      G.tbDamage = function (k) { const r = td.apply(this, arguments); if (k === 'p' && left == null) left = p.hp; return r; };
      try { G.fightChoose('escape:haul'); } finally { G.tbDamage = td; }
      const dead = left != null && left <= 0;
      if (q.check.finishes) said1++; if (dead) died++; if (dead !== q.check.finishes) lied++;
    }
    T.ok('and it keeps its word, both ways', said1 > 5 && died > 5 && lied === 0, JSON.stringify({ said1, died, lied }));
    G.encTelegraphKnown = known0; G.tbfight = null; G.over = false; G.won = false;
  }
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
