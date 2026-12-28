// food-ledger-obs.js (field lane, read-only observer, outside the repo; copied into a
// snapshot's scripts/). Every kcal into and out of Haven's pantry, attributed to the
// innermost pantry-touching Game function that moved it (self delta, children's moves
// excluded); what lands through stockPantry is named by its source. Villagers' own
// stores by their own verbs. And what hunger did to people, counted per resident-day.
'use strict';
Error.stackTraceLimit = Math.max(Error.stackTraceLimit || 10, 30);
module.exports = function (G, curTask) {
  const warn = (w, e) => console.warn('[food-ledger] ' + w + ': ' + (e && e.message || e));
  const pk = () => { const v = G.state.village || {}; let t = 0; for (const i of (v.pantry || [])) t += (i.kcalEach || 0) * (i.units || 1); return t; };
  const L = { in: {}, out: {}, residual: 0, own: { in: {}, out: {} }, capDay: null, capKcal: null, days: [], hunger: {}, people: { left: [], died: [] } };
  const add = (o, k, n) => { o[k] = (o[k] || 0) + n; };
  const READERS = /^(pantryKcal|pantryCapKcal|pantryPreservedKcal|pantryNights|havenTakeWords|havenDaysAfter|pantryTakeNote|wellFedIntake|hardSeasonAhead|havenHungerLevel|havenFoodNeed|ownStoreKcal|ownStore|tableNeed|bearerMealBurn|status|save|load|toJSON)/;
  const stack = [];
  const wrap = (name, fn, kind) => function () {
    const fr = { name, child: 0 }; if (!stack.length) { const l = (new Error().stack || '').split('\n').slice(2).map(s => s.trim()).filter(s => !/food-ledger-obs|goals-probe|sim-harness|Object\.w /.test(s)); fr.caller = (l[0] || '?').replace(/^at /, '').replace(/\(.*[\\/]/, '(').slice(0, 60); } stack.push(fr);
    const b = pk();
    let r;
    try { r = fn.apply(this, arguments); }
    finally {
      stack.pop();
      const via = stack.length ? name + '<-' + stack[stack.length - 1].name : name + '<-' + fr.caller;
      const d = pk() - b, self = d - fr.child;
      if (stack.length) stack[stack.length - 1].child += d;
      if (kind === 'stock') { if (d) add(L.in, 'stock:' + String(arguments[1] || '?') + (stack.length ? '<-' + stack[stack.length - 1].name : '<-' + fr.caller), d); }
      else if (self > 0) add(L.in, 'direct:' + via, self);
      else if (self < 0) add(L.out, via, -self);
    }
    return r;
  };
  let n = 0;
  for (const k of Object.keys(G)) {
    const f = G[k];
    if (typeof f !== 'function' || READERS.test(k)) continue;
    let src = ''; try { src = Function.prototype.toString.call(f); } catch (e) { continue; }
    if (k !== 'stockPantry' && !/pantry/.test(src)) continue;
    G[k] = wrap(k, f, k === 'stockPantry' ? 'stock' : null); n++;
  }
  // villagers' own stores, by their own verbs
  for (const [k, sign] of [['ownStoreAdd', 1], ['ownStoreDraw', -1], ['ownStoreRot', -1], ['ownStoreOnLeave', -1], ['ownStoreTake', -1]]) {
    const f = G[k]; if (typeof f !== 'function') continue;
    G[k] = function (vid) {
      const b = G.ownStoreKcal ? G.ownStoreKcal(vid) : 0; const r = f.apply(this, arguments);
      const d = (G.ownStoreKcal ? G.ownStoreKcal(vid) : 0) - b;
      if (d > 0) add(L.own.in, k + (k === 'ownStoreAdd' ? ':' + String((arguments[2] && (arguments[2].kind || arguments[2].name)) || arguments[2] || '?') : ''), d); else if (d < 0) add(L.own.out, k, -d);
      return r;
    };
  }
  // what hunger did to people
  const H = L.hunger;
  const hs = G.hurtFromStarvation;
  if (hs) G.hurtFromStarvation = function (vid, dmg) { add(H, 'hurtFromStarvation', 1); return hs.apply(this, arguments); };
  const sg = G.settleGifts;
  if (sg) G.settleGifts = function (who, ate, need) { if (who !== 'player' && ate < need) add(H, 'settleGiftsHungry', 1); return sg.apply(this, arguments); };
  const hst = G.hungerShareTick;
  if (hst) G.hungerShareTick = function () { const r = hst.apply(this, arguments); if (r && r.level > 0) { add(H, 'hungerShareLevel' + r.level, 1); add(H, 'hungerShareToPantry', r.toPantry || 0); } return r; };
  let prevRoster = null, last = pk(), lastHunger = {}; const start = pk();
  return {
    wrapped: n,
    day() {
      try {
        const v = G.state.village || {}, day = G.state.scholar.day, now = pk();
        const cap = G.pantryCapKcal ? G.pantryCapKcal() : null;
        if (L.capDay == null && cap && now >= 0.95 * cap) { L.capDay = day; L.capKcal = Math.round(cap); }
        L.days.push([day, Math.round(now), cap ? Math.round(cap) : null]);
        const roster = (v.roster || []).filter(id => id !== G.villagerId);
        for (const id of roster) {
          const nn = G.npcNeeds(id) || {}, h = nn.hunger || 0;
          add(H, 'residentDays', 1);
          if (h > 70) add(H, 'hungerOver70', 1);
          if (h >= 80) add(H, 'hungerAtLeast80_versRefused', 1);
          lastHunger[id] = h;
          try { const m = G.npcMood && G.npcMood(id); if (m === 'hungry') add(H, 'moodHungry', 1); } catch (e) { warn('mood', e); }
        }
        if ((v.hungryDays || 0) > 0) add(H, 'havenEmptyNights', 1);
        if (prevRoster) for (const id of prevRoster) if (!roster.includes(id)) {
          const p = G.getPerson ? G.getPerson(id) : null;
          (p && p.dead ? L.people.died : L.people.left).push({ id, day, hungerLastSeen: lastHunger[id] || 0, why: p && (p.leftWhy || p.deathCause || p.causeOfDeath) || null });
        }
        prevRoster = roster;
        last = now;
      } catch (e) { warn('day', e); }
    },
    out() {
      const r = x => Object.fromEntries(Object.entries(x).map(([k, n]) => [k, Math.round(n)]).sort((a, b) => b[1] - a[1]));
      const sumv = o => Object.values(o).reduce((a, b) => a + b, 0); return { wrapped: n, startPantry: Math.round(start), residual: Math.round(pk() - start - sumv(L.in) + sumv(L.out)), in: r(L.in), out: r(L.out), own: { in: r(L.own.in), out: r(L.own.out) }, capDay: L.capDay, capKcal: L.capKcal, endPantry: Math.round(pk()), hunger: r(L.hunger), people: L.people, days: L.days };
    },
  };
};
