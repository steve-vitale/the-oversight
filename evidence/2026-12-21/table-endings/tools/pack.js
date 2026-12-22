// node pack.js outGz : compact per-run rows for base, strong and averse (w5-r4)
const fs = require('fs'), zlib = require('zlib'), path = require('path');
const out = [];
for (const [dir, tree] of [['out/base', '10dbadc4b2'], ['out/strong', '10dbadc4b2'], ['out/averse', '3e5960dc08']]) {
  for (const f of fs.readdirSync(path.join(__dirname, dir)).filter(f => f.endsWith('.json'))) {
    const o = JSON.parse(fs.readFileSync(path.join(__dirname, dir, f), 'utf8')), t = o.tp;
    out.push({ tree, file: f, seed: o.seed, policy: o.policy, arm: t.arm, start: o.start, day: o.day, over: o.over, won: o.won, runEnd: t.runEndFull, scatter: t.scatter,
      table: t.table, announceDay: t.tl.announceDay, sit: t.tl.sit ? { day: t.tl.sit.day, seat: t.tl.sit.seat, doors: t.tl.sit.doors, facts: (t.tl.sit.snap || {}).facts, seatDetail: (t.tl.sit.snap || {}).seatDetail, ladder: (t.tl.sit.snap || {}).ladder } : null,
      walks: t.tl.walks, fails: t.tl.fails, choices: t.tl.choices.map(c => ({ path: c.path, beat: c.beat, id: c.id, meters: c.meters })), final: t.tl.final || null,
      oracle: t.tl.oracle || null, strong: t.tl.strong || null, strongSearches: t.tl.strongSearches || null, ctx: t.ctx,
      samples: (t.tl.samples || []).map(s => ({ day: s.day, roster: s.roster, pantry: s.pantry, hungryDays: s.hungryDays, seat: s.seat, facts: s.facts, w4: (s.seatDetail || {}).w4, w5: (s.seatDetail || {}).w5, contests: (s.seatDetail || {}).contestsN, ladder: s.ladder && { peak: s.ladder.peak, counted: s.ladder.counted, capstone: s.ladder.capstone }, cls: s.cls })),
      hungry: o.hungry, residentDays: o.residentDays, lowPantryDays: o.lowPantryDays, sampleDays: o.sampleDays, maxRoster: o.maxRoster, alive: o.alive, deathCauses: o.deathCauses, waves: (o.pressure || {}).waves || null });
  }
}
fs.writeFileSync(process.argv[2], zlib.gzipSync(JSON.stringify(out)));
console.log(out.length, 'rows', fs.statSync(process.argv[2]).size, 'bytes');
