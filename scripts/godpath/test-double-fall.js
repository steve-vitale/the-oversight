#!/usr/bin/env node
// A bearer who dies on the blow that kills a coalition's target still brings
// it down, at the price of the bearer (w14 2026-12-23). The fight stays lost
// and the mantle passes; only the target's own record changes. Every caller,
// each with its hook removed, a standing target and a helpers-only case; the
// reward is paid once, also when the run is closed mid-death and opened again
// in a fresh process.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const blobs = new Map();
globalThis.localStorage = { get length() { return blobs.size; }, key: i => [...blobs.keys()][i] ?? null, getItem: k => blobs.get(k) ?? null, setItem: (k, v) => { blobs.set(k, String(v)); }, removeItem: k => { blobs.delete(k); } };
const K = require('./lib.js');

const NODES = 9;
const CALLERS = ['herald', 'nielsen', 'finale_crew', 'finale_opening', 'finale'].concat(Array.from({ length: NODES }, (_, i) => 'network:' + i));

function titans(G) { return G.state.titans; }
function count(G, re) { return (G.log || []).filter(e => re.test(String((e && e.text) || e))).length; }
// what the caller's own record says fell
function fell(G, who) {
  const st = titans(G);
  if (/^network/.test(who)) { const n = +who.split(':')[1]; return n === NODES - 1 ? !!G.progState().networkFallen : st.campaigns.network.cleared.length > n; }
  if (who === 'finale_crew') return !!st.campaigns.finale.crew;
  if (who === 'finale_opening') return !!st.campaigns.finale.opening;
  return !!st.slain[who];
}
function open(G, who) {
  K.newRun(G);
  const s = G.state.scholar; G.state.systemArrived = true; s.day = 150; G.state.worldMonsters = [];
  const ally = Array.from({ length: 28 }, (_, i) => ({ villageId: 'x' + i % 6, vid: 'b' + i, name: 'Blade ' + i, hp: 100, wbonus: 4, varmor: 10, packKcal: 9e4 }));
  const muster = () => ({ allies: ally.map(a => Object.assign({}, a)), haven: [], day: 150, outfitted: {} });
  G.state.titans = { omens: {}, musters: {}, slain: {}, cast: { herald: 'herald', apocalypse: 'finale' }, campaigns: {} };
  const st = titans(G);
  let mid = who;
  if (/^network/.test(who)) {
    const n = +who.split(':')[1];
    st.slain = { herald: true, nielsen: true, finale: true }; G.progState().overtime = 3; G.networkSummon();
    const c = G.networkCampaign(), nodes = G.networkNodes();
    c.idx = n; c.started = true; c.cleared = nodes.slice(0, n).map(x => x.id);
    const t = c.tiles[nodes[n].id]; G.state.worldMonsters = G.state.worldMonsters.filter(w => w.networkNode === nodes[n].id);
    G.map.px = t.x; G.map.py = t.y; mid = nodes[n].monster; st.musters.the_network = muster();
  } else {
    const t = /^finale/.test(who) ? 'finale' : who;
    st.omens[t] = { stage: 2, day: 140, warned: {} }; st.musters[t] = muster();
    if (t === 'finale') st.campaigns.finale = { started: true, crew: who !== 'finale_crew', opening: who === 'finale', done: false };
    G.map.px = 6; G.map.py = 6; G.spawnWorldMonster(mid, 6, 6, { titan: true });
  }
  s.insideHaven = false;
  G.startCombat(mid);
  return { mid, f: G.tbfight };
}
const idOf = x => (x.mdef || {}).id || x.monsterId;
const kill = x => { x.hp = 0; x.alive = false; };
function finish(G, o, who, opt) {
  const mons = o.f.fighters.filter(x => x.kind === 'monster');
  const isTarget = x => who === 'finale_crew' || idOf(x) === o.mid;
  if (opt.helpersOnly) o.f.fighters.push(Object.assign({}, mons[0], { key: 'helper_x', mdef: { id: 'hushwolf', name: 'x' }, monsterId: 'hushwolf', hp: 0, alive: false }));
  for (const m of mons) if (opt.all || (opt.target && isTarget(m))) { kill(m); if (opt.fled) { m.fled = true; } }
  if (opt.pending) G._pendingPack = { id: 'belltoad', count: 2 };
  const p = G.tbFighter('p');
  if (opt.bearer) kill(p);
  if (opt.blades != null) o.f.fighters.filter(x => x.kind === 'ally').slice(opt.blades).forEach(kill);
  G.tbEndCheck();
  G._pendingPack = null;
  return o.f.result;
}

