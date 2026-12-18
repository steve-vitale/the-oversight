// depth-hook.js: the depth audit's extra observer, layered on fun-probe
// (scripts/dprobe.js = fun-probe.js + this). It reads and wraps; it never
// draws randomness and never writes Game.state.
//   food    pantry kcal gained, split by who was acting: inside a policy press
//           and outside the day's advance = the player; inside sleep /
//           endDay / worldTick or outside the policy = Haven's people and
//           the world (assignments the player set resolve here)
//   daily   wave, pantry, roster, rationing, Haven water, bearer bars
//   kills   recordWaveKill by killer: the bearer or a villager, by wave, by via
//   fights  turn-based fights the bearer was in: wave, allies, HP lost,
//           result, the bearer's death
'use strict';
function depthObserve(G, F) {
  const D = { food: { player: 0, world: 0, bySrc: {}, byFn: {} }, daily: [], kills: [], fights: [], relief: {}, warn: 0 };
  const day = () => ((G.state || {}).scholar || {}).day || 0;
  const pk = () => { try { return G.pantryKcal ? G.pantryKcal() : 0; } catch (e) { D.warn++; return 0; } };
  let tick = 0, depth = 0;
  for (const fn of ['sleep', 'endDay', 'worldTick', 'advancePart', 'resolveAssignments', 'npcNodeTravel']) {
    const o = G[fn]; if (typeof o !== 'function') continue;
    G[fn] = function () { tick++; try { return o.apply(this, arguments); } finally { tick--; } };
  }
  const caller = () => String(new Error().stack).split('\n').slice(3, 16).map(l => { const m = l.match(/at (?:Object\.|Game\.|G\.|async )?(?:<computed> )?([\w$.<>]+)/); return m ? m[1].replace(/^Game\./, '') : '?'; }).filter(n => !/^(apply|call|wrapped|o|Object|w|<computed>|\?|new|Promise|runNextTicks|process)$/.test(n)).slice(0, 6).join('<');
  for (const fn of ['stockPantry', 'pantryAdd', 'depositPantryPieces', 'stockSurplus', 'pantryTakeIn', 'putAwayFinished']) {
    const o = G[fn]; if (typeof o !== 'function') continue;
    G[fn] = function () {
      if (depth > 0) return o.apply(this, arguments);
      depth++; const b = pk(); let r;
      try { r = o.apply(this, arguments); } finally { depth--; }
      try {
        const g = pk() - b;
        if (g > 0) {
          const who = (F.inPolicy > 0 && tick === 0) ? 'player' : 'world';
          D.food[who] += g;
          const src = fn === 'stockPantry' ? String(arguments[1] || '?').replace(/\d+/g, '#').slice(0, 32) : fn;
          const k = who + '|' + src; D.food.bySrc[k] = (D.food.bySrc[k] || 0) + g;
          const c = who + '|' + caller(); D.food.byFn[c] = (D.food.byFn[c] || 0) + g;
        }
      } catch (e) { D.warn++; }
      return r;
    };
  }
  const rwk = G.recordWaveKill;
  if (typeof rwk === 'function') G.recordWaveKill = function (mid, killer, via) {
    try { const md = (G.data.monsters || []).find(m => m.id === mid) || {}; D.kills.push([day(), md.wave || 0, killer === (G.villagerId || ((G.state || {}).scholar || {}).villagerId) ? 'bearer' : 'villager', String(via || '?')]); } catch (e) { D.warn++; }
    return rwk.apply(this, arguments);
  };
  const ar = G.answerRelief;
  if (typeof ar === 'function') G.answerRelief = function (opt) { D.relief[opt] = (D.relief[opt] || 0) + 1; return ar.apply(this, arguments); };
  let cur = null;
  const tele = G.tele;
  G.tele = function (type, data) {
    const r = tele.apply(this, arguments);
    try {
      if (type === 'combat_start') {
        const f = G.tbfight || {}; const fs = f.fighters || [];
        const md = (G.data.monsters || []).find(m => m.id === (data && data.vs)) || {};
        cur = { d: day(), mid: data && data.vs, wave: (data && data.wave) || md.wave || 0, allies: fs.filter(x => x.key !== 'p' && x.kind !== 'monster' && x.kind !== 'hostile' && x.alive).length, hp0: (G.state.scholar || {}).health || 0, bearer: G.villagerId };
      } else if (type === 'combat_end' && cur) {
        const s = G.state.scholar || {};
        cur.lost = Math.max(0, cur.hp0 - (s.health || 0)); cur.result = data && data.result; cur.died = (G.villagerId !== cur.bearer || (s.health || 0) <= 0 || !!G.over) ? 1 : 0;
        delete cur.bearer; D.fights.push(cur); cur = null;
      }
    } catch (e) { D.warn++; }
    return r;
  };
  return {
    D,
    sample() {
      try {
        const S = G.state || {}, s = S.scholar || {}, v = S.village || {};
        const roster = (v.roster || []).filter(id => { const p = G.getPerson && G.getPerson(id); return p && !p.dead; }).length;
        const w = v.water || {};
        let cap = null; try { cap = G.waterCapL ? G.waterCapL() : null; } catch (e) { D.warn++; }
        let wave = null; try { wave = G.unlockedWave(); } catch (e) { D.warn++; }
        D.daily.push({ d: s.day, wave, pantry: Math.round(pk()), roster, ration: !!(v.rationing && v.rationing.until >= s.day), wClean: Math.round(w.clean || 0), wDirty: Math.round(w.dirty || 0), wCap: cap, kcal: Math.round(s.kcal || 0), hyd: Math.round(s.hydration || 0), hp: Math.round(s.health || 0), atHaven: (() => { try { return !!G.playerAtHaven(); } catch (e) { return null; } })(), foodP: Math.round(D.food.player), foodW: Math.round(D.food.world), bearer: G.villagerId });
      } catch (e) { D.warn++; }
    },
    finish() {
      D.food.player = Math.round(D.food.player); D.food.world = Math.round(D.food.world);
      for (const o of [D.food.bySrc, D.food.byFn]) for (const k of Object.keys(o)) o[k] = Math.round(o[k]);
      return { depth: D };
    },
  };
}
module.exports = { depthObserve };
