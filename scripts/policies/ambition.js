// policies/ambition.js — the AMBITION layer of the reference bot (2026-11-16).
//
// Steve 2026-11-16: "We need our sims playing the whole game." Earlier: "Are
// our simulations acting like players and trying for higher grade victories?"
//
// A 64-seed coverage audit of reference (capable + one rule per system)
// found a bot that survives well and takes the first seat the Table offers:
// no god intent in the draft (classes in 4/64 runs), no capstone ever
// delivered, wave-5 work left to chance, no peer bonds proposed (so the
// trade charter could never exist) and a full-seat hold that let go at the
// first standing shortfall. This module is the ambitious player's plan,
// written as plain rules a person reads off the screen. Every read is the
// game's own (godpath.js holderJobPaths / godpathClass / godpathDeedStatus,
// ladder.js ladderCapstoneReady, table.js tablePreview, progression.js
// deedGateReady / deedState, hierarchy.js knowsVillage / linkWith); nothing
// here reimplements a game rule or reads a hidden roll.
//
//   A1 GOD INTENT. Before a class is named, pick the path the bearer is
//      already leaning to: held magic abilities first (3 per ability), the
//      old job's path next (2), and a small tie-break toward paths whose
//      deed this bot can actually work (explorer, socialite, drifter,
//      survivalist, miser). Locked once two abilities of it are held or on
//      day 15; a named class always wins. The draft then prefers, in order,
//      the chosen subclass's payoff, the rest of that subclass, the rest of
//      the path (capable's own ctx.capOfferPriority hook, which also swaps
//      out an off-path ability when the slots are full).
//   A2 DRAFT FOR THE PATH. A level-up sheet with nothing on the path is
//      rerolled once while the stomach stays above reserve after paying
//      (the same reserve capable's own reroll rule uses).
//   A3 WORK THE DEED. The named god's deed, where a player's plain act does
//      it, read from paths.<p>.god.deed.event (godpathDeedHint is kept in
//      ctx.ambDeedHint): Voice of the Relay claims the office; All-Seeing
//      teaches a plant they discovered in the field to someone who does not
//      know it; the Between walks the late-war hunt (A6) at a wave-3+ kind
//      bigger than the bearer and lets capable's flee carry it out.
//   A4 CAPSTONES. Buy the feast bundle from the pantry (8,000 kcal) when the
//      pantry can carry it with a week of village meals behind it; deliver
//      the feast embassy or the trade charter once the lesser seat is ready
//      and either reads ready (they cost nothing at delivery; the delivery
//      opens the Table's mercy window, which belongs before the seat);
//      deliver the military tribute (two living veterans) only when it is
//      the last thing the full seat wants, or when every other bar but the
//      wave-5 pair is met.
//   A5 PEER BONDS. From day 20, once a day, propose a trade charter to a
//      known village Haven is not bound to and that knows Haven's name
//      (opinion 10+), at most once per village per 10 days, while the LEAD
//      road has under two subordinates (one road, so the bonds add up).
//      Three seasoned charters are the Charter national beat (the base
//      already signs it), which is national standing and the trade-charter
//      capstone in one.
//   A6 THE LATE WAR. While the full seat still wants wave-4 (3 kinds) or
//      wave-5 (2 kinds) and that wave walks the map: once a day, fit and in
//      daylight (80% health, half a stomach), walk at most five nodes to a
//      kind not yet faced and start the fight. An engagement is recorded the
//      moment the fight starts ("fleeing still counts"); capable's flee
//      takes the bearer out when it is outmatched.
//   A7 CONTESTS. Until three contests are survived, step into the light
//      unless hurt (under 45%, or an extreme billing under 70%).
//   A8 HOLD FOR THE FULL SEAT. With the lesser seat ready, hold while the
//      full seat's shortfall keeps moving (any line of it changed in the
//      last 21 days), the village holds (6+ people, under 3 lost waiting,
//      overtime under 3 weeks) and the day is under 130. A stalled
//      shortfall, a weak village or the late day let the base sit (price
//      judgment still applies).
//
// Counters: ctx.amb* (ambitionSummary). Errors: ctx.capErrors via note().
// No randomness of its own.
'use strict';
const C = require('./competent');

