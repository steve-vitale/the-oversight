'use strict';
// test-finite-followers.js: followers called into a fight are real beings
// out of a following of a set size, and the fallen do not come again
// (finite-followers 2026-12-31).
//
// Seed 11's 60-day winseek run met the Influencer walled in by trees, out of
// everyone's reach. It called a fan every other turn for as long as it stood,
// and every fan struck down was another +20 style and Strength: an endless
// well of kills. The Influencer's following is four (sigW4.js maxF, and the
// villager fight's count, sigW4FieldMonster: four, less the ones killed).
// The ad break has one sponsor-creature; the union rep one picket.
// All of them go through one rule, Game.tbFollowerCalled.
//   --control-endless   tbFollowerCalled always says yes (the old spawners)
//   --control-newsponsor a fresh sponsor rides in with every ad again
// Each control must fail.
const K = require('./godpath/lib');
const on = k => process.argv.includes('--control-' + k);
const T = K.reporter('finite-followers' + (process.argv.some(a => /^--control-/.test(a)) ? ' (control)' : ''));

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  if (on('endless')) G.tbFollowerCalled = () => true;
  let said = []; const say = G.say; G.say = function (t) { said.push(String(t)); return say.apply(this, arguments); };
  const HB = globalThis.MonsterBehaviorHooks;
  const meet = (id) => {
    K.newRun(G, 'Columbus, Ohio'); let at = null;
    G.map.tiles.forEach((r, y) => r.forEach((t, x) => { if (!at && !['haven', 'ruin'].includes(t.type) && Math.abs(x - 4) + Math.abs(y - 4) > 2) at = [x, y]; }));
    [G.map.px, G.map.py] = at; G.state.village.party = []; G.state.scholar.insideHaven = false; G.state.scholar.inventory = []; G.state.scholar.day = 40;
    for (const r of G.genDetail(...at)) r.fill('grass');
    G.startCombat(id); const f = G.tbfight, p = G.tbFighter('p'), m = f.fighters.find(q => q.kind === 'monster');
    f.fighters = f.fighters.filter(q => q === p || q === m); f.order = f.order.filter(k => k === p.key || k === m.key); f.terraform = {};
    p.hp = p.maxHp = 1e5; G.state.scholar.health = 1e5; m.hp = m.maxHp = 1e5; m.telegraph = null; m.approach = null; said = [];
    return { f, p, m };
  };

  T.section('the Influencer, walled in, calls four fans and no more');
  {
    const S = meet('influencer'); G.state.systemArrived = true;
    // Walled in: trees all round it, as on seed 11's grove tile.
    const d = G.genDetail(G.map.px, G.map.py); S.m.mx = 2; S.m.my = 1; S.p.mx = 7; S.p.my = 7;
    for (let y = 0; y <= 4; y++) for (let x = 0; x <= 5; x++) if (x === 0 || x === 5 || y === 4 || y === 0) d[y][x] = 'tree';
    let came = new Set(), killed = 0;
    for (let turn = 0; turn < 60 && !S.f.over; turn++) {
      HB.sigInfluencer(G, S.m);
      for (const q of S.f.fighters) if (q.fanOf) came.add(q.key);
      // You strike down every fan that stands (the fan farm).
      for (const q of S.f.fighters.slice()) if (q.fanOf && q.alive && !q.fled) { G.tbDamage(q.key, 500, 'you', 'p'); killed++; }
      S.f.round++;
    }
    T.ok('over sixty of its turns, four fans come in all', came.size === 4, came.size);
    T.ok('and all four were struck down, none returning', killed === 4, killed);
    T.ok('its following is spent: it stands with no followers', S.m.sigInfl.followers === 0 && (S.m.followingCalled || {}).fans === 4, JSON.stringify([S.m.sigInfl, S.m.followingCalled]));
    said = []; HB.sigInfluencer(G, S.m); HB.sigInfluencer(G, S.m);
    T.ok('and it says no new follower crawls out of the light', !said.some(t => /new follower crawls out/.test(t)) && said.some(t => /sharpened by 0 followers/.test(t)), said.join(' | ').slice(0, 300));
  }

  T.section('fans stolen by out-entertaining are gone from its following too');
  {
    const S = meet('influencer'); G.state.systemArrived = true;
    HB.sigInfluencer(G, S.m); HB.sigInfluencer(G, S.m); HB.sigInfluencer(G, S.m); // two came
    const turn = G.tbIsPlayerTurn, after = G.tbAfterPlayerAction; G.tbIsPlayerTurn = () => true; G.tbAfterPlayerAction = () => {};
    S.p.acted = false; S.p.moveLeft = 3; const r0 = Math.random; Math.random = () => 0.99; // steal as many as stand
    try { G.tbInflOutentertain(); } finally { Math.random = r0; G.tbIsPlayerTurn = turn; G.tbAfterPlayerAction = after; }
    let came = new Set(); for (let t = 0; t < 30; t++) { HB.sigInfluencer(G, S.m); for (const q of S.f.fighters) if (q.fanOf) came.add(q.key); }
    T.ok('two stolen, then only two more come: four in all', came.size === 4 && S.f.fighters.filter(q => q.fanOf && q.fled).length === 2, came.size);
  }

  T.section('the ad break has one sponsor: it rides back in until struck down');
  {
    if (on('newsponsor')) {
      // The old rule: each ad a new sponsor-creature, whatever became of the last.
      G.tbFollowerCalled = () => true;
    }
    const S = meet('ad_break');
    const sponsors = () => S.f.fighters.filter(q => q.mdef && q.mdef.id === 'ad_sponsor');
    const runAd = (hit) => { // turns until an ad starts, then through it
      let started = false;
      for (let t = 0; t < 30; t++) {
        HB.adBreak(G, S.m);
        if (S.m.adActive) { started = true; if (hit) hit(); }
        else if (started) return true;
      }
      return started;
    };
    if (on('newsponsor')) S.m.adSponsorLast = null;
    runAd();
    const first = sponsors();
    T.ok('the first ad brings a sponsor-creature, which rides away at its end', first.length === 1 && first[0].fled && first[0].alive, JSON.stringify(first.map(q => [q.key, q.alive, q.fled])));
    first[0].hp = 25; // wounded in the first ad
    if (on('newsponsor')) S.m.adSponsorLast = null;
    let back = null;
    runAd(() => { back = back || sponsors().find(q => q.alive && !q.fled); });
    T.ok('the next ad brings the same one back, its wounds and all', sponsors().length === 1 && !!back && back.key === first[0].key && back.hp === 25, JSON.stringify(sponsors().map(q => [q.key, q.hp])));
    if (on('newsponsor')) S.m.adSponsorLast = null;
    runAd(() => { const s = sponsors().find(q => q.alive && !q.fled); if (s) G.tbDamage(s.key, 500, 'you', 'p'); });
    if (on('newsponsor')) S.m.adSponsorLast = null;
    said = []; runAd(); runAd();
    T.ok('struck down, it does not come again: the ads that follow run unsponsored', sponsors().length === 1 && !sponsors()[0].alive, JSON.stringify(sponsors().map(q => [q.key, q.alive])));
    T.ok('and the ad says no sponsor rides it, instead of telling you to kill one', said.some(t => /No sponsor rides this one/.test(t)) && !said.some(t => /Kill the sponsor-creature riding the glyph/.test(t)), said.filter(t => /AD BREAK/.test(t)).join(' | ').slice(0, 400));
  }

  T.section('the union rep calls one picket, by either road');
  {
    const S = meet('union_rep');
    const pickets = () => S.f.fighters.filter(q => q !== S.m && q.kind === 'monster');
    for (let t = 0; t < 4; t++) G.tbMonsterTactic(S.m, { f: S.p }, { tactic: 'summon', telegraph: "'WHO'S WITH ME?' Help is coming." }, null);
    T.ok('four calls to action bring one picket', pickets().length === 1, pickets().length);
    T.ok('and a call nobody answers says so', said.some(t => /Nobody is left to answer the call/.test(t)), said.join(' | ').slice(0, 300));
    G.tbDamage(pickets()[0].key, 500, 'you', 'p');
    S.m.urOrgTurns = 5; for (let t = 0; t < 4; t++) { S.m.telegraph = null; G.tbMonsterTurn(S.m); S.f.round++; }
    T.ok('the picket line, after it, brings nobody new', pickets().length === 1, pickets().map(q => q.name).join(','));
  }

  T.section('the rule itself');
  {
    const m = {};
    const a = [G.tbFollowerCalled(m, 'x', 2), G.tbFollowerCalled(m, 'x', 2), G.tbFollowerCalled(m, 'x', 2), G.tbFollowerCalled(m, 'y', 1)];
    T.ok('a following of two lets two come, then none; another pool is its own', a.join() === 'true,true,false,true', a.join());
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
