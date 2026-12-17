// @ontology
// system: playloop-held
// description: Held places on the play loop's screens (ledger C10; Steve
//   2026-12-16: "Some places need to basically be unlocked by defeating
//   monsters ... This allows scouting  or intel mechanics to have a real
//   use."). The place screen offers what a held place allows, each priced
//   before it is pressed: creep in for its prize, fight for it, take it once
//   nothing holds it, scout the next stop first; slipping past is the
//   leaving button, priced by heldPlaces.js. The dawn map marks held ground
//   you know of, and the route says so. DOM only: in node it does nothing.
//   The engine is heldPlaces.js; playloop.js calls these few hooks.
// provides:
//   - Scattering.PlayLoopHeld.rows(g) -> {first:[html], later:[html], fight:bool}: the held place's choices (first) and scouting the next stop (later)
//   - Scattering.PlayLoopHeld.title(g, x, y) -> html: "Held" / "Open again" beside the place name, only as far as you know
//   - Scattering.PlayLoopHeld.mapMarks(g) -> [svg]: rings on the dawn map for held ground you know of
//   - Scattering.PlayLoopHeld.routeNote(g, plan) -> text: a known holder on the route
//   - Scattering.PlayLoopHeld.wire(root, act): presses run Game.heldAct through the screen's act()
// rules:
//   - doesnt_show: everything drawn comes from heldKnown / heldHereActions, which read only what the player knows (heldPlaces.js)
//   - priced_before_pressed: each choice says its price on the button (the alert chance once you have survived that kind, a while, the fight)
//   - one_screen: rows join the place's own choices; nothing opens a new view
// consumes:
//   - Game.heldHereActions, heldAct, heldKnown, heldMapMarks, heldRouteNote (heldPlaces.js)
(function () {
  'use strict';
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const S = globalThis.Scattering;
  if (!S) return;
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

  function rows(g) {
    const out = { first: [], later: [], fight: false };
    let acts = [];
    try { acts = g.heldHereActions ? g.heldHereActions() : []; } catch (e) { console.warn('[playloop-held] actions', e); }
    for (const a of acts) {
      const html = `<button type="button" class="pl-choice held${a.risky ? ' risky' : ''}${a.ok ? '' : ' dim'}" data-pl-held="${esc(a.held)}" data-held-id="${esc(a.id)}"${a.ok ? '' : ' disabled'}><span>${esc(a.label)}</span><small>${esc(a.why)}</small></button>`;
      if (a.id === 'scout') out.later.push(html); else out.first.push(html);
      if (a.id === 'fight') out.fight = true;
    }
    return out;
  }
  function title(g, x, y) {
    let k = null;
    try { k = g.heldKnown ? g.heldKnown(x, y) : null; } catch (e) { console.warn('[playloop-held] known', e); }
    if (!k || k.state === 'open') return '';
    if (k.state === 'held') return ' · <em class="danger">Held</em>';
    return ' · Open again';
  }
  function mapMarks(g) {
    let marks = [];
    try { marks = g.heldMapMarks ? g.heldMapMarks() : []; } catch (e) { console.warn('[playloop-held] marks', e); }
    return marks.map(m => {
      const X = m.x * 36 + 16, Y = m.y * 36 + 16;
      return m.state === 'held'
        ? `<circle cx="${X}" cy="${Y}" r="11" fill="none" stroke="#E5484D" stroke-width="2.5" stroke-dasharray="4 3"><title>${esc('Held: ' + (m.name || 'something'))}</title></circle>`
        : `<circle cx="${X}" cy="${Y}" r="11" fill="none" stroke="#8FB573" stroke-width="2"><title>Open again</title></circle>`;
    });
  }
  function routeNote(g, plan) {
    try { return g.heldRouteNote ? g.heldRouteNote(plan) : ''; } catch (e) { console.warn('[playloop-held] route', e); return ''; }
  }
  function wire(root, act) {
    const g = S.Game;
    root.querySelectorAll('[data-pl-held]').forEach(el => {
      el.onclick = (ev) => {
        ev.preventDefault();
        if (el.disabled) return;
        act(() => g.heldAct(el.dataset.plHeld, el.dataset.heldId));
      };
    });
  }
  S.PlayLoopHeld = { rows, title, mapMarks, routeNote, wire };
})();
