#!/usr/bin/env node
// buildseek-labs.js: prepared labs that show HOW a build the search found
// breaks the game (w14, 2026-12-17). The search (buildseek-search.js) finds
// a build and the detector flags it; a lab isolates the mechanism on the real
// engine with one thing changed between arms, so the report can say exactly
// what the build does and a fix can be checked against it. Labs grant the
// ability under test (K.giveAbility, a test-only grant): they measure a
// mechanism, they are not builds and never enter the search's scores.
//
//   hoarder-stack   Hoarder's Interest held by nobody / the player / the
//                   player and three villagers; 7 days of the game's own
//                   dawns with the pantry stocked to 60,000 kcal
//   fear-lock       one fight against a hushwolf: Wait, Loom, Strike, or
//                   Loom and Strike in turn, for 12 player turns
//   long-table      Share the Pot once, with every resident at 60 hunger,
//                   half of them away from Haven
//   bank            the belly's cap with Deep Reserves and Extra Stomach
//   emergency-hunt  a crisis's relief (a storm with full bins, or hunger)
//                   answered "Emergency hunt": the kcal it puts in the bins,
//                   the time it takes, the animals it needs
//
// Usage: node scripts/buildseek-labs.js all [--seed 9501] [--out file.json]
//        node scripts/buildseek-labs.js <lab> <arm> [seed]   (one arm, JSON to stdout)
// Each arm runs in its own process (one harness per process).
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const K = require('./godpath/lib');
const H = require('./sim-harness');

const LABS = {
  'hoarder-stack': ['none', 'player', 'player+3'],
  'fear-lock': ['wait', 'loom', 'strike', 'loom-strike'],
  'long-table': ['press'],
  bank: ['none', 'deep_reserves', 'deep_reserves+extra_stomach'],
  'emergency-hunt': ['storm', 'hunger'],
};

async function fresh(seed) {
  const { Game } = await H.quietLog(() => H.loadGame({ seed, fullTelemetry: false }));
  await H.quietLog(() => H.setupGame(Game, 'Columbus, Ohio'));
  K.openSlots(Game, 6);
  return Game;
}
const residents = G => ((G.state.village || {}).roster || []).filter(id => id !== G.villagerId && !((G.vpOf && G.vpOf(id)) || {}).dead);

