// @ontology
// system: difficultyCurve
// description: THE DIFFICULTY CURVE (Steve 2026-11-15: "Tuning should make it so it's progressively more difficult to survive. Winning should be tough"; "Early survival should be easier"; "we are tuning for village deaths not bearer deaths"; "The game should last 80-120 days on average"). One data-driven curve (src/data/difficulty-curve.json) for the survival-pressure levers: raid chance, cooldown, size, the unprepared-home carry-on, village-strength teeth, the roaming monster cap, alien-player encounter rate and villager food production. Values interpolate linearly between day keyframes and hold after the last. Overtime (overtime.js) still stacks on top after day 90.
// provides:
//   - curveAt(day?) -> {raidChance, raidCooldown, raidExtra, raidMax, raidCarryOn, strengthWeight, monsterCapAdd, alienEncounter, production}
//   - curveValue(key, fallback) -> the current day's value for one lever
//   - curveStrengthRaiders(living) -> extra raiders drawn by a strong village
// rules:
//   - neutral_when_missing: no data file, enabled:false or a missing key returns the pre-curve value (code: curveAt NEUTRAL)
//   - one_curve: every survival-pressure lever reads this one table, not a scattered constant (code: havenGrowth.js havenRaidTick, game.js villagerMealDay, alienPlayers.js apRollEncounter, the worldMonsterCap wrap here)
//   - monotone_pressure: the shipped keyframes never ease pressure later in the run (code: src/data/difficulty-curve.json keyframes; proven by scripts/godpath/test-difficulty-curve.js)
// consumes:
//   - Game.data.difficultyCurve, state.scholar.day
//   - worldMonsterCap() (wrapped: + monsterCapAdd, never below 1)
(function () {
  'use strict';
  const Game = (globalThis.Scattering || {}).Game;
  if (!Game) return;

  // The game as it was before the curve: every lever at its old constant.
  const NEUTRAL = Object.freeze({
    raidChance: 0.18, raidCooldown: 7, raidExtra: 0, raidMax: 5, raidCarryOn: 0,
    strengthWeight: 0, monsterCapAdd: 0, alienEncounter: 1, production: 1, raidTopWave: 0, raidGorge: 1,
    upkeepPer: 0, leanProduction: 1, awayRaidChance: 0,
  });
  const INT_DEFAULT = ['raidCooldown', 'raidExtra', 'raidMax', 'raidCarryOn', 'monsterCapAdd'];

  function cfg() {
    try { return (Game.data && Game.data.difficultyCurve) || null; } catch (e) { console.warn('difficulty curve cfg', e); return null; }
  }

  const methods = {
    curveAt(day) {
      const out = Object.assign({}, NEUTRAL);
      const c = cfg();
      if (!c || c.enabled === false || !Array.isArray(c.keyframes) || !c.keyframes.length) return out;
      let d = day;
      if (d == null) { try { d = (this.state.scholar || {}).day || 1; } catch (e) { d = 1; } }
      const ks = c.keyframes.filter(k => k && typeof k.day === 'number').slice().sort((a, b) => a.day - b.day);
      if (!ks.length) return out;
      const ints = Array.isArray(c.integerKeys) ? c.integerKeys : INT_DEFAULT;
      for (const key of Object.keys(NEUTRAL)) {
        const pts = ks.filter(k => typeof k[key] === 'number');
        if (!pts.length) continue;
        let v;
        if (d <= pts[0].day) v = pts[0][key];
        else if (d >= pts[pts.length - 1].day) v = pts[pts.length - 1][key];
        else {
          for (let i = 0; i < pts.length - 1; i++) {
            const a = pts[i], b = pts[i + 1];
            if (d >= a.day && d <= b.day) { v = a[key] + (b[key] - a[key]) * ((d - a.day) / Math.max(1, b.day - a.day)); break; }
          }
        }
        if (typeof v !== 'number' || !isFinite(v)) continue;
        out[key] = ints.indexOf(key) >= 0 ? Math.round(v) : v;
      }
      return out;
    },
    curveValue(key, fallback) {
      try {
        const v = this.curveAt()[key];
        return (typeof v === 'number' && isFinite(v)) ? v : fallback;
      } catch (e) { console.warn('curveValue', key, e); return fallback; }
    },
    curveStrengthRaiders(living) {
      try {
        const c = cfg() || {};
        const st = c.strength || {};
        const base = typeof st.base === 'number' ? st.base : 5;
        const per = Math.max(1, typeof st.per === 'number' ? st.per : 4);
        const w = this.curveValue('strengthWeight', 0);
        return Math.max(0, Math.floor(Math.floor(Math.max(0, (living | 0) - base) / per) * w));
      } catch (e) { console.warn('curveStrengthRaiders', e); return 0; }
    },
  };
  Object.assign(Game, methods);

  if (Game.worldMonsterCap && !Game.worldMonsterCap.__curveWrapped) {
    const orig = Game.worldMonsterCap;
    const w = function () {
      const c = orig.apply(this, arguments);
      let add = 0;
      try { add = this.curveValue('monsterCapAdd', 0) | 0; } catch (e) { console.warn('curve cap', e); }
      return Math.max(1, c + add);
    };
    w.__curveWrapped = true;
    Game.worldMonsterCap = w;
  }
})();