function bump(ctx, k, n) { ctx[k] = (ctx[k] || 0) + (n == null ? 1 : n); }
function bumpMap(ctx, k, key) { const m = ctx[k] || (ctx[k] = {}); m[key] = (m[key] || 0) + 1; }
function note(ctx, msg) {
  const a = ctx.capErrors || (ctx.capErrors = []);
  ctx.ambErrorCount = (ctx.ambErrorCount || 0) + 1;
  if (a.length < 40) a.push('amb ' + String(msg).slice(0, 150));
}
function guard(ctx, name, fn) {
  if (process.env.AMBITION_OFF && (',' + process.env.AMBITION_OFF + ',').indexOf(',' + name + ',') >= 0) return undefined;
  try { return fn(); } catch (e) { note(ctx, name + ': ' + (e && e.message)); return undefined; }
}
const has = (Game, fn) => typeof Game[fn] === 'function';
const S = (Game) => Game.state.scholar || {};
const V = (Game) => Game.state.village || {};
const day = (Game) => S(Game).day || 0;
const inFight = (Game) => !!(Game.tbfight && !Game.tbfight.over);
const busy = (Game) => !!(Game.over || inFight(Game) || Game.state.activeContest || S(Game).tableChoices);
function pantryKcal(Game) { return (V(Game).pantry || []).reduce((t, i) => t + (i.kcalEach || 0) * (i.units || 1), 0); }
function hpFrac(Game) { const s = S(Game); return (s.health || 0) / Math.max(1, (has(Game, 'maxHealth') ? Game.maxHealth() : s.maxHealth) || 100); }
function kcalFrac(Game) { const s = S(Game); return (s.kcal || 0) / Math.max(1, has(Game, 'kcalCap') ? Game.kcalCap() : 3000); }
function atHaven(Game) { return has(Game, 'playerAtHaven') ? !!Game.playerAtHaven() : false; }
function rosterN(Game) { return (V(Game).roster || []).length; }
function oncePer(ctx, key, stamp) { const k = '_ambOnce_' + key; if (ctx[k] === stamp) return false; ctx[k] = stamp; return true; }

