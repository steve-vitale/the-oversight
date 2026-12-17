#!/usr/bin/env node
// forage-raid-probe.js: why did villagers' foraging per trip-day fall when
// Haven raids became rare? (coordinator 2026-12-16: "Raids shouldn't change
// foraging. Find why.") One seeded run per process (one harness per
// process, AGENTS.md); forage-raid-measure.js runs the panel at two raid
// scales on the same seeds.
//
// Reads every villager forage trip as it comes home (game.js npcNodeTravel
// -> placeLoreVillagerHaul, the same hook the goals probe counts): the haul,
// the planned trip length the goals probe divides by, the parts it really
// lasted (a hurt forager comes home early), the ground (terrain, how
// picked-over), and who went. Once a day: living people, foragers out,
// pantry, raids so far.
//
// Env: SEED, POLICY (capable), DAYS (90), HAVEN_RAID_SCALE (else the
// shipped scale), FORCE_SCATTER_DAY (a rout stood in that day), OUT (else
// stdout).
'use strict';
const fs = require('fs');
const path = require('path');
const { loadGame, setupGame, quietLog, runDays } = require('./sim-harness.js');

// What each living person knows on a day: field-track XP, practice in the
// three food duties, plants known, places seen with their own eyes. Home
// villagers' curves are what a far record's people would have lived
// (coordinator 2026-12-16: give adopted people "the field tracks and place
// knowledge their far record implies"); adopted people are marked.
function knowSnap(G, day) {
  const v = G.state.village || {};
  const places = ((v.vbrain || {}).places) || {};
  const people = [];
  for (const id of (v.roster || [])) {
    if (id === G.villagerId || (G.deadMarked && G.deadMarked(id))) continue;
    try {
      const x = (v.npcXp || {})[id] || {};
      const vp = G.vpOf ? G.vpOf(id) : null;
      const pr = (vp && vp.practice) || {};
      const pl = places[id] || {};
      const seen = Object.keys(pl).filter(k => pl[k] && pl[k].src === 'seen' && pl[k].visits > 0).length;
      people.push({ id, adopted: String(id).indexOf('gen_adopt_') === 0, field: x.field || 0, forage: pr.forage || 0, fish: pr.fish || 0, garden: pr.garden || 0, plants: (G.plantsKnownBy ? G.plantsKnownBy(id) : []).length, seen });
    } catch (e) { console.warn('[forage-probe] know', e && e.message); }
  }
  return { day, adoptedFrom: v.adoptedFrom ? v.adoptedFrom.day : null, people };
}

