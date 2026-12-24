// test-far-days: every neighbour lives its days while Haven is away, and
// Haven only knows what it has seen, heard or been told (w10, the lead
// 2026-12-24).
//
// Before: villageAgency lived only villages Haven had never approached
// (liveUnvisitedDays). A visited village's food moved only when the player
// came near it (catchUpSim), so between visits its stores stood still: its
// famine could neither start nor end, and its hungry kept walking to Haven
// on a famine long over. Now game.js liveFarDays lives a visited village by
// the same simVillageDay, on its own ground, one day at a time, on the
// village.day watermark catchUpSim uses.
//
// 1. A visited village lives each day while the player is away: after ten
//    days its watermark is today, by exactly the seeded simVillageDay.
//    Control: the village the player joined is left to tickJoinedVillage.
// 2. A long absence: on bare ground a visited village left 60 days falls
//    into famine (news of it is queued), and on good ground it recovers
//    (news of that is queued too).
// 3. "If you don't know, it doesn't show": the fire line and the aid list
//    say "Starving" only once the news is delivered, a visit shows it, or
//    one of its people says so in an application; news of the end clears
//    it. Control: the live famine flag is set the whole time.
// 4. An old save lives its missed days once: liveFarDays catches up 60 days,
//    then catchUpSim (a visit) finds nothing left, the land's watermark does
//    not move back, and a second call lives nothing.
// 5. Quiet: living a visited village's days does not move the game's own
//    random stream.
//
// Run: node scripts/godpath/test-far-days.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-far-days');

