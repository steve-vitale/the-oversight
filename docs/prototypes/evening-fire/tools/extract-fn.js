// extractEvening(G): what the evening screens can show tonight, read through the engine's own functions. Pure reads.
function extractEvening(G) {
  const safe = (f, d) => { try { const r = f(); return r === undefined ? d : r; } catch (e) { return d; } };
  const strip = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const st = safe(() => G.status(), {});
  const ovs = (G.state.otherVillages || []).filter(v => v.id !== 'haven');
  const R = G.state.rivals || {};
  const day = (G.state.scholar || {}).day;
  const vname = id => { const v = ovs.find(x => x.id === id); return v ? v.name : id; };
  return {
    day, dayPart: G.dayPart, season: safe(() => G.season().id, null), seasonKnown: safe(() => G.placeKnown().season, 0),
    bearer: safe(() => G.displayName(G.villagerId), ''),
    status: { rosterCount: st.rosterCount, pantryDays: st.pantryDays, kcal: st.kcal, kcalCap: st.kcalCap, hydration: st.hydration, health: st.health },
    pantryKcal: safe(() => G.pantryKcal(), null), pantryCap: safe(() => (G.storageBuildOffer() || {}).capNow, null),
    storesDays: safe(() => G.havenStoresDays(), null), hearthCold: safe(() => !!((G.state.village || {}).hearth || {}).cold, false),
    asks: safe(() => G.havenAsks().map(a => ({ id: a.id, kind: a.kind, eyebrow: a.eyebrow, text: a.text, choices: a.choices.map(c => ({ id: c.id, label: c.label, sub: c.sub, ok: c.ok, why: c.why, risky: c.risky })) })), []),
    people: safe(() => G.havenPeople().map(p => ({ vid: p.vid, name: p.name, line: p.line, tone: p.tone, acts: (p.acts || []).map(a => ({ id: a.id, label: a.label, sub: a.sub, ok: a.ok, why: a.why, opts: (a.opts || []).map(o => ({ id: o.id, label: o.label, sub: o.sub, now: !!o.now, ok: o.ok })) })) })), []),
    gatherings: safe(() => G.havenGatherings().map(g => ({ id: g.id, group: g.group || 'fire', label: g.label, sub: g.sub, ok: g.ok, why: g.why })), []),
    counter: safe(() => { const c = G.counterOptions(); if (!c) return null; return { item: c.item ? (G.itemDisplayName ? G.itemDisplayName(c.item) : c.item.name) : null, clock: c.clock, more: c.more, full: c.full, options: (c.options || []).map(o => ({ verb: o.verb, label: o.label, detail: o.detail, blocked: o.blocked })), batch: (c.batch || []).map(o => ({ verb: o.verb, label: o.label, detail: o.detail })), putAway: c.putAway ? { verb: c.putAway.verb, label: c.putAway.label, detail: c.putAway.detail } : null, hands: c.hands ? { waiting: c.hands.waiting, names: c.hands.names } : null }; }, null),
    prepCount: safe(() => G.prepStash().length, 0),
    garden: safe(() => { const g = G.gardenChoices(); return g ? { raise: !!g.raise, head: g.status, say: g.outlook && g.outlook.say, choices: g.choices.filter(c => c.id !== 'inside').map(c => ({ id: c.id, label: c.label, ok: c.ok, note: [c.note, c.reason].filter(Boolean).join('. ') })) } : null; }, null),
    feed: safe(() => { const gt = G.feedGate ? G.feedGate() : null; const op = gt && gt.ok && G.feedOptions ? G.feedOptions() : []; return { ok: !!(gt && gt.ok), why: gt && gt.why, options: (op || []).slice(0, 8).map(o => ({ id: o.id, label: o.label || o.name, sub: o.sub || o.cost })) }; }, null),
    roads: safe(() => (G.villagerRoadsTonight ? G.villagerRoadsTonight() : []).map(r => ({ name: r.name, text: r.text })), []),
    skills: safe(() => (G.placeSkillActions ? G.placeSkillActions() : []).filter(a => a.available).map(a => ({ id: a.id, name: a.name, desc: String(a.desc || '').split(/(?<=[.!?])\s/)[0] })), []),
    areaActions: safe(() => G.areaActions().filter(a => !/^(Examine|Fight|Hunt|Stalk)$/.test(a.label)).map(a => a.label), []),
    self: {
      exile: safe(() => (G.exileSelfActions ? G.exileSelfActions() : []).map(a => ({ id: a.id, label: strip(a.label), hint: strip(a.hint), disabled: !!a.disabled })), []),
      caseFile: safe(() => !!(G.playerAccusedCase && G.playerAccusedCase() && !G.playerAccusedCase().trial), false),
      phoenix: safe(() => (G.phoenixLinkActions ? G.phoenixLinkActions() : []).map(a => ({ id: a.id, label: strip(a.label), hint: strip(a.hint) })), []),
      titan: safe(() => (G.titanSelfActions ? G.titanSelfActions() : []).map(a => ({ id: a.id, label: strip(a.label), hint: strip(a.hint) })), []),
    },
    trader: safe(() => { const rt = G.state.scholar.riverTrader; return rt && rt.day === day && !rt.greeted ? true : false; }, false),
    contest: safe(() => { const a = G.state.activeContest; if (!a || !a.phases || a.phase === 'done' || a.arenaSuspended) return null; const p = a.phases[a.phaseIdx || 0]; return p ? { kind: a.kind, title: a.title, text: p.text, choices: (p.choices || []).map(c => ({ label: c.label, sub: c.sub })) } : null; }, null),
    encounter: !!G.pendingEncounter, table: safe(() => !!G.tablePreview(), false),
    links: safe(() => G.villageLinks('haven').map(l => ({ id: l.id, kind: l.kind, status: l.status, primary: l.primary, subordinate: l.subordinate, trust: l.trust, tributeKcalPerWeek: l.tributeKcalPerWeek, tributeDue: l.subordinate === 'haven' && !(l.tributePaidWeek >= Math.floor(day / 7)), tended: l.tendedWeek >= Math.floor(day / 7), arrears: l.arrears || 0, aidDebtKcal: l.aidDebtKcal || 0, beats: ['pendingDemand', 'pendingDefense', 'pendingTradeCall', 'pendingCovenantCrisis', 'pendingRenegotiation'].filter(k => l[k]), other: l.subordinate === 'haven' ? l.primary : (l.subordinate || (G._linkOther ? G._linkOther(l, 'haven') : null)), age: day - (l.formedDay || l.day || day) })), []),
    villages: ovs.filter(v => safe(() => G.knowsVillage(v), false)).map(v => ({ id: v.id, name: v.name, opinion: Math.round(v.opinion || 0), mood: v.mood || 0, famine: !!v.famine, extinct: !!v.extinct, splinter: !!v.isSplinter, visited: !!v.generated, linked: safe(() => !!G.linkWith(v.id), false), allied: safe(() => !!(G.isAllied && G.isAllied('haven', v.id)), false), court: (R.courts || {})[v.id] ? { by: vname(R.courts[v.id].by), day: R.courts[v.id].day } : null })),
    unknownVillages: ovs.filter(v => !safe(() => G.knowsVillage(v), false)).length,
    courtWait: safe(() => ((G.data && G.data.rivals) || {}).courtWait, null),
    feuds: safe(() => (G.feudPairs ? G.feudPairs() : []).map(([a, b]) => [vname(a), vname(b)]), []),
    news: (G.log || []).slice(-30).map(e => strip((e && e.text) || e)),
  };
}
if (typeof module !== 'undefined') module.exports = { extractEvening };
