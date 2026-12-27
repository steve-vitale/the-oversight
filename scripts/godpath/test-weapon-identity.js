// scripts/godpath/test-weapon-identity.js: weapons do something besides add
// a number (build engine phase 2, "weapons that grant actions").
//
// Audit: 25 weapons differed by bonus and range. Four legendary effects
// existed only as card text, ignoresCover and silent were never read, and
// ignoresArmor was read by one turtle rule. No weapon trigger could fire at
// all: the bus's weapon source read a field equippedWeapon() never returned.
// Each identity is proven through the real damage / strike / hunt routes
// with a control that lacks the weapon or the situation.
'use strict';
const K = require('./lib');
const T = K.reporter('weapon-identity');

(async () => {
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 7) });
  const S = globalThis.Scattering, Bus = S.triggers;
  let s, p, m, m2, f;
  const fixed = (x, fn) => { const r = Math.random; Math.random = () => x; try { return fn(); } finally { Math.random = r; } };
  const item = id => G.data.items.find(i => i.id === id);
  function fresh(weaponId, o) {
    o = o || {};
    G.tbfight = null; G.over = false;
    K.newRun(G);
    s = G.state.scholar;
    s.abilities = []; s.activeSynergies = []; s.statuses = []; s.kcal = 5000; s.health = 100;
    G.state.village.roster = [G.villagerId];
    s.equipped = {}; s.inventory = [];
    if (weaponId) {
      const d = item(weaponId);
      s.equipped[d.weapon.type === 'ranged' ? 'ranged' : 'melee'] = { itemId: d.id, name: d.name, units: 1 };
      if (d.weapon.ammo) s.inventory.push({ itemId: d.weapon.ammo, material: d.weapon.ammo, units: 50 });
    }
    m = K.fight(G, 'hushwolf', { px: 2, py: 4, mx: 3, my: 4 });
    f = G.tbfight; p = G.tbFighter('p');
    m.hp = m.maxHp = 5000; m.blind = 0; m.statuses = []; m.telegraph = null;
    p.hp = p.maxHp = 100; p.acted = false;
    m2 = Object.assign({}, m, { key: 'm_9', mx: o.m2x != null ? o.m2x : 4, my: o.m2y != null ? o.m2y : 4, statuses: [], telegraph: null });
    f.fighters.push(m2);
    f.order = ['p', m.key, 'm_9']; f.turnIdx = 0; // the player has had this round's turn; the wolves follow
    Bus.resetStats(); Bus.reindex();
  }
  const hit = (n, t) => G.tbDamage((t || m).key, n, 'you', null, { quiet: true, trig: { strike: true } });
  const swing = (t) => G.trig('onStrike', { actor: p, target: t || m, mult: 1 }).mult;
  const wolfHits = (n, from) => fixed(0.99, () => G.tbDamage('p', n, 'the wolf', (from || m).key));
  const windup = (x) => { x.telegraph = { attackName: 'lunge', turnsLeft: 1, pattern: { type: 'lunge' } }; };

  T.section('data contract');
  const weapons = G.data.items.filter(i => i.weapon);
  const IF_KEYS = ['role', 'minLevel', 'status', 'strike', 'crit', 'label', 'minAmount', 'targetKind', 'targetHas', 'targetLacks', 'selfHas', 'selfLacks', 'selfHpBelow', 'selfHpAtLeast', 'targetHpBelow', 'targetIs', 'minDist', 'maxDist', 'selfUnmoved', 'inCombat', 'feasted', 'every', 'oncePerFight', 'oncePerTurn', 'oncePerDay', 'chance'];
  const plain = weapons.filter(w => !(w.weapon.triggers || []).length && !w.weapon.ignoresArmor && !w.weapon.charsMeat && !w.weapon.ignoresCover && !w.weapon.silent);
  T.ok('every weapon has an identity: a trigger or a flag the game reads', weapons.length === 25 && plain.length === 0, plain.map(w => w.id).join(','));
  const trigs = weapons.flatMap(w => (w.weapon.triggers || []).map(t => ({ id: w.id, t })));
  T.ok('every weapon trigger names a declared event, known ops and known conditions', trigs.every(x => Bus.EVENTS[x.t.on] && [].concat(x.t.do).every(d => Bus.ops[d.op]) && Object.keys(x.t.if || {}).every(k => IF_KEYS.includes(k))), trigs.filter(x => !Object.keys(x.t.if || {}).every(k => IF_KEYS.includes(k))).map(x => x.id).join(','));
  T.ok('raw bonus numbers are untouched', item('machete').weapon.bonus === 35 && item('sling').weapon.bonus === 8 && item('worldbreaker_maul').weapon.bonus === 120 && item('apex_bow').weapon.bonus === 95);
  T.ok('each card says what the weapon does', weapons.every(w => (w.weapon.triggers || []).length === 0 || (w.baseEffect || '').length > 20));

  T.section('the wiring: a weapon trigger reaches the bus');
  fresh('machete');
  T.ok('equippedWeapon() returns the weapon\'s triggers', Array.isArray(G.equippedWeapon().triggers) && G.equippedWeapon().triggers.length === 1);
  T.ok('...and the bus lists it for the player', Bus.entriesFor(G, Bus.holderOf(G, p), 'onKill').some(e => e.kind === 'weapon'));
  fresh(null);
  T.ok('control: bare hands carry no trigger', !Bus.entriesFor(G, Bus.holderOf(G, p), 'onKill').some(e => e.kind === 'weapon'));

  T.section('knife: a strike on a controlled foe opens a wound');
  fresh('stone_knife'); m.stunned = 1; hit(10);
  T.ok('stunned wolf, knife: bleeding', G.hasStatus(m, 'bleed'));
  fresh('stone_knife'); hit(10);
  T.ok('control: a wolf on its feet does not bleed', !G.hasStatus(m, 'bleed'));
  fresh('machete'); m.stunned = 1; hit(10);
  T.ok('control: the same stunned wolf, no knife, no wound', !G.hasStatus(m, 'bleed'));
  fresh('hardlight_knife'); m.stunned = 1; hit(10);
  T.ok('hardlight knife opens two', ((m.statuses.find(x => x.id === 'bleed') || {}).stacks || 0) === 2);

  T.section('spear: hold your ground and they meet the point first');
  fresh('hunting_spear'); let h0 = m.hp; wolfHits(10);
  const met = h0 - m.hp; // 14 from data, times the holder's own outgoing uplift (food power)
  T.ok('unmoved: the wolf that hits you takes 14 from the spear (plus your uplift)', met >= 14 && met <= 21, met);
  wolfHits(10);
  T.ok('...once a turn, not once a blow', h0 - m.hp === met);
  f.turnIdx = 2; wolfHits(10, m2);
  T.ok('...and the next attacker on its own turn meets it too', m2.hp === m.maxHp - 14 || m2.hp < 5000, m2.hp);
  fresh('hunting_spear'); G.trig('onMove', { actor: p, tiles: 1 }); h0 = m.hp; wolfHits(10);
  T.ok('control: you stepped this turn, the spear was not set', m.hp === h0);
  fresh('machete'); h0 = m.hp; wolfHits(10);
  T.ok('control: no spear, nothing', m.hp === h0);
  fresh('hunting_spear'); m.mx = 6; h0 = m.hp; wolfHits(10);
  T.ok('control: a blow from beyond 2 tiles is not met', m.hp === h0);

  T.section('sling: a hit from range slows');
  fresh('sling'); m.mx = 5; hit(8);
  T.ok('three tiles off: slowed', G.hasStatus(m, 'slow'));
  fresh('sling'); hit(8);
  T.ok('control: adjacent, no slow', !G.hasStatus(m, 'slow'));
  fresh('crude_bow'); m.mx = 5; hit(8);
  T.ok('control: a bow from the same range does not slow', !G.hasStatus(m, 'slow'));

  T.section('bow: the still archer breaks a wind-up');
  fresh('bow'); windup(m); windup(m2); hit(10);
  T.ok('unmoved, target winding: its attack is lost', m.telegraph === null);
  hit(10, m2);
  T.ok('...once a fight for an ordinary bow', !!m2.telegraph);
  fresh('bow'); windup(m); G.trig('onMove', { actor: p, tiles: 1 }); hit(10);
  T.ok('control: you moved first, the wind-up stands', !!m.telegraph);
  fresh('machete'); windup(m); hit(10);
  T.ok('control: no bow, the wind-up stands', !!m.telegraph);
  fresh('apex_bow'); windup(m); windup(m2); hit(10); f.turnIdx = 0; f.round = (f.round || 1) + 1; hit(10, m2);
  T.ok('the Apex Bow does it every turn you stand still', m.telegraph === null && m2.telegraph === null);

  T.section('crossbow: the bolt knocks it back');
  fresh('crossbow', { m2x: 8 }); hit(10);
  T.ok('one tile back', m.mx === 4, m.mx);
  fresh('bow', { m2x: 8 }); hit(10);
  T.ok('control: a bow does not', m.mx === 3);

  T.section('axe and machete: the kill carries on');
  fresh('hatchet'); m.hp = 2; h0 = m2.hp; fixed(0.99, () => hit(40));
  T.ok('the wolf beside the one that fell takes half the blow', !m.alive && h0 - m2.hp >= 15 && h0 - m2.hp <= 40, h0 - m2.hp);
  fresh('hatchet', { m2x: 7 }); m.hp = 2; h0 = m2.hp; fixed(0.99, () => hit(40));
  T.ok('control: nothing beside it, nothing carried', !m.alive && m2.hp === h0);
  fresh('stone_knife'); m.hp = 2; h0 = m2.hp; fixed(0.99, () => hit(40));
  T.ok('control: a knife kill carries nowhere', !m.alive && m2.hp === h0);

  T.section('crowbar: armor is a thing to pry at');
  fresh('crowbar'); m.mdef = Object.assign({}, m.mdef, { armor: 0 });
  T.ok('unarmored: an ordinary swing', swing() === 1);
  m.mdef = Object.assign({}, m.mdef, { armor: 6 });
  T.ok('armored: x1.4', swing() === 1.4);
  fresh('machete'); m.mdef = Object.assign({}, m.mdef, { armor: 6 });
  T.ok('control: a machete gets no purchase', swing() === 1);

  T.section('the four legendary effects');
  fresh('starfall_lance'); hit(10);
  T.ok('Starfall Lance burns what it strikes', G.hasStatus(m, 'burn'));
  fresh('shard_spear'); hit(10);
  T.ok('control: another spear does not', !G.hasStatus(m, 'burn'));
  fresh('worldbreaker_maul', { m2x: 4 });
  const m3 = Object.assign({}, m, { key: 'm_8', mx: 6, my: 4, statuses: [], telegraph: null }); f.fighters.push(m3);
  fixed(0.99, () => hit(10));
  T.ok('Worldbreaker Maul: everything within 2 tiles of you is afraid, the wolf at 4 is not', G.hasStatus(m, 'fear') && G.hasStatus(m2, 'fear') && !G.hasStatus(m3, 'fear'));
  fresh('machete'); fixed(0.99, () => hit(10));
  T.ok('control: a machete frightens nothing', !G.hasStatus(m, 'fear') && !G.hasStatus(m2, 'fear'));
  fresh('godslayer_spear');
  m.mdef = Object.assign({}, m.mdef, { wave: 1, apex: false });
  T.ok('Godslayer Spear: an ordinary first-wave monster takes a normal strike', swing() === 1);
  m.mdef = Object.assign({}, m.mdef, { wave: 2 });
  T.ok('...a second-wave monster takes double', swing() === 2);
  m.mdef = Object.assign({}, m.mdef, { wave: 1, apex: true });
  T.ok('...and so does an apex one', swing() === 2);
  fresh('hunting_spear'); m.mdef = Object.assign({}, m.mdef, { wave: 2 });
  T.ok('control: a hunting spear does not', swing() === 1);
  fresh('harvest_scythe', { m2x: 4 }); const far = Object.assign({}, m, { key: 'm_8', mx: 6, my: 4, statuses: [], telegraph: null }); f.fighters.push(far);
  h0 = m.hp; fixed(0.99, () => hit(40));
  const scy = { m: h0 - m.hp, m2: 5000 - m2.hp, far: 5000 - far.hp };
  fresh('machete', { m2x: 4 }); h0 = m.hp; fixed(0.99, () => hit(40));
  const plainHit = h0 - m.hp;
  T.ok('Harvest Scythe: the other wolf within 2 tiles takes about half, the struck one is not hit twice, the far one is spared', scy.m === plainHit && scy.m2 >= plainHit * 0.4 && scy.m2 <= plainHit * 0.75 && scy.far === 0, JSON.stringify(scy) + ' plain ' + plainHit);
  T.ok('control: a machete strike sweeps nothing', m2.hp === 5000);

  T.section('Phase Blade: ignores armor, for real');
  function realStrike(weaponId, armor) {
    fresh(weaponId, { m2x: 8 });
    const md = G.data.monsters.find(x => x.id === 'hushwolf'), a0 = md.armor;
    md.armor = armor;
    const lines = K.captureSays(G);
    try { fixed(0.5, () => G.tbPlayerStrike(m.key)); } finally { lines.restore(); md.armor = a0; }
    return { lost: 5000 - m.hp, text: lines.join(' | ') };
  }
  const pb = realStrike('phase_blade', 30), pb0 = realStrike('phase_blade', 0), mc = realStrike('machete', 30), mc0 = realStrike('machete', 0);
  T.ok('a real Phase Blade strike loses nothing to 30 armor', pb.lost === pb0.lost && /armor ignored/.test(pb.text) && !/absorbs/.test(pb.text), JSON.stringify({ armored: pb.lost, bare: pb0.lost }));
  T.ok('control: a machete loses 30 to the same hide', mc0.lost - mc.lost >= 30 && /absorbs 30/.test(mc.text), JSON.stringify({ armored: mc.lost, bare: mc0.lost }));

  T.section('cover: no clear line halves a shot, unless the weapon ignores cover');
  function shot(weaponId, tree) {
    fresh(weaponId, { m2x: 8, m2y: 8 });
    m.mx = 5; m.my = 4;
    const detail = G.genDetail(G.map.px, G.map.py), was = detail[4][3], was4 = detail[4][4];
    detail[4][3] = tree ? 'tree' : 'grass'; detail[4][4] = 'grass';
    const lines = K.captureSays(G);
    let state;
    try { state = G.tbShotCover(p, m, G.equippedWeapon()); fixed(0.5, () => G.tbPlayerStrike(m.key)); }
    finally { lines.restore(); detail[4][3] = was; detail[4][4] = was4; }
    return { lost: 5000 - m.hp, text: lines.join(' | '), state };
  }
  const open = shot('bow', false), behind = shot('bow', true), phase = shot('phase_sling', true), phaseOpen = shot('phase_sling', false);
  T.ok('a bow shot through a tree lands about half', behind.state === 'covered' && /No clear line/.test(behind.text) && behind.lost > 0 && behind.lost <= Math.ceil(open.lost / 2) + 1, JSON.stringify({ open: open.lost, behind: behind.lost }));
  T.ok('control: the same shot on a clear line is whole', open.state === null && !/No clear line/.test(open.text));
  T.ok('Phase Sling: the same tree costs it nothing', phase.state === 'ignored' && phase.lost === phaseOpen.lost && /passes through cover/.test(phase.text), JSON.stringify({ tree: phase.lost, open: phaseOpen.lost }));
  fresh('hunting_spear'); m.mx = 4;
  T.ok('a reach weapon is not a shot: cover does not apply', G.tbShotCover(p, m, G.equippedWeapon()) === null);
  // Failing control for the flag itself: strip ignoresCover from the view.
  const origEW = G.equippedWeapon;
  G.equippedWeapon = function () { const w = origEW.apply(this, arguments); w.ignoresCover = false; return w; };
  let stripped; try { stripped = shot('phase_sling', true); } finally { G.equippedWeapon = origEW; }
  T.ok('control: without the flag the Phase Sling is halved like any sling', stripped.state === 'covered' && stripped.lost < phaseOpen.lost);

  T.section('silent: the first miss from range does not spook prey');
  // The strike is decided by causes (encounters.js encStrikeBand): a sling at a
  // calm rabbit is a hard shot (0.51 here), and a hard shot lands when the
  // animal's tally reaches 1. A fresh tally starts at 0.5, so the first shot
  // lands. A miss is staged as a tally already spent (0): the shot cannot land
  // and the silent grace has something to answer.
  function hunt(weaponId, fresh) {
    G.tbfight = null; G.over = false;
    K.newRun(G); s = G.state.scholar; s.kcal = 5000; s.health = 100; s.equipped = {}; s.inventory = [];
    const d = item(weaponId);
    s.equipped.ranged = { itemId: d.id, name: d.name, units: 1 };
    s.inventory.push({ itemId: d.weapon.ammo, material: d.weapon.ammo, units: 50 });
    const animal = G.data.animals.find(a => a.behavior !== 'slow' && !G.encNeverBolt(a.behavior || '') && !(G.encWaterPrey && G.encWaterPrey(a.id)) && a.id === 'rabbit') || G.data.animals.find(a => /rabbit|squirrel/.test(a.id));
    s.mx = 2; s.my = 4;
    s.animal = { id: animal.id, mx: 5, my: 4, aware: 0, pstate: 'graze', turns: 0 };
    const a = s.animal, lines = [];
    const fb = G.feedback; G.feedback = function (t) { lines.push(String(t)); return fb.apply(this, arguments); };
    const spent = () => { if (fresh) return; const T = G.state.causeTally = G.state.causeTally || {}; (T.hunt = T.hunt || {})[animal.id] = 0; };
    let first, second;
    try {
      spent();
      first = fixed(0.999, () => G.huntAnimal());
      const stayed1 = s.animal === a && a.mx === 5 && a.my === 4;
      const used1 = !!a._silentShotUsed;
      const killed1 = s.animal !== a && lines.some(l => /Got it/.test(l));
      if (s.animal === a) { a.mx = 5; a.my = 4; s.mx = 2; s.my = 4; spent(); second = fixed(0.999, () => G.huntAnimal()); }
      return { stayed1, used1, killed1, lines, gone2: s.animal !== a || a.pstate === 'bolt' || a.mx !== 5 || a.my !== 4, id: animal.id };
    } finally { G.feedback = fb; }
  }
  const quiet = hunt('sling'), loud = hunt('crude_bow');
  T.ok('sling (silent): the missed animal stays put and the second chance is spent', quiet.stayed1 && quiet.used1 && quiet.lines.some(l => /made no sound/.test(l)), JSON.stringify({ id: quiet.id, lines: quiet.lines.slice(0, 3) }));
  T.ok('...and the second miss is an ordinary miss', !quiet.lines.slice(1).some(l => /made no sound/.test(l)) || quiet.lines.filter(l => /made no sound/.test(l)).length === 1);
  const freshShot = hunt('sling', true);
  T.ok('control: the same shot with a fresh tally lands (the miss above is staged by its cause, not by dice)', freshShot.killed1, JSON.stringify(freshShot.lines.slice(0, 2)).slice(0, 200));
  T.ok('control: a crude bow (not silent) gets no such grace', !loud.used1 && !loud.lines.some(l => /made no sound/.test(l)), JSON.stringify(loud.lines.slice(0, 3)));
  T.ok('silent is data: sling, starfall bow, apex bow', ['sling', 'starfall_bow', 'apex_bow'].every(id => item(id).weapon.silent === true) && !item('bow').weapon.silent);

  T.ok('no trigger error was counted', Bus.stats.errors === 0, Bus.stats.errors);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
