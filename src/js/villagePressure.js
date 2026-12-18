// @ontology
// system: villagePressure
// description: PRESSURE ON BIG, RICH VILLAGES (Steve 2026-11-15: "it should still be difficult to get a village to the end"; asked which lever threatens a big village, "I want all those pressures"). Three daily pressures read from the difficulty curve (src/data/difficulty-curve.json), each zero early: population upkeep (firewood, tools, mending — the stores pay per living villager above a base), season and place (Steve 2026-11-15: "Season and location should introduce different pressures": each playable region has its own food and water abundance per season, plenty in an Amazon dry season or a woodland fall, barren in the Sahel's long dry, applied to villager production, the player's forage yield and water hauls; a lean season is announced ahead so the stores can be filled) and raids on villagers away from the Haven (an expedition party met in the field by a monster, fought through the shared field-fight engine).
// provides:
//   - pressureDaily() -> {upkeep, leanWarned, awayRaid}
//   - villageUpkeepDue(day?) -> kcal the stores owe today
//   - seasonAbundance(day?) -> {food, water, season, region} for the landing region
//   - seasonFoodFactor(day?), seasonWaterFactor(day?) -> the two multipliers
//   - isLeanSeason(day?) -> the land's own season food (region x season, landFood) at or under pressure.leanBelow
//   - leanSeasonAhead(day?) -> {season, inDays, food, water} or null
//   - awayRaidTick() -> the field-fight record of an away raid, or null
// rules:
//   - zero_early: every pressure is neutral on day 1 (code: difficulty-curve.json keyframes; difficultyCurve.js NEUTRAL upkeepPer 0, seasonSeverity 0, awayRaidChance 0)
//   - size_scales: upkeep counts only living villagers above pressure.upkeepBase, so big villages pay and small ones do not (code: villageUpkeepDue)
//   - honest_warning: a lean season is announced pressure.leanWarnDays before it starts, with the stores and the mouths (code: pressureDaily)
//   - place_and_season: plenty is never scaled down; scarcity is scaled by the curve's seasonSeverity, so a barren season bites harder late (code: seasonAbundance)
//   - one_funnel: the player's forage feels the season through the modifier pipeline (forage.yield, source 'season'), villagers through villagerMealDay, water through each haul (code: collectModifiers wrap; game.js villagerMealDay, WATER haul)
//   - real_fights: an away raid is a fieldFight through hurtVillager with its sealed settlement, never a dice death (code: awayRaidTick)
//   - table_sanctity: no away raid while the Table sits (code: awayRaidTick tableActive)
// consumes:
//   - curveValue(), season(), pantryDraw(), pantryKcalLive(), worldMonsters(), monsterWavePool(), spawnWorldMonster(), fieldFight(), hurtVillager(), recordWaveKill(), removeWorldMonster()
(function () {
  'use strict';
  const Game = (globalThis.Scattering || {}).Game;
  if (!Game) return;
  const R = () => Math.random();

  function pcfg() {
    try { return ((Game.data && Game.data.difficultyCurve) || {}).pressure || {}; } catch (e) { console.warn('pressure cfg', e); return {}; }
  }
  function today(g) { try { return (g.state.scholar || {}).day || 1; } catch (e) { return 1; } }

  const methods = {
    // seasonAbundance(day): what the land gives here, now (Steve 2026-11-15:
    // "Season and location should introduce different pressures. Some times
    // and locations means that food is abundant ... Other locations and
    // places are barren"). Region base x season, from pressure.abundance;
    // a region with no row falls back to the default (lean ids/temps). The
    // scarce side is scaled by the curve's seasonSeverity (gentle early);
    // plenty is never scaled down. -> {food, water, season, region}
    seasonAbundance(day) {
      const out = { food: 1, water: 1, season: null, region: null, landFood: 1 };
      try {
        const A = pcfg().abundance;
        const d = day != null ? day : today(this);
        const se = this.season ? this.season(d) : null;
        const r = this.activeRegion ? this.activeRegion() : null;
        out.season = se && se.id !== 'none' ? se.id : null;
        out.region = r ? r.id : null;
        if (!A || !out.season) return out;
        const row = (A.regions || {})[out.region];
        let f = 1, w = 1;
        if (row) {
          const b = row.base || {}, sv = (row.seasons || {})[out.season] || {};
          f = (b.food != null ? b.food : 1) * (sv.food != null ? sv.food : 1);
          w = (b.water != null ? b.water : 1) * (sv.water != null ? sv.water : 1);
        } else {
          const df = A.default || {};
          const lean = (df.leanIds || []).indexOf(out.season) >= 0 || (df.leanTemps || []).indexOf(se.temp) >= 0;
          if (lean) { f = df.food != null ? df.food : 1; w = df.water != null ? df.water : 1; }
        }
        out.landFood = Math.max(0.2, Math.min(1.6, f));
        const sev = this.curveAt ? this.curveAt(d).seasonSeverity : 0;
        const k = typeof sev === 'number' && isFinite(sev) ? Math.max(0, sev) : 0;
        const shape = (x) => x < 1 ? 1 - (1 - x) * k : x;
        out.food = Math.max(0.2, Math.min(1.6, shape(f)));
        out.water = Math.max(0.2, Math.min(1.6, shape(w)));
      } catch (e) { console.warn('seasonAbundance', e); }
      return out;
    },
    seasonFoodFactor(day) { return this.seasonAbundance(day).food; },
    seasonWaterFactor(day) { return this.seasonAbundance(day).water; },
    // lean = the land itself gives clearly less than usual: its own season
    // (region x season, landFood), at or under leanBelow. The early-run
    // seasonSeverity softens how hard a lean season bites (food), never
    // whether winter is a lean season; judging the softened value with a
    // strict < left every temperate winter just above the line (0 lean days
    // in 576 fixed-landing runs, w5 evidence/2026-12-17/landing-endings).
    isLeanSeason(day) {
      const a = this.seasonAbundance(day);
      if (!a.season) return false;
      const land = a.landFood != null ? a.landFood : a.food;
      return land <= (pcfg().leanBelow || 0.85) + 1e-9;
    },
    leanSeasonAhead(day) {
      const d = day != null ? day : today(this);
      if (this.isLeanSeason(d)) return null;
      const n = Math.max(1, pcfg().leanWarnDays || 10);
      for (let i = 1; i <= n; i++) {
        if (this.isLeanSeason(d + i)) {
          const a = this.seasonAbundance(d + i);
          return { season: a.season, inDays: i, food: a.food, water: a.water };
        }
      }
      return null;
    },
    villageUpkeepDue(day) {
      try {
        const v = this.state.village;
        if (!v) return 0;
        const per = this.curveAt ? this.curveAt(day != null ? day : today(this)).upkeepPer : 0;
        if (!(per > 0)) return 0;
        const living = this.npcIds ? this.npcIds().length : (v.roster || []).length;
        const base = typeof pcfg().upkeepBase === 'number' ? pcfg().upkeepBase : 6;
        return Math.round(Math.max(0, living - base) * per * (this.isLeanSeason(day) ? (pcfg().leanUpkeepMult || 1) : 1));
      } catch (e) { console.warn('villageUpkeepDue', e); return 0; }
    },

    awayRaidTick() {
      const v = this.state.village;
      if (!v || this.over || !v.away) return null;
      if (this.tableActive && this.tableActive()) return null;
      const chance = this.curveValue ? this.curveValue('awayRaidChance', 0) : 0;
      if (!(chance > 0)) return null;
      const away = Object.keys(v.away).filter(id => {
        const p = this.getPerson ? this.getPerson(id) : null;
        return p && !p.dead && !(this.isPlayer && this.isPlayer(id));
      });
      if (!away.length) return null;
      if (R() >= Math.min(1, chance)) return null;
      // the longest trip is the most exposed; ties broken by the draw
      away.sort((a, b) => ((v.away[b].duration || 0) - (v.away[a].duration || 0)) || (R() - 0.5));
      const vid = away[0];
      const aw = v.away[vid] || {};
      const nx = aw.nx != null ? aw.nx : (v.px != null ? v.px : 4);
      const ny = aw.ny != null ? aw.ny : (v.py != null ? v.py : 4);
      const allyVids = away.filter(id => id !== vid && v.away[id] && v.away[id].nx === aw.nx && v.away[id].ny === aw.ny);
      let m = null, mdef = null;
      try {
        const near = (this.worldMonsters ? this.worldMonsters() : []).filter(x => x && (x.hp || 0) > 0 && !x.lingering &&
          Math.abs(x.tx - nx) + Math.abs(x.ty - ny) <= (pcfg().awayReach || 3));
        if (near.length) {
          m = near[Math.floor(R() * near.length)];
          mdef = (this.data.monsters || []).find(d => d.id === m.id) || null;
        }
        if (!m) {
          const pool = (this.monsterWavePool ? this.monsterWavePool() : []).filter(d => d && !d.titan && !d.campaign && !d.networkNode);
          let top = 1;
          for (const d of pool) top = Math.max(top, d.wave || 1);
          const cands = pool.filter(d => (d.wave || 1) === top);
          mdef = cands.length ? cands[Math.floor(R() * cands.length)] : null;
          m = mdef ? this.spawnWorldMonster(mdef, nx, ny, {}) : null;
        }
      } catch (e) { console.warn('awayRaid pick', e); return null; }
      if (!m || !mdef) return null;
      let rec = null;
      try { rec = this.fieldFight(vid, mdef, m, { allies: allyVids.length, allyVids: allyVids.slice(), cornered: true }); }
      catch (e) { console.warn('awayRaid fight', e); return null; }
      if (!rec || !rec.outcome) return null;
      const nm = this.displayName ? this.displayName(vid) : 'Someone';
      let mName = mdef.name || 'something';
      try { mName = this.monsterNoun ? this.monsterNoun(mdef.id) : mName; } catch (e) { console.warn('awayRaid noun', e); }
      const mPhrase = this.articlePhrase ? this.articlePhrase(mName) : mName;
      v.awayRaids = (v.awayRaids || 0) + 1;
      try { this.hurtVillager(vid, rec.vTaken, 'monster', rec); } catch (e) { console.warn('awayRaid hurt', e); }
      if (rec.outcome === 'vKill') {
        try { this.recordWaveKill(m.id, vid, 'away', null); } catch (e) { console.warn('awayRaid ledger', e); }
        try { this.removeWorldMonster(m); } catch (e) { console.warn('awayRaid remove', e); }
        this.say(`🌲 Word comes back from the trail: ${mPhrase} found ${nm} far from the palisade. ${nm} killed it.`);
      } else if (rec.outcome === 'vDie') {
        this.say(`🌲 Word comes back from the trail: ${mPhrase} found ${nm} far from the palisade. Nobody was close enough to help.`);
        try { this.deathGriefBeat && this.deathGriefBeat(vid); } catch (e) { console.warn('awayRaid grief', e); }
      } else {
        this.say(`🌲 Word comes back from the trail: ${mPhrase} caught ${nm} away from home. ${nm} got clear, hurt.`);
      }
      try { if (this.journalNote) this.journalNote('village', 'away_raid', `${nm} was attacked away from the Haven (${rec.outcome}).`); } catch (e) { console.warn('awayRaid journal', e); }
      return rec;
    },

    pressureDaily() {
      const out = { upkeep: 0, leanWarned: false, awayRaid: null };
      const v = this.state.village;
      if (!v || this.over) return out;
      const day = today(this);
      // 1. upkeep: the stores pay for the size of the place
      const due = this.villageUpkeepDue(day);
      if (due > 0) {
        try {
          const drawn = this.pantryDraw(v, due, {});
          out.upkeep = drawn.taken || 0;
          v.upkeepPaid = (v.upkeepPaid || 0) + out.upkeep;
          if (out.upkeep < due) v.upkeepShort = (v.upkeepShort || 0) + 1;
        } catch (e) { console.warn('upkeep draw', e); }
      }
      // 2. the lean season, announced ahead
      try {
        const ahead = this.leanSeasonAhead(day);
        if (ahead) {
          const onset = day + ahead.inDays;
          if (!v.leanWarnedFor || onset - v.leanWarnedFor > 30) {
            v.leanWarnedFor = onset;
            out.leanWarned = true;
            let stores = 0;
            try { stores = Math.round(this.pantryKcalLive(v) || 0); } catch (e) { console.warn('lean stores', e); }
            const mouths = this.npcIds ? this.npcIds().length + 1 : (v.roster || []).length;
            const pct = Math.round((1 - ahead.food) * 100);
            const dry = ahead.water < 0.85 ? ' Water will run short too.' : '';
            this.say(`🍂 ${ahead.season === 'winter' ? 'Winter' : 'The lean season'} is ${ahead.inDays} day${ahead.inDays === 1 ? '' : 's'} out. The land will give about ${pct}% less food.${dry} The stores hold ${stores.toLocaleString()} kcal for ${mouths} mouths.`);
          }
        }
      } catch (e) { console.warn('lean warn', e); }
      // 3. the ones out on the trail
      try { out.awayRaid = this.awayRaidTick(); } catch (e) { console.warn('awayRaidTick', e); }
      return out;
    },
  };
  Object.assign(Game, methods);

  try {
    const M = (globalThis.Scattering || {}).modifiers;
    if (M && typeof M.collectModifiers === 'function' && !M.collectModifiers._seasonWrapped) {
      const orig = M.collectModifiers;
      const w = function () {
        const mods = orig.apply(this, arguments);
        try {
          const f = Game.state && Game.state.scholar ? Game.seasonFoodFactor() : 1;
          if (f !== 1) mods.push({ target: 'forage.yield', op: 'multiply', value: f, source: 'season' });
        } catch (e) { console.warn('season forage mod', e); }
        return mods;
      };
      w._seasonWrapped = true;
      M.collectModifiers = w;
    }
  } catch (e) { console.warn('season mod wrap', e); }

  try {
    const _progDaily = Game.progDaily;
    Game.progDaily = function () {
      const r = _progDaily ? _progDaily.apply(this, arguments) : undefined;
      try { this.pressureDaily(); } catch (e) { console.warn('pressureDaily', e); }
      return r;
    };
  } catch (e) { console.warn('pressure wrap', e); }
})();
