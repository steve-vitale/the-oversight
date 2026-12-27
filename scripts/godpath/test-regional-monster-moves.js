'use strict';
// Each regional wave-1 monster, and the Network's mast and limb, has a
// behaviour of its own, written as data (monsters.json attacks/status/tactics)
// and run by the generic engine (lane D, 2026-11-14). This plays real fights
// and checks that each new move is actually chosen and each new status
// actually lands, with a failing control that strips the new data.
//   --control  the new data stripped from the start: every move and status check must fail
const K = require('./lib'), T = K.reporter('regional-monster-moves');

// id -> { moves: new move names that must be chosen, statuses: status ids its blows must land }
const WANT = {
  murkcap: { moves: ['Panic Spores'], statuses: ['fear'], hurt: 0.4 },
  rut_king: { moves: ['Rival Call'], statuses: ['stun'], hurt: 0.5 },
  living_wire: { moves: ['Surface to Breathe'], statuses: ['stun'] },
  anaconda_empress: { moves: ['Empress Squeeze'], statuses: ['stun_full'] },
  dustboar: { moves: ['Dust Wall', 'Winded'], statuses: ['fear'] },
  sunback: { moves: ['Bask'], statuses: ['fear'] },
  sweeps_week: { moves: ['Back Into the Grass'], statuses: ['fear'] },
  cliffhanger: { moves: [], statuses: ['stun_full'] },
  sanjun: { moves: ['Mountain Roar', 'Fade Into the Bamboo'], statuses: ['fear'] },
  drumbelly_tanuki: { moves: ['Shapeshift Dodge'], statuses: ['deaf'], hurt: 0.6 },
  network_tower: { moves: ['Boost Signal'], statuses: ['deaf'] },
  network_limb: { moves: ['Hold the Map'], statuses: ['slow', 'stun_full'], hurt: 0.45 },
};
const NEW_STATUS = { murkcap: ['Panic Spores'], rut_king: ['Bellow'], living_wire: ['Full Discharge'], anaconda_empress: ['Empress Squeeze'], dustboar: ['Dust Wall'],
  sunback: ['Sunflash Lunge'], sweeps_week: ['Sweeps Pounce'], cliffhanger: ['Death Roll'], sanjun: ['Mountain Roar'], drumbelly_tanuki: ['Belly-Drum Thunderclap'],
  network_tower: ['Signal Sweep'], network_limb: ['Carrier Wave', 'Station Ident'] };

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const s = G.state.scholar;
  const say = G.say;
  const warn = console.warn; const said = K.captureSays(G);

  // The Network's pieces only engage inside the summoned march
  // (network-campaign.js refuses them otherwise), so their data is played
  // through a probe: the same monsters.json entry under another id, run by
  // the same generic engine.
  const probeOf = {};
  for (const id of ['network_tower', 'network_limb']) {
    const c = JSON.parse(JSON.stringify(G.data.monsters.find(x => x.id === id)));
    c.id = 'probe_' + id; delete c.campaignOnly;
    G.data.monsters.push(c); probeOf[id] = c.id;
  }
  const fid = id => probeOf[id] || id;

  // play(id, fights): real fights; the bearer stands and waits (never kills
  // it), at range 1 to 4 (range 1 for a monster that does not follow).
  // Returns chosen move names and statuses landed by this monster's blows.
  function play(id0, fights, hurt) {
    const id = fid(id0);
    const still = (G.data.monsters.find(x => x.id === id) || {}).follows === false;
    const moves = new Set(), statuses = new Set(), skipped = []; let started = 0;
    const ap = G.applyStatus;
    G.applyStatus = function (target, eff, o) {
      const r = ap.apply(this, arguments);
      if (r && o && o.by && G.tbfight) { const src = G.tbFighter(o.by); if (src && src.mdef && src.mdef.id === id) statuses.add(eff); }
      return r;
    };
    try {
      for (let i = 0; i < fights; i++) {
        const d = still ? 1 : 1 + (i % 4);
        const mf = K.fight(G, id, { px: 3, py: 4, mx: Math.min(8, 3 + d), my: 4, hp: 100000 });
        if (!mf || !G.tbfight || G.tbfight.over) { skipped.push(said.slice(-2).join(' | ')); continue; }
        started++;
        // The eel is met at the water: its discharge does not cross dry ground
        // (w15 2026-12-26; it used to land on open grass, against its counter).
        if (id0 === 'living_wire') { const d = G.genDetail(G.map.px, G.map.py); d[3][3] = d[5][3] = 'water'; }
        mf.hp = Math.max(1, Math.round(mf.maxHp * (hurt != null && i % 2 ? hurt : 1)));
        for (let r = 0; r < 14 && G.tbfight && !G.tbfight.over; r++) {
          const p = G.tbFighter('p'); if (p) { p.hp = p.maxHp = 100000; s.health = 100; }
          if (G.tbIsPlayerTurn()) G.tbPlayerWait(); else G.tbAdvance();
          for (const m of G.tbfight ? G.tbfight.fighters : []) if (m.kind === 'monster' && m.mdef && m.mdef.id === id && m.moveAtk && m.moveAtk.name) moves.add(m.moveAtk.name);
        }
        if (G.tbfight && !G.tbfight.over) { try { G.tbEnd('fled'); } catch (e) { G.tbfight = null; } }
      }
    } finally { G.applyStatus = ap; }
    return { moves, statuses, started, skipped };
  }

  // strip(id): the monster as it was before lane D (no new moves, no new statuses).
  function strip(id) {
    const m = G.data.monsters.find(x => x.id === fid(id));
    const saved = JSON.stringify(m);
    const names = new Set(WANT[id].moves);
    m.attacks = m.attacks.filter(a => !names.has(a.name));
    for (const a of m.attacks) if ((NEW_STATUS[id] || []).includes(a.name)) delete a.status;
    return () => { Object.assign(m, JSON.parse(saved)); for (const k of Object.keys(m)) if (!(k in JSON.parse(saved))) delete m[k]; };
  }

  try {
    for (const id of Object.keys(WANT)) {
      const md = G.data.monsters.find(x => x.id === id);
      T.ok(`${id}: in the data`, !!md);
      if (!md) continue;
      const w = WANT[id];
      // 72 fights, not 24: a move that needs room (Bask: 4 squares off) comes up
      // in a few fights of a hundred, and every animal draws on one stream of luck,
      // so a change to another animal could hide it.
      const put = process.argv.includes('--control') ? strip(id) : () => {};
      let live;
      try { live = play(id, 72, w.hurt); } finally { put(); }
      T.ok(`${id}: real fights started (${live.started}/72)`, live.started >= 36, live.skipped.slice(0, 2).join(' || '));
      for (const mv of w.moves) T.ok(`${id}: chooses ${mv} in real fights`, live.moves.has(mv), [...live.moves].join(', '));
      for (const st of w.statuses) T.ok(`${id}: its blows land ${st}`, live.statuses.has(st), [...live.statuses].join(', '));
      const restore = strip(id);
      let ctl;
      try { ctl = play(id, 72, w.hurt); } finally { restore(); }
      T.ok(`${id}: control without the new data shows none of it`, w.moves.every(mv => !ctl.moves.has(mv)) && w.statuses.every(st => !ctl.statuses.has(st) || (md.attacks || []).some(a => !(NEW_STATUS[id] || []).includes(a.name) && [].concat(a.status || []).some(x => x.id === st))),
        [...ctl.moves].join(',') + ' / ' + [...ctl.statuses].join(','));
    }
    const resist = (id, t) => ((G.data.monsters.find(x => x.id === id) || {}).resistances || {})[t];
    T.ok('murkcap burns (fire weakness is data, not prose)', resist('murkcap', 'fire') < 0);
    T.ok('the cliffhanger hide turns blows', resist('cliffhanger', 'physical') > 0);
    T.ok('the mast and the limb carry a counter (a trick the village can learn)', ['network_tower', 'network_limb'].every(id => (G.data.monsters.find(x => x.id === id).counter || {}).kind));
    T.ok('sweeps_week runs the straggler hook', ((((G.data.monsterBehaviors || {}).behaviors || {}).sweeps_week || {}).preTurnHooks || []).includes('packTactics'));
  } finally { G.say = say; console.warn = warn; }
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
