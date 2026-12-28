#!/usr/bin/env node
// The play-loop bot (ledger C1): a sim player that chooses only what the play
// loop's screens offer, through the same engine calls they make. Steve
// 2026-12-15: "Thresholds need to be determined by good simulation. Have you
// ported over all our simulation work? Don't let that go to waste."
// Proves on the real engine:
// - the policy reaches the game only through its SURFACE, and every name on
//   it is a real Game function;
// - the classic cell buttons run the same dispatch (app.js doContextAction
//   -> Game.areaDo), so the bot plays what a player presses;
// - over 12 days it sets out every day, works places, brings hauls to the
//   counter at home, and goes to the fire, with no errors;
// - a bearer moved onto the end of a journey (a flee home) has walked it,
//   never "lost" (the softlock the first sim found, seed 42);
// - a bearer on unknown ground with no known way home still gets a way home;
// - a wild fight is fought through the fight's choices (fightInPlace), a
//   Haven fight by the classic grid's handlers.
// Usage: node scripts/test-playloop-policy.js [seed]
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const { loadGame, setupGame, quietLog, runDays } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
const { playloop, playloopSummary, SURFACE } = require(path.join(ROOT, 'scripts', 'policies', 'playloop.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('ok - ' + name); }
  else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); }
}

(async () => {
  const seed = Number(process.argv[2]) || 7;

  // 1. The surface.
  const src = fs.readFileSync(path.join(ROOT, 'scripts', 'policies', 'playloop.js'), 'utf8').replace(/\r\n/g, '\n');
  const sStart = src.indexOf('function surface(Game) {');
  const sEnd = src.indexOf('\n}\n', sStart);
  const outside = (src.slice(0, sStart) + src.slice(sEnd)).replace(/\/\/.*$/gm, '');
  const reach = [...outside.matchAll(/\bGame\.(\w+)/g)].map(m => m[1]);
  ok('the policy reaches Game only through its surface', sStart > 0 && sEnd > sStart && reach.length === 0, reach.join(', '));

  const { Game } = await loadGame({ seed });
  await quietLog(() => setupGame(Game, 'Columbus, Ohio'));
  const missing = SURFACE.filter(k => typeof Game[k] !== 'function');
  ok('every surface name is a real Game function', !missing.length, missing.join(', '));
  const app = fs.readFileSync(path.join(ROOT, 'src', 'js', 'app.js'), 'utf8');
  const dca = app.slice(app.indexOf('function doContextAction('), app.indexOf('// GARDEN TAP'));
  ok('the classic cell buttons run the same dispatch (Game.areaDo)', /Game\.areaDo\(cx, cy, label, extra\)/.test(dca) && !/Game\.huntAnimal|Game\.cellInteract|Game\.fish\(/.test(dca));

  // 2. Twelve days of play.
  await runDays(Game, playloop, { days: 12 });
  const c = playloopSummary(playloop.lastCtx);
  const errs = (playloop.lastCtx && playloop.lastCtx.plErrors) || [];
  ok('it sets out (or stays) every day', (c.plJourneys || 0) + (c.plStayed || 0) >= 10, JSON.stringify(c));
  ok('it works the places it goes', (c.plActions || 0) > 0 || (c.plLandmarks || 0) > 0, JSON.stringify(c));
  ok('hauls are processed at the counter at home', (c.plCounter || 0) > 0, JSON.stringify(c));
  // A press that does nothing ("Nothing to test there") is not processing:
  // most presses must change the counter or the pantry.
  ok('counter presses change the counter or the pantry', (c.plCounterChanged || 0) >= Math.ceil((c.plCounter || 0) / 2), JSON.stringify({ presses: c.plCounter, changed: c.plCounterChanged }));
  // A blocked choice shows its reason but cannot be pressed: a bot that
  // pressed one left a carcass to spoil (C14 sweep, 2026-12-15).
  ok('it never presses a blocked counter choice', !(c.plCounterBlocked > 0), JSON.stringify({ blocked: c.plCounterBlocked, clean: c.plCounter_clean, askclean: c.plCounter_askclean }));
  ok('it goes to the fire', (c.plFires || 0) >= 8, JSON.stringify(c));
  // Everyone at Haven: the evening's conversations (capable's held talk,
  // talkAtHaven). Without them villagers-own-paths fell 0.74 to 0.57 on
  // seeds 9101-9108 (evidence/2026-12-16/playloop-goals).
  ok('it talks with people at Haven', (c.plTalks || 0) > 0, JSON.stringify({ talks: c.plTalks }));
  // plTalks also counts talk on the People row, so it stayed above zero with
  // the evening's conversations taken out (mutant playloop-bot-never-talks).
  // capConvos is bumped by those conversations alone.
  const evening = (playloop.lastCtx || {}).capConvos || 0;
  ok('it holds the evening\'s conversations', evening > 0, JSON.stringify({ evening, talks: c.plTalks }));
  // Everyone at Haven: the duties (staffHaven). Without them the village
  // stood on chores and starved (evidence/2026-12-16/playloop-staffing).
  ok('it staffs Haven\'s duties (a fisher or a cook)', (c.plStaffed || 0) > 0, JSON.stringify({ staffed: c.plStaffed, cook: c.cookStaffed, fish: c.fishStaffed }));
  // ... through the people card's "Ask for help" (askThroughCard), never the
  // engine directly: every staffed fisher or cook was an accepted ask.
  ok('every duty it staffs is an ask on the person\'s card', (c.plStaffAskOk || 0) >= (c.plStaffed || 0) && (c.plStaffAskOk || 0) > 0, JSON.stringify({ asks: c.plStaffAsk, yes: c.plStaffAskOk, staffed: c.plStaffed }));
  // Hurt at dawn: a player rests at Haven unless the pantry is empty (w6,
  // 2026-12-17: a guide walked out at 20 HP on day 7 died). Through the
  // dawn screen's Health and pantry, nothing else.
  {
    const D = require(path.join(ROOT, 'scripts', 'policies', 'playloop.js')).dawn;
    const saved = process.env.PL_REST_HP; delete process.env.PL_REST_HP;
    let stayed = 0; const cx = { counts: {} };
    const fakeP = { status: () => ({ health: 15, pantryDays: 3 }), journeyStay: () => { stayed++; } };
    D.dayOut(fakeP, cx);
    ok('hurt at dawn with food at home, it rests at Haven', stayed === 1 && D.restAtDawn(fakeP, { health: 15, pantryDays: 3 }), JSON.stringify({ stayed }));
    ok('hurt at dawn with an empty pantry, it still goes out', !D.restAtDawn(fakeP, { health: 15, pantryDays: 0.4 }));
    ok('whole at dawn, it goes out', !D.restAtDawn(fakeP, { health: 100, pantryDays: 3 }));
    if (saved != null) process.env.PL_REST_HP = saved;
  }
  // Watched with the way out blocked (C10 round 5): the bot takes the
  // place's own move (cover first) and walks on, instead of ending its turn
  // in the monster's sight for the harness's waits. Staged surface: the
  // first step is refused as watched; the standoff offers back and cover.
  {
    const Dy = require(path.join(ROOT, 'scripts', 'policies', 'playloop.js')).day;
    let walks = 0, watched = 0; const moved = [];
    const sc = { day: 3, health: 90, hydration: 100 };
    const fakeP = {
      over: () => false, inCombat: () => false, part: () => 0,
      st: () => ({ scholar: sc, journey: { kind: 'forage', at: walks ? 9 : 0, path: [{ x: 1, y: 1 }] }, village: {} }),
      heldHereActions: () => [],
      standoffRead: () => (watched === 1 ? { aware: 'watching', shown: true, moves: [{ id: 'back' }, { id: 'cover' }] } : null),
      standoffMove: (id) => { moved.push(id); watched = 2; return { ok: true, stop: 'done' }; },
      journeyWalk: () => { walks++; if (!watched) { watched = 1; return { stop: 'interrupted', interrupted: 'watched' }; } return { stop: 'home' }; },
      areaActions: () => [], status: () => ({}), counterOptions: () => null, placeSkillActions: () => [], equipment: () => null,
    };
    const cx = { plToday: { kind: 'forage', target: { x: 1, y: 1 }, worked: true } };
    let err = null;
    try { Dy.continueDay(fakeP, cx); } catch (e) { err = e.message; }
    ok('watched with no way out, it takes cover and walks on (no wait in its sight)', !err && moved[0] === 'cover' && walks >= 2 && (cx.plGetAway_cover || 0) === 1 && !cx.plWatchedStuck, JSON.stringify({ err, moved, walks, away: cx.plGetAway, stuck: cx.plWatchedStuck }));
  }
  // Scouting with a reason (C10 round 5): the next stop is scouted when it
  // is the day's own end, or the dawn showed held ground on the way; any
  // other unknown step is walked (no coin flip). Staged surface: the place
  // offers only "Scout the next stop".
  {
    const Hd = require(path.join(ROOT, 'scripts', 'policies', 'playloop.js')).held;
    const run = (today) => {
      const acts = [];
      const fakeP = {
        heldHereActions: () => [{ held: 'scout', id: 'scout', x: 2, y: 1, ok: true }],
        st: () => ({ scholar: { day: 4, health: 90 } }),
        heldAct: (h, id) => { acts.push(id); return { ok: true, state: 'open' }; },
      };
      const cx = { plToday: today };
      Hd.handleHeld(fakeP, cx);
      return { acts, cx };
    };
    const plain = run({ kind: 'forage', target: { x: 5, y: 5 } });
    const end = run({ kind: 'forage', target: { x: 2, y: 1 } });
    const sign = run({ kind: 'hunt', target: { x: 5, y: 5 }, heldSign: true });
    ok('an unknown step with no reason is walked, not scouted', plain.acts.length === 0 && plain.cx.plHeldScoutPassed === 1, JSON.stringify(plain));
    ok('the day\'s own unknown end is scouted', end.acts[0] === 'scout' && end.cx.plHeldScouts === 1, JSON.stringify(end));
    ok('held ground on the dawn route: the next step is scouted', sign.acts[0] === 'scout' && sign.cx.plHeldScouts === 1, JSON.stringify(sign));
  }
  // After a fight on a day out the bot takes its turn up to three times a
  // part (a second fight on the same walk no longer leaves it beside the
  // foe for the harness's wait), and no more (a flight takes no time).
  {
    const Dy = require(path.join(ROOT, 'scripts', 'policies', 'playloop.js')).day;
    let calls = 0, part = 1;
    const fakeP = {
      over: () => false, part: () => part,
      inCombat: () => (calls++ % 2 === 1), // afterFight sees it over; the turn walks into the next fight
      st: () => ({ scholar: { day: 6 } }),
    };
    const cx = { plToday: { kind: 'hunt', target: { x: 1, y: 1 } } };
    for (let i = 0; i < 6; i++) { calls = 0; Dy.afterFight(fakeP, cx); }
    const inPart = cx.plAfterFightTurns;
    part = 2; calls = 0; Dy.afterFight(fakeP, cx);
    ok('after a fight the bot takes its turn up to three times a part', inPart === 3 && cx.plAfterFightTurns === 4, JSON.stringify({ inPart, all: cx.plAfterFightTurns }));
  }
  ok('no policy errors', !errs.length, errs.slice(0, 3).join(' | '));
  ok('never lost on the way home', !(c.plInt_lost > 0), JSON.stringify(c));

  // 3. Moved onto the end of a journey: walked, not lost. (Same game: two
  // harnesses never share a process.)
  const G2 = Game;
  if (G2.over || G2.inCombat()) ok('journey checks (skipped: the run ended in a fight or a death)', true);
  else {
    if (G2.state.journey) G2.journeyEnd();
    const k = G2.journeyKinds().find(x => x.plans.some(p => p.path.length >= 1));
    const p = k.plans.find(pp => pp.path.length >= 1);
    G2.journeyStart(p);
    await quietLog(() => G2.journeyLeg());
    if (!G2.inCombat() && !G2.playerMonster()) {
      G2.journeyHeadHome();
      const j = G2.state.journey;
      const end = j.path[j.path.length - 1];
      G2.map.px = end.x; G2.map.py = end.y; // the flee carried you home
      const r = await quietLog(() => G2.journeyLeg());
      ok('a bearer moved onto the journey\'s end has walked it', r.ok && r.done, JSON.stringify(r));
      G2.journeyEnd();
    } else ok('a bearer moved onto the journey\'s end has walked it (skipped: the first leg met trouble)', true);

    // 3b. Carried back off the route after its end was found blocked (a
    // creek seen from the step before, then a flee back; seed 7 day 4 on
    // the merged tree, 2026-12-18): re-aimed toward the blockage, never
    // "lost" while standing on known ground.
    {
      if (G2.state.journey) G2.journeyEnd();
      G2.map.px = G2.state.village.px ?? 4; G2.map.py = G2.state.village.py ?? 4;
      const kk = G2.journeyKinds().find(x => x.plans.some(q => q.path.length >= 2));
      const pp = kk && kk.plans.find(q => q.path.length >= 2);
      if (pp) {
        G2.journeyStart(pp);
        const end = pp.path[pp.path.length - 1];
        if (G2.markSeen) G2.markSeen(end.x, end.y, 'shared', 'test');
        const tb = G2.travelBlockage;
        G2.travelBlockage = function (x, y) { if (x === end.x && y === end.y) return { kind: 'blockage', blockType: 'creek', x, y }; return tb.apply(this, arguments); };
        G2.state.journey.at = 1; // walked the first step, then carried back to the start
        let r = null;
        try { r = await quietLog(() => G2.journeyLeg()); } finally { G2.travelBlockage = tb; }
        ok('carried back off the route with its end found blocked: re-aimed, not lost', !!r && r.interrupted !== 'lost', JSON.stringify({ r, kind: kk.id, path: pp.path }));
        G2.journeyEnd();
      } else ok('carried back off the route with its end found blocked (skipped: no two-step plan)', true);
    }

    // 4. No known way home: a blind way home, not none.
    const h = { x: G2.state.village.px ?? 4, y: G2.state.village.py ?? 4 };
    let far = null;
    for (let y = 0; y < G2.map.tiles.length && !far; y++) for (let x = 0; x < G2.map.tiles[y].length; x++) {
      const t = G2.tileAt(x, y);
      if (t && !t.revealed && !(G2.mapSeen && G2.mapSeen(x, y)) && Math.abs(x - h.x) + Math.abs(y - h.y) >= 3) { far = { x, y }; break; }
    }
    if (far) {
      G2.map.px = far.x; G2.map.py = far.y;
      const hp = G2.journeyHomePlan();
      ok('on unknown ground with no known way, there is still a way home', !!hp && hp.path.length >= 1 && hp.path[hp.path.length - 1].x === h.x && hp.path[hp.path.length - 1].y === h.y, JSON.stringify(hp && hp.path));
    } else ok('on unknown ground with no known way, there is still a way home (skipped: no fog this far)', true);
  }

  // 5. Fights: away from Haven, through the fight's choices only (the place
  // scene's buttons, Game.fightInPlace); at Haven too (a raid,
  // C11 2026-12-27: was the classic grid's handlers; design change on purpose). Last: the fixture starts a fresh run.
  {
    const F = require(path.join(ROOT, 'scripts', 'lib', 'fight-fixture.js'));
    const { driveFights } = require(path.join(ROOT, 'scripts', 'sim-harness.js'));
    const res = [];
    await quietLog(async () => {
      F.meet(Game, 'gallowdeer', { i: 0, known: true, kit: { weapon: 'hunting_spear' } });
      const f0 = Game.tbfight, ctx = { notes: [] };
      const inPlace = Game.fightInPlace();
      let g = 0;
      while (Game.tbfight === f0 && !f0.over && !Game.over && g++ < 40) driveFights(Game, playloop, ctx);
      res.push(['a wild fight is fought through the fight\'s choices to its end', inPlace && (ctx.plChoicePresses || 0) > 0 && (f0.over || Game.over) && !ctx._cap, JSON.stringify({ inPlace, presses: ctx.plChoicePresses, over: f0.over, cap: !!ctx._cap })]);
      // A fight's end on a day out: the bot takes its turn there (the place
      // screen is back; nothing passes time until a press), before the
      // harness waits for the part beside whatever it fled or held off.
      F.meet(Game, 'gallowdeer', { i: 0, known: true, kit: { weapon: 'hunting_spear' } });
      const kd = (Game.journeyKinds() || []).find(x => x.plans.length);
      if (kd) Game.journeyStart(kd.plans[0]);
      const f2 = Game.tbfight, ctx2 = { notes: [], plToday: kd ? { kind: kd.id, target: kd.plans[0].target } : null };
      let g2 = 0;
      while (Game.tbfight === f2 && !f2.over && !Game.over && g2++ < 40) driveFights(Game, playloop, ctx2);
      const pressed = (ctx2.plHome || 0) + (ctx2.plActions || 0) + (ctx2.plMonsterLeft || 0) + (ctx2.plLandmarks || 0);
      res.push(['after a fight on a day out the bot takes its turn before time passes', !!kd && !!Game.state.journey === false && (f2.over || Game.over) && (ctx2.plAfterFightTurns || 0) >= 1 && pressed > 0, JSON.stringify({ kd: kd && kd.id, over: f2.over, after: ctx2.plAfterFightTurns, pressed })]);
      F.meet(Game, 'gallowdeer', { i: 0, known: true, kit: { weapon: 'hunting_spear' } });
      Game.map.px = Game.state.village.px ?? 4; Game.map.py = Game.state.village.py ?? 4;
      const f1 = Game.tbfight, ctx1 = { notes: [] };
      const home = Game.fightInPlace();
      driveFights(Game, playloop, ctx1);
      res.push(['a fight at Haven is fought through the fight\'s choices too', home && (ctx1.plChoicePresses || 0) > 0 && !ctx1._cap, JSON.stringify({ home, presses: ctx1.plChoicePresses, cap: !!ctx1._cap })]);
      if (Game.tbfight === f1 && !f1.over) Game.tbEnd('fled');
    });
    for (const r of res) ok(...r);
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
