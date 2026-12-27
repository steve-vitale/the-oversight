#!/usr/bin/env node
'use strict';
// Deed census of Haven's evening (villagers-own-paths in the play loop).
// w10 bisected the play loop's villagers-own-paths drop to the play-loop
// bot answering Haven's evening (evidence/2026-12-17/own-paths-drop). This
// census says what the evening's answers take from villagers' own deeds:
// per villager, the XP they earned by source (the deed or reason that
// _villagerTrackXP was given), what their day was committed to (the
// villager brain's commit), days away, on a Haven duty, sheltered, sick or
// hungry; and per answered ask (and the evening's people and gatherings),
// what the answer changed on the spot: people added to the roster, sent
// away, given a duty, sheltered.
//
//   node scripts/evening-deeds-census.js run --seeds 9117-9148 --days 90 --arms asis,noasks --par 2 --out DIR
//   node scripts/evening-deeds-census.js report DIR
//
// Arms: asis (the bot as built), noasks (PL_ASKS=0: no evening ask
// answered; people and gatherings still played), skip:<kind>+<kind>
// (PL_ASK_SKIP). One harness per child process. The goal seeds
// (5001-5016) and the confirmation seeds (50101-50164) are refused.
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

function armEnv(arm) {
  if (arm === 'asis') return {};
  if (arm === 'noasks') return { PL_ASKS: '0' };
  if (/^skip:/.test(arm)) return { PL_ASK_SKIP: arm.slice(5).split('+').join(',') };
  if (arm === 'refuseapps') return { PL_APPS: 'refuse' };
  if (arm === 'shelter') return { PL_SHELTER: 'player' };
  if (arm === 'shelterold') return { PL_SHELTER: 'old' };
  throw Error('unknown arm ' + arm);
}

