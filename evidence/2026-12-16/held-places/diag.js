// Held places, round 4 diagnosis (ledger C10): where does the play loop's
// cost on held ground come from? Counts, per run, with held ground on and
// off (HELD_OFF=1), the same seeds otherwise:
// - the roaming world: wanderers alive at each day's end (holders excluded),
//   to test whether held ground adds monsters or pushes them about;
// - the bearer's meetings: on held ground (a holder here) or with a wanderer,
//   and what the bot pressed there (standoffStrike, standoffWalkOut,
//   standoffMove, heldAct), and whether it ended in a fight;
// - the fights: started against a holder or a wanderer, and how each ended;
// - villagers meeting monsters (resolveWildMonsterEncounter): holder or not.
// Env: SEEDS, DAYS, POLICIES (default playloop), OUT. Raw output goes to OUT
// on scratch; only a summary is committed.
const path = require('path');
const fs = require('fs');
const R = path.join(__dirname, '..', '..', '..', 'scripts') + '/';
const { runComparison } = require(R + 'sweep-compare.js');
const { playloop } = require(R + 'policies/playloop.js');
const { capable } = require(R + 'policies/capable.js');
const off = process.env.HELD_OFF === '1';
const ctxOf = {};
const bump = (ctx, k, n) => { ctx[k] = (ctx[k] || 0) + (n == null ? 1 : n); };

function holderHere(Game) {
  try {
    const p = Game.heldPlaceAt && Game.heldPlaceAt(Game.map.px, Game.map.py);
    if (!p || p.cleared) return null;
    return Game.worldMonsters().find(m => m && m.holds === p.id) || null;
  } catch (e) { console.warn('[diag] holderHere', e); return null; }
}

