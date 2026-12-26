#!/usr/bin/env node
// test-reask-changed.js: after a no, a person asks to join again only when
// something in their own life has changed since they last asked (the lead,
// 2026-12-25, an agent decision; Steve: "Decisions, not chores."; the
// who-comes 16 had 39 asks again for the same reason, some a day later).
// On the real engine (membership.js considerApplications, applicantResolveTick,
// refuseApplication, applicationHeld, applicantLife, applicantChanges,
// applicantSinceWords, genApplicant):
// 1. turned away, still set on coming, nothing changed for them: no second
//    ask in 60 days, though Haven's roof and food turn over in a village that
//    never met Haven;
//    failing control: the old hold (the card's answers in the signature)
//    asks again on the same 60 days;
// 2. each kind of change brings one ask, and the card says what changed in
//    their words: their home's stores ran low, ran out; trouble at home; a
//    partner gone to Haven; a partner buried; one of their own newly at
//    Haven; Haven's food, Haven's roof, when their village met Haven;
// 3. Haven's food turning over in a village that never met Haven and has
//    nobody at Haven brings none;
// 4. an old save's refusal (no record of their life) takes the state when
//    first read as the last ask.
// Usage: node scripts/godpath/test-reask-changed.js [seed]
'use strict';
const K = require('./lib');