async function one(seed, days, arm) {
  Object.assign(process.env, armEnv(arm));
  const { loadGame, setupGame, quietLog, runDays } = require('./sim-harness.js');
  const { playloop } = require('./policies/playloop.js');
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const warn = (w, e) => console.warn('[census] ' + w + ': ' + (e && e.message || e));
  const v0 = () => G.state.village || {};
  const residents = () => (v0().roster || []).filter(id => id && id !== G.villagerId && !((G.vpOf ? G.vpOf(id) : null) || {}).dead);
  const levelsOf = (vid) => { const g = ((v0().npcXp || {})[vid] || {}).granted || {}; let n = 0; for (const x of Object.values(g)) n += typeof x === 'number' ? x : (Array.isArray(x) ? x.length : 1); return n; };
  const ablOf = (vid) => ((v0().npcAbilities || {})[vid] || []).map(a => a && (a.id || a));
  const day = () => (G.state.scholar || {}).day || 0;
  const V = {};
  const vrow = (vid) => (V[vid] = V[vid] || { f: 0, d: 0, xp: {}, ck: {}, asg: {}, away: 0, shel: 0, sick: 0, hung: 0, touched: {}, joined: null });
  const founders = new Set(residents());
  for (const id of founders) vrow(id).f = 1;
  const start = {};
  const asks = {};
  const bumpK = (o, k, n) => { o[k] = (o[k] || 0) + (n == null ? 1 : n); };

  // XP by source, villagers only.
  const vx = G._villagerTrackXP;
  G._villagerTrackXP = function (vid, track, n, why) {
    try { if (vid && vid !== this.villagerId) bumpK(vrow(vid).xp, String(why || '?').replace(/[: ].*$/, ''), n || 0); } catch (e) { warn('xp', e); }
    return vx.apply(this, arguments);
  };
  // How villagers die: the day, the cause and where they stood (inside a
  // muster, a stood-down threat at the treeline, marched with a titan muster).
  const rd = G.registerDeath;
  G.registerDeath = function (o) {
    try {
      const vid = o && o.villagerId;
      if (vid && vid !== this.villagerId && (o.kind === 'villager' || !o.kind)) {
        const v = v0();
        let threat = null; try { threat = this.shelterThreatNearHaven ? this.shelterThreatNearHaven(3) : null; } catch (e) { warn('threat', e); }
        vrow(vid).death = { day: day(), cause: String(o.cause || '?').slice(0, 40), sheltered: !!(v.sheltered || {})[vid], mustered: !!v.shelterMustered,
          threat: !!threat, stoodDown: !!(threat && threat.monster && threat.monster.shelterStoodDown), titan: !!(v.titanCommitted || {})[vid], away: !!(v.away || {})[vid] };
      }
    } catch (e) { warn('death', e); }
    return rd.apply(this, arguments);
  };
  // What an answer changes on the spot.
  const snap = () => {
    const v = v0();
    return {
      roster: new Set(residents()), away: new Set(Object.keys(v.away || {})),
      asg: Object.assign({}, ...Object.entries(v.assignments || {}).map(([k, a]) => ({ [k]: (a && a.task) || '' }))),
      shel: new Set(Object.keys(v.sheltered || {}).filter(k => v.sheltered[k])),
      kcal: G.pantryKcal ? G.pantryKcal() : 0,
    };
  };
  const diff = (kind, choice, a, b) => {
    const r = asks[kind] = asks[kind] || { n: 0, choices: {}, joined: 0, sentAway: 0, duty: 0, sheltered: 0, left: 0, kcal: 0, kcalBy: {} };
    r.n++; bumpK(r.choices, choice);
    const dk = Math.round((b.kcal || 0) - (a.kcal || 0));
    r.kcal += dk; bumpK(r.kcalBy, choice, dk);
    const touch = (vid) => { if (vid && vid !== G.villagerId) bumpK(vrow(vid).touched, kind); };
    for (const id of b.roster) if (!a.roster.has(id)) { r.joined++; vrow(id).joined = kind; }
    for (const id of a.roster) if (!b.roster.has(id)) r.left++;
    for (const id of b.away) if (!a.away.has(id)) { r.sentAway++; touch(id); }
    for (const [id, t] of Object.entries(b.asg)) if (t && a.asg[id] !== t) { r.duty++; touch(id); }
    for (const id of b.shel) if (!a.shel.has(id)) { r.sheltered++; touch(id); }
  };
  const wrapAns = (fn, kindOf) => {
    const orig = G[fn];
    if (typeof orig !== 'function') return;
    G[fn] = function () {
      let kind = '?';
      try { kind = kindOf.apply(this, arguments); } catch (e) { warn('kind', e); }
      const a = snap();
      const r = orig.apply(this, arguments);
      try { diff(kind, String(arguments[1] == null ? '' : arguments[1]).replace(/:.*/, ''), a, snap()); } catch (e) { warn('diff', e); }
      return r;
    };
  };
  wrapAns('havenAnswer', function (id) { const a = (this.havenAsks() || []).find(x => x.id === id); return 'ask:' + ((a && a.kind) || '?'); });
  wrapAns('havenPersonDo', function (vid, act) { return 'person:' + act; });
  wrapAns('havenGatherDo', function (id) { return 'gather:' + String(id).split(':')[0]; });
  // The emergency hunt's meat as it reaches the bins (at the answer in the
  // old hunt, when the hunters came home in the 2026-12-17 expedition), the
  // hunt duty's meat ('Game meat', every hunt duty) and the old rally's
  // +50% line; and each runner's fate (review 2026-12-17 findings 11 and 17).
  const hunts = { n: 0, kcal: 0, hurt: 0, empty: 0, dutyKcal: 0, rallyKcal: 0 }, runners = {};
  const sp0 = G.stockPantry;
  if (typeof sp0 === 'function') G.stockPantry = function (kcal, label) {
    const k = Math.round(kcal || 0);
    if (label === 'Emergency hunt meat') hunts.kcal += k; else if (label === 'Game meat') hunts.dutyKcal += k; else if (label === 'Rally second shift') hunts.rallyKcal += k;
    return sp0.apply(this, arguments);
  };
  const ar0 = G.answerRelief;
  if (typeof ar0 === 'function') G.answerRelief = function (opt) { const r = ar0.apply(this, arguments); if (opt === 'hunt' && r === 'hunt') hunts.n++; return r; };
  const rh0 = G.reliefHuntReturn;
  if (typeof rh0 === 'function') G.reliefHuntReturn = function () { const r = rh0.apply(this, arguments); if (r) { hunts.hurt += Object.keys(r.hurt || {}).length; if (!r.kcal) hunts.empty++; } return r; };
  const sr0 = G.aidSendRunner;
  if (typeof sr0 === 'function') G.aidSendRunner = function () { const r = sr0.apply(this, arguments); bumpK(runners, String(r)); return r; };

  const pantry = [];
  const sample = () => {
    const v = v0();
    try { const w = v.water || {}; pantry.push([day(), Math.round(G.pantryKcal ? G.pantryKcal() : 0), residents().length, Math.round((w.clean || 0) + (w.dirty || 0)), Math.round(v.wood || 0), G.waterCapL ? G.waterCapL() : null, (v.waterHauls || 0)]); } catch (e) { warn('pantry', e); }
    for (const id of residents()) {
      const r = vrow(id);
      if (r.d === 0) { start[id] = { lv: levelsOf(id), ab: ablOf(id) }; if (!r.f && r.joined == null) r.joined = 'other'; }
      r.d++;
      // Levels and abilities as last seen at Haven: a scattered or folded
      // Haven's village record (npcXp) is replaced, so the end state alone
      // reads every earlier villager as never grown.
      try { const lv = levelsOf(id); if (r.lvSeen == null || lv > r.lvSeen) r.lvSeen = lv; const ab = ablOf(id); r.abSeen = Array.from(new Set((r.abSeen || []).concat(ab))); } catch (e) { warn('seen', e); }
      let c = null; try { c = G.vbrainCommit ? G.vbrainCommit(id) : null; } catch (e) { warn('commit', e); }
      bumpK(r.ck, (c && c.kind) || 'none');
      const t = ((v.assignments || {})[id] || {}).task;
      if (t) bumpK(r.asg, t);
      if ((v.away || {})[id]) r.away++;
      if ((v.sheltered || {})[id]) r.shel++;
      if ((v.titanCommitted || {})[id]) r.titan = (r.titan || 0) + 1;
      try { if (G.isEngaged && G.isEngaged(id)) r.eng = (r.eng || 0) + 1; } catch (e) { warn('engaged', e); }
      if ((v.sick || {})[id]) r.sick++;
      try { const n = G.npcNeeds(id); if (n && (n.hunger || 0) >= 80) r.hung++; } catch (e) { warn('needs', e); }
    }
  };
  const wrapped = Object.assign({}, playloop, {
    daily(Gm, ctx) { const r = playloop.daily ? playloop.daily.call(playloop, Gm, ctx) : undefined; try { sample(); } catch (e) { warn('sample', e); } return r; },
  });
  const ctx = {};
  try { if (playloop.setup) playloop.setup(G, ctx); } catch (e) { warn('setup', e); }
  // CTX TRAP (w10 2026-12-27): runDays makes its own ctx and ignores opts.ctx;
  // the counters are read from the ctx the harness hands the policy (lib.tapCtx).
  const tap = require('./godpath/lib.js').tapCtx(wrapped);
  const res = await quietLog(() => runDays(G, tap.policy, { days }));
  const pl0 = tap.ctx() || {};
  const villagers = Object.entries(V).filter(([, r]) => r.d > 0).map(([vid, r]) => {
    const s = start[vid] || { lv: 0, ab: [] };
    const grew = levelsOf(vid) > s.lv || ablOf(vid).some(a => !s.ab.includes(a));
    const grewSeen = (r.lvSeen || 0) > s.lv || (r.abSeen || []).some(a => !s.ab.includes(a));
    const p = G.getPerson ? G.getPerson(vid) : null;
    const out = Object.assign({ vid, grew: grew ? 1 : 0, grewSeen: grewSeen ? 1 : 0, alive: p && !p.dead ? 1 : 0 }, r);
    delete out.abSeen;
    return out;
  });
  const lost = !!G.villageLost || !!(G.state.scatter && G.state.scatter.day != null);
  return { seed, arm, days, endDay: day(), lost, endReason: res && res.endReason, won: !!G.won, villageLost: !!G.villageLost, loneDeath: !!G.loneDeath, runEnd: G.state.runEnd || null, table: (() => { try { const T = G.tableState ? G.tableState() : null; return T ? { phase: T.phase || null, result: T.result || null } : null; } catch (e) { return null; } })(), nomad: !!(G.state.nomad && G.state.nomad.active), scatter: G.state.scatter ? { day: G.state.scatter.day, cause: G.state.scatter.cause || null, adoptedBy: G.state.scatter.adoptedBy || null } : null, folded: (() => { try { return (G.mshipState().folded || 0); } catch (e) { return null; } })(), joinedVillage: (G.state.scholar || {}).joinedVillage || null, played: res && res.days, pantry, systemDay: G.state.systemArrivedDay || null, asks, hunts, runners, villagers, pl: Object.fromEntries(Object.entries(pl0).filter(([k, x]) => /^pl/.test(k) && typeof x === 'number')) };
}

