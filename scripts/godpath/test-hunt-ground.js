'use strict';
// What a hunter remembers of ground, and how they choose by it (villager-brain.js
// notePlace and spatialScores, foodStore.js huntGround; w15 2026-12-25).
// "Saw game there" used to count fish, and was noted when they walked in and never
// after they took the last animal: in one replay 33 of 34 hunts chosen on it went
// to a tile with no land animal.
// Usage: node scripts/godpath/test-hunt-ground.js [seed]
const K = require('./lib');
(async () => {
  const T = K.reporter('hunt-ground'), G = await K.load({ seed: Number(process.argv[2]) || 7 });
  K.newRun(G); const s = G.state.scholar; s.day = 5;
  const ok = (c, label, x) => T.ok(label, c, x === undefined ? '' : JSON.stringify(x));
  const v = G.state.village, folk = v.roster.filter(x => x !== G.villagerId), vid = folk[0], other = folk[1], p = G.vpOf(vid);
  const hx = v.px == null ? 4 : v.px, hy = v.py == null ? 4 : v.py;
  const X = hx > 4 ? hx - 2 : hx + 2, Y = Math.max(1, Math.min(7, hy));
  G.say = () => {}; let tier = 1; G.occHuntTier = () => tier; p.equipped = {}; v.monsterSightings = {};
  const spear = (G.data.items.items || G.data.items).find(x => x.id === 'hunting_spear');
  const arm = on => { p.equipped = on ? { melee: Object.assign(JSON.parse(JSON.stringify(spear)), { itemId: 'hunting_spear', units: 1 }) } : {}; tier = on ? 1.5 : 1; };
  const fishId = G.regionFish()[0], rabbit = 'cottontail_rabbit';
  const beast = G.data.animals.find(a => a.difficulty === 'hard' && a.fleeDifficulty === 'dangerous' && a.calories > 0 && a.waterAffinity !== 'in');
  const hard = G.data.animals.find(a => a.difficulty === 'hard' && a.fleeDifficulty !== 'dangerous' && a.calories > 0 && a.waterAffinity !== 'in');
  ok(fishId && beast && hard && G.data.animals.some(a => a.id === rabbit), 'the animals used are in the data', [fishId, beast && beast.id, hard && hard.id]);
  const ground = (wl, near) => {
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const t = G.tileAt(X + a, Y + b); if (!t || t.type === 'haven') continue; t.type = 'forest'; t.wildlife = Object.assign({}, a || b ? near : wl); t.maxStock = 100; t.stock = 100; }
  };
  const forget = () => { v.vbrain = null; };
  const mem = id => ((((v.vbrain || {}).places || {})[id || vid]) || {})[X + ',' + Y] || {};
  const see = (wl, near) => { forget(); ground(wl, near); G.vbrainNotePlace(vid, X, Y); return mem(); };

  // 1. What counts as game.
  ok(see({ [rabbit]: 1 }).game === true, 'control: a rabbit is game');
  ok(see({ [fishId]: 5 }).game === false, 'fish are no game to a hunter');
  ok(see({ [hard.id]: 2 }).game === false && !mem().beasts, hard.id + ': not game to someone who can\'t take one, and no beast either', mem());
  let m = see({ [beast.id]: 2, [rabbit]: 0 });
  ok(m.game === false && String(m.beasts) === beast.id, beast.id + ': not game, and remembered as a beast that is there', m);
  m = see({ [beast.id]: 2, [rabbit]: 2 });
  ok(m.game === true && String(m.beasts) === beast.id, 'with a rabbit beside it: both are remembered', m);
  G.tileAt(X, Y).wildlife = {}; G.vbrainNotePlace(vid, X, Y);
  ok(!mem().beasts, 'seeing the ground again without it, they stop saying it is there', mem());
  arm(true); m = see({ [beast.id]: 2 });
  ok(m.game === true && !m.beasts, 'to an armed hunter by trade it is game', m); arm(false);

  // 2. The note after a hunt is what they left.
  const hunt = (id, parts, roll) => G.foodTripCatch(id, { purpose: 'forage', role: 'hunt', nx: X, ny: Y }, parts, roll);
  see({ [rabbit]: 1 }); let was = mem().game, c = hunt(vid, 6, 0.99);
  ok(was === true && c.kcal > 0 && mem().game === false, 'they took the last rabbit, and know it', { was, now: mem().game });
  see({ [rabbit]: 40 }); hunt(vid, 2, 0.99);
  ok(mem().game === true, 'control: with rabbits left, they know that too');
  see({}, { [rabbit]: 9 }); was = mem().game; hunt(vid, 1, 0);
  ok(was === false && mem().game === true, 'game on the patches they walked beside it counts with the ground', { was, now: mem().game });

  // 3. Only what they could know: another's kill is not theirs to know.
  see({ [rabbit]: 1 }); hunt(other, 6, 0.99);
  ok(!Object.values(G.tileAt(X, Y).wildlife).some(n => n > 0) && mem(other).game === false, 'someone else took the last rabbit, and knows it');
  ok(mem().game === true, 'the first hunter still thinks there is game: a stale note can be wrong');

  // 4. The choice reads it, and it ages. Every tile in reach is seen and empty but one.
  const pick = (note, days, purpose) => {
    forget(); s.day = 5; ground({}, {});
    for (let x = hx - 2; x <= hx + 2; x++) for (let y = hy - 2; y <= hy + 2; y++) G.vbrainNotePlace(vid, x, y, { ground: { game: false, beasts: [] } });
    if (note) G.vbrainNotePlace(vid, X, Y, { ground: note });
    s.day = 5 + (days || 0);
    const t = G.vbrainSpatialTarget(vid, purpose || 'hunt', hx, hy, 2); s.day = 5; return t;
  };
  const R = { game: true, beasts: [] }, at = t => !!t && t.tx === X && t.ty === Y;
  const fresh = pick(R), three = pick(R, 3), gone = pick(R, 9);
  ok(at(fresh) && /saw game/.test(fresh.why), 'control: they go back where they saw game', fresh);
  ok(!/saw game/.test(pick(null).why), 'and have no such reason where they saw none');
  ok(at(three) && three.score < fresh.score && gone.score < three.score, 'the older the note the less it draws', [fresh.score, three.score, gone.score]);
  ok(pick(null, 9).score > pick(null).score, 'and ground found empty is worth a look again in time', [pick(null).score, pick(null, 9).score]);
  const near = pick({ game: true, beasts: [beast.id] });
  ok(near.score < fresh.score && (!at(near) || near.why.includes('not fit for it')), 'game beside a beast they can\'t face draws them less', near);

  // 5. A fisher still finds their fish: the note is not what water is chosen by.
  const water = note => { const t = pick(note, 0); G.tileAt(X, Y).type = 'creek'; G.tileAt(X, Y).wildlife = { [fishId]: 9 }; G.vbrainNotePlace(vid, X, Y); const w = G.vbrainSpatialTarget(vid, 'water', hx, hy, 2); const n = mem(); const f = G.foodTripCatch(vid, { purpose: 'forage', role: 'fish', nx: X, ny: Y }, 4, 0.99); return { w, n, f }; };
  const w = water(null);
  ok(w.n.game === false && /knows the (creek|pond|wetland)/.test(w.w.why), 'the creek holds no game, and the fisher still goes to water', w.w);
  // The pick turns between near-equal tiles, so compare all it can turn to.
  const waters = () => { const o = {}; for (let i = 0; i < 60; i++) { const t = G.vbrainSpatialTarget(vid, 'water', hx, hy, 2); o[t.tx + ',' + t.ty] = t.score; } return Object.keys(o).sort().map(k => k + ' ' + o[k]).join(' | '); };
  const without = waters(); mem().game = true; const withGame = waters();
  ok(!!without && without === withGame, 'to the same water whatever the note says of game', [without, withGame]);
  ok(w.f.role === 'fish' && w.f.kcal > 0, 'and comes home with fish', w.f);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
