// One Finale fight from a real run's saved game: node full-party.js <seed> <saved game .json.gz> <finale_crew|finale_opening>, from the root of the tree under test. Nothing in the party is built: bearer, gifts, gear and people are as the road bot brought them. Blows are learned as the game teaches; what the save already knows it keeps.
const ROOT = process.cwd(), fs = require('fs'), zlib = require('zlib'), K = require(ROOT + '/scripts/godpath/lib.js'), FB = require(ROOT + '/scripts/lib/fight-choice-bot.js');
(async () => {
  const seed = +process.argv[2], file = process.argv[3], id = process.argv[4], G = await K.load({ seed }), S = globalThis.Scattering;
  const st = JSON.parse(zlib.gunzipSync(fs.readFileSync(file))); S.state.load = () => st;
  if (!G.load('kept')) throw Error('the saved game would not load');
  Math.random = K.H.mulberry32(seed);
  G.startCombat(id);
  const f = G.tbfight; if (!f) { console.log(JSON.stringify({ seed, id, none: true })); process.exit(0); }
  const help = f.fighters.filter(x => x.kind === 'villager' || x.kind === 'ally'), h0 = help.map(x => [x, x.hp]), p = f.fighters.find(x => x.key === 'p'), b0 = p.hp;
  FB.drive(G, FB.state({ committed: true }));
  console.log(JSON.stringify({ seed, id, party: require('path').basename(file).split('-')[0], n: h0.length, b0, res: f.over ? f.result : 'open', rounds: f.round, bLost: b0 - Math.max(0, p.hp), bDead: p.hp <= 0 || !p.alive, down: h0.filter(([x]) => x.alive === false || x.hp <= 0).length, ran: h0.filter(([x]) => x.fled).length, hLost: h0.reduce((a, [x, h]) => a + h - Math.max(0, x.hp), 0), foe: f.fighters.filter(x => x.kind === 'monster').reduce((a, x) => a + Math.max(0, x.hp), 0) }));
  process.exit(0);
})().catch(e => { console.log(JSON.stringify({ err: e.message })); process.exit(1); });
