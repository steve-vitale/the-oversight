'use strict';
// node read.js <root> <folder of <arm>-<policy>-<seed>.json/.jsonl> <first seed> <last seed>
// arms: before, after. WIDE: kinds with a damaging burst; a fight counts as wide when one of them is size 2+. Decides by the terms in the README; the rest is printed beside.
const fs = require('fs'), path = require('path');
const [root, dir, a, b] = process.argv.slice(2), E = require(path.resolve(root, 'scripts/goals-eval.js'));
const sum = v => v.reduce((x, y) => x + y, 0), mean = v => sum(v) / v.length;
let s = 1; const rnd = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
const ci = v => { const m = []; for (let i = 0; i < 10000; i++) m.push(mean(v.map(() => v[Math.floor(rnd() * v.length)]))); m.sort((x, y) => x - y); return [m[250], m[9749]]; };
const show = v => `${mean(v).toFixed(2)} [${ci(v).map(x => x.toFixed(2)).join(', ')}]`;
const won = r => !!r.won || /^table-won/.test(r.runEnd || ''), fell = r => !!r.over && !won(r);
// A lost Haven is Game.villageLost (goals-probe's communityLost / runEnd village-lost), as the
// merge rule says. The first read counted any ending not won (fell), so a downgraded Table walk
// counted as a lost Haven: a counting fault, fixed openly; the old count is printed beside.
const lostH = r => !!r.communityLost || /^village-lost/.test(r.runEnd || '');
const MD = require(path.resolve(root, 'src/data/monsters.json')), ML = Array.isArray(MD) ? MD : MD.monsters;
const WIDE = new Set(ML.filter(d => [d.attack, ...(d.attacks || [])].some(a => a && a.pattern && a.pattern.type === 'burst' && a.damage)).map(d => d.id));
const out = {};
for (const pol of ['capable', 'playloop']) {
  const P = [];
  for (let seed = +a; seed <= +b; seed++) {
    const get = arm => { const p = path.join(dir, `${arm}-${pol}-${seed}`), r = JSON.parse(fs.readFileSync(p + '.json'));
      const L = fs.existsSync(p + '.jsonl') ? fs.readFileSync(p + '.jsonl', 'utf8').split('\n').filter(Boolean).map(x => JSON.parse(x)) : [];
      r.bearerFightDeaths = L.filter(x => x.bearerDown && x.inFight).length;
      r.bearerMonsterFightDeaths = L.filter(x => x.bearerDown && x.inFight && x.fight && x.fight.monsters > 0).length;
      r.bearerDowns = L.filter(x => x.bearerDown).length;
      r.helperFightDeaths = sum(L.map(x => (x.helpersDead || []).length));
      r.helperMonsterFightDeaths = sum(L.filter(x => (x.fight ? x.fight.monsters : x.monsters) > 0).map(x => (x.helpersDead || []).length));
      r.monsterFights = L.filter(x => x.fightEnd && x.monsters > 0).length;
      // Wide burst beasts (size 2 or more, a damaging burst in the data): their fights apart.
      const wide = x => ((x.fight ? x.fight.ids : x.ids) || []).some(([id, sz]) => sz >= 2 && WIDE.has(id));
      r.wideFights = L.filter(x => x.fightEnd && wide(x)).length;
      r.wideWon = L.filter(x => x.fightEnd && wide(x) && x.fightEnd === 'won').length;
      r.wideBearerDeaths = L.filter(x => x.bearerDown && x.inFight && wide(x)).length;
      r.wideHelperDeaths = sum(L.filter(x => wide(x)).map(x => (x.helpersDead || []).length));
      return r; };
    P.push([get('before'), get('after')]);
  }
  const win = P.map(([x, y]) => { const T = E.pairWindow(x, y); return sum(y.residentsByDay.slice(0, T)) - sum(x.residentsByDay.slice(0, T)); });
  const two = f => `${sum(P.map(p => f(p[0])))} -> ${sum(P.map(p => f(p[1])))}`;
  const rdCI = ci(win), lostCI = ci(P.map(([x, y]) => lostH(y) - lostH(x)));
  console.log(`\n${pol}: ${P.length} pairs`);
  console.log(`  DECIDES resident-days, shared window, after minus before, a run: ${show(win)}`);
  console.log(`  DECIDES lost Havens (villageLost) ${two(r => +lostH(r))}; paired difference a run ${show(P.map(([x, y]) => lostH(y) - lostH(x)))}`);
  console.log(`  old count, any ending not won (not deciding): ${two(r => +fell(r))}; ${show(P.map(([x, y]) => fell(y) - fell(x)))}`);
  console.log(`  verdict: ${rdCI[1] < 0 || lostCI[0] > 0 ? 'FAILS its terms' : 'passes its terms'}`);
  console.log(`  bearer deaths in fights ${two(r => r.bearerFightDeaths)} (in monster fights ${two(r => r.bearerMonsterFightDeaths)}); bearer down at all ${two(r => r.bearerDowns)}`);
  console.log(`  helpers dead in fights ${two(r => r.helperFightDeaths)} (in monster fights ${two(r => r.helperMonsterFightDeaths)})`);
  console.log(`  Table wins ${two(r => +won(r))}; whole-run resident-days ${two(r => r.residentDays)}; people dead ${two(r => r.humanDeaths)}; monster fights ${two(r => r.monsterFights)}; days ${two(r => r.residentsByDay.length)}`);
  console.log(`  wide burst beasts (size 2+, a burst): fights ${two(r => r.wideFights)}, won ${two(r => r.wideWon)}, bearer deaths ${two(r => r.wideBearerDeaths)}, helpers dead ${two(r => r.wideHelperDeaths)}`);
  out[pol] = { pairs: P.length, rdWindow: { mean: mean(win), ci: rdCI }, lost: { before: sum(P.map(p => +lostH(p[0]))), after: sum(P.map(p => +lostH(p[1]))), ci: lostCI }, notWonOld: { before: sum(P.map(p => +fell(p[0]))), after: sum(P.map(p => +fell(p[1]))) } };
}
if (process.env.JOUT) fs.writeFileSync(process.env.JOUT, JSON.stringify(out));
