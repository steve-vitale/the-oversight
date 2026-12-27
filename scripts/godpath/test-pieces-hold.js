#!/usr/bin/env node
// A mast, a limb or the heart can't be frightened, talked down, calmed or
// bought off (w14 2026-12-24). A stare that "worked" used to send the piece
// off, end the fight as a rout and lose the march. This presses EVERY verb a
// bearer can hold against each piece, with the dice forced both ways, and no
// press may end the assault with the piece still standing. The controls take
// the rule away and must lose it.
'use strict';
const K = require('./lib.js');
(async () => {
  const G = await K.load({ seed: 11 });
  const { ok: _ok, done } = K.reporter('pieces-hold');
  const ok = (c, l, x) => _ok(l, !!c, x);
  const real = G.tbUnmoved, rnd = Math.random;
  const PIECES = ['network_tower', 'network_limb', 'network_heart', 'finale_crew', 'finale_opening'];
  const acts = [];
  for (const a of G.data.abilities) for (const x of (a.actions || [])) if (x.context === 'combat' && !x.automatic) acts.push([a.id, x.id]);
  let ended = null;
  const end0 = G.tbEnd;
  G.tbEnd = function (r) { ended = ended || r; return end0.apply(this, arguments); };
  // Who else is there: a blade of ours, and (escort) an ordinary monster.
  const stage = (id, o) => {
    o = o || {};
    if (!o.same) K.newRun(G); const s = G.state.scholar;
    if (o.same) { G.tbfight = null; G.over = false; s.day = 10; s._gpDay = {}; s.screamDay = null; }
    s.abilities = []; s.kcal = 2600; s.health = 100; s.energy = 100;
    if (o.ab) K.giveAbility(G, o.ab, { force: true, level: 3 });
    G.state.titans = { omens: {}, musters: {}, slain: {}, cast: {}, campaigns: {}, _fight: o.march ? { titan: o.march } : null };
    // The pieces only open through their march (proved at the end); for the
    // sweep the body is set into an ordinary fight.
    K.fight(G, 'hushwolf', { px: 3, py: 4, mx: 5, my: 4 });
    const f = G.tbfight; f.fighters = f.fighters.filter(x => x.key === 'p' || x.key === 'm_0' || x === f.fighters.find(y => y.kind === 'monster')); f.order = f.fighters.map(x => x.key);
    const m = f.fighters.find(x => x.kind === 'monster'), def = G.data.monsters.find(x => x.id === id);
    Object.assign(m, { monsterId: id, name: def.name, mdef: def, telegraph: null, wolfLead: false });
    if (o.march) G.state.titans._fight = { titan: o.march };
    m.hp = m.maxHp = 5000;
    if (o.escort) { const e = Object.assign({}, m, { key: 'm_esc', monsterId: 'cancellation', name: 'Cancellation', mdef: G.data.monsters.find(x => x.id === 'cancellation'), mx: 7, my: 6, hp: 90, maxHp: 90, telegraph: null }); f.fighters.push(e); f.order.push(e.key); }
    if (o.ally) { f.fighters.push({ key: 'a_x', kind: 'ally', name: 'Ada', villagerId: 'x1', villageId: 'x', mx: 2, my: 6, hp: 100, maxHp: 100, alive: true, fled: false, speed: 3, attack: { range: 1, damage: '1d4' } }); f.order.push('a_x'); }
    f.turnIdx = f.order.indexOf('p'); const p = G.tbFighter('p'); p.acted = false; p.moveLeft = 3; p.hp = 100;
    ended = null;
    return { f, m, p };
  };
  // The assault is lost for nothing when the fight is over, or the piece has
  // left it, and the piece was never put down and the bearer never ran or fell.
  const lost = (R) => R.m.alive && (R.m.fled || (ended && !/^(lost|fled|won)$/.test(ended)));
  const press = (R, fn) => { try { return fn(R); } finally { Math.random = rnd; } };
  const sweep = (only) => {
    const bad = []; let n = 0, took = 0, first = true;
    for (const id of only || PIECES) for (const [a, x] of acts) for (const die of [0, 0.999]) for (const aim of [true, false]) {
      const R = stage(id, { ab: a, ally: true, same: !first }); first = false;
      Math.random = () => die;
      const got = press(R, () => G.useAbility(a, x, aim ? R.m.key : undefined));
      n++; if (got !== false) took++; if (lost(R)) bad.push(`${id}:${a}.${x}${got === false ? ' (refused)' : ''}`);
    }
    return { n, took, bad: [...new Set(bad)] };
  };
  let S = sweep();
  ok(acts.length > 20 && S.n > 400 && S.took > 150 && !S.bad.length, `no held verb ends the assault on a piece (${acts.length} verbs, ${S.n} presses, ${S.took} landed)`, S.bad.join(', '));
  G.tbUnmoved = () => false;
  S = sweep(['network_tower']);
  G.tbUnmoved = real;
  ok(S.bad.some(b => /stare_down/.test(b)) && S.bad.some(b => /walk_in/.test(b)), 'control: without the rule the stare and the walk-in lose it: ' + S.bad.join(', '), S.bad.join(', '));

  // the button is not there, and a stale press is free and says why
  const T = { stare: ['intimidating_presence', 'stare_down'], walk: ['peacemaker', 'walk_in'] };
  const offered = (re) => (G.fightChoices().choices || []).filter(c => re.test(c.id));
  let R = stage('network_tower', { ab: T.stare[0] });
  ok(!offered(/stare_down/).length, 'alone with a mast there is no stare to press');
  const say0 = G.say, heard = []; G.say = function (t) { heard.push(String(t)); return say0.apply(this, arguments); };
  let r = G.useAbility(...T.stare, R.m.key);
  ok(r === false && !R.p.acted && /nothing in .* to frighten/i.test(heard.join(' ')), 'a stale press costs nothing and says why', heard.slice(-1)[0]);
  R = stage('network_tower', { ab: T.stare[0], escort: true });
  let c = offered(/stare_down/);
  ok(c.length === 1 && /m_esc/.test(c[0].id), 'its escort can still be stared down, and only it', c.map(x => x.id).join());
  Math.random = () => 0; r = press(R, () => G.useAbility(...T.stare, 'm_esc'));
  ok(G.tbFighter('m_esc').fled && !R.m.fled && !ended, 'the escort goes, the mast holds, the assault goes on');
  R = stage('network_tower', { ab: T.walk[0], escort: true });
  ok(!offered(/walk_in/).length, 'talk is not offered while a mast stands in the fight'); heard.length = 0;
  ok(G.useAbility(...T.walk) === false && !R.p.acted && /no one in .* to talk to/i.test(heard.join(' ')), 'a stale walk-in is free and says why', heard.slice(-1)[0]);
  R = stage('hushwolf', { ab: T.stare[0] });
  ok(offered(/stare_down/).length === 1, 'control: a wolf can still be stared down');
  R = stage('hushwolf', { ab: T.walk[0] });
  ok(offered(/walk_in/).length === 1, 'control: and walked in on');

  // a titan you marched on holds the same way; one met in the wild is as it was
  R = stage('nielsen', { ab: T.stare[0], march: 'nielsen' });
  ok(!offered(/stare_down/).length && G.useAbility(...T.stare, R.m.key) === false, 'a titan you marched on cannot be stared off your own assault');
  R = stage('nielsen', { ab: T.stare[0] });
  ok(offered(/stare_down/).length === 1, 'control: met in the wild it still can');

  // calming one of your own blades ended the whole fight
  R = stage('network_tower', { ab: 'animal_ken', ally: true });
  Math.random = () => 0; r = press(R, () => G.useAbility('animal_ken', 'calm_beast', 'a_x'));
  ok(r === false && !ended && !R.p.acted, 'your own blade cannot be calmed out of the fight');
  Math.random = () => 0; r = press(R, () => G.useAbility('animal_ken', 'calm_beast'));
  ok(r === false && !ended && !R.p.acted, 'nor picked by a press with no target');

  // your people's stare and walk-in follow the same rule
  const npc0 = G.npcHasAbility;
  const crew = (hold) => {
    const out = {};
    for (const [k, ab] of [['stare', T.stare[0]], ['walk', T.walk[0]]]) {
      // The stage's fight opens on the seeded stream; held at 0 so how many
      // verbs the sweep pressed before cannot change the opening (w12 2026-12-27:
      // Calm leaving the fight list shifted it, and a silent rush opened the walk case).
      Math.random = () => 0; try { R = stage('network_tower', {}); } finally { Math.random = rnd; }
      const v = { key: 'v_x', kind: 'villager', name: 'Bea', villagerId: G.generatedRoster[1].id, mx: 4, my: 4, hp: 5, maxHp: 100, alive: true, fled: false, speed: 3, attack: { range: 1, damage: '1d4' }, ai: 'bold' };
      R.f.fighters.push(v); R.f.order.push(v.key);
      G.npcHasAbility = (id, a) => a === ab; G.tbUnmoved = hold ? real : () => false; Math.random = () => 0;
      try { for (let i = 0; i < 3 && !ended; i++) G.tbVillagerAbility(v); } finally { G.npcHasAbility = npc0; G.tbUnmoved = real; Math.random = rnd; }
      out[k] = !!lost(R);
    }
    return out;
  };
  let w = crew(true); ok(!w.stare && !w.walk, 'a villager cannot stare or talk a mast off either', JSON.stringify(w));
  w = crew(false); ok(w.stare && w.walk, 'control: without the rule they did', JSON.stringify(w));

  // the real march: the first mast, met in its place with a full muster
  {
    K.newRun(G); const s = G.state.scholar; s.abilities = []; K.giveAbility(G, T.stare[0], { force: true, level: 3 }); s.health = 100;
    G.state.systemArrived = true; s.day = 120; G.state.worldMonsters = [];
    G.state.titans = { omens: {}, musters: {}, slain: {}, cast: { herald: 'herald', apocalypse: 'finale' }, campaigns: {} };
    G.networkSummon(); const c = G.networkCampaign(), node = G.networkNodes()[0], t = c.tiles[node.id];
    G.state.titans.musters.the_network = { allies: Array.from({ length: 24 }, (_, i) => ({ villageId: 'x' + i, vid: 'b' + i, name: 'Blade ' + i, hp: 100, wbonus: 3, varmor: 5 })), haven: [], declared: true, day: 119 };
    G.map.px = t.x; G.map.py = t.y; s.mx = 1; s.my = 4; ended = null;
    G.startCombat(node.monster);
    const m = G.tbfight && G.tbfight.fighters.find(x => (x.mdef || {}).id === node.monster);
    ok(m && G.state.titans._fight.campaign === 'network:' + node.id, 'the march meets its first mast');
    for (const e of G.tbfight.fighters) if (e.kind === 'monster' && e !== m) { e.alive = false; e.hp = 0; }
    const p = G.tbFighter('p'); p.acted = false; G.tbfight.turnIdx = G.tbfight.order.indexOf('p');
    const go = () => { Math.random = () => 0; try { return G.useAbility(...T.stare, m.key); } finally { Math.random = rnd; } };
    r = go(); ok(r === false && !ended && !m.fled, 'with its escort down, the stare leaves the assault standing');
    G.tbUnmoved = () => false; try { go(); } finally { G.tbUnmoved = real; }
    ok(ended === 'routed' && m.alive && !(G.networkCampaign().cleared || []).includes(node.id), 'control: without the rule that press ends the assault with the mast still up', String(ended));
  }

  // money: a coin from the Market God
  {
    const GH = globalThis.Scattering.Godhood;
    const verbs = (id) => { K.newRun(G); const s = G.state.scholar; s.godhood = { recognized: {}, active: [] }; GH.recognitionCeremony(G, id); return G.holderGod('player') === id; };
    ok(verbs('market_god'), 'a Market God, for the coin');
    R = stage('network_tower', { same: true }); r = G.useAbility('god', 'buy_passage', R.m.key);
    ok(r === false && !R.m.fled && !ended, 'a mast takes no coin');
    G.tbUnmoved = () => false; R = stage('network_tower', { same: true }); try { G.useAbility('god', 'buy_passage', R.m.key); } finally { G.tbUnmoved = real; }
    ok(R.m.fled, 'control: without the rule it did');
  }
  // every choice the fight card shows, not only held verbs. Running is the
  // bearer's own retreat and says so on its button.
  {
    const bad = []; let n = 0;
    for (const id of PIECES) {
      stage(id, { ally: true }); const ids = (G.fightChoices().choices || []).filter(x => x.group !== 'escape').map(x => x.id);
      for (const cid of ids) for (const die of [0, 0.999]) { R = stage(id, { ally: true, same: true }); Math.random = () => die; press(R, () => G.fightChoose(cid)); n++; if (lost(R)) bad.push(id + ':' + cid); }
    }
    ok(n > 60 && !bad.length, `no other button on the card ends it either (${n} presses)`, bad.join(', '));
  }
  R = stage('network_tower', { ally: true });
  ok(G.tbUnmoved(R.m) && G.tbUnmoved(stage('finale_crew').m) && !G.tbUnmoved(stage('hushwolf').m), 'the rule names the built things and no beast');
  G.tbEnd = end0; G.say = say0;
  done();
})().catch(e => { console.error(e); process.exit(1); });
