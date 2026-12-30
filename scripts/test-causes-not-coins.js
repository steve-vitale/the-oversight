#!/usr/bin/env node
// Who gets attacked, what comes at you and who dies: causes the world
// models, not coins (Steve 2026-12-17: "ver few things in this should be
// 'dice3 driven"; lead's routing of w5's dice census,
// evidence/2026-12-17/dice-census items 2, 3 and 10). Proves on the real
// engine, with the random stream forced high and low so a coin would show:
//   fieldFight: whether a villager sees a monster first is their attention
//     against its stealth (no evade coin); where the blows fall between the
//     villager and an ally is its attention share spent blow by blow (no
//     ally-share coin): both bodies are hit whichever way the stream runs;
//   checkEncounter: nothing appears from nowhere; a monster on the next
//     ground over that hears you comes onto yours, on the side it came
//     from; a dull one in thick ground does not; sharp eyes read it first
//     and it does not come;
//   expeditions meet the monster standing on their ground (or nothing);
//   an ambush between residents resolves from their bodies and gear:
//     one unarmed attacker does not kill a healthy target, five kill a
//     badly wounded one, and the faster target gets away;
//   a stranger's off-screen kill takes only a lone, unarmed resident on
//     one of that stranger's haunts on their day;
//   a feud's raid comes from the hungrier side, and a death only when the
//     raiders outnumber the defenders;
//   the titan's lurer lives when faster than the titan, dies when not;
//   the player's own ambush: you get away when you saw it coming, a
//     non-hard leader's plot comes apart after three talks.
// Usage: node scripts/test-causes-not-coins.js [seed]
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}
function hush(fn) { const o = console.log; console.log = () => {}; try { return fn(); } finally { console.log = o; } }
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 7;
const real = Math.random;
function withRandom(v, fn) { Math.random = () => v; try { return fn(); } finally { Math.random = real; } }