// ---------- A1 GOD INTENT ----------
const WORKABLE = { explorer: 1, socialite: 1, drifter: 1, survivalist: 1, miser: 1 };
function gp(Game) { return (Game.data && Game.data.godpaths) || null; }
function magicOf(Game, id) {
  const d = ((Game.data || {}).abilities || []).find(a => a && a.id === id);
  return d && d.lane === 'magic' && d.path ? d : null;
}
function heldIds(Game) {
  return (S(Game).abilities || []).map(e => (e && (e.evolvedFrom || e.id)) || e).filter(Boolean);
}
function pathCounts(Game) {
  const c = {}, subs = {};
  for (const id of heldIds(Game)) {
    const d = magicOf(Game, id);
    if (!d) continue;
    c[d.path] = (c[d.path] || 0) + 1;
    if (d.subclass) { subs[d.path] = subs[d.path] || {}; subs[d.path][d.subclass] = (subs[d.path][d.subclass] || 0) + 1; }
  }
  return { c, subs };
}
function choosePath(Game, ctx) {
  const D = gp(Game);
  if (!D || !D.paths) return null;
  let cls = null;
  try { cls = has(Game, 'godpathClass') ? Game.godpathClass('player') : null; } catch (e) { cls = null; }
  if (cls && !cls.lapsed && cls.path) return { path: cls.path, sub: cls.subclass, why: 'class' };
  const { c, subs } = pathCounts(Game);
  if (ctx.ambPath && ctx._ambLocked) {
    const sb = subs[ctx.ambPath] || {};
    const sub = Object.keys(sb).sort((a, b) => sb[b] - sb[a])[0] || ctx.ambSub || null;
    return { path: ctx.ambPath, sub, why: 'locked' };
  }
  let jobs = [];
  try { jobs = has(Game, 'holderJobPaths') ? (Game.holderJobPaths('player') || []) : []; } catch (e) { jobs = []; }
  let best = null;
  for (const p of Object.keys(D.paths)) {
    const sc = 3 * (c[p] || 0) + (jobs.indexOf(p) >= 0 ? 2 : 0) + (WORKABLE[p] ? 0.5 : 0);
    if (!best || sc > best.sc) best = { p, sc };
  }
  if (!best) return null;
  const sb = subs[best.p] || {};
  let sub = Object.keys(sb).sort((a, b) => sb[b] - sb[a])[0] || null;
  if (!sub) sub = Object.keys((D.paths[best.p] || {}).subclasses || {})[0] || null;
  if ((c[best.p] || 0) >= 2 || day(Game) >= 15) ctx._ambLocked = 1;
  return { path: best.p, sub, why: (c[best.p] ? 'held' : (jobs.indexOf(best.p) >= 0 ? 'job' : 'lean')) };
}
function priorityFor(Game, path, sub) {
  const D = gp(Game);
  const pdef = (D.paths || {})[path] || {};
  const pay = ((pdef.subclasses || {})[sub] || {}).payoff;
  const all = ((Game.data || {}).abilities || []).filter(a => a && a.lane === 'magic' && a.path === path);
  const out = [];
  if (pay) out.push(pay);
  for (const a of all) if (a.subclass === sub && out.indexOf(a.id) < 0) out.push(a.id);
  for (const a of all) if (out.indexOf(a.id) < 0) out.push(a.id);
  return out;
}
function godIntent(Game, ctx) {
  if (process.env.AMBITION_INTENT === '0') return;
  const pick = choosePath(Game, ctx);
  if (!pick) return;
  if (ctx.ambPath !== pick.path) { if (ctx.ambPath) bump(ctx, 'ambPathChanges'); ctx.ambPathWhy = pick.why; ctx.ambPathDay = day(Game); }
  ctx.ambPath = pick.path; ctx.ambSub = pick.sub;
  ctx.capOfferPriority = priorityFor(Game, pick.path, pick.sub);
  const { c } = pathCounts(Game);
  ctx.ambPathHeld = c[pick.path] || 0;
  try { const cls = Game.godpathClass && Game.godpathClass('player'); if (cls && !cls.lapsed && !ctx.ambClassDay) { ctx.ambClassDay = day(Game); ctx.ambClass = cls.path + ':' + cls.subclass; } } catch (e) { note(ctx, 'class read: ' + e.message); }
}

// ---------- A2 DRAFT FOR THE PATH ----------
function draftForPath(Game, ctx) {
  if (!ctx.ambPath || !has(Game, 'rerollOffers') || !has(Game, 'draftStatus') || !has(Game, 'isLevelUpSheet')) return;
  const s = S(Game), ch = s.abilityChoices;
  if (!ch || !ch.length || !Game.isLevelUpSheet()) return;
  const key = String(ch[0].src) + '|' + ch[0].level;
  if (ctx._ambDraftKey === key) return; // one reroll per sheet, ours or capable's
  const held = heldIds(Game);
  const pri = ctx.capOfferPriority || [];
  if (ch.some(o => pri.indexOf(o.id) >= 0 && held.indexOf(o.id) < 0)) return; // the path is on the sheet
  ctx._ambDraftKey = key;
  const st = Game.draftStatus() || {};
  const cap = has(Game, 'kcalCap') ? Game.kcalCap() : 3000;
  const reserve = Math.max(1200, cap * 0.5);
  if (!(st.reroll && st.reroll.ok && (s.kcal || 0) - (st.reroll.kcal || 0) >= reserve)) { bump(ctx, 'ambDraftOffPathKept'); return; }
  // capable's own reroll rule must not spend a second reroll on this sheet
  ctx._capDraftKey = key; ctx._capDraftRerolled = true; ctx._capDraftBanished = false;
  if (Game.rerollOffers()) { bump(ctx, 'ambDraftRerolls'); if ((S(Game).abilityChoices || []).some(o => pri.indexOf(o.id) >= 0)) bump(ctx, 'ambDraftRerollHits'); }
}

