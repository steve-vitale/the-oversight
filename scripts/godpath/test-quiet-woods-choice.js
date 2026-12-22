'use strict';
// The quiet woods asks a real question (game.js evQuietWoods: "Investigate
// and the morning is gone ... Bar the door and you learn nothing. Your
// call."). The play loop offers its one choice through areaActions, the list
// its place and Haven screens and its bot read, while the event is open and
// the pack is still out there (w6 2026-12-18: it came 23 times and the play
// loop had no button for it). Not pressing it is barring the door.
// Prepared scene (labelled): a new run, the bearer at Haven, the event fired
// directly through its handler.
const K = require('./lib'), T = K.reporter('quiet woods choice');
(async () => {
  const G = await K.load({ seed: 20261218 });
  const LABEL = 'Investigate the quiet woods';
  const offered = () => (G.areaActions() || []).find(a => a.label === LABEL);
  const fresh = () => {
    K.newRun(G);
    const s = G.state.scholar;
    s.day = 16; s.health = 100; s.kcal = 2400; s.quietWoods = null;
    G.state.activeContest = null; G.pendingEncounter = false; G.pendingMonsterId = null;
    G.state.worldMonsters = [];
    G.map.px = G.state.village.px ?? 4; G.map.py = G.state.village.py ?? 4;
  };

  fresh();
  T.ok('before the event, nothing to investigate', !offered());

  G.evQuietWoods({ id: 'quiet_woods' });
  const pack = G.worldMonsters().filter(m => m.id === 'hushwolf').length;
  const a = offered();
  T.ok('the event fires: the pack is out there', pack > 0 && !!G.state.scholar.quietWoods, String(pack));
  T.ok('and the play loop offers its one choice where the bearer stands', !!a && a.cx === (G.state.scholar.mx ?? 4) && a.cy === (G.state.scholar.my ?? 4), JSON.stringify(a && { cx: a.cx, cy: a.cy }));

  const t0 = G.state.scholar.dayTicks, d0 = G.state.scholar.day;
  const r = G.areaDo(a.cx, a.cy, a.raw);
  const spent = (G.state.scholar.day - d0) * 512 + G.state.scholar.dayTicks - t0;
  T.ok('pressing it runs investigateQuietWoods and the day-part goes to the treeline', r && r.ok && r.ran === 'investigateQuietWoods' && spent >= 128, JSON.stringify(r) + ' ' + spent);
  T.ok('answered, the question is gone', !G.state.scholar.quietWoods && !offered());

  // The pack gone (killed or moved on): nothing left to track, no button.
  fresh();
  G.evQuietWoods({ id: 'quiet_woods' });
  G.state.worldMonsters = G.worldMonsters().filter(m => m.id !== 'hushwolf');
  T.ok('with the pack gone, the woods ask nothing', !offered() && !!G.state.scholar.quietWoods);

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
