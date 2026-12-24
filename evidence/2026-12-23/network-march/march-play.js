// march-play.js <save.json> : a run's own save from just before the Network march, played on by a chosen plan.
// No blades, items or numbers are added. Plan (env): REST mean blade health to set out again; LEAVE blades lost in one
// assault before pulling back (99 = never early); BEAR strike|hold; WAIT days spent sounding the call again before the
// first mast; HAVEN how many of Haven's own go (0-3); SEED for the dice after the save.
const fs = require('fs'), R = process.env.ROOT || require('path').resolve(__dirname, '../../..');
const store = {}; globalThis.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; }, key: i => Object.keys(store)[i] || null, get length() { return Object.keys(store).length; } };
const { runComparison, POLICY_REGISTRY } = require(R + '/scripts/sweep-compare');
const FB = require(R + '/scripts/lib/fight-choice-bot'), helpers = require(R + '/scripts/policies/competent');
const say = (...a) => fs.writeSync(1, a.join(' ') + '\n');
const D = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), N = 'the_network';
const E = process.env, REST = +(E.REST || 85), LEAVE = +(E.LEAVE || 99), BEAR = E.BEAR || 'strike', WAIT = +(E.WAIT || 0), HAVEN = +(E.HAVEN || 3), SEED = +(E.SEED || 1), LOG = E.LOG === '1';
const base = POLICY_REGISTRY.capable;
let supplied = null, carried = 0, T0 = null, loaded = false, fights = 0, key0 = null, lastCall = null; const rows = [];
const M = G => ((G.state.titans || {}).musters || {})[N];
const own = (G) => { const m = M(G); return m ? G.titanHavenBlades(m) : []; };
const n = G => { const m = M(G); return m ? m.allies.length + own(G).length : 0; };
function hp(G) { const m = M(G); if (!m) return 0; const h = m.allies.map(a => a.hp == null ? 100 : a.hp).concat(own(G).map(x => { const v = (G.state.village.health || {})[x.vid]; return v == null ? 100 : v; })); return h.length ? Math.round(h.reduce((t, x) => t + x, 0) / h.length) : 0; }
function end(G, why) {
  const c = G.networkCampaign(), out = { save: process.argv[2].replace(/.*dump./, ''), REST, LEAVE, BEAR, WAIT, HAVEN, SEED, SUPPLY: E.SUPPLY || '0', STARE: E.STARE || '1', CAMP: E.CAMP || '0', BEARHP: E.BEARHP || '0.7', HLEAVE: E.HLEAVE || '', carried, why, fallen: !!c.done, lost: !!c.lost, cleared: (c.cleared || []).length, heart: rows.some(r => r.node === 'heart'), started: rows.length ? rows[0].blades : n(G), left: n(G), days: G.state.scholar.day - T0, fights, bearers: new Set(rows.map(r => r.who)).size, over: !!G.over, rows };
  if (E.OUT) fs.appendFileSync(E.OUT, JSON.stringify(out) + '\n'); say(JSON.stringify(Object.assign({}, out, { rows: undefined }))); process.exit(0);
}
function holdBack(G, f, p) { // the reach bot's own rear position
  const mons = f.fighters.filter(x => x.kind === 'monster' && x.alive && !x.fled); let danger = new Set(); try { danger = G.tbDangerCells() || danger; } catch (e) { say('danger', e.message); }
  const near = (x, y) => mons.reduce((d, m) => Math.min(d, G.fighterDistTo(m, x, y)), 99), here = near(p.mx, p.my), g = G.tbGridMax(), k = Math.max(1, p.moveLeft || 0);
  if (danger.has(p.mx + ',' + p.my) || here < 7) { const c = []; for (let dx = -k; dx <= k; dx++) for (let dy = -k; dy <= k; dy++) { const x = p.mx + dx, y = p.my + dy; if ((dx || dy) && x >= 0 && y >= 0 && x <= g && y <= g && !danger.has(x + ',' + y)) c.push([x, y, near(x, y)]); } c.sort((a, b) => b[2] - a[2]); for (const q of c.slice(0, 12)) { const a = p.mx, b = p.my; G.tbPlayerMove(q[0], q[1]); if (p.mx !== a || p.my !== b) break; } }
  if (G.tbfight && !G.tbfight.over && G.tbIsPlayerTurn()) G.tbPlayerWait();
}
// walk like a person: the straight way, round what blocks it, or clear it (travelTo, clearBlockage: the map's own buttons).
process.env.COMPETENT_ROUTE_AROUND = '1';
function go(G, x, y) {
  for (let i = 0; i < 12 && (G.map.px !== x || G.map.py !== y); i++) {
    const a = G.map.px, b = G.map.py; helpers.walkTo(G, x, y);
    if ((G.tbfight && !G.tbfight.over) || G.over) return;
    if (G.map.px !== a || G.map.py !== b) continue;
    const d = t => Math.abs(t.x - x) + Math.abs(t.y - y), t = (G.travelTargets() || []).slice().sort((p, q) => d(p) - d(q))[0]; if (!t) return;
    const r = G.travelTo(t.x, t.y); if (!r || r.kind !== 'blockage') continue;
    const ok = G.clearBlockage(r.x, r.y); if (LOG) say('  clears', r.blockType, r.x + ',' + r.y, !!ok); if (!ok) return;
  }
}
function fight(G, mon, node) {
  const s = G.state.scholar, before = n(G), h0 = hp(G); G.startCombat(mon.id); const f = G.tbfight; if (!f || f.over) return { refused: true };
  // who put the foes down: health taken from them, by whose blow (DMG=1)
  const by = { you: 0, blades: 0, other: 0 }; if (E.DMG) { const d0 = G._tb0 || (G._tb0 = G.tbDamage); G.tbDamage = function (k, d, l, src) { const t = f.fighters.find(x => x.key === k), foe = t && t.kind === 'monster', h = foe ? t.hp : 0, r = d0.apply(this, arguments); if (foe) { const S = f.fighters.find(x => x.key === src), w = src === 'p' ? 'you' : S && (S.kind === 'ally' || S.kind === 'villager') ? 'blades' : 'other'; by[w] += Math.max(0, h - Math.max(0, t.hp)); if (w === 'other') (by.what = by.what || {})[l] = 1; } return r; }; }
  // A person would not end their own assault: no verb that sends the piece itself away (Stare Down, Walk In, Calm), and none on a blade.
  const piece = () => f.fighters.find(x => x.kind === 'monster' && /^network_/.test((x.mdef || {}).id) && !/note/.test((x.mdef || {}).id) && x.alive);
  const P = { fightChoose: id => G.fightChoose(id), fightChoices: () => { const v = G.fightChoices(); if (!v || !v.choices) return v; const q = piece(); return Object.assign({}, v, { choices: v.choices.filter(c => { if (/peacemaker\.walk_in|calm_beast/.test(c.id)) return false; if (/stare_down/.test(c.id)) return E.STARE !== '0' && !!q && !c.id.endsWith(':' + q.key) && !/stare_down$/.test(c.id); return true; }) }); } };
  const st = FB.state({ committed: true }), al = f.fighters.filter(x => x.kind === 'ally').length, sum = () => f.fighters.filter(x => x.kind === 'monster').reduce((t, m) => t + (m.alive ? Math.max(0, m.hp) : 0), 0), a0 = sum(); let stares = 0, k = 0, fed = 0, left = null;
  if (E.TRACE) for (const m of f.fighters.filter(x => x.kind === 'monster')) { let v = m.fled; Object.defineProperty(m, 'fled', { get: () => v, set: x => { if (x && !v) say('FLED', (m.mdef || {}).id, m.hp + '/' + m.maxHp, 'round', f.round, new Error().stack.split('\n').slice(2, 5).map(z => z.trim().slice(0, 90)).join(' < ')); v = x; }, enumerable: true, configurable: true }); }
  while (G.tbfight && !G.tbfight.over && k++ < 3000) {
    if (!G.tbIsPlayerTurn()) { G.tbAdvance(); continue; }
    const p = G.tbFighter('p'), v = G.fightChoices(); if (!v || !v.mine) { G.tbPlayerWait(); continue; }
    const look = () => JSON.stringify([f.round, p.moveLeft, p.acted, p.mx, p.my, v.choices.length]), b = look();
    const count = f.fighters.find(x => x.kind === 'monster' && x.fiCountdown > 0), feed = v.choices.find(c => /^act:sig:/.test(c.id) && /Feed|Sacrifice/i.test(c.id + c.label));
    const lost = al - f.fighters.filter(x => x.kind === 'ally' && x.alive).length;
    const out = v.choices.filter(c => /^escape:/.test(c.id)).sort((x, y) => (y.check && y.check.clear ? 1 : 0) - (x.check && x.check.clear ? 1 : 0))[0];
    if (feed && count && !p.acted) { G.fightChoose(feed.id); fed++; }
    else if ((lost >= (node.piece === 'heart' ? +(E.HLEAVE || LEAVE) : LEAVE) || p.hp < p.maxHp * 0.3) && out) { left = left || 'pulled back'; G.fightChoose(out.id); }
    else if (E.STARE !== '0' && !p.acted && P.fightChoices().choices.some(c => /stare_down/.test(c.id)) && stares < 6) { stares++; G.fightChoose(P.fightChoices().choices.find(c => /stare_down/.test(c.id)).id); }
    else if (BEAR === 'hold') holdBack(G, f, p); else FB.turn(P, st);
    if (G.tbfight && !G.tbfight.over && G.tbIsPlayerTurn() && look() === b) { const e = (G.fightChoices().choices || []).find(c => /^end:/.test(c.id)); if (e) G.fightChoose(e.id); else G.tbPlayerWait(); }
  }
  const mine = f.fighters.filter(x => x.kind === 'ally');
  return { by: E.DMG ? by : undefined, node: node.id, day: s.day, who: G.villagerId, blades: before, hp0: h0, foe: a0, foeLeft: sum(), result: f.result, rounds: f.round, dead: mine.filter(x => !x.alive).length, fed, stares, left, you: Math.round(G.state.scholar.health || 0) };
}
POLICY_REGISTRY.march = Object.assign({}, base, { id: 'march',
  setup(G, ctx) { if (base.setup) base.setup(G, ctx); store.run = D.bytes; if (!G.load('run')) { say('LOAD FAILED'); process.exit(1); } loaded = true; T0 = G.state.scholar.day; if (LOG) say('loaded day', T0, 'saved', D.row.day, 'ready', D.row.ready, D.row.total); },
  upkeep(G, ctx) {
    // CAMP=1: once the march is under way the bearer stays with it: eats, drinks, sleeps, marches. No errands.
    const camping = /[12]/.test(E.CAMP || '') && G.networkCampaign().started;
    if (camping) { if (E.CAMP === '2' && base.upkeep) base.upkeep(G, ctx); helpers.competentEat(G, ctx); helpers.drinkSafe(G, ctx); } else if (base.upkeep) base.upkeep(G, ctx);
    try {
      const s = G.state.scholar, c = G.networkCampaign(), day = s.day;
      if (G.over || c.done || c.lost) end(G, G.over ? 'run over' : 'march over');
      if (day > T0 + 70) end(G, 'time');
      if ((G.tbfight && !G.tbfight.over) || G.state.activeContest) return;
      const k = day + ':' + G.dayPart; if (k === key0) return; key0 = k;
      if (!c.started) {
        const rd = G.titanCallReadiness(N);
        if (lastCall !== day && (n(G) || (rd && rd.ready))) { lastCall = day; G.soundTitanCall(N); if (own(G).length < HAVEN && G.titanCommitOwn(N) === 'confirm') G.titanCommitOwn(N); }
        if (LOG) say('day', day, 'muster', n(G), 'could be', rd && rd.total);
        if (day < T0 + WAIT || !G.titanMusterReady(N)) return;
      }
      if (E.SUPPLY === '1' && M(G) && supplied !== day) { supplied = day; const r = G.titanSupplyCamp(N); if (r) carried += r.kcal; }
      const node = G.networkCurrentNode(), need = node.piece === 'heart' ? 10 : 5;
      if (c.started && n(G) < need) end(G, 'too few for ' + node.id);
      if (s.health < G.maxHealth() * +(E.BEARHP || 0.7)) { if (LOG) say(k, 'healing', Math.round(s.health)); return; }
      if (fights && hp(G) < REST && day - (rows[rows.length - 1] || {}).day < 14) return;
      const t = G.worldMonsters().find(m => m.networkNode === node.id); if (!t) return;
      if (G.map.px !== t.tx || G.map.py !== t.ty) go(G, t.tx, t.ty);
      if ((G.tbfight && !G.tbfight.over) || G.map.px !== t.tx || G.map.py !== t.ty) { if (LOG) say(k, 'not there', G.map.px + ',' + G.map.py, '->', t.tx + ',' + t.ty, 'fight', !!(G.tbfight && !G.tbfight.over), (G.log || []).slice(-3).map(l => String((l && l.text) || l).slice(0, 110)).join(' / ')); return; }
      const r = fight(G, t, node); if (r.refused) return; fights++; rows.push(r); if (LOG) say(JSON.stringify(r), '->', n(G), 'hp', hp(G));
      if (G.over || c.done || c.lost) end(G, G.over ? 'run over' : 'march over');
    } catch (e) { say('ERR', e.stack); process.exit(1); }
  },
  daily(G, ctx) { if (/[12]/.test(E.CAMP || '') && loaded && G.networkCampaign().started) return; return base.daily(G, ctx); } });
runComparison({ label: 'march', seeds: [SEED], policies: ['march'], days: 400 }).then(r => { say('run ended', JSON.stringify((r.runs || []).map(x => [x.endReason, x.days]))); process.exit(0); });
