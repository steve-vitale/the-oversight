#!/usr/bin/env node
'use strict';
// The strangers' gear does what is written on it (minds.js, 2026-12-24), on
// the real turn (tbAlienTurn), each piece beside the same turn without it:
//   the net, the cuffs, the closed square, the read stride, the scream, the
//   slowing cut, the bleeding knife, the scope; the beam kept for its moment.
// What holds or slows you holds a friend the same way. A tick that would kill
// one of yours asks what refuses it, as a blow does.
// Usage: node scripts/godpath/test-stranger-gear.js [seed]
const K = require('./lib'), T = K.reporter('stranger-gear');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 7;

(async () => {
  const G = await K.load({ seed });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village, me = G.villagerId;
  const [a1, a2] = v.roster.filter(x => x !== me && G.npcAge(x) >= 18);
  s.day = 85; G.state.systemArrived = true; v.party = []; v.npcAbilities = {}; s.abilities = []; s.backgroundAbilities = [];
  let water = new Set();
  G.genDetail = () => Array.from({ length: 9 }, (_, y) => Array.from({ length: 9 }, (_, x) => (water.has(x + ',' + y) ? 'water' : 'grass')));
  const solid0 = !!G.cellProps('water').blocks;
  const said = []; const say0 = G.say;
  G.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
  const heard = (re) => said.some(l => re.test(l));

  const you = (o) => Object.assign({ key: 'p', kind: 'player', name: 'You', hp: 100, maxHp: 100, speed: 4, mx: 4, my: 4, alive: true, fled: false, moveLeft: 0 }, o);
  const pal = (o, id) => Object.assign({ key: 'v_' + (id || a1), kind: 'villager', villagerId: id || a1, name: G.displayName(id || a1), hp: 100, maxHp: 100, speed: 4, ai: 'brave', mx: 0, my: 0, alive: true, fled: false }, o);
  // A stranger with its gear and none of its other tricks.
  const them = (pid, o) => Object.assign(G.apBuildFighter(pid, 0, 0), { hp: 200, maxHp: 200, abilities: [], apTurns: 0, apSpent: 0, telegraph: null }, o);
  function fight(...fighters) {
    said.length = 0; water = new Set(); s.health = 100; s.equipped = {};
    const f = G.tbfight = { id: 'gear', fighters, order: fighters.map(x => x.key), turnIdx: 0, round: 2, over: false, result: null, terraform: {} };
    const p = fighters.find(x => x.key === 'p'); if (p) { s.mx = p.mx; s.my = p.my; s.health = p.hp; }
    return f;
  }
  const put = (o, x, y) => { o.mx = x; o.my = y; if (o.key === 'p') { s.mx = x; s.my = y; } };
  const begin = (o) => { const f = G.tbfight; f.turnIdx = f.order.indexOf(o.key); G.tbBeginTurn(); };

  T.section('the net');
  for (const net of [true, false]) {
    const m = them('vex_marlowe', { mx: 3, my: 4 }), p = you();
    if (!net) m.alienTech = [];
    fight(p, m);
    G.tbAlienTurn(m);
    put(p, 7, 4);
    G.tbAlienTurn(m);
    if (!net) { T.ok('control: without the net, walking away marks nothing', !(m.telegraph && m.telegraph.kind === 'apNet')); continue; }
    T.ok('walk away and the ground around you is marked', m.telegraph && m.telegraph.kind === 'apNet' && m.telegraph.cells.some(c => c.cx === 7 && c.cy === 4) && heard(/hum/), JSON.stringify(m.telegraph));
    T.ok('it is shown to you before it acts', m.telegraph.seen === true && !(p.stunned > 0));
    G.tbAlienTurn(m);
    T.ok('still on it, your feet are held', p.stunned === 1);
    T.ok('and nothing else is aimed at you in the same breath', !m.telegraph, JSON.stringify(m.telegraph));
    begin(p);
    T.ok('no steps, hands free', p.moveLeft === 0 && p.acted === false && heard(/Your hands are free/));
    begin(p);
    T.ok('for one turn', p.moveLeft > 0, String(p.moveLeft));
  }
  {
    const m = them('vex_marlowe', { mx: 3, my: 4 }), p = you();
    fight(p, m); G.tbAlienTurn(m); put(p, 7, 4); G.tbAlienTurn(m); put(p, 7, 8);
    G.tbAlienTurn(m);
    T.ok('off the mark, it closes on nothing', !(p.stunned > 0) && heard(/empty ground/));
  }

  T.section('a friend is held the same way, and slowed the same way');
  for (const how of ['held', 'slow', 'free']) {
    const m = them('sarge', { mx: 8, my: 0 }), b = pal({ villagerId: null });
    fight(you({ mx: 0, my: 8 }), m, b);
    if (how === 'held') G.apHoldFeet(b);
    if (how === 'slow') G.applyStatus(b, 'slow', { source: 'a test' });
    G.tbVillagerTurn(b);
    const went = b.mx;
    if (how === 'free') T.ok('control: free, they walk their four', went === 4, String(went));
    if (how === 'slow') T.ok('slowed, a friend walks half', went === 2, String(went));
    if (how === 'held') {
      T.ok('held, a friend does not take a step', went === 0 && heard(/cannot lift a foot/), String(went));
      G.tbVillagerTurn(b);
      T.ok('and walks again the turn after', b.mx > 0 && !b.heldFeet);
    }
  }
  {
    const m = them('sarge', { mx: 1, my: 0 }), b = pal();
    fight(you({ mx: 0, my: 8 }), m, b);
    G.apHoldFeet(b); const hp = m.hp;
    G.tbVillagerTurn(b);
    T.ok('held, their hands still work', m.hp < hp, hp + ' -> ' + m.hp);
    const c = pal({ villagerId: null, ai: 'cautious', hp: 20 });
    fight(you({ mx: 0, my: 8 }), m, c); G.apHoldFeet(c); G.tbVillagerTurn(c);
    const ran = c.fled;
    G.tbVillagerTurn(c);
    T.ok('held, they cannot run either; free, this one does', !ran && c.fled);
  }

  T.section('the warrant');
  {
    const m = them('kess', { mx: 2, my: 4 }), p = you(), b = pal({ mx: 0, my: 8 });
    fight(p, m, b);
    G.tbAlienTurn(m);
    T.ok('your name is read aloud first', m.telegraph && m.telegraph.kind === 'apWarrant' && m.telegraph.only === 'p' && heard(/your name/) && !(p.stunned > 0));
    const key = m.mx + ',' + (m.my + 1);
    T.ok('only the one named has anything to step out of', G.tbDangerCells(null, p).has(key) && !G.tbDangerCells(null, b).has(key));
    G.tbAlienTurn(m);
    T.ok('within reach when it ends, you are cuffed', p.stunned === 1 && heard(/So read/));
    begin(p); G.tbAlienTurn(m); G.tbAlienTurn(m);
    T.ok('once each in a fight', !(m.telegraph && m.telegraph.kind === 'apWarrant') && !(p.stunned > 0));
  }
  {
    const m = them('kess', { mx: 2, my: 4 }), p = you();
    fight(p, m); G.tbAlienTurn(m); put(p, 8, 4); G.tbAlienTurn(m);
    T.ok('out of reach, it is read to nobody', !(p.stunned > 0) && heard(/to nobody/));
    const q = them('kess', { mx: 2, my: 4, alienTech: [] }), p2 = you();
    fight(p2, q); G.tbAlienTurn(q);
    T.ok('control: without the scroll nobody is named', !(q.telegraph && q.telegraph.kind === 'apWarrant'));
  }

  T.section('the stamp');
  {
    const m = them('quill', { mx: 3, my: 4 }), p = you();
    const f = fight(p, m);
    G.tbAlienTurn(m);
    const st = m._apStamp, k = st && st.x + ',' + st.y;
    T.ok('a square on your way out is marked, and said', !!st && f.terraform[k] === 'filed_mark' && st.x === 5 && heard(/of you/), JSON.stringify(st));
    T.ok('marked is not closed', G.tbCanOccupy(p, st.x, st.y));
    G.tbAlienTurn(m);
    T.ok('the turn after, it is closed to you and not to them', f.terraform[k] === 'filed_wall' && !G.tbCanOccupy(p, st.x, st.y) && G.tbCanOccupy(m, st.x, st.y));
    T.ok('and no path goes through it', !(G.findPath(p.mx, p.my, st.x, st.y) || []).length);
    // stand on the next one
    const n = m._apStamp; put(p, n.x, n.y);
    G.tbAlienTurn(m);
    T.ok('it never lands on somebody', f.terraform[n.x + ',' + n.y] !== 'filed_wall' && heard(/Occupied/));
    m.alive = false; G.tbEndCheck();
    T.ok('it all opens when whoever filed it is gone', !Object.values(f.terraform).some(t => /^filed/.test(t)));
  }
  {
    // One open step left: water all round but (5,4). Never taken.
    const m = them('quill', { mx: 3, my: 4 }), p = you();
    const f = fight(p, m);
    T.ok('the test ground really is solid', solid0);
    for (let y = 3; y <= 5; y++) for (let x = 3; x <= 5; x++) if (!(x === 4 && y === 4) && !(x === 3 && y === 4) && !(x === 5 && y === 4)) water.add(x + ',' + y);
    T.ok('control: on open ground that square may be closed', (() => { const w = water; water = new Set(); const r = G.apMayClose(m, 5, 4); water = w; return r; })());
    T.ok('the last open step is never closed', !G.apMayClose(m, 5, 4));
    for (let i = 0; i < 4; i++) G.tbAlienTurn(m);
    T.ok('however long it goes on', G.tbCanOccupy(p, 5, 4) && f.terraform['5,4'] !== 'filed_wall');
    // At the edge, beside them: only the step itself is left to lose.
    fight(p, m); put(p, 0, 0); put(m, 1, 1); water = new Set(['1,0']);
    T.ok('nor the last step of someone at the edge beside them', !G.apMayClose(m, 0, 1));
    // A corner with one gap in it, and the one who files on the far side.
    fight(p, m); put(p, 0, 0); put(m, 5, 5);
    water = new Set(['2,0', '2,1', '2,2', '0,2']);
    T.ok('the gap that joins you to them stays open', !G.apMayClose(m, 1, 2) && !!(G.findPath(0, 0, 5, 4) || []).length);
  }
  {
    // Twelve turns of filing round a bearer and a friend: nobody is ever shut in.
    const m = them('quill', { mx: 4, my: 1 }), p = you({ mx: 1, my: 1 }), b = pal({ mx: 7, my: 7, speed: 0 });
    const f = fight(p, m, b); let ok = true, closed = 0;
    for (let i = 0; i < 12 && !f.over; i++) {
      p.hp = 100; b.hp = 100; m.hp = 200; s.health = 100;
      G.tbAlienTurn(m);
      closed = Object.values(f.terraform).filter(t => t === 'filed_wall').length;
      for (const o of [p, b]) {
        let n = 0; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if ((x || y) && G.tbCanOccupy(o, o.mx + x, o.my + y)) n++;
        if (!n) ok = false;
      }
    }
    T.ok('a whole fight of filing never leaves anyone without a step', ok && closed >= 5, 'closed ' + closed);
  }

  T.section('the read stride');
  for (const scan of [true, false]) {
    const m = them('dr_fenwick', { mx: 2, my: 4, apTurns: 1 }), p = you();
    if (!scan) m.alienTech = [];
    fight(p, m); G.tbAlienTurn(m);
    put(p, 5, 4); G.tbAlienTurn(m);
    const aim = m.telegraph && m.telegraph.aim;
    if (scan) T.ok('the heavy strike is marked where your next step goes', aim && aim.x === 6 && aim.y === 4 && heard(/next step goes/), JSON.stringify(aim));
    else T.ok('control: without the scanner, where you stand', aim && aim.x === 5, JSON.stringify(aim));
  }

  T.section('the scream');
  for (const amp of [true, false]) {
    const m = them('howl', { mx: 2, my: 4, apTurns: 2 }), p = you();
    if (!amp) m.alienTech = [];
    fight(p, m); G.tbAlienTurn(m);
    T.ok(amp ? 'the scream is shown a turn ahead' : 'control: the plain heavy strike is too', m.telegraph && m.telegraph.kind === 'apHeavy' && heard(amp ? /SCREAM goes/ : /HEAVY STRIKE/));
    G.tbAlienTurn(m);
    T.ok(amp ? 'whoever it finds goes back one square' : 'and throws nobody', Math.max(Math.abs(p.mx - 4), Math.abs(p.my - 4)) === (amp ? 1 : 0) && (!amp || p.mx === 5) && p.hp < 100 && s.mx === p.mx, p.mx + ',' + p.my);
  }
  {
    const m = them('howl', { mx: 7, my: 4 }), p = you({ mx: 8, my: 4 });
    fight(p, m);
    T.ok('the edge stops it', !G.apThrowBack(m, p) && p.mx === 8);
    put(p, 4, 4); put(m, 3, 4); water.add('5,4');
    T.ok('a wall stops it', !G.apThrowBack(m, p) && p.mx === 4);
    water = new Set();
    const b = pal({ mx: 5, my: 4 }); G.tbfight.fighters.push(b);
    T.ok('a person stops it', !G.apThrowBack(m, p));
    put(b, 0, 0);
    const o = them('sarge', { mx: 8, my: 8 }); G.tbfight.fighters.push(o);
    o.telegraph = { kind: 'apHeavy', cells: [{ cx: 5, cy: 4 }], aim: { x: 5, y: 4 } };
    const know = G.encTelegraphKnown; G.encTelegraphKnown = () => false;
    T.ok('never onto a mark you could not read', !G.apThrowBack(m, p));
    G.encTelegraphKnown = () => true;
    T.ok('onto one you could, yes', G.apThrowBack(m, p) && p.mx === 5);
    G.encTelegraphKnown = know;
  }

  T.section('the cut that slows, the cut that bleeds');
  for (const [pid, st] of [['rax_dentist', 'slow'], ['howl', 'bleed']]) for (const gear of [true, false]) {
    const m = them(pid, { mx: 3, my: 4 }), p = you(), b = pal({ mx: 3, my: 5 });
    if (!gear) m.alienTech = [];
    fight(p, m, b); G.tbAlienTurn(m);
    const hit = [p, b].find(o => o.hp < 100);
    T.ok(gear ? `${pid}: the blow leaves ${st}` : `control: ${pid} without it leaves nothing`, !!hit && !!G.hasStatus(hit, st) === gear, hit && hit.key);
  }

  T.section('a tick asks what refuses it');
  for (const held of [['molt'], []]) {
    const m = them('howl', { mx: 8, my: 8 }), b = pal({ hp: 1, mx: 0, my: 0 }, a2);
    v.npcAbilities = v.npcAbilities || {}; v.npcAbilities[a2] = held; G.npcNeeds(a2).hunger = 0;
    fight(you(), m, b);
    G.applyStatus(b, 'bleed', { source: 'a test', by: m.key });
    G.seTickFighter(b); G.seTickFighter(b); // the first tick finishes nobody (first_tick_spares)
    if (!held.length) { T.ok('control: holding nothing, they fall, off the roster and on record', !b.alive && !v.roster.includes(a2) && v.fallen.some(x => x.villagerId === a2)); }
    else T.ok('Molt is asked, and they stand', b.alive && b.hp > 0 && v.roster.includes(a2), b.alive + ' ' + b.hp);
  }

  T.section('the beam, kept for its moment');
  const raises = (pid, hp, scared) => {
    const m = them(pid, { mx: 1, my: 4, apTurns: 1, alienTech: [] }), p = you({ hp });
    fight(p, m);
    if (scared) G.applyStatus(p, 'fear', { turns: 3, silent: true });
    return { up: !!G.apMaybeBeamAttack(m, p), line: said.slice(-1)[0] || '' };
  };
  T.ok('Vex keeps it while the prey is whole, and shows it', !raises('vex_marlowe', 100).up && /Not yet/.test(said.slice(-1)[0]));
  T.ok('and raises it once they are hurt', raises('vex_marlowe', 60).up);
  T.ok('Sable does not point it at someone already afraid', !raises('countess_sable', 60, true).up && /puts the weapon away/.test(said.slice(-1)[0]));
  T.ok('and does at someone who is not', raises('countess_sable', 60).up);
  T.ok('Rax does not point it at someone it would finish', !raises('rax_dentist', 60).up && /end of it/.test(said.slice(-1)[0]));
  // C45: a beam is the Searcaster's strike (130 or more through nothing), so only a body that
  // can take one is left standing by it.
  T.ok('and does at someone it would leave standing', raises('rax_dentist', 200).up);
  T.ok('Howl raises it at anyone, as before', raises('howl', 100).up && raises('howl', 30).up);

  T.section('the scope');
  for (const [pid, waits] of [['vex_marlowe', false], ['rax_dentist', true]]) {
    G.tbfight = null; let got = null; const start0 = G.startAlienCombat;
    G.startAlienCombat = (f) => { got = f; return null; };
    try { G.apStartEncounter(pid, { at: { mx: 1, my: 1 }, unaware: true, met: true }); } finally { G.startAlienCombat = start0; }
    T.ok(waits ? 'control: caught unaware, another loses a turn' : 'the scope is never caught unaware', !!got && (got.hesitate > 0) === waits, got && String(got.hesitate));
  }
  G.tbfight = null; G.say = say0;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
