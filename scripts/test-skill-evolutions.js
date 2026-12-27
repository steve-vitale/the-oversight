#!/usr/bin/env node
// Skill-top evolutions, Herd Dream's cause and the lanes (w13 2026-12-26; the
// lead's rulings, agent decisions, on Steve's line "let's not confuse human
// skills and alien abilities").
//
// A human skill at its top opens its family's evolution, through the real
// routes: the bearer's learnSkill (game.js skillTopsOut), a villager's
// npcSkillUse (villager-magic.js npcSkillTopsOut). One evolution per family
// per person. Two to choose from: the sheet, in felt words. One left: it comes
// as a feeling. It adds its own modifiers and triggers, once. A villager
// chooses by leans. Herd Dream is the alien side, opened by beast_calm
// (alsoEvolves), fed by days really spent with a living herd. crowd_favorite
// follows its lane. Each claim has a control that lacks the cause.
'use strict';
const K = require('./godpath/lib.js');

// Magic gifts that still open a human evolution: care and combat, moved in
// their own branch (lead 2026-12-26). A ninth must fail this test.
const KNOWN_CROSS = ['iron_stomach', 'purify', 'battlefield_grace', 'adrenaline_surge', 'adrenaline_control', 'trade_of_blows', 'unbreakable', 'war_cry'];

