// Agent tool, read-only: Beast Calm lessons and depths; bearer evolution offers waiting at the end.
module.exports = function (G) {
  const D = { worked: { p: 0, v: 0 }, deep: {}, ripeEnd: [], heldEnd: { p: 0, v: 0 }, levelsEnd: [], errs: 0 };
  const t0 = G.tele;
  if (t0) G.tele = function (type, d) {
    try {
      if (d && d.ability === 'beast_calm') {
        if (type === 'gift_worked') D.worked[d.who === 'player' ? 'p' : 'v']++;
        if (/gift_deepened/.test(type)) D.deep[(d.who ? 'v' : 'p') + d.level] = (D.deep[(d.who ? 'v' : 'p') + d.level] || 0) + 1;
      }
    } catch (e) { D.errs++; }
    return t0.apply(this, arguments);
  };
  return { out() { try {
    const s = G.state.scholar || {}, v = G.state.village || {};
    D.ripeEnd = (G.evolutionsWaiting ? G.evolutionsWaiting() : []).map(r => (r.laneFamily || r.id));
    if (G.hasAbility && G.hasAbility('beast_calm')) D.heldEnd.p++;
    for (const vid of (v.roster || [])) if (vid !== G.villagerId && G.npcHasAbility && G.npcHasAbility(vid, 'beast_calm')) { D.heldEnd.v++; const r = ((v.npcGifts || {})[vid] || {}).beast_calm; D.levelsEnd.push(r ? r.level || 1 : 1); }
  } catch (e) { D.errs++; } return D; } };
};
