// Herd-met days per person (agent measurement tool, read-only): a day a person was
// really with a living herd animal. Bearer: the animal on their own tile (scholar.animal),
// read whenever the game says something and at day end. Resident: their own hunt's
// faced animals (takeGameNear). Nothing drawn, said or set.
module.exports = function (G) {
  const HERD = new Set(['javelina','roosevelt_elk','bison','red_deer','capybara','collared_peccary','dorcas_gazelle','african_buffalo','nilgai','chital','white_tailed_deer','sika_deer']);
  const D = { p: {}, v: {}, partyWith: {}, errs: 0, days: 0, kinds: {}, pk: {}, at: {} };
  const day = () => (G.state.scholar || {}).day || 0;
  const mark = (b, who, id) => { const k = String(day()); (b[who] = b[who] || {})[k] = 1; D.kinds[id] = (D.kinds[id] || 0) + 1; };
  const poll = () => { try { const a = (G.state.scholar || {}).animal; if (a && HERD.has(a.id)) { mark(D.p, 'p', a.id); (D.pk[a.id] = D.pk[a.id] || {})[String(day())] = 1; try { const s = G.state.scholar, m = G.map || {}, hx = (G.state.village || {}).hx; const k = String(day()); if (!D.at[k]) D.at[k] = { id: a.id, tile: [m.px, m.py], cell: [a.mx, a.my], haven: G.playerAtHaven ? !!G.playerAtHaven() : null, tileType: (G.playerTile && G.playerTile() || {}).type, edge: a.mx <= 0 || a.my <= 0 || a.mx >= 8 || a.my >= 8 }; } catch (e) { D.errs++; } for (const vid of (G.partyMembers ? G.partyMembers() : [])) mark(D.partyWith, vid, a.id); } } catch (e) { D.errs++; } };
  const say0 = G.say;
  G.say = function () { poll(); return say0.apply(this, arguments); };
  const tg = G.takeGameNear;
  if (tg) G.takeGameNear = function (vid) { const r = tg.apply(this, arguments); try { for (const id of [...((r && r.faced) || []), ...((r && r.ids) || [])]) if (HERD.has(id)) mark(D.v, vid, id); } catch (e) { D.errs++; } return r; };
  return { dayEnd() { D.days++; poll(); }, out() { return D; } };
};
