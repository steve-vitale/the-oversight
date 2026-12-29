// @ontology
// system: green-field
// description: The agreed sketch's pieces for the green field (Steve 2026-12-27: main play screen "World map + detail grid", trip length "Grows over the run", Haven on screen "Both"; 2026-12-29 "We agreed on a sketch for a reason"). Each piece reads the game's own systems and numbers; app.js draws them on the classic field.
// provides:
//   - worldInset(r) -> {r, rows:[[{x, y, seen:'visited'|'shared'|null, type, haven, village, you}]]}: the world map around the bearer, (2r+1) tiles square, for the field's corner; only seen ground has a type
//   - homeReach() -> {home:true} | {noWay:true, why} | {legs, ticks, nights, dark, needKcal, needHyd, haveKcal, haveHyd, foodKcal, waterL, verdict:'enough'|'tight'|'short'}: what you carry against the walk back to Haven, by the game's own way home (journeyHomePlan) and its own night costs (calories.js dailyNeed, hydrationBurn; metabolicDaily)
// consumes:
//   - tileAt(x, y), mapSeen(x, y) (game.js); the bearer's world tile (map px/py)
//   - state.village.px/py (Haven's tile), state.otherVillages (generated, seen)
//   - journeyHomePlan(), journeyNoWayHome() (journeys.js): the way back, its legs, ticks and walking kcal
//   - Scattering.calories.dailyNeed, hydrationBurn (engine/calories.js); metabolicDaily(), isSpoiled(), kcalShown() (game.js, food.js); TIME.TICKS_PER_DAY, TICKS_PER_PART
//   - scholar.kcal, hydration, inventory (kcalEach, units, edible), water bottles (liters)
// rules:
//   - knowledge_only: a tile the bearer has not seen (mapSeen null) shows no type, no village and no Haven; fog is fog (Steve 2026-10-06 "only tiles you've WALKED IN reveal"; "If you don't know, it doesn't show.") (code: worldInset)
//   - home_costs_are_the_nights: the walk back costs its legs' walking kcal (journeyHomePlan); every night it crosses (the day's 512 ticks run out on the way) costs a night's eating and drinking at the overnight rates (dailyNeed + metabolicDaily kcal, hydrationBurn), against the belly (kcal) and food you carry and your hydration plus 50 a carried litre (the drink's own +50 per litre). Enough with a night's food to spare, or no night out, is enough; less spare is tight; less than needed is short (the sketch's own ok / tight / short). (code: homeReach)
(function () {
  'use strict';
  const S = globalThis.Scattering;
  if (!S || !S.Game) return;
  const G = S.Game;

  Object.assign(G, {
    // The world map around the bearer, for the field's corner: the same
    // fog as the full world map (renderMap) and the same Haven tile.
    worldInset(r) {
      r = Math.max(1, Math.min(4, (r >>> 0) || 2));
      const m = this.map || {}, v = this.state.village || {};
      const hx = v.px ?? 4, hy = v.py ?? 4;
      const rows = [];
      for (let y = m.py - r; y <= m.py + r; y++) {
        const row = [];
        for (let x = m.px - r; x <= m.px + r; x++) {
          const seen = this.mapSeen(x, y);
          let t = null;
          try { t = seen ? this.tileAt(x, y) : null; } catch (e) { console.warn('[greenField] tile', e && e.message); t = null; }
          const village = seen ? (this.state.otherVillages || []).find(o => o.x === x && o.y === y && o.generated && o.id !== 'haven') : null;
          row.push({
            x, y, seen,
            type: t ? (t.type || null) : null,
            haven: !!seen && ((x === hx && y === hy) || !!(t && t.type === 'haven')),
            village: village ? (village.name || 'a village') : null,
            you: x === m.px && y === m.py,
          });
        }
        rows.push(row);
      }
      return { r, rows };
    },

    // CAN I GET HOME (the agreed sketch's home line): what you carry
    // against the walk back, priced by the game's own way home and its own
    // overnight costs. Food you cannot name as food (edible false, or a
    // plant whose food value you do not know) and spoiled food do not count.
    homeReach() {
      const v = this.state.village || {}, s = this.state.scholar || {};
      const hx = v.px ?? 4, hy = v.py ?? 4;
      if (this.map.px === hx && this.map.py === hy) return { home: true };
      const plan = this.journeyHomePlan ? this.journeyHomePlan() : null;
      if (!plan) return { noWay: true, why: (this.journeyNoWayHome && this.journeyNoWayHome()) || 'No way home from here that you know of.' };
      const T = this.TIME || { TICKS_PER_DAY: 512, TICKS_PER_PART: 128 };
      const at = (s.dayTicks || 0) + plan.ticks;
      const nights = Math.floor(at / T.TICKS_PER_DAY);
      const C = S.calories || {};
      const nightKcal = (C.dailyNeed ? C.dailyNeed(s) : 2200) + (this.metabolicDaily ? this.metabolicDaily() : 0);
      const nightHyd = C.hydrationBurn ? C.hydrationBurn(s, { weather: this.state.weather, dayTicks: T.TICKS_PER_DAY }) : 58;
      const needKcal = plan.kcal + nights * nightKcal, needHyd = nights * nightHyd;
      let foodKcal = 0;
      for (const it of (s.inventory || [])) {
        if (!it || !(it.kcalEach > 0) || it.edible === false) continue;
        try { if (this.isSpoiled && this.isSpoiled(it)) continue; if (this.kcalShown && !this.kcalShown(it)) continue; } catch (e) { console.warn('[greenField] food', e && e.message); continue; }
        foodKcal += (it.units ?? 1) * it.kcalEach;
      }
      const waterL = (s.water || []).reduce((t, b) => t + (b && b.liters > 0 ? b.liters : 1), 0);
      const haveKcal = Math.max(0, s.kcal || 0) + foodKcal, haveHyd = Math.max(0, s.hydration || 0) + 50 * waterL;
      const enough = haveKcal >= needKcal && haveHyd >= needHyd;
      const spare = nights === 0 || (haveKcal - needKcal >= nightKcal && haveHyd - needHyd >= nightHyd);
      return {
        legs: plan.legs, ticks: plan.ticks, nights, dark: at >= 3 * (T.TICKS_PER_PART || 128),
        needKcal, needHyd, haveKcal, haveHyd, foodKcal, waterL,
        verdict: !enough ? 'short' : spare ? 'enough' : 'tight',
      };
    },
  });
})();