// ---------- A3 WORK THE DEED ----------
function workTheDeed(Game, ctx) {
  if (busy(Game)) return;
  let cls = null;
  try { cls = has(Game, 'godpathClass') ? Game.godpathClass('player') : null; } catch (e) { cls = null; }
  if (!cls || cls.lapsed) return;
  const D = gp(Game) || {};
  const god = (((D.paths || {})[cls.path] || {}).god) || {};
  let st = null;
  try { st = has(Game, 'godpathDeedStatus') ? Game.godpathDeedStatus(Game.villagerId, god.id) : null; } catch (e) { st = null; }
  if (st && st.complete) { if (!ctx.ambDeedDay) { ctx.ambDeedDay = day(Game); ctx.ambDeedGod = god.id; } return; }
  const ev = (god.deed || {}).event;
  try { ctx.ambDeedHint = String((has(Game, 'godpathDeedHint') && Game.godpathDeedHint('player')) || '').slice(0, 120); } catch (e) { note(ctx, 'deed hint: ' + e.message); }
  ctx.ambDeedEvent = ev || null;
  // The Between: escape a fresh monster that opens above the bearer's full
  // capacity. The late-war walk (A6) is that act; while the deed is open it
  // may also pick a wave-3+ kind already faced.
  ctx._ambEscapeHunt = ev === 'outmatched_escape' ? 1 : 0;
  if (ev === 'relay_office') {
    if (has(Game, 'switchboardAvailable') && Game.switchboardAvailable() && has(Game, 'claimRelay') && rosterN(Game) >= 4 && oncePer(ctx, 'relay', day(Game))) {
      const r = Game.claimRelay(); bumpMap(ctx, 'ambDeedActs', 'relay:' + r);
    }
  } else if (ev === 'field_truth_shared') {
    const disc = ((V(Game).godpathFieldDiscoveries || {})[Game.villagerId]) || {};
    const pids = Object.keys(disc);
    if (!pids.length || !atHaven(Game) || !has(Game, 'teachPlant') || !oncePer(ctx, 'teach', day(Game))) return;
    const me = Game.villagerId;
    for (const vid of (V(Game).roster || [])) {
      if (!vid || vid === me || (V(Game).away || {})[vid]) continue;
      const p = has(Game, 'getPerson') ? Game.getPerson(vid) : null;
      if (!p || p.dead) continue;
      Game.teachPlant(vid, pids[0]); bumpMap(ctx, 'ambDeedActs', 'teach');
      break;
    }
  }
}

