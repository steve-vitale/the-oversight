'use strict';
// The band that comes for the stores fights in its own words, not those of a
// neighbour who turned on you and hates it (raidFight.js raiderLine,
// migration.json raids.lines; w15 2026-12-27, the lead's order [needs-eyes]).
// Usage: node scripts/godpath/test-raid-words.js [--control]
const K = require('./lib'), T = K.reporter('raid-words'), CUT = process.argv.includes('--control');

(async () => {
  const G = await K.load({ seed: 7 });
  K.newRun(G);
  const said = [], say = G.say; G.say = function (t) { said.push(String(t)); return say.apply(this, arguments); };
  if (CUT) G.raiderLine = () => null; // the rule taken out: they speak as anybody who turned on you
  const v = G.state.village, ov = G.state.otherVillages[0], L = G.data.migration.raids.lines, KINDS = ['talk', 'strike', 'close', 'hurt', 'freeze', 'yield', 'flee'];
  if (!Array.isArray(ov.roster)) G.genVillageRoster(ov);
  G.state.scholar.day = 20; G.state.scholar.health = 100; G.map.px = v.px ?? 4; G.map.py = v.py ?? 4; v.away = {}; v.health = {}; G.state.systemArrived = false;
  const go = ov.roster.filter(p => p.alive !== false && p.age >= 18).slice(0, 4);
  G.state.pendingRaidDefense = { villageId: ov.id, champion: go[0].name, raiders: go.slice(1).map(p => p.name.split(' ')[0]), party: go.map(p => ({ id: p.id, name: p.name, temperament: p.temperament })), demand: 5000, day: 20 };
  T.ok('the fight is on', G.answerRaidDefense('fight') === 'board' && !!G.tbfight);
  const P = G.tbFighter('p'), h = G.tbfight.fighters.find(x => x.raider), S = globalThis.Scattering, real = Math.random, roll = S.combat.roll, read = G.tbPanicRead, end = G.tbEndCheck;
  G.tbWhomTheyGoFor = () => P; G.tbEndCheck = () => false;
  const base = Object.assign({}, h);
  // One turn of one fighter, set up to do one thing. How many coins it took, what it said, what it did.
  const turn = (kind, raider, coin) => {
    for (const k of Object.keys(h)) delete h[k];
    Object.assign(h, base, { raider, kind: 'hostile', _talked: kind !== 'talk', _begged: kind !== 'hurt' && kind !== 'talk', hp: kind === 'hurt' ? base.maxHp / 2 : kind === 'talk' ? base.maxHp * 0.7 : base.maxHp, _bound: kind === 'close' || kind === 'yield' ? 2 : 0 });
    const by = kind === 'strike' || kind === 'yield'; h.mx = by ? P.mx : P.mx > 4 ? 0 : 8; h.my = by ? P.my + (P.my < 8 ? 1 : -1) : P.my;
    P.hp = 100; P.alive = true; G.tbfight.over = false; said.length = 0;
    G.tbPanicRead = () => ({ act: { yield: 'broken', flee: 'broken', freeze: 'freeze' }[kind] || null });
    let n = 0; Math.random = () => { n++; return coin; }; S.combat.roll = () => 8;
    try { G.tbHostileTurn(h); } finally { Math.random = real; S.combat.roll = roll; G.tbPanicRead = read; }
    return { n, did: [h.mx, h.my, h.hp, h.kind, !!h.fled, P.hp].join(), line: said.find(t => /^\u{1F52A}/u.test(t)) || '' };
  };
  const tail = l => l.split(/\{[nt]\}/).map(x => x.trim()).sort((a, b) => b.length - a.length)[0], theirs = (kind, line) => L[kind].some(l => line.includes(tail(l)));

  T.section('each thing they do, in their own words');
  for (const k of KINDS) { const r = turn(k, true, 0.4); T.ok(k, theirs(k, r.line), r.line); }
  T.section('a neighbour who turned on you still speaks as before');
  for (const k of KINDS) { const r = turn(k, false, 0.4); T.ok(k, !!r.line && !KINDS.some(x => theirs(x, r.line)), r.line); }
  T.section('the words change nothing else');
  for (const k of KINDS) { const a = turn(k, true, 0.4), b = turn(k, false, 0.4); T.ok(k + ': the same coins, the same outcome', a.n === b.n && a.did === b.did, JSON.stringify([a.n, a.did, b.n, b.did])); }
  T.section('every line reads right');
  { const was = base.name; base.name = 'A man, maybe 40s'; const mid = turn('talk', true, 0).line, first = turn('strike', true, 0).line; base.name = was;
    T.ok('somebody known by their looks has no capital inside a sentence, and one at its start', / a man, maybe 40s/.test(mid) && !/A man/.test(mid) && /A man, maybe 40s/.test(first), mid + ' | ' + first); }
  const all = KINDS.flatMap(k => L[k].map(l => [k, l]));
  T.ok('each one names who does it, once', all.every(([, l]) => l.split('{n}').length === 2));
  T.ok('a blow names who it lands on, and nothing else does', all.every(([k, l]) => (k === 'strike') === l.includes('{t}')));
  T.ok('"you" fits wherever a blow names somebody', all.every(([, l]) => !/\{t\}'s/.test(l)));
  const seen = []; for (let i = 0; i < 40; i++) seen.push(turn('strike', true, (i % 10) / 10).line, turn('strike', false, (i % 10) / 10).line);
  T.ok('nobody ever hits "you\'s" anything, theirs or a neighbour', seen.every(l => l && !/you's|\{/.test(l)), seen.find(l => !l || /you's|\{/.test(l)));
  G.tbfight._fresh = {}; const once = L.strike.map(() => turn('strike', true, 0.4).line);
  T.ok('nobody in the band repeats a line until all are used', new Set(once).size === L.strike.length, new Set(once).size + ' of ' + L.strike.length);
  G.tbEndCheck = end;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
