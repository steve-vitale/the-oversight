'use strict';
// A moot called by day (w16 2026-12-24, the lead's call): whoever is home to
// hear the call is at the fire when it is counted. They stay till it is over,
// so the part's work is given up, not done as well; the time passes once; and
// whoever is out when it is called is not counted (betrayal.js mootSit,
// mootHolds, mootPresent).
// Usage: node scripts/godpath/test-day-moot.js [seed]
const K = require('./lib'), T = K.reporter('day-moot');

(async () => {
  const G = await K.load({ seed: Number(process.argv[2] || process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village, s = G.state.scholar, me = G.villagerId, hx = v.px ?? 4, hy = v.py ?? 4;
  const ids = v.roster.filter(id => id !== me && !(G.vpOf(id) || {}).dead);
  T.ok('fixture: a village of at least six', ids.length >= 6, String(ids.length));
  if (ids.length < 6) return T.done();
  const PART = G.TIME.TICKS_PER_PART;
  const accused = ids[0], target = ids[1], abroad = ids[2], worker = ids[3];
  G.scholarAtHaven && (G.map.px = hx, G.map.py = hy);
  // a mid-morning just short of the turn of the part, everyone home with an
  // errand they are ready to leave on, but for one who is already out
  let n = 0;
  const morning = () => {
    for (const k of ['health', 'trust']) v[k] = v[k] || {};
    v.away = {}; v.assignments = {}; v.taskLeads = {}; v.pantry = []; v.engaged = {}; v.water = undefined;
    const ag = G.agencyState(); ag.exped = {};
    for (const id of ids) {
      G.npcSetNode(id, hx, hy); v.health[id] = 100;
      const o = G.objOf(id); Object.assign(o, { kind: 'FORAGE', purpose: 'forage', state: 'ready', indoor: false, foodRole: 'gather', tx: hx + 1, ty: hy, tightness: 1, partsLeft: 2, companion: null, targetVid: null });
    }
    v.away[abroad] = { nx: hx + 1, ny: hy, purpose: 'forage', sinceDay: s.day, sincePart: 0, duration: 9 };
    G.npcSetNode(abroad, hx + 1, hy);
    v.assignments[worker] = { task: 'water', day: s.day }; v.trust[worker] = 60;
    G.dayPart = 1; s.dayTicks = 2 * PART - 10; s.actionClock = 0; s.kcal = 2000; G.over = null; G.tbfight = null;
    const bs = G.betrayalState();
    const belief = {}; for (const id of ids) belief[id] = -40;
    const c = { id: 'dm' + (++n), day: s.day, status: 'open', charge: 'theft', accuser: target, target, accused: [accused], belief, evidence: [], inconsistencies: [], bribes: [], exposedBribes: [], foundBribes: [], playerRole: 'juror' };
    bs.cases = [c]; return c;
  };
  const worked = [];
  { const real = G.resolveOneAssignment; G.resolveOneAssignment = function (id) { worked.push(id); return real.apply(this, arguments); }; }
  const run = (by) => {
    const c = morning();
    const home = [me, ...ids].filter(id => id !== abroad).length;
    const t0 = s.dayTicks, day0 = s.day, part0 = G.dayPart; worked.length = 0;
    G.callMoot(c.id, by);
    const q = c.trial ? G.mootQuorum(c) : null;
    return { c, home, q, ticks: s.dayTicks - t0 + (s.day - day0) * 4 * PART, turned: G.dayPart !== part0, left: ids.filter(id => id !== abroad && v.away[id]).length, workers: worked.slice() };
  };

  for (const [who, by] of [['you', me], ['a villager', target]]) {
    T.section('called by ' + who);
    const r = run(by);
    T.ok('fixture: the part turns while it sits, and the vote waits for yours', r.turned && !!r.q, JSON.stringify({ turned: r.turned, q: r.q }));
    if (!r.q) continue;
    T.ok('everyone home at the call is counted', r.q.present === r.home, JSON.stringify([r.q.present, r.home]));
    T.ok('so it can bind', r.q.quorum === true);
    T.ok('the one out on a trip is not', !r.c.trial.present.includes(abroad) && !r.c.mootHere.includes(abroad));
    T.ok('nobody set off for work while it sat', r.left === 0, String(r.left));
    T.ok('nor worked an ask as well', !r.workers.some(id => r.c.mootHere.includes(id)), JSON.stringify(r.workers));
    T.ok('the ask stands for tomorrow', !!v.assignments[worker]);
    T.ok('the time passes once', r.ticks === 48, String(r.ticks));
    T.ok('and nobody is held afterwards', !ids.some(id => G.mootHolds(id)));
  }

  T.section('control: yesterday\'s order');
  { const real = G.mootSit; G.mootSit = function (c, t) { delete c.mootHere; this.tickAction(t); };
    const r = run(me); G.mootSit = real;
    T.ok('left to the clock, they walk out and are missing from the count', r.left > 0 && r.q && r.q.present < r.home, JSON.stringify([r.left, r.q && r.q.present, r.home]));
    T.ok('and the ask is worked as well', r.workers.includes(worker), JSON.stringify(r.workers)); }

  T.section('half the village out');
  { const c = morning();
    for (const id of ids.slice(2)) { v.away[id] = { nx: hx + 1, ny: hy, purpose: 'forage', sinceDay: s.day, sincePart: 1, duration: 9 }; G.npcSetNode(id, hx + 1, hy); }
    G.callMoot(c.id, me);
    const q = G.mootQuorum(c);
    T.ok('with most of them out it still cannot bind', q.quorum === false && q.present === 3, JSON.stringify(q)); }
  { const c = morning(); v.away[accused] = { nx: hx + 1, ny: hy, purpose: 'forage', sinceDay: s.day, sincePart: 1, duration: 9 }; G.npcSetNode(accused, hx + 1, hy);
    G.callMoot(c.id, me);
    T.ok('someone accused who is out is not counted either', G.mootQuorum(c).present === ids.length - 1, JSON.stringify([G.mootQuorum(c), ids.length])); }
  { const c = morning(); v.away[abroad] = { nx: hx + 1, ny: hy, purpose: 'forage', sinceDay: s.day, sincePart: 0, duration: 1 };
    const real = G.tickAction; G.tickAction = function () { const r = real.apply(this, arguments); delete v.away[abroad]; G.npcSetNode(abroad, hx, hy); return r; };
    G.callMoot(c.id, me); G.tickAction = real;
    T.ok('someone who walks in while it sits is home, and still not counted', G.mootAttends(abroad) && !c.trial.present.includes(abroad)); }

  T.section('what the choice says before you press it');
  // a real talk at Haven, turning its pages to the choice, and a real press
  const press = (c, change) => {
    if (change) change();
    // whoever is home and has the words for it, on another subject if theirs is up
    let ch = null, vid = null;
    for (const who of ids) {
      if (ch || !G.mootAttends(who) || who === accused) continue;
      vid = who; G.havenPersonDo(vid, 'talk');
      for (let i = 0; i < 12 && !ch; i++) {
        const cs = G.havenTalkState(vid).choices; ch = cs.find(x => x.id === 'betrayal:moot:' + c.id);
        if (!ch) { const more = cs.find(x => x.id === 'menu:more') || cs.find(x => x.id === 'dlg:subject'); if (!more) break; G.havenTalkReply(vid, more.id); }
      }
      if (!ch && G.convoUI(vid).active) G.havenTalkEnd(vid);
    }
    if (!ch) return { q: {}, choices: 'never offered' };
    const m = /^(\d+) of (\d+) would be at the fire, you included\. (Enough|Too few)/.exec(ch.sub || '');
    G.havenTalkReply(vid, ch.id);
    if (G.convoUI(vid).active) G.havenTalkEnd(vid);
    const q = c.trial ? G.mootQuorum(c) : {};
    return { sub: ch.sub, shown: m && +m[1], of: m && +m[2], enough: !!m && m[3] === 'Enough', q, same: !!m && +m[1] === q.present && +m[2] === q.living && (m[3] === 'Enough') === q.quorum };
  };
  const out = (id) => { v.away[id] = { nx: hx + 1, ny: hy, purpose: 'forage', sinceDay: s.day, sincePart: 1, duration: 9 }; G.npcSetNode(id, hx + 1, hy); };
  const cases = [
    ['most are home', null, true],
    ['one of them hurt in bed, the accused out', () => { v.health[ids[5]] = 10; out(accused); }, true],
    ['most are out', () => { for (const id of ids) if (id !== ids[4] && id !== target) out(id); }, false],
  ];
  for (const [name, change, binds] of cases) {
    const r = press(morning(), change);
    T.ok(name + ': the number shown is the number counted', r.same, JSON.stringify(r));
    T.ok(name + ': it says whether it can bind, and lets you call it', r.enough === binds && r.q && r.q.present > 0, JSON.stringify(r));
  }
  { const real = G.mootSit; G.mootSit = function (c, t) { delete c.mootHere; this.tickAction(t); };
    const r = press(morning()); G.mootSit = real;
    T.ok('control: if they may leave after the call, it says more than are counted', r.shown > r.q.present, JSON.stringify(r)); }
  { const c = morning(); c.accused = [me]; c.playerRole = 'accused'; const hint = G.caseDossierActions(c).find(a => a.id === 'demandmoot').hint;
    G.demandMoot(c.id); const q = G.mootQuorum(c);
    T.ok('forcing your own moot says the same count', hint.includes(q.present + ' of ' + q.living + ' would be at the fire'), hint + JSON.stringify(q)); }
  { const c = morning(), tile = G.playerTile, inside = s.insideHaven; s.insideHaven = false; G.playerTile = () => ({ type: 'forest' });
    const n = G.mootCallNote(c.id); G.playerTile = tile; s.insideHaven = inside;
    T.ok('off Haven\'s ground it gives no number', !/\d/.test(n) && n.length > 0, n); }

  T.section('what the choice says it is about, and what it costs');
  { const c = morning(), n = G.disp(target), t0 = s.dayTicks, note = G.mootCallNote(c.id);
    T.ok('it says the time and the work before the press', note.endsWith(' It takes ' + G.timeWords(48) + ', and whoever sits gives up that work.'), note);
    G.callMoot(c.id, me); T.ok('and that is the time it takes', G.timeWords(s.dayTicks - t0) === G.timeWords(48), String(s.dayTicks - t0));
    // who it was done to is the one it was done to, whatever the charge
    const want = { theft: 'the theft from ', intimidation: 'the threats made to ', assault: 'the assault on ', ambush: 'the ambush on ', murder: 'the murder of ', cannibalism: 'the eating of ', plot: 'what they planned for ' };
    for (const charge of Object.keys(want)) {
      const say = x => G.caseMatter(Object.assign({ charge, accused: [accused] }, x));
      T.ok(charge + ': done to them, or to you', say({ target }) === want[charge] + n && say({ target: me }) === want[charge] + 'you', say({ target }));
      T.ok(charge + ': the accused is never named as the one it was done to, and nobody named leaves no gap', !say({ target }).includes(G.disp(accused)) && !/undefined|null| (from|to|on|for)$/.test(say({ target: null })), say({ target: null }));
    } }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