async function probe({ seed, policyName, days }) {
  const pmod = require(path.join(__dirname, 'policies', policyName + '.js'));
  const policy = pmod[policyName] || pmod;
  const { Game: G } = await loadGame({ seed, fullTelemetry: false });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  if (process.env.HAVEN_RAID_SCALE != null && G.data.difficultyCurve) G.data.difficultyCurve.havenRaidRare = Object.assign({}, G.data.difficultyCurve.havenRaidRare || {}, { chanceScale: Number(process.env.HAVEN_RAID_SCALE) });
  const trips = [], daysRec = [], knowledge = [];
  const FORCE = Number(process.env.FORCE_SCATTER_DAY || 0);
  let raids = 0;
  const haul = G.placeLoreVillagerHaul;
  G.placeLoreVillagerHaul = function (vid, away, kcal) {
    try {
      const s = G.state.scholar || {};
      const v = G.state.village || {};
      const parts = (s.day - (away.sinceDay || s.day)) * 4 + ((G.dayPart || 0) - (away.sincePart || 0));
      let terrain = null, stock = null;
      try { const t = G.tileAt(away.nx, away.ny); if (t) { terrain = t.type; stock = t.maxStock > 0 ? +((t.stock || 0) / t.maxStock).toFixed(3) : null; } } catch (e) { console.warn('[forage-probe] tile', e && e.message); }
      const hv = (v.health || {})[vid];
      const hx = v.px != null ? v.px : 4, hy = v.py != null ? v.py : 4;
      trips.push({ day: s.day, vid, kcal: Math.round(kcal) || 0, duration: away.duration || 4, parts, hurt: typeof hv === 'number' && hv <= 7, hp: hv == null ? null : hv, terrain, stock, dist: (away.nx != null ? Math.abs(away.nx - hx) + Math.abs(away.ny - hy) : null), season: v.season || null });
    } catch (e) { console.warn('[forage-probe] trip', e && e.message); }
    return haul.apply(this, arguments);
  };
  // An adoption (scatter.js scatterAsk -> betrayal.js adoptJoinedVillage):
  // what the receiving haven held, what the party carried in, what the new
  // stores read, and how many mouths. Bookkeeping check (coordinator
  // 2026-12-16: "stores and the party's food both counted?").
  const adoptions = [];
  const adopt = G.adoptJoinedVillage;
  G.adoptJoinedVillage = function (opts) {
    const s0 = G.state.scholar || {};
    const ov = (G.state.otherVillages || []).find(x => x && x.id === s0.joinedVillage) || {};
    const before = { day: s0.day, scattered: !!(G.scatterActive && G.scatterActive()), ovPantryKcal: Math.round(ov.pantryKcal || 0), ovPopulation: ov.population | 0, ovFamine: !!ov.famine, ovFocus: (ov.knowledgeProfile || {}).focus || null };
    const r = adopt.apply(this, arguments);
    try {
      if (r) {
        const v = G.state.village || {};
        let pk = 0;
        try { pk = Math.round(G.pantryKcalLive(v)); } catch (e) { console.warn('[forage-probe] adopt pantry', e && e.message); }
        adoptions.push(Object.assign(before, { newPantry: pk, roster: (v.roster || []).length, carried: (v.foldedFrom || {}).people || 0 }));
      }
    } catch (e) { console.warn('[forage-probe] adopt', e && e.message); }
    return r;
  };
  // Where the pantry's food comes from, and what people do, before and after
  // an adoption (coordinator 2026-12-16: once adopted, a neighbour's people
  // must produce for real). Bucket 'home' until an adoption, then 'adopted'.
  const econ = { home: { days: 0, personDays: 0, inflow: {}, picks: {}, away: {} }, adopted: { days: 0, personDays: 0, inflow: {}, picks: {}, away: {}, theirsPicks: {}, theirsPersonDays: 0 } };
  const bucket = () => (G.state.village && G.state.village.adoptedFrom) ? econ.adopted : econ.home;
  const sp = G.stockPantry;
  if (typeof sp === 'function') G.stockPantry = function (kcal, name) {
    const before = this.pantryKcal ? this.pantryKcal() : 0;
    const r = sp.apply(this, arguments);
    try { const got = Math.max(0, (this.pantryKcal ? this.pantryKcal() : 0) - before); const b = bucket(), k = String(name || '?'); b.inflow[k] = (b.inflow[k] || 0) + got; } catch (e) { console.warn('[forage-probe] inflow', e && e.message); }
    return r;
  };
  const raid = G.havenRaidTick;
  G.havenRaidTick = function () { const r = raid.apply(this, arguments); if (r) raids++; return r; };
  const endDay = G.endDay;
  G.endDay = function () {
    const r = endDay.apply(this, arguments);
    try {
      const v = G.state.village || {};
      const ids = (v.roster || []).filter(id => id !== G.villagerId && !(G.deadMarked && G.deadMarked(id)));
      const away = v.away || {};
      const foraging = Object.keys(away).filter(id => away[id] && away[id].purpose === 'forage').length;
      let pantry = 0;
      try { pantry = Math.round(G.pantryKcalLive ? G.pantryKcalLive(v) : 0); } catch (e) { console.warn('[forage-probe] pantry', e && e.message); }
      let wm = 0;
      try { wm = (G.worldMonsters ? G.worldMonsters() : []).filter(m => m && (m.hp || 0) > 0).length; } catch (e) { console.warn('[forage-probe] monsters', e && e.message); }
      const dd = (G.state.scholar || {}).day || 0;
      try {
        const b = bucket(), cm = ((v.vbrain || {}).commit) || {}, aw = v.away || {};
        b.days++;
        for (const id of (v.roster || [])) {
          if (id === G.villagerId || (G.deadMarked && G.deadMarked(id))) continue;
          b.personDays++;
          const c = cm[id], k = c ? (c.dutyTask ? 'duty:' + c.dutyTask : c.kind || '?') : 'none';
          b.picks[k] = (b.picks[k] || 0) + 1;
          if (aw[id]) { const pu = aw[id].purpose || aw[id].why || '?'; b.away[pu] = (b.away[pu] || 0) + 1; }
          if (b === econ.adopted && String(id).indexOf('gen_adopt_') === 0) { b.theirsPersonDays++; b.theirsPicks[k] = (b.theirsPicks[k] || 0) + 1; }
        }
      } catch (e) { console.warn('[forage-probe] census', e && e.message); }
      // FORCE_SCATTER_DAY: a raid's rout stood in on that day (scatter.js
      // scatterHaven), so a panel sees a party on the road on every seed.
      if (FORCE && dd === FORCE && !(G.scatterActive && G.scatterActive()) && !G.over) {
        try { G.scatterHaven('raid', {}); } catch (e) { console.warn('[forage-probe] force scatter', e && e.message); }
      }
      if (dd % 15 === 0 || (v.adoptedFrom && v.adoptedFrom.day === dd - 1)) knowledge.push(knowSnap(G, dd));
      daysRec.push({ day: (G.state.scholar || {}).day, living: ids.length, foraging, pantry, raids, monsters: wm, scattered: !!(G.scatterActive && G.scatterActive()), adopted: !!v.adoptedFrom, hungryStreak: (() => { try { return ((G.progState ? G.progState() : {}) || {}).hungryStreak || 0; } catch (e) { console.warn("[forage-probe] streak", e && e.message); return 0; } })() });
    } catch (e) { console.warn('[forage-probe] day', e && e.message); }
    return r;
  };
  await quietLog(() => runDays(G, policy, { days }));
  // NEIGHBOURS (coordinator 2026-12-17: the far sim lives the same year):
  // after the run, every remaining neighbour is caught up to the last day
  // (catchUpSim; after the run, so the measured run is untouched) and
  // counted: people living of those generated, hunger deaths, stores.
  const neighbours = [];
  try {
    const endD = (G.state.scholar || {}).day || 0;
    for (const ov of (G.state.otherVillages || [])) {
      if (!ov) continue;
      try { if ((ov.day || 0) < endD) G.catchUpSim(ov); } catch (e) { console.warn('[forage-probe] catch up', e && e.message); }
      const ro = Array.isArray(ov.roster) ? ov.roster : [];
      neighbours.push({ id: ov.id, pop: ov.population || 0, generated: ro.length, hunger: ro.filter(p => p && p.alive === false && p.cause === 'hunger').length, pantry: Math.round(ov.pantryKcal || 0), day: ov.day || 0 });
    }
  } catch (e) { console.warn('[forage-probe] neighbours', e && e.message); }
  const runEnd = G.state.runEnd || null;
  return { seed, policy: policyName, scale: process.env.HAVEN_RAID_SCALE || 'shipped', day: (G.state.scholar || {}).day, over: !!G.over, runEnd: runEnd ? runEnd.reason + (runEnd.why ? ':' + runEnd.why : '') : null, raids, trips, days: daysRec, knowledge, adoptions, econ, neighbours, scatter: G.state.scatter ? { day: G.state.scatter.day, adoptedDay: G.state.scatter.adoptedDay || null, ended: G.state.scatter.ended || null, cause: G.state.scatter.cause || null, party: (G.state.scatter.party || []).length, history: G.state.scatter.history || [] } : null };
}

if (require.main === module) {
  const seed = Number(process.env.SEED || 7), days = Number(process.env.DAYS || 90);
  probe({ seed, policyName: process.env.POLICY || 'capable', days })
    .then(out => { const s = JSON.stringify(out); if (process.env.OUT) fs.writeFileSync(process.env.OUT, s); else process.stdout.write(s + '\n'); })
    .catch(e => { console.error(e && e.stack || e); process.exit(1); });
}
module.exports = { probe };
