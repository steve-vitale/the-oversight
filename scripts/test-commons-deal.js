#!/usr/bin/env node
// test-commons-deal.js: other havens, cooperative or competitive (ledger C7;
// Steve 2026-12-15: "And other havens are cooperative or competitive.").
// The shared-ground talk (betrayal.js villageCard / villageCardAction:
// territory, then split, tribute, threaten or leave) existed only on the
// classic village card; neither bot ever made a deal, and neighbours raided
// every 4-6 days. On the real engine:
// 1. A bot hears of a grievance only from what the game said (the marks the
//    game sets when it says the line), never from the strain numbers.
// 2. At the fire, the card's own choices settle it: the talk, then food
//    when the pantry can spare it; the pantry pays 2000 kcal.
// 3. A settled village never raids; an unsettled one does (control).
// 4. Each bot, left to play, goes to the fire and settles a grievance it
//    heard: the play-loop bot by a Visit journey, the reference bot on foot.
// Mutants: commons-* in scripts/mutants.json.
// Usage: node scripts/test-commons-deal.js [seed] [only:engine|playloop|capable]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog, runDays } = require(path.join(__dirname, 'sim-harness.js'));
const CT = require(path.join(__dirname, 'policies', 'commons-talk.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };
const mk = () => ({ strainUs: 30, strainThem: 10, tension: 90, deal: null, depleteMult: 1, strainTiles: [], rumorStage: 0 });

async function engine(seed) {
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const vs = G.state.otherVillages || [];
  ok('there are neighbours', vs.length >= 2, String(vs.length));
  const [a, b] = vs;
  a.commons = mk(); b.commons = mk(); a.trust = 0; b.trust = 0;
  // 1. Heard only what was said.
  const ctx = {};
  ok('nothing said, nothing heard', CT.wanted(G, ctx).length === 0, JSON.stringify(ctx.ctWant));
  a.commons.rumorStage = 1;
  ok('the rumor said: that village is wanted', CT.wanted(G, ctx).includes(a.id), JSON.stringify(ctx.ctWant));
  ok('the other, never spoken of, is not', !CT.wanted(G, ctx).includes(b.id));
  // A raid is news the village carries (commonsRaid seeds the 'raid'
  // gossip); heard at Haven's fire, never from a log line alone.
  {
    const v = G.state.village;
    const rc = {};
    G.log.push({ text: 'Raid — ' + b.name + ' came in the night from the north.' });
    ok('a raid line in the log alone is not heard (sims and browser alike)', !CT.wanted(G, rc).includes(b.id));
    const hx = G.map.px, hy = G.map.py;
    G.map.px = b.x; G.map.py = b.y;
    G.seedGossip('raid', { village: b.id }, []);
    ok('away from Haven the raid is not heard yet', !CT.wanted(G, rc).includes(b.id) && G.playerAtHaven() === false);
    G.map.px = hx; G.map.py = hy;
    ok('at Haven the raid is heard, and that village is wanted', CT.wanted(G, rc).includes(b.id) && rc.ct_heardRaid === 1, JSON.stringify(rc));
    delete rc.ctWant[b.id];
    ok('the same raid is heard once', !CT.wanted(G, rc).includes(b.id) && rc.ct_heardRaid === 1, JSON.stringify(rc));
    v.gossip = (v.gossip || []).filter(g => !(g.action === 'raid' && g.dims && g.dims.village === b.id));
  }
  // 2. At the fire.
  G.map.px = a.x; G.map.py = a.y;
  G.stockPantry(12000, 'Stored food');
  const p0 = G.pantryKcal();
  const card0 = G.villageCard(a.id);
  ok('the card offers the talk about the shared ground', (card0.actions || []).some(x => x.id === 'territory'), JSON.stringify((card0.actions || []).map(x => x.id)));
  const acts = [];
  await quietLog(() => CT.atFire(G, ctx, a.id, id => { acts.push(id); return G.villageCardAction(a.id, id, {}); }));
  ok('the talk opened, then food was offered', acts[0] === 'territory' && acts.includes('deal_tribute'), acts.join(','));
  ok('the deal is made', a.commons.deal === 'tribute', String(a.commons.deal));
  ok('the pantry paid for it', p0 - G.pantryKcal() >= 1800, JSON.stringify({ p0, p1: G.pantryKcal() }));
  ok('and the grievance is answered', !CT.wanted(G, ctx).includes(a.id));
  // 3. Raids: none from the settled village, some from the other.
  const raids = {};
  const real = G.commonsRaid;
  G.commonsRaid = function (ov) { raids[ov.id] = (raids[ov.id] || 0) + 1; };
  for (let i = 0; i < 300; i++) {
    a.commons.tension = 100; b.commons.tension = 100; a.trust = 0; b.trust = 0;
    G._raidCooldownYoung = () => false;
    await quietLog(() => G.commonsTick());
  }
  G.commonsRaid = real;
  ok('a settled village never raids', !raids[a.id], JSON.stringify(raids));
  ok('an unsettled one does (control)', (raids[b.id] || 0) > 0, JSON.stringify(raids));
}

async function bot(seed, pol) {
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  // The grievance: the nearest village a Visit can reach, said aloud.
  let target = null;
  // Known ground: the nearest neighbour's tile and the way there, as if seen
  // on an earlier walk (a Visit only goes where you know).
  const ov0 = (G.state.otherVillages || []).slice().sort((p, q) => (Math.abs(p.x - 4) + Math.abs(p.y - 4)) - (Math.abs(q.x - 4) + Math.abs(q.y - 4)))[0];
  if (ov0) for (let x = Math.min(4, ov0.x); x <= Math.max(4, ov0.x); x++) for (let y = Math.min(4, ov0.y); y <= Math.max(4, ov0.y); y++) { const t = G.tileAt(x, y); if (t) t.revealed = true; }
  try {
    const vk = (G.journeyKinds() || []).find(k => k.id === 'visit');
    const id = vk && vk.plans[0] && vk.plans[0].target.village;
    target = (G.state.otherVillages || []).find(o => o.id === id);
  } catch (e) { console.warn(e); }
  ok(pol + ': a village a Visit can reach', !!target);
  if (!target) return;
  target.commons = mk(); target.commons.rumorStage = 2; target.trust = 0;
  G.stockPantry(20000, 'Stored food');
  const P = require(path.join(__dirname, 'policies', pol + '.js'));
  await quietLog(() => runDays(G, P[pol] || P, { days: 2 }));
  ok(pol + ': went to the fire at once and settled the ground', !!target.commons.deal, JSON.stringify({ deal: target.commons.deal, day: G.state.scholar.day, over: G.over }));
}

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const only = process.argv[3];
  if (!only) {
    // One harness per process (AGENTS.md): each part in its own child.
    const { spawnSync } = require('child_process');
    let bad = 0;
    for (const part of ['engine', 'playloop', 'capable']) {
      const r = spawnSync(process.execPath, [__filename, String(seed), part], { encoding: 'utf8' });
      process.stdout.write((r.stdout || '').split('\n').filter(l => !/^\d+ passed/.test(l) && l.trim()).join('\n') + '\n');
      const m = /(\d+) passed, (\d+) failed/.exec(r.stdout || '');
      if (m) { pass += +m[1]; fail += +m[2]; } else { bad++; process.stdout.write(r.stderr || ''); }
    }
    if (bad) fail += bad;
  } else if (only === 'engine') await engine(seed);
  else await bot(seed, only);
  console.log(`\n${pass} passed, ${fail} failed (seed ${seed})`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
