#!/usr/bin/env node
'use strict';
// How often the play-loop bot reaches Haven's social life, the field stores,
// loot claims and the Table, and whether each worked (ledger C8, C9, C12,
// C13). One harness per child process, seeds sequential within a child.
//
//   node scripts/playloop-haven-coverage.js run --seeds 31201-31216 --days 60 --par 2 --out DIR
//   node scripts/playloop-haven-coverage.js one SEED DAYS      (one run, JSON on stdout)
//   node scripts/playloop-haven-coverage.js report DIR         (tables from DIR/runs.jsonl)
//
// Seeds must not be the goal seeds (5001-5016).
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

const ROOT = path.join(__dirname, '..');

async function one(seed, days) {
  const { loadGame, setupGame, quietLog, runDays } = require('./sim-harness.js');
  const { playloop, playloopSummary } = require('./policies/playloop.js');
  const { Game } = await loadGame({ seed });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  await quietLog(() => runDays(Game, playloop, { days }));
  const ctx = playloop.lastCtx || {};
  const pl = playloopSummary(ctx);
  const S = Game.snareLedger ? Game.snareLedger() : {};
  const L = Game.lootLedger ? Game.lootLedger() : {};
  const H = Game.havenLifeLog ? Game.havenLifeLog() : {};
  const pg = Game.progState ? Game.progState() : {};
  return {
    seed, days, dayEnd: Game.state.scholar.day, over: !!Game.over, won: !!Game.won,
    pl, snares: { ...S }, loot: { taken: (L.taken || []).length, got: (L.got || []).length, refilled: (L.refilled || []).length },
    life: H, table: { waiting: !!pg.tableWaiting, done: !!pg.tableDone, path: pg.tablePath || ((Game.tableState && Game.tableState()) || {}).path || null },
    errors: (ctx.plErrors || []).slice(0, 10),
  };
}

function parseSeeds(s) {
  const out = [];
  for (const part of String(s).split(',')) {
    const [a, b] = part.split('-').map(Number);
    for (let x = a; x <= (b || a); x++) out.push(x);
  }
  if (out.some(x => x >= 5001 && x <= 5016)) throw Error('goal seeds 5001-5016 are not for this');
  return out;
}

async function run(args) {
  const seeds = parseSeeds(args.seeds || '31201-31216');
  const days = +(args.days || 60), par = Math.min(2, +(args.par || 2));
  const out = args.out; fs.mkdirSync(out, { recursive: true });
  const file = path.join(out, 'runs.jsonl');
  const done = new Set(fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l).seed) : []);
  const todo = seeds.filter(s => !done.has(s));
  let i = 0;
  const worker = async () => {
    while (i < todo.length) {
      const seed = todo[i++];
      const txt = await new Promise(res => {
        const p = spawn(process.execPath, [__filename, 'one', String(seed), String(days)], { cwd: ROOT });
        let o = ''; p.stdout.on('data', d => { o += d; }); p.stderr.on('data', () => {});
        p.on('close', () => res(o));
      });
      const line = txt.split('\n').filter(l => l.startsWith('{')).pop();
      fs.appendFileSync(file, (line || JSON.stringify({ seed, error: 'no result' })) + '\n');
      console.log('seed', seed, line ? 'ok' : 'ERROR');
    }
  };
  await Promise.all(Array.from({ length: par }, worker));
  report(out);
}