function instrument(Game, ctx) {
  const wrap = (name, fn) => { const o = Game[name]; if (typeof o === 'function') Game[name] = function () { return fn.call(this, o, arguments); }; };
  // A meeting: the standoff shown on a new (day, part, tile).
  let lastMeet = '';
  wrap('standoffRead', function (o, a) {
    const r = o.apply(this, a);
    try {
      if (r && r.shown !== false && !Game.inCombat()) {
        const s = Game.state.scholar || {};
        const key = s.day + ':' + (Game.dayPart || 0) + ':' + Game.map.px + ',' + Game.map.py;
        if (key !== lastMeet) { lastMeet = key; bump(ctx, holderHere(Game) ? 'dMeetHeld' : 'dMeetWild'); }
      }
    } catch (e) { console.warn('[diag] read', e); }
    return r;
  });
  for (const name of ['standoffStrike', 'standoffWalkOut', 'standoffMove']) {
    wrap(name, function (o, a) {
      const where = holderHere(Game) ? 'Held' : 'Wild';
      bump(ctx, 'd' + name + where);
      const r = o.apply(this, a);
      try { if (Game.inCombat()) bump(ctx, 'd' + name + where + 'Fight'); } catch (e) { console.warn('[diag] press', e); }
      return r;
    });
  }
  wrap('heldAct', function (o, a) {
    bump(ctx, 'dHeldAct_' + a[1]);
    const r = o.apply(this, a);
    try { if (Game.inCombat()) bump(ctx, 'dHeldAct_' + a[1] + 'Fight'); } catch (e) { console.warn('[diag] heldAct', e); }
    return r;
  });
  // Which press a fight started inside (the bot's choice, or a walk).
  let via = 'other', last = 'none';
  for (const name of ['journeyWalk', 'journeyStart', 'areaDo', 'fieldDo', 'landmarkAct', 'placeSkillDo', 'contestChoose', 'clearBlockage', 'standoffStrike', 'standoffWalkOut', 'standoffMove', 'heldAct', 'endDay', 'sleep', 'counterDo', 'gardenDo']) {
    const o = Game[name];
    if (typeof o !== 'function') continue;
    Game[name] = function () { const prev = via; if (via === 'other') { via = name; last = name; } try { return o.apply(this, arguments); } finally { via = prev; } };
  }
  // The harness's wait between the bot's turns: where does it find the
  // bearer, and after which press?
  const da = Game.doAction;
  if (typeof da === 'function') Game.doAction = function (act) {
    if (act === 'wait' && via === 'other') {
      try {
        if (holderHere(Game)) { bump(ctx, 'dWaitOnHeld'); bump(ctx, 'dWaitOnHeldAfter_' + last); bump(ctx, 'dWaitOnHeldWhy_' + String(ctx.plLastStop || 'none').replace(/\W/g, '_')); if (Game.state.journey) bump(ctx, 'dWaitOnHeldMidJourney'); }
        else if (Game.state.journey) { bump(ctx, 'dWaitMidJourney'); bump(ctx, 'dWaitMidWhy_' + String(ctx.plLastStop || 'none').replace(/\W/g, '_')); }
      } catch (e) { console.warn('[diag] wait', e); }
    }
    return da.apply(this, arguments);
  };
  // Fights: against whom, and how they ended.
  let foe = null;
  wrap('startCombat', function (o, a) {
    let m = null;
    try { m = Game.playerMonster && Game.playerMonster(); } catch (e) { console.warn('[diag] pm', e); }
    const kind = m && m.holds ? 'Held' : 'Wild';
    const r = o.apply(this, a);
    try { if (Game.inCombat()) { foe = kind; bump(ctx, 'dFight' + kind); bump(ctx, 'dFight' + kind + 'Via_' + via); } } catch (e) { console.warn('[diag] start', e); }
    return r;
  });
  wrap('tbEnd', function (o, a) {
    try { if (foe) bump(ctx, 'dFight' + foe + '_' + String(a[0] || 'none')); } catch (e) { console.warn('[diag] end', e); }
    foe = null;
    return o.apply(this, a);
  });
  wrap('resolveWildMonsterEncounter', function (o, a) {
    const m = a[1];
    bump(ctx, m && m.holds ? 'dVillMeetHeld' : 'dVillMeetWild');
    return o.apply(this, a);
  });
  // ---- Round 5: where the food goes (a kcal ledger) ----
  // Every traced call keeps its own change to the pantry (P) and to the
  // bearer's pack (Q), net of the traced calls inside it, so nothing is
  // counted twice: dFPin_<key>/dFPout_<key>, dFQin_<key>/dFQout_<key>.
  // Top-level frames (the policy's hooks, the harness's waits, the night)
  // also sum to dFPtop/dFQtop, to check against the run's start and end.
  const pantryNow = () => { try { return Game.pantryKcal ? Game.pantryKcal() : 0; } catch (e) { console.warn('[diag] pantry', e); return 0; } };
  const packNow = () => { let t = 0; try { for (const i of ((Game.state.scholar || {}).inventory || [])) t += (i.kcalEach || 0) * (i.units == null ? 1 : i.units); } catch (e) { console.warn('[diag] pack', e); } return t; };
  // Game time in ticks (128 to a day-part): dT_<key> is the time each
  // traced call took itself, net of traced calls inside it.
  const tickNow = () => { try { return Game._absTick ? Game._absTick() : 0; } catch (e) { console.warn('[diag] tick', e); return 0; } };
  const stack = [];
  const SPLIT = /(^|>)(endDay|sleep|villageEats|villageLives|villageMeal|villagerMealDay|tickAction|counterDo)$/;
  const frame = (k, run) => {
    const f = { k, p0: pantryNow(), q0: packNow(), t0: tickNow(), ct: 0, cp: 0, cq: 0, split: !stack.length || SPLIT.test(k) };
    stack.push(f);
    try { return run(); } finally {
      stack.pop();
      const dp = pantryNow() - f.p0, dq = packNow() - f.q0, sp = dp - f.cp, sq = dq - f.cq;
      const dt = tickNow() - f.t0, st = dt - f.ct;
      if (st > 0) bump(ctx, 'dT_' + k, st);
      if (sp) bump(ctx, (sp > 0 ? 'dFPin_' : 'dFPout_') + k, Math.round(Math.abs(sp)));
      if (sq) bump(ctx, (sq > 0 ? 'dFQin_' : 'dFQout_') + k, Math.round(Math.abs(sq)));
      if (stack.length) { const t = stack[stack.length - 1]; t.cp += dp; t.cq += dq; t.ct += dt; }
      else { bump(ctx, 'dFPtop', Math.round(dp)); bump(ctx, 'dFQtop', Math.round(dq)); }
    }
  };
  ctx.dFtrace = frame;
  const traced = (name, keyOf) => wrap(name, function (o, a) { const self = this; let k = name; try { k = keyOf ? keyOf(a) : name; } catch (e) { console.warn('[diag] key', e); } return frame(k, () => o.apply(self, a)); });
  traced('resolveOneAssignment', a => 'task_' + ((a[1] && a[1].task) || 'none'));
  traced('pantryDraw', () => 'draw@' + (stack.length ? stack[stack.length - 1].k : 'top'));
  for (const name of ['sweepSpoiled', 'hungerShareTick', 'theftNoticeSweep', 'raidPillage', 'raidVillage', 'journeyWalk', 'journeyLeg', 'journeyStart',
    'standoffStrike', 'standoffWalkOut', 'standoffMove', 'startCombat', 'tbEnd', 'fieldDo', 'areaDo', 'placeSkillDo', 'landmarkAct', 'gardenDo', 'counterDo', 'sleep', 'endDay', 'contestChoose', 'clearBlockage'])
    traced(name);
  traced('heldAct', a => 'heldAct_' + a[1]);
  // Every other Game method called straight from a top-level frame (a
  // harness wait, the policy's hook) or from a frame SPLIT names (the
  // night, the village's meals and work, time passing) is its own frame:
  // endDay>villageMeal, pol_upkeep>journeyStart, ...
  const own = new Set(['pantryKcal', 'pantryDraw', 'say', 'tele', 'status', 'log', 'inCombat', 'worldMonsters', 'standoffRead', 'heldPlaceAt', 'doAction']);
  for (const name of Object.keys(Game)) {
    const dsc = Object.getOwnPropertyDescriptor(Game, name);
    if (!dsc || typeof dsc.value !== 'function' || own.has(name) || /^_/.test(name)) continue;
    const o = dsc.value;
    if (o.__dFtraced) continue;
    const w = function () { const self = this, a = arguments; const t = stack[stack.length - 1]; return t && t.split ? frame(t.k + '>' + name, () => o.apply(self, a)) : o.apply(self, a); };
    w.__dFtraced = true;
    try { Game[name] = w; } catch (e) { console.warn('[diag] wrap ' + name, e); }
  }
  const da0 = Game.doAction;
  if (typeof da0 === 'function') Game.doAction = function (act) { const self = this, a = arguments; return frame('do_' + act, () => da0.apply(self, a)); };
  // The village's own production (villagerMealDay's figure, before meals).
  wrap('villagerDayProduction', function (o, a) {
    const r = o.apply(this, a);
    try { if (typeof r === 'number' && isFinite(r)) { bump(ctx, 'dProdSum', Math.round(r)); bump(ctx, 'dProdCalls'); } } catch (e) { console.warn('[diag] prod', e); }
    return r;
  });
  ctx.dFPstart = Math.round(pantryNow()); ctx.dFQstart = Math.round(packNow());
  wrap('endDay', function (o, a) {
    try {
      const s = Game.state.scholar || {}, pk = pantryNow();
      bump(ctx, 'dPantrySum', Math.round(pk)); bump(ctx, 'dPantryDays');
      // TRACE_FROM=<day>, TRACE_OUT=<file>: each night from that day, the pantry and what
      // moved it since the last night (largest ledger changes).
      if (process.env.TRACE_FROM && (s.day || 0) >= Number(process.env.TRACE_FROM)) {
        const prev = ctx._dTracePrev || {}, now = {};
        for (const [k, x] of Object.entries(ctx)) if (/^dF[PQ](in|out)_/.test(k)) now[k] = x;
        const moved = Object.keys(now).map(k => [k, now[k] - (prev[k] || 0)]).filter(([, x]) => x).sort((a, b) => b[1] - a[1]).slice(0, 6);
        const v = Game.state.village || {};
        fs.appendFileSync(process.env.TRACE_OUT || "trace.txt", `[trace] day ${s.day} part ${Game.dayPart || 0} pantry ${Math.round(pk)} hungryDays ${v.hungryDays || 0} roster ${(v.roster || []).length} scatter ${JSON.stringify(Game.state.scatter ? { day: Game.state.scatter.day, adopted: Game.state.scatter.adoptedDay } : null)} at ${Game.map.px},${Game.map.py} ${moved.map(([k, x]) => k.replace(/^dF/, '') + '=' + Math.round(x)).join(' ')}\n`);
        ctx._dTracePrev = now;
      }
      bump(ctx, 'dPackSum', Math.round(packNow()));
      const d = s.day || 0;
      if (d === 15 || d === 30 || d === 45) ctx['dPantryD' + d] = Math.round(pk);
      if (d % 5 === 0 && ctx['dPantryG' + d] == null) ctx['dPantryG' + d] = Math.round(pk);
      // Which press the night fell inside (time the bot's day spent).
      const at = stack.slice(0, 2).map(f => f.k).join('>') || 'none';
      bump(ctx, 'dNightIn_' + at.replace(/[^\w>@]/g, '_'));
      const out = !!Game.state.journey || (Game.map && !(Game.isSafeTile && Game.isSafeTile(Game.map.px, Game.map.py)));
      bump(ctx, out ? 'dNightsOut' : 'dNightsHome');
      const v = Game.state.village || {};
      const live = (v.roster || []).filter(id => { try { const p = Game.getPerson ? Game.getPerson(id) : null; return !(p && p.dead); } catch (e) { return true; } });
      bump(ctx, 'dResidentDays', live.length);
      for (const id of live) bump(ctx, 'dVillHealthSum', Math.round((v.health && v.health[id] != null) ? v.health[id] : 100));
      for (const id of live) bump(ctx, 'dVillTrustSum', Math.round((v.trust && v.trust[id] != null) ? v.trust[id] : 10));
    } catch (e) { console.warn('[diag] pantry day', e); }
    return o.apply(this, a);
  });
  // The roaming world at each day's end.
  wrap('endDay', function (o, a) {
    try {
      const all = Game.worldMonsters() || [];
      bump(ctx, 'dRoamSum', all.filter(m => m && !m.holds).length);
      bump(ctx, 'dHolderLiveSum', all.filter(m => m && m.holds).length);
      bump(ctx, 'dDays');
    } catch (e) { console.warn('[diag] roam', e); }
    return o.apply(this, a);
  });
}

