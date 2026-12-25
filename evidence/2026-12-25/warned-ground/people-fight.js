// One real fight with a person, from a saved game: node people-fight.js <seed> <folder> <name>, from the root of the tree under test. The party, its gear and the stranger are as the run had them.
const ROOT = process.cwd(), fs = require('fs'), zlib = require('zlib'), K = require(ROOT + '/scripts/godpath/lib.js'), FB = require(ROOT + '/scripts/lib/fight-choice-bot.js');
(async () => {
  const seed = +process.argv[2], dir = process.argv[3], name = process.argv[4], G = await K.load({ seed }), S = globalThis.Scattering;
  const row = fs.readFileSync(dir + '/index.jsonl', 'utf8').trim().split('\n').map(l => JSON.parse(l)).find(x => x.name === name);
  const st = JSON.parse(zlib.gunzipSync(fs.readFileSync(dir + '/' + name + '.json.gz'))); S.state.load = () => st;
  if (!G.load('kept')) throw Error('the saved game would not load');
  Math.random = K.H.mulberry32(seed);
  G.apStartEncounter(row.pid, row.opts || undefined);
  const f = G.tbfight; if (!f) { console.log(JSON.stringify({ seed, name, none: true })); process.exit(0); }
  const help = f.fighters.filter(x => x.kind === 'villager' || x.kind === 'ally'), h0 = help.map(x => [x, x.hp]), p = f.fighters.find(x => x.key === 'p'), b0 = p.hp;
  // What each helper did with their turn, and how many of ours could reach an enemy when it ended.
  const C = S.combat, Q = C.villagerDecide, t = { turns: 0, marked: 0, began: 0, left: 0, stayed: 0, struck: 0, struckBegan: 0, neither: 0, neitherOff: 0, otherAct: 0, reach: 0, reachMarked: 0 }, fell = []; let act = null;
  C.villagerDecide = function (v) { const y = Q.apply(this, arguments); act = { who: v, type: y.action && y.action.type }; return y; };
  const foes = () => f.fighters.filter(x => (x.kind === 'hostile' || x.kind === 'monster') && x.alive && !x.fled), ours = () => f.fighters.filter(x => x.kind !== 'hostile' && x.kind !== 'monster' && x.alive && !x.fled && x.hp > 0);
  const near = (a, b) => Math.max(Math.abs(a.mx - b.mx), Math.abs(a.my - b.my)), reach = () => ours().filter(a => foes().some(b => near(a, b) <= 1)).length;
  const T = G.tbVillagerTurn;
  G.tbVillagerTurn = function (v) {
    const d = G.tbDangerCells(), k = () => v.mx + ',' + v.my, was = d.has(k()), n = d.size; act = null;
    const y = T.apply(this, arguments), a = act && act.who === v ? act.type : null; if (!v.alive || v.hp <= 0) return y;
    t.turns++; if (n) t.marked++; if (was) { t.began++; if (d.has(k())) t.stayed++; else t.left++; }
    if (a === 'strike' || a === 'harry') { t.struck++; if (was) t.struckBegan++; } else if (a === 'wait' || !a) { t.neither++; if (was && !d.has(k())) t.neitherOff++; } else t.otherAct++;
    const r = reach(); t.reach += r; if (n) t.reachMarked += r; return y;
  };
  // Who the fallen stood beside, looked at each time anybody's health is taken.
  const gone = new Set(), look = () => { for (const [x] of h0) if (!gone.has(x) && (x.alive === false || x.hp <= 0)) { gone.add(x); const o = ours().filter(z => z !== x), b = o.filter(z => near(z, x) <= 1); fell.push({ round: f.round, friends: b.length, bearer: b.some(z => z.key === 'p'), nearest: o.length ? Math.min(...o.map(z => near(z, x))) : null, foes: foes().filter(z => near(z, x) <= 1).length, inReach: reach() }); } };
  for (const m of ['tbMonsterTurn', 'tbAfterPlayerAction', 'tbRoundWrap']) if (G[m]) { const W = G[m]; G[m] = function () { const y = W.apply(this, arguments); look(); return y; }; }
  FB.drive(G, FB.state()); look();
  console.log(JSON.stringify({ seed, name, n: h0.length, b0, res: f.over ? f.result : 'open', rounds: f.round, t, fell, bLost: b0 - Math.max(0, p.hp), bDead: p.hp <= 0 || !p.alive, down: h0.filter(([x]) => x.alive === false || x.hp <= 0).length, ran: h0.filter(([x]) => x.fled).length, hLost: h0.reduce((a, [x, h]) => a + h - Math.max(0, x.hp), 0) }));
  process.exit(0);
})().catch(e => { console.log(JSON.stringify({ err: e.message })); process.exit(1); });
