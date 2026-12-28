// read-only: why a resident's day of eating falls short of their need with food in the bins
'use strict';
module.exports = function (G) {
  const M = { days: 0, fasting: 0, away: 0, full: 0, short: 0, shortBinsHad: 0, shortSum: 0, drawShort: 0, drawWant: 0, drawTaken: 0, byRhythm: {}, potSharer: 0, shortReasons: {} };
  const pd = G.pantryDraw; let inMeal = null;
  G.pantryDraw = function (v, want) { const r = pd.apply(this, arguments); if (inMeal) { inMeal.want += want || 0; inMeal.taken += (r && r.taken) || 0; } return r; };
  const vm = G.villagerMealDay;
  G.villagerMealDay = function (vid, person, v) {
    const away = !!(v.away && v.away[vid]);
    const pk = (v.pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0);
    const fr = inMeal = { want: 0, taken: 0 };
    let need = 0; try { need = G.tableNeed(vid, { person, healthFactor: 1, away }); } catch (e) { console.warn('[meal-why]', e.message); }
    const r = vm.apply(this, arguments); inMeal = null;
    M.days++;
    const rh = G.mealRhythm ? G.mealRhythm(vid) : '?'; M.byRhythm[rh] = (M.byRhythm[rh] || 0) + 1;
    if (r && r.pot) M.potSharer++;
    if (r && r.fasting) { M.fasting++; return r; }
    if (away) { M.away++; return r; }
    const ate = (r && r.ate) || 0;
    if (ate >= 0.95 * need) { M.full++; return r; }
    M.short++; M.shortSum += need - ate; if (pk > need) M.shortBinsHad++;
    M.drawWant += fr.want; M.drawTaken += fr.taken; if (fr.taken < fr.want - 1) M.drawShort++;
    const why = fr.want === 0 ? 'drew nothing from the pantry' : fr.taken < fr.want * 0.95 ? 'pantry draw came back short' : 'drew what it asked (asked under need)';
    M.shortReasons[why] = (M.shortReasons[why] || 0) + 1;
    return r;
  };
  return { out: () => M };
};
