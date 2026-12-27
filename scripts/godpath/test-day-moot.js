'use strict';
// A moot called by day (w16 2026-12-24, the lead's call): whoever is home to
// hear the call stays for it, and whoever gets home before the count sits down
// too. The part's work is given up, not done as well; the time passes once; and
// nobody is counted who is not there when it is counted (betrayal.js mootSit,
// mootHolds, mootPresent). The choice says what Haven knows, and the count says
// who was there, who came in, and who was missing.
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
    c.told = { [accused]: { at: 0, by: target, seen: false, stays: true } }; // PREPARED: they had heard, out of your sight. A moot waits until they have (test-moot-waits-told.js)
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
  { const real = G.mootHolds; G.mootHolds = () => false;
    const r = run(me); G.mootHolds = real;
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
    const q = G.mootQuorum(c); // everyone but the accused and the one abroad, and you
    T.ok('someone accused who is out is judged without being there, and still counted', q.accusedOut.join() === accused && q.here === ids.length - 1 && q.present === q.here + 1 && !c.trial.present.includes(accused), JSON.stringify([q, ids.length])); }

  T.section('called at dusk, as they walk home');
  // most left in the morning and are home as the light goes; one more is out for longer
  // you know three of them by name
  { const real = G.nameKnown; G.nameKnown = function (id) { return [accused, target].includes(id) || id === ids[3] || real.call(this, id); }; }
  const said = []; { const real = G.say; G.say = function (t) { said.push(String(t)); return real.apply(this, arguments); }; }
  const dusk = () => {
    const c = morning(); G.dayPart = 2; s.dayTicks = 3 * PART - 10;
    const back = ids.slice(3);
    for (const id of back) { v.away[id] = { nx: hx + 1, ny: hy, purpose: 'forage', role: 'gather', sinceDay: s.day, sincePart: 0, duration: 2, saidBack: s.day * 4 + 2 }; G.npcSetNode(id, hx + 1, hy); }
    v.away[abroad] = { nx: hx + 2, ny: hy, purpose: 'explore', sinceDay: s.day, sincePart: 0, duration: 9 };
    said.length = 0; return { c, back };
  };
  const roll = () => said.find(x => x.startsWith('At the fire: ')) || '';
  { const { c, back } = dusk(), note = G.mootCallNote(c.id), n = ids.length + 1;
    const words = ['', 'One more is', 'Two more are', 'Three more are', 'Four more are', 'Five more are', 'Six more are', 'Seven more are', 'Eight more are', 'Nine more are'];
    T.ok('it says who is here now, how many said they would be back and when, and no more', note.startsWith(`3 of ${n} are here now, you included. ${words[back.length]} due back by dark. It takes ${Math.floor(n / 2) + 1} to bind anyone. With fewer it settles nothing, and comes up again in a few days. The moot takes `), note);
    G.callMoot(c.id, me); const q = G.mootQuorum(c);
    T.ok('whoever gets home before the count is counted', back.every(id => c.trial.present.includes(id)) && q.present === 3 + back.length, JSON.stringify([q, back.length]));
    T.ok('so it can bind, and the one still out is not counted', q.quorum && !c.trial.present.includes(abroad));
    T.ok('the count says who was there and who came in while it sat', roll() === 'At the fire: you, ' + G.disp(accused) + ', ' + G.disp(target) + ', ' + G.disp(back[0]) + ' and ' + (back.length - 1) + ' others. ' + G.disp(back[0]) + ' and ' + (back.length - 1) + ' others came in while it sat.', roll()); }
  { const { c, back } = dusk(), real = G.mootAttends, heard = new Set([me, accused, target]); G.mootAttends = function (id) { return heard.has(id) && real.call(this, id); };
    G.callMoot(c.id, me); G.mootAttends = real; const q = G.mootQuorum(c);
    T.ok('control: counted on who heard the call, the ones walking home are missing and it cannot bind', !q.quorum && back.every(id => G.mootAttends(id) && !c.trial.present.includes(id)), JSON.stringify(q)); }
  { const { c, back } = dusk(); G.dayPart = 3; s.dayTicks = 3 * PART + 5;
    T.ok('whoever is late already is not due', !/due back/.test(G.mootCallNote(c.id)), G.mootCallNote(c.id)); }
  { const { c, back } = dusk(), before = G.mootCallNote(c.id);
    for (const id of back) Object.assign(v.away[id], { duration: 40, nx: hx + 3 });
    T.ok('how a trip is really going is not hinted at', G.mootCallNote(c.id) === before);
    v.away[back[0]].saidBack++; v.away[back[1]].saidBack += 2;
    T.ok('each at the time they gave, and tomorrow\'s not at all', / more (is|are) due back by dark, one late tonight\. It takes/.test(G.mootCallNote(c.id)), G.mootCallNote(c.id));
    for (const id of back) delete v.away[id].saidBack;
    T.ok('nor is anyone who never said when', !/due back/.test(G.mootCallNote(c.id)), G.mootCallNote(c.id)); }
  { const { c, back } = dusk(); for (const id of back) v.away[id].duration = 9; v.health[target] = 10;
    G.callMoot(c.id, me);
    const miss = roll().split(' Missing: ')[1] || '';
    T.ok('too few: it says who was missing, and what kept them', !G.mootQuorum(c).quorum && miss === G.disp(target) + ', too hurt to sit; ' + G.disp(back[0]) + ' and ' + back.length + ' others, out.', roll()); }
  { const { c } = dusk(), tile = G.playerTile, inside = s.insideHaven; s.insideHaven = false; G.playerTile = () => ({ type: 'forest' });
    G.callMoot(c.id, target); G.playerTile = tile; s.insideHaven = inside;
    T.ok('away from the fire you are not told who sat at it', !roll(), roll()); }
  T.section('what they say at the door is when they come home');
  { const go = (id, purpose, part, partsLeft) => { G.dayPart = part; s.dayTicks = part * PART + 5; const o = Object.assign(G.objOf(id), { purpose, partsLeft, targetVid: target, state: 'ready' }); said.length = 0; G.objDepart(id, o, hx, hy, true); return said.find(x => x.includes(purpose === 'forage' ? 'to forage' : purpose === 'water' ? 'for water' : 'sets out')) || ''; };
    // from every part of the day, the word and the turn they really walk in at are the same
    const said3 = []; const ends = ['by midday', 'by dusk', 'by dark', 'late tonight'];
    for (const [purpose, part, len] of [['forage', 0, 3], ['forage', 1, 2], ['water', 0, 1], ['water', 0, 2], ['visit', 1, 1]]) {
      morning(); const line = go(worker, purpose, part, len), end = v.away[worker] ? part + v.away[worker].duration : -1;
      s.health = 100; let p = part; while (v.away[worker] && p < 4) { G.dayPart = p; if (p > part) G.npcNodeTravel(); if (!v.away[worker]) break; p++; }
      T.ok(purpose + ' from part ' + part + ': ' + ends[end], p === end && line.includes(ends[end]), JSON.stringify({ line, p, end })); said3.push(line); }
    T.ok('nobody out all day says before dark', !said3.some(x => /before dark|be long/.test(x)), JSON.stringify(said3));
    const five = []; for (let d = 0; d < 5; d++) { morning(); G._fvDepartDay = s.day; G._fvDepartSeq = d; G._fvDepartUsed = {}; five.push(go(worker, 'forage', 0, 3)); }
    T.ok('five ways of saying it', new Set(five).size === 5 && five.every(x => x.includes('late tonight')), JSON.stringify(five));
    morning(); const many = new Set(ids.slice(2).map(id => go(id, 'visit', 0, 1).split('talked."').pop()));
    T.ok('and it is said differently by different people', many.size > 1, JSON.stringify([...many])); }
  { const c = morning(); G.dayPart = 1; s.dayTicks = PART + 5; const o = Object.assign(G.objOf(worker), { purpose: 'water', partsLeft: 1, state: 'ready' });
    for (const id of ids) if (id !== worker) { v.away[id] = { nx: hx + 1, ny: hy, purpose: 'explore', sinceDay: s.day, sincePart: 0, duration: 9 }; G.npcSetNode(id, hx + 1, hy); }
    G.objDepart(worker, o, hx, hy, false);
    T.ok('someone nobody saw leave is not due', v.away[worker] && !G.mootDue().length && !/due back/.test(G.mootCallNote(c.id)), G.mootCallNote(c.id));
    delete v.away[target]; G.npcSetNode(target, hx, hy); G.npcSetNode(worker, hx, hy); G.objDepart(worker, o, hx, hy, false);
    T.ok('control: with one person home to hear it, they are', G.mootDue().map(x => x.id).join() === worker, JSON.stringify(G.mootDue())); }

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
    const m = /^(\d+) of (\d+) are here now, you included\.(?: \w+ more (?:is|are) due back [a-z ,]+\.)?(?: .*? judged without being there\. They still count, which makes (\d+)\.)? It takes (\d+) to bind anyone\./.exec(ch.sub || '');
    const makes = m && +(m[3] || m[1]);
    G.havenTalkReply(vid, ch.id);
    if (G.convoUI(vid).active) G.havenTalkEnd(vid);
    const q = c.trial ? G.mootQuorum(c) : {};
    return { sub: ch.sub, shown: m && +m[1], of: m && +m[2], makes, enough: !!m && makes >= +m[4], q, same: !!m && +m[1] === q.here && makes === q.present && +m[2] === q.living && +m[4] === q.need && (makes >= +m[4]) === q.quorum };
  };
  const out = (id) => { v.away[id] = { nx: hx + 1, ny: hy, purpose: 'forage', sinceDay: s.day, sincePart: 1, duration: 9 }; G.npcSetNode(id, hx + 1, hy); };
  let cur = null;
  const cases = [
    ['most are home', null, true],
    ['one of them hurt in bed, the accused out', () => { v.health[ids[5]] = 10; out(accused); }, true],
    ['only the accused makes the half', () => { const need = Math.floor((ids.length + 1) / 2) + 1; out(accused); for (const id of ids.slice().reverse()) if (![accused, target, ids[4]].includes(id) && G.mootForecast(cur).present > need) out(id); }, true],
    ['most are out', () => { for (const id of ids) if (id !== ids[4] && id !== target) out(id); }, false],
  ];
  for (const [name, change, binds] of cases) {
    cur = morning(); const r = press(cur, change);
    T.ok(name + ': the number shown is the number counted', r.same, JSON.stringify(r));
    T.ok(name + ': it says whether it can bind, and lets you call it', r.enough === binds && r.q && r.q.present > 0, JSON.stringify(r));
  }
  { const real = G.mootHolds; G.mootHolds = () => false;
    const r = press(morning()); G.mootHolds = real;
    T.ok('control: if they may leave after the call, it says more than are counted', r.makes > r.q.present, JSON.stringify(r)); }
  { const c = morning(); c.accused = [me]; c.playerRole = 'accused'; const hint = G.caseDossierActions(c).find(a => a.id === 'demandmoot').hint;
    G.demandMoot(c.id); const q = G.mootQuorum(c);
    T.ok('forcing your own moot says the same count', hint.includes(q.here + ' of ' + q.living + ' are here now, you included.'), hint + JSON.stringify(q)); }
  { const c = morning(), tile = G.playerTile, inside = s.insideHaven; s.insideHaven = false; G.playerTile = () => ({ type: 'forest' });
    const n = G.mootCallNote(c.id); G.playerTile = tile; s.insideHaven = inside;
    T.ok('off Haven\'s ground it gives no number', !/\d/.test(n) && n.length > 0, n); }

  T.section('an accused who is out is said before you call');
  { const c = morning(), n = G.disp(accused); out(accused); v.away[accused].saidBack = s.day * 4 + 2;
    const note = G.mootCallNote(c.id), q0 = G.mootForecast(c);
    T.ok('by name, when they said they would be back, and what calling now means', note.includes(` ${n} is out, due back by dark. You haven't seen anyone tell them. Until somebody has, the moot waits. If they know, they're judged without being there. They still count, which makes ${q0.here + 1}. It takes `), note);
    T.ok('and they are not one of the others due back', !/more (is|are) due back/.test(note), note);
    said.length = 0; G.callMoot(c.id, me);
    T.ok('the count says so too', roll().includes(` ${n} is out: judged without being there, and still counted.`) && !roll().includes('Missing'), roll()); }
  { const c = morning(); const few = () => / With fewer it settles nothing, and comes up again in a few days\. The moot takes /.test(G.mootCallNote(c.id));
    T.ok('with enough there it does not talk of too few', !few(), G.mootCallNote(c.id));
    for (const id of ids.slice(2)) out(id);
    T.ok('too few, it says the case comes up again', few(), G.mootCallNote(c.id));
    G.callMoot(c.id, me); if (c.trial && c.trial.awaitingPlayerVote) G.castPlayerVote(c.id, true);
    T.ok('and it does: it settles nothing', c.status === 'advisory', c.status);
    const day = s.day; s.day = c.advisoryDay + 3; G.mootAdvisoryTick(); s.day = day;
    T.ok('and three days on it is open again', c.status === 'open', c.status); }
  { const c = morning(), n0 = G.mootForecast(c).present, i = v.roster.indexOf(accused); v.roster.splice(i, 1); const q = G.mootForecast(c); v.roster.splice(i, 0, accused);
    T.ok('an accused who has left Haven for good does not count', q.present === n0 - 1 && !q.accusedOut.length, JSON.stringify([n0, q])); }
  { const c = morning(), n = G.disp(accused); v.health[accused] = 10; const note = G.mootCallNote(c.id);
    T.ok('hurt in bed is not out', note.includes(` ${n} is too hurt to come. Call it now`), note); }
  { const c = morning(); T.ok('an accused who is home is not mentioned', !/judged without/.test(G.mootCallNote(c.id)));
    out(accused); const real = G.nameKnown; G.nameKnown = () => false; const note = G.mootCallNote(c.id); G.nameKnown = real;
    T.ok('one whose name you don\'t have is called what you would call them', note.includes(` ${G.personDescriptor(accused)} is out. You haven't seen anyone tell them. Until somebody has, the moot waits. If they know, they're judged`), note); }

  T.section('what the choice says it is about, and what it costs');
  { const c = morning(), n = G.disp(target), t0 = s.dayTicks, note = G.mootCallNote(c.id);
    T.ok('it says the time and the work before the press', note.endsWith(' The moot takes ' + G.timeWords(48) + ', and whoever sits gives up that work.'), note);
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
