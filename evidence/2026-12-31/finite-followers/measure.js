#!/usr/bin/env node
// measure.js ROOT POLICY SEED DAYS OUT: finite-followers holdout (SIM-QUEUE 58), read only, one observer for both roots.
// The change under test: summoned followers come from a finite following (Influencer 4 fans, ad break 1 sponsor,
// union rep 1 picket) and the dead leave the turn order at each round wrap.
// Haven: win, end, cause, seats, roster, deaths. Fights: how many met each summoner, followers that came and fell,
// rounds fought, longest fight. Bearer: kcal mean, low days.
'use strict';
const path = require('path'), fs = require('fs');
const [ROOT, POL, SEED, DAYS, OUT] = process.argv.slice(2);
process.env.SIM_LANDING = process.env.SIM_LANDING || 'varied';
const H = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
const pmod = require(path.join(ROOT, 'scripts', 'policies', POL + '.js'));
const policy = pmod[POL] || pmod;
const SUMMONERS = ['influencer', 'ad_break', 'union_rep'];
(async () => {
  const seed = +SEED, days = +DAYS || 150;
  const { Game: G } = await H.loadGame({ seed });
  await H.quietLog(() => H.setupGame(G, 'Columbus, Ohio'));
  const rec = { seed, policy: POL, firstLesser: null, firstFull: null, errs: [], obsDays: 0, kcalSum: 0, lowKcalDays: 0,
    fights: 0, fightRounds: 0, maxFightRounds: 0, met: {}, followersCame: 0, followersFell: 0, summonerWon: 0, summonerOther: 0 };
  SUMMONERS.forEach(k => rec.met[k] = 0);
  // Read at each fight's end: no dice, no writes.
  const seen = new WeakSet();
  const note = (f) => {
    try {
      if (!f || seen.has(f)) return; seen.add(f);
      rec.fights++; rec.fightRounds += f.round || 0; rec.maxFightRounds = Math.max(rec.maxFightRounds, f.round || 0);
      const lead = (f.fighters || []).find(x => x.kind === 'monster' && x.mdef && SUMMONERS.includes(x.mdef.id));
      if (lead) {
        rec.met[lead.mdef.id]++;
        if (f.result === 'won') rec.summonerWon++; else rec.summonerOther++;
        const fol = (f.fighters || []).filter(x => x.fanOf || (x.mdef && (x.mdef.id === 'ad_sponsor')) || /^(sum|m_ur_)/.test(x.key || ''));
        rec.followersCame += fol.length; rec.followersFell += fol.filter(x => x.alive === false).length;
      }
    } catch (e) { if (rec.errs.length < 5) rec.errs.push('fight ' + String(e && e.message || e)); }
  };
  const E = G.tbEndCheck;
  G.tbEndCheck = function () { const f = this.tbfight; const r = E.apply(this, arguments); if (f && f.over) note(f); return r; };
  const wrapped = Object.assign({}, policy, {
    daily(Gm, ctx) {
      const r = policy.daily ? policy.daily.call(policy, Gm, ctx) : undefined;
      try {
        const d = (G.state.scholar || {}).day || 0;
        const s = G.tableSeat();
        if (s.seat === 'lesser' && rec.firstLesser == null) rec.firstLesser = d;
        if (s.seat === 'full' && rec.firstFull == null) { rec.firstFull = d; if (rec.firstLesser == null) rec.firstLesser = d; }
        const sc = G.state.scholar || {};
        rec.obsDays++; rec.kcalSum += sc.kcal || 0; if ((sc.kcal || 0) < 500) rec.lowKcalDays++;
      } catch (e) { if (rec.errs.length < 5) rec.errs.push(String(e && e.message || e)); }
      return r;
    },
  });
  const ctx = {};
  try { if (wrapped.setup) wrapped.setup(G, ctx); } catch (e) { rec.setupErr = e.message; }
  const t0 = Date.now();
  await H.quietLog(() => H.runDays(G, wrapped, { days, ctx }));
  rec.secs = Math.round((Date.now() - t0) / 1000);
  const ovs = G.state.otherVillages || [];
  const foreignIds = new Set(); for (const v of ovs) for (const p of (v.roster || [])) foreignIds.add(p.id);
  rec.havenDeaths = Object.keys(((G.state.village || {}).deathSeen) || {}).filter(id => !foreignIds.has(id)).length;
  rec.won = !!G.won; rec.over = !!G.over; rec.lastDay = (G.state.scholar || {}).day || 0;
  rec.cause = G.over ? String((G.state.gameOverReason || G.state.overReason || (G.state.scholar || {}).deathCause || '')).slice(0, 80) : null;
  rec.roster = ((G.state.village || {}).roster || []).length;
  rec.kcalMean = rec.obsDays ? Math.round(rec.kcalSum / rec.obsDays) : null; delete rec.kcalSum;
  fs.writeFileSync(OUT, JSON.stringify(rec));
  console.log('ok', seed);
})().catch(e => { console.error(e); process.exit(1); });