// ---------- A4 CAPSTONES ----------
function fullMissing(pv) {
  return String((pv && pv.fullShortfall) || '').replace(/^[^:]*:\s*/, '').replace(/\.$/, '').split(';').map(x => x.trim()).filter(Boolean);
}
function capstones(Game, ctx) {
  if (busy(Game) || !has(Game, 'ladderCapstoneReady') || !has(Game, 'ladderDeliverCapstone')) return;
  const pg = has(Game, 'progState') ? Game.progState() : {};
  if (pg.ladderCapstone || pg.tableDone) return;
  // The delivery opens the Table's mercy window (table.js tableActive: no
  // raid or roaming monster kills villagers from delivery to the finale),
  // which the design places "between the delivery and the seat". So the
  // capstone waits until the lesser seat is ready: a delivery on day 15
  // would freeze the world for the rest of the run (measured 2026-11-16).
  let pv0 = null;
  try { pv0 = has(Game, 'tablePreview') ? Game.tablePreview() : null; } catch (e) { pv0 = null; }
  const seatNear = !!(pv0 && pv0.ready);
  const fe = Game.ladderCapstoneReady('feast_embassy') || {};
  // the bundle, bought outright from the pantry
  if (!fe.ready && fe.reason === 'no-bundle-feast' && day(Game) >= 30 && atHaven(Game) && has(Game, 'feastBundleBuyOut')) {
    const reserve = Math.max(6000, rosterN(Game) * 1500);
    if (pantryKcal(Game) >= 8000 + reserve) {
      const r = Game.feastBundleBuyOut() || {};
      bump(ctx, r.ok ? 'ambBundleBought' : 'ambBundleRefused');
    }
  }
  if (!seatNear) { bump(ctx, 'ambCapstoneWaitsForSeat'); return; }
  for (const kind of ['feast_embassy', 'trade_charter']) {
    const rd = Game.ladderCapstoneReady(kind) || {};
    if (!rd.ready) { bumpMap(ctx, 'ambCapstoneWhy', kind + ':' + rd.reason); continue; }
    const r = Game.ladderDeliverCapstone(kind) || {};
    if (r.ok) { bump(ctx, 'ambCapstoneDelivered'); ctx.ambCapstoneKind = kind; ctx.ambCapstoneDay = day(Game); return; }
    bumpMap(ctx, 'ambCapstoneRefused', kind + ':' + r.reason);
  }
  const mt = Game.ladderCapstoneReady('military_tribute') || {};
  if (!mt.ready || (mt.payable | 0) < 2) { bumpMap(ctx, 'ambCapstoneWhy', 'military_tribute:' + (mt.ready ? 'unpayable' : mt.reason)); return; }
  const miss = fullMissing(pv0);
  if (!miss.length || !miss.every(m => /capstone|wave-5/.test(m))) { bump(ctx, 'ambTributeHeld'); return; }
  const r = Game.ladderDeliverCapstone('military_tribute') || {};
  if (r.ok) { bump(ctx, 'ambCapstoneDelivered'); ctx.ambCapstoneKind = 'military_tribute'; ctx.ambCapstoneDay = day(Game); }
  else bumpMap(ctx, 'ambCapstoneRefused', 'military_tribute:' + r.reason);
}

// ---------- A5 PEER BONDS ----------
function peerBonds(Game, ctx) {
  if (busy(Game) || !has(Game, 'proposeTrade') || !has(Game, 'knowsVillage') || !has(Game, 'linkWith')) return;
  const st = Game.state, d = day(Game);
  if (d < 20 || st.pendingCounter || st.pendingAccord || st.pendingNational || st.nationalLive || st.globalLive) return;
  if (S(Game).exiled || !atHaven(Game) || pantryKcal(Game) < 6000) return;
  let links = [];
  try { links = (has(Game, 'hierarchyState') ? Game.hierarchyState() : []) || []; } catch (e) { links = []; }
  const active = links.filter(l => l && l.status === 'active');
  if (active.filter(l => l.primary === 'haven').length >= 2) return; // the LEAD road is the one being built
  if (active.filter(l => l.kind === 'trade').length >= 3) return;
  if (!oncePer(ctx, 'peer', d)) return;
  const cool = ctx._ambPeerCool || (ctx._ambPeerCool = {});
  const cands = (st.otherVillages || []).filter(v => v && v.id !== 'haven' && Game.knowsVillage(v, has(Game, 'playerKnowerId') ? Game.playerKnowerId() : undefined)
    && !Game.linkWith(v.id) && (v.opinion || 0) >= 10 && !((cool[v.id] || -99) + 10 > d))
    .sort((a, b) => (b.opinion || 0) - (a.opinion || 0));
  const t = cands[0];
  if (!t) { bump(ctx, 'ambPeerNoTarget'); courtAFire(Game, ctx); return; }
  cool[t.id] = d;
  const r = Game.proposeTrade(t.id);
  bump(ctx, 'ambPeerProposals');
  bumpMap(ctx, 'ambPeerResults', r == null ? 'declined' : (typeof r === 'string' ? r : 'formed'));
}