async function resume(file) {
  // A fresh process: only what was on disk.
  const d = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const k in d.blobs) blobs.set(k, d.blobs[k]);
  const G = await K.load({ seed: 11, narration: true });
  const look = () => ({ loaded: G.load(d.key), fell: fell(G, d.who), bearer: G.villagerId, live: !!(G.tbfight && !G.tbfight.over), view: G.state.village.viewership || 0,
    relics: ((G.state.scholar.inventory) || []).filter(x => x.titanRelic).length, idx: (titans(G).campaigns.network || {}).idx });
  const a = look(), b = look();
  const again = d.again ? (finish(G, { f: G.tbfight, mid: d.mid }, d.who, { target: true, bearer: true }), { fell: fell(G, d.who), idx: (titans(G).campaigns.network || {}).idx }) : null;
  process.stdout.write('\nRESUME ' + JSON.stringify({ a, b, again }) + '\n'); process.exit(0);
}

(async () => {
  if (process.argv[2] === '--resume') return resume(process.argv[3]);
  const G = await K.load({ seed: 7, narration: true });
  const { ok: _ok, done } = K.reporter('double-fall');
  const ok = (c, l, x) => _ok(l, !!c, x === undefined ? undefined : JSON.stringify(x));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'double-fall-'));
  for (const who of CALLERS) {
    let o = open(G, who);
    if (!o.f || o.f.over) { ok(false, who + ': the fight opens'); continue; }
    const was = G.villagerId;
    let r = finish(G, o, who, { target: true, bearer: true });
    ok(r === 'lost' && fell(G, who), who + ': both fall, the fight is lost and the target is down', { r, fell: fell(G, who) });
    ok(G.villagerId !== was && (G.state.village.scholarDeaths || []).length === 1 && !G.over, who + ': the bearer is dead and the mantle has passed', { was, now: G.villagerId });
    ok(count(G, /that was the price/) === 1 && !titans(G)._fight, who + ': the price is said once and the fight is closed');

    o = open(G, who); r = finish(G, o, who, { bearer: true });
    ok(r === 'lost' && !fell(G, who), who + ': a target still standing is a loss');
    o = open(G, who); r = finish(G, o, who, { bearer: true, helpersOnly: true });
    ok(r === 'lost' && !fell(G, who), who + ': only a helper down is a loss');

    const note = G.titanFellNote; G.titanFellNote = () => false;
    try { o = open(G, who); r = finish(G, o, who, { target: true, bearer: true }); } finally { G.titanFellNote = note; }
    ok(r === 'lost' && !fell(G, who), who + ': control, with the hook removed it stands again');
  }
  // not fallen: it ran, or more are on the way
  let o = open(G, 'herald'); finish(G, o, 'herald', { target: true, fled: true, bearer: true });
  ok(!fell(G, 'herald'), 'a target that got away has not fallen');
  o = open(G, 'herald'); finish(G, o, 'herald', { target: true, pending: true, bearer: true });
  ok(!fell(G, 'herald'), 'nor one with more of it on the way');
  // part of the crew is not the crew
  o = open(G, 'finale_crew'); kill(o.f.fighters.find(x => x.kind === 'monster')); finish(G, o, 'finale_crew', { bearer: true });
  ok(!fell(G, 'finale_crew'), 'part of the crew down is not the crew down');
  // the ordinary win is as it was
  o = open(G, 'network:8'); let r = finish(G, o, 'network:8', { target: true, all: true });
  ok(r === 'won' && fell(G, 'network:8') && !count(G, /that was the price/), 'control: a win with the bearer standing says nothing of a price', { r, f: fell(G, 'network:8'), n: count(G, /that was the price/) });
  // too few blades left: the key used to be lost for the run
  o = open(G, 'network:8'); finish(G, o, 'network:8', { target: true, bearer: true, blades: 3 });
  ok(fell(G, 'network:8') && !G.progState().networkLost, 'with three blades left the heart is still down and the key is given');
  // a death refused goes on as before
  o = open(G, 'network:8'); const cheat = G.maybeCheatDeath; G.maybeCheatDeath = function () { this.state.scholar.health = 9; return true; };
  try { finish(G, o, 'network:8', { target: true, all: true, bearer: true }); } finally { G.maybeCheatDeath = cheat; }
  ok(!o.f.over && !fell(G, 'network:8') && G.tbFighter('p').alive, 'a refused death: the fight goes on, nothing is settled yet');
  G.tbEndCheck(); ok(o.f.result === 'won' && fell(G, 'network:8'), 'and then it is an ordinary win', { r: o.f.result, f: fell(G, 'network:8') });

  // nobody left to take the mantle: the run ends as it does
  o = open(G, 'network:8'); const npc = G.npcIds; G.npcIds = () => [];
  try { finish(G, o, 'network:8', { target: true, bearer: true }); } finally { G.npcIds = npc; }
  ok(G.over && G.villageLost && G.won === false && (G.state.runEnd || {}).reason === 'village-lost', 'with nobody left the run is over and lost, not won', G.state.runEnd);
  ok(fell(G, 'network:8') && !count(G, /coalition walks home across/), 'the heart is still down, and nobody is said to walk home to a village that is gone');
  const sub = () => G.villageLostCopy().sub, tail = /THE HEART OF THE NETWORK fell in the same fight/i;
  ok(tail.test(sub()) && !/won|win\b|victory/i.test(sub()), 'the ending says the heart fell, and not as a win', sub());
  { const r = G.state.runEnd; G.state.runEnd = Object.assign({}, r, { day: r.day + 9 }); ok(!tail.test(sub()), 'control: the last bearer dying another day says nothing of it', sub()); G.state.runEnd = r; }
  { const o2 = open(G, 'network:8'), n2 = G.npcIds; G.over = false; G.villageLost = false; G.npcIds = () => []; try { finish(G, o2, 'network:8', { bearer: true, all: false }); } finally { G.npcIds = n2; }
    ok(G.over && G.villageLost && !/fell in the same fight/.test(sub()), 'control: the heart still standing, the ending does not say it fell', sub()); }
  console.log('  ending says: ' + (G.log || []).slice(-4).map(e => String(e.text || e)).join(' / ').slice(0, 700));

  // The moment of death. A save asked for while the mantle passes writes
  // nothing yet; what is on disk is the fight still running, then the whole
  // outcome. Each is opened in a fresh process.
  const resumeIn = (who, name, d) => {
    const f = path.join(tmp, name + who.replace(':', '_') + '.json'); fs.writeFileSync(f, JSON.stringify(Object.assign({ who }, d)));
    const c = cp.spawnSync(process.execPath, [__filename, '--resume', f], { encoding: 'utf8', maxBuffer: 1e8 });
    const line = (c.stdout.match(/^RESUME (.*)$/m) || [])[1]; return line ? JSON.parse(line) : { error: (c.stderr || c.stdout).slice(-300), a: {}, b: {} };
  };
  for (const who of ['herald', 'finale_crew', 'finale', 'network:3', 'network:8']) {
    G.over = false; G.villageLost = false; blobs.clear(); o = open(G, who);
    const was = G.villagerId; G.save(); const key = G.state.runKey;
    let mid = null; const pd = G.playerDeath;
    G.playerDeath = function () { const x = pd.apply(this, arguments); mid = { said: this.save(), blobs: Object.fromEntries(blobs) }; return x; };
    try { finish(G, o, who, { target: true, bearer: true }); } finally { G.playerDeath = pd; }
    G.save();
    ok(mid.said === 'deferred', who + ': a save asked for as the bearer dies waits for the whole outcome', mid.said);
    const x = resumeIn(who, 'mid-', { key, mid: o.mid, blobs: mid.blobs, again: true });
    ok(x.a.loaded && !x.a.fell && x.a.live && x.a.bearer === was, who + ': closed there, Continue is the fight before the blow, unpaid', x);
    ok(x.again && x.again.fell && (x.again.idx == null || x.again.idx === +who.split(':')[1] + 1), who + ': and the blow, struck again, pays once', x);
    const y = resumeIn(who, 'end-', { key, blobs: Object.fromEntries(blobs) });
    ok(y.a.loaded && y.a.fell && !y.a.live && y.a.bearer !== was, who + ': after it, Continue has the target down and the new bearer', y);
    ok(y.a.view === y.b.view && y.a.relics === y.b.relics && y.a.relics <= 1 && y.a.idx === y.b.idx, who + ': opened twice, it pays nothing more', y);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  done(); process.exit(process.exitCode || 0);
})().catch(e => { console.error(e.stack); process.exit(1); });
