'use strict';
// What a fight says is what it does: faults w15 found while playing the
// wide beasts and the learned answers (2026-12-26), each with a prepared case.
//   --control-want    bursts are declared from four squares off again
//   --control-sight   sight stops at the ninth square again
//   --control-ratio   the followers sharpen your friends' blows again
//   --control-eater   it grows by single meals of 1000 kcal only, and never finds the pack
//   --control-attack  the attack on a neighbour leaves no wound
//   --control-slot    the Timeslot cuts away from its own blow
// Each control must fail.
const K = require('./lib');
const on = k => process.argv.includes('--control-' + k);
const T = K.reporter('fight-faults' + (process.argv.some(a => /^--control-/.test(a)) ? ' (control)' : ''));

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  let said = []; const say = G.say; G.say = function (t) { said.push(String(t)); return say.apply(this, arguments); };
  const meet = (id, ground = 'grass') => {
    K.newRun(G, 'Columbus, Ohio'); let at = null;
    G.map.tiles.forEach((r, y) => r.forEach((t, x) => { if (!at && !['haven', 'ruin'].includes(t.type) && Math.abs(x - 4) + Math.abs(y - 4) > 2) at = [x, y]; }));
    [G.map.px, G.map.py] = at; G.state.village.party = []; G.state.scholar.insideHaven = false; G.state.scholar.inventory = []; G.state.scholar.day = 40;
    if (ground) for (const r of G.genDetail(...at)) r.fill(ground);
    G.startCombat(id); const f = G.tbfight, p = G.tbFighter('p'), m = f.fighters.find(q => q.kind === 'monster');
    f.fighters = f.fighters.filter(q => q === p || q === m); f.terraform = {};
    p.hp = p.maxHp = 1e5; G.state.scholar.health = 1e5; m.hp = m.maxHp = 1e5; m.telegraph = null; m.approach = null; m.beamPhase = undefined; said = [];
    return { f, p, m };
  };
  const marksYou = S => !!S.m.telegraph && (S.m.telegraph.cells || []).some(c => c.cx === S.p.mx && c.cy === S.p.my);
  const bursting = S => !!S.m.telegraph && (S.m.telegraph.pattern || {}).type === 'burst';

  T.section('a burst is wound up from where it can reach you');
  {
    if (on('want')) { const W = G.encWantRange; G.encWantRange = function (m, pat) { return pat.type === 'burst' ? 4 : W.call(this, m, pat); }; }
    const stand = (S, turns) => { let n = 0, on = 0, hurt = 0; for (let t = 0; t < turns && !S.f.over; t++) { const was = S.m.telegraph, h = S.p.hp; G.tbMonsterTurn(S.m); hurt += h > S.p.hp; if (S.m.telegraph !== was && bursting(S)) { n++; on += marksYou(S); } S.f.round++; } return { n, on, hurt }; };
    for (const id of ['belltoad', 'drumbelly_tanuki', 'callback']) {
      const S = meet(id); S.m.mx = 3; S.m.my = 3; S.p.mx = 7; S.p.my = 6;
      const r = stand(S, 24);
      T.ok(id + ': every burst it winds up marks somebody who stands still', r.n > 0 && r.on === r.n && r.hurt > 0, JSON.stringify(r));
    }
    // the eel: water carries it, dry ground does not
    const eel = wet => { const S = meet('living_wire'); const d = G.genDetail(G.map.px, G.map.py); S.m.mx = 4; S.m.my = 4; S.p.mx = 6; S.p.my = 4; if (wet) { d[4][5] = 'water'; d[5][5] = 'water'; } S.m.speed = 0; let was = null; for (let t = 0; t < 12 && !bursting(S); t++) { G.tbMonsterTurn(S.m); S.f.round++; } const mark = marksYou(S), b = bursting(S), h = S.p.hp; for (let t = 0; t < 4 && S.m.telegraph; t++) { was = S.m.telegraph; G.tbMonsterTurn(S.m); if (S.m.telegraph !== was) break; } return { b, mark, hurt: h > S.p.hp }; };
    const dry = eel(false), wet = eel(true);
    T.ok('on dry ground the eel\'s discharge does not reach you', dry.b && !dry.mark && !dry.hurt, JSON.stringify(dry));
    T.ok('at the water\'s edge it does', wet.b && wet.mark && wet.hurt, JSON.stringify(wet));
  }

  T.section('on a titan\'s ground you see past the ninth square');
  {
    if (on('sight')) { const C = G.canSee; G.canSee = function (a, b, c, d) { return Math.max(a, b, c, d) > 9 ? false : C.call(this, a, b, c, d); }; }
    const S = meet('hushwolf'); S.f.gridSize = 12; const last = G.tbGridMax(); // a titan's ground (startCombat)
    T.ok('its ground is twelve squares wide', last === 11, last);
    T.ok('open ground out there does not hide anybody', G.canSee(11, 11, 11, 7) && G.canSee(3, 10, 11, 10) && G.canSee(2, 2, 11, 11));
    G.genDetail(G.map.px, G.map.py)[8][8] = 'wall';
    T.ok('a wall in between still does', !G.canSee(6, 8, 11, 8) && !G.canSee(6, 6, 11, 11));
    G.tbfight = null;
    T.ok('on the map a line off its nine squares is still no line', !G.canSee(7, 7, 11, 11));
  }

  T.section('the Influencer: its followers sharpen its own blow');
  {
    if (on('ratio')) { const D = G.tbDamage; G.tbDamage = function (k, d, l, by, o) { const t = this.tbFighter(k), b = by && this.tbFighter(by); if (b && b.sigInfl) { const n = b.sigInfl.followers; b.sigInfl.followers = 0; const r = D.call(this, k, d, l, by, o); b.sigInfl.followers = n; return r; } if (t && t.sigInfl && by !== 'p') d = Math.round(d * (1 + t.sigInfl.followers * 0.1)); return D.call(this, k, d, l, by, o); }; }
    const S = meet('influencer'); const v = { ...S.p, key: 'v_1', kind: 'villager', name: 'Ann', villagerId: null, hp: 1e5, maxHp: 1e5 }; S.f.fighters.push(v);
    const took = (key, by) => { const t = G.tbFighter(key), h = t.hp; G.tbDamage(key, 200, 'a blow', by); return h - t.hp; };
    S.m.sigInfl = { followers: 0, maxF: 4, cycle: 0 }; const you0 = took('p', S.m.key), it0 = took(S.m.key, 'v_1');
    S.m.sigInfl.followers = 4; const you4 = took('p', S.m.key), it4 = took(S.m.key, 'v_1');
    T.ok('with four followers its blow lands harder, by the four tenths they add', Math.abs(you4 / you0 - 1.4) < 0.06, [you0, you4].join(' -> '));
    T.ok('a friend\'s blow on it does not', it4 === it0, [it0, it4].join(' -> '));
  }

  T.section('the Eater: it grows on what it has eaten, and it eats your pack');
  {
    const food = (o = {}) => Object.assign({ id: 'dried_meat', itemId: 'dried_meat', name: 'Dried Meat', units: 8, kcalEach: 250, kg: 0.1 }, o);
    const S = meet('eater'); let n = 0; const rich = G.tbFindRichestFood;
    G.tbFindRichestFood = () => (n++ < 5 ? { kcal: 420, cell: 'tree', x: 0, y: 0, secret: { yield: 3 }, tile: {}, detail: [[]] } : { kcal: 0 });
    if (on('eater')) { G.playerPackKcal = () => 0; }
    S.m.mx = 1; S.m.my = 1; S.p.mx = 7; S.p.my = 7; S.m.speed = 0;
    const HB = globalThis.MonsterBehaviorHooks, turn = () => { said = []; HB.sigEater(G, S.m); if (on('eater')) S.m.sigEater.growth = 0; };
    turn(); turn(); const g2 = S.m.sigEater.growth; turn(); const g3 = S.m.sigEater.growth, told = said.join(' ');
    T.ok('two small meals are not enough yet; the third takes it past 1000 kcal, and it says so', g2 === 0 && g3 === 15 && /\+15 damage growth/.test(told), [g2, g3, told.slice(0, 160)].join(' | '));
    const blow = g => { S.m.sigEater.growth = g; const h = S.p.hp; G.tbDamage('p', 100, 'Gorge', S.m.key); return h - S.p.hp; };
    T.ok('and its blow lands harder for it', blow(15) > blow(0)); S.m.sigEater.growth = g3;
    G.state.scholar.inventory = [food()]; turn();
    T.ok('across the ground it leaves your pack alone', G.state.scholar.inventory[0].units === 8 && !/YOUR PACK/.test(said.join(' ')));
    S.p.mx = 1 + G.fighterSize(S.m); S.p.my = 2; const e0 = S.m.sigEater.eaten; turn();
    T.ok('beside any part of it, it takes 500 kcal of real food, and says so', G.state.scholar.inventory[0].units === 6 && S.m.sigEater.eaten - e0 >= 500 && /YOUR PACK\. \(-500 kcal/.test(said.join(' ')), JSON.stringify([G.state.scholar.inventory.map(i => i.units), said.slice(-1)]));
    G.state.scholar.inventory = [food({ bonded: true })]; turn();
    T.ok('what is bonded to you it does not eat, nor say it has', G.state.scholar.inventory[0].units === 8 && !/YOUR PACK/.test(said.join(' ')));
    G.tbFindRichestFood = rich;
  }

  T.section('somebody at Haven is attacked: said as it ended, and the wounds are real');
  {
    if (on('attack')) G.hurtVillager = () => {};
    const F = G.fieldFight, dark = G.npcDark, tally = G.tallyCause;
    const attack = (rec, weak) => {
      K.newRun(G, 'Columbus, Ohio'); G.tbfight = null; const v = G.state.village, ids = v.roster.filter(q => q !== G.villagerId), who = ids[0], vic = ids[1];
      v.health = v.health || {}; for (const q of ids) v.health[q] = 100; if (weak) v.health[vic] = weak;
      G.state.scholar.day = 60; G.dayPart = 0; v._psychoState = { [who]: { stage: 2, lastActDay: 40, victim: vic } };
      G.npcDark = q => (q === who ? { kind: 'malicious' } : null); G.tallyCause = () => true;
      let real = null; G.fieldFight = function () { real = rec ? Object.assign({ log: [] }, rec) : F.apply(this, arguments); return real; };
      said = []; G.psychoViolenceTick(); G.fieldFight = F; G.npcDark = dark; G.tallyCause = tally;
      return { rec: real, hp: v.health[vic], text: said.join(' '), stage: v._psychoState[who].stage, name: G.displayName(vic) };
    };
    const r = attack(null);
    T.ok('the fight is a real one, and somebody sound fights them off', !!r.rec && /^(vKill|mFlee)$/.test(r.rec.outcome) && /fought them off/.test(r.text) && !/hurt badly/.test(r.text), JSON.stringify([r.rec && r.rec.outcome, r.text]));
    T.ok('what it cost them stays with them', r.rec.vTaken > 0 && r.hp === 100 - r.rec.vTaken, [r.rec.vTaken, r.hp].join(' '));
    const kill = G.hurtVillager; G.hurtVillager = () => {};
    const say1 = o => attack(o).text;
    T.ok('got away, hurt: it says hurt, and not badly unless it is', /is hurt, and got away/.test(say1({ outcome: 'vFlee', vTaken: 20, vHpLeft: 80 })) && /is hurt badly/.test(say1({ outcome: 'vFlee', vTaken: 70, vHpLeft: 30 })));
    T.ok('seen coming: no mark on them', /got away without a mark/.test(say1({ outcome: 'evade', vTaken: 0, vHpLeft: 100 })));
    T.ok('killed: it says so', /did not get up again/.test(say1({ outcome: 'vDie', vTaken: 100, vHpLeft: 0 })));
    G.hurtVillager = kill;
  }

  T.section('the Timeslot: being dull moves you, it does not save you');
  {
    const S = meet('timeslot'); S.m.speed = 0; S.p.mx = 4; S.p.my = 4; S.m.mx = 5; S.m.my = 4;
    if (on('slot')) { const H = globalThis.MonsterBehaviorHooks, R = H.tsReschedule; H.tsReschedule = function (g, m) { if (m.tsHi != null && m.tsBump) m.tsWait = 0; return R.apply(this, arguments); }; }
    const turn = () => { S.p.acted = true; S.p.moveLeft = 0; said = []; const h = S.p.hp; G.tbMonsterTurn(S.m); S.f.round++; return h - S.p.hp; };
    let held = false, lost = 0, waited = 0;
    for (let i = 0; i < 20 && S.f.tsVenue !== 'daytime'; i++) { const l = turn(); if (/right after this/.test(said.join(' '))) held = true; if (held) { waited++; lost += l; } }
    T.ok('the guide says you are bumped, and holds the page for the blow already coming', held && S.f.tsVenue === 'daytime', S.f.tsVenue);
    T.ok('stand still for it and it lands', lost > 0, lost);
    T.ok('it waits for that one blow and no longer', waited <= 4, waited);
    const quiet = []; for (let i = 0; i < 2; i++) quiet.push(turn());
    T.ok('left dull, the daytime slot stays dull', quiet.every(q => q === 0) && S.f.tsVenue === 'daytime' && !/HAPPENED/.test(said.join(' ')));
    const D = meet('timeslot'); D.m.speed = 0; D.p.mx = 4; D.p.my = 4; D.m.mx = 5; D.m.my = 4; Object.assign(D.m, { tsInit: true, tsIdx: 5, tsN: 1, tsHi: null, tsBump: false, tsBoring: 0 });
    D.f.sigW5Struck = true; said = []; G.tbMonsterTurn(D.m);
    T.ok('strike it there and the guide picks another slot at once, a round ahead', /HAPPENED in the daytime slot/.test(said.join(' ')) && /HIGHLIGHTED: LIVE STUDIO/.test(said.join(' ')) && D.f.tsVenue === 'daytime', said.join(' | ').slice(0, 240));
    G.tbMonsterTurn(D.m); T.ok('and the next turn you are there', D.f.tsVenue === 'studio', D.f.tsVenue);
  }
  T.done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
