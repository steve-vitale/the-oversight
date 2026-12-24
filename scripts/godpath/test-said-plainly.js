'use strict';
// What the screen says, said plainly (blind study 1, 2026-12-23):
//  J  Hold still gets its own line, with how the animal took it (the
//     Creep's "quiet step" stayed on screen as if it were the hold's).
//  Q  the pantry shows both figures: what Haven eats beyond its people's
//     inflows, and what the store itself did, the bearer's food included.
//  R  water in litres of the cistern, days to one decimal, half rations
//     and why the cistern is not being dug said where the stores are.
//  S  "still on my mind" only from someone who has asked before; a first
//     asker of a village-wide need refers to the run promised another.
//  V  a garden keeper with no beds is told so; the card gives the reason.
// Real engine calls; fixtures set state only (a placed animal, measured
// days, a cistern level, a used-up opener, a favor ledger).
const K = require('./lib'), T = K.reporter('said plainly');
const cheb = (a, b, c, d) => Math.max(Math.abs(a - c), Math.abs(b - d));
(async () => {
  const G = await K.load({ seed: 20261229, narration: true });
  K.newRun(G);
  const s = G.state.scholar, v = G.state.village;
  const last = () => String(G.log[G.log.length - 1] || '');

  // ---- J: Hold still says what happened.
  {
    K.standWild(G, t => /^(forest|forest_floor|grove|meadow|field)$/.test(t.type));
    const detail = G.genDetail(G.map.px, G.map.py);
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) detail[y][x] = 'dirt';
    const t = G.playerTile(); t.detailRegrow = {}; t.plantSpecies = {}; t.bushSpecies = {}; t.bushNotes = {};
    const place = (id, ax, ay, extra) => {
      s.mx = 4; s.my = 4; s.kcal = 2400; s.health = 100; s.hydration = 100;
      const cfg = G.encPreyCfg(id);
      s.animal = Object.assign({ id, mx: ax, my: ay, aware: 0, hunger: 20, stamina: cfg.stamina, pstate: 'graze', edgeTurns: 0, wild: true }, extra || {});
      s.animal.lastPX = 4; s.animal.lastPY = 4; s.animal.apprDist = cheb(ax, ay, 4, 4);
      G.log = [];
    };
    const deer = (G.data.animals || []).find(a => a.id === 'white_tailed_deer' || a.id === 'roe_deer' || /deer/.test(a.id)).id;
    place(deer, 7, 4);
    T.ok('fixture: Creep and Hold are offered', !!(G.fieldChoices() || []).find(c => c.id === 'creep') && !!(G.fieldChoices() || []).find(c => c.id === 'hold'));
    G.fieldDo('creep');
    const crept = last();
    const r = G.fieldDo('hold');
    const held = last();
    const now = G.fieldRead().animal;
    T.ok('J: Hold still ran', r && r.ok, JSON.stringify(r));
    T.ok('J: Hold still leaves its own line, not the creep\'s', held !== crept && /^You hold still\. /.test(held), 'creep: ' + crept + ' | hold: ' + held);
    const MOOD = { calm: /has not seen you|settles/, watching: /watching you/, seen: /knows you are there/, running: /runs|running/, spent: /spent|sides heaving/ };
    T.ok('J: the line says the animal\'s state as the field read has it (' + (now ? now.mood : 'gone') + ')', now ? MOOD[now.mood].test(held) : /It is gone\./.test(held), held);
    // One that is already watching you: the line says so, not "has not seen you".
    place(deer, 6, 4, { aware: 0.7 });
    G.fieldDo('hold');
    const held2 = last(), now2 = G.fieldRead().animal;
    T.ok('J: an animal already watching you is said as it is now (' + (now2 ? now2.mood : 'gone') + ')', now2 && now2.mood !== 'calm' && MOOD[now2.mood].test(held2) && !/has not seen you/.test(held2), held2);
    // Under the water: the wait says whether it came up.
    const detail2 = G.genDetail(G.map.px, G.map.py); detail2[4][5] = 'water';
    place('common_carp', 5, 4, { aware: 0.3, pstate: 'hiding', hideTurns: 3 });
    G.fieldDo('hold');
    const wait = last();
    const up = s.animal && s.animal.pstate !== 'hiding';
    T.ok('J: waiting at the water says whether it surfaced', /^You wait at the water\. /.test(wait) && (up ? /comes back up/.test(wait) : /stays under/.test(wait)), wait);
    s.animal = null;
  }

  // ---- Q: both figures.
  {
    G.log = [];
    v.burnHistory = [20431];
    v.pantryHist = [48400, 62300, 72500];
    const q = G.pantryTrend();
    T.ok('Q: the net draw and the pantry\'s own change are both measured', q && q.net === 20431 && q.change === 12050 && q.days === 2, JSON.stringify(q));
    const words = G.pantryTrendText();
    T.ok('Q: the words name both: what Haven eats beyond its people, and the store going up with yours', /eats about 20,000 kcal a day more than its people bring in/.test(words) && /with what you bring, the pantry went up about 12,000 kcal a day over 2 days/.test(words) && !/20,431/.test(words), words);
    v.pantryHist = [];
    const n0 = (v.burnHistory || []).length;
    G.endDay();
    T.ok('Q: a real day\'s end records what the pantry held', (v.pantryHist || []).length === 1 && v.pantryHist[0] === v.pantryKcal && v.burnHistory.length >= Math.min(7, n0 + 1), JSON.stringify(v.pantryHist));
  }

  // ---- R: water in litres, one decimal, rations and digging.
  {
    v.water = { clean: 40, dirty: 0 };
    v.waterRationed = false;
    const cap = G.waterCapL();
    const living = Math.max(1, G.npcIds().length);
    const w = G.havenWaterRead();
    const days = Math.floor(40 / (2 * living) * 10) / 10;
    T.ok('R: litres of the cistern and days to one decimal', w.litres === 40 && w.capL === cap && w.days === days && w.text.indexOf(`Water: 40 of ${cap} L, ${days < 1 ? 'under a day' : days + ' day'}`) === 0, w.text);
    v.water = { clean: 3, dirty: 0 }; v.waterRationed = true;
    const r2 = G.havenWaterRead();
    T.ok('R: half rations are said where the stores are, and under a day says so', /Half rations/.test(r2.text) && /, under a day at 2 L a head/.test(r2.text), r2.text);
    const hl = G.havenHungerLevel;
    G.havenHungerLevel = () => 1; // fixture: Haven is hungry
    let r3;
    try { r3 = G.havenWaterRead(); } finally { G.havenHungerLevel = hl; }
    const small = cap / (2 * living) < 3;
    T.ok('R: why the cistern waits while Haven is hungry', !small || /While Haven is hungry nobody digs the cistern deeper: food comes first\. Water runs still go out\./.test(r3.text), r3.text);
    v.water = { clean: 20, dirty: 0 }; v.waterRationed = false;
  }

  // ---- S: the stale opener only from someone who asked before.
  {
    const ids = (v.roster || []).filter(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
    const nn = G.npcNeeds;
    G.npcNeeds = function (id) { const n = nn.call(this, id) || {}; return Object.assign({}, n, { hunger: 80 }); };
    let A = null, B = null, wB = null;
    try {
      for (const id of ids) {
        const w = G.convoSelectWant(id);
        if (!w || w.id !== 'ask_favor' || !w.def) continue;
        if (!A) { A = id; continue; }
        B = id; wB = w; break;
      }
    } finally { G.npcNeeds = nn; }
    T.ok('fixture: two villagers with the same village-wide ask', !!(A && B && wB), String(A) + ' ' + String(B));
    if (A && B && wB) {
      const fav = { id: 'fS', vid: B, kind: 'food', short: 'food for the pantry', state: 'asked', askedDay: s.day };
      v.favorLedger = v.favorLedger || {};
      v.favorLedger[B] = fav;
      v.favorLedger[A] = { id: 'fA', vid: A, kind: 'food', short: 'food for the pantry', state: 'promised', askedDay: s.day };
      v.promises = v.promises || {};
      v.promises[A] = { favorId: 'fA', kept: false };
      const voice = G.voiceLine;
      G.voiceLine = (vid, line) => line; // fixture: no random discourse markers
      const opener = G.convoWantOpener;
      // fixture: every fresh opener of B's is used up (the run's no-repeat ledger).
      G.convoWantOpener = function (vid, want) { return vid === B ? { line: '"Used up."' } : opener.call(this, vid, want); };
      const cB = G.convoGet(B);
      G.convoRunLedger().push(G.convoSplitBeats('"Used up."')[0].trim());
      let first, second;
      try {
        cB.want = { id: wB.id, def: wB.def, stage: 0, fromSeed: false, favor: fav };
        first = G.convoOpening(B, cB.want);
        cB.want = { id: wB.id, def: wB.def, stage: 0, fromSeed: false, favor: fav };
        second = G.convoOpening(B, cB.want);
      } finally { G.convoWantOpener = opener; G.voiceLine = voice; }
      const aName = String(G.displayName(A)).split(' ')[0];
      const l1 = (first && first.line) || '', l2 = (second && second.line) || '';
      T.ok('S: a first asker never says it is still on their mind', first && first.thread === 'want' && !/still on my mind|haven't stopped thinking/.test(l1), l1);
      T.ok('S: a first asker refers to the run promised another', /^"I hear you told /.test(l1) && (l1.indexOf(aName) >= 0 || /Someone/.test(l1)) && /food for the pantry/.test(l1), l1);
      T.ok('S: once they have asked, the stale opener is theirs', second && second.thread === 'want' && /still on my mind|haven't stopped thinking/.test(l2), l2);
    }
  }

  // ---- V: a keeper with no beds.
  {
    const vid = (v.roster || []).find(id => G.gardenKeeperReady(id));
    T.ok('fixture: someone free to keep the garden', !!vid);
    const plots = G.gardenPlots().length;
    G.log = [];
    v.assignments = v.assignments || {};
    G.assignTask(vid, 'garden');
    const said = G.log.map(String).filter(l => /keeps the garden/.test(l)).pop() || '';
    T.ok('V: with no bed dug, the acceptance says they do other food work until one is', plots > 0 || /No bed is dug yet: until one is, .+ does other food work\./.test(said), said);
    T.ok('V: the keeper\'s reason is a reason, not "unavailable"', G.gardenKeeperWhy(vid) === (plots ? '' : 'no bed dug yet: other food work until one is'), G.gardenKeeperWhy(vid));
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
