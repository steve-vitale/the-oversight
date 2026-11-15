#!/usr/bin/env node
// scripts/contest-read-build-panel.js — the contest observer behind
// evidence/2026-11-14/contests-read-build.md (plan Phase 4).
//
// sweep-compare (one seed, one policy) plus a read-only observer of the
// player's own contests: held / won / lost / died / refused, the item prizes
// they paid (tier), how many were judged on a meter, which build-gated
// options were taken, the judged margin, health spent per contest, and the
// choice beats answered. The observer wraps end paths and tele; it changes no
// state and draws no random number, so one observer serves the baseline tree
// and the candidate tree (fields a tree cannot produce read 0 or empty).
//
//   node scripts/contest-read-build-panel.js <seed> <days> <policy> <out.json>
//
// Seeds run as separate processes (never two harnesses in one process).
// OUT belongs outside the repo; only the evidence note is committed.
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, '..');
const H = require(path.join(ROOT, 'scripts/sim-harness.js'));
const origLoad = H.loadGame;

function instrument(Game) {
  const cx = Game.__cx = { held: 0, won: 0, lost: 0, died: 0, refused: 0, byId: {}, prizes: [], prizeT3: 0, villagerPrizeT3: 0, meterJudged: 0, gatedTaken: 0, eventItems: 0, gatedIds: {}, margins: [], hpLost: [], bases: [] };
  const seen = new WeakSet();
  const isContest = (ac) => !!ac && ac.participant === 'player' && ac.kind !== 'show' && ac.kind !== 'summons' && ac.kind !== 'beat';
  const land = (ac, outcome) => {
    if (!isContest(ac) || seen.has(ac)) return;
    seen.add(ac);
    cx.held++; cx[outcome] = (cx[outcome] || 0) + 1;
    const b = cx.byId[ac.contestId] = cx.byId[ac.contestId] || { held: 0, won: 0 };
    b.held++; if (outcome === 'won') b.won++;
    if (ac.meter) cx.meterJudged++;
    if (ac._gatedTaken) cx.gatedTaken += ac._gatedTaken;
  };
  const c0 = Game.contestChoose;
  Game.contestChoose = function (idx) {
    const ac = this.state.activeContest;
    try {
      if (isContest(ac)) {
        if (ac.__hp0 == null) Object.defineProperty(ac, '__hp0', { value: this.state.scholar.health || 0, enumerable: false, writable: true });
        const p = (ac.phases || [])[ac.phaseIdx || 0] || {};
        const c = p.choices && p.choices[idx];
        if (c && c.gated && !c.locked) cx.gatedIds[c.gated] = (cx.gatedIds[c.gated] || 0) + 1;
        if (c && c.next === 'METER_JUDGE' && ac.meter) cx.margins.push(ac.meter.score + ((c.do || {}).meter || 0) - ac.meter.demand);
        if (p._meter && !ac.meter) cx.bases.push(p._meter.base);
      }
    } catch (e) { console.warn('[panel] choose: ' + e.message); }
    const r = c0.apply(this, arguments);
    try { if (isContest(ac) && ac.__hp0 != null && !this.state.activeContest) cx.hpLost.push(Math.round(ac.__hp0 - ((this.state.scholar || {}).health || 0))); }
    catch (e) { console.warn('[panel] hp: ' + e.message); }
    return r;
  };
  const e0 = Game._contestEnd, d0 = Game._contestDie, r0 = Game._contestRefuse;
  Game._contestEnd = function (ac, outcome) { land(ac, outcome === 'won' ? 'won' : 'lost'); return e0.apply(this, arguments); };
  Game._contestDie = function (ac) { land(ac, 'died'); return d0.apply(this, arguments); };
  Game._contestRefuse = function (ac) { land(ac, 'refused'); return r0.apply(this, arguments); };
  const t0 = Game.tele;
  Game.tele = function (type, data) {
    try {
      if (type === 'challenge_item' && data && (data.tier || 1) >= 3) cx.eventItems++;
      if (type === 'broadcast_item_prize' && data) {
        if (data.who === 'player') { cx.prizes.push(data.tier || 1); if ((data.tier || 1) >= 3) cx.prizeT3++; }
        else if ((data.tier || 1) >= 3) cx.villagerPrizeT3++;
      }
    } catch (e) { console.warn('[panel] tele: ' + e.message); }
    return t0.apply(this, arguments);
  };
}
// sweep-compare destructures loadGame at require time: patch first.
H.loadGame = async function () { const r = await origLoad.apply(this, arguments); instrument(r.Game); return r; };
const { runComparison } = require(path.join(ROOT, 'scripts/sweep-compare.js'));

(async () => {
  const [seed, days, policy, out] = process.argv.slice(2);
  if (!seed || !out) { console.error('usage: node scripts/contest-read-build-panel.js <seed> <days> <policy> <out.json>'); process.exit(2); }
  const rep = await runComparison({
    label: 'contests-read-build', seeds: [parseInt(seed, 10)], policies: [policy || 'capable'], days: parseInt(days || '150', 10),
    extraMetrics: (Game) => {
      const cx = Game.__cx, done = (Game.state && Game.state.challengeDone) || {}, keys = Object.keys(done);
      return {
        held: cx.held, won: cx.won, lost: cx.lost, died: cx.died, refused: cx.refused, prizeT3: cx.prizeT3, villagerPrizeT3: cx.villagerPrizeT3,
        meterJudged: cx.meterJudged, gatedTaken: cx.gatedTaken, eventItems: cx.eventItems, beats: keys.length, beatsGated: keys.filter(k => done[k].gated).length,
        byId: JSON.stringify(cx.byId), prizes: JSON.stringify(cx.prizes), gatedIds: JSON.stringify(cx.gatedIds), margins: JSON.stringify(cx.margins), hpLost: JSON.stringify(cx.hpLost), bases: JSON.stringify(cx.bases), beatIds: JSON.stringify(keys),
      };
    },
  });
  require('fs').writeFileSync(out, JSON.stringify(rep.runs || rep, null, 1));
  console.log('wrote ' + out);
})().catch(e => { console.error(e); process.exit(1); });
