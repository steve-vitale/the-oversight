'use strict';
// A `stub` region (regions.json status) has no ground under it: no flora, no
// people, no landings. The release ships the playable regions and hides the
// stubs, so nothing may land a run in one, send a road leg to one, place
// scattered kin in one, or name one as somewhere to go. Game.regionPlayable
// is the one gate; this test walks every place-giving reader of regions.json.
const K = require('./lib'), T = K.reporter('stub-regions-hidden');
(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  const regions = G.data.regions || [];
  const stubs = regions.filter(r => r.status === 'stub');
  const playable = regions.filter(r => r.status === 'playable' || r.status === 'rich');
  const stubIds = new Set(stubs.map(r => r.id));
  T.ok('regions.json has playable regions and stubs to hide', playable.length >= 2 && stubs.length >= 1, `${playable.length} playable, ${stubs.length} stub`);
  T.ok('every region is either playable or a stub (no third status slips past the gate)', regions.every(r => stubIds.has(r.id) || playable.includes(r)));
  T.ok('regionPlayable agrees with the data', playable.every(r => G.regionPlayable(r.id)) && stubs.every(r => !G.regionPlayable(r.id)) && !G.regionPlayable('nowhere'));

  T.section('landing');
  // The ?region= URL hook sets Game.debugRegion. Give each stub a landing
  // variant so only its status can refuse it.
  const landedIn = (gate) => {
    const out = [];
    const orig = G.regionPlayable;
    if (gate === 'off') G.regionPlayable = () => true;
    try {
      for (const st of stubs) {
        const had = st.landingVariants;
        st.landingVariants = (playable[0].landingVariants || ['x']).slice(0, 1);
        G.debugRegion = st.id;
        const r = G.pickLandingRegion(null);
        out.push(r && r.id);
        if (had === undefined) delete st.landingVariants; else st.landingVariants = had;
      }
    } finally { G.regionPlayable = orig; G.debugRegion = null; }
    return out;
  };
  const warn = console.warn; console.warn = () => {};
  let land, landControl;
  try { land = landedIn('on'); landControl = landedIn('off'); } finally { console.warn = warn; }
  T.ok('the debug region hook cannot open a stub, even one given a landing variant', land.every(id => id && !stubIds.has(id)), land.join(','));
  T.ok('control: without the gate the hook lands in the stub', landControl.every(id => stubIds.has(id)));
  const lands = new Set();
  for (let i = 0; i < 40; i++) lands.add(G.pickLandingRegion(null).id);
  T.ok('40 ordinary landings are all playable', [...lands].every(id => !stubIds.has(id)), [...lands].join(','));

  T.section('scattered kin and the heard-of registry');
  const kinRegions = (places) => {
    const out = [];
    for (const place of places) {
      K.newRun(G, place);
      for (const vid of (G.state.village.roster || [])) G.worldKin(vid);
      for (const k of ((G.state.world || {}).kin || [])) if (k.region) out.push(k.region);
    }
    return out;
  };
  const places = ['Columbus, Ohio', 'Houston, Texas', 'Phoenix, Arizona'];
  const kin = kinRegions(places);
  T.ok('runs place scattered kin somewhere', kin.length > 10, String(kin.length));
  T.ok('no scattered kin is placed in a stub region', kin.every(id => !stubIds.has(id)), [...new Set(kin.filter(id => stubIds.has(id)))].join(','));
  const origPlayable = G.playableRegions;
  G.playableRegions = function () { return (this.data.regions || []).slice(); };
  let kinControl;
  try { kinControl = kinRegions(places); } finally { G.playableRegions = origPlayable; }
  T.ok('control: drawing from every region puts kin in stubs', kinControl.some(id => stubIds.has(id)));

  K.newRun(G);
  const st = G.state, land0 = st.region;
  T.ok('the run lands in a playable region', G.regionPlayable(land0), land0);
  T.ok('no stub is known at the start of a run', stubs.every(r => !((st.world.regions[r.id] || {}).known)));
  T.ok('a stub cannot be heard of', stubs.every(r => G.hearOfRegion(r.id, 'rumor') === false && !((st.world.regions[r.id] || {}).known)));
  const other = playable.find(r => r.id !== land0);
  for (const r of playable) if (r.id !== land0) st.world.regions[r.id].known = false; // a villager's home region may already be known
  T.ok('a playable region can', G.hearOfRegion(other.id, 'rumor') === true && st.world.regions[other.id].known === true);
  T.ok('worldRegions lists playable regions only', G.worldRegions().length === playable.length && G.worldRegions().every(r => !stubIds.has(r.id)));

  T.section('the road');
  st.road = { active: true, legs: [], party: [], companions: {} };
  T.ok('no road leg can be added to a stub', stubs.every(r => G.nomad.addLeg(r.id, 'Someone') === null) && st.road.legs.length === 0);
  const leg = G.nomad.addLeg(other.id, 'Someone');
  T.ok('a leg to a playable region is added', !!leg && leg.regionId === other.id);
  st.road.legs.push({ regionId: stubs[0].id, kinName: 'Old Save', kinNames: ['Old Save'], kinOwners: {}, status: 'pending' });
  const before = st.region;
  T.ok('a stub leg from an old save cannot be entered', G.nomad.enterLeg(st.road.legs.length - 1) === false && st.region === before);

  T.section('old saves');
  // A save from before the rule: kin in a stub, a stub heard of, a pending leg into one.
  st.road = { active: true, legs: [{ regionId: stubs[0].id, kinName: 'Mara Old', kinNames: ['Mara Old'], kinOwners: { 'Mara Old': null }, status: 'pending' }], party: [], companions: {} };
  st.world.kin.push({ owner: G.villagerId, name: 'Mara Old', relation: 'sister', region: stubs[0].id, fate: 'scattered', found: false });
  st.world.regions[stubs[1 % stubs.length].id] = { known: true, contact: false, visited: false };
  const moved = G.hideStubRegions(); // load runs it through migrateWorld
  const mara = st.world.kin.find(k => k.name === 'Mara Old');
  T.ok('load moves kin out of the stub, into a playable region other than the landing', G.regionPlayable(mara.region) && mara.region !== st.region, mara.region);
  T.ok('the stub is no longer known', !st.world.regions[stubs[1 % stubs.length].id].known);
  T.ok('the pending leg now goes where the kin is', st.road.legs.every(l => l.status === 'done' || G.regionPlayable(l.regionId)) && st.road.legs.some(l => l.status !== 'done' && l.regionId === mara.region));
  T.ok('it moved the three things and a second pass (and a load) moves nothing', moved === 3 && G.hideStubRegions() === 0 && !!G.migrateWorld() && G.hideStubRegions() === 0, String(moved));
  st.road = null;

  T.section('trail talk');
  // "Word on the road narrows it: travelers speak of <a neighbour>": the
  // neighbour named must be playable. Every playable region with a stub
  // neighbour, many kin names (the name picks the neighbour).
  const stubNames = stubs.map(r => r.name).filter(Boolean);
  const trailTexts = () => {
    const out = [];
    for (const r of playable.filter(p => (p.neighbors || []).some(id => stubIds.has(id)))) {
      for (let i = 0; i < 12; i++) {
        const name = 'Kin ' + r.id + ' ' + i;
        st.world.kin.push({ owner: G.villagerId, name, relation: 'brother', region: r.id, fate: 'scattered', found: false });
        st.nomadScenes = st.nomadScenes || {}; st.nomadScenes.trails = st.nomadScenes.trails || {};
        st.nomadScenes.trails[name] = { level: 1, sharpenedBy: ['villager'] };
        const t = G.trailFor(name, G.villagerId);
        if (t && t.text) out.push(t.text);
      }
    }
    return out;
  };
  const texts = trailTexts();
  T.ok('rig: trail lines were produced for regions that border a stub', texts.length > 0, String(texts.length));
  T.ok('no trail line names a stub region', !texts.some(tx => stubNames.some(n => tx.includes(n))), (texts.find(tx => stubNames.some(n => tx.includes(n))) || '').slice(0, 160));
  const origRP = G.regionPlayable;
  G.regionPlayable = () => true;
  let textsControl;
  try { textsControl = trailTexts(); } finally { G.regionPlayable = origRP; }
  T.ok('control: without the gate a trail line names a stub', textsControl.some(tx => stubNames.some(n => tx.includes(n))));
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
