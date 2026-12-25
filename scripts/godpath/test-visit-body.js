'use strict';
// A visit out on the land weighs the visitor's body as any walk out does
// (w12 2026-12-24). A VISIT to someone who is out walks out to find them
// (villager-objectives.js objPick: the target's npcNode away from Haven), so
// the brain's body consideration (villager-brain.js scoreCand: wounds and
// wear) reads it the way it reads a near errand. A visit to someone at Haven
// is an indoor call and is not weighed so. Found on the s-bows panel: a
// villager at 17 health and 91 hunger went visiting someone out and died away
// (74657 day 108).
// Usage: node scripts/godpath/test-visit-body.js [seed]
const K = require('./lib'), T = K.reporter('visit-body');

(async () => {
  const G = await K.load({ seed: Number(process.argv[2] || process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village;
  const ids = (v.roster || []).filter(id => id !== G.villagerId && !(G.vpOf(id) || {}).dead);
  T.ok('fixture: two living villagers', ids.length >= 2, String(ids.length));
  if (ids.length < 2) return T.done();
  const [me, friend] = ids;
  const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
  const setOut = (out) => { const n = G.npcNode(friend); n.nx = out ? Math.min(8, hx + 1) : hx; n.ny = hy; };
  const health = (h) => { (v.health = v.health || {})[me] = h; const n = G.npcNeeds(me); n.energy = 100; n.hunger = 30; };
  // The scored considerations of one VISIT, as the brain logs them
  const scoreOf = (kind) => {
    const cands = [{ kind: 'VISIT', w: 2, targetVid: friend }, { kind: 'HAVEN_CHORE', w: 1.2, chore: 'fire' }];
    const pick = G.vbrainScorePick(me, cands, { rng: () => 0 });
    const logs = ((v.vbrain || {}).logs || []);
    const entry = logs[logs.length - 1] && logs[logs.length - 1].vid === me ? logs[logs.length - 1] : null;
    const c = entry && (entry.candidates || []).find(x => x.kind === kind);
    return { pick: pick && pick.kind, score: c ? c.score : null, body: c ? (c.considerations || []).find(x => x.id === 'body') : null, logged: !!entry };
  };

  const bodyOf = (cand) => {
    G.vbrainScorePick(me, [cand], { rng: () => 0 });
    const logs = ((v.vbrain || {}).logs || []); const e = logs[logs.length - 1];
    const c = e && e.vid === me ? (e.candidates || [])[0] : null;
    return { score: c ? c.score : null, body: c ? (c.considerations || []).find(x => x.id === 'body') || null : null };
  };
  const visit = { kind: 'VISIT', w: 2, targetVid: friend };

  T.section('a visit that walks out');
  setOut(true);
  health(100);
  const well = bodyOf(visit);
  health(17);
  const hurt = bodyOf(visit);
  const forage = bodyOf({ kind: 'FORAGE', w: 2 });
  T.ok('a visit to a friend out on the land reads the body (wounds and wear)', !!(hurt.body && hurt.body.note === 'wounds and wear'), JSON.stringify(hurt.body));
  T.ok('at full health the body does not hold them back', !!(well.body && well.body.curve === 1), JSON.stringify(well.body));
  T.ok('at 17 health it weighs as a forage errand at 17 does (the same curve of any walk out; no cutoff of its own)', !!(hurt.body && forage.body && hurt.body.curve === forage.body.curve && hurt.body.curve < 1), JSON.stringify({ visit: hurt.body, forage: forage.body }));
  T.ok('the hurt body scores the same visit lower', hurt.score != null && well.score != null && hurt.score < well.score, JSON.stringify({ well: well.score, hurt: hurt.score }));

  T.section('a call at Haven is not a walk');
  setOut(false);
  health(17);
  const home = bodyOf(visit);
  T.ok('a visit to someone at Haven is an indoor call: the body does not weigh it', !home.body, JSON.stringify(home.body));
  T.ok('so the same hurt visitor scores the call at Haven above the walk out', home.score != null && hurt.score != null && home.score > hurt.score, JSON.stringify({ home: home.score, out: hurt.score }));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
