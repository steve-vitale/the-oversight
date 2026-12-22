'use strict';
// VARIED LANDINGS in the sim harness (Steve 2026-11-15: "that starting
// randomization plus accounting for that locations seasonality should allow
// for a lot of natural replayability"). The live game lands in a random
// playable region on the real date; the harness used to land every seed in
// the same woodland fall (first-run origin + frozen clock). With
// landing:'varied' the seed picks region and start date; the default stays
// fixed so pinned panels keep their landing. Each load runs in its own
// process (one harness per process).
// Usage: node scripts/godpath/test-varied-landing.js
const { execFileSync } = require('child_process');
const path = require('path');
const K = require('./lib'), T = K.reporter('varied-landing');

function probe(seed, landing) {
  const code = `
    const H = require(${JSON.stringify(path.join(K.ROOT, 'scripts', 'sim-harness.js'))});
    (async () => {
      const { Game, manifest } = await H.quietLog(() => H.loadGame({ seed: ${seed}, landing: ${JSON.stringify(landing)} }));
      await H.setupGame(Game);
      process.stdout.write('@@' + JSON.stringify({ region: Game.state.region, season: Game.season(1).id, landing: manifest.landing || null }));
    })().catch(e => { console.error(e); process.exit(2); });`;
  const out = execFileSync(process.execPath, ['-e', code], { encoding: 'utf8', env: Object.assign({}, process.env, { SIM_LANDING: '' }) });
  return JSON.parse(out.slice(out.lastIndexOf('@@') + 2));
}

const seeds = [190423, 190424, 190425, 190426, 190427, 190428, 190429, 190430, 190431, 190432, 190433, 190434];
const fixed = seeds.slice(0, 3).map(s => probe(s, 'fixed'));
// The fixed manifest names its landing too (2026-12-17, w5), so a varied run is never
// read as a fixed one: mode 'fixed', no region picked, the one fixed start.
T.ok('fixed (default) lands every seed in the same place and season', fixed.every(f => f.region === fixed[0].region && f.season === fixed[0].season && f.landing && f.landing.mode === 'fixed' && f.landing.region === null && f.landing.startMs === fixed[0].landing.startMs), JSON.stringify(fixed));
const varied = seeds.map(s => probe(s, 'varied'));
const regions = new Set(varied.map(v => v.region)), seasons = new Set(varied.map(v => v.region + ':' + v.season));
T.ok('varied spreads 12 seeds over at least 4 regions', regions.size >= 4, [...regions].join(','));
T.ok('varied spreads them over at least 6 region-seasons', seasons.size >= 6, [...seasons].join(','));
T.ok('the manifest records the landing', varied.every(v => v.landing && v.landing.mode === 'varied' && v.landing.region === v.region));
const again = probe(seeds[4], 'varied');
T.ok('the same seed lands in the same place again', again.region === varied[4].region && again.season === varied[4].season);
// The runners land varied by default (Steve 2026-12-18: "Sims should vary.");
// fixed stays one switch away. sweep-compare (the sweeps and balance-panel's
// cases) through a real one-day run in its own process; balance-panel's
// option, its child's flag and fun-eval's arms read directly.
function sweep(env) {
  const code = `
    const S = require(${JSON.stringify(path.join(K.ROOT, 'scripts', 'sweep-compare.js'))});
    (async () => {
      const rep = await S.runComparison({ seeds: [190427], policies: ['competent'], days: 1 });
      process.stdout.write('@@' + JSON.stringify(rep.runs[0].landing));
    })().catch(e => { console.error(e); process.exit(2); });`;
  const out = execFileSync(process.execPath, ['-e', code], { encoding: 'utf8', env: Object.assign({}, process.env, env), stdio: ['ignore', 'pipe', 'ignore'] });
  return JSON.parse(out.slice(out.lastIndexOf('@@') + 2));
}
const swV = sweep({ SIM_LANDING: '' }), swF = sweep({ SIM_LANDING: 'fixed' });
T.ok('sweep-compare lands varied by default, where the harness lands that seed', swV && swV.mode === 'varied' && swV.region === varied[4].region, JSON.stringify(swV));
T.ok('SIM_LANDING=fixed keeps the sweep on the fixed landing', swF && swF.mode === 'fixed', JSON.stringify(swF));
const BP = require(path.join(K.ROOT, 'scripts', 'balance-panel.js'));
let bpBad = false; try { BP.panelLanding('sideways', {}); } catch (e) { bpBad = /fixed or varied/.test(e.message); }
T.ok('balance-panel lands varied by default; --landing or SIM_LANDING picks fixed; anything else is refused', BP.panelLanding(null, {}) === 'varied' && BP.panelLanding('fixed', {}) === 'fixed' && BP.panelLanding(null, { SIM_LANDING: 'fixed' }) === 'fixed' && bpBad);
let bpArg = true; try { BP.validateArguments(['--landing', 'varied', '--out', 'x']); } catch (e) { bpArg = false; }
T.ok('balance-panel takes --landing', bpArg);
T.done();
