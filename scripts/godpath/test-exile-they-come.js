'use strict';
// Everybody sent away is told "Be off Haven's ground by dawn ... they'll come."
// The uprising (justice.js) waits for stage 3 of the justice ladder, which only
// the moot set, so nobody came for a freeloader or for the phoenix fires
// (w15 2026-12-26). Every way out sets it now, in exilePlayer (betrayal.js).
// Usage: node scripts/godpath/test-exile-they-come.js [--control-stage]
const K = require('./lib'), T = K.reporter('exile-they-come');
const CONTROL = process.argv.includes('--control-stage');

(async () => {
  const G = await K.load({ seed: 7 });
  K.newRun(G);
  G.state.systemArrived = true;
  const said = [], say = G.say;
  G.say = function (t) { said.push(String(t)); return say.apply(this, arguments); };
  if (CONTROL) { // the rule taken out: the ladder is left where it was
    const ex = G.exilePlayer;
    G.exilePlayer = function () { const was = this.justiceState().stage || 0, r = ex.apply(this, arguments); this.justiceState().stage = was; return r; };
  }
  const snap = JSON.stringify(G.state);
  const start = () => {
    G.state = JSON.parse(snap); G.tbfight = null; G.over = false; said.length = 0;
    const v = G.state.village; G.state.scholar.day = 30;
    G.map.px = v.px ?? 4; G.map.py = v.py ?? 4;
  };
  const foes = () => (G.tbfight ? G.tbfight.fighters.filter(f => f.kind === 'hostile').length : 0);
  const ways = {
    freeloading: () => { G.pairAffinity = () => -50; G.freeloadVote(G.villagerId); },
    'the phoenix fires': () => { G.state.scholar.phoenixUnwilling = 2; G.trustInPlayer = () => 0; G.phoenixExileCheck(); },
    'fleeing the trial': () => { G.exilePlayer('fled'); G.syncJusticeAfterMoot('fled'); },
  };
  for (const name of Object.keys(ways)) {
    T.section('sent away over ' + name);
    start(); ways[name]();
    T.ok('they are sent away and told by when', G.state.scholar.exiled && said.some(t => /by dawn/.test(t) && /they.ll come/.test(t)));
    for (let p = 0; p < 4; p++) G.justiceTick();
    T.ok('nobody comes on the day itself', !G.tbfight);
    G.state.scholar.day = 31; G.justiceTick();
    T.ok('still there after dawn: two or more come', foes() >= 2, 'came: ' + foes());
    start(); ways[name]();
    G.state.scholar.day = 31; G.map.px = (G.state.village.px ?? 4) === 0 ? 1 : 0;
    G.justiceTick();
    T.ok('gone by dawn: nobody comes', !G.tbfight);
  }
  T.section('and nobody else');
  start(); G.state.scholar.day = 31; G.justiceTick();
  T.ok('not sent away: nobody comes', !G.tbfight);
  start(); G.justiceState().stage = 4; G.exilePlayer('freeload');
  T.ok('a village that already came is not set back to wait again', G.justiceState().stage === 4);
  T.done();
})();
