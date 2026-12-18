#!/usr/bin/env node
// test-storage-build.js: Haven's people build bigger bins (foodStore.js
// storageBuild*; characterGen.json storageBuild; havenLife.js 'storage').
// The 2026-12-17 sense review found the pantry cap at 90%+ on days 21-60
// and storageTier 0 in all 48 runs: the play loop had no door to building
// storage. Steve 2026-12-17: "everything has a ost. dont just fake it". On
// the real engine:
// 1. The offer prices the work: handParts + tier x handPartsPerTier parts of
//    people's hands, halved when stone, branches and fiber are in the stash;
//    it says the cap now and after.
// 2. Starting pays the stash and opens one build; a second is refused.
// 3. The work is a chore people pick at home (objPick), and each part at it
//    (objTick, indoor) is one part of the build done.
// 4. When the parts are done the tier rises, the pantry cap grows by half and
//    the cistern by 20 L; the build closes.
// 5. The play loop's Haven screen shows the door (havenGatherings 'storage')
//    and taking it starts the build (havenGatherDo).
// Each claim is broken by a mutant in scripts/mutants.json (storage-build-*).
// Usage: node scripts/test-storage-build.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const { Game: G } = await loadGame({ seed });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const v = G.state.village;
  const C = G.data.characterGen.storageBuild;
  ok('storage build data present', !!C && C.handParts > 0 && C.maxTier > 0);
  const hx = v.px ?? 4, hy = v.py ?? 4;
  const ids = (v.roster || []).filter(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
  ok('residents', ids.length >= 2, String(ids.length));
  G.specialistsHere = () => [];
  const st = G.stashState();
  st.materials = {};

  // 1. The offer prices the work.
  v.storageTier = 0; delete v.storageBuild;
  const cap0 = G.pantryCapKcal();
  const o0 = G.storageBuildOffer();
  ok('the offer prices the hands: handParts at tier 0', o0.ok && o0.parts === C.handParts && !o0.useStash, JSON.stringify(o0));
  ok('the offer names the cap now and after', o0.capNow === cap0 && o0.capAfter === Math.round(cap0 * 1.5), JSON.stringify(o0));
  for (const m of Object.keys(C.stash)) st.materials[m] = C.stash[m] * 2;
  const o1 = G.storageBuildOffer();
  ok('stone, branches and fiber in the stash halve the work', o1.ok && o1.useStash && o1.parts === Math.ceil(C.handParts / 2), JSON.stringify(o1));
  v.storageTier = 1;
  const o2 = G.storageBuildOffer();
  ok('a higher tier costs more hands', o2.parts === Math.ceil((C.handParts + C.handPartsPerTier) / 2), JSON.stringify(o2));
  v.storageTier = 0;

  // 2. Starting pays and opens one build.
  const before = Object.assign({}, st.materials);
  const r = G.startStorageBuild();
  ok('starting opens a build of the offered parts', r.ok && v.storageBuild && v.storageBuild.need === o1.parts && v.storageBuild.done === 0, JSON.stringify(v.storageBuild));
  ok('starting pays the stash', Object.keys(C.stash).every(m => G.stashState().materials[m] === before[m] - C.stash[m]), JSON.stringify(G.stashState().materials));
  ok('a second build is refused while one is open', !G.storageBuildOffer().ok && !G.startStorageBuild().ok);

  // 3. The work is picked and done at home.
  const a = ids[0];
  G.npcSetNode(a, hx, hy);
  const nd = G.npcNeeds(a); nd.hunger = 0; nd.energy = 100;
  const realCfg = G.storageBuildCfg;
  G.storageBuildCfg = function () { return Object.assign({}, realCfg.call(this), { buildWeight: 1e6 }); };
  const op = G.objPick(a, hx, hy);
  G.storageBuildCfg = realCfg;
  ok('objPick offers the build as a chore at home', op.kind === 'HAVEN_CHORE' && op.chore === 'build' && op.indoor, JSON.stringify({ kind: op.kind, chore: op.chore }));
  op.partsLeft = 3; op.state = 'indoor'; op.indoor = true;
  const done0 = v.storageBuild.done;
  G.objTick();
  ok('a part at the build is one part of the work', v.storageBuild.done === done0 + 1 && v.storageBuild.hands[a] >= 1, JSON.stringify(v.storageBuild));

  // 4. Finishing raises the tier and the caps.
  const water0 = G.waterCapL();
  const need = v.storageBuild.need;
  while (v.storageBuild.done < need - 1) G.storageBuildWork(ids[1] || a);
  ok('the build is not done a part early', G.storageBuildActive() && (v.storageTier || 0) === 0);
  G.storageBuildWork(a);
  ok('the last part finishes it: tier up, pantry cap x1.5', !G.storageBuildActive() && v.storageTier === 1 && G.pantryCapKcal() === Math.round(cap0 * 1.5), [v.storageTier, G.pantryCapKcal(), cap0].join(' '));
  ok('the cistern grows 20 L', G.waterCapL() === water0 + 20, [water0, G.waterCapL()].join(' '));

  // 5. The Haven screen's door.
  const gs = G.havenGatherings();
  const door = gs.find(x => x.id === 'storage');
  ok('the Haven screen shows the bins door', !!door && door.ok && /Pantry [\d,]+ \/ [\d,]+ kcal/.test(door.sub), JSON.stringify(door));
  const res = G.havenGatherDo('storage');
  ok('taking the door starts the build', res.ok && G.storageBuildActive() && v.storageBuild.tier === 1, JSON.stringify(res));
  const door2 = G.havenGatherings().find(x => x.id === 'storage');
  ok('while building, the door shows the work done', !!door2 && !door2.ok && /Being built: 0\/\d+/.test(door2.sub), JSON.stringify(door2));

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