(async () => {
  const T = K.reporter('skill-evolutions');
  const G = await K.load({ seed: 77641 });
  const S = globalThis.Scattering, Bus = S.triggers;
  const EVO = id => G.data.evolutions.evolutions.find(e => e.id === id);
  const fams = G.data.evolutions.families;
  let s, v;
  const fresh = () => { G.tbfight = null; G.over = false; K.newRun(G); s = G.state.scholar; v = G.state.village; };
  const said = fn => { const L = K.captureSays(G); try { fn(); } finally { L.restore(); } return L.slice(); };
  const dramas = fn => { const d = G.drama, out = []; G.drama = function (k) { out.push(k); try { return d.apply(this, arguments); } catch (e) { return null; } }; try { fn(); } finally { G.drama = d; } return out; };
  const nameless = (lines, ids) => lines.every(l => ids.every(id => l.indexOf(EVO(id).name) < 0) && !/\blevel\b|\d/.test(l));

  T.section('one evolution left: it simply comes, as a feeling');
  fresh();
  G.learnSkill('track_read', 2, 'test');
  const hs0 = G.modTarget('hunt.success', 0);
  let lines = said(() => G.learnSkill('track_read', 3, 'practice'));
  const bl = (s.skillEvolutions || []).find(r => r.laneFamily === 'fieldcraft');
  T.ok('the top of Reading Tracks turns into Bloodline, with no sheet', !!(bl && bl.evolution && bl.evolution.id === 'fieldcraft__bloodline') && !s.pendingEvolution, JSON.stringify(s.skillEvolutions));
  T.ok('...told as a feeling (its choiceText), no name, no level, no learning line beside it', lines.some(l => l.indexOf(EVO('fieldcraft__bloodline').choiceText) >= 0) && nameless(lines, ['fieldcraft__bloodline']) && !lines.some(l => /LEARNED/.test(l)), JSON.stringify(lines));
  T.ok('...adds its own hunt.success once, and nothing of its root again', Math.abs(G.modTarget('hunt.success', 0) - hs0 - 0.1) < 1e-9, G.modTarget('hunt.success', 0) - hs0);
  T.ok('...its triggers are the bearer\'s', Bus.entriesFor(G, Bus.holderOf(G, 'p'), 'onHit').some(e => e.id === 'fieldcraft__bloodline'));
  fresh();
  lines = said(() => G.learnSkill('track_read', 2, 'test'));
  T.ok('control: a skill short of its top turns into nothing and is learned out loud', !(s.skillEvolutions || []).length && lines.some(l => /LEARNED/.test(l)) && Math.abs(G.modTarget('hunt.success', 0) - hs0) < 1e-9);

  T.section('two to choose from: the sheet, in felt words');
  fresh();
  G.learnSkill('old_world_cache', 2, 'test');
  // the skill's own deepening (Eagle Eye at its level) is the skill's, not the evolution's
  const eagle = () => G.modTarget('ruin.find_mult', 1);
  lines = said(() => G.learnSkill('old_world_cache', 3, 'practice'));
  const rf0 = eagle();
  T.ok('the top of Old World Caches waits on a choice of the two exploration evolutions', s.pendingEvolution && JSON.stringify((s.evolutionChoices || []).map(c => c.id).sort()) === JSON.stringify(['exploration__far_seer', 'exploration__path_lord']), JSON.stringify(s.evolutionChoices));
  T.ok('...the moment is felt: no evolution named, no level, no number', nameless(lines, ['exploration__far_seer', 'exploration__path_lord']) && lines.length > 0, JSON.stringify(lines));
  T.ok('...and nothing changes before the choice', Math.abs(G.modTarget('ruin.find_mult', 1) - rf0) < 1e-9);
  G.chooseEvolution('defer');
  T.ok('"Not yet" keeps it waiting', G.evolutionsWaiting().some(a => a.laneFamily === 'exploration'));
  G.nextEvolution();
  lines = said(() => G.chooseEvolution('exploration__far_seer'));
  T.ok('choosing Far Seer: said in its felt words, its find added once', lines.some(l => l.indexOf(EVO('exploration__far_seer').choiceText) >= 0) && Math.abs(G.modTarget('ruin.find_mult', 1) - rf0 - 0.3) < 1e-9 && !s.pendingEvolution, G.modTarget('ruin.find_mult', 1) - rf0);
  lines = said(() => G.learnSkill('pathfinder', 3, 'practice'));
  T.ok('one per family: Pathfinder at its top after it opens nothing more', (s.skillEvolutions || []).filter(r => r.laneFamily === 'exploration').length === 1 && !s.pendingEvolution && lines.some(l => /LEARNED/.test(l)));

  T.section('only one loud moment on the day of an evolution');
  // a gift whose second depth changes what it does (a depth that changes nothing is never cheered)
  const grower = G.data.abilities.find(a => a.lane === 'magic' && G.giftDepthGives(a.id, 2)).id;
  const growRage = () => { K.giveAbility(G, grower, { force: true }); const rage = s.abilities.find(a => a.id === grower); const d = dramas(() => { for (let i = 0; i < 40 && rage.level < 2; i++) G.gainAbilityXP(grower, 1); }); return { level: rage.level, d }; };
  fresh();
  let d = dramas(() => G.learnSkill('track_read', 3, 'practice'));
  T.ok('the skill\'s top: no learning burst beside the evolution', !d.includes('skillGained'), d.join());
  let g = growRage();
  T.ok('a gift that grows by use the same day grows quietly', g.level >= 2 && !g.d.includes('levelUp'), g.level + ' ' + g.d.join());
  fresh(); s.day++;
  g = growRage();
  T.ok('control: with no evolution that day its growth is loud', g.level >= 2 && g.d.includes('levelUp'), g.level + ' ' + g.d.join());
  fresh();
  d = dramas(() => G.learnSkill('track_read', 2, 'test'));
  T.ok('control: a skill learned with no evolution keeps its burst', d.includes('skillGained'), d.join());

  T.section('a villager\'s skill at its top: theirs, by leans');
  fresh();
  const vid = v.roster.find(i => i !== G.villagerId);
  v.npcSkills = v.npcSkills || {}; v.npcSkills[vid] = (v.npcSkills[vid] || []).filter(x => x !== 'mediate').concat(['mediate']);
  const before = Bus.entriesFor(G, Bus.holderOf(G, vid), null).map(e => e.id);
  for (let i = 0; i < 40 && G.npcSkillLevel(vid, 'mediate') < 3; i++) { s.day++; G.npcSkillUse(vid, 'mediate', 1); }
  const vr = ((v.npcSkillEvo || {})[vid] || {}).social;
  const pick = G.leanPick(vid, ['social__kingmaker', 'social__confessor'].map(EVO), {});
  T.ok('Mediation at its top by use turns into the social evolution their leans choose', !!vr && vr.evo === pick.e.id && vr.from === 'mediate', JSON.stringify(vr));
  const m0 = (EVO(vr.evo).modifiers || [])[0];
  const base = m0.op === 'multiply' ? 1 : 0;
  T.ok(`...their magic carries its ${m0.target}`, Math.abs(G.magicTarget(vid, m0.target, base) - (m0.op === 'multiply' ? base * m0.value : base + m0.value)) < 1e-9, G.magicTarget(vid, m0.target, base));
  v.npcSkills[vid] = v.npcSkills[vid].filter(x => x !== 'track_read').concat(['track_read']);
  for (let i = 0; i < 40 && G.npcSkillLevel(vid, 'track_read') < 3; i++) { s.day++; G.npcSkillUse(vid, 'track_read', 1); }
  T.ok('...and their Reading Tracks at its top: Bloodline, its triggers theirs', ((v.npcSkillEvo[vid] || {}).fieldcraft || {}).evo === 'fieldcraft__bloodline' && Bus.entriesFor(G, Bus.holderOf(G, vid), 'onHit').some(e => e.id === 'fieldcraft__bloodline') && !before.includes('fieldcraft__bloodline'), JSON.stringify(v.npcSkillEvo[vid]));
  const other = v.roster.find(i => i !== G.villagerId && i !== vid);
  T.ok('control: a villager who did not get there holds none of it', !((v.npcSkillEvo || {})[other]) && Math.abs(G.magicTarget(other, m0.target, base) - base) < 1e-9);
  T.ok('control: the bearer holds none of it', !(s.skillEvolutions || []).length);

  T.section('the lanes: a human skill never opens an alien evolution');
  const laneAbs = G.data.abilities.filter(a => a.lane === 'skill');
  const skills = [...new Set(laneAbs.map(a => a.skillId || a.id))];
  const bad = [];
  for (const sid of skills) for (const { family } of G.skillEvoFamilies(sid)) if (fams[family].lane !== 'human' || G.data.evolutions.evolutions.some(e => e.family === family && e.lane !== 'human')) bad.push(sid + ':' + family);
  T.ok('every skill route leads to a human family, human evolutions only', !bad.length, bad.join());
  T.ok('control: Reading People also carries Open Book (system_social), and its route still leads only to investigation', laneAbs.some(a => a.id === 'open_book' && G.evolutionFamilyFor(a.id) === 'system_social') && JSON.stringify(G.skillEvoFamilies('read_people').map(x => x.family)) === '["investigation"]');
  const fam7 = new Set(skills.flatMap(sid => G.skillEvoFamilies(sid).map(x => x.family)));
  T.ok('all seven human families have a skill route', ['care', 'combat', 'craft', 'exploration', 'fieldcraft', 'investigation', 'social'].every(f => fam7.has(f)) && fam7.size === 7, [...fam7].join());

  T.section('the lanes: an alien gift never opens a human evolution (named exceptions)');
  const cross = [];
  for (const a of G.data.abilities.filter(x => x.lane === 'magic')) if (G.evolutionChoicesFor(a.id).some(e => e.lane === 'human')) cross.push(a.id);
  T.ok('the magic gifts that open a human evolution are exactly the 8 care and combat ones (their own branch)', JSON.stringify(cross.sort()) === JSON.stringify(KNOWN_CROSS.slice().sort()), cross.join());
  T.ok('crowd_favorite follows its lane: Beloved and Puppet, not Kingmaker or Confessor', JSON.stringify(G.evolutionChoicesFor('crowd_favorite').map(e => e.id).sort()) === JSON.stringify(['system_social__beloved', 'system_social__puppet']));
  T.ok('Kingmaker and Confessor are still reached from human social skills', ['silver_tongue', 'gossip_network', 'mediate'].every(sid => G.skillEvoFamilies(sid).some(x => x.family === 'social')));
  T.ok('bribe, sweetener and the_crowd_moves also open Puppet and Beloved', ['bribe', 'sweetener', 'the_crowd_moves'].every(id => ['system_social__puppet', 'system_social__beloved'].every(e => G.evolutionChoicesFor(id).some(c => c.id === e))));
  T.ok('control: a gift with no alsoEvolves opens only its family', G.evolutionChoicesFor('rage').every(e => e.family === G.evolutionFamilyFor('rage')));

  T.section('a saved run keeps what it holds');
  fresh();
  const km = EVO('social__kingmaker');
  K.giveAbility(G, 'crowd_favorite', { force: true });
  const cf = s.abilities.find(a => a.id === 'crowd_favorite');
  Object.assign(cf, { id: 'social__kingmaker', evolvedFrom: 'crowd_favorite', name: km.name, level: 3, evolution: { id: km.id, modifiers: JSON.parse(JSON.stringify(km.modifiers)), flags: [] } });
  G.syncEvolutionCopies();
  T.ok('Kingmaker through crowd_favorite stays Kingmaker, its root still held', cf.id === 'social__kingmaker' && !!G.hasAbility('crowd_favorite') && Math.abs(G.modTarget('trust.gain_mult', 1) - 1) > 1e-9, G.modTarget('trust.gain_mult', 1));

  T.section('Herd Dream: the alien side, fed by a real meeting');
  T.ok('Herd Dream is alien, in no human family, opened by beast_calm', EVO('fieldcraft__herd_dream').lane === 'alien' && fams[EVO('fieldcraft__herd_dream').family].lane === 'alien' && G.evolutionChoicesFor('beast_calm').some(e => e.id === 'fieldcraft__herd_dream') && !G.evolutionChoicesFor('bloodhound').some(e => e.id === 'fieldcraft__herd_dream'));
  T.ok('...its dawn has no draw in it', !JSON.stringify(EVO('fieldcraft__herd_dream').triggers).includes('chance'));
  fresh();
  const herd = G.data.animals.filter(a => a.herd).map(a => a.id);
  T.ok('herd animals are marked in animals.json', herd.length >= 5 && herd.includes('bison'), herd.join());
  // Lead 2026-12-26 (agent decision): pronghorn and warthog live in herds and sounders; wild boar stays unmarked for now.
  T.ok('pronghorn and warthog are herd animals; wild boar is not, yet', herd.includes('pronghorn') && herd.includes('warthog') && !herd.includes('wild_boar'));
  const faunaIds = new Set((G.data.regions || []).flatMap(r => [].concat(((r.fauna || {}).animals) || [], ((r.fauna || {}).add) || [])));
  const herdNowhere = herd.filter(id => !faunaIds.has(id));
  T.ok('every herd animal lives in some region\'s fauna, so somebody can meet it', faunaIds.size > 50 && !herdNowhere.length, herdNowhere.join());
  const t = G.playerTile(), bison = G.data.animals.find(a => a.id === 'bison');
  t.type = bison.biomes[0]; t.wildlife = { bison: 4 }; s.animal = null;
  const R = Math.random; Math.random = () => 0.1; try { G.checkAnimals(); } finally { Math.random = R; }
  T.ok('a bison on your own ground: you were with a herd today', s.animal && s.animal.id === 'bison' && G.herdMetOn('p', s.day));
  fresh();
  const t2 = G.playerTile(), lone = G.data.animals.find(a => !a.herd && (a.biomes || []).length && !(a.waterAffinity) && a.behavior === 'skittish');
  t2.type = lone.biomes[0]; t2.wildlife = { [lone.id]: 4 }; s.animal = null;
  Math.random = () => 0.1; try { G.checkAnimals(); } finally { Math.random = R; }
  T.ok(`control: a ${lone.id} is no herd`, s.animal && s.animal.id === lone.id && !G.herdMetOn('p', s.day), s.animal && s.animal.id);
  T.ok('control: a tile where one was once seen is not a meeting', !G.noteHerdMet('p', 'no_such_animal') && !G.herdMetOn('p', s.day));
  // a villager's own hunt
  // a roster with someone able to take a herd animal (most villagers cannot)
  let hunter = null, prey = null;
  for (let tries = 0; tries < 12 && !prey; tries++) {
    fresh();
    for (const i of v.roster.filter(x => x !== G.villagerId)) { const fit = G.huntFit(i), a = G.data.animals.find(q => q.herd && fit(q)); if (a) { hunter = i; prey = a; break; } }
  }
  let met = null;
  if (prey) {
    const px = 4, py = 4;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const tt = G.tileAt(px + dx, py + dy); if (tt && tt.type !== 'haven') tt.wildlife = { [prey.id]: 6 }; }
    const got = G.takeGameNear(hunter, px, py, 'hunt', 3, 0.5, 1);
    met = { faced: got.faced, met: G.herdMetOn(hunter, s.day), bearer: G.herdMetOn('p', s.day) };
  }
  T.ok(`a villager who hunts ${prey && prey.id} met a herd that day; the bearer at home did not`, !!(met && met.faced.includes(prey.id) && met.met && !met.bearer), JSON.stringify(met));
  T.ok('a villager holder dreams on their own meeting', (() => {
    fresh(); const who = v.roster.find(i => i !== G.villagerId);
    v.npcAbilities = v.npcAbilities || {}; v.npcAbilities[who] = ['beast_calm'];
    v.npcGifts = v.npcGifts || {}; v.npcGifts[who] = { beast_calm: { level: 3, xp: 0, evo: 'fieldcraft__herd_dream' } };
    const k = EVO('fieldcraft__herd_dream').triggers[0].do[0].kcal;
    G.state.herdMet = { p: s.day - 1 }; let pk = G.pantryKcal(); G.trig('onDayTick', { day: s.day, listeners: [who] });
    const haven = G.pantryKcal() - pk;
    G.state.herdMet = { [who]: s.day - 1 }; pk = G.pantryKcal(); G.trig('onDayTick', { day: s.day + 0, listeners: [who] });
    return haven === 0 && G.pantryKcal() - pk === k;
  })());

  T.section('a villager\'s skill turned: seen to have changed');
  // giftTurnsSeen's skill branch: what the bearer sees in a villager whose
  // skill turned at its top (evolutions.json felt), told once.
  const seenLines = (fn) => said(fn).filter(l => /\S/.test(String(l)));
  const feltOf = (vid) => { const r = Object.values(((v.npcSkillEvo || {})[vid]) || {})[0]; const e = r && G.data.evolutions.evolutions.find(x => x.id === r.evo); return e && e.felt ? e.felt.split('{name}').map(x => x.trim()).filter(Boolean) : null; };
  const saysFelt = (lines, parts) => !!parts && lines.some(l => parts.every(p => String(l).includes(p)));
  fresh();
  const stHome = v.roster.find(i => i !== G.villagerId), stAway = v.roster.find(i => i !== G.villagerId && i !== stHome);
  const atH = G.playerAtHaven;
  G.playerAtHaven = () => true;
  const homeSaid = seenLines(() => G.npcSkillTopsOut(stHome, 'mediate'));
  const homeFelt = feltOf(stHome);
  T.ok('a villager whose skill turns with the bearer at Haven is seen to have changed', !!homeFelt && saysFelt(homeSaid, homeFelt), JSON.stringify(homeSaid));
  G.playerAtHaven = () => false;
  const awaySaid = seenLines(() => G.npcSkillTopsOut(stAway, 'mediate'));
  const awayFelt = feltOf(stAway);
  T.ok('control: away from Haven nobody sees it happen', !!awayFelt && !saysFelt(awaySaid, awayFelt) && Object.values(v.npcSkillEvo[stAway])[0].untold === 1, JSON.stringify(awaySaid));
  G.playerAtHaven = atH;
  const laterSaid = seenLines(() => G.giftTurnsSeen(stAway));
  T.ok('...back with them, the change is seen', saysFelt(laterSaid, awayFelt), JSON.stringify(laterSaid));
  const againSaid = seenLines(() => G.giftTurnsSeen(stAway));
  T.ok('...once', !saysFelt(againSaid, awayFelt));
  const plain = v.roster.find(i => i !== G.villagerId && i !== stHome && i !== stAway);
  T.ok('control: someone whose skill has not turned shows no change', !plain || !seenLines(() => G.giftTurnsSeen(plain)).length);

  T.section('beast calm learns from the herd');
  // Lead 2026-12-26: a day a Beast Calm holder meets a herd counts as use,
  // one lesson a day like every gift's work; the bearer and a villager alike.
  const bcRec = who => (((v.npcGifts || {})[who] || {}).beast_calm) || null;
  const bcMine = () => s.abilities.find(a => a && (a.id === 'beast_calm' || a.evolvedFrom === 'beast_calm'));
  fresh();
  const bcWho = v.roster.find(i => i !== G.villagerId), bcNot = v.roster.find(i => i !== G.villagerId && i !== bcWho);
  v.npcAbilities = v.npcAbilities || {}; v.npcAbilities[bcWho] = ['beast_calm']; if (bcNot) v.npcAbilities[bcNot] = [];
  K.giveAbility(G, 'beast_calm', { force: true });
  const herdId = G.data.animals.find(a => a.herd).id, loneId = G.data.animals.find(a => !a.herd).id;
  const bcV0 = (bcRec(bcWho) || { xp: 0 }).xp || 0, bcP0 = bcMine().xp || 0, bcL0 = bcMine().level;
  G.noteHerdMet(bcWho, loneId); G.noteHerdMet('p', loneId);
  T.ok('control: meeting a lone animal teaches nothing', ((bcRec(bcWho) || { xp: 0 }).xp || 0) === bcV0 && (bcMine().xp || 0) === bcP0);
  G.noteHerdMet(bcWho, herdId); G.noteHerdMet('p', herdId);
  const bcV1 = (bcRec(bcWho) || { xp: 0 }).xp || 0, bcP1 = bcMine().xp || 0;
  T.ok('a villager holder meeting a herd: one lesson', bcV1 - bcV0 === 1, `${bcV0} -> ${bcV1}`);
  T.ok('the bearer meeting a herd: the same one lesson', bcP1 - bcP0 === 1 && bcMine().level === bcL0, `${bcP0} -> ${bcP1}`);
  G.noteHerdMet(bcWho, herdId); G.noteHerdMet('p', herdId);
  T.ok('a second herd the same day teaches nothing more', ((bcRec(bcWho) || {}).xp || 0) === bcV1 && (bcMine().xp || 0) === bcP1);
  if (bcNot) { G.noteHerdMet(bcNot, herdId); T.ok('control: someone without Beast Calm learns nothing from a herd', !bcRec(bcNot)); }
  // eighteen days with a herd take a villager's Beast Calm to its bottom, and it turns
  for (let i = 0; i < 24 && !(bcRec(bcWho) || {}).evo; i++) { s.day++; G.noteHerdMet(bcWho, herdId); }
  const bcEnd = bcRec(bcWho) || {};
  T.ok('days with a herd take a villager\'s Beast Calm to its bottom, and it turns', bcEnd.level === 3 && !!bcEnd.evo && G.evolutionChoicesFor('beast_calm').some(e => e.id === bcEnd.evo), JSON.stringify(bcEnd));

  T.section('words');
  const sp = EVO('craft__smoke_prophet');
  T.ok('Smoke Prophet is a skilled smoker\'s sureness: no obeying smoke, no "never fails"', !/obey|never fails|collaborator/i.test([sp.choiceText, sp.flavor, sp.verb].join(' ')) && /fuel runs out/.test(sp.verb));
  T.ok('Bloodline\'s flavor reads as skill', !/begging|follows you/i.test(EVO('fieldcraft__bloodline').flavor));
  const noFelt = G.data.evolutions.evolutions.filter(e => (fams[e.family] || {}).lane === 'human' && !(e.felt && e.said && e.leans)).map(e => e.id);
  T.ok('every human evolution has felt words and leans for a villager', !noFelt.length, noFelt.join());
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
