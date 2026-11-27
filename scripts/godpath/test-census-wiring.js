#!/usr/bin/env node
'use strict';
// test-census-wiring.js — the 2026-11-18 census (Steve: "Are all parts of
// game getting played yet? Engaging content or just filler?") found finished
// features nothing could reach. On the live runtime (shared kit, seeded
// harness):
//  - the pods Jackpot: podJackpotStage was built with a 'dangle' default and
//    never called; bargaining over the pods now stages it;
//  - aidVillage: feeding a starving neighbour unasked had no button; the
//    Haven links panel now lists neighbours in famine with a send button;
//  - the phone's Place panel carries a dot when an answer waits inside it;
//  - a collapsing village that merges brings its own beds.
// Failing controls named inline. Never writes into the repo.
const K = require('./lib'), T = K.reporter('census-wiring');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const said = []; G.say = (m) => { said.push(String(m)); }; G.sysSay = (m) => { said.push(String(m)); };

  T.section('the pods Jackpot has a door');
  {
    const pods = G.state.village.pods = G.state.village.pods || {};
    pods.pending = { type: 'camera', day: 1 };
    G.podAnswer('act');
    T.ok('CONTROL: speaking up on camera does not stage the Jackpot', !pods.jackpot);
    pods.pending = { type: 'dangle', day: 2 };
    G.podAnswer('shrug');
    T.ok('CONTROL: refusing the bargain does not stage it', !pods.jackpot);
    pods.pending = { type: 'dangle', day: 3 };
    G.podAnswer('act');
    T.ok('bargaining over the pods stages the Jackpot', !!pods.jackpot && pods.jackpot.via === 'dangle');
    T.ok('the show is announced', said.some(l => l.includes('THE JACKPOT')));
    T.ok('CONTROL: before stepping up, no approach is open', !pods.jackpot.choosing);
    T.ok('stepping up opens the approach', G.podJackpotChoose() === true && pods.jackpot.choosing === true);
    const src = K.readSrc('src/js/app.js');
    T.ok('the screen offers the three approaches as buttons', /podJackpotApproach\('conviction'\)/.test(src) && /podJackpotApproach\('finesse'\)/.test(src) && /podJackpotApproach\('ritual'\)/.test(src));
    const before = JSON.stringify(pods.jackpot);
    pods.pending = { type: 'dangle', day: 9 };
    G.podAnswer('act');
    T.ok('once per run: a second bargain does not restage it', JSON.stringify(pods.jackpot) === before);
    const o0 = G.podJackpotOdds('ritual').chance;
    G.progState().sysBond = 4;
    T.ok('the spin reads the run: a deep System bond lifts the ritual odds', G.podJackpotOdds('ritual').chance > o0 && G.podJackpotOdds('ritual').chance <= 0.4, o0 + '->' + G.podJackpotOdds('ritual').chance);
    T.ok('CONTROL: the bond does not move the other spins', G.podJackpotOdds('conviction').reads === 'showmanship' && G.podJackpotOdds('finesse').reads === 'what the village knows');
    T.ok('the buttons say what each spin leans on', /podJackpotOdds\(how\)/.test(K.readSrc('src/js/app.js')));
    G.podJackpotApproach('finesse');
    T.ok('the spin resolves: won or lost, the history keeps it', pods.jackpot.resolved === true && (G.podJackpotWon() || G.podJackpotLost()));
  }

  T.section('a starving neighbour can be fed unasked');
  {
    const ov = (G.state.otherVillages || [])[0];
    ov.famine = { day: 1 }; ov.pantryKcal = 0; ov.opinion = 0;
    const src = K.readSrc('src/js/app.js');
    T.ok('the Haven links panel lists neighbours in famine with a send button', /data-aid-village="\$\{v\.id\}"/.test(src) && /Starving neighbours/.test(src));
    T.ok('the button calls aidVillage', /\[data-aid-village\][\s\S]{0,120}Game\.aidVillage\(/.test(src));
    G.state.village.pantry = [{ itemId: 'dried_meat', name: 'dried meat', kcalEach: 1000, units: 10 }];
    const r = G.aidVillage(ov.id, 2000);
    T.ok('sending food moves it and raises their regard', r === true && ov.pantryKcal >= 2000 && ov.opinion >= 10, JSON.stringify({ r, k: ov.pantryKcal, o: ov.opinion }));
    G.state.village.pantry = [];
    T.ok('CONTROL: an empty pantry sends nothing', G.aidVillage(ov.id, 2000) === false);
  }

  T.section('a shelter is a side roof, raised from the woodpile');
  {
    const realTier = G.havenTier;
    G.havenTier = () => 1;
    const m = G.mshipState(); m.housing = 12;
    const cap0 = G.housingCap();
    T.ok('CONTROL: tier 1 with no shelter has 16 beds', cap0 === 16, String(cap0));
    G.state.village.wood = 10; G.state.scholar.inventory = [];
    const atHome = G.playerAtHaven && G.playerAtHaven();
    T.ok('the bearer stands at Haven', !!atHome);
    T.ok('a shelter is built from the woodpile, nothing carried', G.buildShelter() === true && G.state.village.wood === 0);
    T.ok('its two beds stand on top of the tier (16 -> 18)', G.housingCap() === 18, String(G.housingCap()));
    T.ok('CONTROL: an empty pile and pack build nothing', G.buildShelter() === null);
    G.havenTier = realTier;
  }

  T.section('a village that combines brings its hands to the vote');
  {
    const vid = (G.state.village.roster || []).find(id => id !== G.villagerId);
    const mean = (cause) => { let t = 0; for (let i = 0; i < 400; i++) t += G._vaPetitionScore(vid, { cause, petitioners: [] }, 10, 0); return t / 400; };
    const merge = mean('collapse'), plain = mean('hunger');
    T.ok('a collapse merge scores about six above an ordinary petition', merge - plain > 4 && merge - plain < 8, (merge - plain).toFixed(2));
    T.ok('CONTROL: two ordinary causes score alike', Math.abs(mean('hunger') - mean('lonely')) < 2);
  }

  T.section('old slights fade for linked neighbours too');
  {
    const ov = (G.state.otherVillages || [])[1];
    ov.extinct = false; ov.opinion = -30;
    const realLink = G.linkWith;
    G.linkWith = (id) => (id === ov.id ? { id: 'L', status: 'active' } : (realLink ? realLink.call(G, id) : null));
    const m = G.mshipState(); m.lastLinkWeek = -1;
    G.linkTick();
    T.ok('a linked village at -30 thaws a step in a week', ov.opinion === -29, String(ov.opinion));
    G.linkWith = realLink;
    ov.opinion = 5; m.lastLinkWeek = -1; G.linkTick();
    T.ok('CONTROL: a village that likes Haven is not pushed', ov.opinion === 5);
  }

  T.section('arm the allies: titanOutfit is a button');
  {
    const st = G.state.titans = G.state.titans || { omens: {}, musters: {}, slain: {}, cast: null };
    st.omens = st.omens || {}; st.musters = st.musters || {}; st.slain = st.slain || {};
    const tid = 'herald';
    st.omens[tid] = { stage: 2, day: 1, warned: {} };
    const ov = (G.state.otherVillages || [])[2];
    st.musters[tid] = { allies: [{ villageId: ov.id, vid: 'x1', name: 'Ada', hp: 60, outfitted: [], gearValue: 0 }], haven: [], day: 1, outfitted: {} };
    const wdef = (G.data.items || []).find(i => i.weapon && i.weapon.bonus);
    G.state.scholar.inventory = [];
    const acts0 = G.titanSelfActions().map(a => a.id);
    T.ok('CONTROL: an empty pack offers no arming', !acts0.includes('titan:outfit:' + tid), acts0.join(','));
    G.state.scholar.inventory = [{ itemId: wdef.id, id: wdef.id, name: wdef.name, units: 1, kg: 1 }];
    const acts = G.titanSelfActions().map(a => a.id);
    T.ok('a spare weapon in the pack offers "Arm the allies"', acts.includes('titan:outfit:' + tid), acts.join(','));
    const r = G.titanSelfDo('titan:outfit:' + tid);
    T.ok('arming gives the gear to the allied force for good', !!r && r.given === 1 && G.state.scholar.inventory.length === 0 && st.musters[tid].allies[0].outfitted.length === 1, JSON.stringify(r));
    delete st.musters[tid]; delete st.omens[tid];
  }

  T.section('back someone for the Table: tableFacilitate is a button');
  {
    const src = K.readSrc('src/js/app.js');
    T.ok('the Table block offers teach and shield per candidate', /data-facilitate="teach:\$\{c\.id\}"/.test(src) && /data-facilitate="shield:\$\{c\.id\}"/.test(src));
    T.ok('the buttons call tableFacilitate', /\[data-facilitate\][\s\S]{0,160}Game\.tableFacilitate\(k, vid\)/.test(src));
    const vid = (G.state.village.roster || []).find(id => id !== G.villagerId);
    G.tableFacilitate('shield', vid);
    T.ok('shielding marks them for the raid line and the Table credit', !!((G.state.village.shielded || {})[vid]) && ((G.tableState().facilitated || {})[vid] || { acts: [] }).acts.includes('shield'));
  }

  T.section('the phone points at a waiting answer');
  {
    const src = K.readSrc('src/js/app.js');
    // DESIGN CHANGE ON PURPOSE (2026-11-19): the same condition now also
    // lights Place for decisions waiting in the Haven card (havenWaits).
    T.ok('Place carries the attention dot when a beat with buttons sits in it', /name === 'place' && \(havenWaits\.length \|\| statusNotes\.some\(el => el\.classList\.contains\('beat-open'\) && el\.querySelector\('button'\)\)\)/.test(src));
  }

  T.done();
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
