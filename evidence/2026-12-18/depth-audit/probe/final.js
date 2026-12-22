// final.js <outGz> : bundle summaries and compact per-run records into one gz.
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const R = 'D:/owtmp/w7/depth';
const readJ = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const tryJ = f => { try { return readJ(f); } catch (e) { return { error: String(e.message) }; } };
const jsonAfterBrace = f => { const t = fs.readFileSync(f, 'utf8'); return JSON.parse(t.slice(t.indexOf('{'))); };
function compactRuns(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir)) {
    if (!/\.json$/.test(f) || /^lab-/.test(f)) continue;
    let j; try { j = readJ(path.join(dir, f)); } catch (e) { out.push({ file: f, error: e.message }); continue; }
    if (!j.depth) continue;
    const dk = ['d', 'wave', 'pantry', 'roster', 'ration', 'wClean', 'wDirty', 'wCap', 'kcal', 'hyd', 'hp', 'atHaven', 'foodP', 'foodW'];
    out.push({
      file: f, seed: j.seed, policy: j.policy, days: j.days, region: j.region, landing: j.landing, landingMode: j.landingMode, startSeason: j.startSeason,
      outcome: j.outcome, deaths: j.deaths, counters: j.counters, decisionsDay: j.decisions && j.decisions.day,
      depth: {
        dailyCols: dk, daily: (j.depth.daily || []).map(q => dk.map(k => q[k])),
        kills: j.depth.kills, fights: j.depth.fights, relief: j.depth.relief, warn: j.depth.warn,
        food: { player: j.depth.food && j.depth.food.player, world: j.depth.food && j.depth.food.world, bySrc: j.depth.food && j.depth.food.bySrc },
      },
    });
  }
  return out;
}
const lab = {};
for (const f of ['lab-old-solo', 'lab-old-party', 'lab-new-solo', 'lab-new-party']) lab[f] = tryJ(path.join(R, 'out', f + '.json'));
const B = {
  made: new Date().toISOString(),
  roots: { old: '58d8ab256 game + 18abe05c3 scripts (h-old-newscripts)', new: '18abe05c3 native', scan: 'game at rev + 18abe05c3 scripts' },
  summaries: {
    screen: jsonAfterBrace(path.join(R, 'meas/out-sum.txt')),
    hold: fs.existsSync(path.join(R, 'meas/hold-sum.txt')) ? jsonAfterBrace(path.join(R, 'meas/hold-sum.txt')) : null,
    pantryScreen: tryJ(path.join(R, 'meas/out-pantry.json')),
    pantryHold: fs.existsSync(path.join(R, 'meas/hold-pantry.json')) ? tryJ(path.join(R, 'meas/hold-pantry.json')) : null,
    scanRows: tryJ(path.join(R, 'meas/scan-rows.json')),
    ext: fs.existsSync(path.join(R, 'meas/ext-sum.json')) ? tryJ(path.join(R, 'meas/ext-sum.json')) : null,
    deathrate: { screen: tryJ(path.join(R, 'meas/out-deathrate.json')), hold: tryJ(path.join(R, 'meas/hold-deathrate.json')) },
    native: fs.existsSync(path.join(R, 'meas/native-sum.json')) ? tryJ(path.join(R, 'meas/native-sum.json')) : null,
  },
  lab,
  runs: { screen: compactRuns(path.join(R, 'out')), hold: compactRuns(path.join(R, 'hold')), scan: compactRuns(path.join(R, 'scan')), ext: compactRuns(path.join(R, 'ext')) },
};
const buf = zlib.gzipSync(Buffer.from(JSON.stringify(B)), { level: 9 });
fs.writeFileSync(process.argv[2], buf);
console.log('wrote', process.argv[2], buf.length, 'bytes; runs', Object.fromEntries(Object.entries(B.runs).map(([k, v]) => [k, v.length])));
