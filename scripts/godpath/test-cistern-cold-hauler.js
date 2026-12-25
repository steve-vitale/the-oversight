// test-cistern-cold-hauler.js — a water hauler turned away from a full
// cistern goes to the wood run when the water waits unboiled and the hearth
// has no wood (w8 2026-12-24, the lead's call on w13's seed 75901: the
// cistern held 140-220 L of creek water and no wood, and every second
// turned-away hauler went to the stone pile).
//
// Proves, on the shared kit, through the real resolveOneAssignment and
// resolveAssignments (musterPlan, havenYardHold):
//   1. cold hearth (creek water in, no wood): every turned-away hauler goes
//      to the wood run, says why, and the pile grows; the count is kept
//   2. otherwise the old alternation stays: with wood in the pile, or with
//      only clean water, they alternate wood and stone as before
//   3. the woodlot's rule: under a muster with the beast within the yard's
//      reach a hauler is not sent to the woodlot alone (havenYardHold holds
//      the wood ask), and through resolveAssignments the sheltered hauler
//      stays in; with the yard open they work it as any wood run does
//   4. CONTROL: with wood in the pile the same haulers go to the stone pile
//      half the time, so section 1's all-wood result is the rule's doing
//
// Run: node scripts/godpath/test-cistern-cold-hauler.js
'use strict';
const K = require('./lib');
const T0 = K.reporter('test-cistern-cold-hauler');
const T = Object.assign({}, T0, { ok: (l, c, e) => T0.ok(l, c, e == null || typeof e === 'string' ? e : JSON.stringify(e)) });

(async () => {
  const G = await K.load({ seed: 64403, narration: true });
  K.newRun(G);
  const v = G.state.village;
  const said = K.captureSays(G);
  const cap = G.waterCapL ? G.waterCapL() : 40;
  const vid = (v.roster || []).find(id => id !== G.villagerId);
  T.ok('a resident to haul', !!vid, v.roster);
  const realFuel = G.havenFuelLogs.bind(G);
  let fuel = 0;
  G.havenFuelLogs = () => fuel;
  const stoneNow = () => { try { return (G.stashState().materials || {}).stone || 0; } catch (e) { console.warn('stash', e); return 0; } };
  // n turned-away hauls: -> {wood, stone} how many went to each
  const haul = (n, clean, dirty) => {
    let wood = 0, stone = 0;
    for (let i = 0; i < n; i++) {
      v.water = { clean, dirty };
      const w0 = v.wood || 0, s0 = stoneNow();
      G._ccRedDay = -1;
      G.resolveOneAssignment(vid, { task: 'water' });
      if ((v.wood || 0) > w0) wood++;
      if (stoneNow() > s0) stone++;
      v.wood = 0;
    }
    return { wood, stone };
  };

  T.section('1. a cold hearth: the turned-away hauler goes to the wood run');
  {
    fuel = 0; v.wood = 0; v.cisternColdRedirects = 0; v.cisternRedirects = 0; said.length = 0;
    const r = haul(6, 0, cap);
    T.ok('all six go to the wood run', r.wood === 6 && r.stone === 0, r);
    T.ok('each is counted as a cold-hearth redirect', v.cisternColdRedirects === 6 && v.cisternRedirects === 6, { cold: v.cisternColdRedirects, all: v.cisternRedirects });
    const line = said.find(l => /eyes the cistern/.test(l)) || '';
    T.ok('the line says why: creek water and nothing to boil it', /full of creek water, and nothing to boil it with/.test(line) && /wood run/.test(line), line);
    T.ok('the real fuel count reads the pile (wood cut is fuel)', (() => { v.wood = 3; const f = realFuel(); v.wood = 0; return f >= 3; })());
  }

  T.section('2. otherwise the old alternation stays');
  {
    fuel = 5; v.cisternColdRedirects = 0; said.length = 0;
    const r = haul(6, 0, cap);
    T.ok('with wood in the pile: three wood, three stone', r.wood === 3 && r.stone === 3, r);
    T.ok('no cold-hearth redirect counted', v.cisternColdRedirects === 0, v.cisternColdRedirects);
    T.ok('the old line', said.some(l => /full to the brim/.test(l)), said.filter(l => /cistern/.test(l)));
    fuel = 0;
    const r2 = haul(6, cap, 0);
    T.ok('clean water only, no wood: still alternates (nothing waits unboiled)', r2.wood === 3 && r2.stone === 3, r2);
    T.ok('still none counted', v.cisternColdRedirects === 0, v.cisternColdRedirects);
  }

  T.section('3. the woodlot\'s rule: not to the woodlot alone');
  {
    fuel = 0; v.cisternColdRedirects = 0;
    v.shelterMustered = true;
    const realOpen = G.havenWoodlotOpen, realSh = G.isSheltered, realYard = G.musterYardOpen;
    G.havenWoodlotOpen = () => false;
    G.musterYardOpen = () => false;
    G.isSheltered = () => true;
    const hold = G.havenYardHold(vid, 'wood');
    T.ok('the wood ask is held for a crew under this muster', !!hold && !hold.block && /crew/.test(hold.short), hold);
    const r = haul(4, 0, cap);
    T.ok('no cold-hearth redirect to the woodlot', v.cisternColdRedirects === 0, { cold: v.cisternColdRedirects, r });
    // Through the real part turn: the sheltered water hauler is not worked
    // (water is yard work, held while the beast is in reach).
    v.assignments = { [vid]: { task: 'water' } };
    v.water = { clean: 0, dirty: cap }; v.wood = 0;
    const w0 = v.wood || 0, red0 = v.cisternRedirects || 0;
    try { G.resolveAssignments(); } catch (e) { T.ok('resolveAssignments runs', false, e && e.message); }
    T.ok('the hauler stays in: no wood cut alone, no redirect', (v.wood || 0) === w0 && (v.cisternRedirects || 0) === red0 && v.cisternColdRedirects === 0, { wood: v.wood, red: v.cisternRedirects, cold: v.cisternColdRedirects });
    // The yard open: water and the woodlot are worked in pairs alike.
    G.havenWoodlotOpen = () => true; G.musterYardOpen = () => true;
    T.ok('with the yard open the wood ask is not held', G.havenYardHold(vid, 'wood') === null);
    const r2 = haul(2, 0, cap);
    T.ok('and the cold-hearth redirect goes to the wood run', r2.wood === 2 && v.cisternColdRedirects === 2, { r2, cold: v.cisternColdRedirects });
    G.havenWoodlotOpen = realOpen; G.isSheltered = realSh; G.musterYardOpen = realYard;
    v.shelterMustered = false; v.assignments = {};
  }

  T.section('4. CONTROL: with wood in the pile the same haulers go to stone half the time');
  {
    fuel = 9;
    const r = haul(6, 0, cap);
    T.ok('the old alternation sends half to the stone pile', r.stone === 3, r);
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