function parseSeeds(x) {
  const out = [];
  for (const part of String(x).split(',')) { const [a, b] = part.split('-').map(Number); for (let s = a; s <= (b || a); s++) out.push(s); }
  if (out.some(s => (s >= 5001 && s <= 5016) || (s >= 50101 && s <= 50164))) throw Error('goal and confirmation seeds are not for this');
  return out;
}

async function run(a) {
  const seeds = parseSeeds(a.seeds), days = +(a.days || 90), par = Math.min(2, +(a.par || 2));
  const arms = String(a.arms || 'asis,noasks').split(',');
  fs.mkdirSync(a.out, { recursive: true });
  const file = path.join(a.out, 'runs.jsonl');
  const done = new Set(fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(l => { const r = JSON.parse(l); return r.arm + '|' + r.seed; }) : []);
  const jobs = [];
  for (const s of seeds) for (const arm of arms) if (!done.has(arm + '|' + s)) jobs.push([s, arm]);
  let i = 0;
  const w = async () => {
    while (i < jobs.length) {
      const [s, arm] = jobs[i++];
      const txt = await new Promise(res => {
        const c = spawn(process.execPath, [__filename, 'one', String(s), String(days), arm], { cwd: path.join(__dirname, '..') });
        let o = ''; c.stdout.on('data', d => { o += d; }); c.stderr.on('data', () => {}); c.on('close', () => res(o));
      });
      const line = txt.split('\n').filter(l => l.startsWith('{')).pop();
      fs.appendFileSync(file, (line || JSON.stringify({ seed: s, arm, error: 1 })) + '\n');
      console.log(`${arm} ${s} ${line ? 'ok' : 'ERROR'}`);
    }
  };
  await Promise.all(Array.from({ length: par }, w));
}