function report(dir) {
  const rows = fs.readFileSync(path.join(dir, 'runs.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)).filter(r => !r.error);
  const n = rows.length;
  const keys = new Set();
  for (const r of rows) for (const k of Object.keys(r.pl)) keys.add(k);
  const tot = k => rows.reduce((a, r) => a + (r.pl[k] || 0), 0);
  const seedsWith = k => rows.filter(r => (r.pl[k] || 0) > 0).length;
  const lines = [];
  const row = (system, fired, firedKey, worked, note) => lines.push(`| ${system} | ${fired} | ${seedsWith(firedKey)}/${n} | ${worked} | ${note || ''} |`);
  lines.push(`Runs: ${n} (seeds ${rows.map(r => r.seed).join(', ')}), mean last day ${(rows.reduce((a, r) => a + r.dayEnd, 0) / n).toFixed(1)}, runs over ${rows.filter(r => r.over).length}, bot errors ${rows.reduce((a, r) => a + r.errors.length, 0)}.`);
  lines.push('');
  lines.push('| system | fired (total) | seeds where it fired | worked | note |');
  lines.push('|---|---|---|---|---|');
  row('evenings drawn', tot('plEvenings'), 'plEvenings', '-');
  const askKinds = [...keys].filter(k => /^plAsk_/.test(k)).map(k => k.slice(6)).sort();
  for (const a of askKinds) row('ask: ' + a, tot('plAsk_' + a), 'plAsk_' + a, tot('plAskOk_' + a) + ' answered ok');
  row('asks put off (Not now)', tot('plAskLater'), 'plAskLater', '-');
  const personKinds = [...keys].filter(k => /^plPerson_/.test(k)).map(k => k.slice(9)).sort();
  for (const a of personKinds) row('person: ' + a, tot('plPerson_' + a), 'plPerson_' + a, tot('plPersonOk_' + a) + ' ok');
  row('conversations', tot('plTalks'), 'plTalks', tot('plTalkReplies') + ' replies', tot('plTalkRefused') + ' refused to talk');
  const gKinds = [...keys].filter(k => /^plGather_/.test(k)).map(k => k.slice(9)).sort();
  for (const a of gKinds) row('gathering: ' + a, tot('plGather_' + a), 'plGather_' + a, tot('plGatherOk_' + a) + ' ok');
  const sn = k => rows.reduce((a, r) => a + ((r.snares || {})[k] || 0), 0);
  const snSeeds = k => rows.filter(r => ((r.snares || {})[k] || 0) > 0).length;
  lines.push(`| snares set by the bearer | ${sn('set')} | ${snSeeds('set')}/${n} | ${sn('mine')} catches collected | offered ${tot('plSnareSetSeen')} times; refused off the wild ${sn('refused')} |`);
  lines.push(`| other havens' snares | ${sn('theirs')} catches taken home | ${snSeeds('theirs')}/${n} | - | |`);
  lines.push(`| theft from your snare | ${sn('stolenFromUs')} | ${snSeeds('stolenFromUs')}/${n} | food to the thief's pantry | |`);
  lines.push(`| theft by the bearer | ${sn('stolenByUs')} | ${snSeeds('stolenByUs')}/${n} | seen ${sn('seen')} | bot robbed ${tot('plSnareRobbed')} of ${tot('plSnareRobSeen')} offered |`);
  row('stash buried', tot('plStashBuried'), 'plStashBuried', '-');
  row('stash dug up', tot('plStashDug'), 'plStashDug', '-');
  const lt = k => rows.reduce((a, r) => a + ((r.loot || {})[k] || 0), 0);
  const ltSeeds = k => rows.filter(r => ((r.loot || {})[k] || 0) > 0).length;
  lines.push(`| loot taken by others first | ${lt('taken')} | ${ltSeeds('taken')}/${n} | - | |`);
  lines.push(`| loot got by the bearer (tracked spots) | ${lt('got')} | ${ltSeeds('got')}/${n} | - | |`);
  row('Table offered in the evening', tot('plTableOffered'), 'plTableOffered', tot('plTableSeat') + ' seats taken', 'waits ' + tot('plTableWaits') + ', ready ' + tot('plTableReady'));
  row('Table seat taken as a last chance', tot('plTableLastChance'), 'plTableLastChance', '-', 'the shared judgment said wait; Haven was going under');
  row('Table choices answered', tot('plTableAnswers'), 'plTableAnswers', rows.filter(r => r.table.done).length + ' tables done, ' + rows.filter(r => r.won).length + ' runs won', 'paths: ' + rows.map(r => r.table.path).filter(Boolean).join(', '));
  row('titan muster: council', tot('plTitanCouncil'), 'plTitanCouncil', '-');
  row('titan muster: commit', tot('plTitanCommit'), 'plTitanCommit', '-');
  const md = lines.join('\n');
  fs.writeFileSync(path.join(dir, 'coverage.md'), md + '\n');
  console.log(md);
}

const [cmd, ...rest] = process.argv.slice(2);
const args = {};
for (let k = 0; k < rest.length; k++) if (rest[k].startsWith('--')) args[rest[k].slice(2)] = rest[++k];
if (cmd === 'one') {
  one(+rest[0], +rest[1] || 60).then(r => { process.stdout.write(JSON.stringify(r) + '\n'); process.exit(0); }, e => { console.error(e); process.exit(1); });
} else if (cmd === 'run') {
  run(args).catch(e => { console.error(e); process.exit(1); });
} else if (cmd === 'report') {
  report(rest[0]);
} else {
  console.log('usage: run --seeds A-B --days N --par 2 --out DIR | one SEED DAYS | report DIR');
}