(async () => {
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  G.state.systemArrived = true;
  const s = G.state.scholar, v = G.state.village;
  const md = id => (G.data.monsters || []).find(m => m.id === id);
  const ids = (v.roster || []).filter(id => id !== G.villagerId);
  const clearAll = () => { for (const m of G.worldMonsters().slice()) G.removeWorldMonster(m); s.monster = null; };

  // ---- fieldFight: who sees whom first, where the blows fall ----
  {
    const vid = ids[0], ally = ids[1];
    v.health = v.health || {};
    const fight = (r, extra) => { v.health[vid] = 100; v.health[ally] = 100; return hush(() => G.fieldFight(vid, md('hushwolf'), null, Object.assign({ awareness: true, rng: () => r }, extra || {}))); };
    const lo = fight(0.01), hi = fight(0.98);
    ok('who sees whom first does not follow the random stream (no evade coin)', (lo.outcome === 'evade') === (hi.outcome === 'evade'), JSON.stringify({ lo: lo.outcome, hi: hi.outcome }));
    ok('an untrained villager does not see a hushwolf first', lo.outcome !== 'evade' && hi.outcome !== 'evade');
    // Wariness: the share of meetings read first is the attention edge,
    // the same whichever way the stream runs; tracking raises it.
    const ag = G.agencyOf(vid);
    const seenOf = (r, track, mid, n) => {
      ag.xp[vid].tracking = track; if (ag.wary) delete ag.wary[vid];
      let k = 0;
      for (let i = 0; i < n; i++) { v.health[vid] = 100; if (hush(() => G.fieldFight(vid, md(mid), null, { awareness: true, rng: () => r })).outcome === 'evade') k++; }
      return k;
    };
    const vLo = seenOf(0.01, 30, 'hushwolf', 40), vHi = seenOf(0.98, 30, 'hushwolf', 40), nov = seenOf(0.01, 0, 'hushwolf', 40);
    ok('wariness: a veteran tracker reads the hushwolf first in the same share whichever way the stream runs', vLo === vHi && vLo > 0, vLo + ' / ' + vHi);
    ok('wariness: tracking pays (veteran reads it first far more than a novice)', vLo >= nov + 6, vLo + ' vs ' + nov);
    const doz = seenOf(0.98, 15, 'bulldozer', 40), wolf = seenOf(0.01, 15, 'hushwolf', 40);
    ok('wariness: the loud bulldozer is read first more often than the hushwolf at equal tracking', doz > wolf, doz + ' vs ' + wolf);
    ag.xp[vid].tracking = 0; if (ag.wary) delete ag.wary[vid];
    const a0 = fight(0, { awareness: false, allies: 1, allyVids: [ally], allyFromStart: true });
    const a1 = fight(0.999, { awareness: false, allies: 1, allyVids: [ally], allyFromStart: true });
    const took = r => ({ v: r.vTaken || 0, a: r.allyTaken || 0 });
    const t0 = took(a0), t1 = took(a1);
    ok('with an ally beside them, both bodies take blows whichever way the stream runs (no ally-share coin)', t0.v > 0 && t0.a > 0 && t1.v > 0 && t1.a > 0, JSON.stringify({ t0, t1, r0: a0.rounds, r1: a1.rounds, o0: a0.outcome, o1: a1.outcome }));
  }

  // ---- checkEncounter: what is out there comes ----
  {
    clearAll();
    // A wild place with wild neighbours all round.
    let P = null;
    for (let y = 1; y <= 7 && !P; y++) for (let x = 1; x <= 7 && !P; x++) {
      if (G.isSafeTile(x, y)) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => !G.isSafeTile(x + dx, y + dy))) P = { x, y };
    }
    ok('prepared: a wild place with wild ground on every side', !!P);
    G.map.px = P.x; G.map.py = P.y;
    const before = G.worldMonsters().length;
    const wt = G.worldTick; G.worldTick = () => {};
    const seen = [];
    for (const r of [0, 0.5, 0.999]) withRandom(r, () => hush(() => G.checkEncounter()));
    seen.push(G.worldMonsters().length);
    ok('nothing out there, nothing comes: no monster from nowhere, whatever the stream', !G.monsterAt(P.x, P.y) && seen[0] === before, JSON.stringify({ before, after: seen[0] }));
    // A scent hunter on the next ground over hears a lone walker.
    const wolf = G.spawnWorldMonster(md('hushwolf'), P.x + 1, P.y, {});
    const c = G.monsterComing();
    ok('a hunter with a nose next door hears you', !!c && c.m === wolf && !c.seen, JSON.stringify(c && { seen: c.seen, score: c.score }));
    withRandom(0.999, () => hush(() => G.checkEncounter()));
    ok('it comes onto your ground, in from the side it came from', wolf.tx === P.x && wolf.ty === P.y && wolf.mx === 8, JSON.stringify({ at: [wolf.tx, wolf.ty], mx: wolf.mx }));
    clearAll();
    // A dull monster in the same spot does not hear one quiet walker.
    const dull = G.spawnWorldMonster(md('memory_projector'), P.x + 1, P.y, {});
    const noisy = s.noisyUntil; s.noisyUntil = 0;
    const isN = G.isNight; G.isNight = () => false;
    const tile = G.playerTile;
    G.playerTile = () => ({ type: 'forest' });
    const cover = G.placeCover; G.placeCover = () => 1;
    const c2 = G.monsterComing();
    ok('a monster with no nose or ears does not hear one walker in thick ground', !c2, JSON.stringify(c2 && c2.score));
    withRandom(0, () => hush(() => G.checkEncounter()));
    ok('and it stays where it is', dull.tx === P.x + 1);
    // Sharp eyes read a hunter first.
    G.removeWorldMonster(dull);
    const wolf2 = G.spawnWorldMonster(md('hushwolf'), P.x - 1, P.y, {});
    const mt = G.modTarget;
    G.modTarget = function (k, d, c) { if (k === 'monster.detect_chance') return 0.5; return mt.call(this, k, d, c); };
    const c3 = G.monsterComing();
    withRandom(0, () => hush(() => G.checkEncounter()));
    G.modTarget = mt;
    ok('eyes sharper than its stealth read it first: it does not come', !!c3 && c3.seen && wolf2.tx === P.x - 1, JSON.stringify({ seen: c3 && c3.seen, at: wolf2.tx }));
    // A territorial monster keeps its own ground, however loud you are.
    G.removeWorldMonster(wolf2);
    G.placeCover = () => 0; s.noisyUntil = s.day;
    const doz = G.spawnWorldMonster(md('bulldozer'), P.x + 1, P.y, {});
    const c4 = G.monsterComing();
    withRandom(0, () => hush(() => G.checkEncounter()));
    ok('a territorial monster next door keeps its own ground, even when you are loud', !c4 && doz.tx === P.x + 1, JSON.stringify({ c4: !!c4, at: doz.tx }));
    G.placeCover = cover; G.playerTile = tile; G.isNight = isN; s.noisyUntil = noisy; G.worldTick = wt;
    clearAll();
  }

  // ---- expeditions meet what is on their ground ----
  {
    clearAll();
    const vid = ids[0];
    let T = null;
    for (let y = 0; y < 9 && !T; y++) for (let x = 0; x < 9 && !T; x++) if (!G.isSafeTile(x, y) && !(x === G.map.px && y === G.map.py)) T = { x, y };
    G.npcSetNode(vid, T.x, T.y);
    ok('no monster on their ground: they meet none', G.expeditionMonsterHere(vid, T.x, T.y) === null);
    const wm = G.spawnWorldMonster(md('hushwolf'), T.x, T.y, {});
    ok('a hunter on their ground that hears them is the one they meet', G.expeditionMonsterHere(vid, T.x, T.y) === wm);
    wm.lostVids = { [vid]: s.day };
    ok('one they got away from today has lost them', G.expeditionMonsterHere(vid, T.x, T.y) === null);
    clearAll();
  }

  // ---- an ambush between residents ----
  {
    const [t, a1, a2, a3, a4, a5] = ids;
    v.health = v.health || {};
    v.health[t] = 100;
    const spd = G.villagerSpeed;
    G.villagerSpeed = () => 3;
    const one = withRandom(0, () => G.npcAmbushResolve({ target: t, leader: a1, accomplices: [] }));
    const oneHi = withRandom(0.999, () => G.npcAmbushResolve({ target: t, leader: a1, accomplices: [] }));
    ok('one unarmed attacker does not kill a healthy resident, whatever the stream', one.outcome !== 'killed' && JSON.stringify(one) === JSON.stringify(oneHi), JSON.stringify({ one, oneHi }));
    v.health[t] = 40;
    const many = G.npcAmbushResolve({ target: t, leader: a1, accomplices: [a2, a3, a4, a5].filter(Boolean) });
    ok('five on a badly wounded one kill them', ids.length >= 6 ? many.outcome === 'killed' : true, JSON.stringify(many));
    G.villagerSpeed = id => (id === t ? 4 : 3);
    v.health[t] = 100;
    const fast = G.npcAmbushResolve({ target: t, leader: a1, accomplices: [] });
    ok('a target faster than all of them breaks away after the first round', fast.rounds === 1 && fast.why === 'faster than all of them' && fast.outcome !== 'killed', JSON.stringify(fast));
    G.villagerSpeed = spd;
    v.health[t] = 100;
  }

  // ---- a stranger's off-screen kill ----
  {
    const pid = 'vex_marlowe';
    const haunts = G.apHaunts(pid);
    let day = s.day;
    for (let i = 0; i < 6 && !G.apOutToday(pid, day); i++) day++;
    const sd = s.day; s.day = day;
    const roster = ids.slice(0, 3);
    for (const r of roster) G.npcSetNode(r, G.map.px, G.map.py);
    ok('no one on their haunts: no one to take', G.apPlaygroundPrey(pid, roster) === null);
    G.npcSetNode(roster[0], haunts[0][0], haunts[0][1]);
    const wb = G.data.items && globalThis.Scattering.equipment.weaponBonusOf;
    globalThis.Scattering.equipment.weaponBonusOf = () => 0;
    ok('a lone, unarmed resident on their haunt on their day is the one they take', G.apPlaygroundPrey(pid, roster) === roster[0]);
    G.npcSetNode(roster[1], haunts[0][0], haunts[0][1]);
    ok('with company there, no one is taken', G.apPlaygroundPrey(pid, roster) === null);
    G.npcSetNode(roster[1], G.map.px, G.map.py);
    globalThis.Scattering.equipment.weaponBonusOf = () => 2;
    ok('an armed one holds them off', G.apPlaygroundPrey(pid, roster) === null);
    globalThis.Scattering.equipment.weaponBonusOf = wb;
    s.day = day + 1;
    if (!G.apOutToday(pid, s.day)) ok('not their day: no one is taken', G.apPlaygroundPrey(pid, roster) === null);
    s.day = sd;
  }

  // ---- a feud's raid ----
  {
    const rs = G.roadsState();
    const ov = (G.state.otherVillages || []).filter(x => x && !x.extinct);
    if (ov.length >= 2) {
      const [A, B] = ov;
      A.population = 6; A.pantryKcal = 600; B.population = 3; B.pantryKcal = 9000;
      rs.feuds = [{ a: A.id, b: B.id, day: 0, until: 1e9, raids: 0 }];
      const bp = B.population, ap = A.population;
      // DESIGN CHANGE ON PURPOSE (R6/R7, 2026-12-29): a feud has no resolve of
      // its own; the hungry side raids from the one drive between fires
      // (rivals.js _rivalPairsDaily), and the front defender dies when more
      // would come than would stand (villageRaidsVillage), not by head
      // count. A's people are bold, B's anxious.
      for (const v of [A, B]) if (!Array.isArray(v.roster) && G.genVillageRoster) G.genVillageRoster(v);
      for (const p of (A.roster || [])) p.temperament = 'bold';
      for (const p of (B.roster || [])) p.temperament = 'anxious';
      for (const v of [A, B]) { if (v.inner) delete v.inner.mind; v.faces = null; }
      const came = G.villageRaidParty(A).length, stood = G.villageRaidParty(B).length;
      G.recordVillageLore('village:' + A.id, B.id, { how: 'visit' }); G.recordVillageLore('village:' + B.id, A.id, { how: 'visit' });
      const RV = G.rivalsState();
      const raidsBy = (from) => RV.log.filter(l => l.kind === 'raid' && l.by === from.id && l.day >= 5000).length;
      RV.pairs = {}; A.regard = {}; B.regard = {};
      let n = 0, days = 0;
      for (; days < 60 && n === 0; days++) { A.famine = true; A.pantryKcal = 600; B.pantryKcal = 9000; withRandom(0.999, () => hush(() => G._rivalPairsDaily([A, B], 5000 + days))); n = raidsBy(A); }
      ok('the hungry side raids the full one within weeks, and outnumbering them, kills', n === 1 && came > stood && B.population === bp - 1 && A.population === ap, JSON.stringify({ n, days, came, stood, A: A.population, B: B.population }));
      RV.pairs = {}; A.regard = {}; B.regard = {}; A.lostTo = {}; B.lostTo = {}; A.famine = false; RV.log = RV.log.filter(l => l.day < 5000);
      for (let d = 0; d < 60; d++) { A.pantryKcal = 300 * A.population; B.pantryKcal = 300 * B.population; withRandom(0, () => hush(() => G._rivalPairsDaily([A, B], 5100 + d))); }
      const n2 = raidsBy(A) + raidsBy(B);
      ok('no hunger, no grudge, equal larders: no raid, whatever the stream', n2 === 0, String(n2));
      rs.feuds = [];
    } else ok('prepared: two other villages for a feud', false, String(ov.length));
  }

  // ---- the titan's lurer ----
  {
    const tid = 'herald';
    const st = G.state.titans = G.state.titans || {};
    st.omens = st.omens || {}; st.omens[tid] = { stage: 2 };
    st.slain = st.slain || {};
    const stub = { titanDef: G.titanDef, titanPiece: G.titanPiece, baitTargets: G.baitTargets, titanVolunteers: G.titanVolunteers, _roadsVillage: G._roadsVillage, titanNeed: G.titanNeed, registerDeath: G.registerDeath, villagerSpeed: G.villagerSpeed };
    const def = G.titanDef(tid);
    const tSpeed = (md(def && def.monster) || {}).speed || 2;
    const piece = { maxHp: 1000, hp: 1000 };
    G.titanPiece = () => piece; G.baitTargets = () => ['vX']; G.titanVolunteers = () => [{ vid: ids[0] }];
    G._roadsVillage = () => ({ id: 'vX', name: 'X', population: 12, pantryKcal: 1000 }); G.titanNeed = () => 5; G.registerDeath = () => {};
    const bait = (sp) => { G.villagerSpeed = () => sp; G.roadsState().baits = {}; return withRandom(0, () => hush(() => G.baitTitan(tid, 'vX'))); };
    const slow = bait(tSpeed), quick = bait(tSpeed + 1);
    ok('a lurer no faster than the titan does not come back; a faster one does (no coin)', !!slow && slow.lurerDied === true && !!quick && quick.lurerDied === false, JSON.stringify({ tSpeed, slow: slow && slow.lurerDied, quick: quick && quick.lurerDied }));
    Object.assign(G, stub);
  }

  // ---- the player's own ambush ----
  {
    const [L, A] = ids;
    const mk = (aware) => ({ id: 'p1', leader: L, accomplices: [A], target: G.villagerId, aware, round: 0, talksLeft: 3, tells: [] });
    const spd = G.villagerSpeed, ps = G.playerSpeed;
    G.villagerSpeed = () => 3; G.playerSpeed = () => 4;
    const aw = mk(true);
    const r1 = withRandom(0.999, () => hush(() => G.ambushExchange(aw, 'run')));
    ok('you saw it coming: you get away, whatever the stream', aw.resolved || (r1 && r1.continue !== true), JSON.stringify(r1 && { c: r1.continue, o: r1.outcome }));
    // Two stalls bought the distance (betrayal.js draws from its own stream,
    // so twenty of them: a coin at even odds would catch you in some).
    let away = 0;
    for (let i = 0; i < 20; i++) { const pl = mk(false); pl.stalled = 2; const r = hush(() => G.ambushExchange(pl, 'run')); if (r && r.continue !== true) away++; }
    ok('two stalls bought the distance: twenty times out of twenty you get away', away === 20, String(away));
    const tmp = G.npcTemper;
    G.npcTemper = () => 'steady';
    const tk = mk(false);
    let r2 = null;
    for (let i = 0; i < 3; i++) r2 = withRandom(0.999, () => hush(() => G.ambushExchange(tk, 'talk')));
    ok('three talks bring a steady leader\'s plot apart, whatever the stream', !!r2 && r2.continue !== true, JSON.stringify(r2 && { c: r2.continue, o: r2.outcome }));
    G.npcTemper = tmp; G.villagerSpeed = spd; G.playerSpeed = ps;
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
