'use strict';
// node -r hook7.js scripts/goals-probe.js with ARMDIR=<the arm's own copies of the files that
// differ from the frozen tree>. One rule for a raid at the treeline, the same bots, both arms,
// and a record of every raid. Watches only, besides that rule. JSONL to DOUT.
const path = require('path'), fs = require('fs'), crypto = require('crypto');
const ROOT = process.cwd(), ARM = process.env.ARMDIR, swapped = {}, own = {}, L = [];
(function walk(d, rel) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const r = rel ? rel + '/' + e.name : e.name; if (e.isDirectory()) walk(path.join(d, e.name), r); else own[r] = path.join(d, e.name); } })(ARM, '');
const read = fs.readFileSync;
fs.readFileSync = function (p) {
  if (typeof p === 'string') { const rel = path.relative(ROOT, p).replace(/\\/g, '/'); if (own[rel]) { swapped[rel] = crypto.createHash('sha1').update(read(own[rel])).digest('hex').slice(0, 10); const a = [...arguments]; a[0] = own[rel]; return read.apply(fs, a); } }
  return read.apply(fs, arguments);
};
const H = require(path.join(ROOT, 'scripts/sim-harness.js')), load = H.loadGame;
let done = false;
// THE RULE (both arms, both bots). At Haven: fight when the bearer has 60 health or more, two or
// more of Haven's are free to come, and with the bearer they are as many as the band. Else hold
// when Haven's line as the card counts it is as many. Else pay. Away from Haven the bot does as
// it always did (playloop's own answer; capable has none).
const rule = (G, pr) => {
  const s = G.state.scholar, theirs = pr.raiders.length + 1;
  const free = new Set(G._musterAway(4, 'defense').concat(G.travelingWith())).size;
  const how = s.health >= 60 && free >= 2 && free + 1 >= theirs ? 'fight' : G.havenAsSeen().strength >= theirs ? 'hold' : 'give';
  return { how, theirs, free, hp: Math.round(s.health) };
};
const home = G => { const v = G.state.village || {}; return G.map.px === (v.px == null ? 4 : v.px) && G.map.py === (v.py == null ? 4 : v.py); };
H.loadGame = async function () {
  const r = await load.apply(this, arguments), G = r.Game;
  if (done) return r; done = true;
  const day = () => ((G.state || {}).scholar || {}).day || 0, food = () => Math.round(G.pantryKcalLive ? G.pantryKcalLive() : 0), people = () => ((G.state.village || {}).roster || []).length;
  const st = G._vaStageRaidDefense; G._vaStageRaidDefense = function () { const had = this.state.pendingRaidDefense, o = st.apply(this, arguments), pr = this.state.pendingRaidDefense; if (pr && pr !== had) L.push({ raid: day(), theirs: pr.raiders.length + 1, demand: pr.demand, home: home(this) }); return o; };
  let cur = null;
  const settle = why => { if (!cur) return; const c = cur; cur = null; const v = G.state.village || {}; L.push(Object.assign(c, { end: why, hp1: Math.round((G.state.scholar || {}).health || 0), food1: food(), people1: people(), bearerDied: G.villagerId !== c.who || !!G.over, hurt: c.ours.filter(([id, h]) => ((v.health || {})[id] == null ? 100 : v.health[id]) < h).length, dead: c.ours.filter(([id]) => !(v.roster || []).includes(id)).length })); };
  const an = G.answerRaidDefense; G.answerRaidDefense = function (how) {
    const pr = this.state.pendingRaidDefense; if (!pr) return an.apply(this, arguments);
    const at = home(this), q = rule(this, pr), use = at ? q.how : how, v = this.state.village;
    const ours = [...new Set(this._musterAway(4, 'defense').concat(this.travelingWith()))].map(id => [id, (v.health || {})[id] == null ? 100 : v.health[id]]);
    cur = { answer: use, asked: how, day: day(), at, theirs: q.theirs, free: q.free, hp0: q.hp, food0: food(), people0: people(), who: this.villagerId, ours, by: G.__who };
    const c = cur, out = an.call(this, use); c.said = out;
    if (!(this.tbfight && !this.tbfight.over && this.tbfight.raid)) { if (cur === c) settle(out); } else { c.board = true; c.fight = this.tbfight; }
    return out;
  };
  // The board fight, watched to its end.
  const te = G.tbEnd; G.tbEnd = function (res) {
    const f = this.tbfight, mine = f && f.raid && cur && cur.board;
    if (mine) { const R = f.fighters.filter(x => x.raider); cur.rounds = f.round; cur.over = res; cur.bearerHp = Math.round((f.fighters[0] || {}).hp); cur.theirDead = R.filter(x => !x.alive).length; cur.theirRan = R.filter(x => x.alive && x.fled).length; cur.theirKnelt = R.filter(x => x.alive && x.knelt).length; delete cur.fight; }
    const o = te.apply(this, arguments); if (mine) settle(res); return o;
  };
  // The capable bot has no answer of its own: the rule, each morning, when at Haven.
  const C = require(path.join(ROOT, 'scripts/policies/capable.js')); const cap = C.capable || C, d0 = cap.daily;
  cap.daily = function (Gm, ctx) { if (Gm.state.pendingRaidDefense && home(Gm) && !Gm.inCombat() && !Gm.over) { try { Gm.answerRaidDefense('rule'); } catch (e) { L.push({ error: String(e && e.stack || e).slice(0, 300) }); } if (Gm.inCombat()) return; } return d0.apply(this, arguments); };
  // THE PREPARED RAIDS (both arms): on or after each day below, at that day's turn, a band of
  // that size from the nearest neighbour that has it: its champion and leader, then its adults
  // in roster order. (A champion the village names but has no roster line for still leads, as in
  // the game, and counts as one of the band.) It waits up to 10 days for a day that starts with the bearer at Haven and
  // nothing else at the treeline, then comes anyway. Staged by the game's own function.
  const PLAN = [[30, 3], [50, 4], [75, 5], [100, 8]], f1 = n => String(n || '').split(' ')[0];
  const stage = () => {
    const next = PLAN[0], s = G.state.scholar, v = G.state.village || {}; if (!next || G.over || day() < next[0]) return;
    if (G.state.pendingRaidDefense || G.inCombat() || (G.scatterActive && G.scatterActive())) return;
    if (!home(G) && day() < next[0] + 10) return;
    const near = o => Math.max(Math.abs((o.x == null ? 4 : o.x) - (v.px == null ? 4 : v.px)), Math.abs((o.y == null ? 4 : o.y) - (v.py == null ? 4 : v.py)));
    const all = (G.state.otherVillages || []).filter(o => o && !o.extinct && Array.isArray(o.roster)).sort((x, y) => near(x) - near(y) || (x.id < y.id ? -1 : 1));
    for (const o of all) {
      const up = o.roster.filter(p => p && p.alive !== false && p.age >= 18 && p.age <= 60); if (up.length < next[1]) continue;
      const fc = G.ensureFaces(o), is = f => up.find(p => f1(p.name) === f1((fc[f] || {}).name)), band = [...new Set([is('champion'), is('leader')].filter(Boolean).concat(up))].slice(0, next[1] - (is('champion') ? 0 : 1));
      const was = G.villageRaidParty; G.villageRaidParty = () => band.map(p => ({ id: p.id, name: p.name, temperament: p.temperament || null }));
      try { G._vaStageRaidDefense(o); } finally { G.villageRaidParty = was; }
      if (G.state.pendingRaidDefense) { PLAN.shift(); const e = L[L.length - 1]; if (e && e.raid != null) { e.prepared = next[0]; e.onRoster = !!is('champion'); } }
      return;
    }
    PLAN.shift(); L.push({ noBand: day(), size: next[1] });
  };
  // Fights with raiders left hanging, and unanswered raids.
  const va = G.villageAgencyDaily; G.villageAgencyDaily = function () { const pr = this.state.pendingRaidDefense, o = va.apply(this, arguments); if (pr && !this.state.pendingRaidDefense) L.push({ unanswered: day(), home: home(this) }); stage(); return o; };
  process.on('exit', () => { if (cur) { delete cur.fight; L.push(Object.assign(cur, { end: 'open at the end' })); } L.unshift({ swapped }); fs.writeFileSync(process.env.DOUT, L.map(x => JSON.stringify(x)).join('\n') + '\n'); });
  return r;
};
