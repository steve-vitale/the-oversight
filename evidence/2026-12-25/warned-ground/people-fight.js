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
  let marked = 0, onIt = 0; const T = G.tbVillagerTurn;
  G.tbVillagerTurn = function (v) { const d = G.tbDangerCells(), was = d.has(v.mx + ',' + v.my), y = T.apply(this, arguments); if (d.size) marked++; if (d.has(v.mx + ',' + v.my)) onIt++; return y; };
  FB.drive(G, FB.state());
  console.log(JSON.stringify({ seed, name, n: h0.length, b0, res: f.over ? f.result : 'open', rounds: f.round, marked, onIt, bLost: b0 - Math.max(0, p.hp), bDead: p.hp <= 0 || !p.alive, down: h0.filter(([x]) => x.alive === false || x.hp <= 0).length, ran: h0.filter(([x]) => x.fled).length, hLost: h0.reduce((a, [x, h]) => a + h - Math.max(0, x.hp), 0) }));
  process.exit(0);
})().catch(e => { console.log(JSON.stringify({ err: e.message })); process.exit(1); });
