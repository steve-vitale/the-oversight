// whole-game.js: every game module, in index.html order, for a test that keeps
// its own seed, clock and window. New tests use scripts/sim-harness.js or
// scripts/godpath/lib.js; this is for older ones that carried their own list
// of modules. A written-out list falls behind each time a module is added, and
// the test then plays a game with pieces missing (w16 2026-12-25).
//   require('./lib/whole-game')()                    -> globalThis.Scattering
//   require('./lib/whole-game')({ 'src/js/x.js': source }) uses that source
// The page-only files are left out, as in sim-harness. A module that does not
// load stops the test.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const PAGE_ONLY = /app\.js|sprites\.js|tile-scenes\.js|move-anim\.js|drama\.js/;
function modules() {
  return [...fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/src\/js\/[^"']*?\.js/g)].map(m => m[0]).filter(f => !PAGE_ONLY.test(f));
}
function evalModule(__file, __source) {
  const module = { exports: {} }, exports = module.exports; // their export guards write here
  eval(__source + '\n//# sourceURL=' + __file);
}
module.exports = function wholeGame(sources) {
  const stubbed = typeof global.window === 'undefined';
  if (stubbed) global.window = global; // some modules read it while loading
  for (const f of modules()) {
    evalModule(f, (sources && sources[f]) || fs.readFileSync(path.join(ROOT, f), 'utf8'));
    if (f === 'src/js/game.js') global.Game = globalThis.Scattering.Game; // later modules name it bare, as the page lets them
  }
  if (stubbed) delete global.window;
  return globalThis.Scattering;
};
module.exports.modules = modules;