// A5b COURTSHIP: no village knows Haven well enough for a charter, so walk
// to the nearest known, unlinked one (at most 6 nodes, fit, daylight) once a
// week and sit at its fire (studyVillageCodex: +3 the first time, +2 a visit
// after, a week apart, to 15). The walk home is the base policy's job.
function courtAFire(Game, ctx) {
  if (process.env.AMBITION_COURT === '0' || !has(Game, 'studyVillageCodex') || !C.walkTo) return;
  if (hpFrac(Game) < 0.8 || kcalFrac(Game) < 0.5) return;
  const d = day(Game), last = ctx._ambCourtDay;
  if (last != null && d - last < 7) return;
  const px = Game.map.px, py = Game.map.py, kid = has(Game, 'playerKnowerId') ? Game.playerKnowerId() : undefined;
  const cands = (Game.state.otherVillages || []).filter(v => v && v.id !== 'haven' && v.codex && Number.isFinite(v.x)
    && Game.knowsVillage(v, kid) && !Game.linkWith(v.id) && (v.opinion || 0) > -20 && (v.opinion || 0) < 15)
    .map(v => ({ v, dist: Math.abs(v.x - px) + Math.abs(v.y - py) })).filter(o => o.dist <= 6)
    .sort((a, b) => a.dist - b.dist);
  const t = cands[0] && cands[0].v;
  if (!t) { bump(ctx, 'ambCourtNoTarget'); return; }
  ctx._ambCourtDay = d;
  try { C.walkTo(Game, t.x, t.y); } catch (e) { note(ctx, 'court walk: ' + e.message); return; }
  if (busy(Game) || Math.abs(t.x - Game.map.px) + Math.abs(t.y - Game.map.py) > 2) { bump(ctx, 'ambCourtShort'); return; }
  const before = t.opinion || 0;
  Game.studyVillageCodex(t.id);
  bump(ctx, 'ambCourtVisits');
  if ((t.opinion || 0) > before) bump(ctx, 'ambCourtWarmed');
}

// ---------- A6 THE LATE WAR ----------
function monHp(md) { const h = md && md.hp; return Array.isArray(h) ? Math.min.apply(null, h) : (+h || 0); }
const LATE_BAR = { 4: 3, 5: 2 }; // deedGateReady: 3 kinds of wave 4, 2 of wave 5
function lateWar(Game, ctx, walkAndFight) {
  if (process.env.AMBITION_LATEWAR === '0') return;
  if (busy(Game) || !walkAndFight || !has(Game, 'worldMonsters') || !has(Game, 'deedGateReady')) return;
  const pg = has(Game, 'progState') ? Game.progState() : {};
  if (pg.tableDone) return;
  const g = Game.deedGateReady() || {};
  const uw = has(Game, 'unlockedWave') ? Game.unlockedWave() : 1;
  const short = {};
  if (uw >= 4 && (g.w4 | 0) < LATE_BAR[4]) short[4] = 1;
  if (uw >= 5 && (g.w5 | 0) < LATE_BAR[5]) short[5] = 1;
  const escape = !!ctx._ambEscapeHunt;
  if (!short[4] && !short[5] && !escape) return;
  if (hpFrac(Game) < 0.8 || kcalFrac(Game) < 0.5 || Game.dayPart === 3) return;
  if (!oncePer(ctx, 'latewar', day(Game))) return;
  const faced = ((Game.deedState && Game.deedState()) || {}).wavesFaced || {};
  const px = Game.map.px, py = Game.map.py;
  const cands = [];
  for (const m of (Game.worldMonsters() || [])) {
    if (!m || !m.id || m.tx == null) continue;
    const md = ((Game.data || {}).monsters || []).find(x => x && x.id === m.id);
    const w = (md && md.wave) || 1;
    const forBar = short[w] && !faced[m.id];
    const forDeed = escape && w >= 3 && w <= uw && monHp(md) > (has(Game, 'maxHealth') ? Game.maxHealth() : 100);
    if (!forBar && !forDeed) continue;
    let t = null;
    try { t = Game.tileAt(m.tx, m.ty); } catch (e) { t = null; }
    if (t && (t.type === 'haven' || t.isHaven)) continue;
    const dist = Math.abs(m.tx - px) + Math.abs(m.ty - py);
    if (dist > 5) continue;
    cands.push({ m, w, dist });
  }
  if (!cands.length) { bump(ctx, 'ambLateWarNoTarget'); return; }
  cands.sort((a, b) => (a.dist - b.dist) || (a.w - b.w));
  const tg = cands[0];
  bump(ctx, 'ambLateWarSorties');
  const r = walkAndFight(Game, ctx, tg.m);
  if (r === 'noticed' || r === 'ambushed' || (r && r.fighting)) { bumpMap(ctx, 'ambLateWarFights', 'w' + tg.w); }
  else bumpMap(ctx, 'ambLateWarMiss', String(r));
}

