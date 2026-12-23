'use strict';
// test-field-quiet-abilities.js: abilities a villager used off-screen that
// nothing recorded, and two whose press rule kept them from helping
// (fieldFights.js ffFired; godpath.js fieldAct). Real field fights, the same
// blows with and without the ability.
const K = require('./lib'), T = K.reporter('field-quiet-abilities');
(async () => {
  const G = await K.load({ seed: 7 });
  K.newRun(G);
  const v = G.state.village, id = v.roster.find(x => x !== G.villagerId && !(G.vpOf(x) || {}).dead);
  const md = G.data.monsters.find(m => m.id === 'hushwolf');
  let tele = []; const eff = G.villagerAbilityEffect;
  G.villagerAbilityEffect = function (w, a, d) { tele.push([w, a, d]); return eff.apply(this, arguments); };
  function fights(ab, n) {
    const out = { died: 0, killed: 0, hp: 0, pressed: 0, rec: 0 };
    for (let i = 0; i < n; i++) {
      let a = (i * 7919 + 13) >>> 0;
      const rng = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      const mr = Math.random; Math.random = rng;
      v.npcAbilities = { [id]: ab ? [ab] : [] }; v.npcSynergies = {}; v.health = { [id]: 100 }; v.godpathSurvival = {};
      v.pantry = [{ name: 'Stores', units: 100, kcalEach: 500, safe: true, spoilDay: 9999 }];
      G.npcNeeds(id).hunger = 30; const p = G.vpOf(id); p.dead = false; p.items = ['hunting_spear']; if (!v.roster.includes(id)) v.roster.push(id);
      tele = [];
      let r; try { r = G.fieldFight(id, md, { hp: 58, maxHp: 58 }, { rng }); } finally { Math.random = mr; }
      if (r.outcome === 'vKill') out.killed++; if (!(r.vHpLeft > 0)) out.died++; out.hp += Math.max(0, r.vHpLeft || 0);
      if ((r.ffFired || []).includes(ab)) out.pressed++;
      if (tele.some(t => t[0] === id && t[1] === ab)) out.rec++;
      if (/\(Gravity Well\)|\(Retribution\)/.test((r.log || []).join('\n'))) out.pressed++;
    }
    return out;
  }
  const N = 30, none = fights(null, N);
  T.ok('fixture: a hard fight, won and lost', none.died > 3 && none.killed > 3, JSON.stringify(none));
  T.section('what was used off-screen is on record');
  for (const ab of ['unbreakable', 'freeze_tag']) { const r = fights(ab, N); T.ok(`${ab}: every fight it was used in says so`, r.pressed > 0 && r.rec === r.pressed, JSON.stringify(r)); }
  T.ok('control: nothing held, nothing on record', none.rec === 0);
  T.section('a pull breaks up a losing fight by itself');
  const g = fights('gravity_well', N);
  T.ok('gravity_well is used without a loaded strike to set up', g.pressed > N / 2, JSON.stringify(g));
  T.ok('...and it changes who walks away', g.died < none.died && g.killed > none.killed, JSON.stringify({ g, none }));
  T.section('retribution waits until it is worth the turn');
  const r = fights('retribution', N);
  T.ok('it is used, and holding it no longer costs lives', r.pressed > 0 && r.died <= none.died, JSON.stringify({ r, none }));
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