(async () => {
  const seed = Number(process.argv[2]) || 7;
  const T = K.reporter('reask-changed');
  const G = await K.load({ seed });
  await K.newRun(G);
  G.say = () => {};
  const S = G.state, m = G.mshipState();
  m.applications.length = 0;
  const ovs = (S.otherVillages || []).filter(o => o && !o.extinct);
  for (const ov of ovs) if (!Array.isArray(ov.roster) && G.genVillageRoster) G.genVillageRoster(ov);
  const ov = ovs.find(o => Array.isArray(o.roster) && o.roster.filter(p => p && p.alive !== false && (p.age | 0) >= 18).length >= 3);
  if (!ov) { T.ok('fixture: a village with three adults', false); return T.done(); }
  // PREPARED: Haven draws this village; its stores are fine and it is at peace.
  G.migrantDrawn = () => [{ id: ov.id, name: ov.name, weight: 1 }];
  ov.famine = false; ov.pantryKcal = (ov.population | 0) * 9000; ov.disarray = null; ov.crisis = null;
  const adults = ov.roster.filter(p => p && p.alive !== false && (p.age | 0) >= 18);
  const a = adults[0], b = adults[1];
  a.partner = null;
  for (const p of ov.roster) if (p) p.leaveResolve = 0;
  const v = S.village; v.cameFrom = v.cameFrom || {};
  const kc0 = G.villageKnowsHavenByContact, fs0 = G.foodSupports, gs0 = G.growthStatus;
  let knows = false, fed = false, room = false;
  G.villageKnowsHavenByContact = () => knows;
  G.foodSupports = function () { const r = fs0.apply(this, arguments); return Object.assign({}, r, { ok: fed }); };
  G.growthStatus = function () { const g = gs0.apply(this, arguments); return Object.assign({}, g, { room: room ? 3 : 0 }); };
  // a day: resolve stays high for a, nobody else is minded to go; any ask
  // by someone else is turned away. Returns a's application if they asked.
  const day = () => {
    S.scholar.day = (S.scholar.day | 0) + 1;
    a.leaveResolve = 1000;
    for (const p of ov.roster) if (p && p !== a) p.leaveResolve = 0;
    G.considerApplications();
    let mine = null;
    for (const x of m.applications.slice()) { if (x.faceId === a.id) mine = x; else G.refuseApplication(x.id); }
    return mine;
  };
  const refuseMine = x => { if (x) G.refuseApplication(x.id); };
  const asksIn = (n, each) => { let k = 0, first = null; for (let i = 0; i < n; i++) { if (each) each(i); const x = day(); if (x) { k++; first = first || x; refuseMine(x); } } return { k, first }; };

  T.section('1. nothing changed for them: no second ask in 60 days');
  const x0 = day();
  T.ok('fixture: they ask the first time', !!x0, JSON.stringify(m.applications.map(q => q.faceId)));
  refuseMine(x0);
  const flip = i => { if (i % 10 === 5) { room = !room; fed = !fed; } };
  const r1 = asksIn(60, flip);
  T.ok('turned away, still set on coming: no ask in 60 days while Haven\'s roof and food turn over unseen', r1.k === 0, r1.k);
  // failing control: the old hold compared the card's answers (applicationAsks)
  const held0 = G.applicationHeld;
  G.applicationHeld = function (app) { const ta = this.mshipState().turnedAway || {}; const asks = this.applicationAsks(app); const mine = app && app.faceId && ta['p:' + app.faceId]; const home = app && app.fromVillage && ta['v:' + app.fromVillage]; return !!((mine && mine.asks === asks) || (home && home.asks === asks)); };
  const rc = asksIn(60, flip);
  G.applicationHeld = held0;
  T.ok('failing control: the old hold (the card\'s answers) asks again on the same days', rc.k >= 1, rc.k);
  // settle: one more no under the new rule, so the record is today's
  fed = false; room = false;
  { const x = asksIn(3).first; void x; }

  T.section('2. each change in their life brings one ask, said on the card');
  const cases = [
    { k: 'home', name: 'ran low', why: /Since I last asked: The stores at .* down to the last of it/, make: () => { ov.pantryKcal = 1; }, undo: () => { ov.pantryKcal = (ov.population | 0) * 9000; } },
    { k: 'home', name: 'ran out', why: /Since I last asked: The stores at .* are gone/, make: () => { ov.famine = true; }, undo: () => { ov.famine = false; } },
    { k: 'trouble', name: 'trouble at home', why: /Since I last asked: .* burned what/, make: () => { ov.disarray = { until: (S.scholar.day | 0) + 40, by: null, day: S.scholar.day | 0 }; }, undo: () => { ov.disarray = null; } },
    { k: 'partner', name: 'partner at Haven', why: /Since I last asked: .* is with you\. I am coming to them/, make: () => { a.partner = b.id; const someone = (v.roster || []).find(id => id !== G.villagerId); ov.goneToHaven = Object.assign({}, ov.goneToHaven, { [b.id]: someone }); }, undo: () => { a.partner = null; delete ov.goneToHaven[b.id]; } },
    { k: 'bereaved', name: 'partner buried', why: /I buried/, make: () => { a.partner = b.id; b.alive = false; b.deathDay = ov.day | 0; }, undo: () => { a.partner = null; b.alive = true; delete b.deathDay; } },
    { k: 'word', name: 'one of theirs at Haven', why: /Since I last asked: .* with you\. They send word it is better/, make: () => { const someone = (v.roster || []).find(id => id !== G.villagerId && !v.cameFrom[id]); v.cameFrom[someone] = ov.id; }, undo: () => { for (const id in v.cameFrom) if (v.cameFrom[id] === ov.id) delete v.cameFrom[id]; } },
    { k: 'haven-food', name: 'Haven can feed', why: /can feed one more/, make: () => { knows = true; fed = true; }, undo: () => { fed = false; knows = false; } },
    { k: 'haven-room', name: 'Haven has a roof', why: /roof to spare/, make: () => { knows = true; room = true; }, undo: () => { room = false; knows = false; } },
  ];
  for (const c of cases) {
    const q0 = asksIn(5);
    c.make();
    const r = asksIn(10);
    const since = r.first && r.first.since || [];
    T.ok(`${c.k} (${c.name}): one ask in ten days, no more`, q0.k === 0 && r.k === 1, JSON.stringify({ before: q0.k, after: r.k }));
    T.ok(`${c.k}: the card says what changed, in their words`, !!r.first && since.includes(c.k) && c.why.test(r.first.reason || ''), r.first && (r.first.reason + ' | ' + since.join(',')));
    c.undo();
    asksIn(3);
  }

  T.section('3. Haven changed, but they would not know');
  knows = false; fed = false; asksIn(3);
  fed = true;
  const r3 = asksIn(10);
  T.ok('Haven can feed one more, their village never met Haven and has nobody there: no ask', r3.k === 0, r3.k);
  fed = false; asksIn(3);

  T.section('4. an old save');
  const ta = m.turnedAway['p:' + a.id];
  T.ok('fixture: a refusal is on record', !!(ta && ta.life));
  delete ta.life; delete (m.turnedAway['v:' + ov.id] || {}).life;
  const r4 = asksIn(10);
  T.ok('an old refusal with no life kept: the state when first read is the last ask (no ask)', r4.k === 0 && !!m.turnedAway['p:' + a.id].life, r4.k);
  ov.famine = true;
  const r5 = asksIn(10);
  T.ok('then their home starves: one ask', r5.k === 1, r5.k);
  ov.famine = false;
  G.villageKnowsHavenByContact = kc0; G.foodSupports = fs0; G.growthStatus = gs0;

  T.section('5. each change counts on its own, the reason unchanged');
  const base = { cause: 'partner', home: 0, trouble: '', partnerHere: true, partnerDead: false, ties: 0, knows: false, need: false, fed: false, room: false };
  const ch = (d, scope) => G.applicantChanges(base, Object.assign({}, base, d), scope || 'person');
  T.ok('nothing changed: nothing', ch({}).length === 0, ch({}));
  T.ok('home short: home', ch({ home: 1 }).includes('home'));
  T.ok('home in famine: home', ch({ home: 2 }).includes('home'));
  T.ok('home better: nothing', G.applicantChanges(Object.assign({}, base, { home: 2 }), base, 'person').length === 0);
  T.ok('a trouble appears: trouble', ch({ trouble: 'raid' }).includes('trouble'));
  T.ok('their partner buried: bereaved', ch({ partnerDead: true }).includes('bereaved'));
  T.ok('a partner newly at Haven: partner', G.applicantChanges(Object.assign({}, base, { partnerHere: false }), base, 'person').includes('partner'));
  T.ok('one of theirs newly at Haven: word', ch({ ties: 1 }).includes('word'));
  T.ok('Haven can feed them, their village met Haven: haven-food', ch({ fed: true, knows: true }).includes('haven-food'));
  T.ok('Haven can feed them, their village never met Haven, nobody there: nothing', ch({ fed: true }).length === 0);
  T.ok('Haven has a roof, their village met Haven: haven-room', ch({ room: true, knows: true }).includes('haven-room'));
  T.ok('someone else from the village with a trade Haven needs: need', ch({ need: true }, 'village').includes('need'));
  T.ok('someone else from the village: a partner is not theirs', ch({ partnerDead: true }, 'village').length === 0);
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
