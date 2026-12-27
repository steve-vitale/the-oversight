// preload, read only (w12 2026-12-27): the bearer's waking cold. Counts
// the day shiver's lines (each one charge of 20 kcal), works out the 12 kcal
// stand-in shiver after each advancePart by the arm's own rule (A: freezing
// air and the roll not 'cold'; B, which has Game.airFreezes: freezing air and
// the night part), and counts rests and rests the cold kept from healing.
// Records the region and the season the run opened in. v2 (coming day):
// counts the morning cold-snap line and the cold-blooded refund with the
// coming dawn's air (day+1, part 0) and the roll, and whether the bearer held
// cold_blooded at the end. v3 (villagers): counts each villager's body.cold_need
// saving (magicDid), its kcal, and how many came before a warm dawn or on a
// clear roll. Writes only $PKGOUT.
const H = require(process.env.ROOT + '/scripts/sim-harness.js'), fs = require('fs'); const L = H.loadGame;
H.loadGame = async function (...a) {
  const r = await L.apply(this, a); const G = r.Game || r;
  const R = { warn: 0, region: null, season0: null, temp0: null, day20: 0, day20Warm: 0, n12: 0, rests: 0, restsCold: 0, restsColdWarm: 0, coldSnapSaid: 0, coldSnapWarm: 0, snapDawnWarm: 0, refunds: 0, refundsDawnWarm: 0, refundsClear: 0, heldColdBlooded: null, vSaves: 0, vSavedKcal: 0, vSavesDawnWarm: 0, vSavesClear: 0, partsFreezingExposed: 0, bySeason: {} };
  const T = () => G.temperature;
  const air = () => { try { return T().tempC(); } catch (e) { R.warn++; return null; } };
  const dawnAhead = () => { try { return T().tempC(((G.state.scholar || {}).day || 1) + 1, 0); } catch (e) { R.warn++; return null; } };
  const seasonId = () => { try { const s = G.season(); return s && s.id; } catch (e) { R.warn++; return null; } };
  const bump = (k, n) => { const s = seasonId() || '?'; const b = R.bySeason[s] || (R.bySeason[s] = {}); b[k] = (b[k] || 0) + (n || 1); };
  const exposed = () => { try {
    let h = G.location === 'haven'; const t = G.playerTile && G.playerTile(); if (t && t.type === 'haven') h = true;
    return !h && !G.shelteredFromSky() && !G.nearFire() && !G.hasAbility('cold_blooded');
  } catch (e) { R.warn++; return false; } };
  const sy = G.say;
  if (typeof sy === 'function') G.say = function (m) {
    try {
      const s = String(m);
      if (R.region == null) { try { const ar = G.activeRegion && G.activeRegion(); R.region = (ar && ar.id) || null; R.season0 = seasonId(); R.temp0 = air(); } catch (e) { R.warn++; } }
      if (/steals your warmth[^]*-20 kcal shivering/.test(s)) { R.day20++; bump('day20'); const t = air(); if (t != null && t >= 0) R.day20Warm++; }
      if (/rest through most of the/.test(s)) { R.rests++; bump('rests'); if (/won't let go/.test(s)) { R.restsCold++; bump('restsCold'); const t = air(); if (t != null && t >= 0) R.restsColdWarm++; } }
      if (/^A cold snap\./.test(s)) { R.coldSnapSaid++; const t = air(); if (t != null && t >= 0) R.coldSnapWarm++; const dc = dawnAhead(); if (dc != null && dc >= 0) R.snapDawnWarm++; }
      if (/^Cold-blooded: your body budgets/.test(s)) { R.refunds++; bump('refunds'); const dc = dawnAhead(); if (dc != null && dc >= 0) R.refundsDawnWarm++; if ((G.state.weather || 'clear') !== 'cold') R.refundsClear++; }
    } catch (e) { R.warn++; }
    return sy.apply(this, arguments);
  };
  const md = G.magicDid;
  if (typeof md === 'function') G.magicDid = function (who, id, d) {
    try { if (id === 'body.cold_need') { R.vSaves++; R.vSavedKcal += (d && d.kcal) || 0; const dc = dawnAhead(); if (dc != null && dc >= 0) R.vSavesDawnWarm++; if ((G.state.weather || 'clear') !== 'cold') R.vSavesClear++; } } catch (e) { R.warn++; }
    return md.apply(this, arguments);
  };
  const ap = G.advancePart;
  if (typeof ap === 'function') G.advancePart = function () {
    const out = ap.apply(this, arguments);
    try {
      if (!G.over) {
        const t = air();
        if (t != null && t < 0 && exposed()) {
          R.partsFreezingExposed++;
          const B = typeof G.airFreezes === 'function';
          if (B ? (G.dayPart >= 3) : ((G.state.weather || 'clear') !== 'cold')) { R.n12++; bump('n12'); }
        }
      }
    } catch (e) { R.warn++; }
    return out;
  };
  process.on('exit', () => { try { R.shiverKcal = R.day20 * 20 + R.n12 * 12; try { R.heldColdBlooded = !!G.hasAbility('cold_blooded'); } catch (e) { R.warn++; } fs.writeFileSync(process.env.PKGOUT, JSON.stringify(R)); } catch (e) { console.error('cold-probe', e); } });
  return r;
};
