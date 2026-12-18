// World-events review probe. One policy x one seed per process.
// Usage: node probe.js <policy> <seed> <days> <outfile>
'use strict';
const path = require('path');
const fs = require('fs');
const R = (process.env.ROOT || 'D:/owtmp/review/tree') + '/scripts/';
const { runComparison } = require(R + 'sweep-compare.js');
const [pol, seedS, daysS, out] = process.argv.slice(2);
const seed = Number(seedS), days = Number(daysS || 90);
const base = require(R + 'policies/' + pol + '.js')[pol];
const L = { events: [], beats: [], spawns: [], raids: [], awayRaids: [], news: {}, newsSamples: {}, vev: {}, daily: [], says: {}, haul: {} };
let G = null;
function day() { try { return G.state.scholar.day; } catch (e) { return 0; } }
function caller() {
  const st = String(new Error().stack).split('\n').slice(3, 9).map(l => { const m = l.match(/at (?:Object\.)?([\w$.<>]+)/); return m ? m[1] : '?'; });
  return st.filter(n => !/^(Game\.)?spawnWorldMonster$|^Object$|^new$|^\?$/.test(n)).slice(0, 3).join('<');
}
function hx() { const v = G.state.village || {}; return [v.px != null ? v.px : 4, v.py != null ? v.py : 4]; }
const s0 = base.setup;
base.setup = function (Game, ctx) {
  G = Game;
  const wrap = (name, fn) => { const o = Game[name]; if (typeof o !== 'function') return; Game[name] = function (...a) { return fn.call(this, o, a); }; };
  L.enc = { entries: 0, wildEntries: 0, coming: 0, comingSeen: 0, comingNull: 0, fights: 0, fightsByKind: {} };
  wrap('checkEncounter', function (o, a) { L.enc.entries++; try { if (!this.isSafeTile(this.map.px, this.map.py)) L.enc.wildEntries++; } catch (e) {} return o.apply(this, a); });
  wrap('monsterComing', function (o, a) { const r = o.apply(this, a); if (!r) L.enc.comingNull++; else if (r.seen) L.enc.comingSeen++; else L.enc.coming++; return r; });
  wrap('startCombat', function (o, a) { const before = this.tbfight; const r = o.apply(this, a); if (this.tbfight && this.tbfight !== before) { L.enc.fights++; const k = String(a[0] && (a[0].id || a[0]) || '?'); const md = (this.data.monsters || []).find(m => m.id === k); const w = md ? 'w' + (md.wave || 1) : 'other'; L.enc.fightsByKind[w] = (L.enc.fightsByKind[w] || 0) + 1; } return r; });
  wrap('triggerEvent', function (o, a) { L.events.push([day(), a[0] && a[0].id]); return o.apply(this, a); });
  wrap('challengeBeatChoose', function (o, a) { const ac = this.state.activeContest; const r = o.apply(this, a); L.beats.push([day(), ac && ac.beatId, a[0]]); return r; });
  wrap('spawnWorldMonster', function (o, a) {
    const r = o.apply(this, a);
    const id = typeof a[0] === 'string' ? a[0] : (a[0] && a[0].id);
    const def = (this.data.monsters || []).find(m => m.id === id) || {};
    const [x, y] = hx();
    L.spawns.push([day(), id, def.wave || 1, caller(), Math.abs(a[1] - x) + Math.abs(a[2] - y), !!r]);
    return r;
  });
  wrap('havenRaidTick', function (o, a) {
    const v = this.state.village || {}; const before = v.lastRaidDay;
    const r = o.apply(this, a);
    if (v.lastRaidDay !== before) {
      const [x, y] = hx();
      const at = (this.worldMonsters() || []).filter(m => m.raidBorn && m.tx === x && m.ty === y).map(m => m.id);
      L.raids.push([day(), at, (v.roster || []).length]);
    }
    return r;
  });
  wrap('awayRaidTick', function (o, a) { const r = o.apply(this, a); if (r) L.awayRaids.push([day(), typeof r === 'object' ? JSON.stringify(r).slice(0, 120) : r]); return r; });
  wrap('sayHavenNews', function (o, a) {
    const k = a[1] || 'none'; L.news[k] = (L.news[k] || 0) + 1; try { if ((this.state.pendingHavenNews || []).length >= 20 && !this.scholarAtHaven()) L.newsDropped = (L.newsDropped || 0) + 1; if (!this.scholarAtHaven()) L.newsQueued = (L.newsQueued || 0) + 1; } catch (e) {}
    (L.newsSamples[k] = L.newsSamples[k] || []); if (L.newsSamples[k].length < 6) L.newsSamples[k].push([day(), String(a[0]).slice(0, 160)]);
    return o.apply(this, a);
  });
  wrap('fieldFight', function (o, a) { const r = o.apply(this, a); try { const m = a[2] || {}; const md = a[1] || {}; const [x, y] = hx(); const dd = (m.tx != null) ? Math.abs(m.tx - x) + Math.abs(m.ty - y) : -1; L.ff = L.ff || []; L.ff.push([day(), md.id || m.id, md.wave || 1, r && r.outcome, dd, m.raidBorn ? 1 : 0, m.headliner ? 1 : 0, m.lingering ? 1 : 0, (a[3] && a[3].allies) || 0, (a[3] && a[3].cornered) ? 1 : 0]); } catch (e) {} return r; });
  wrap('havenAnswer', function (o, a) { L.ans = L.ans || []; L.ans.push([day(), a[0], a[1]]); return o.apply(this, a); });
  wrap('resolveStormFront', function (o, a) { const st = this.state.scholar.stormFront; let sh = null; try { sh = (this.playerAtHaven && this.playerAtHaven()) || this.isSafeTile(this.map.px, this.map.py); } catch (e) {} if (st) { L.storm = [day(), sh ? 1 : 0]; } return o.apply(this, a); });
  wrap('investigateQuietWoods', function (o, a) { L.qwInvest = (L.qwInvest || 0) + 1; return o.apply(this, a); });
  wrap('answerRaidDefense', function (o, a) { const pr = this.state.pendingRaidDefense; const r = o.apply(this, a); L.hraid = L.hraid || []; L.hraid.push([day(), a[0], r, pr && pr.raiders && pr.raiders.length, ((this.state.village || {}).roster || []).length]); return r; });
  wrap('villageEvent', function (o, a) { L.vev[a[0]] = (L.vev[a[0]] || 0) + 1; return o.apply(this, a); });
  wrap('resolveWildMonsterEncounter', function (o, a) {
    const m = a[1] || {}; const [x, y] = hx(); const d = Math.abs(m.tx - x) + Math.abs(m.ty - y);
    const k = 'wildEnc_d' + Math.min(d, 3) + (m.headliner ? '_hl' : '') + (m.raidBorn ? '_raid' : '') + ((a[2] && a[2].raid) ? '_RAIDNIGHT' : '') + (m.lingering ? '_ling' : ''); L.wenc = L.wenc || []; const _pre = ((this.state.village||{}).roster||[]).length;
    L.haul[k] = (L.haul[k] || 0) + 1;
    const r = o.apply(this, a); const oc = (r && r.outcome) || (r && r.avoided ? "avoided" : "none"); L.wout = L.wout || {}; L.wout[k] = L.wout[k] || {}; L.wout[k][oc] = (L.wout[k][oc] || 0) + 1; return r;
  });
  return s0 ? s0.call(this, Game, ctx) : undefined;
};
const d0 = base.daily;
base.daily = function (Game, ctx) {
  try {
    const wm = Game.worldMonsters() || []; const [x, y] = hx();
    const dist = m => Math.abs(m.tx - x) + Math.abs(m.ty - y);
    const byW = {}; for (const m of wm) { const def = (Game.data.monsters || []).find(d => d.id === m.id) || {}; const w = def.wave || 1; byW[w] = (byW[w] || 0) + 1; }
    let seek = 0; try { seek = (Game.stageHeadliners() || []).filter(h => h.seeking).length; } catch (e) {}
    let season = null; try { season = Game.season().id; } catch (e) {}
    L.daily.push({ d: day(), n: wm.length, cap: Game.worldMonsterCap ? Game.worldMonsterCap() : null, wave: Game.unlockedWave(), byW,
      at0: wm.filter(m => dist(m) === 0).length, at1: wm.filter(m => dist(m) === 1).length, at2: wm.filter(m => dist(m) === 2).length,
      titan: wm.filter(m => m.titan).length, lair: wm.filter(m => m.lairOf).length, held: wm.filter(m => m.held || m.heldPlace).length,
      seek, raidBorn: wm.filter(m => m.raidBorn).length, roster: ((Game.state.village || {}).roster || []).length,
      season, weather: Game.state.weather, pantry: Math.round(Game.pantryKcalLive ? Game.pantryKcalLive(Game.state.village) : 0) });
  } catch (e) { L.dailyErr = String(e.message); }
  return d0 ? d0.call(this, Game, ctx) : undefined;
};
const sc = require(R + 'sweep-compare.js');
(async () => {
  const rep = await runComparison({
    label: 'world-review', seeds: [seed], policies: [pol], days,
    extraMetrics: (Game, result) => {
      try { L.stage = Game.stageBeatsReport ? Game.stageBeatsReport() : null; } catch (e) { L.stage = 'err ' + e.message; }
      try { L.headliners = (Game.stageBeatsState().headliners || []).map(h => [h.stage, h.mid, h.wave, h.spawnDay, h.status, h.endDay, h.by]); } catch (e) {}
      try { L.held = Game.heldReport ? Game.heldReport() : null; } catch (e) {}
      try { L.deaths = (result.samples.deaths || []).map(d => [d.day, d.player ? 'P' : (d.kind || '?'), d.cause]); } catch (e) {}
      try { L.titans = JSON.stringify(Game.state.titans || Game.state.titan || null).slice(0, 1500); } catch (e) {}
      try { L.fired = Game.state.firedEvents; } catch (e) {}
      try { L.timed = (Game.state.scholar.timedEvents || []).map(e => [e.id, e.day, e.done]); } catch (e) {}
      try { L.challengeDone = Game.state.challengeDone; L.challengeQueue = (Game.state.challengeQueue || []).map(q => q.id); } catch (e) {}
      try { L.havenLife = Game.havenLifeLog ? Game.havenLifeLog().answers : null; } catch (e) {}
      try { L.region = Game.state.region; } catch (e) {}
      return {};
    },
  });
  const row = rep.runs ? rep.runs[0] : null;
  L.row = row ? { days: row.days, end: row.endReason, wave: row.waveReach, won: row.won, deaths: row.deaths, pd: row.policyDiagnostics ? Object.fromEntries(Object.entries(row.policyDiagnostics).filter(([k, v]) => typeof v === 'number')) : null } : rep;
  fs.writeFileSync(out, JSON.stringify(L));
  console.log('ok', pol, seed, L.row && L.row.days, L.row && L.row.end);
})().catch(e => { console.error(e); process.exit(1); });
