#!/usr/bin/env node
// test-playloop-nomad.js: The Long Way Home is played in the play loop
// (world lane, goal C7, 2026-12-28; Steve 2026-12-28: "It's the new version,
// simpler than the original to access and play, but without losing and of
// the depth below the surface."). Before, playloop.js bowed out to the
// classic map while nomad.onRoad(); now src/js/playloop-nomad.js draws the
// road from the same state and the same taps:
// 1. Off the road it draws nothing.
// 2. On a leg: the region, who each one seeks there (the leg's kinNames and
//    kinOwners), the legs ahead, the party, the food and how long it lasts
//    at the party's own daily draw (nomad.upkeep).
// 3. Move on is nomadDrive.moveOnTap: the party enters the next leg.
// 4. A reunion's choice is the card (havenLife 'kin'), answered through
//    changedTap; nothing else Haven waits on is drawn on the road.
// 5. Settle takes two taps (settleTap): the first only says what it costs.
// 6. playloop.js hands the road to this screen, and index.html loads it.
// Mutants: nomad-road-classic, nomad-road-found-still-sought, nomad-move-shut.
'use strict';
const fs = require('fs');
const path = require('path');
const K = require('./godpath/lib');
const T = K.reporter('playloop-nomad');

(async () => {
  const G = await K.load({ seed: Number(process.env.TEST_SEED || 7) });
  const S = globalThis.Scattering;
  K.newRun(G);
  G.state.systemArrived = true;
  const NM = S.PlayLoopNomad;
  T.ok('the road layer is loaded', !!NM && typeof NM.view === 'function');

  // ---- 1. off the road ----
  T.section('off the road');
  T.ok('off the road it draws nothing', NM.view(G) === null && NM.takes(G) === false);

  // ---- 2. on a leg ----
  T.section('on the road');
  const regions = (G.data.regions || []).map(r => r.id).filter(id => G.regionPlayable ? G.regionPlayable(id) : true);
  T.ok('there are regions the road can reach', regions.length >= 2, regions.length);
  G.nomad.canLeave = () => ({ ok: true }); // prepared: the gate (global rank, known kin) is the engine's own test
  G.stockPantry(30000, 'test');
  const r = G.nomad.start();
  T.ok('the party left Haven', !!r && G.nomad.onRoad(), JSON.stringify(r && r.partyIds));
  T.ok('leaving a Table never sat at opens no sitting (tableFail only falters a sitting in progress)', !G.state.scholar.tableChoices && !G.tableState().phase && r.tableGivenUp === true, JSON.stringify({ choices: !!G.state.scholar.tableChoices, phase: G.tableState().phase }));
  const pend = () => r.legs.filter(l => l.status === 'pending');
  const rn = id => String((G.regionDef(id) || {}).name || id).replace(/^(the|a|an)\s+/i, m => m.toLowerCase());
  T.ok('the road planned its legs from the kin the party knows of (nomad-drive planLegs)', r.legs.length >= 1, r.legs.length);
  let v = NM.view(G);
  T.ok('between legs the next leg is named, and Move on is open', v && v.region === null && v.canMove && v.next === rn(pend()[0].regionId) && v.ahead.length === pend().length, JSON.stringify(v && { region: v.region, next: v.next, ahead: v.ahead }));
  G.nomadDrive.moveOnTap();
  v = NM.view(G);
  const leg = r.legs[r.legIndex];
  T.ok('Move on (moveOnTap) enters the next leg: the screen names its region', !!leg && v.region === rn(leg.regionId), JSON.stringify({ region: v && v.region, leg: leg && leg.regionId }));
  const want = (leg.kinNames || []).map(k => ({ kin: k, seeker: leg.kinOwners[k] ? (t => t.charAt(0).toUpperCase() + t.slice(1))(String(G.firstRef(leg.kinOwners[k]))) : 'You' }));
  T.ok('who each one seeks there, as the leg knows them (kinNames, kinOwners)', want.length > 0 && JSON.stringify(v.seeking) === JSON.stringify(want), JSON.stringify({ v: v.seeking, want }));
  T.ok('the legs ahead', JSON.stringify(v.ahead) === JSON.stringify(pend().map(l => rn(l.regionId))), JSON.stringify(v.ahead));
  T.ok('the party, the bearer among them', v.party.length === r.partyIds.length && v.party.some(p => p.bearer), JSON.stringify(v.party));
  T.ok('food and how long it lasts at the party\'s own daily draw', v.food === Math.round(r.supplies.food) && v.foodDays === Math.floor(v.food / G.nomad.upkeep()) && G.nomad.upkeep() > 0, JSON.stringify({ food: v.food, days: v.foodDays, up: G.nomad.upkeep() }));
  T.ok('strangers\' foraging is said in words on a leg (nomad-wild strangerForageMult)', v.strange === (G.nomadWild.strangerForageMult() < 1) && v.strange === true, JSON.stringify({ strange: v.strange, mult: G.nomadWild.strangerForageMult() }));
  const k0 = want[0].kin;
  G.nomad.markKinFound(k0, null, 'alive');
  T.ok('kin found are no longer sought, and are listed as found', !NM.view(G).seeking.some(s => s.kin === k0) && NM.view(G).found.includes(k0));

  // ---- 4. a reunion's choice ----
  T.section('a reunion\'s choice');
  G.state.pendingFold = { speaker: 'Someone', villageName: 'Elsewhere' }; // a Haven beat: not drawn on the road
  const enc = leg.encounterOpen;
  if (enc) {
    const va = NM.view(G).asks.find(a => a.kind === 'roadvillage');
    let vt = null; const _vt = G.nomadDrive.villageTap;
    G.nomadDrive.villageTap = function (x) { vt = x; leg.encounterOpen = null; return true; };
    G.havenAnswer(va.id, va.choices[va.choices.length - 1].id);
    G.nomadDrive.villageTap = _vt;
    T.ok('a village on the road is the card, answered through villageTap', !!va && vt === va.choices[va.choices.length - 1].id, JSON.stringify({ va: va && va.choices.map(c => c.id), vt }));
  } else T.ok('no village staged on this leg: no village card', !NM.view(G).asks.some(a => a.kind === 'roadvillage'));
  r.pendingChoice = { kinName: 'Dana Ruiz', choices: [{ id: 'ask', label: 'Ask what happened' }, { id: 'leave', label: 'Leave them be' }, { id: 'fight', label: 'Fight' }] };
  v = NM.view(G);
  T.ok('the choice is the road\'s card, and only the road\'s asks are drawn', v.asks.length === 1 && v.asks[0].kind === 'kin' && v.asks[0].choices.length === 3, JSON.stringify(v.asks.map(a => a.kind)));
  let tapped = null;
  const _ct = G.nomadDrive.changedTap;
  G.nomadDrive.changedTap = function (c) { tapped = c; r.pendingChoice = null; return true; };
  G.havenAnswer(v.asks[0].id, 'leave');
  G.nomadDrive.changedTap = _ct;
  T.ok('answering runs changedTap with the choice', tapped === 'leave' && !NM.view(G).asks.length, tapped);
  G.state.pendingFold = null;

  // ---- 5. settle, two taps ----
  T.section('settle');
  G.nomadDrive.settleTap();
  T.ok('the first tap only says what settling costs', G.nomad.onRoad());
  G.nomadDrive.settleTap();
  T.ok('the second tap ends the road', !G.nomad.onRoad() && NM.view(G) === null && G.state.road.endReason === 'settled', JSON.stringify(G.state.road && G.state.road.endReason));

  // ---- 6. the screens ----
  T.section('the screens');
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'playloop.js'), 'utf8');
  T.ok('playloop.js keeps the road in the play loop when the layer is loaded', /g\.nomad\.onRoad\(\)\) return !!\(S\.PlayLoopNomad && S\.PlayLoopNomad\.screen\)/.test(src));
  T.ok('playloop.js draws and wires the road screen', /road \? NM\.screen\(st, road\)/.test(src) && /if \(road\) NM\.wire\(root, road\)/.test(src));
  const lay = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'playloop-nomad.js'), 'utf8');
  T.ok('the road\'s verbs are the classic road\'s own calls', /g\.nomadDrive\.moveOnTap\(\)/.test(lay) && /g\.nomadDrive\.settleTap\(\)/.test(lay) && /g\.doAction\('wait'\)/.test(lay) && /g\.endDayPart\(\); g\.sleep\(\)/.test(lay) && /g\.havenAnswer\(el\.dataset\.plnAsk, el\.dataset\.c\)/.test(lay));
  const idx = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  T.ok('index.html loads it', /<script src="src\/js\/playloop-nomad\.js/.test(idx));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
