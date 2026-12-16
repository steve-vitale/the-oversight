#!/usr/bin/env node
// The fire runs both ways (ledger C5). Steve 2026-12-15: "Yes villagers
// should be constant info source and vice versa."
// Proves on the real engine:
// - a hunter who came home (the hunt duty, resolveOneAssignment) tells where
//   they hunted: a told account of that place, heard at the fire, which then
//   shapes what the place is believed to give;
// - at the fire, what you found foraging today is told to everyone sitting
//   there, into their own place memory as a story (villager-brain), once;
// - the story changes where they go: told the meadow they would have worked
//   gave nothing, a forager picks other ground (control: no telling, no
//   change);
// - their own eyes outrank a story;
// - the story is honest: what you took is not there for them, so they hear
//   the yield scaled by the ground you left.
// Usage: node scripts/test-fire-both-ways.js [seed]
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const v = G.state.village;
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
  const roster = (v.roster || []).filter(id => id !== G.villagerId);
  const home = roster.filter(id => { const n = G.npcNode(id); return n && n.nx === hx && n.ny === hy; });
  ok('people sit at Haven on the first morning', home.length >= 3, `${home.length} of ${roster.length}`);

  // 1. A hunter who came home tells where. A hunt that resolves on a haven
  // (Haven or another village's tile) is no place to learn: place accounts
  // never sit on safe ground (placeLore tell), so try hunters until one
  // hunts open ground, and check every hunt off a haven left an account.
  const resolve = G.villagerHuntResolve;
  const hunts = [];
  G.villagerHuntResolve = function (...args) { const r = resolve.apply(this, args); hunts.push({ vid: args[0], at: r && r.at }); return r; };
  let hunt = null, at = null;
  for (const hunter of home.slice(1)) {
    await quietLog(() => G.resolveOneAssignment(hunter, { task: 'hunt' }));
    for (const [k, l] of Object.entries(G.state.placeGains || {})) for (const a of l) if (a.act === 'hunt' && a.who === hunter) { hunt = a; at = k.split(',').map(Number); }
    if (hunt) break;
  }
  G.villagerHuntResolve = resolve;
  const open = hunts.filter(h => h.at && !G.isSafeTile(h.at.x, h.at.y));
  const missing = open.filter(h => !((G.state.placeGains || {})[h.at.x + ',' + h.at.y] || []).some(a => a.act === 'hunt' && a.who === h.vid));
  ok('every hunt on open ground is an account of where they hunted', open.length >= 1 && missing.length === 0, JSON.stringify({ hunts, missing }));
  ok('the account is a trip told by the hunter', hunt && hunt.trip && hunt.told, JSON.stringify(hunt));
  ok('it waits for the fire', hunt && !hunt.heard);
  await quietLog(() => G.placeLoreHearFire());
  ok('heard at the fire', hunt && hunt.heard);
  const y = at ? G.placeYield(at[0], at[1]) : null;
  ok('it shapes what the place is believed to give', y && y.acts.hunt && /^\w/.test(y.acts.hunt.why), JSON.stringify(y && y.acts.hunt));

  // 2 and 3. What you found today, told at the fire, changes where they go.
  const forager = home[0];
  const gainsOf = (pt) => ((G.state.placeGains || {})[pt.x + ',' + pt.y] || []);
  const mem = (vid, x, y) => { const br = G.state.village.vbrain; return br && br.places && br.places[vid] ? br.places[vid][x + ',' + y] : null; };
  // The brain's pick is a weighted roll among its best ground (a sequence
  // hash, so each call rolls afresh): count how often a spot is picked.
  const N = 30;
  const picks = () => { const c = {}; for (let i = 0; i < N; i++) { const t = G.vbrainSpatialTarget(forager, 'forage', hx, hy, 3); if (t) c[t.tx + ',' + t.ty] = (c[t.tx + ',' + t.ty] || 0) + 1; } return c; };
  const p0 = picks();
  const top = Object.entries(p0).sort((a, b) => b[1] - a[1])[0];
  const before = top ? { tx: +top[0].split(',')[0], ty: +top[0].split(',')[1] } : null;
  ok('a forager has ground they would work', before, JSON.stringify(p0));
  // Control first: the same evening with the telling cut (no brain writer).
  const keep = G.vbrainNotePlace;
  G.vbrainNotePlace = undefined;
  await quietLog(() => { G.placeTellYield('forage', before.tx, before.ty, { who: 'you', kcal: 0, items: {}, empty: true }); G.placeLoreHearFire(); });
  G.vbrainNotePlace = keep;
  const pc = picks();
  const k0 = before.tx + ',' + before.ty;
  ok('control: untold, they still go there', (pc[k0] || 0) > 0, JSON.stringify({ p0, pc }));
  ok('control: nothing was told', G.placeLoreToldTonight().length === 0);
  // Someone away from the fire tonight: they are not there to hear it.
  const absent = roster.find(id => !home.slice(0, 5).includes(id) && id !== forager) || home[home.length - 1];
  let awayAt = null;
  for (let yy = 0; yy < 9 && !awayAt; yy++) for (let xx = 0; xx < 9 && !awayAt; xx++) if (!G.isSafeTile(xx, yy) && !(xx === before.tx && yy === before.ty)) awayAt = { x: xx, y: yy };
  const absentWas = G.npcNode(absent) ? { x: G.npcNode(absent).nx, y: G.npcNode(absent).ny } : null;
  G.npcSetNode(absent, awayAt.x, awayAt.y);
  // Now told.
  await quietLog(() => G.placeLoreHearFire());
  if (absentWas) G.npcSetNode(absent, absentWas.x, absentWas.y);
  const told = G.placeLoreToldTonight();
  const t = told.find(x => x.x === before.tx && x.y === before.ty);
  const atFire = home.filter(id => id !== absent);
  ok('what you found today is told to everyone at the fire', t && t.gave === 0 && t.story === 0 && atFire.every(id => t.to.includes(id)), JSON.stringify(t));
  ok('someone away from the fire does not hear it', t && !t.to.includes(absent) && !(mem(absent, before.tx, before.ty) && mem(absent, before.tx, before.ty).src === 'told'), JSON.stringify({ absent, to: t && t.to }));
  const m = mem(forager, before.tx, before.ty);
  const tile = G.tileAt(before.tx, before.ty);
  ok('it is in their own place memory as a story', m && m.src === 'told' && m.toldBy === G.villagerId && m.forage === 0 && m.terrain === (tile && tile.type), JSON.stringify(m));
  const p1 = picks();
  ok('told it gave nothing, they stop going there', !(p1[k0] > 0) && Object.keys(p1).length > 0, JSON.stringify({ p0, p1 }));
  const after = (() => { const e = Object.entries(p1).sort((a, b) => b[1] - a[1])[0]; return { tx: +e[0].split(',')[0], ty: +e[0].split(',')[1] }; })();
  await quietLog(() => G.placeLoreHearFire());
  const times = G.placeLoreToldTonight().filter(x => x.x === before.tx && x.y === before.ty).length;
  ok('a find is told once', times === 1, String(times));

  // 4. Their own eyes outrank a story.
  const seer = home[2];
  const P = { x: after.tx, y: after.ty };
  G.vbrainNotePlace(seer, P.x, P.y, { forage: 480 });
  const own = mem(seer, P.x, P.y);
  const was = own && JSON.stringify(own);
  G.placeTellYield('forage', P.x, P.y, { who: 'you', kcal: 0, items: {}, empty: true });
  await quietLog(() => G.placeLoreHearFire());
  const t2 = G.placeLoreToldTonight().find(x => x.x === P.x && x.y === P.y);
  ok('the second find is told to them too', t2 && t2.to.includes(seer), JSON.stringify(t2));
  ok('their own eyes outrank a story', own && own.src === 'seen' && own.visits >= 1 && JSON.stringify(mem(seer, P.x, P.y)) === was, JSON.stringify(mem(seer, P.x, P.y)));

  // 5. An honest story: what you took is not there for them. A rich find
  // left picked over is heard as what the ground still holds.
  const listener = home[3];
  let Q = null;
  for (let yy = 0; yy < 9 && !Q; yy++) for (let xx = 0; xx < 9 && !Q; xx++) {
    if (G.isSafeTile(xx, yy) || (xx === P.x && yy === P.y) || (xx === before.tx && yy === before.ty)) continue;
    const q = mem(listener, xx, yy);
    if (!(q && q.src === 'seen' && q.visits > 0)) Q = { x: xx, y: yy };
  }
  G.placeTellYield('forage', Q.x, Q.y, { who: 'you', kcal: 800, items: { 'Wild onion': 4 }, empty: false, ground: 'picked' });
  await quietLog(() => G.placeLoreHearFire());
  const t3 = G.placeLoreToldTonight().find(x => x.x === Q.x && x.y === Q.y);
  ok('the fire hears what it gave and how you left it', t3 && t3.gave === 800 && t3.ground === 'picked' && t3.story === 200, JSON.stringify(t3));
  const q3 = mem(listener, Q.x, Q.y);
  ok('what they act on is what is left', q3 && q3.src === 'told' && q3.forage === 200, JSON.stringify(q3));

  // 6. Talk trades ground both ways (a held conversation, the real
  // conversation path). Prepared: the villager has foraged a place with their
  // own feet (the brain's perception writer, as vbrainForageYield does), and
  // you have a fresh find they have not heard.
  const free = (skip) => { for (let yy = 0; yy < 9; yy++) for (let xx = 0; xx < 9; xx++) if (!G.isSafeTile(xx, yy) && !skip.some(s => s.x === xx && s.y === yy) && !(G.state.placeGains || {})[xx + ',' + yy]) return { x: xx, y: yy }; return null; };
  const hold = async (vid) => {
    await quietLog(() => {
      const st = G.startConvo(vid);
      if (!st) return;
      for (let i = 0; i < 6; i++) {
        const ch = (G.convoChoices(vid) || []).filter(c => c && c.id && !/leave|bye|goodbye|walk away/i.test(String(c.id) + ' ' + String(c.label || '')));
        if (!ch.length) break;
        const r = G.convoTurn(vid, ch[0].id);
        if (r && r.ended) break;
      }
      G.endConvo(vid, 'left');
    });
  };
  const talker = home[4];
  const S = free([P, Q, { x: before.tx, y: before.ty }]);
  G.vbrainNotePlace(talker, S.x, S.y, { forage: 520 });
  // Hearsay they carry is richer than their own ground; it is not theirs to
  // tell as their best (bestOwn reads only what they saw).
  const Z = free([P, Q, S, { x: before.tx, y: before.ty }]);
  G.vbrainNotePlace(talker, Z.x, Z.y, { secondhand: true, toldBy: home[0], forage: 950 });
  ok('setup: the talker carries hearsay richer than their own ground', mem(talker, Z.x, Z.y) && mem(talker, Z.x, Z.y).src === 'told' && mem(talker, Z.x, Z.y).forage === 950, JSON.stringify(mem(talker, Z.x, Z.y)));
  const Y = free([P, Q, S, Z, { x: before.tx, y: before.ty }]);
  G.placeTellYield('forage', Y.x, Y.y, { who: 'you', kcal: 900, items: { 'Wild onion': 5 }, empty: false, ground: 'thinning' });
  for (const a of G.state.placeGains[Y.x + ',' + Y.y]) a.toldFire = true; // not told at a fire: only talk can carry it
  // Control: the same conversation with the trade cut.
  const trade = G.placeLoreTalk;
  G.placeLoreTalk = undefined;
  await hold(talker);
  G.placeLoreTalk = trade;
  ok('control: a conversation without the trade carries no place news', !gainsOf(S).some(a => a.who === talker) && !(mem(talker, Y.x, Y.y) && mem(talker, Y.x, Y.y).src === 'told'), JSON.stringify({ s: gainsOf(S), y: mem(talker, Y.x, Y.y) }));
  await hold(talker);
  const heard = gainsOf(S).find(a => a.who === talker && a.act === 'forage');
  ok('a held conversation: they tell you their best ground, heard at once', heard && heard.heard && heard.told && heard.kcal === 520, JSON.stringify(gainsOf(S)));
  ok('hearsay is not passed on as their own ground', !gainsOf(Z).some(a => a.who === talker), JSON.stringify(gainsOf(Z)));
  const ly = G.placeYield(S.x, S.y);
  ok('and the place says who told it', ly && ly.acts.forage && /520/.test(ly.acts.forage.why) && !/^You/.test(ly.acts.forage.why), JSON.stringify(ly && ly.acts.forage));
  const ty = mem(talker, Y.x, Y.y);
  ok('you tell them yours, honestly', ty && ty.src === 'told' && ty.toldBy === G.villagerId && ty.forage === 540, JSON.stringify(ty));
  const n0 = gainsOf(S).length;
  await hold(talker);
  ok('a telling on record is not told again', gainsOf(S).length === n0 && gainsOf(S).filter(a => a.who === talker).length === 1, JSON.stringify(gainsOf(S)));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
