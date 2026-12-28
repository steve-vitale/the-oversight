#!/usr/bin/env node
'use strict';
// The Table is losable and reads the run (2026-11-14).
// Steve: "the table prices the run, never gates on godhood"; "they can't lose
// their scenario no matter what path" was the defect; "Winning shouldn't be
// easy". Prepared scenes: the seat is a labelled stub (tableSeat returns a
// lesser seat); everything the Table READS is real run state written through
// the game's own stores (ledger, lineage, roster, wave kill log, deeds).
// These are contracts on the Table's rules, not evidence of natural play.
const K = require('./lib'), T = K.reporter('table-losable');
const capable = require('../policies/capable');
const competent = require('../policies/competent');

(async () => {
  // Re-seeded 2026-12-16 (adults only: kin age gates re-roll roster generation): seed 7 no longer stages this test's people; the assertions are unchanged.
  const G = await K.load({ seed: Number(process.env.SEED || 9) });
  const monsterIds = G.data.monsters.map(m => m.id);

  // scene({bearers, people, veterans, monsters}): a fresh run at day 95 with a
  // prepared lesser seat and the given run facts in real state.
  function scene(o) {
    o = o || {};
    G.over = false; G.won = false; G.tbfight = null;
    K.newRun(G);
    const s = G.state.scholar, pg = G.progState();
    s.day = 95; G.state.systemArrived = true;
    G.tableSeat = () => ({ seat: o.seat || 'lesser', detail: {} }); // PREPARED seat
    G.ledgerAdd('might', 40); G.ledgerAdd('protected', 10); G.ledgerAdd('defiance', 5); G.ledgerAdd('exposed', 4);
    G.ledgerAdd('showmanship', 10);
    pg.lineage = Array.from({ length: o.bearers | 0 }, (_, i) => ({ name: 'Bearer ' + i, outcome: 'died', day: 10 + i }));
    const v = G.state.village;
    if (o.people != null) v.roster = v.roster.slice(0, o.people);
    const others = v.roster.filter(id => id !== G.villagerId);
    G.state.waveKillLog = others.slice(0, o.veterans | 0).map((id, i) => ({ by: id, w: 4, mid: monsterIds[i], day: 80 }));
    const faced = G.deedState().wavesFaced = {};
    monsterIds.slice(0, o.monsters | 0).forEach((id, i) => { faced[id] = 1 + (i % 3); });
    // THE BUILD (2026-11-16, design change on purpose: the Table prices it):
    // how far the war reached and the abilities held, in real state.
    // the top wave replaces one counted monster, so the monster count holds
    if (o.wave) { const top = (G.data.monsters || []).find(m => (m.wave | 0) === (o.wave | 0)); const ks = Object.keys(faced); if (top && !(top.id in faced) && ks.length) delete faced[ks[ks.length - 1]]; if (top) faced[top.id] = o.wave | 0; }
    if (o.synergies) s.activeSynergies = ((G.data.synergies || []).map(x => x && x.id).filter(Boolean)).slice(0, o.synergies | 0);
    if (o.abilities) { K.openSlots(G, 6); s.abilities = []; (G.data.abilities || []).filter(a => a && a.id && !(G.isSkillLane && G.isSkillLane(a.id))).slice(0, o.abilities | 0).forEach(a => K.giveAbility(G, a.id, { force: true })); }
    // WHAT THE BUILD DID (design change on purpose, 2026-11-17: the price
    // reads late-war kills, synergies discovered and practice). Late kills
    // carry no killer, so the veteran count above is untouched.
    if (o.lateKills) for (let i = 0; i < (o.lateKills | 0); i++) G.state.waveKillLog.push({ by: null, w: 5, mid: monsterIds[i % monsterIds.length], day: 85 });
    if (o.discovered) s.synergies = ((G.data.synergies || []).map(x => x && x.id).filter(Boolean)).slice(0, o.discovered | 0);
    if (o.practice) (s.abilities || []).forEach((a, i) => { a.level = 1 + Math.min(2, Math.floor((o.practice | 0) / Math.max(1, s.abilities.length)) + (i < ((o.practice | 0) % Math.max(1, s.abilities.length)) ? 1 : 0)); });
    pg.table = {};
    G.endingKeyLock();
    G.tableState().phase = 'paths';
    return s;
  }
  const state = () => G.tableState();
  const options = () => ((G.state.scholar.tableChoices || {}).options || []);
  const prompt = () => String((G.state.scholar.tableChoices || {}).prompt || '');
  // walk(door, picks): choose the door, then the listed beat options in order.
  function walk(door, picks) {
    G.chooseTableOption('path:' + door);
    for (const p of picks) { if (state().phase !== 'challenge') break; G.chooseTableOption('beat:' + p); }
    return state();
  }
  // DESIGN CHANGE ON PURPOSE (2026-11-19, Steve: "Make harder"): barAdd 5 -> 8,
  // so the strong run is the stronger build Steve asked winning to take (more
  // late kills, discovered synergies and practice). The limping run is unchanged.
  const STRONG = { bearers: 0, people: 12, veterans: 3, monsters: 40, wave: 5, abilities: 6, synergies: 6, lateKills: 12, discovered: 20, practice: 12 };
  const LIMPING = { bearers: 5, people: 4, veterans: 0, monsters: 12 };
  const BOLD = ['kill', 'lean', 'keep']; // the same answers for both runs

  // ---- 1. The same door, the same answers, two different runs ----
  scene(STRONG);
  const rosterSize = G.state.village.roster.length;
  T.ok('fixture has a full village to thin', rosterSize >= 10, 'roster ' + rosterSize);
  const fStrong = G.tableRunFacts('feared');
  T.ok('facts are read from real state (strong run)', fStrong.bearers === 0 && fStrong.people === rosterSize && fStrong.veterans === 3 && fStrong.monsters === 40 && fStrong.standing >= 90, JSON.stringify(fStrong));
  let t = walk('feared', BOLD);
  const strongOpen = t.opening && t.opening.open;
  T.ok('strong run: the Feared door closes over its bar and reaches the last choice', t.phase === 'finals' && strongOpen > 0, JSON.stringify({ phase: t.phase, open: strongOpen, m: t.meters }));
  G.chooseTableOption(options()[0].id);
  T.ok('strong run: the chosen door walked to its end is a WIN', G.over && G.won === true && state().result === 'won');

  scene(LIMPING);
  const fLimp = G.tableRunFacts('feared');
  T.ok('facts are read from real state (limping run)', fLimp.bearers === 5 && fLimp.people === 4 && fLimp.veterans === 0, JSON.stringify(fLimp));
  const says = K.captureSays(G);
  t = walk('feared', BOLD);
  says.restore();
  // In words since 2026-12-28 (no counts on the Table screen; updated on
  // purpose): the terms are named for or against the run, never counted.
  T.ok('limping run: the price is said aloud at the door, with its terms', says.some(l => /THE TABLE PRICES THE RUN/.test(l) && /against you: [^;]*the bearers lost on the way/.test(l) && /against you: [^;]*the people left in Haven/.test(l) && !/\d/.test(l)), says.filter(l => /PRICES/.test(l)).join(' | '));
  T.ok('limping run: the same door and the same answers FAIL at the bar', t.phase === 'downgrade' && (t.failedDoors || []).indexOf('feared') >= 0 && /underwhelmed/.test(((t.fails || [])[0] || {}).reason || ''), JSON.stringify({ phase: t.phase, fails: t.fails, open: t.opening && t.opening.open }));
  T.ok('limping run: bearer deaths are a price, not a gate (the door was offered and walked)', t.opening && t.opening.open < 0 && t.opening.terms.some(x => x.fact === 'bearers' && x.n < 0));
  T.ok('limping run: failure offers smaller doors, the run is not over', !G.over && options().length > 0 && options().every(o => /^downgrade:/.test(o.id)));
  // take a smaller door and finish it: a complete ending that is not a win
  const smaller = options().find(o => /assimilated/.test(o.id)) || options()[0];
  G.chooseTableOption(smaller.id);
  T.ok('the smaller door carries no bar (the table already took its price)', G.tableBar(state()) === null && !/THE BAR/.test(prompt()));
  for (let i = 0; i < 12 && state().phase === 'challenge'; i++) G.chooseTableOption(options()[0].id);
  if (state().phase === 'finals') G.chooseTableOption(options()[0].id);
  T.ok('a lost door ends the run as DOWNGRADED: over, a resolution kept, and not a win', G.over && G.won === false && state().result === 'downgraded' && !!(state().resolution && state().resolution.lines.length), JSON.stringify({ over: G.over, won: G.won, result: state().result, phase: state().phase }));

  // Failing control: remove the hook (no price) and the limping run's same
  // walk closes exactly at the bar and reaches the last choice.
  scene(LIMPING);
  const origPrice = G.tablePrice;
  G.tablePrice = function () { return { open: 0, terms: [], line: 'nothing added, nothing docked' }; };
  try { t = walk('feared', BOLD.concat([])); } finally { G.tablePrice = origPrice; }
  const noPrice = { phase: t.phase, terror: (t.meters || {}).terror };
  scene(LIMPING);
  const origBar = G.tableBar;
  G.tableBar = function () { return null; };
  try { t = walk('feared', BOLD); } finally { G.tableBar = origBar; }
  T.ok('control: without the bar the limping run walks through as it did before', t.phase === 'finals', JSON.stringify({ phase: t.phase, noPrice }));

  // ---- 2. Stated stakes: a read works only if the run earned it ----
  scene(STRONG);
  G.chooseTableOption('path:feared');
  // In words since 2026-12-28 (no counts on screen): the label says whether the run has it.
  const vetOpt = options().find(o => /\(your veterans, and you have enough\)/.test(o.label));
  T.ok('beat one offers the veterans read with its stake in the label', !!vetOpt && vetOpt.met === true && /The table reads your run: your veterans, and you have enough/.test(prompt().replace(/<[^>]+>/g, '')), options().map(o => o.label).join(' | '));
  const before = state().meters.terror | 0, beat0 = state().beat | 0;
  G.chooseTableOption(vetOpt.id);
  T.ok('with living veterans the read adds terror and does not spend the beat', (state().meters.terror | 0) === before + 2 && (state().beat | 0) === beat0 && state().phase === 'challenge' && !options().some(o => /your veterans, and you/.test(o.label)), JSON.stringify(state().meters));
  scene(Object.assign({}, STRONG, { veterans: 0 }));
  G.chooseTableOption('path:feared');
  const vetShort = options().find(o => /\(your veterans, and you are short\)/.test(o.label) && o.met === false);
  G.chooseTableOption(vetShort.id);
  T.ok('the same read chosen WITHOUT veterans fails the door', state().phase === 'downgrade' && /benches behind you stayed empty/.test(((state().fails || [])[0] || {}).reason || ''), JSON.stringify(state().fails));

  // ---- 3. Every door, both morals: a strong run can win it, a limping run loses it ----
  // PREPARED facts for this sweep only (the facts function is replaced, and
  // the branch is forced): the question is the rules, not the run.
  const doors = ['feared', 'indispensable', 'beloved', 'witness', 'assimilated', 'defiant', 'relay'];
  const bad = [];
  const origFacts = G.tableRunFacts, origBranch = G.tableBranch, origEarned = G.tableEarnedPaths;
  const snap = () => JSON.stringify(G.state);
  const restore = j => { const o = JSON.parse(j); for (const k of Object.keys(G.state)) delete G.state[k]; Object.assign(G.state, o); };
  // bestLine(): at each beat take every stated option the run meets, then the
  // option that leaves the main meter highest without failing (one-step
  // look, by trying it on a copy of the state). Returns the final phase.
  function bestLine(door) {
    G.chooseTableOption('path:' + door);
    if (state().phase === 'conscript') G.chooseTableOption('conscript:no');
    for (let guard = 0; guard < 40 && state().phase === 'challenge' && state().path === door; guard++) {
      const here = snap();
      let best = null;
      for (const o of options()) {
        if (/trial/i.test(o.id)) continue;
        restore(here); G.over = false; G.won = false;
        G.chooseTableOption(o.id);
        const st = state();
        if (st.path !== door || st.phase === 'downgrade') continue;
        const b = origBar.call(G, st);
        const val = (b ? b.have : 0) + (/^beat:read-/.test(o.id) ? 100 : 0);
        if (!best || val > best.val) best = { id: o.id, val };
      }
      restore(here); G.over = false; G.won = false;
      if (!best) { G.chooseTableOption(options()[0].id); break; }
      G.chooseTableOption(best.id);
    }
    return state().path === door ? state().phase : 'downgrade';
  }
  try {
    for (const door of doors) for (const moral of (door === 'relay' ? ['light', 'grey', 'dark'] : ['light', 'dark'])) {
      const results = {};
      for (const [name, facts] of [['strong', { standing: 95, seat: door === 'indispensable' ? 2 : 1, bearers: 0, people: 12, veterans: 3, keepsake: 3, monsters: 40, ladder: 90, bond: 3, promises: 5, exposures: 10, shared: 80, defiance: 9, wave: 5, synergies: 6, abilities: 6, lateKills: 6, discovered: 12, practice: 4 }],
        ['limping', { standing: 55, seat: door === 'indispensable' ? 2 : 1, bearers: 5, people: 4, veterans: 0, keepsake: 0, monsters: 12, ladder: 30, bond: 0, promises: 0, exposures: 3, shared: 5, defiance: 4, wave: 3, synergies: 0, abilities: 1, lateKills: 0, discovered: 0, practice: 0 }]]) {
        // (lateKills/discovered/practice: design change on purpose 2026-11-17,
        // the price reads what the build did.)
        scene({ seat: door === 'indispensable' ? 'full' : 'lesser' });
        try { const vv = G.state.village; vv.pantry = vv.pantry || []; vv.pantry.push({ name: 'stores', kcalEach: 60000, units: 1, spoilDay: 999 }); } catch (e) { console.warn('pantry', e.message); }
        G.tableRunFacts = function () { return Object.assign({ weakened: 0 }, facts); };
        G.tableBranch = function (p) { const r = origBranch.call(this, p); r.branch = moral; if (p === 'relay') r.band = moral; return r; };
        G.tableEarnedPaths = function () { return origEarned.call(this).map(p => p.id === door ? Object.assign({}, p, { earned: true, strength: facts.standing }) : p); };
        const quietWarn = console.warn; console.warn = () => {};
        try { results[name] = bestLine(door); } finally { console.warn = quietWarn; G.tableEarnedPaths = origEarned; }
      }
      if (results.strong !== 'finals' || results.limping !== 'downgrade') bad.push(`${door}/${moral}: strong=${results.strong} limping=${results.limping}`);
    }
  } finally { G.tableRunFacts = origFacts; G.tableBranch = origBranch; }
  T.ok('all 15 door/moral scenarios: the strong run reaches the last choice, the limping run loses the door', bad.length === 0, bad.join('; '));

  // ---- 4. Saves made mid-Table before this change still close ----
  scene(LIMPING);
  G.chooseTableOption('path:feared');
  delete state().opening; delete state().readsUsed; // the shape of a walk saved before 2026-11-14
  const reloaded = JSON.parse(JSON.stringify(G.progState().table)); G.progState().table = reloaded;
  G.tableRunBeat(); // an old save's sheet was rendered by the old code: render it from the old state
  T.ok('an old mid-Table save shows no bar and no reads', G.tableBar(state()) === null && !options().some(o => /your veterans, and you/.test(o.label)));
  for (const p of BOLD) G.chooseTableOption('beat:' + p);
  T.ok('an old mid-Table save closes as it always did', state().phase === 'finals', state().phase);
  scene(STRONG);
  G.chooseTableOption('path:feared'); G.chooseTableOption('beat:kill');
  G.progState().table = JSON.parse(JSON.stringify(G.progState().table)); // save and load mid-walk
  G.chooseTableOption('beat:lean'); G.chooseTableOption('beat:keep');
  T.ok('a new mid-Table save keeps its opening and bar across a reload', state().phase === 'finals' && !!state().opening);

  // ---- 5. Dark is earned by playing dark ----
  scene(STRONG);
  T.ok('an ordinary protective run reads light on the Feared door', G.tableBranch('feared').branch === 'light', JSON.stringify(G.tableBranch('feared')));
  const L = G.ledger();
  const victims = G.state.village.roster.filter(id => id !== G.villagerId);
  let acts = 0; const wrong = [];
  for (const vid of victims) { // real verbs: theft and shakedowns of Haven's own
    for (const verb of ['stealFrom', 'intimidate']) {
      if (G.tbfight || G.over) break;
      if ((G.state.village.roster || []).indexOf(vid) < 0) break;
      const takenBefore = L.taken | 0;
      const r = G[verb](vid);
      if (r) { acts++; if ((L.taken | 0) !== takenBefore + 1) wrong.push(verb + ' wrote ' + ((L.taken | 0) - takenBefore)); }
    }
    if (G.tbfight || acts >= 3) break;
  }
  if (G.tbfight) { try { G.tbEnd('fled'); } catch (e) { G.tbfight = null; } }
  T.ok('each real theft or shakedown writes one point of "taken" on the ledger', acts >= 3 && (L.taken | 0) === acts && wrong.length === 0, JSON.stringify({ acts, taken: L.taken, wrong }));
  G.ledgerAdd('hierarchy', 'conquered:prepared-village'); // the event raidVillage's STRIKE writes
  G.ledgerAdd('villageAgency', 'extorted:prepared-village'); // the event answerSuccession('extort') writes
  T.ok('conquest and extortion events write "taken" (3 and 2)', (L.taken | 0) === acts + 5, 'taken ' + L.taken);
  const darkRead = G.tableBranch('feared');
  T.ok('a run that took by force reads DARK on the Feared door, and says why', darkRead.branch === 'dark' && darkRead.notes.some(n => /took what was not offered/.test(n)), JSON.stringify(darkRead));
  const keepTaken = L.taken; L.taken = 0;
  const control = G.tableBranch('feared');
  L.taken = keepTaken;
  T.ok('control: the same ledger without the taking reads light', control.branch === 'light', JSON.stringify(control));
  G.over = false; G.won = false; G.progState().table = {}; G.endingKeyLock(); G.tableState().phase = 'paths';
  G.chooseTableOption('path:feared');
  if (state().phase === 'conscript') G.chooseTableOption('conscript:no');
  T.ok('the dark run walks the dark Feared scenario (the example), priced and barred like any other', state().branch === 'dark' && !!G.tableBar(state()) && G.tableBar(state()).bar === G.data.tableBeats.paths.feared.bar.dark + (G.data.tableBeats.price.barAdd | 0), JSON.stringify({ branch: state().branch, bar: G.tableBar(state()) }));
  G.chooseTableOption('beat:kill'); G.chooseTableOption('beat:lean'); G.chooseTableOption('beat:name');
  T.ok('a dark scenario is losable too (pushing fear at your own people curdles it)', state().phase === 'downgrade' && /curdled/.test(((state().fails || [])[0] || {}).reason || ''), JSON.stringify(state().fails));

  // ---- 6. Bots read the screen ----
  scene(Object.assign({}, STRONG, { veterans: 0 }));
  const doorPrompt = prompt() || (G.tableOfferPaths(), prompt());
  // Since 2026-12-28 the door list says the price and reads in words, and the
  // bots read the state those words come from (updated on purpose).
  const doorSeen = competent.tableDoorState(G, 'feared');
  T.ok('the door list words each earned door\'s price and reads, and the bot reads their state', doorSeen && doorSeen.reads === 2 && doorSeen.met === 1 && typeof doorSeen.price === 'number' && /The table leans/.test(doorPrompt) && /your veterans, and you are short/.test(doorPrompt) && !/you have \d/.test(doorPrompt) && !/\(standing:? \d/.test(doorPrompt) && /claim\)/.test(doorPrompt), JSON.stringify(doorSeen));
  G.chooseTableOption('path:feared');
  const shortOpt = options().find(o => /your veterans, and you/.test(o.label)), plainOpt = options().find(o => /mercy/.test(o.id));
  T.ok('competent never takes a stated stake the run does not meet', competent.tableOptionScore(G, shortOpt, state(), prompt()) < competent.tableOptionScore(G, plainOpt, state(), prompt()));
  T.ok('capable never takes a stated stake the run does not meet', capable.scoreTableOption(G, shortOpt, state(), prompt()) < capable.scoreTableOption(G, plainOpt, state(), prompt()) - 20);
  scene(STRONG);
  G.chooseTableOption('path:feared');
  const metOpt = options().find(o => /your veterans, and you/.test(o.label));
  T.ok('both bots take a stated stake the run meets', options().every(o => o === metOpt || competent.tableOptionScore(G, metOpt, state(), prompt()) > competent.tableOptionScore(G, o, state(), prompt())) &&
    options().every(o => o === metOpt || capable.scoreTableOption(G, metOpt, state(), prompt()) > capable.scoreTableOption(G, o, state(), prompt())));

  // ---- 7. The full seat's missing feeder: the capstone delivery ----
  scene(STRONG);
  const ctx = {};
  const rosterBefore = G.state.village.roster.length;
  const notLast = capable.deliverCapstoneIfLast(G, ctx, ['only 0 of 2 different wave-5 monsters faced', 'no capstone deed delivered (military tribute, trade charter, or feast embassy)']);
  T.ok('control: the bot does not pay a capstone while other full-seat bars are short', notLast === false && !G.progState().ladderCapstone && G.state.village.roster.length === rosterBefore);
  const ready = G.ladderCapstoneReady('military_tribute');
  const delivered = capable.deliverCapstoneIfLast(G, ctx, ['no capstone deed delivered (military tribute, trade charter, or feast embassy)']);
  T.ok('with the capstone the only thing missing, the bot delivers the one that is ready (the tribute: two veterans leave)', !!(ready && ready.ready) && delivered === true && G.progState().ladderCapstone === 'military_tribute' && G.state.village.roster.length === rosterBefore - 2, JSON.stringify({ ready, delivered, cap: G.progState().ladderCapstone }));
  T.done();
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
