// scripts/godpath/test-status-currency.js — statuses as shared currency
// (build engine phase 2).
//
// Proves, through real game routes:
//   - control states (frozen/bound/blind/hesitate) are statuses now, with the
//     legacy fighter field still the clock every old reader uses;
//   - a monster attack's `status` in monsters.json lands in the generic
//     resolve path, and burn / slow then really do something;
//   - burn and slow have ability appliers (data triggers on the bus);
//   - the interaction table is read from statusEffects.json and resolved in
//     statusEffects.js;
//   - failing controls: remove the data / the hook and the effect is gone.
'use strict';
const K = require('./lib');
const T = K.reporter('status-currency');

(async () => {
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 7) });
  const S = globalThis.Scattering, Bus = S.triggers;
  let s, p, m;
  const fixed = (x, fn) => { const r = Math.random; Math.random = () => x; try { return fn(); } finally { Math.random = r; } };
  function fresh(monsterId, o) {
    G.tbfight = null; G.over = false;
    K.newRun(G);
    s = G.state.scholar;
    K.openSlots(G, 6); s.abilities = []; s.activeSynergies = []; s.statuses = [];
    m = K.fight(G, monsterId || 'hushwolf', Object.assign({ px: 2, py: 4, mx: 3, my: 4 }, o || {}));
    p = G.tbFighter('p');
    m.hp = m.maxHp = 5000; p.hp = p.maxHp = 100; s.health = 100;
    Bus.resetStats(); Bus.reindex();
  }
  const entry = (f, id) => (f.statuses || []).find(x => x.id === id);

  T.section('data contract');
  const SE = G.data.statusEffects, MON = G.data.monsters;
  const carried = [];
  for (const mon of MON) for (const a of mon.attacks || []) if (a.status) for (const st of [].concat(a.status)) carried.push({ mon: mon.id, atk: a.name, st });
  T.ok('every attack status names a real status with a sane chance', carried.every(c => SE.statuses[c.st.id] && (c.st.chance == null || (c.st.chance > 0 && c.st.chance <= 1))), JSON.stringify(carried.filter(c => !SE.statuses[c.st.id])));
  const nBurn = carried.filter(c => c.st.id === 'burn').length, nSlow = carried.filter(c => c.st.id === 'slow').length;
  T.ok('at least 8 monster attacks carry burn or slow, both represented', nBurn + nSlow >= 8 && nBurn >= 3 && nSlow >= 3, `burn=${nBurn} slow=${nSlow}`);
  const IX = SE.interactions || [];
  T.ok('the interaction table holds at least five rules', IX.length >= 5, IX.length);
  const idsOf = ix => [].concat(ix.applied || [], ix.targetHas || [], ix.attackerHas || [], (ix.effect || {}).remove || [], ((ix.effect || {}).apply || {}).id || [], ((ix.effect || {}).control || {}).id || [], ((ix.effect || {}).extend || {}).id || []);
  T.ok('every interaction refers only to real statuses', IX.every(ix => idsOf(ix).every(id => SE.statuses[id])), JSON.stringify(IX.map(idsOf)));
  T.ok('the four control states are declared with their legacy field', ['frozen', 'bound', 'blind', 'hesitate'].every(id => SE.statuses[id] && SE.statuses[id].bridge && SE.statuses[id].bridge.control && SE.statuses[id].bridge.legacyField));

  T.section('control states are plumbing: same fields, now visible as statuses');
  fresh();
  G.applyControl(m, 'frozen', 2);
  T.ok('set: m._frozen = 2 and the status is held', m._frozen === 2 && G.hasStatus(m, 'frozen') && !!entry(m, 'frozen'));
  G.applyControl(m, 'hesitate', 1, { mode: 'add' }); G.applyControl(m, 'hesitate', 1, { mode: 'add' });
  T.ok('add: two applications stack the field to 2', m.hesitate === 2);
  G.applyControl(m, 'blind', 1, { mode: 'max' }); G.applyControl(m, 'blind', 3, { mode: 'max' }); G.applyControl(m, 'blind', 2, { mode: 'max' });
  T.ok('max: keeps the longer clock', m.blind === 3);
  T.ok('each application raised onStatusApplied', Bus.stats.emitted.onStatusApplied === 6, JSON.stringify(Bus.stats.emitted));
  T.ok('the old reader still refuses the step while rooted', G.tbStepToward(m, p.mx, p.my, () => false, null) === null);
  fresh();
  K.giveAbility(G, 'freeze_tag');
  s.kcal = 5000;
  const says = K.captureSays(G);
  const used = G.useAbility('freeze_tag', 'tag', m.key);
  says.restore();
  T.ok('the real Freeze Tag action roots through the engine', used !== false && m._frozen === 2 && !!entry(m, 'frozen'), JSON.stringify({ used, f: m._frozen, last: says.slice(-2) }));
  fresh();
  G.applyControl(m, 'frozen', 1);
  m.mx = 8; m.my = 8;
  Bus.resetStats();
  G.tbMonsterTurn(m);
  T.ok('the old countdown spends the field on its turn', (m._frozen || 0) === 0 && !G.hasStatus(m, 'frozen'));
  T.ok('the spent entry is dropped and onStatusExpired raised', !entry(m, 'frozen') && Bus.stats.emitted.onStatusExpired === 1, JSON.stringify(Bus.stats.emitted));
  fresh();
  m._bound = 2; // an old mid-fight save: the field with no status entry
  T.ok('save compatibility: a bare legacy field still counts and still holds', G.hasStatus(m, 'bound') && !entry(m, 'bound') && G.tbStepToward(m, p.mx, p.my, () => false, null) === null);

  T.section('a monster attack status lands in the generic resolve path');
  function biteUntilHit(monsterId, statusId, rounds) {
    fresh(monsterId);
    m.mx = 3; m.my = 4;
    return fixed(0.3, () => {
      for (let i = 0; i < (rounds || 10) && !G.hasStatus(p, statusId) && p.alive && G.tbfight && !G.tbfight.over; i++) {
        p.hp = p.maxHp; s.health = p.hp;
        if (Math.max(Math.abs(m.mx - p.mx), Math.abs(m.my - p.my)) > 1) { m.mx = p.mx + 1; m.my = p.my; }
        G.tbMonsterTurn(m);
      }
      return G.hasStatus(p, statusId);
    });
  }
  T.ok('cliffhanger: Cliffhanger Drag, resolved by its real turn, leaves you slowed', biteUntilHit('cliffhanger', 'slow'), JSON.stringify((p.statuses || []).map(x => x.id)));
  const mvBase = Math.floor((p.speed || 0));
  G.tbfight.turnIdx = G.tbfight.order.indexOf('p');
  G.tbBeginTurn();
  T.ok('slowed: your movement this turn is halved', p.moveLeft === Math.max(0, Math.floor(mvBase * 0.5)) && mvBase > 0, JSON.stringify({ moveLeft: p.moveLeft, speed: p.speed }));
  T.ok('nightlight catfish: a per-monster resolve path (Lure and Grasp) carries its status too', biteUntilHit('nightlight_catfish', 'slow'), JSON.stringify((p.statuses || []).map(x => x.id)));
  T.ok('sunbasker: Sun-Charged Bite leaves you burning', biteUntilHit('sunbasker', 'burn'), JSON.stringify((p.statuses || []).map(x => x.id)));
  const hpB = p.hp;
  fixed(0.99, () => G.seTickFighter(p)); // 0.99: no worn-accessory avoidance roll can cancel the tick
  T.ok('burning: the tick costs 3 HP and the scholar\'s health follows', hpB - p.hp === 3 && s.health === p.hp, JSON.stringify({ hpB, hp: p.hp, health: s.health }));
  // failing control: the same fight with the data removed.
  const sunb = MON.find(x => x.id === 'sunbasker');
  const kept = sunb.attacks.map(a => a.status);
  sunb.attacks.forEach(a => { delete a.status; });
  let ctl;
  try { ctl = biteUntilHit('sunbasker', 'burn', 8); } finally { sunb.attacks.forEach((a, i) => { if (kept[i]) a.status = kept[i]; }); }
  T.ok('failing control: without attack.status the same monster never burns you', ctl === false);
  // failing control: the hook removed.
  const realAtk = G.seAttackStatus;
  G.seAttackStatus = function () { return false; };
  try { ctl = biteUntilHit('sunbasker', 'burn', 8); } finally { G.seAttackStatus = realAtk; }
  T.ok('failing control: with seAttackStatus stubbed the data does nothing', ctl === false);

  T.section('slow changes the board for monsters too');
  function chase(slowed) {
    fresh('hushwolf', { mx: 8, my: 4 });
    m.mx = 8; m.my = 4; p.mx = 1; p.my = 4;
    if (slowed) G.applyStatus(m, 'slow', { turns: 3, silent: true });
    const x0 = m.mx, y0 = m.my;
    fixed(0.5, () => G.tbMonsterTurn(m));
    return Math.max(Math.abs(m.mx - x0), Math.abs(m.my - y0));
  }
  const free = chase(false), slow = chase(true);
  T.ok('a slowed monster covers less ground in its turn', free >= 2 && slow < free && slow >= 1, JSON.stringify({ free, slow }));

  T.section('burn and slow have ability appliers (data triggers)');
  fresh();
  K.giveAbility(G, 'pyrokinesis');
  fixed(0.9, () => G.tbDamage(m.key, 5, 'you', null, { quiet: true, trig: { strike: true } }));
  T.ok('pyrokinesis: a strike that fails the 25% roll lights nothing', !G.hasStatus(m, 'burn'));
  fixed(0.1, () => G.tbDamage(m.key, 5, 'you', null, { quiet: true, trig: { strike: true } }));
  T.ok('pyrokinesis: a strike that makes the roll leaves it burning', G.hasStatus(m, 'burn'));
  fresh();
  fixed(0.1, () => G.tbDamage(m.key, 5, 'you', null, { quiet: true, trig: { strike: true } }));
  T.ok('control: no pyrokinesis, no burn', !G.hasStatus(m, 'burn'));
  fresh();
  K.giveAbility(G, 'static_toss', { level: 1 });
  G.tbDamage(m.key, 20, 'static toss', 'p');
  T.ok('static toss at level 1 does not slow (the card promises it at level 2)', !G.hasStatus(m, 'slow'));
  fresh();
  K.giveAbility(G, 'static_toss', { level: 2 });
  G.tbDamage(m.key, 20, 'static toss', 'p');
  T.ok('static toss at level 2: "the static sticks" — slowed', G.hasStatus(m, 'slow'));
  fresh();
  K.giveAbility(G, 'landslide');
  G.tbDamage(m.key, 14, 'landslide', 'p', { quiet: true });
  T.ok('landslide: what it slams is left slowed', G.hasStatus(m, 'slow'));
  G.tbDamage(m.key, 5, 'you', null, { quiet: true, trig: { strike: true } });
  T.ok('...but only the slide itself applies it (label gate)', Bus.stats.fired.landslide === 1, JSON.stringify(Bus.stats.fired));
  fresh();
  K.giveAbility(G, 'fusion_reactor', { force: true });
  fixed(0.1, () => G.tbDamage(m.key, 5, 'you', null, { quiet: true }));
  T.ok('fusion reactor: reactor fire can leave a hit burning', G.hasStatus(m, 'burn'));

  T.section('the interaction table, resolved in statusEffects.js');
  fresh();
  G.applyStatus(m, 'bleed', { silent: true }); G.applyStatus(m, 'bleed', { silent: true });
  let hp0 = m.hp;
  G.applyStatus(m, 'burn', { silent: true });
  T.ok('burn + bleed (cauterize): the bleed ends and the wound takes 5 per stack', !G.hasStatus(m, 'bleed') && G.hasStatus(m, 'burn') && hp0 - m.hp === 10, hp0 - m.hp);
  fresh();
  m.telegraph = { kind: 'line', cells: [], pattern: { type: 'charge' }, attackName: 'x', turnsLeft: 1 };
  G.applyStatus(m, 'slow', { silent: true });
  T.ok('slow + charge windup (mired): the charge is broken', m.telegraph === null);
  fresh();
  m.telegraph = { kind: 'line', cells: [], pattern: { type: 'charge' }, attackName: 'x', turnsLeft: 1 };
  m.mdef = Object.assign({}, m.mdef, { uninterruptible: true });
  G.applyStatus(m, 'slow', { silent: true });
  T.ok('...but never an uninterruptible one', !!m.telegraph);
  fresh();
  G.applyStatus(m, 'fear', { silent: true });
  G.applyStatus(m, 'stun', { turns: 1, source: 'War Cry', silent: true });
  T.ok('fear + shout (cowed): the stunned, frightened monster also hesitates', m.hesitate === 1 && m.stunned >= 1, JSON.stringify({ h: m.hesitate, st: m.stunned }));
  fresh();
  G.applyStatus(m, 'stun', { turns: 1, source: 'War Cry', silent: true });
  T.ok('control: a shout at an unafraid monster adds no hesitation', !m.hesitate);
  fresh();
  G.applyControl(m, 'bound', 2);
  G.applyStatus(m, 'burn', { silent: true });
  T.ok('burn + bound: the fire eats the rope (a cost, on purpose)', (m._bound || 0) === 0 && !G.hasStatus(m, 'bound'));
  fresh();
  G.applyControl(m, 'blind', 2);
  G.applyStatus(m, 'fear', { silent: true });
  T.ok('fear + blind (blind panic): the whole next turn is lost', m.stunFull === 1, JSON.stringify({ sf: m.stunFull }));
  fresh();
  G.applyStatus(m, 'bleed', { silent: true });
  G.applyStatus(m, 'slow', { silent: true });
  T.ok('slow + bleed (hobbled): the bleed runs two rounds longer', entry(m, 'bleed').turnsLeft === 5, entry(m, 'bleed').turnsLeft);
  fresh();
  G.applyStatus(m, 'bleed', { silent: true });
  T.ok('lemons + bleed (blood-sense) is not there without lemons', G.seStrikeInteractions(p, m).add === 0);
  s.statuses.push({ id: 'lemons', stacks: 1 });
  T.ok('lemons + bleed (blood-sense): +2 on the strike, from the table', G.seStrikeInteractions(p, m).add === 2);
  const says2 = K.captureSays(G);
  G.tbPlayerStrike(m.key);
  says2.restore();
  T.ok('the real strike still says the BLOOD-SENSE line', says2.some(l => /BLOOD-SENSE/.test(l)));
  // failing control: empty table.
  const keptIx = SE.interactions;
  SE.interactions = [];
  try {
    fresh();
    G.applyStatus(m, 'bleed', { silent: true });
    hp0 = m.hp;
    G.applyStatus(m, 'burn', { silent: true });
    T.ok('failing control: with the table emptied, burn + bleed is just two statuses', G.hasStatus(m, 'bleed') && hp0 === m.hp);
  } finally { SE.interactions = keptIx; }

  T.ok('no trigger error was counted', Bus.stats.errors === 0, Bus.stats.errors);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
