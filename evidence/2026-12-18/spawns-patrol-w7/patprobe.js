// Patrol probe: one policy x one seed. node patprobe.js <policy> <seed> <days> <out>
'use strict';
const fs = require('fs');
const R = (process.env.ROOT) + '/scripts/';
const { runComparison } = require(R + 'sweep-compare.js');
const [pol, seedS, daysS, out] = process.argv.slice(2);
const base = require(R + 'policies/' + pol + '.js')[pol];
const L = { patrols: 0, out: {}, deaths: [], residentDays: 0, days: 0, dist: {} };
let G = null;
const s0 = base.setup;
base.setup = function (Game, ctx) {
  G = Game;
  const o = Game.resolvePatrol;
  Game.resolvePatrol = function (vid, first) {
    L.patrols++;
    const v0 = Game.state.village || {}; const before = (v0.roster || []).slice();
    const r = o.apply(this, arguments);
    const after = new Set(((Game.state.village || {}).roster || []));
    const gone = before.filter(id => !after.has(id));
    if (gone.length) { L.goneInPatrol = (L.goneInPatrol || 0) + gone.length; L.gone = L.gone || []; L.gone.push([Game.state.scholar.day, vid, gone.includes(vid) ? 'self' : 'other', r && (r.outcome || (r.avoided ? 'avoided' : r.watched ? 'watched' : '?'))]); }
    const k = r == null ? 'quiet' : r.watched ? 'watched' : r.avoided ? 'avoided:' + (r.reason || '') : (r.outcome || 'other');
    L.out[k] = (L.out[k] || 0) + 1;
    if (r && r.outcome === 'vDie') L.deaths.push([Game.state.scholar.day, vid]);
    return r;
  };
  return s0 ? s0.call(this, Game, ctx) : undefined;
};
const d0 = base.daily;
base.daily = function (Game, ctx) { try { L.days++; L.residentDays += ((Game.state.village || {}).roster || []).length; } catch (e) { L.err = String(e.message); } return d0 ? d0.call(this, Game, ctx) : undefined; };
(async () => {
  const rep = await runComparison({ label: 'patrol', seeds: [Number(seedS)], policies: [pol], days: Number(daysS),
    extraMetrics: (Game, result) => { try { L.allDeaths = (result.samples.deaths || []).map(d => [d.day, d.player ? 'P' : (d.kind || '?'), d.cause]); } catch (e) {} return {}; } });
  const row = rep.runs ? rep.runs[0] : null;
  L.row = row ? { days: row.days, end: row.endReason, deaths: row.deaths } : null;
  fs.writeFileSync(out, JSON.stringify(L));
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
