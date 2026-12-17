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
        if (holderHere(Game)) { bump(ctx, 'dWaitOnHeld'); bump(ctx, 'dWaitOnHeldAfter_' + last); if (Game.state.journey) bump(ctx, 'dWaitOnHeldMidJourney'); }
        else if (Game.state.journey) bump(ctx, 'dWaitMidJourney');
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
