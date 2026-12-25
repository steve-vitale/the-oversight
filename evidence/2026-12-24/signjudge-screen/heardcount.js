// heardcount.js <root> <seed> <policy> <days> -> @@JSON. Read-only. On a tree without the HEARD
// rule, how often a sign walk was aimed at, or judged by, a sign whose teller had not yet come
// home (and was not in the deciding party). "Told" is stamped the way the HEARD rule stamps it:
// at noting if the teller is at Haven, and whenever the teller comes home (expeditionReturn,
// the day-trip return in npcNodeTravel, the bearer's returnToVillage); a dead teller never tells.
const path = require('path');
const root = process.argv[2], seed = +process.argv[3], pol = process.argv[4], days = +(process.argv[5] || 120);
const { loadGame, setupGame, runDays, quietLog } = require(path.join(root, 'scripts/sim-harness'));
const policy = require(path.join(root, 'scripts/policies', pol))[pol];
(async () => {
  const { Game: G } = await loadGame({ seed, mode: 'heard', landing: 'varied' });
  const told = new Map(); // sign object -> bool
  const R = { reads: 0, aimed: 0, aimedUnheard: 0, readsWithUnheardAccount: 0, judgedWithUnheardAccount: 0, aimedUnheardDays: [], signs: 0, signsUntoldAtNote: 0, tellersDiedUntold: 0 };
  const v = () => G.state.village || {};
  const day = () => G.state.scholar.day | 0;
  const alive = id => { try { const p = G.vpOf(id); return !(p && p.dead); } catch (e) { return true; } };
  const home = t => {
    if (!t || !alive(t)) return false;
    if (t === G.villagerId) { try { return !!G.playerAtHaven(); } catch (e) { return false; } }
    if ((v().away || {})[t]) return false;
    try { const a = G.agencyState(); return !(a && a.exped && a.exped[t]); } catch (e) { return false; }
  };
  const sweep = () => { for (const sg of v().meetSigns || []) { if (!told.has(sg)) { told.set(sg, home(sg.source)); R.signs++; if (!told.get(sg)) R.signsUntoldAtNote++; } } };
  const tellHome = id => { for (const sg of v().meetSigns || []) if (sg.source === id && told.get(sg) === false && alive(id)) told.set(sg, true); };
  const wrap = (name, fn) => { const o = G[name]; if (typeof o !== 'function') return false; G[name] = function () { return fn.call(this, o, arguments); }; return true; };
  const stat = k => { try { return ((v().winPlanStats || {})[k]) | 0; } catch (e) { return 0; } };
  await quietLog(async () => {
    await setupGame(G);
    wrap('winPlanNoteSighting', function (o, a) { const r = o.apply(this, a); try { sweep(); } catch (e) { console.error('[heard] note', e.message); } return r; });
    wrap('expeditionReturn', function (o, a) { const r = o.apply(this, a); try { tellHome(a[0]); } catch (e) { console.error('[heard] ret', e.message); } return r; });
    wrap('returnToVillage', function (o, a) { const r = o.apply(this, a); try { tellHome(G.villagerId); } catch (e) { console.error('[heard] home', e.message); } return r; });
    wrap('npcNodeTravel', function (o, a) {
      const before = new Set(Object.keys(v().away || {}));
      const r = o.apply(this, a);
      try { const now = v().away || {}; for (const id of before) if (!now[id]) tellHome(id); } catch (e) { console.error('[heard] trav', e.message); }
      return r;
    });
    wrap('winPlanMeetAim', function (o, a) {
      sweep();
      const p0 = stat('meetSignJudgedPast'), q0 = stat('meetSignJudgedOff');
      const r = o.apply(this, a);
      try {
        const members = a[3] || [a[0]];
        const isDeed = members.some(id => { const pl = (v().winPlan || {})[id]; return pl && pl.w5seek && (pl.needWave | 0) === 5; });
        if (isDeed) {
          R.reads++;
          const heard = sg => told.get(sg) !== false || members.indexOf(sg.source) !== -1;
          const fresh = (v().meetSigns || []).filter(sg => sg && day() - sg.day <= 14);
          const unheardAcc = fresh.filter(sg => sg.seen && sg.seen.rounds > 0 && !heard(sg));
          if (unheardAcc.length) R.readsWithUnheardAccount++;
          if ((stat('meetSignJudgedPast') - p0) + (stat('meetSignJudgedOff') - q0) > 0 && unheardAcc.length) R.judgedWithUnheardAccount++;
          if (r && r.sign) { R.aimed++; if (!heard(r.sign)) { R.aimedUnheard++; R.aimedUnheardDays.push(day()); } }
        }
      } catch (e) { console.error('[heard] aim', e.message); }
      return r;
    });
    await runDays(G, policy, { days });
  });
  for (const [sg, t] of told) if (!t && !alive(sg.source)) R.tellersDiedUntold++;
  process.stdout.write('\n@@' + JSON.stringify(Object.assign({ root: path.basename(root), seed, policy: pol }, R)) + '\n');
})().catch(e => { console.error(e.stack); process.exit(1); });
