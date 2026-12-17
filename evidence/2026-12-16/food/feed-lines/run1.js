// one capable run; prints one JSON line. env ROOT, NOFEED=1, SEED, DAYS, POLICY
const path = require('path');
const ROOT = process.env.ROOT || 'C:/ow/w9';
const { loadGame, setupGame, quietLog, runDays } = require(path.join(ROOT, 'scripts/sim-harness.js'));
(async () => {
  const seed = Number(process.env.SEED), days = Number(process.env.DAYS || 200), pol = process.env.POLICY || 'capable';
  const pmod = require(path.join(ROOT, 'scripts/policies', pol + '.js'));
  const policy = pmod[pol] || pmod;
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  if (process.env.FEED_JSON) Object.assign(G.data.tracks.feed, JSON.parse(process.env.FEED_JSON));
  if (process.env.SHARE_JSON) Object.assign(G.data.characterGen.sharingPot.hungerShare, JSON.parse(process.env.SHARE_JSON));
  if ((process.env.NOPLAYERFEED || process.env.NOVILLFEED) && G.feedGate) { const fg = G.feedGate; G.feedGate = function (who) { const pl = !who || who === 'player' || who === G.villagerId; if ((pl && process.env.NOPLAYERFEED) || (!pl && process.env.NOVILLFEED)) return { ok: false, reason: 'ablation', room: 0 }; return fg.apply(this, arguments); }; }
  if (process.env.NOFEED && G.feedGate) G.feedGate = () => ({ ok: false, reason: 'ablation', room: 0 });
  const pk = () => (G.state.village.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0);
  const own = () => { const v = G.state.village; return Object.keys(v.ownStores || {}).filter(k => (v.roster || []).includes(k)).reduce((t, k) => t + (G.ownStoreKcal ? G.ownStoreKcal(k) : 0), 0); };
  const F = { pantry: 0, own: 0, n: 0 };
  if (G.feedIt) { const fi = G.feedIt; G.feedIt = function (who) { const p0 = pk(), o0 = own(); const r = fi.apply(this, arguments); if (r && r.ok) { F.n++; F.pantry += Math.max(0, p0 - pk()); F.own += Math.max(0, o0 - own()); } return r; }; }
  const famine = []; let peak = 0, peakDay = 0; const traj = [];
  const shareLog = [];
  if (G.hungerShareTick) { const hs = G.hungerShareTick; G.hungerShareTick = function () { const r = hs.apply(this, arguments); if (r && (r.toPantry || r.toFriends || r.slipped)) shareLog.push([G.state.scholar.day, Math.round(r.toPantry || 0), Math.round(r.toFriends || 0), r.slipped || 0]); return r; }; }
  const wrapped = Object.assign({}, policy, {
    daily(Gm, ctx) {
      const r = policy.daily ? policy.daily.call(policy, Gm, ctx) : undefined;
      const v = Gm.state.village, d = Gm.state.scholar.day, p = pk();
      if (p > peak) { peak = p; peakDay = d; }
      if ((v.hungryDays || 0) > 0) famine.push([d, v.hungryDays, Math.round(own()), (v.roster || []).length]);
      if (d % 10 === 0) traj.push([d, Math.round(p), Math.round(own()), (v.roster || []).length]);
      return r;
    },
  });
  if (policy.setup) wrapped.setup = policy.setup.bind(policy);
  const ctx = {};
  await quietLog(() => runDays(G, wrapped, { days, ctx }));
  const v = G.state.village;
  console.log(JSON.stringify({ seed, root: ROOT, feedJson: process.env.FEED_JSON || null, nofeed: !!process.env.NOFEED, end: G.state.scholar.day, over: !!G.over, runEnd: G.state.runEnd || null, roster: (v.roster || []).length, peak: Math.round(peak), peakDay, feed: F, famine: famine.slice(-6), traj, shareLog: shareLog.slice(-12), shares: shareLog.length }));
})().catch(e => { console.log(JSON.stringify({ seed: Number(process.env.SEED), error: String(e && e.stack || e).slice(0, 500) })); process.exit(1); });
