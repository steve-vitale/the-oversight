#!/usr/bin/env node
// Which evolutions can be offered at all, through the real routes (w13
// 2026-12-25). An evolution is offered when a SLOTTED gift reaches its third
// level: the bearer through gainAbilityXP -> stageEvolution (the choice), a
// resident through practiceGift -> giftTurns (theirs, chosen by evolutions.json
// leans). A skill-lane ability deepens its skill instead and offers nothing.
// Each evolution is driven through the real route from one gift of its
// family, for the bearer and for a resident; the ones no gift can reach are
// named below, so a change either way is seen.
'use strict';
const K = require('./godpath/lib.js');

// Reachable by nobody today (proved below): decided in OPEN-QUESTIONS.
const UNREACHABLE_TODAY = new Set(['system_social__puppet', 'system_social__beloved', 'fieldcraft__bloodline', 'fieldcraft__herd_dream', 'craft__smoke_prophet', 'craft__waste_not', 'exploration__path_lord', 'exploration__far_seer', 'investigation__mind_reader', 'investigation__cold_case']);

(async () => {
  const T = K.reporter('evolution-reach');
  const G = await K.load({ seed: 77641 });
  const evos = (G.data.evolutions && G.data.evolutions.evolutions) || [];
  const abilities = G.data.abilities || [];
  const slotted = abilities.filter(a => a && a.id && !G.isSkillLane(a.id));
  const sourcesOf = e => slotted.filter(a => G.evolutionFamilyFor(a.id) === e.family).map(a => a.id);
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
    rows.push({ id: e.id, family: e.family, bearer, resident, via, slottedSources: src.length, skillLaneSources: skillOnly(e) });
  }
  for (const r of rows) {
    const reach = r.bearer || r.resident;
    if (UNREACHABLE_TODAY.has(r.id)) T.ok(`${r.id} (${r.family}): no slotted gift reaches it, as named`, !reach, JSON.stringify(r));
    else T.ok(`${r.id} (${r.family}): offered to the bearer via ${r.via}${r.resident ? '; a resident\'s gift of that family turns (giftTurns chose one by leans)' : ''}`, reach, JSON.stringify(r));
  }
  console.log('\nunreachable: ' + JSON.stringify(rows.filter(r => !r.bearer && !r.resident)));
  console.log('bearer-only (no leans, a resident never takes it): ' + JSON.stringify(rows.filter(r => r.bearer && !r.resident).map(r => r.id)));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