(async () => {
  const G = await K.load({ seed: 7 });
  K.newRun(G);
  const S = G.state;
  const clone = o => JSON.parse(JSON.stringify(o));
  const ovs = (S.otherVillages || []).filter(o => o && o.id !== 'haven' && !o.extinct && (o.population | 0) > 0);
  T.ok('fixture: three or more neighbours', ovs.length >= 3, String(ovs.length));
  const [w, x, y] = ovs;
  for (const v of [w, x, y]) G.catchUpSim(v); // visited: the player has been to each fire
  T.ok('fixture: all three visited and known', [w, x, y].every(v => v.generated && G.knowsVillage(v)));

  T.section('1. a visited village lives while Haven is away');
  const p0 = clone(w);
  S.scholar.day += 10;
  G._vaSimInner(w);
  T.ok('ten days away: its watermark is today', w.day === S.scholar.day, w.day + ' / ' + S.scholar.day);
  // the first of those days by hand, with the same seeded stream
  const copy = clone(p0), mr = Math.random;
  let h = (((G.map && G.map.worldSeed) || 1) >>> 0) ^ 0x85ebca6b;
  for (const ch of String(copy.id) + ':' + copy.day) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  Math.random = G.mulberry32(h || 1);
  try { G.simVillageDay(copy); } finally { Math.random = mr; }
  const one = clone(p0); one.day = p0.day; S.otherVillages.push(one); one.id = p0.id;
  const sd = S.scholar.day; S.scholar.day = p0.day + 1; G.liveFarDays(one); S.scholar.day = sd;
  S.otherVillages.splice(S.otherVillages.indexOf(one), 1);
  T.ok('one day lived is exactly the seeded simVillageDay', one.day === copy.day && one.pantryKcal === copy.pantryKcal, one.pantryKcal + ' / ' + copy.pantryKcal);
  S.scholar.joinedVillage = x.id;
  x.day = S.scholar.day - 5;
  const nJ = G.liveFarDays(x);
  T.ok('control: the joined village is left to tickJoinedVillage', nJ === 0 && x.day === S.scholar.day - 5, nJ + ' / ' + x.day);
  delete S.scholar.joinedVillage;
  G.liveFarDays(x);

  T.section('2. a long absence: famine and recovery, each with its news');
  const flf = G.farLandFactor, turf = G.turfKcal;
  const rum = kind => (S.scholar.rumors || []).filter(r => r.type === 'village_event' && r.villageId === w.id && r.kind === kind);
  S.scholar.rumors = [];
  w.famine = null; w.pantryKcal = 4000;
  G.farLandFactor = () => 0; G.turfKcal = () => 0;
  let famineDay = null;
  for (let d = 0; d < 60; d++) { S.scholar.day += 1; G._vaSimInner(w); if (w.famine && famineDay == null) famineDay = S.scholar.day; }
  G.farLandFactor = flf; G.turfKcal = turf;
  T.ok('bare ground, 60 days away: they fall into famine', !!w.famine && famineDay != null, JSON.stringify({ famine: w.famine, famineDay, pk: w.pantryKcal }));
  T.ok('the famine is news, queued for Haven', rum('famine').length === 1, JSON.stringify(rum('famine')));

  T.section('3. Haven knows only what it has heard');
  const line = () => (G.havenFireLines({ news: [] }).villages || []).find(l => l.id === w.id) || null;
  const aid = () => (G.havenGatherings() || []).some(g => g.id === 'famine:' + w.id);
  let l = line();
  T.ok('before the news arrives: not "Starving" on the fire, no aid row', !G.knownFamine(w) && l && !l.famine && !l.want.some(q => q.text === 'Starving') && !aid(), JSON.stringify(l && l.want));
  T.ok('control: the village really is in famine', !!w.famine);
  for (const r of rum('famine')) r.deliverDay = S.scholar.day;
  G.deliverVillageRumors();
  l = line();
  T.ok('the news delivered: "Starving" on the fire, and the aid row', G.knownFamine(w) && l.want.some(q => q.text === 'Starving') && aid(), JSON.stringify(l && l.want));
  // recovery on good ground
  G.farLandFactor = () => 1; G.turfKcal = () => 1e6;
  for (let d = 0; d < 30 && w.famine; d++) { S.scholar.day += 1; G._vaSimInner(w); }
  G.farLandFactor = flf; G.turfKcal = turf;
  T.ok('good ground: they recover while Haven is away', !w.famine && w.pantryKcal > 6000, JSON.stringify({ famine: w.famine, pk: w.pantryKcal }));
  T.ok('the end of the famine is news, queued', rum('famine-ended').length === 1);
  T.ok('until it arrives, Haven still believes they starve', G.knownFamine(w));
  for (const r of rum('famine-ended')) r.deliverDay = S.scholar.day;
  for (let i = 0; i < 40 && rum('famine-ended').some(r => !r.delivered); i++) G.deliverVillageRumors(); // one rumor a day: others may go first
  T.ok('news of the end delivered: no longer "Starving"', !G.knownFamine(w) && !line().want.some(q => q.text === 'Starving'), JSON.stringify({ heard: w.heard, r: rum('famine-ended'), day: S.scholar.day }));
  // a visit shows the truth; an applicant's word tells it
  y.famine = { since: S.scholar.day, severity: 1 }; y.pantryKcal = 0; y.heard = null;
  T.ok('a village starving unheard of: not known', !G.knownFamine(y));
  G.catchUpSim(y);
  T.ok('a visit: Haven sees their famine for itself', G.knownFamine(y) && y.heard.how === 'visit', JSON.stringify(y.heard));
  y.heard = null;
  const m = G.mshipState(), face = (y.roster || []).find(p => p && p.alive !== false && (p.age | 0) >= 18);
  const rt = G.applicantResolveTick;
  G.applicantResolveTick = () => ({ ov: y, face, cause: 'famine' });
  m.applications = [];
  G.considerApplications();
  G.applicantResolveTick = rt;
  T.ok('an applicant fleeing hunger tells Haven their village starves', m.applications.length === 1 && G.knownFamine(y) && y.heard.how === 'word', JSON.stringify(y.heard));
  m.applications = [];

  T.section('4. an old save lives its missed days once');
  const z = x;
  z.day = S.scholar.day - 60;
  const regrow0 = S._landRegrowDay;
  const n60 = G.liveFarDays(z);
  T.ok('sixty missed days lived, watermark at today', n60 === 60 && z.day === S.scholar.day, n60 + ' / ' + z.day);
  const pk = z.pantryKcal, pop = z.population;
  G.catchUpSim(z);
  T.ok('then a visit finds nothing left to live', z.pantryKcal === pk && z.population === pop && z.day === S.scholar.day);
  T.ok('the land\'s watermark did not move back', (S._landRegrowDay || 0) >= (regrow0 || 0));
  T.ok('a second call lives nothing', G.liveFarDays(z) === 0);

  T.section('5. quiet');
  const before = clone(z); before.day = S.scholar.day - 3;
  const probe = G.mulberry32(4242), expect = [probe(), probe()];
  Math.random = G.mulberry32(4242);
  const first = Math.random();
  const q = clone(before); S.otherVillages.push(q); G.liveFarDays(q); S.otherVillages.splice(S.otherVillages.indexOf(q), 1);
  const second = Math.random();
  Math.random = mr;
  T.ok('living a visited village\'s days does not move the game\'s own stream', first === expect[0] && second === expect[1]);

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