const RUN = {
  async 'hoarder-stack'(arm, seed) {
    const G = await fresh(seed);
    const v = G.state.village;
    if (arm !== 'none') K.giveAbility(G, 'hoarders_interest', { force: true });
    if (arm === 'player+3') for (const id of residents(G).slice(0, 3)) { v.npcAbilities = v.npcAbilities || {}; (v.npcAbilities[id] = v.npcAbilities[id] || []).push('hoarders_interest'); }
    const top = 60000 - G.pantryKcal(); if (top > 0) G.stockPantry(top, 'lab stock');
    const paid = [];
    const idle = { id: 'lab-idle', daily(Gm) { const l = Gm.state.village.hoarderInterest; if (l && l.paid) paid.push(Object.values(l.paid).reduce((t, p) => t + (p.kcal || 0), 0)); } };
    const p0 = G.pantryKcal();
    await H.quietLog(() => H.runDays(G, idle, { days: 7 }));
    return { arm, pantry0: Math.round(p0), pantryEnd: Math.round(G.pantryKcal()), interestPaid: paid.reduce((t, x) => t + x, 0), perDay: paid, holders: arm === 'none' ? 0 : arm === 'player' ? 1 : 4, cap: G.pantryCapKcal() };
  },
  async 'fear-lock'(arm, seed) {
    const G = await fresh(seed);
    K.giveAbility(G, 'fear_aura', { force: true });
    const mf = K.fight(G, 'hushwolf', { hp: 100, px: 3, py: 4, mx: 4, my: 4 });
    const pf = G.tbFighter('p');
    const hp0 = pf.hp, m0 = mf.hp, k0 = G.state.scholar.kcal;
    let turns = 0, looms = 0, refused = 0;
    for (let i = 0; i < 60 && G.tbfight && !G.tbfight.over && turns < 12; i++) {
      if (!G.tbIsPlayerTurn()) { G.tbPlayerWait(); continue; }
      turns++;
      const loomNow = arm === 'loom' || (arm === 'loom-strike' && turns % 2 === 1);
      if (loomNow) { if (G.useAbility('fear_aura', 'loom')) looms++; else { refused++; G.tbPlayerWait(); } }
      else if (arm === 'strike' || arm === 'loom-strike') { try { G.tbPlayerStrike(mf.key); } catch (e) { console.warn('[lab] strike', e.message); } if (G.tbfight && !G.tbfight.over && G.tbIsPlayerTurn()) G.tbPlayerWait(); }
      else G.tbPlayerWait();
    }
    return { arm, turns, looms, refused, playerHpLost: Math.round(hp0 - (G.tbFighter('p') || pf).hp), monsterHpLost: Math.round(m0 - Math.max(0, mf.hp)), kcalSpent: Math.round(k0 - G.state.scholar.kcal), over: !!(G.tbfight && G.tbfight.over) };
  },
  async 'long-table'(arm, seed) {
    const G = await fresh(seed);
    K.giveAbility(G, 'long_table', { force: true });
    const ids = residents(G);
    const v = G.state.village;
    v.away = v.away || {};
    ids.forEach((id, i) => { const n = G.npcNeeds(id); if (n) n.hunger = 60; if (i % 2) v.away[id] = v.away[id] || { kind: 'lab', until: (G.state.scholar.day || 0) + 3 }; });
    G.state.scholar.kcal = 2500;
    const h0 = ids.reduce((t, id) => t + ((G.npcNeeds(id) || {}).hunger || 0), 0), k0 = G.state.scholar.kcal;
    const awayIds = ids.filter(id => v.away[id]);
    const aw0 = awayIds.reduce((t, id) => t + ((G.npcNeeds(id) || {}).hunger || 0), 0);
    const ok1 = G.useAbility('long_table', 'share_pot');
    const ok2 = G.useAbility('long_table', 'share_pot');
    const h1 = ids.reduce((t, id) => t + ((G.npcNeeds(id) || {}).hunger || 0), 0);
    const aw1 = awayIds.reduce((t, id) => t + ((G.npcNeeds(id) || {}).hunger || 0), 0);
    return { arm, residents: ids.length, away: awayIds.length, pressed: !!ok1, secondPress: !!ok2, kcalSpent: Math.round(k0 - G.state.scholar.kcal), hungerRelieved: Math.round(h0 - h1), kcalEquivalent: Math.round((h0 - h1) * 25), awayHungerRelieved: Math.round(aw0 - aw1) };
  },
  async 'emergency-hunt'(arm, seed) {
    const G = await fresh(seed);
    if (arm === 'storm') { const top = 60000 - G.pantryKcal(); if (top > 0) G.stockPantry(top, 'lab stock'); }
    G.raiseRelief(arm, {});
    // A Haven that trusts its leader (staged, w12): on day 1 every hunter
    // refuses a stranger's order, which says nothing about the hunt itself.
    { const v = G.state.village || {}; v.trust = v.trust || {}; for (const id of residents(G)) v.trust[id] = Math.max(v.trust[id] || 0, 60); }
    const hunting0 = new Set(Object.entries((G.state.village || {}).assignments || {}).filter(([, a]) => a && a.task === 'hunt').map(([id]) => id));
    const p0 = G.pantryKcal(), t0 = G._absTick();
    const r = G.havenAnswer ? (() => { const a = (G.havenAsks ? G.havenAsks() : []).find(x => x.kind === 'relief'); return a ? G.havenAnswer(a.id, 'hunt') : G.answerRelief('hunt'); })() : G.answerRelief('hunt');
    const roster = ((G.state.village || {}).roster || []).length;
    const kcalAdded = Math.round(G.pantryKcal() - p0), ticks = G._absTick() - t0;
    // Follow the answer out (w12): the hunt is the hunt duty now, so the
    // answer itself makes nothing and its meat comes from the duty, part by
    // part, off the real wildlife. Pass two of the game's days and read what
    // the hunters it put on the duty brought home.
    const sent = Object.entries((G.state.village || {}).assignments || {}).filter(([id, a]) => a && a.task === 'hunt' && !hunting0.has(id)).map(([id]) => id);
    let meat = 0, resolutions = 0;
    if (sent.length) {
      const roa = G.resolveOneAssignment, stock = G.stockPantry;
      let cur = null;
      G.resolveOneAssignment = function (vid, a) { const prev = cur; cur = sent.includes(vid) && a && a.task === 'hunt' ? vid : null; if (cur) resolutions++; try { return roa.apply(this, arguments); } finally { cur = prev; } };
      G.stockPantry = function (k) { if (cur) meat += k || 0; return stock.apply(this, arguments); };
      const idle = { id: 'lab-idle' };
      await H.quietLog(() => H.runDays(G, idle, { days: 2 }));
    }
    return { arm, roster, answered: !!r, kcalAdded, ticks, pantry0: Math.round(p0), daysOfFoodForRoster: Math.round(kcalAdded / Math.max(1, roster * 2000) * 10) / 10,
      trustStaged: 60, huntersSent: sent.length, dutyHunts2d: resolutions, dutyMeat2d: Math.round(meat) };
  },
  async bank(arm, seed) {
    const G = await fresh(seed);
    const full = () => (G._fullStatus || G.status).call(G);
    const cap0 = full().kcalCap;
    if (arm !== 'none') K.giveAbility(G, 'deep_reserves', { force: true });
    if (arm === 'deep_reserves+extra_stomach') K.giveAbility(G, 'extra_stomach', { force: true });
    const st = full();
    return { arm, kcalCap0: cap0, kcalCap: st.kcalCap, daysBanked: Math.round(st.kcalCap / 2400 * 10) / 10 };
  },
};

async function one(lab, arm, seed) {
  if (!RUN[lab] || !LABS[lab].includes(arm)) throw Error('no lab ' + lab + '/' + arm);
  return Object.assign({ lab, seed }, await RUN[lab](arm, seed));
}

function all(seed, out) {
  const res = [];
  for (const [lab, arms] of Object.entries(LABS)) for (const arm of arms) {
    const r = spawnSync(process.execPath, [__filename, lab, arm, String(seed)], { cwd: path.join(__dirname, '..'), encoding: 'utf8', maxBuffer: 1 << 24 });
    const line = (r.stdout || '').trim().split(/\r?\n/).filter(l => l.startsWith('{')).pop();
    const row = line ? JSON.parse(line) : { lab, arm, seed, error: 'exit ' + r.status + ': ' + String(r.stderr || '').split(/\r?\n/).filter(Boolean).slice(-2).join(' | ') };
    console.log(JSON.stringify(row));
    res.push(row);
  }
  if (out) fs.writeFileSync(out, JSON.stringify(res, null, 1));
  return res;
}

if (require.main === module) {
  const a = process.argv.slice(2);
  const opt = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
  if (a[0] === 'all') { all(Number(opt('--seed', 9501)), opt('--out', null)); }
  else one(a[0], a[1], Number(a[2] || 9501)).then(r => console.log(JSON.stringify(r)), e => { console.error(e && e.stack || e); process.exit(1); });
}
module.exports = { LABS, one };
