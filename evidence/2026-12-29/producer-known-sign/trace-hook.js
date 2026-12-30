// preload, read-only: TRACE=<dir>. Per case, trace.jsonl:
//  exped:  every expedition start by a w5seek (needWave 5) planner or its party: who, target,
//          the sign at the target (known or a fight account), the aim under the old sign
//          (field accounts only), each member's HP, gear, hunger, carried food.
//  w5fight: every field fight with a Producer: lead, allies, HP/gear before, outcome, who died,
//          the lead's expedition target and sign.
//  death:  registerDeath (who, cause, day), bearerDies (cause).
//  raid:   denRaidLaunch with a Producer raider: den key, head, brood, intent stage.
//  hl:     headliner records (stageBeats) on change: cast, claimed, slain, gone.
// Stats are snapshotted and restored around the old-sign aim read. Changes no state.
const M = require('module'), fs = require('fs'), path = require('path');
const A = process.argv, ai = k => { const i = A.indexOf(k); return i >= 0 ? A[i + 1] : null; };
const CHILD = A.includes('--child');
const D = path.join(process.env.TRACE, path.basename(ai('--root') || 'root') + '-' + (ai('--seed') || 'x'));
if (CHILD) fs.mkdirSync(D, { recursive: true });
const F = path.join(D, 'trace.jsonl');
let G = null;
const day = () => { try { return G.state.scholar.day; } catch (e) { return null; } };
const log = o => { try { o.day = day(); o.bearer = G.villagerId; fs.appendFileSync(F, JSON.stringify(o) + '\n'); } catch (e) { console.error('[t2] log', e.message); } };
const wave = mid => { try { return ((G.data.monsters || []).find(d => d.id === mid) || {}).wave | 0; } catch (e) { return 0; } };
function who(id) {
  const g = G, v = g.state.village || {}, S = globalThis.Scattering || {}, eq = S.equipment, items = g.data.items;
  const o = { id };
  try { const p = id === g.villagerId ? g.state.scholar : (g.vpOf ? g.vpOf(id) : null); o.name = g.displayName ? g.displayName(id) : id;
    o.hp = id === g.villagerId ? (g.state.scholar || {}).health : ((v.health || {})[id] ?? 100);
    o.dead = !!(p && p.dead);
    if (p && eq) { try { o.armor = eq.armorOf(p, items) || 0; } catch (e) { o.armorErr = e.message; } try { o.weapon = eq.weaponBonusOf(p, items) || 0; } catch (e) { o.weaponErr = e.message; } }
    try { const n = g.npcNeeds ? g.npcNeeds(id) : null; if (n) { o.hunger = n.hunger; o.fear = n.fear; } } catch (e) { o.needErr = e.message; }
    try { const inv = (p && (p.inventory || p.pack)) || []; o.food = inv.filter(it => it && (it.kcal || it.food || /food|meat|ration|berr|jerky/i.test(it.id || it.itemId || ''))).length; } catch (e) { o.foodErr = e.message; }
    o.sick = !!(v.sick || {})[id];
    o.plan = (v.winPlan || {})[id] ? { w5seek: !!v.winPlan[id].w5seek, needWave: v.winPlan[id].needWave, stage: v.winPlan[id].stage } : null;
  } catch (e) { o.err = e.message; }
  return o;
}
function signAt(x, y) { const v = G.state.village || {}; return (v.meetSigns || []).filter(s => s && s.x === x && s.y === y).map(s => ({ mid: s.mid, kind: s.kind, day: s.day, known: !!s.known, seen: s.seen || null })); }
function oldAim(vid, members) {
  const v = G.state.village || {}; const hx = v.px ?? 4, hy = v.py ?? 4;
  const keep = v.meetSigns, st = JSON.stringify(v.winPlanStats || {});
  try { v.meetSigns = (keep || []).filter(s => s && !s.known); const a = G.winPlanMeetAim(vid, hx, hy, members); return a ? (a.sign ? { sign: { x: a.sign.x, y: a.sign.y, mid: a.sign.mid, day: a.sign.day } } : { stale: true }) : null; }
  catch (e) { return { err: e.message }; }
  finally { v.meetSigns = keep; v.winPlanStats = JSON.parse(st); }
}
let hlSeen = '', seatSeen = '';
function seatCheck() {
  try { const t = G.tableSeat(); const d = t.detail || {}; const short = t.seat === 'none' ? G.lesserShort(d) : [];
    const k = t.seat + '|' + short.join(',');
    if (k !== seatSeen) { seatSeen = k; const v = G.state.village || {}; const pg = G.progState ? G.progState() : {};
      log({ t: 'seat', seat: t.seat, short, w: [d.w1, d.w2, d.w3, d.w4, d.w5], contests: d.contestsN, crises: d.crisesN, rank: d.rank, stage: d.stage, ladder: d.ladderPeakStage, sat: !!(pg && pg.tableDone), tableActive: !!(G.tableActive && G.tableActive()), pantry: Math.round(v.pantryKcal || 0), roster: (v.roster || []).length }); } } catch (e) { console.error('[t2] seat', e.message); }
}
function hlCheck() {
  try { const st = G.stageBeatsState ? G.stageBeatsState() : null; const h = ((st && st.headliners) || []).map(r => ({ mid: r.mid, w: wave(r.mid), status: r.status, spawnDay: r.spawnDay, deadline: r.deadline, endDay: r.endDay, by: r.by, tx: r.tx, ty: r.ty }));
    const k = JSON.stringify(h.map(r => [r.mid, r.status])); if (k !== hlSeen) { hlSeen = k; log({ t: 'hl', h }); } } catch (e) { console.error('[t2] hl', e.message); }
}
function wrap(g) {
  if (!g || g.__t2) return; g.__t2 = 1;
  const se = g.startExpedition;
  g.startExpedition = function (vid, hx, hy, ann, opts) {
    const v = g.state.village || {}; const pl = (v.winPlan || {})[vid];
    const r = se.apply(this, arguments);
    try { const ex = ((g.agencyState() || {}).exped || {})[vid];
      if (ex && pl && (pl.needWave | 0) === 5) {
        const party = [vid].concat(pl.party || []);
        log({ t: 'exped', vid, tx: ex.tx, ty: ex.ty, sign: signAt(ex.tx, ex.ty), oldAim: oldAim(vid, party), member: who(vid), w5seek: !!pl.w5seek, stage: pl.stage });
      } } catch (e) { console.error('[t2] exped', e.message); }
    return r;
  };
  const ff = g.fieldFight;
  g.fieldFight = function (vid, mdef, m, opts) {
    const mid = (mdef && mdef.id) || (m && m.id);
    if (wave(mid) !== 5) return ff.apply(this, arguments);
    const ids = [vid].concat((opts && opts.allyVids) || []).filter(Boolean);
    const before = ids.map(who);
    let ex = null; try { const e = ((g.agencyState() || {}).exped || {})[vid]; if (e) ex = { tx: e.tx, ty: e.ty, sign: signAt(e.tx, e.ty), meetSign: e.meetSign || null }; } catch (e) { console.error('[t2] ex', e.message); }
    const r = ff.apply(this, arguments);
    try { const allies = [r && r.allyVid, r && r.ally2Vid, r && r.ally3Vid].filter(Boolean);
      log({ t: 'w5fight', mid, vid, allies, opts: { expedition: !!(opts && opts.expedition), cornered: !!(opts && opts.cornered), raid: !!(opts && opts.raid) }, before, after: [vid].concat(allies).map(who), outcome: r && r.outcome, rounds: r && r.rounds, ex }); } catch (e) { console.error('[t2] w5fight', e.message); }
    return r;
  };
  const rd = g.registerDeath;
  if (rd) g.registerDeath = function (opts) { try { log({ t: 'death', vid: opts && opts.villagerId, cause: opts && opts.cause, name: opts && opts.name, isBearer: !!(opts && opts.villagerId && opts.villagerId === g.villagerId) }); } catch (e) { console.error('[t2] death', e.message); } return rd.apply(this, arguments); };
  const bd = g.bearerDies;
  if (bd) g.bearerDies = function (cause) { try { log({ t: 'bearerDies', cause, who: who(g.villagerId) }); } catch (e) { console.error('[t2] bd', e.message); } return bd.apply(this, arguments); };
  const dl = g.denRaidLaunch;
  if (dl) g.denRaidLaunch = function () { const r = dl.apply(this, arguments);
    try { if (r && (r.raiders || []).some(m => m && wave(m.id) === 5)) { const dn = r.den || {}; const s = (g.raidState().dens || {})[dn.key] || {};
      log({ t: 'raid', den: { key: dn.key, mid: dn.mid, w: dn.wave, x: dn.x, y: dn.y, name: dn.name, brood: (dn.brood || []).map(b => b.id) }, raiders: r.raiders.map(m => ({ id: m.id, w: wave(m.id) })), s: { since: s.since, intent: s.intent, lastRaid: s.lastRaid } }); } } catch (e) { console.error('[t2] raid', e.message); }
    return r; };
  const ns = g.npcSynergyTick;
  if (ns) g.npcSynergyTick = function () { const o = ns.apply(this, arguments); hlCheck(); seatCheck(); return o; };
}
process.on('exit', () => { if (!CHILD || !G) return; try { log({ t: 'end', runEnd: G.state.runEnd || null, hungryDays: (G.state.village || {}).hungryDays, over: !!G.over, roster: ((G.state.village || {}).roster || []).length }); } catch (e) { console.error('[t2] end', e.message); } });
const orig = M._load;
M._load = function (req) {
  const r = orig.apply(this, arguments);
  if (/sweep-compare/.test(req) && r && r.POLICY_REGISTRY && r.POLICY_REGISTRY.playloop && !r.POLICY_REGISTRY.playloop.__t2) {
    const pl = r.POLICY_REGISTRY.playloop, os = pl.setup;
    r.POLICY_REGISTRY.playloop = Object.assign({}, pl, { __t2: 1, setup(g, ctx) { G = g; const o = os ? os.call(this, g, ctx) : undefined; wrap(g); return o; } });
  }
  return r;
};