// ---------- A7 CONTESTS ----------
// Returns true when it answered the participate/refuse screen.
function enterContest(Game, ctx) {
  const ac = Game.state && Game.state.activeContest;
  if (!ac || ac.phase === 'done' || inFight(Game)) return false;
  if (ac.participant && ac.participant !== 'player') return false;
  const phase = (ac.phases || [])[ac.phaseIdx || 0];
  const chs = (phase && phase.choices) || [];
  const refuseIdx = chs.findIndex(ch => ch && ch.next === 'REFUSE');
  if (refuseIdx < 0) return false;
  const survived = ((Game.deedState && Game.deedState()) || {}).contestsSurvived | 0;
  if (survived >= 3) return false; // the base's own judgment from here
  let risk = 'medium';
  try { const c = (has(Game, 'contestPool') ? Game.contestPool() : []).find(x => x && x.id === ac.contestId); risk = (c && c.risk) || 'medium'; } catch (e) { risk = 'medium'; }
  const hp = hpFrac(Game);
  if (hp < 0.45 || (risk === 'extreme' && hp < 0.7)) { bump(ctx, 'ambContestStoodDown'); return false; }
  const go = chs.findIndex((ch, i) => i !== refuseIdx && ch && !ch.locked);
  if (go < 0) return false;
  Game.contestChoose(go);
  bump(ctx, 'ambContestEntered'); bumpMap(ctx, 'ambContestRisk', risk);
  return true;
}

// ---------- A8 HOLD FOR THE FULL SEAT ----------
const HOLD_LASTDAY = 130, HOLD_STALL = 21;
function holdFull(Game, ctx, pv, missing) {
  if (process.env.AMBITION_HOLD === '0') return false;
  if (!pv || pv.fullReady || pv.key || !missing.length) return false;
  const d = day(Game);
  const sig = missing.join(';');
  if (ctx._ambMissSig !== sig) { ctx._ambMissSig = sig; ctx._ambMissDay = d; bump(ctx, 'ambHoldProgress'); }
  let why = null;
  if (d >= HOLD_LASTDAY) why = 'late';
  else if ((pv.overtime | 0) >= 3) why = 'overtime';
  else if ((pv.losses | 0) >= 3) why = 'losses';
  else if (rosterN(Game) < 6) why = 'roster';
  else if (hpFrac(Game) < 0.4) why = 'hurt';
  else if (d - (ctx._ambMissDay || d) > HOLD_STALL) why = 'stalled';
  if (why) { bumpMap(ctx, 'ambHoldReleased', why); return false; }
  bump(ctx, 'ambHoldDays'); if (ctx.ambHoldFirstDay == null) ctx.ambHoldFirstDay = d;
  ctx.ambHoldMissing = missing.map(m => m.replace(/different |monsters |the full seat asks for /g, '')).slice(0, 6);
  return true;
}

function ambitionSummary(ctx) {
  const out = {};
  for (const [k, v] of Object.entries(ctx || {})) if (k.indexOf('amb') === 0 && (typeof v === 'number' || typeof v === 'string' || (v && typeof v === 'object'))) out[k] = v;
  // the base's Table-road counters these rules steer (capable tableRoad)
  for (const k of ['capFullSeatHolds', 'capPriceWaits', 'capGreedyWaits', 'capGreedyMaxTier', 'capSeatDay', 'capSeatKind', 'capCapstoneDelivered']) if (ctx && ctx[k] != null) out[k] = ctx[k];
  return out;
}

module.exports = { godIntent, draftForPath, workTheDeed, capstones, peerBonds, lateWar, enterContest, holdFull, ambitionSummary, choosePath, priorityFor, fullMissing, guard };
