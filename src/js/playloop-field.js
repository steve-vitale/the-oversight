// @ontology
// system: playloopField
// description: The place scene's hunting, fishing and foraging choices
//   (fieldChoices.js), drawn into the play loop's place screen. Steve
//   2026-12-16: "I like the place scene, but we need to find a way to give
//   that scene the same amount of character and strategy as the old grid
//   fights have. Same for all content, hunting, fishing, foraging etc."
//   An animal on the place is drawn where it stands with what you can read
//   of it (how far, what it is doing, the wind if you know it matters); the
//   choices are the grid's moves, each saying what it does. DOM only: in
//   node it does nothing. The engine is fieldChoices.js.
// provides:
//   - Scattering.fieldView(journeyKind) -> {pill, hunt:[html], other:[html], drop:{label:true}, place:{dist,dx,hidden}|null}
//   - Scattering.fieldWire(root, act): presses run Game.fieldDo through the screen's act()
// rules:
//   - one_screen: rows use the place screen's own choice rows; the promise is the row's small line
//   - real_engine: a press is Game.fieldDo(id), nothing else
// consumes:
//   - Game.fieldRead, fieldChoices, fieldDo (fieldChoices.js)
(function () {
  'use strict';
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const S = globalThis.Scattering;
  if (!S) return;
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const cap = (s) => { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); };
  // The order a hunt's moves come in, by what the animal is doing.
  const HUNT_ORDER = {
    calm: ['strike', 'creep', 'downwind', 'cutoff', 'walk', 'hold', 'back'],
    watching: ['hold', 'calm', 'downwind', 'strike', 'back', 'creep', 'cutoff', 'walk'],
    seen: ['back', 'calm', 'hold', 'strike', 'downwind', 'cutoff', 'creep', 'walk'],
    running: ['chase', 'calm', 'strike', 'hold', 'back'],
    spent: ['strike', 'chase', 'walk', 'creep', 'hold'],
    hidden: ['hold', 'strike', 'back'],
  };
  function row(c) {
    // A row that cannot be pressed (ok false: a ranged weapon with no ammo)
    // is drawn blocked, with its reason.
    const off = c.ok === false;
    return `<button type="button" class="pl-choice pl-field${c.risky ? ' risky' : ''}${off ? ' dim' : ''}" data-pl-fc="${esc(c.id)}"${off ? ' disabled' : ''}><span>${esc(c.label)}</span><small>${esc(c.promise)}</small></button>`;
  }
  function view(kind) {
    const g = S.Game;
    const out = { pill: '', hunt: [], other: [], drop: {}, place: null };
    if (!g || typeof g.fieldChoices !== 'function') return out;
    let read = null, list = [];
    try { read = g.fieldRead(); list = g.fieldChoices() || []; } catch (e) { console.warn('[playloop-field] read', e); return out; }
    const a = read && read.animal;
    if (a) {
      const facts = [a.moodWord, a.dist + ' pace' + (a.dist === 1 ? '' : 's')];
      if (a.react) facts.splice(1, 0, a.react);
      if (a.shot) facts.splice(a.react ? 2 : 1, 0, a.shot);
      if (read.wind && read.wind.word) facts.push(read.wind.word);
      out.pill = `<div class="pl-threat${a.mood === 'seen' ? ' hot' : ''}" role="status"><b>${esc(cap(a.name))}</b><span>${esc(facts.join(' · '))}</span></div>`;
      out.place = { dist: a.dist, dx: a.dx, hidden: a.hidden };
      const order = HUNT_ORDER[a.mood] || HUNT_ORDER.calm;
      const hunt = list.filter(c => c.group === 'hunt');
      const rank = (c) => { const i = order.indexOf(c.id.split(':')[0]); return (i < 0 ? 50 : i) + (c.ok === false ? 100 : 0); };
      hunt.sort((p, q) => rank(p) - rank(q));
      out.hunt = hunt.map(row);
      out.drop.Hunt = true; out.drop.Stalk = true;
    } else {
      // A snare is a hunt day's first thought with no animal in sight.
      const sn = list.filter(c => c.group === 'hunt');
      if (sn.length) out.other.push(...sn.map(row));
    }
    // A kill too big to carry comes first: it is what the place is about now.
    const kill = list.filter(c => /^kill:/.test(c.id));
    if (kill.length) { out.kill = kill.length; out.other.unshift(...kill.map(row)); list = list.filter(c => !/^kill:/.test(c.id)); }
    const by = (gr) => list.filter(c => c.group === gr).map(row);
    const groups = kind === 'hunt' ? ['fish', 'forage', 'carry'] : ['forage', 'fish', 'carry'];
    for (const gr of groups) out.other.push(...by(gr));
    if (list.some(c => c.group === 'forage' && /^patch:/.test(c.id))) out.drop.Forage = true;
    if (list.some(c => c.group === 'fish' && /^cast:/.test(c.id))) out.drop.Fish = true;
    return out;
  }
  function wire(root, act) {
    const g = S.Game;
    root.querySelectorAll('[data-pl-fc]').forEach(el => {
      el.onclick = (ev) => { ev.preventDefault(); act(() => g.fieldDo(el.dataset.plFc)); };
    });
  }
  S.fieldView = view;
  S.fieldWire = wire;
})();
