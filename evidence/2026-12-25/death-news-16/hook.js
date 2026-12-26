// w9 scratch: -r hook for the bodies-in-place 16 (agent/w9-first-grave step 1).
// Records into OUT + '.bp': every person death at registration (day, cause,
// the corpse's node, Haven's node, the bearer's tile, whether the bearer was
// at Haven) and at run end each such corpse's fate: found by the bearer
// (deathKnown), buried, recovered home, butchered or fed on, rotted away
// (dropped from the list), or never found. Also the bearer deaths.
'use strict';
const fs = require('fs'), path = require('path');
const TREE = process.env.TREE;
const H = require(path.join(TREE, 'scripts', 'sim-harness.js'));
const reg = [], deaths = [], fallback = [], rot = { checks: 0, sick: 0 }, buriedDay = {};
let grief = 0;
const feed = { dawns: 0, withBodyAndCorrupt: 0, nearPair: 0, fed: 0 };
const warn0 = console.warn;
console.warn = function () { try { const t = Array.from(arguments).join(' '); if (/no place known for the death of/.test(t)) fallback.push({ day: G && G.state ? G.state.scholar.day : null, t: t.slice(0, 200) }); } catch (e) { warn0('[bp] warn', e.message); } return warn0.apply(console, arguments); };
let G = null;
const load0 = H.loadGame;
H.loadGame = async function () {
  const r = await load0.apply(this, arguments);
  G = r.Game;
  const wrap = (fn, f) => { const o = G[fn]; if (typeof o === 'function') G[fn] = function () { return f.call(this, o, arguments); }; };
  wrap('registerDeath', function (o, a) {
    const bt = { x: G.map.px, y: G.map.py };
    // the situation, read the same way in both arms (where were they?)
    let sit = '?';
    try {
      const op = a[0] || {}, vid = op.villagerId, v0 = G.state.village || {}, hv0 = { x: v0.px ?? 4, y: v0.py ?? 4 };
      const home0 = bt.x === hv0.x && bt.y === hv0.y;
      const withYou = (G.travelingWith ? G.travelingWith() : []) || [];
      const own = (v0.nodePos || {})[vid];
      const ovs = (G.state.otherVillages || []).filter(x => x && x.x != null);
      if (op.player || vid === G.villagerId) sit = 'bearer';
      else if (op.node && ovs.some(x => x.x === op.node.x && x.y === op.node.y)) sit = 'another-village';
      else if (op.cause === 'raid') sit = 'another-village';
      else if (withYou.includes(vid)) sit = home0 ? 'with-you-at-haven' : 'with-you-away';
      else if (((v0.away || {})[vid] || {}).purpose === 'expedition') sit = 'expedition';
      else if (own && !(own.nx === hv0.x && own.ny === hv0.y)) sit = (own.nx === bt.x && own.ny === bt.y) ? 'errand-on-your-tile' : 'errand';
      else if (!(v0.roster || []).includes(vid)) sit = 'not-ours';
      else sit = home0 ? 'haven-you-home' : 'haven-you-out';
    } catch (e) { console.log('[bp] sit ' + e.message); }
    const c = o.apply(this, a);
    try {
      if (c && (c.kind === 'person' || c.kind === 'villager')) {
        const v = G.state.village || {}, hv = { x: v.px ?? 4, y: v.py ?? 4 };
        reg.push({ id: c.id, day: c.dayDied, cause: String(c.cause || ''), kind: c.kind, own: !!(c.villagerId && (G.state.fallen || v.fallen || []).some(p => p.villagerId === c.villagerId)),
          player: !!(a[0] && a[0].player), sit, node: c.node ? { x: c.node.x, y: c.node.y } : null, haven: hv, bearer: bt,
          atHaven: !!c.node && c.node.x === hv.x && c.node.y === hv.y, atBearer: !!c.node && c.node.x === bt.x && c.node.y === bt.y,
          bearerHome: bt.x === hv.x && bt.y === hv.y, knownAtOnce: !!c.deathKnown });
      }
    } catch (e) { console.warn('[bp] reg', e.message); }
    return c;
  });
  wrap('buryCorpse', function (o, a) { const r = o.apply(this, a); try { const c = (G.corpses() || []).find(x => x.id === a[0]); if (c && c.buried && buriedDay[c.id] == null) buriedDay[c.id] = G.state.scholar.day; } catch (e) { console.log('[bp] bury ' + e.message); } return r; });
  wrap('exposeBody', function (o, a) { const r = o.apply(this, a); try { if (a[1] === 'rot' && a[0] === 'scholar') { rot.checks++; if (r) rot.sick++; } } catch (e) { console.log('[bp] rot ' + e.message); } return r; });
  wrap('villageEvent', function (o, a) { try { if (a[0] === 'death') grief++; } catch (e) { console.log('[bp] grief ' + e.message); } return o.apply(this, a); });
  wrap('npcCannibalTick', function (o, a) {
    let before = 0, counted = false;
    try {
      if ((G.dayPart || 0) === 0 && G.starvingVillage && G.starvingVillage()) {
        counted = true; feed.dawns++;
        const v = G.state.village || {}, hv = { x: v.px ?? 4, y: v.py ?? 4 };
        const bodies = (G.corpses() || []).filter(c => c && (c.kind === 'person' || c.kind === 'villager') && !c.buried && !c.butchered && !c.npcFed);
        const cands = (v.roster || []).filter(id => id !== G.villagerId && ((v.corruption || {})[id] || 0) >= 35);
        if (bodies.length && cands.length) {
          feed.withBodyAndCorrupt++;
          const withYou = (G.travelingWith ? G.travelingWith() : []) || [];
          const at = (id) => withYou.includes(id) ? { x: G.map.px, y: G.map.py } : (((v.nodePos || {})[id]) ? { x: v.nodePos[id].nx, y: v.nodePos[id].ny } : hv);
          if (cands.some(id => { const p = at(id); return bodies.some(c => c.node && c.node.x === p.x && c.node.y === p.y); })) feed.nearPair++;
        }
        before = (G.corpses() || []).filter(c => c && c.npcFed).length;
      }
    } catch (e) { console.log('[bp] feed ' + e.message); }
    const r = o.apply(this, a);
    try { if (counted && (G.corpses() || []).filter(c => c && c.npcFed).length > before) feed.fed++; } catch (e) { console.log('[bp] feed2 ' + e.message); }
    return r;
  });
  wrap('playerDeath', function (o, a) {
    try { const s = G.state.scholar || {}; deaths.push({ day: s.day, cause: String(a[0] || '') }); } catch (e) { console.warn('[bp] death', e.message); }
    return o.apply(this, a);
  });
  return r;
};
process.on('exit', () => {
  try {
    const list = (G && G.corpses ? G.corpses() : []) || [];
    const by = new Map(list.map(c => [c.id, c]));
    for (const r of reg) {
      const c = by.get(r.id);
      const endDay = (G && G.state && G.state.scholar && G.state.scholar.day) || 0;
      r.buriedDay = buriedDay[r.id] != null ? buriedDay[r.id] : null;
      if (!c) { r.fate = 'gone'; r.unburiedDays = null; continue; }
      r.unburiedDays = (c.buried ? (r.buriedDay != null ? r.buriedDay : endDay) : endDay) - (r.day || 0);
      r.buried = !!c.buried; r.recovered = !!c.recovered; r.known = !!c.deathKnown;
      r.eaten = !!(c.butchered || c.npcFed); r.looted = !!c.looted;
      r.endNode = c.node ? { x: c.node.x, y: c.node.y } : null;
      r.fate = c.buried ? 'buried' : r.eaten ? 'eaten' : c.recovered ? 'recovered' : c.deathKnown ? 'found' : 'never found';
    }
    const s = (G && G.state && G.state.scholar) || {};
    fs.writeFileSync(process.env.OUT + '.bp', JSON.stringify({ seed: +process.env.SEED, policy: process.env.POLICY, arm: process.env.BP_ARM, day: s.day, reg, deaths, fallback, rot, grief, feed, news: Object.values(((G && G.state && G.state.village) || {}).deathNews || {}).map(r => ({ vid: r.vid, day: r.day, purpose: r.purpose || null, due: r.due, overdue: r.overdue, giveUp: r.giveUp, heard: !!r.heard, heardAt: r.heardAt == null ? null : r.heardAt, heardBy: r.heardBy || null, bearer: !!r.bearer, givenUp: !!r.givenUp, worried: !!r.worried, foundLine: !!r.foundLine })), hookV: 2 }));
  } catch (e) { console.warn('[bp] exit', e.message); }
});
