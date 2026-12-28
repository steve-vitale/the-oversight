// surplus-obs.js (field lane, read-only, outside the repo): what Haven's food surplus is spent on
// and what it buys. Wraps candidate sinks (count, pantry and pack kcal moved) and samples each day
// the gates a surplus could open (housing room, notability's food term, foodSupports, migrantDrawn,
// tiers, the production throttle). Changes no state.
'use strict';
module.exports = function (G) {
  const warn = (w, e) => console.warn('[surplus-obs] ' + w + ': ' + (e && e.message || e));
  const pantry = () => { try { return G.pantryKcalLive(G.state.village) || 0; } catch (e) { warn('pantry', e); return 0; } };
  const pack = () => { try { return (G.state.scholar.inventory || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0); } catch (e) { warn('pack', e); return 0; } };
  const calls = {};
  let depth = 0;
  const NAMES = ['fedVillage', 'applicantDeed', 'proposeAlliance', 'hostFeast', 'feastBundleBuyOut', 'buildShelter', 'expandStorage', 'havenTierUp',
    'villageDeal', 'answerBeg', 'answerAidBeg', 'aidVillage', 'giveFood', 'answerSystemFavor', 'visitorInteract', 'payTribute', 'tendLink', 'answerAccord',
    'answerPetition', 'acceptApplication', 'considerStrangers', 'raidCheck', 'raidPillage', 'villageCardAction', 'answerStageChoice', 'winPlanBondsTick',
    '_wfPay', '_triageRun', 'linkTick', 'answerGlobalChoice', 'shelterSortie', 'tributeWeekPay', 'answerTributeWeek', 'expeditionLaunch', 'sendExpedition',
    'activateAbility', 'useAbility', 'npcUseAbility', 'prodThrottleAltTask', 'villageFeedTick'];
  const fed = {};
  const fi = G.feedIt;
  if (fi) G.feedIt = function (who, tid) { const r = fi.apply(this, arguments); try { const k = (who === 'player' || who === G.villagerId ? 'player' : 'resident') + ':' + (r && r.ok ? (r.from || '?') + ':' + ((r.target || {}).kind || '?') : 'no:' + (r && r.reason)); const c = fed[k] || (fed[k] = { n: 0, kcal: 0 }); c.n++; c.kcal += (r && r.ok && r.kcal) || 0; } catch (e) { warn('feedIt', e); } return r; };
  for (const nm of NAMES) {
    const f = G[nm];
    if (typeof f !== 'function') continue;
    G[nm] = function () {
      const top = depth === 0; depth++;
      const p0 = top ? pantry() : 0, k0 = top ? pack() : 0;
      let r;
      try { r = f.apply(this, arguments); } finally {
        depth--;
        try {
          let key = nm;
          if (nm === 'applicantDeed') key += ':' + arguments[1];
          if (nm === 'villageCardAction' || nm === 'answerStageChoice' || nm === 'answerPetition') key += ':' + String(arguments[1]).slice(0, 24);
          if (nm === 'activateAbility' || nm === 'useAbility') key += ':' + String(arguments[0]).slice(0, 30);
          const c = calls[key] || (calls[key] = { n: 0, ok: 0, pantry: 0, pack: 0, arg: 0, moved: 0 });
          c.n++;
          if (r && r !== false && !(r && r.ok === false)) c.ok++;
          if (top) { c.pantry += pantry() - p0; c.pack += pack() - k0; }
          if (nm === 'fedVillage' || nm === 'aidVillage') c.arg += +arguments[1] || 0;
          if (nm === 'applicantDeed' && typeof r === 'number') c.moved += r;
        } catch (e) { warn('count ' + nm, e); }
      }
      return r;
    };
  }
  let refused = { n: 0, kcal: 0 };
  const pa = G.pantryAdd;
  if (pa) G.pantryAdd = function (item) { const r = pa.apply(this, arguments); try { if (r === false) { refused.n++; refused.kcal += (item.kcalEach || 0) * (item.units || 1); } } catch (e) { warn('refused', e); } return r; };
  const days = [];
  let prev = null;
  const joins = {}, leaves = {};
  function day() {
    try {
      const v = G.state.village || {}, d = (G.state.scholar || {}).day || 0;
      const live = (v.roster || []).filter(id => { try { const p = G.getPerson(id); return p && !p.dead; } catch (e) { return false; } });
      const set = new Set(live);
      if (prev) {
        for (const id of live) if (!prev.has(id)) { const k = String(id).replace(/[_-]?[a-z0-9]*\d[a-z0-9]*.*$/i, '') || 'other'; joins[k] = (joins[k] || 0) + 1; }
        for (const id of prev) if (!set.has(id)) leaves.n = (leaves.n || 0) + 1;
      }
      prev = set;
      const row = { d, pantry: Math.round(pantry()), cap: G.pantryCapKcal ? G.pantryCapKcal() : null, people: live.length };
      try { const g = G.growthStatus(); row.housing = g.housing; row.room = g.room; row.foodOk = !!g.foodOk; row.storeNights = g.food && g.food.storeNights; row.dailyOk = !!(g.food && g.food.dailyOk); row.hard = !!(g.food && g.food.hardSeason); row.reserveNights = g.food && g.food.reserveNights; row.notab = g.notability; } catch (e) { warn('growth', e); }
      try { row.tier = G.havenTier(); const s = G.havenStores(); row.wood = s.wood; row.stone = s.stone; row.preserved = s.preserved; } catch (e) { warn('tier', e); }
      try { row.drawn = G.migrantDrawn().length; } catch (e) { warn('drawn', e); }
      try { row.throttle = !!G.prodThrottleEngaged(); } catch (e) { warn('throttle', e); }
      try { row.freshDays = Math.round(G.pantryFreshDays() * 10) / 10; } catch (e) { warn('fresh', e); }
      try { const m = G.mshipState(); row.apps = (m.applications || []).length; row.arrivals = (m.arrivals || []).length; } catch (e) { warn('mship', e); }
      try { row.visitors = (v.visitors || []).length; row.cachedPantry = Math.round(v.pantryKcal || 0); } catch (e) { warn('visitors', e); }
      try { const gate = {}; let elig = 0; for (const id of live) { if (id === G.villagerId) continue; const g = G.feedGate(id); const k = g.ok ? 'ok:' + g.from : g.reason; gate[k] = (gate[k] || 0) + 1; if (g.ok && (G.feedOptions(id) || []).some(o => o.kcal <= g.room)) elig++; } row.feedGate = gate; row.feedEligible = elig; row.headroom = Math.round(G.feedHeadroomKcal()); } catch (e) { warn('feedgate', e); }
      days.push(row);
    } catch (e) { warn('day', e); }
  }
  return { day, out: () => {
    let pd = null; try { const P = (G.state.village || {})._plentyDepri; if (P) { pd = { days: 0, depri: 0, kcal: 0 }; for (const k in P.days) { pd.days++; pd.depri += P.days[k].depri || 0; pd.kcal += P.days[k].kcal || 0; } } } catch (e) { warn('depri', e); }
    return { calls, refused, days, joins, leaves, plentyDepri: pd, fed };
  } };
};
