// @ontology
// system: green-field
// description: The agreed sketch's pieces for the green field (Steve 2026-12-27: main play screen "World map + detail grid", trip length "Grows over the run", Haven on screen "Both"; 2026-12-29 "We agreed on a sketch for a reason"). Each piece reads the game's own systems and numbers; app.js draws them on the classic field.
// provides:
//   - worldInset(r) -> {r, rows:[[{x, y, seen:'visited'|'shared'|null, type, haven, village, you}]]}: the world map around the bearer, (2r+1) tiles square, for the field's corner; only seen ground has a type
// consumes:
//   - tileAt(x, y), mapSeen(x, y) (game.js); the bearer's world tile (map px/py)
//   - state.village.px/py (Haven's tile), state.otherVillages (generated, seen)
// rules:
//   - knowledge_only: a tile the bearer has not seen (mapSeen null) shows no type, no village and no Haven; fog is fog (Steve 2026-10-06 "only tiles you've WALKED IN reveal"; "If you don't know, it doesn't show.") (code: worldInset)
(function () {
  'use strict';
  const S = globalThis.Scattering;
  if (!S || !S.Game) return;
  const G = S.Game;

  Object.assign(G, {
    // The world map around the bearer, for the field's corner: the same
    // fog as the full world map (renderMap) and the same Haven tile.
    worldInset(r) {
      r = Math.max(1, Math.min(4, (r >>> 0) || 2));
      const m = this.map || {}, v = this.state.village || {};
      const hx = v.px ?? 4, hy = v.py ?? 4;
      const rows = [];
      for (let y = m.py - r; y <= m.py + r; y++) {
        const row = [];
        for (let x = m.px - r; x <= m.px + r; x++) {
          const seen = this.mapSeen(x, y);
          let t = null;
          try { t = seen ? this.tileAt(x, y) : null; } catch (e) { console.warn('[greenField] tile', e && e.message); t = null; }
          const village = seen ? (this.state.otherVillages || []).find(o => o.x === x && o.y === y && o.generated && o.id !== 'haven') : null;
          row.push({
            x, y, seen,
            type: t ? (t.type || null) : null,
            haven: !!seen && ((x === hx && y === hy) || !!(t && t.type === 'haven')),
            village: village ? (village.name || 'a village') : null,
            you: x === m.px && y === m.py,
          });
        }
        rows.push(row);
      }
      return { r, rows };
    },
  });
})();
