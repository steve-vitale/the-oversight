// Follow-up observer (agent measurement tool, read-only): evolutions taken by
// family and route, human evolutions held per person, Herd Dream and pair
// trigger fires, fear_aura's opening hesitate and fight length, fear_aura with
// method_madness held together. Reads say/tele as they pass; draws nothing,
// says nothing, sets nothing the game reads.
module.exports = function (G) {
  const D = { evolved: [], trig: {}, fights: [], fearLines: 0, errs: 0, days: 0, end: null };
  const famOf = id => { const e = ((G.data.evolutions || {}).evolutions || []).find(x => x.id === id); return e ? e.family : '?'; };
  const laneOf = id => { const e = ((G.data.evolutions || {}).evolutions || []).find(x => x.id === id); return e ? e.lane : '?'; };
  const day = () => ((G.state || {}).scholar || {}).day || 0;
  let cur = null;
  const poll = () => {
    const f = G.tbfight;
    if (f && f !== (cur && cur.f)) { if (cur) close(); cur = { f, day: day(), monster: f.monsterId || (f.mdef && f.mdef.id) || null, maxRound: 0, fear: 0, holders: 0 }; }
    if (cur) { cur.maxRound = Math.max(cur.maxRound, cur.f.round || 0); if (cur.f.over || G.tbfight !== cur.f) close(); }
  };
  const close = () => { if (!cur) return; D.fights.push({ day: cur.day, rounds: cur.maxRound, fear: cur.fear, won: !!(cur.f.won || (cur.f.result === 'win')) }); cur = null; };
  const say0 = G.say;
  G.say = function (m) {
    try { poll(); if (/It hesitates\. \(fear_aura\)/.test(String(m))) { D.fearLines++; if (cur) cur.fear++; } } catch (e) { D.errs++; }
    return say0.apply(this, arguments);
  };
  const tele0 = G.tele;
  if (tele0) G.tele = function (type, data) {
    try {
      if (type === 'ability_evolved' && data) D.evolved.push({ day: day(), to: data.to, from: data.from, who: data.who === 'player' ? 'p' : 'v', route: data.route || 'gift', fam: famOf(data.to), lane: laneOf(data.to) });
      if (type === 'trigger' && data && data.id) D.trig[data.id] = (D.trig[data.id] || 0) + 1;
    } catch (e) { D.errs++; }
    return tele0.apply(this, arguments);
  };
  const held = () => {
    const s = G.state.scholar || {}, v = G.state.village || {}, out = { p: [], v: {} };
    for (const a of (s.abilities || []).concat(s.backgroundAbilities || [], s.skillEvolutions || [])) if (a && a.evolution) out.p.push(a.evolution.id);
    for (const vid of Object.keys(v.npcGifts || {})) for (const id of Object.keys(v.npcGifts[vid] || {})) { const r = v.npcGifts[vid][id]; if (r && r.evo) (out.v[vid] = out.v[vid] || []).push(r.evo); }
    for (const vid of Object.keys(v.npcSkillEvo || {})) for (const f of Object.keys(v.npcSkillEvo[vid] || {})) (out.v[vid] = out.v[vid] || []).push(v.npcSkillEvo[vid][f].evo);
    const has = (vid, id) => vid === 'p' ? !!(G.hasAbility && G.hasAbility(id)) : !!(G.npcHasAbility && G.npcHasAbility(vid, id));
    const people = ['p'].concat((v.roster || []).filter(x => x !== G.villagerId));
    out.fearMadness = people.filter(w => has(w, 'fear_aura') && (w === 'p' ? out.p : (out.v[w] || [])).includes('system_strange__method_madness')).length;
    out.fearHolders = people.filter(w => has(w, 'fear_aura')).length;
    // skills at their top, by person (bearer: the Codex; a villager: npcSkillLevel)
    out.tops = {};
    const sk = ((G.state.codex || {}).skills) || {};
    for (const sid of Object.keys(sk)) if ((sk[sid].level || 0) >= 3) (out.tops[sid] = out.tops[sid] || []).push('p');
    for (const vid of people.filter(w => w !== 'p')) for (const sid of ((v.npcSkills || {})[vid] || [])) if (G.npcSkillLevel && G.npcSkillLevel(vid, sid) >= 3) (out.tops[sid] = out.tops[sid] || []).push(vid);
    return out;
  };
  return {
    dayEnd() { try { D.days++; poll(); D.end = held(); } catch (e) { D.errs++; } },
    out() { try { close(); D.end = held(); D.lanes = {}; for (const k of ['p']) D.lanes.p = D.end.p.map(laneOf); } catch (e) { D.errs++; } return D; },
  };
};
