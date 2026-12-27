#!/usr/bin/env node
// Which evolutions can be offered at all, through the real routes (w13
// 2026-12-25). An evolution is offered when a SLOTTED gift reaches its third
// level: the bearer through gainAbilityXP -> stageEvolution (the choice), a
// resident through practiceGift -> giftTurns (theirs, chosen by evolutions.json
// leans). A skill-lane ability deepens its skill; the skill at its top opens
// its human family's evolution (w13 2026-12-26: game.js skillTopsOut, the
// villager's npcSkillTopsOut). Each evolution is driven through the real
// routes, gift and skill, for the bearer and for a resident; the ones nothing
// can reach are named below, so a change either way is seen.
'use strict';
const K = require('./godpath/lib.js');

// Reachable by nobody (proved below). Empty since the skill route and
// alsoEvolves (2026-12-26); an evolution nothing reaches must be named here.
const UNREACHABLE_TODAY = new Set([]);
// Reached only through a skill at its top: no slotted gift opens them.
const SKILL_ONLY = new Set(['fieldcraft__bloodline', 'craft__smoke_prophet', 'craft__waste_not', 'exploration__path_lord', 'exploration__far_seer', 'investigation__mind_reader', 'investigation__cold_case']);

(async () => {
  const T = K.reporter('evolution-reach');
  const G = await K.load({ seed: 77641 });
  const evos = (G.data.evolutions && G.data.evolutions.evolutions) || [];
  const abilities = G.data.abilities || [];
  const slotted = abilities.filter(a => a && a.id && !G.isSkillLane(a.id));
  const sourcesOf = e => slotted.filter(a => G.evolutionChoicesFor(a.id).some(c => c.id === e.id)).map(a => a.id);
  const skillsOf = e => [...new Set(abilities.filter(a => a && a.id && G.isSkillLane(a.id)).map(a => a.skillId || a.id))].filter(sid => G.skillEvoFamilies(sid).some(x => x.family === e.family));
  // the bearer's skill to its top: offered (a sheet) or come (one left)
  const bearerSkill = (sid) => {
    K.newRun(G);
    const s = G.state.scholar;
    G.learnSkill(sid, 3, 'practice');
    return ((s.evolutionChoices || []).map(c => c.id)).concat((s.skillEvolutions || []).map(r => r.evolution && r.evolution.id).filter(Boolean));
  };
  // a villager's skill to its top by use
  const residentSkill = (sid) => {
    K.newRun(G);
    const v = G.state.village, s = G.state.scholar;
    const out = [];
    for (const vid of v.roster.filter(i => i !== G.villagerId)) {
      v.npcSkills = v.npcSkills || {}; v.npcSkills[vid] = (v.npcSkills[vid] || []).filter(x => x !== sid).concat([sid]);
      for (let i = 0; i < 40 && G.npcSkillLevel(vid, sid) < 3; i++) { s.day++; G.npcSkillUse(vid, sid, 1); }
      for (const r of Object.values(((v.npcSkillEvo || {})[vid]) || {})) out.push(r.evo);
    }
    return out;
  };
  const skillOnly = e => abilities.filter(a => a && a.id && G.isSkillLane(a.id) && G.evolutionFamilyFor(a.id) === e.family).map(a => a.id);

  const bearerOffer = (abId) => {
    K.newRun(G);
    K.giveAbility(G, abId, { force: true });
    const s = G.state.scholar;
    const ab = (s.abilities || []).concat(s.backgroundAbilities || []).find(a => a.id === abId);
    if (!ab) return null;
    for (let i = 0; i < 400 && ab.level < 3; i++) G.gainAbilityXP(abId, 5);
    return (s.evolutionChoices || []).map(c => c.id);
  };
  const residentTurn = (abId) => {
    K.newRun(G);
    const v = G.state.village, vid = v.roster.find(i => i !== G.villagerId);
    v.npcAbilities = v.npcAbilities || {}; v.npcAbilities[vid] = [abId];
    for (let i = 0; i < 400; i++) {
      const rec = ((v.npcGifts || {})[vid] || {})[abId];
      if (rec && (rec.evo || rec.level >= 3)) break;
      G.practiceGift(vid, abId, 5, 'strike');
    }
    const rec = ((v.npcGifts || {})[vid] || {})[abId] || {};
    return { level: rec.level || 0, evo: rec.evo || null };
  };

  const rows = [];
  T.section('each evolution, through the real offer route');
  for (const e of evos) {
    const src = sourcesOf(e);
    let bearer = false, resident = false, via = null;
    for (const id of src) {
      const offered = bearerOffer(id) || [];
      if (offered.includes(e.id)) { bearer = true; via = via || id; }
      if (e.leans && !resident) { const r = residentTurn(id); if (r.level >= 3 && r.evo && G.evolutionChoicesFor(id).some(c => c.id === r.evo) && G.evolutionChoicesFor(id).some(c => c.id === e.id)) resident = true; }
      if (bearer && (resident || !e.leans)) break;
    }
    let skillBearer = false, skillResident = false, skillVia = null;
    for (const sid of skillsOf(e)) {
      if (!skillBearer && bearerSkill(sid).includes(e.id)) { skillBearer = true; skillVia = sid; }
      if (!skillResident && residentSkill(sid).includes(e.id)) skillResident = true;
      if (skillBearer && skillResident) break;
    }
    rows.push({ id: e.id, family: e.family, bearer, resident, via, skillBearer, skillResident, skillVia, slottedSources: src.length, skillLaneSources: skillOnly(e) });
  }
  for (const r of rows) {
    const reach = r.bearer || r.resident || r.skillBearer || r.skillResident;
    if (UNREACHABLE_TODAY.has(r.id)) T.ok(`${r.id} (${r.family}): nothing reaches it, as named`, !reach, JSON.stringify(r));
    else if (SKILL_ONLY.has(r.id)) T.ok(`${r.id} (${r.family}): no slotted gift opens it; a skill at its top does (${r.skillVia}), for the bearer${r.skillResident ? ' and a villager' : ''}`, !r.bearer && !r.resident && r.skillBearer && r.skillResident, JSON.stringify(r));
    else T.ok(`${r.id} (${r.family}): offered to the bearer via ${r.via || r.skillVia}${r.resident ? '; a resident\'s gift of that family turns (giftTurns chose one by leans)' : ''}`, reach, JSON.stringify(r));
  }
  console.log('\nunreachable: ' + JSON.stringify(rows.filter(r => !r.bearer && !r.resident && !r.skillBearer && !r.skillResident)));
  console.log('bearer-only (no leans, a resident never takes it): ' + JSON.stringify(rows.filter(r => r.bearer && !r.resident).map(r => r.id)));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