for (const [id, pol] of [['playloop', playloop], ['capable', capable]]) {
  // The policy's own hooks are top-level frames of the food ledger.
  for (const h of ['upkeep', 'fight', 'contest']) {
    const f0 = pol[h];
    if (typeof f0 === 'function') pol[h] = function (Game, ctx) { const self = this, a = arguments; return ctx && ctx.dFtrace ? ctx.dFtrace('pol_' + h, () => f0.apply(self, a)) : f0.apply(self, a); };
  }
  const s0 = pol.setup;
  pol.setup = function (Game, ctx) {
    ctxOf[id] = ctx;
    if (off && Game.data && Game.data.earlyVariety) delete Game.data.earlyVariety.held;
    instrument(Game, ctx);
    return s0 ? s0.call(this, Game, ctx) : undefined;
  };
}
(async () => {
  const rep = await runComparison({
    label: 'C10 held places diagnosis' + (off ? ' (off)' : ''),
    seeds: (process.env.SEEDS || '7,42,99,1234').split(',').map(Number),
    policies: (process.env.POLICIES || 'playloop').split(','), days: Number(process.env.DAYS || 60),
    extraMetrics: (Game, result) => {
      const v = Game.state.village || {};
      const pk = (v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0);
      const base = { pantryKcalEnd: Math.round(pk), roster: (v.roster || []).length };
      try { const re = Game.state.runEnd; if (re) base['dEnd_' + String(re.why || re.reason || 'x').replace(/\W/g, '')] = 1; } catch (e) { console.warn('[diag] runEnd', e); }
      try { let q = 0; for (const i of ((Game.state.scholar || {}).inventory || [])) q += (i.kcalEach || 0) * (i.units == null ? 1 : i.units); base.dPackEnd = Math.round(q); } catch (e) { console.warn('[diag] pack end', e); }
      const ctx = ctxOf[result && result.policyId];
      if (ctx) {
        for (const [k, x] of Object.entries(ctx)) if (/^(d[A-Za-z]|pl[A-Z]|cap[A-Z])/.test(k) && typeof x === 'number') base[k] = x;
        if (ctx.dDays) { base.dRoamPerDay = +(ctx.dRoamSum / ctx.dDays).toFixed(2); base.dHolderLivePerDay = +((ctx.dHolderLiveSum || 0) / ctx.dDays).toFixed(2); }
      }
      return base;
    },
  });
  if (process.env.OUT) { fs.writeFileSync(process.env.OUT, JSON.stringify(rep, null, 1)); console.log('wrote', process.env.OUT); }
})().catch(e => { console.error(e); process.exit(1); });
