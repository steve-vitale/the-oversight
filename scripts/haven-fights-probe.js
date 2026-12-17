#!/usr/bin/env node
// haven-fights-probe.js: how often is the bearer in a fight at Haven, and
// why? (Steve 2026-12-16: "Haven fights should be rare".) One seeded run per
// process (one harness per process, AGENTS.md); haven-fights-measure.js runs
// the panel. Reads only what happened: every startCombat with the bearer at
// Haven (the engine's own breach test, playerAtHaven), classified by what
// put the monster there at that moment; raids, routs, scatterings and
// adoptions from the village record.
//
// Env: SEED, POLICY, DAYS, OUT (else stdout); HF_TRACE=<cause> prints the
// caller of each fight of that cause to stderr (diagnosis only).
'use strict';
const fs = require('fs');
const path = require('path');
const { loadGame, setupGame, quietLog, runDays } = require('./sim-harness.js');

async function probe({ seed, policyName, days }) {
  const pmod = require(path.join(__dirname, 'policies', policyName + '.js'));
  const policy = pmod[policyName] || pmod;
  const { Game: G } = await loadGame({ seed, fullTelemetry: false });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  // HAVEN_RAID_SCALE (calibration only, haven-raid-calibrate.js): sets
  // difficulty-curve.json havenRaidRare.chanceScale in the loaded copy.
  if (process.env.HAVEN_RAID_SCALE != null && G.data.difficultyCurve) G.data.difficultyCurve.havenRaidRare = Object.assign({}, G.data.difficultyCurve.havenRaidRare || {}, { chanceScale: Number(process.env.HAVEN_RAID_SCALE) });
  const A = { nearFights: 0, fights: [], raids: 0, routs: 0, routScattered: 0, lingerersMade: 0 };
  const origStart = G.startCombat;
  G.startCombat = function (mid, options) {
    // Only fights that actually start count; a refused call (a titan
    // without its muster, a fight already live) is tallied apart.
    const before = this.tbfight;
    let rec = null, nearRec = false;
    try {
      const tableTrial = mid === 'finale' && options && options.tableTrial;
      // The Haven node itself (its fight board is walled: ONE-GAME Q12);
      // the engine's breach test (playerAtHaven) also counts the tiles next
      // to it, which fight on the open grid, so they are counted apart.
      let onNode = false;
      try { const t = this.tileAt(this.map.px, this.map.py); onNode = !!(t && t.type === 'haven'); } catch (e) { onNode = false; }
      const near = !tableTrial && this.playerAtHaven && this.playerAtHaven();
      if (!tableTrial && !onNode && near) nearRec = true;
      if (!tableTrial && onNode) {
        const s = this.state.scholar || {};
        let tileM = null;
        try { tileM = this.monsterAt ? this.monsterAt(this.map.px, this.map.py) : null; } catch (e) { tileM = null; }
        let cause = 'chosen';
        if (this.state.arenaContest) cause = 'contest';
        else if (this.pendingEncounter && this.raidPendingMonsterId && this.pendingMonsterId === this.raidPendingMonsterId) cause = 'raid-night';
        else if (this.pendingEncounter && this.pendingInTent) cause = 'tent';
        else if (this.pendingEncounter && s.feastDraw && s.feastDraw.monsterId === this.pendingMonsterId) cause = 'feast-draw';
        else if (this.pendingEncounter) cause = 'pending-other';
        else if (tileM && tileM.lingering) cause = 'lingerer';
        else if (tileM && tileM.raidBorn) cause = 'raider';
        else if (mid === 'betrayal' || (options && options.betrayal)) cause = 'betrayal';
        rec = { day: s.day || 0, cause, mid: String(mid || ''), titan: !!(tileM && tileM.titan) };
        // HF_TRACE=cause: print who called startCombat for that cause (diagnosis only).
        if (process.env.HF_TRACE === cause) console.error('[haven-fights] ' + cause + ' d' + (s.day || 0) + ' ' + mid + ' lingering=' + !!(tileM && tileM.lingering) + ' tileM=' + (tileM && tileM.id) + '\n' + String(new Error().stack).split('\n').slice(2, 9).join('\n'));
      }
    } catch (e) { console.warn('[haven-fights] classify', e && e.message); }
    const r = origStart.apply(this, arguments);
    const started = !!(this.tbfight && this.tbfight !== before);
    if (nearRec && started) A.nearFights++;
    if (rec) {
      if (started) A.fights.push(rec);
      else { A.refused = A.refused || {}; const k = rec.cause + ':' + rec.mid; A.refused[k] = (A.refused[k] || 0) + 1; }
    }
    return r;
  };
  const origRaid = G.havenRaidTick;
  G.havenRaidTick = function () { const r = origRaid.apply(this, arguments); if (r) A.raids++; return r; };
  const origRout = G.havenRout;
  G.havenRout = function () { const r = origRout.apply(this, arguments); if (r) { A.routs++; A.routScattered += (r.scattered || []).length; } return r; };
  const ctx = {};
  try { if (policy.setup) policy.setup(G, ctx); } catch (e) { console.warn('[haven-fights] setup', e && e.message); }
  await quietLog(() => runDays(G, policy, { days, ctx }));
  // the fights' results, from the combat_end the game wrote right after
  const v = G.state.village || {};
  const rs = v.raidStats || {};
  const runEnd = G.state.runEnd || null;
  const byCause = {};
  for (const f of A.fights) byCause[f.cause] = (byCause[f.cause] || 0) + 1;
  const sc = G.state.scatter || null;
  return {
    seed, policy: policyName, days, day: (G.state.scholar || {}).day, over: !!G.over,
    runEnd: runEnd ? runEnd.reason + (runEnd.why ? ':' + runEnd.why : '') : null,
    havenFights: A.fights.length, nearFights: A.nearFights, byCause, fights: A.fights, refused: A.refused || {},
    raids: A.raids, routs: A.routs, routScattered: A.routScattered,
    raidStats: { raids: rs.raids || 0, unmet: rs.unmet || 0, killed: rs.killed || 0, breaches: rs.breaches || 0, routs: rs.routs || 0 },
    scatter: sc ? { from: sc.from, day: sc.day, party: (sc.party || []).length, adopted: sc.adoptedDay || null, by: sc.adoptedBy || null, ended: sc.ended || null, history: sc.history || null } : null,
    adoptions: ((G.state.scholar || {}).adoptions || []).length,
  };
}

if (require.main === module) {
  const seed = Number(process.env.SEED || 7), days = Number(process.env.DAYS || 90);
  probe({ seed, policyName: process.env.POLICY || 'capable', days })
    .then(out => { const s = JSON.stringify(out); if (process.env.OUT) fs.writeFileSync(process.env.OUT, s); else process.stdout.write(s + '\n'); })
    .catch(e => { console.error(e && e.stack || e); process.exit(1); });
}
module.exports = { probe };