// Sums of a per-run count object, and of a play-loop counter.
function sumOf(rs, f) { const o = {}; for (const r of rs) for (const [k, n] of Object.entries(r[f] || {})) o[k] = (o[k] || 0) + n; return o; }
function plSum(rs, k) { return rs.reduce((t, r) => t + ((r.pl || {})[k] || 0), 0); }
function report(dir) {
  const rows = fs.readFileSync(path.join(dir, 'runs.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)).filter(r => !r.error);
  const by = {};
  for (const r of rows) (by[r.arm] = by[r.arm] || []).push(r);
  const out = {};
  for (const [arm, rs] of Object.entries(by)) {
    const vs = rs.flatMap(r => r.villagers.map(v => Object.assign({ seed: r.seed }, v)));
    const groups = { all30: vs.filter(v => v.d >= 30), founders30: vs.filter(v => v.d >= 30 && v.f), joiners30: vs.filter(v => v.d >= 30 && !v.f) };
    const g = {};
    for (const [k, list] of Object.entries(groups)) {
      const vd = list.reduce((t, v) => t + v.d, 0) || 1;
      const sumKeys = (field) => { const o = {}; for (const v of list) for (const [kk, n] of Object.entries(v[field] || {})) o[kk] = (o[kk] || 0) + n; return Object.fromEntries(Object.entries(o).sort((a, b) => b[1] - a[1]).map(([kk, n]) => [kk, +(n / vd * 100).toFixed(2)])); };
      g[k] = {
        n: list.length, grewShare: list.length ? +(list.filter(v => v.grew).length / list.length).toFixed(3) : null,
        grewSeenShare: list.length ? +(list.filter(v => v.grewSeen).length / list.length).toFixed(3) : null,
        diedShare: list.length ? +(list.filter(v => v.death).length / list.length).toFixed(3) : null,
        villagerDays: vd, xpPer100Days: +(list.reduce((t, v) => t + Object.values(v.xp).reduce((a, b) => a + b, 0), 0) / vd * 100).toFixed(2),
        xpBySourcePer100Days: sumKeys('xp'), commitPer100Days: sumKeys('ck'), dutyPer100Days: sumKeys('asg'),
        awayPer100Days: +(list.reduce((t, v) => t + v.away, 0) / vd * 100).toFixed(2), shelteredPer100Days: +(list.reduce((t, v) => t + v.shel, 0) / vd * 100).toFixed(2),
        sickPer100Days: +(list.reduce((t, v) => t + v.sick, 0) / vd * 100).toFixed(2), hungryPer100Days: +(list.reduce((t, v) => t + v.hung, 0) / vd * 100).toFixed(2),
      };
    }
    const asks = {};
    for (const r of rs) for (const [k, a] of Object.entries(r.asks || {})) {
      const x = asks[k] = asks[k] || { n: 0, joined: 0, sentAway: 0, duty: 0, sheltered: 0, left: 0, kcal: 0, choices: {} };
      for (const f of ['n', 'joined', 'sentAway', 'duty', 'sheltered', 'left', 'kcal']) x[f] += a[f] || 0;
      for (const [c, n] of Object.entries(a.choices || {})) x.choices[c] = (x.choices[c] || 0) + n;
    }
    // Deaths by cause, a monster kill split by where the villager stood.
    const deaths = {};
    for (const v of vs) if (v.death) {
      const d = v.death;
      const k = d.cause === 'monster' ? 'monster/' + (d.stoodDown ? 'stood-down threat' : d.sheltered ? 'inside the muster' : d.titan ? 'titan muster' : 'other') : d.cause;
      deaths[k] = (deaths[k] || 0) + 1;
    }
    const ends = {};
    for (const r of rs) { const k = r.scatter ? 'scattered:' + (r.scatter.cause || '?') : (r.table && r.table.phase === 'done' ? 'table:' + r.table.result : r.endReason); ends[k] = (ends[k] || 0) + 1; }
    for (const a of Object.values(asks)) a.kcalPerRun = Math.round(a.kcal / rs.length);
    out[arm] = { runs: rs.length, lost: rs.filter(r => r.lost).length, meanEndDay: +(rs.reduce((t, r) => t + r.endDay, 0) / rs.length).toFixed(1),
      meanPlayed: +(rs.reduce((t, r) => t + (r.played || 0), 0) / rs.length).toFixed(1), ends,
      villagerDeathsPerRun: +(Object.values(deaths).reduce((a, b) => a + b, 0) / rs.length).toFixed(2), deaths, groups: g, asks,
      hunts: sumOf(rs, 'hunts'), runners: sumOf(rs, 'runners'),
      table: { askSeen: plSum(rs, 'plAskSeen_table'), rowSeen: plSum(rs, 'plTableOffered'), seats: plSum(rs, 'plTableSeat') } };
  }
  console.log(JSON.stringify(out, null, 1));
  return out;
}

const [cmd, ...rest] = process.argv.slice(2);
const a = {};
for (let k = 0; k < rest.length; k++) if (rest[k].startsWith('--')) a[rest[k].slice(2)] = rest[++k];
if (cmd === 'one') one(+rest[0], +rest[1], rest[2]).then(r => { process.stdout.write(JSON.stringify(r) + '\n'); process.exit(0); }, e => { console.error(e); process.exit(1); });
else if (cmd === 'run') run(a).catch(e => { console.error(e); process.exit(1); });
else if (cmd === 'report') report(rest[0]);
else console.log('usage: run --seeds A-B --days N --arms asis,noasks --par 2 --out DIR | report DIR');
