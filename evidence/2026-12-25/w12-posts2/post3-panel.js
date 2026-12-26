// preload, read only (w12 2026-12-26): post3-panel = sh-panel (package-64 panel + first sowing) plus the post rule's reads, for posts3's 16.
// Adds: postReads {post:why:count} (first read per person per day), noCoverHolds by Haven size, feverLeftDays and the pantry on those days, coverDays.
// Adds: firstSowDay (game day a bed was first sown, by anyone), sows (beds sown).
// Same file under both arms. Writes only $PKGOUT. Records:
//  every villager death: day, cause, who, whether they were the medic or the garden keeper (on that day
//  or the day before), where they were (with the player, away on their own trip and its purpose, or home)
//  and, in B, whether that trip began on a day they left their post (objPostLeft);
//  patient person-days at Haven (fever or under 70 HP), those on days the medic walked out, patients who
//  turned up after the medic left that day; food into the pantry in total and by source; food brought by
//  the medic and keeper; companion person-days at dusk and of those the days the pantry read empty;
//  who was sent home and for what, food they brought in the 3 days after; cost lines said; dismissals.
const H = require(process.env.ROOT + '/scripts/sim-harness.js'), fs = require('fs'); const L = H.loadGame;
H.loadGame = async function (...a) {
  const r = await L.apply(this, a); const G = r.Game || r;
  const R = { deaths: [], patientDays: 0, patientDaysMedicOut: 0, laterPatients: 0, medicOutDays: 0, keeperOutDays: 0,
    medicKcal: 0, keeperKcal: 0, inKcal: 0, bySrc: {}, companionDays: 0, companionDaysEmpty: 0, emptyDusks: 0,
    sent: [], sentFoodKcal: 0, costSaid: 0, dismissals: 0, postLeft: 0, postLeftDays: null, warn: 0, firstSowDay: null, sows: 0 };
  const v = () => G.state.village || {};
  const day = () => ((G.state || {}).scholar || {}).day || 0;
  const wrap = (n, f) => { const o = G[n]; if (typeof o === 'function') G[n] = function () { return f.call(this, o, arguments); }; };
  const pantryKcal = () => (v().pantry || []).reduce((n, i) => n + (i.kcalEach || 0) * (i.units || 1), 0);
  const patients = () => { const out = []; for (const id of (v().roster || [])) { if (id === G.villagerId) continue; const vp = G.vpOf ? G.vpOf(id) : null; if (vp && vp.dead) continue; if ((v().away || {})[id]) continue; const hp = (v().health || {})[id] ?? 100; if ((v().sick || {})[id] || hp < 70) out.push(id); } return out; };
  // roles seen: id -> last day they held it
  const role = { medic: {}, keeper: {} };
  const seeRoles = () => { try { const d = day(); if (v().medicDuty) role.medic[v().medicDuty] = d; if (v().gardenKeeper) role.keeper[v().gardenKeeper] = d; } catch (e) { R.warn++; } };
  const tripStart = {}; // vid -> {day, purpose, postLeft}
  let postLeftToday = {}; // vid -> day they left post
  let medLeft = { day: -1, at: null }, keeLeft = -1;
  wrap('objPostLeft', function (o, x) { try { postLeftToday[x[0]] = day(); R.postLeft++; } catch (e) { R.warn++; } return o.apply(this, x); });
  wrap('objDepart', function (o, x) {
    const vid = x[0]; seeRoles();
    try {
      if (vid && vid === v().medicDuty && medLeft.day !== day()) { medLeft = { day: day(), at: new Set(patients()) }; R.medicOutDays++; }
      if (vid && vid === v().gardenKeeper && keeLeft !== day()) { keeLeft = day(); R.keeperOutDays++; }
    } catch (e) { R.warn++; }
    const res = o.apply(this, x);
    try { if (vid && (v().away || {})[vid]) tripStart[vid] = { day: day(), purpose: (x[1] || {}).purpose || (x[1] || {}).kind || '?', postLeft: postLeftToday[vid] === day() }; } catch (e) { R.warn++; }
    return res;
  });
  wrap('stockPantry', function (o, x) {
    const b = pantryKcal(); const res = o.apply(this, x);
    try { const d = pantryKcal() - b; if (d > 0) { R.inKcal += d; const k = String(x[1] || '?'); R.bySrc[k] = (R.bySrc[k] || 0) + d; } } catch (e) { R.warn++; }
    return res;
  });
  R.postReads = {}; R.noCoverBySize = {}; R.feverLeftDays = 0; R.feverLeftPantry = []; R.coverDays = null;
  const readSeen = {};
  wrap('objPostRead', function (o, x) {
    const res = o.apply(this, x);
    try { if (res) { const k = x[0] + ':' + day(); if (!readSeen[k]) { readSeen[k] = 1; const kk = res.post + ':' + res.why; R.postReads[kk] = (R.postReads[kk] || 0) + 1;
      if (res.hold && (res.why === 'patient' || res.why === 'beds')) { const n = (v().roster || []).length; R.noCoverBySize[n] = (R.noCoverBySize[n] || 0) + 1; } } } } catch (e) { R.warn++; }
    return res;
  });
  // food cards offered (w12 2026-12-26, lead): distinct food-card ids seen open at a dusk, by kind (goals-probe's FOOD_CARDS)
  // A single-card kind has id = kind (havenLife), so one card is told from the
  // next by its opening words and by a dusk it was not seen (fixed 2026-12-26:
  // the first version merged successive cards into one).
  R.foodCardsSeen = {}; const cardSeen = {}, cardAll = []; let cardPrev = -1;
  const FOODC = ['beg', 'aidbeg', 'favor', 'tribute', 'raiddef', 'justice', 'aidoffer', 'aqoffer'];
  let cardDusk = -1;
  wrap('villagerMealDay', function (o, x) {
    try { const d = day(); if (d !== cardDusk) { cardDusk = d; for (const a of ((G.havenAsks && G.havenAsks()) || [])) { if (!FOODC.includes(a.kind) || (a.kind === 'aqoffer' && !/kcal|food|meat/.test(a.text || ''))) continue; const k = a.kind + '|' + a.id + '|' + String(a.text || '').slice(0, 40); const cur = cardSeen[k]; if (cur && cur.last === cardPrev) cur.last = d; else { const c = { kind: a.kind, first: d, last: d }; cardAll.push(c); cardSeen[k] = c; R.foodCardsSeen[a.kind] = (R.foodCardsSeen[a.kind] || 0) + 1; } } cardPrev = d; } } catch (e) { R.warn++; }
    return o.apply(this, x);
  });
  let feverDay = -1;
  wrap('objDepart', function (o, x) {
    try { const vid = x[0]; if (vid && vid === v().medicDuty && feverDay !== day()) { const sick = (v().roster || []).some(id => id !== vid && id !== G.villagerId && (v().sick || {})[id] && !(v().away || {})[id]); if (sick) { feverDay = day(); R.feverLeftDays++; R.feverLeftPantry.push(Math.round(pantryKcal())); } } } catch (e) { R.warn++; }
    return o.apply(this, x);
  });
  const sentAt = {};
  wrap('sowPlot', function (o, x) {
    let n0 = 0; try { n0 = G.gardenPlots().filter(p => p.pid).length; } catch (e) { R.warn++; }
    const r = o.apply(this, x);
    try { const n1 = G.gardenPlots().filter(p => p.pid).length; if (n1 > n0) { R.sows += n1 - n0; if (R.firstSowDay == null) R.firstSowDay = day(); } } catch (e) { R.warn++; }
    return r;
  });
  wrap('sendHome', function (o, x) {
    const res = o.apply(this, x);
    try { if (res && res.ok) { R.sent.push({ d: day(), vid: x[0], need: res.need || null }); sentAt[x[0]] = day(); } } catch (e) { R.warn++; }
    return res;
  });
  let dusk = -1;
  wrap('villagerMealDay', function (o, x) {
    try {
      const d = day();
      if (dusk !== d) {
        dusk = d; seeRoles();
        const ps = patients(); R.patientDays += ps.length;
        if (medLeft.day === d) { R.patientDaysMedicOut += ps.length; R.laterPatients += ps.filter(p => !medLeft.at.has(p) && p !== v().medicDuty).length; }
        const fb = (id) => { try { return id ? (G.foodBroughtToday(id) || 0) : 0; } catch (e) { return 0; } };
        R.medicKcal += fb(v().medicDuty); R.keeperKcal += fb(v().gardenKeeper);
        const withYou = new Set([...(v().party || []), ...(v().followers || [])]);
        const empty = pantryKcal() <= 0;
        if (empty) R.emptyDusks++;
        R.companionDays += withYou.size; if (empty) R.companionDaysEmpty += withYou.size;
        for (const [id, sd] of Object.entries(sentAt)) {
          if (d - sd > 3) { delete sentAt[id]; continue; }
          R.sentFoodKcal += fb(id);
        }
      }
    } catch (e) { R.warn++; }
    return o.apply(this, x);
  });
  const oTele = G.tele;
  G.tele = function (type, data) {
    // read the place before the death changes it
    let rec = null;
    try {
      if (type === 'death' && data && data.kind === 'villager') {
        const id = data.who, d = day(), vv = v();
        const was = (m) => m[id] != null && d - m[id] <= 1;
        const away = (vv.away || {})[id];
        const withYou = (vv.party || []).includes(id) || (vv.followers || []).includes(id);
        const t = tripStart[id];
        rec = { d, cause: data.cause || '?', who: id, player: !!data.player,
          role: was(role.medic) ? 'medic' : (was(role.keeper) ? 'keeper' : 'other'),
          where: withYou ? 'with-player' : (away ? 'own-trip' : 'home'),
          purpose: away ? (away.purpose || (t && t.purpose) || '?') : null,
          tripDay: away && t ? t.day : null, postLeftTrip: !!(away && t && t.postLeft) };
      }
    } catch (e) { R.warn++; }
    const res = oTele.apply(this, arguments);
    if (rec) R.deaths.push(rec);
    return res;
  };
  process.on('exit', () => { try { R.costSaid = v().partyCostSaid || 0; R.dismissals = (v().dismissals || []).length; R.postLeftDays = v().postLeftDays || null; R.coverDays = v().postCoverDays || null; } catch (e) { R.warn++; }
    // days a food card stays open (dusks seen, first to last) and cards still open at the last dusk, by kind
    try { R.foodCardDays = {}; R.foodCardMaxDays = {}; R.foodCardsOpenAtEnd = {}; for (const c of cardAll) { const n = c.last - c.first + 1; R.foodCardDays[c.kind] = (R.foodCardDays[c.kind] || 0) + n; R.foodCardMaxDays[c.kind] = Math.max(R.foodCardMaxDays[c.kind] || 0, n); if (c.last === cardDusk) R.foodCardsOpenAtEnd[c.kind] = (R.foodCardsOpenAtEnd[c.kind] || 0) + 1; } } catch (e) { R.warn++; } fs.writeFileSync(process.env.PKGOUT, JSON.stringify(R)); });
  return r;
};
