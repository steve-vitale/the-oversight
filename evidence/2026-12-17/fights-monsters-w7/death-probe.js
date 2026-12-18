// Death anatomy probe: why do bearer deaths come without a close call?
// One seed, one policy. Samples the bearer's HP on every say/tbDamage/
// addHealth, keeps the last changes, and at each bearer death writes what
// came before it. Usage: node dprobe.js <seed> <days> <out> [policy]
'use strict';
const path = require('path');
const fs = require('fs');
const ROOT = process.env.ROOT || path.resolve(__dirname, '../../..'); // a checkout's root
process.chdir(ROOT);
const { loadGame, setupGame, runDays } = require(path.join(ROOT, 'scripts/sim-harness.js'));
const seed = parseInt(process.argv[2], 10), days = parseInt(process.argv[3] || '90', 10);
const out = process.argv[4];
const pol = process.argv[5] || 'capable';

(async () => {
  const { Game, manifest } = await loadGame({ seed, mode: 'dprobe-' + pol, fullTelemetry: false });
  await setupGame(Game);
  let probeErrors = 0;
  const R = { seed, pol, days, deaths: [], lows: [], notes: [] };
  let last = null, ring = [], lastSay = '', bearer = null, says = [];
  function escNow() { try { if (!Game.tbfight || Game.tbfight.over || !Game.fightChoices) return null; const v = Game.fightChoices(); const e = (v.choices || []).filter(c => c.group === 'escape'); return { n: e.length, clear: e.some(c => c.check && c.check.clear), sealed: !!Game.tbfight.noFlee, haven: !!(Game.isSafeTile && Game.isSafeTile(Game.map.px, Game.map.py)), near: !!(Game.playerAtHaven && Game.playerAtHaven()), arena: !!(Game.state && Game.state.arenaContest), why: (function(){ try { const p = Game.fightEscapePlan('haul'); return p.ok ? 'ok' : p.why; } catch (e) { return 'err ' + String(e.message).slice(0,40); } })() }; } catch (e) { return { err: String(e.message).slice(0, 60) }; } }
  const daily = {}; // day -> {min, max, kcal, water}
  const S = () => Game.state && Game.state.scholar || {};
  const now = () => { const s = S(); return { d: s.day || 0, t: s.dayTicks || 0 }; };
  function foeInfo() {
    const f = Game.tbfight;
    if (!f || f.over) return null;
    const foes = (f.fighters || []).filter(x => x.kind === 'monster' || x.alienPid);
    return foes.map(x => ({ id: x.monsterId || (x.mdef && x.mdef.id) || x.alienPid || x.key, hp: x.hp, tele: x.telegraph ? (x.telegraph.kind || 'tele') + (x.telegraph.seen === false ? ':unseen' : '') : null })).slice(0, 3);
  }
  function sample(src, extra) {
    try {
      const s = S();
      const id = Game.villagerId;
      if (id !== bearer) { bearer = id; last = null; ring = []; }
      const hp = Number(s.health);
      const n = now();
      const dd = daily[n.d] || (daily[n.d] = { min: 999, max: -1, kcal: null, water: null });
      if (hp < dd.min) dd.min = hp; if (hp > dd.max) dd.max = hp;
      dd.kcal = s.kcal; dd.water = s.water != null ? s.water : s.hydration;
      if (last == null || hp !== last) {
        ring.push(Object.assign({ d: n.d, t: n.t, from: last, to: hp, src, say: lastSay.slice(0, 140), combat: !!(Game.tbfight && !Game.tbfight.over), foes: foeInfo(), kcal: s.kcal, water: dd.water }, extra || {}));
        if (ring.length > 60) ring.shift();
        last = hp;
      } else if (extra && ring.length && ring[ring.length - 1].d === n.d) Object.assign(ring[ring.length - 1], extra);
    } catch (e) { R.notes.push('sample ' + e.message); }
  }
  const say0 = Game.say;
  Game.say = function (m) { lastSay = String(m); try { const n0 = now(); says.push({ d: n0.d, t: n0.t, hp: Math.round(S().health), m: lastSay.slice(0, 110) }); if (says.length > 40) says.shift(); } catch (e) { probeErrors++; } const r = say0.apply(this, arguments); sample('say'); return r; };
  const td0 = Game.tbDamage;
  Game.tbDamage = function (key, dmg, label, srcKey, opts) {
    const before = S().health;
    const r = td0.apply(this, arguments);
    if (key === 'p') { let src = null; try { const f = Game.tbFighter(srcKey); src = f && (f.monsterId || (f.mdef && f.mdef.id) || f.alienPid || f.key); } catch (e) { probeErrors++; } sample('tbDamage', { dmg, label: String(label || '').slice(0, 60), by: src, before, esc: escNow(), maxHp: (Game.tbFighter('p') || {}).maxHp }); }
    return r;
  };
  const ah0 = Game.addHealth;
  Game.addHealth = function (amt, o) { const r = ah0.apply(this, arguments); if (amt < 0) sample('addHealth', { amt, scene: o && o.scene }); return r; };
  const tele0 = Game.tele;
  Game.tele = function (type, data) {
    const r = tele0.apply(this, arguments);
    try {
      if (type === 'death') {
        const tel = (Game.state && Game.state.telemetry) || [];
        const rec = tel.length ? tel[tel.length - 1] : null;
        const isPlayer = !!((rec && rec.type === 'death' && rec.player) || (data && data.player) || (data && data.who === bearer));
        if (isPlayer) {
          const n = now();
          const s = S();
          const inv = (s.inventory || []);
          const food = inv.filter(x => x && (x.kcalEach || x.kcal || (x.kind === 'food'))).reduce((a, x) => a + (x.units || x.qty || 1), 0);
          const water = inv.filter(x => x && /water|canteen/i.test(String(x.itemId || x.id || x.name || ''))).length;
          const pantry = ((Game.state.village || {}).pantry || []).reduce((a, x) => a + (x.kcalEach || 0) * (x.units || 0), 0);
          const prev = [];
          for (let k = 1; k <= 4; k++) if (daily[n.d - k]) prev.push(Object.assign({ day: n.d - k }, daily[n.d - k]));
          R.deaths.push({ day: n.d, t: n.t, who: data && data.who, cause: data && data.cause, kind: data && data.kind, lastSay: lastSay.slice(0, 200), ring: ring.slice(-25), says: says.slice(-30), turns: turns.slice(-12), prev, food, water, pantry, atHaven: !!(Game.isSafeTile && Game.isSafeTile(Game.map.px, Game.map.py)), combat: !!(Game.tbfight && !Game.tbfight.over), foes: foeInfo() });
        }
      }
    } catch (e) { R.notes.push('tele ' + e.message); }
    return r;
  };
  const policy = require(path.join(ROOT, 'scripts/policies/' + pol + '.js'))[pol];
  const P = Object.assign({}, policy);
  let turns = [];
  if (policy.fight) P.fight = function (G, ctx) {
    const n0 = now(), hp0 = S().health, e0 = escNow();
    const pf = (() => { try { return Game.tbFighter('p'); } catch (e) { return null; } })();
    const r = policy.fight.apply(this, arguments);
    const pf2 = (() => { try { return Game.tbFighter('p'); } catch (e) { return null; } })();
    turns.push({ d: n0.d, hp: Math.round(hp0), maxHp: pf && pf.maxHp, esc: e0, fled: !!(pf2 && pf2.fled) || !!(Game.tbfight && Game.tbfight.over && Game.tbfight.result === 'fled'), handled: !!r, foes: (foeInfo() || []).map(x => x.id + ':' + x.hp).join(',') });
    if (turns.length > 30) turns.shift();
    return r;
  };
  R._turns = () => turns;
  await runDays(Game, P, { days, manifest, sampleEvery: 10 });
  R.daily = daily;
  R.probeErrors = probeErrors;
  fs.writeFileSync(out, JSON.stringify(R));
  console.log('done', seed, pol, 'bearer deaths', R.deaths.length);
})().catch(e => { console.error(e); process.exit(1); });
