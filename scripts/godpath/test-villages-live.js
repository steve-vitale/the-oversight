#!/usr/bin/env node
// test-villages-live.js: every village lives every day from day 0, and a
// village's own day never reads whether Haven has seen it (P1, 2026-12-29;
// Steve 2026-12-29: "Rivals need to play the game like any other village.").
//
// 1. A run with Haven idle for 12 days: every village, met by nobody, has
//    lived each of those days (its day keeps up, its pantry moves).
// 2. From one state on day 6, the villages' days (their own day, their inner
//    life, the rivals' day, the held places' tries), run for 4 days twice:
//    once unseen, once after Haven sees village_0 (catchUpSim, how
//    'seen-nearby', the approach's own call). Their people, pantries, what
//    they know, their news, the rivals' record and the ground are the same.
//    (What Haven does with what it knows may differ later; that is Haven's
//    choice, not the village's life.)
// 3. Seen is only what Haven knows: village_0 reads seen after, the rest not.
// The control is the tree before P1: there a village lived only when Haven
// approached it (1 fails: day 0), and the approach ran its missed days then
// (2 fails: 6 days lived at once on sight).
'use strict';
const K = require('./lib');
const H = require('../sim-harness');

const SEED = 62211, DAYS = 12, AT = 6, MORE = 4;

(async () => {
  const T = K.reporter('test-villages-live');
  const { Game: G } = await H.quietLog(() => H.loadGame({ seed: SEED }));
  await H.quietLog(() => H.setupGame(G, 'Columbus, Ohio'));
  let snap = null;
  const idle = { daily(g) { if (((g.state.scholar || {}).day | 0) === AT && !snap) snap = { state: structuredClone(g.state), tiles: structuredClone(g.map.tiles) }; } };
  await H.quietLog(() => H.runDays(G, idle, { days: DAYS, ctx: {} }));
  const day = (G.state.scholar || {}).day | 0;

  T.section('1. a village nobody has met lives every day');
  for (const v of G.state.otherVillages || []) T.ok(`${v.id} lived to day ${day - 1} unmet`, (v.day | 0) >= day - 1 && !v.generated, `its day ${v.day}, Haven's ${day}`);
  T.ok('their days are real days: a pantry moved from its first count', (G.state.otherVillages || []).some(v => v.pantryKcal !== snap.state.otherVillages.find(o => o.id === v.id).pantryKcal));

  T.section('2. from one state, being seen changes nothing in their days');
  const restore = () => {
    for (const k of Object.keys(G.state)) delete G.state[k];
    Object.assign(G.state, structuredClone(snap.state));
    G.map.tiles = structuredClone(snap.tiles);
  };
  const live = () => {
    for (let i = 0; i < MORE; i++) {
      G.state.scholar.day = (G.state.scholar.day | 0) + 1;
      G.tickJoinedVillage();
      G.villageAgencyDaily();
      G.rivalsDaily();
      G.heldHavensTry();
    }
    const vs = (G.state.otherVillages || []).map(v => Object.assign({}, v, { generated: undefined }));
    return { vs: JSON.stringify(vs), rivals: JSON.stringify(G.state.rivals), ground: JSON.stringify(G.map.tiles.map(r => r.map(t => t && t.stock))) };
  };
  restore();
  const unseen = await H.quietLog(() => live());
  restore();
  const v0 = G.state.otherVillages.find(o => o.id === 'village_0');
  const dayBefore = v0.day | 0;
  G.catchUpSim(v0, { how: 'seen-nearby' });
  const seenAt = !!v0.generated, dayOnSight = v0.day | 0;
  const seen = await H.quietLog(() => live());
  T.ok('the villages lived the same days, seen or not', unseen.vs === seen.vs, (() => { const a = JSON.parse(unseen.vs), b = JSON.parse(seen.vs); return a.map((x, i) => Object.keys(x).filter(k => JSON.stringify(x[k]) !== JSON.stringify(b[i][k])).map(k => x.id + '.' + k)).flat().join(', '); })());
  T.ok("the rivals' record is the same", unseen.rivals === seen.rivals);
  T.ok('the ground is the same', unseen.ground === seen.ground);
  T.ok('seeing them did not live their days for them (no days lived on sight)', dayOnSight === dayBefore, `day ${dayBefore} -> ${dayOnSight} on sight`);

  T.section('3. seen is only what Haven knows');
  T.ok('village_0 reads seen after Haven saw it', seenAt);
  T.ok('the others do not', G.state.otherVillages.filter(v => v.id !== 'village_0').every(v => !v.generated));

  T.section('4. a haven Haven has never seen goes after held ground near it');
  restore();
  const p = (G.heldEnsure() || []).find(q => !q.cleared);
  const ov = G.state.otherVillages.find(v => !v.generated && (v.population | 0) > 1);
  if (p && ov) {
    ov.x = Math.min(8, p.x + 1); ov.y = p.y;
    p.havenResolve = { [ov.id]: 0.9999 };
    const met0 = p.met | 0;
    await H.quietLog(() => G.heldHavensTry());
    T.ok(`${ov.id}, unseen, tried the held place beside it`, (p.met | 0) > met0 || !!p.cleared, `met ${met0} -> ${p.met | 0}, resolve ${JSON.stringify(p.havenResolve)}`);
  } else T.ok('a held place and an unseen village to try it', false, `place ${!!p}, village ${!!ov}`);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
