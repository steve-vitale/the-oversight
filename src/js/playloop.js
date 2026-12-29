// @ontology
// system: playloop
// description: The play loop screen (Steve approved 2026-12-14: "Yes go with
//   reccomendations"; design https://claude.ai/artifact/2nnhf9jfv8BahmsMr4SwPu).
//   One phone screen per moment of the day, drawn from the live game:
//   dawn (the real map, choose what the day is for), a place on the route
//   (a painted scene, what you know of it, the real actions there), evening
//   at Haven (the fire: one line per village, the stores one line) and night (what the day made of you).
//   DOM only: in node it does nothing. The engine is journeys.js.
// provides:
//   - Scattering.PlayLoop.endScreen(root, title) -> draws the run's end (ledger.js runEndHTML) in the play loop's frame; true when drawn
//   - Scattering.PlayLoop.takes(st, ctx) -> true when the play loop owns the screen (a fight only when playloop-fight.js draws it; not mid-conversation, not in a tent, not in classic view)
//   - Scattering.PlayLoop.render(root, st): draws the current moment into root
//   - Scattering.PlayLoop.sceneSVG(kind, part, x, y, opts): the place's painted scene (playloop-fight.js draws the fight in it)
//   - Scattering.PlayLoop.afterClassic(ctx): shows the "Back to the day" pill when the classic view is open by choice or a classic card or talk ({chat, inline}) holds it; the pill closes that card or talk as its ✕ would
// rules:
//   - one_screen: board, current message and the actions stay on one phone screen; only opened lists scroll (DIRECTIVES, PHONE-FRAME)
//   - evening_fire: one line per village the player knows, Haven's stores one line, an ask a line, Haven's people one line (a villager's word on their own road on their row), the titan, the Table, the show, the relay and the work around Haven a line each; a line opens alone, at rest the list fits (asks share a line, then the quietest villages fold) (code: fireLines, fitFire; Game.havenFireLines)
//   - fire_said_in_full: what a press says is read in full where it was pressed (that line's panel, the person's card and row, or a line of its own when the press took its line away); Haven's people sit right under the stores every evening; Go to the fire says what daylight it costs (code: fireLines, wireFire, PlayLoopHaven.saidHere)
//   - real_engine: every action runs the game's own function (journeyLeg, the area's cellActions through app.js doContextAction, contestChoose, startCombat, sleep)
//   - doesnt_show: risk and plants show only what the player could know; growth is felt at night (intuitions.js), never named or counted (Steve 2026-12-14)
//   - one_place: a monster on the place is met in the place screen, its distance and attention drawn in the scene and the moves (standoff.js) offered as choices; the grid comes back only for the fight itself, from where you stood (Steve 2026-12-15: "not two games glued together")
//   - dawn_pick: at dawn (not dusk) a touch on the map picks the nearest lit square within a fingertip (PICK_REACH) and outlines it; it is planned for the kind already chosen by journeyPlanPick, the offered ways' own planner, reach and costs; what stops it is said on the card and Set out is not offered; a touch away from every lit square does nothing; the bots never touch the map (the lead, 2026-12-25)
//   - classic_reachable: everything the play loop does not draw yet (fights, conversations, Haven's full panel) opens in the classic view; nothing is dropped
// consumes:
//   - Game.journeyKinds/journeyStart/journeyLeg/journeyHeadHome/journeyEnd/journeyAtHome/journeyPlaceName/journeyPlanPick/placeRecord/placeRisk/areaActions/areaPrepare/placeSkillActions/placeSkillDo (journeys.js)
//   - Game.status, tileAt, mapSeen, nodeEpithet, playerMonster, monsterDisplayName, contestChoose, startCombat, sleep, godpathLean, godpathData, playerTracks, whereLine
//   - Scattering.PlayLoopRoads.nightSec, Game.villagerRoadsTonight, Game.havenFireLines (playloop-roads.js): villagers' own roads at the fire and the evening (C6)
//   - Game.villageFeuding, _roadsName (roads.js) and otherVillages[].disarray: a feud or a burned village said at its fire, under the place name (world lane 2026-12-28)
//   - Scattering.ui (app.js): rerender, doContextAction, runCellAction, invSheet, codexScreen, characterSheet, openRoster, openSettings
(function () {
  'use strict';
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const S = globalThis.Scattering;
  if (!S) return;
  const G = () => S.Game;
  const UI = () => S.ui || {};
  // Haven's people, the Table, snares and stashes (playloop-haven.js, C8/C12/C13).
  const PLH = () => S.PlayLoopHaven || null;

  const ui = {
    classic: false,          // the player opened the classic view
    pick: 'forage',          // the journey kind chosen at dawn
    plan: 0,                 // which of its routes
    tap: null,               // {day, kind, x, y}: a known place picked on the dawn map (journeyPlanPick)
    night: false,            // the night screen is up
    duskPick: null,          // the day whose dusk reopened the choice of a day out (C4)
    up: null,                // the day you were up and about on: its waking line is dealt with
    menu: false,             // the ••• sheet
    more: false,             // the place's "more here" list
    snap: null,              // {day, tracks} at the start of the day
    block: null,             // the block that stopped a leg
    msg: null,               // a line this screen wants to show
    mark: null,              // the log entry before the last action (lastLine reads after it)
    fighting: false,         // the last frame drawn was the fight (for its way in)
    counterMore: false,      // the counter's full list of choices is open
    counterPick: null,       // the haul chosen from the counter's list (the thing itself), or null: most urgent first
    garden: false,           // the player opened the garden (its place action)
    gardenSow: false,        // the garden's seed list is open
    gardenKeep: false,       // the garden's caretaker list is open
    gardenMore: false,       // the garden's full list of choices is open
    gardenBuild: false,      // the garden's build step is open (a bed or a light)
    gardenOut: false,        // the garden took the bearer out of the hall (its card holds the way back in)
    gardenX: false,          // the garden card was put aside this evening
    cast: null,              // tonight's broadcast {day, top, rest} (taken once a night)
    castMore: false,         // the night's broadcast list is open
    dawnCast: null,          // this morning's broadcast {day, top, rest} (taken once a day)
    dawnCastOpen: false,     // the morning's broadcast list is open (in place of the map)
    fieldPlace: null,        // where the animal on this place stands (playloop-field.js)
  };

  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const cap1 = (t) => { const x = String(t == null ? '' : t); return x.charAt(0).toUpperCase() + x.slice(1); };
  const cap = (s) => { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); };
  const pct = (v, max) => Math.max(0, Math.min(100, Math.round(100 * (v || 0) / (max || 100))));

  function hash(x, y, k) {
    let h = (x * 374761393 + y * 668265263 + (k || 0) * 2246822519) >>> 0;
    h = (h ^ (h >>> 13)) * 1274126177 >>> 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // ---------- what moment is it ----------
  function mode(st) {
    const g = G();
    if (ui.night) return 'night';
    if (!g.journeyAtHome()) return 'place';
    const out = g.journeyPlanned ? g.journeyPlanned() : false;
    const part = g.dayPart || 0;
    // At dusk the choice of a day out opens again on asking (C4).
    if (!out && part === 2 && ui.duskPick === g.state.scholar.day) return 'dawn';
    if (out || part >= 2) return 'evening';
    return 'dawn';
  }

  function partLabel(g, st) {
    const p = g.dayPart || 0;
    return ['First light', 'Midday', 'Dusk', 'Night'][p] || st.dayPart || '';
  }

  // The dawn snapshot lives in the save (intuitions.js), so the night
  // compares the whole day even across a reload.
  function ensureSnap(st) {
    const g = G();
    try { if (g.intuitionDayStart) g.intuitionDayStart(); } catch (e) { console.warn('[playloop] dawn snapshot', e); }
  }

  // What the last action said: Game.playLines (systemFeed.js) is the one
  // picker for this screen and the sim bots. Bookkeeping lines (experience,
  // the System's notes, the clock banner, "Travel N tiles") stay in the
  // classic log: growth is felt at night, never counted here. A System line
  // a screen shows counts as shown (Game.playShow); the night takes the rest.
  function markLog() { const log = G().log || []; ui.mark = { at: log.length ? log[log.length - 1] : null }; }
  // The lines since the last action, or the latest line when nothing marks one: [{text, e}].
  function recentLines() {
    const g = G();
    try { return g.playLines ? g.playLines(ui.mark, ui.mark && ui.mark.quiet) : []; }
    catch (e) { console.warn('[playloop] lines', e); return []; }
  }
  function showLines(items, surface) {
    const g = G();
    try { return g.playShow ? g.playShow(items, surface) : (items || []).map(it => it.text).join(' '); }
    catch (e) { console.warn('[playloop] show', e); return ''; }
  }
  // The last three, or every line that waited for a contest to end.
  function lately(items) { return items.some(l => l.held) ? items : items.slice(-3); }
  function lastLine(surface) { return showLines(lately(recentLines()), surface || 'haven'); }
  // A System line without its 📺 SYSTEM: mark; the section says whose it is.
  function castBody(t) { return String(t).replace(/^\u{1F4FA}\s*(SYSTEM:\s*)?/u, ''); }

  // ---------- art ----------
  const SKY = {
    0: ['#B9A98A', '#E8D6B2', '#F6E7C6'],   // first light
    1: ['#9FB4BC', '#DCE3DC', '#FFF6DE'],   // midday
    2: ['#6C4F5E', '#D8936A', '#F4C27A'],   // dusk
    3: ['#0E1220', '#1F2738', '#EDE6D2'],   // night
  };
  const LAND = {
    wetland: ['#8E9A82', '#5B6A55', '#3C4A39'], creek: ['#8FA08C', '#5E7058', '#3E4D3B'],
    meadow: ['#A3A77E', '#7D8656', '#56603A'], grove: ['#7F8F6A', '#4F6140', '#33432C'],
    forest_floor: ['#6F7F62', '#45563C', '#2C3A28'], thicket: ['#5E6E50', '#3B4A32', '#26321F'],
    trail_edge: ['#9A9474', '#6F6A50', '#4B4735'], ruin: ['#8C8577', '#625C51', '#433F37'],
    building: ['#8C8577', '#625C51', '#433F37'], street: ['#7E7A72', '#5A574F', '#3D3B36'],
    plaza: ['#8A857A', '#615D55', '#423F39'], cache: ['#7F8F6A', '#4F6140', '#33432C'],
    arena: ['#5A5148', '#3B342E', '#2A2521'], haven: ['#8C8A6E', '#5E604A', '#3A3B2E'], village: ['#8C8A6E', '#5E604A', '#3A3B2E'],
  };
  function darken(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.round(((n >> 16) & 255) * f), g = Math.round(((n >> 8) & 255) * f), b = Math.round((n & 255) * f);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  function hills(x, y, base, lift, amp) {
    let d = `M0 ${base}`;
    for (let i = 0; i <= 8; i++) {
      const px = i * 48.75;
      const py = base - lift - Math.round(hash(x, y, i + lift) * amp);
      d += ` S${Math.round(px - 24)} ${py} ${Math.round(px)} ${py}`;
    }
    return d + ` L390 ${base + 80} L0 ${base + 80} Z`;
  }
  // The creature that is here, drawn into the scene with the game's own art
  // (sprites.js: monsters have calm and aggro forms, "identical until aggro";
  // animals have only their emoji). Ids inside a sprite are prefixed so two
  // copies on one page never share a gradient.
  function creatureHere(mood, sd) {
    const g = G();
    const placed = (c) => (c && sd && sd.dist != null) ? Object.assign(c, { dist: sd.dist, dx: sd.dx, hidden: sd.aware === 'lost' }) : c;
    try {
      const m = g.playerMonster && g.playerMonster();
      const SP = S.Sprites;
      if (m && mood !== 'lurking' && SP) {
        const titan = g.isTitan && g.isTitan(m.id) && SP.titanSprite ? SP.titanSprite(m.id) : null;
        const svg = titan || SP.monsterSprite(g.worldPieceLook ? g.worldPieceLook(m) : m.id, mood === 'coming' || mood === 'warning');
        const mdef = (g.data.monsters || []).find(d => d.id === m.id) || {};
        if (svg) return placed({ svg, size: mdef.size || 1, key: 'm_' + m.id });
        if (mdef.emoji) return placed({ emoji: mdef.emoji, size: mdef.size || 1 });
      }
      const an = g.state.scholar.animal;
      if (an && an.id) {
        const def = g.encAnimalDef ? g.encAnimalDef(an.id) : null;
        // Placed where it stands, as the field read sees it (playloop-field.js).
        // An animal in the water you do not know yet is a shape under the
        // surface, not its picture: you cannot see what it is (the lead's
        // decision on M5, 2026-12-23).
        const known = g.encAnimalKnown ? g.encAnimalKnown(an.id) : true;
        if (def && !known && g.encWaterPrey && g.encWaterPrey(an.id)) return Object.assign({ shape: 'submerged', size: def.size || 1 }, ui.fieldPlace || {});
        if (def && def.emoji) return Object.assign({ emoji: def.emoji, size: 1 }, ui.fieldPlace || {});
      }
    } catch (e) { console.warn('[playloop] creature', e); }
    return null;
  }
  // Drawn where it really is: how many paces off (smaller and higher on the
  // land when far) and which side of you (dx on the place's grid). Out of
  // its sight, it is half lost in the scene.
  function creatureLayer(c, H, x, y, light, clear, floor) {
    if (!c) return '';
    let sz = 84 + 26 * Math.max(0, Math.min(3, (c.size || 1)) - 1);
    let cx = 200 + Math.round(hash(x, y, 31) * 110);
    let foot = H - 58;
    if (c.dist != null) {
      const far = c.dist >= 5, close = c.dist <= 2;
      sz = Math.round(sz * (far ? 0.55 : close ? 1.25 : 0.85));
      foot = far ? Math.round(H * 0.64) : close ? H - 44 : H - 74;
      cx = 195 + Math.max(-4, Math.min(4, c.dx || 0)) * 38;
    }
    // A fight's labels lie across the top of its scene (opts.clear: their
    // lower edge). Its head stays under them: it stands lower first, and only
    // then is drawn smaller (a big one, close, on a short phone).
    if (clear && foot + 6 - sz < clear) {
      foot = Math.min(H - 20, clear + sz - 6);
      sz = Math.min(sz, foot + 6 - clear);
    }
    // Its own name lies across the foot of the scene (opts.floor: the upper
    // edge): it stands above that, smaller if the two labels leave less room.
    if (floor && foot + 6 > floor) {
      foot = floor - 6;
      if (clear) sz = Math.min(sz, floor - clear);
    }
    const shade = `<ellipse cx="${cx}" cy="${foot}" rx="${Math.round(sz * 0.36)}" ry="${c.dist >= 5 ? 3 : 6}" fill="#000" opacity="0.28"/>`;
    const fx = [];
    if (light < 1) fx.push(`filter:brightness(${light})`);
    if (c.hidden) fx.push('opacity:0.45');
    const dim = fx.length ? ` style="${fx.join(';')}"` : '';
    if (c.shape === 'submerged') {
      // A long dark back under the water, a ripple over it: no face, no kind.
      const rx = Math.round(sz * 0.42), ry = Math.max(4, Math.round(sz * 0.11));
      const top = foot - ry - 2;
      return `<g class="pl-creature pl-submerged"${dim}><ellipse cx="${cx}" cy="${foot - ry}" rx="${rx}" ry="${ry}" fill="#0E1A1C" opacity="0.55"/>` +
        `<path d="M${cx - rx + 6} ${top - 6} Q${cx} ${top - 14} ${cx + rx - 6} ${top - 6}" stroke="#D8E4E0" stroke-width="2" fill="none" opacity="0.6" stroke-linecap="round"/></g>`;
    }
    if (c.svg) {
      const pre = 'c' + Math.floor(hash(x, y, 77) * 1e6) + '_';
      const inner = String(c.svg).replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')
        .replace(/\bid="([^"]+)"/g, `id="${pre}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${pre}$1)`).replace(/href="#([^"]+)"/g, `href="#${pre}$1"`);
      const k = sz / 32;
      return `${shade}<g class="pl-creature"${dim} transform="translate(${cx - sz / 2} ${foot - sz + 6}) scale(${k.toFixed(3)})">${inner}</g>`;
    }
    return `${shade}<text class="pl-creature" x="${cx}" y="${foot}" text-anchor="middle" font-size="${Math.round(sz * 0.7)}"${dim}>${esc(c.emoji)}</text>`;
  }

  function sceneSVG(kind, part, x, y, opts) {
    opts = opts || {};
    const H = opts.h || 300;
    let sky = SKY[part] || SKY[1];
    const night = part === 3;
    // Someone the dark hides nothing from (spawn-knack.js seesDark) sees the
    // same night lit: moon-silver land, the creature plain.
    let clear = false;
    try { clear = part >= 2 && !!(G() && G().seesDark && G().seesDark()); } catch (e) { console.warn('[playloop] sight', e); }
    const f = clear ? (night ? 0.86 : 1) : night ? 0.42 : part === 2 ? 0.78 : 1;
    // Night pulls the land toward moonlit blue instead of just darkening it.
    const mix = (a, b, t) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); const ch = (sh) => Math.round(((A >> sh) & 255) * (1 - t) + ((B >> sh) & 255) * t); return '#' + ((1 << 24) + (ch(16) << 16) + (ch(8) << 8) + ch(0)).toString(16).slice(1); };
    const land = (LAND[kind] || LAND.forest_floor).map((c, i) => night ? (clear ? mix(darken(c, 0.95), '#8FA6BE', 0.3) : mix(darken(c, 0.7), '#16202E', 0.55 + i * 0.1)) : darken(c, f));
    if (clear && night) sky = ['#2A3A55', '#7C93AD', '#EDE6D2'];
    const id = 'pl' + Math.floor(hash(x, y, part) * 1e6);
    const sunX = 70 + Math.round(hash(x, y, 9) * 250);
    let fg = '';
    const W = (n, k) => Math.round(hash(x, y, k) * n);
    if (kind === 'wetland' || kind === 'creek') {
      const wc = darken(kind === 'creek' ? '#7FA0A6' : '#8AA39D', f), lc = darken('#B4C7C0', f);
      fg += `<rect y="${H - 92}" width="390" height="92" fill="${wc}"/>`;
      fg += `<path d="M40 ${H - 72} H120 M180 ${H - 60} H300 M70 ${H - 44} H150 M230 ${H - 32} H350" stroke="${lc}" stroke-width="2" stroke-linecap="round"/>`;
      if (kind === 'wetland') {
        fg += `<g stroke="${darken('#26301F', f)}" stroke-width="2.4" stroke-linecap="round" fill="none">` +
          [18, 34, 52, 338, 356, 372].map((cx, i) => `<path d="M${cx} ${H} C${cx + 2} ${H - 40} ${cx + 6} ${H - 70} ${cx + 4} ${H - 100 + i * 6}"/>`).join('') + '</g>';
        fg += `<g fill="${darken('#4A3424', f)}">` + [22, 38, 56, 342, 360, 376].map((cx, i) => `<rect x="${cx}" y="${H - 104 + i * 6}" width="8" height="24" rx="4"/>`).join('') + '</g>';
      } else {
        fg += `<g fill="${darken('#6E6A5E', f)}">` + [60, 150, 260, 330].map((cx, i) => `<ellipse cx="${cx + W(20, i)}" cy="${H - 50 + W(30, i + 4)}" rx="${14 + W(10, i + 2)}" ry="7"/>`).join('') + '</g>';
      }
    } else if (kind === 'meadow' || kind === 'trail_edge') {
      fg += `<rect y="${H - 92}" width="390" height="92" fill="${darken(kind === 'meadow' ? '#7E8A52' : '#857C5C', f)}"/>`;
      if (kind === 'trail_edge') fg += `<path d="M150 ${H} C170 ${H - 40} 210 ${H - 70} 230 ${H - 92} L250 ${H - 92} C240 ${H - 70} 220 ${H - 40} 230 ${H} Z" fill="${darken('#B3A57E', f)}"/>`;
      if (!night) fg += `<g fill="${darken('#F2E3B3', f)}">` + Array.from({ length: 14 }, (_, i) => `<circle cx="${10 + W(370, i)}" cy="${H - 80 + W(70, i + 20)}" r="2.2"/>`).join('') + '</g>';
      fg += `<g stroke="${darken('#4D5A30', f)}" stroke-width="2" stroke-linecap="round">` + Array.from({ length: 22 }, (_, i) => { const cx = 6 + W(380, i + 40); return `<path d="M${cx} ${H} l${W(8, i) - 4} -${14 + W(14, i + 3)}"/>`; }).join('') + '</g>';
    } else if (kind === 'grove' || kind === 'forest_floor' || kind === 'thicket' || kind === 'cache') {
      fg += `<rect y="${H - 92}" width="390" height="92" fill="${darken(kind === 'thicket' ? '#2C3824' : '#3E4C33', f)}"/>`;
      const n = kind === 'thicket' ? 9 : kind === 'grove' ? 6 : 5;
      for (let i = 0; i < n; i++) {
        const cx = 20 + Math.round((i + 0.5) * 370 / n) + W(20, i) - 10;
        const top = H - 210 + W(50, i + 7);
        fg += `<rect x="${cx - 5}" y="${top + 50}" width="10" height="${H - top - 50}" fill="${darken('#3A2C20', f)}"/>`;
        fg += `<circle cx="${cx}" cy="${top + 40}" r="${30 + W(16, i + 3)}" fill="${darken(kind === 'grove' ? '#55703F' : kind === 'thicket' ? '#2F4027' : '#3F5434', f)}"/>`;
        fg += `<circle cx="${cx + 12}" cy="${top + 22}" r="${18 + W(10, i + 5)}" fill="${darken(kind === 'grove' ? '#66834A' : '#4A6140', f)}"/>`;
      }
      if (kind === 'thicket') fg += `<g fill="${darken('#22301C', f)}">` + Array.from({ length: 10 }, (_, i) => `<circle cx="${W(390, i + 60)}" cy="${H - 20 - W(30, i)}" r="${22 + W(14, i + 2)}"/>`).join('') + '</g>';
    } else if (kind === 'ruin' || kind === 'building' || kind === 'street' || kind === 'plaza') {
      fg += `<rect y="${H - 92}" width="390" height="92" fill="${darken('#5C574C', f)}"/>`;
      fg += `<g fill="${darken('#7A7263', f)}"><path d="M60 ${H - 60} V${H - 150} H110 V${H - 120} H130 V${H - 170} H170 V${H - 60} Z"/><path d="M240 ${H - 60} V${H - 130} H262 V${H - 112} H300 V${H - 140} H330 V${H - 60} Z"/></g>`;
      fg += `<g fill="${darken('#2E2B25', f)}"><rect x="72" y="${H - 132}" width="14" height="18"/><rect x="142" y="${H - 150}" width="14" height="18"/><rect x="276" y="${H - 104}" width="12" height="16"/></g>`;
      fg += `<g stroke="${darken('#4F7040', f)}" stroke-width="3" fill="none" stroke-linecap="round"><path d="M64 ${H - 60} c10 -30 -6 -50 8 -80"/><path d="M326 ${H - 60} c-8 -20 6 -40 -4 -64"/></g>`;
    } else if (kind === 'arena') {
      // The System's arena (contests.js: "sand and old bone"): tiers of a
      // held-breath crowd under its lights, the gate, the sand, and what the
      // contest's own authored arena puts on it (opts.props).
      fg += `<rect width="390" height="${H}" fill="#14121A"/>`;
      fg += `<g fill="#F6E7C6" opacity="0.13"><path d="M60 0 L-30 ${H} H150 Z"/><path d="M330 0 L240 ${H} H420 Z"/></g><g fill="#FFF6DE"><circle cx="60" cy="6" r="9"/><circle cx="330" cy="6" r="9"/></g>`;
      for (let r = 0; r < 4; r++) fg += `<g fill="${['#2B2733', '#37313C', '#443B43', '#52464A'][r]}">` + Array.from({ length: 20 }, (_, i) => `<circle cx="${i * 21 + (r % 2) * 10}" cy="${Math.round(H * 0.34) + r * 18 + W(5, i + r * 20)}" r="10"/>`).join('') + '</g>';
      fg += `<rect y="${H - 122}" width="390" height="40" fill="#6B5B48"/><g fill="#241E1A"><path d="M165 ${H - 82} V${H - 116} Q195 ${H - 142} 225 ${H - 116} V${H - 82} Z"/></g><g stroke="#8E7C62" stroke-width="3">${[175, 185, 195, 205, 215].map(cx => `<path d="M${cx} ${H - 82} V${H - 124}"/>`).join('')}</g>`;
      fg += `<rect y="${H - 84}" width="390" height="84" fill="#B79E74"/><g fill="#A48B63">` + Array.from({ length: 9 }, (_, i) => `<ellipse cx="${W(390, i + 60)}" cy="${H - 74 + W(60, i + 80)}" rx="${18 + W(16, i)}" ry="3"/>`).join('') + '</g>';
      fg += (opts.props || []).map((p, i) => `<text x="${[62, 328, 118][i]}" y="${H - 52 + [0, 2, 12][i]}" text-anchor="middle" font-size="${[34, 34, 26][i]}">${esc(p)}</text>`).join('');
    } else if (kind === 'haven' || kind === 'village') {
      fg += `<rect y="${H - 92}" width="390" height="92" fill="${darken('#4B4434', f)}"/>`;
      fg += `<g fill="${darken('#2F2A20', f)}">` + Array.from({ length: 26 }, (_, i) => `<path d="M${i * 15} ${H - 60} V${H - 108 - W(8, i)} l6 -8 l6 8 V${H - 60} Z"/>`).join('') + '</g>';
      fg += `<g fill="${darken('#C9B892', f)}"><path d="M90 ${H - 40} l36 -46 l36 46 Z"/><path d="M228 ${H - 34} l30 -38 l30 38 Z"/></g>`;
      fg += `<g fill="${darken('#7C6A4E', f)}"><path d="M120 ${H - 40} l6 -16 l6 16 Z"/><path d="M252 ${H - 34} l6 -12 l6 12 Z"/></g>`;
      if (part >= 2) fg += `<circle cx="196" cy="${H - 30}" r="38" fill="#F5A524" opacity="0.16"/><path d="M186 ${H - 24} q10 -26 20 0 Z" fill="#F5A524"/><path d="M190 ${H - 24} q6 -14 12 0 Z" fill="#FFD27A"/>`;
      fg += `<g fill="${darken('#1E1B15', f)}"><circle cx="164" cy="${H - 54}" r="6"/><rect x="159" y="${H - 48}" width="10" height="20" rx="4"/><circle cx="232" cy="${H - 50}" r="6"/><rect x="227" y="${H - 44}" width="10" height="18" rx="4"/></g>`;
    }
    const stars = night ? Array.from({ length: 22 }, (_, i) => `<circle cx="${W(390, i + 80)}" cy="${W(Math.round(H * 0.45), i + 120)}" r="${hash(x, y, i) > 0.8 ? 1.4 : 0.9}" fill="#F3F1EA" opacity="0.85"/>`).join('') : '';
    const orb = night
      ? `<circle cx="${sunX}" cy="${Math.round(H * 0.2)}" r="15" fill="#EDE6D2"/><circle cx="${sunX + 7}" cy="${Math.round(H * 0.2) - 6}" r="13" fill="${sky[0]}"/>`
      : `<circle cx="${sunX}" cy="${Math.round(H * (part === 2 ? 0.5 : part === 0 ? 0.47 : 0.24))}" r="24" fill="${sky[2]}"/>`;
    // The land climbs the presentation ladder (presentation.js presentationTint).
    let tint = (t) => t;
    try { const g = G(); if (g && g.presentationTint) tint = (t) => g.presentationTint(t); } catch (e) { console.warn('[playloop] ladder', e); }
    return `<svg class="pl-art-svg" viewBox="0 0 390 ${H}" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${esc(opts.label || cap(kind))}">
      <defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient>
      <linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0D0E0C" stop-opacity="0"/><stop offset="1" stop-color="#0D0E0C"/></linearGradient></defs>
      <rect width="390" height="${H}" fill="url(#${id}s)"/>${stars}${orb}
      <path d="${hills(x, y, Math.round(H * 0.58), 20, 26)}" fill="${tint(land[0])}"/>
      <path d="${hills(x, y, Math.round(H * 0.66), 8, 22)}" fill="${tint(land[1])}"/>
      <path d="${hills(x, y, Math.round(H * 0.73), 2, 14)}" fill="${tint(land[2])}"/>
      ${tint(fg)}
      ${opts.fire ? `<circle cx="${opts.fire}" cy="${Math.round(H * 0.68)}" r="18" fill="#F5A524" opacity="0.2"/><circle cx="${opts.fire}" cy="${Math.round(H * 0.68)}" r="3.5" fill="#FFC861"/>` : ''}
      ${creatureLayer(opts.creature, H, x, y, clear ? 1 : night ? 0.55 : part === 2 ? 0.82 : 1, opts.clear, opts.floor)}
      <rect y="${H - 70}" width="390" height="70" fill="url(#${id}f)"/>
    </svg>`;
  }

  // ---------- the map ----------
  // How far (CSS px) a touch may land outside a lit square and still pick it.
  const PICK_REACH = 12;
  const TILE_COL = {
    forest_floor: '#33432F', grove: '#46582F', thicket: '#2A3524', meadow: '#6B7648', trail_edge: '#5A5440',
    creek: '#335B6C', wetland: '#3E6058', ruin: '#5A504A', building: '#5A504A', street: '#4A4844', plaza: '#55524B', cache: '#3E4A35',
  };
  function known(x, y) {
    const g = G();
    const t = g.tileAt(x, y);
    return !!(t && (t.revealed || (g.mapSeen && g.mapSeen(x, y))));
  }
  function lmMarks(g) {
    try { return g.landmarkMapMarks ? g.landmarkMapMarks() : []; } catch (e) { console.warn('[playloop] landmark marks', e); return []; }
  }
  // The map's key under it, drawn with the marks' own shapes (a title
  // never shows on touch, and a word alone does not say which mark): one
  // line with each shape the map shows and what it means. With held rings
  // and no landmark, the rings' own key stands as it was (playloop-held.js
  // legend). '' when no landmark shows.
  const SW = {
    held: '<circle cx="7" cy="7" r="5" fill="none" stroke="#E5484D" stroke-width="1.8" stroke-dasharray="3 2"/>',
    open: '<circle cx="7" cy="7" r="5" fill="none" stroke="#8FB573" stroke-width="1.6"/>',
    found: '<path d="M7 2L12 7L7 12L2 7Z" fill="#F3D58A" stroke="#F3D58A" stroke-width="1.4"/>',
    heard: '<path d="M7 2L12 7L7 12L2 7Z" fill="none" stroke="#F3D58A" stroke-width="1.4"/>',
  };
  function lmKey(g) {
    const ms = lmMarks(g);
    if (!ms.length) return { html: '', rings: false };
    let rings = [];
    try { rings = g.heldMapMarks ? g.heldMapMarks() : []; } catch (e) { console.warn('[playloop] key rings', e); }
    const has = { held: rings.some(m => m.state === 'held'), open: rings.some(m => m.state !== 'held'), found: ms.some(m => !m.heard), heard: ms.some(m => m.heard) };
    const both = has.held || has.open;
    const words = both ? { held: 'held', open: 'open again', found: 'landmark', heard: 'heard of' }
      : { found: has.heard ? 'a landmark' : 'a landmark you found', heard: has.found ? 'only heard of' : 'a landmark you heard of' };
    const bits = ['held', 'open', 'found', 'heard'].filter(k => has[k] && words[k])
      .map(k => `<span class="pl-sw"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">${SW[k]}</svg>${esc(words[k])}</span>`);
    return { html: `<p class="pl-lmkey">${bits.join('')}</p>`, rings: both };
  }
  function mapSVG(plan, picked) {
    const g = G();
    const tiles = g.map.tiles;
    const n = tiles.length;
    const parts = [];
    const v = g.state.village || {};
    const hx = v.px ?? 4, hy = v.py ?? 4;
    for (let y = 0; y < n; y++) for (let x = 0; x < tiles[y].length; x++) {
      const X = x * 36, Y = y * 36;
      const t = tiles[y][x];
      if (x === hx && y === hy) { parts.push(`<rect x="${X}" y="${Y}" width="32" height="32" rx="8" fill="#3A3224"/>`); continue; }
      if (known(x, y)) parts.push(`<rect x="${X}" y="${Y}" width="32" height="32" rx="8" fill="${TILE_COL[t.type] || '#2B3829'}"/>`);
      else parts.push(`<circle cx="${X + 16}" cy="${Y + 16}" r="1.6" fill="#34352F"/>`);
    }
    const names = [];
    for (const ov of (g.state.otherVillages || [])) {
      if (!known(ov.x, ov.y)) continue;
      const X = ov.x * 36 + 16, Y = ov.y * 36 + 16;
      parts.push(`<circle cx="${X}" cy="${Y}" r="9" fill="none" stroke="#F3F1EA" stroke-width="1.5"/>`);
      names.push({ X, Y, row: ov.y, name: ov.name || '' });
    }
    if (S.PlayLoopHeld) parts.push(...S.PlayLoopHeld.mapMarks(g)); // held ground you know of (C10)
    try { if (PLH()) parts.push(PLH().mapMarks(known)); } catch (e) { console.warn('[playloop] map marks', e); }
    // Landmarks you know of (C10, landmarks.js landmarkMapMarks): a small
    // diamond in the square's top corner, clear of a ring at its middle;
    // filled once found, hollow while only heard of. The key under the map
    // says so (markKey): a title never shows on touch.
    const lms = lmMarks(G());
    for (const m of lms) {
      const X = m.x * 36 + 27, Y = m.y * 36 + 6;
      parts.push(`<path class="pl-lm${m.heard ? ' heard' : ''}" d="M${X} ${Y - 5}L${X + 5} ${Y}L${X} ${Y + 5}L${X - 5} ${Y}Z" fill="${m.heard ? '#0D0E0C' : '#F3D58A'}" stroke="#F3D58A" stroke-width="1.6"/>`);
    }
    if (plan && plan.path) {
      const pts = [{ x: g.map.px, y: g.map.py }].concat(plan.path).map(p => `${p.x * 36 + 16},${p.y * 36 + 16}`).join(' ');
      parts.push(`<polyline points="${pts}" fill="none" stroke="#F5A524" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`);
      for (const p of plan.path) parts.push(`<circle cx="${p.x * 36 + 16}" cy="${p.y * 36 + 16}" r="5.5" fill="#0D0E0C" stroke="#F5A524" stroke-width="2.5"/>`);
    }
    // The square picked by touch is outlined (dawn pick).
    if (picked) parts.push(`<rect class="pl-picked" x="${picked.x * 36 - 2}" y="${picked.y * 36 - 2}" width="36" height="36" rx="9" fill="none" stroke="#F3F1EA" stroke-width="2.5"/>`);
    const px = g.map.px * 36 + 16, py = g.map.py * 36 + 16;
    parts.push(`<circle cx="${px}" cy="${py}" r="7" fill="#F5A524"/><circle cx="${px}" cy="${py}" r="12" fill="none" stroke="#F5A524" stroke-opacity="0.35" stroke-width="2"/>`);
    // Frame what you know (plus a ring of fog), at least 5 tiles across, so
    // the map grows as you explore instead of opening on a field of dots.
    let x0 = g.map.px, x1 = g.map.px, y0 = g.map.py, y1 = g.map.py;
    for (let y = 0; y < n; y++) for (let x = 0; x < tiles[y].length; x++) {
      if (!known(x, y)) continue;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (const p of lms) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
    for (const p of ((plan && plan.path) || [])) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
    let span = Math.max(5, x1 - x0 + 3, y1 - y0 + 3);
    span = Math.min(span, n);
    const cxm = (x0 + x1) / 2, cym = (y0 + y1) / 2;
    const vx = Math.max(0, Math.min(n - span, Math.round(cxm - span / 2 + 0.5)));
    const vy = Math.max(0, Math.min(n - span, Math.round(cym - span / 2 + 0.5)));
    const vb = `${vx * 36 - 4} ${vy * 36 - 4} ${span * 36 + 4} ${span * 36 + 4}`;
    // A village's name sits above its ring, but on the frame's top row that
    // is outside the map and was cut off ("Stonebridge", w11 2026-12-23):
    // there it sits below the ring.
    for (const l of names) parts.push(`<text x="${l.X}" y="${l.row === vy ? l.Y + 22 : l.Y - 16}" text-anchor="middle" font-size="10" font-weight="600" fill="#D8D6CE">${esc(l.name)}</text>`);
    return `<svg class="pl-map-svg" viewBox="${vb}"${picked !== undefined ? ' data-pick="1"' : ''} role="img" aria-label="The map around Haven. Lit squares are ground you know; dots are fog.">${parts.join('')}</svg>`;
  }

  // ---------- shared bits ----------
  function meters(st) {
    const food = pct(st.kcal, st.kcalCap || 2400), water = pct(st.hydration, 100), hp = pct(st.health, 100);
    const m = (label, v) => `<div class="pl-meter${v < 40 ? ' low' : ''}"><span>${label}</span><i><b style="width:${v}%"></b></i></div>`;
    return `<div class="pl-meters" aria-label="Food ${food}%, water ${water}%, health ${hp}%">${m('Food', food)}${m('Water', water)}${m('Health', hp)}</div>`;
  }
  function menuBtn() {
    return `<button type="button" class="pl-more" data-pl="menu" aria-label="Pack, people, codex and more"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></button>`;
  }
  function menuSheet() {
    if (!ui.menu) return '';
    // People opened: the System's roster as a sheet (playloop-haven.js rosterSheet).
    if (ui.menu === 'people' && PLH() && PLH().rosterSheet) return PLH().rosterSheet();
    let evolve = false;
    try { evolve = !!(UI().evolutionOffer && UI().evolutionOffer()); } catch (e) { console.warn('[playloop] evolve', e); }
    // People is the System's roster (villager-roster.js after_the_system):
    // before the System arrives there is no list to open, so no row that
    // opens an empty card. The classic view gates its roster button the same way.
    let roster = false;
    try { roster = !!(G().officeRoster && G().officeRoster().available); } catch (e) { console.warn('[playloop] roster', e); }
    // Records: every run remembered (metaProgression.js), as on the title screen.
    let records = 'Records';
    try { const m = G().metaSummary && G().metaSummary(); if (m && m.total) records = `Records · ${m.unlocked} of ${m.total}`; } catch (e) { console.warn('[playloop] records', e); }
    const items = [['pack', 'Pack']].concat(roster ? [['people', 'People']] : []).concat([['codex', G().journalName ? G().journalName() : 'Codex'], ['you', evolve ? 'You · choose an evolution' : 'You'], ['records', records], ['classic', 'Classic view'], ['settings', 'Settings']]);
    return `<div class="pl-sheet-back" data-pl="menu-x"></div><div class="pl-sheet" role="dialog" aria-label="More">
      ${items.map(([k, l]) => `<button type="button" class="pl-row" data-pl-menu="${k}"><span>${esc(l)}</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6E6E66" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>`).join('')}
      <button type="button" class="pl-text" data-pl="menu-x">Close</button></div>`;
  }
  // The always-in-reach verbs (exile, case file, titan, phoenix link) are
  // the classic self bar's; render and wire the same buttons here.
  function selfBar(st, opts) {
    try { const h = UI().selfBarHTML ? UI().selfBarHTML(st, opts) : ''; return h ? `<div class="pl-self">${h}</div>` : ''; }
    catch (e) { console.warn('[playloop] self bar', e); return ''; }
  }
  function chevron() { return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#F5A524" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>'; }

  // A decision the game is waiting on (beats, shows, contests): one card.
  function decisionCard() {
    const g = G();
    const ac = g.state.activeContest;
    if (!ac || !ac.phases || ac.phase === 'done' || ac.arenaSuspended) return '';
    const phase = ac.phases[ac.phaseIdx || 0];
    if (!phase) return '';
    const title = ac.kind === 'beat' ? (ac.title || 'A decision') : ac.kind === 'show' ? 'A show' : ac.kind === 'summons' ? 'Ratings summons' : 'A contest';
    const text = String(phase.text || '').split('\n').filter(Boolean).map(l => `<p>${esc(l)}</p>`).join('');
    const btns = (phase.choices || []).map((c, i) => `<button type="button" class="pl-choice" data-pl-contest="${i}"><span>${esc(c.label)}</span>${c.sub ? `<small>${esc(c.sub)}</small>` : ''}</button>`).join('');
    // The commentary said since the last press (the show's booth, the
    // System): the last two lines ride on the card, as the classic ticker.
    let said = '';
    try {
      const items = (g.playLines ? g.playLines(ui.mark, true) : []).filter(it => /\u{1F4FA}/u.test(it.text)).slice(-2);
      if (items.length) said = `<div class="pl-commentary">${items.map(it => `<p>${esc(castBody(it.text))}</p>`).join('')}</div>`;
      if (items.length && g.playShow) g.playShow(items, 'contest');
    } catch (e) { console.warn('[playloop] commentary', e); }
    return `<div class="pl-card pl-decision"><div class="pl-eyebrow">${esc(String(title).replace(/^[^A-Za-z"]+/, ''))}</div><div class="pl-body">${text}</div>${said}<div class="pl-choices">${btns}</div></div>`;
  }
  // What decisionCard and troubleCard would draw, read without drawing
  // (decisionCard also shows the booth's commentary).
  function waitsOnYou() {
    const g = G();
    const ac = g.state.activeContest;
    const phase = ac && ac.phases && ac.phase !== 'done' && !ac.arenaSuspended ? ac.phases[ac.phaseIdx || 0] : null;
    return !!phase || !!g.pendingEncounter;
  }
  function troubleCard() {
    const g = G();
    // The classic panel's three (app.js renderPanel), read by journeys
    // troubleRead: in the tent with you, drawn by the feast's smoke (which
    // the watch may drive off), or out of the thicket.
    const t = g.troubleRead ? g.troubleRead() : null;
    if (t) {
      const nm = cap(t.name || 'something big');
      return `<div class="pl-card pl-trouble"><div class="pl-eyebrow">Trouble</div><h2>${esc(nm)}</h2><p>${esc(t.why)}</p><div class="pl-choices">${t.choices.map(c => `<button type="button" class="pl-choice${c.id === 'face' ? ' danger' : ''}" data-pl-trouble="${esc(c.id)}"><span>${esc(c.label)}</span>${c.sub ? `<small>${esc(c.sub)}</small>` : ''}</button>`).join('')}</div></div>`;
    }
    return '';
  }
  // ---------- dawn ----------
  const KIND_ICON = {
    forage: '<path d="M6 18c0-7 5-12 12-12 0 7-5 12-12 12z"/><path d="M6 18l7-7"/>',
    hunt: '<circle cx="12" cy="12" r="7"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
    explore: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    visit: '<circle cx="9" cy="8" r="3"/><path d="M3 19c0-3 3-5 6-5s6 2 6 5"/><path d="M16 5a3 3 0 010 6M21 19c0-2-1-4-4-5"/>',
  };
  // What the day is for, never which track it feeds (growth is felt, not named).
  const KIND_SUB = { forage: 'What grows', hunt: 'What runs', explore: 'What lies past', visit: 'Social' };
  // What the night brought (nightWord.js): its first line under the day's
  // header, the rest in an opened list in place of the map, each with the way
  // to act on it when there is one. The broadcast's lines follow it there.
  // First light's strip and list: who left or died, the night word, the
  // broadcast, then lines said overnight no screen showed; one strip, one
  // list, nothing twice.
  const STRIP_CHARS = 38; // what one strip line holds at 390 px before it is cut
  function dawnCount(word, morning) {
    return (morning.gone || []).length + word.length + morning.top.length + morning.rest.length + (morning.miss || []).length + (morning.missMore || []).length;
  }
  function nightStrip(word, morning, open) {
    const gone = morning.gone || [], cast = morning.top.concat(morning.rest), miss = morning.miss || [], ask = morning.missAsk || [];
    // An ask that is due by a day (the audience trial: systemFeed missRank)
    // leads the strip after who left or died: it is a decision, not news.
    const first = gone.length ? gone[0] : ask.length ? ask[0] : word.length ? (word[0].short || word[0].text) : cast.length ? castBody(cast[0]) : miss[0];
    if (!first) return '';
    const more = dawnCount(word, morning) - 1;
    // A lone line longer than the strip shows is cut ("..."): it opens to be
    // read whole, never a disabled strip (a reveal learned overnight, C2).
    const cut = String(first).length > STRIP_CHARS;
    const tag = open ? (word.length ? 'Map' : 'Fewer') : more ? `+${more} more` : word.length || cut ? 'Read' : '';
    return `<button type="button" class="pl-cast-strip${word.length ? ' pl-night-strip' : ''}" data-pl="dawn-cast"${more || word.length || cut ? '' : ' disabled'}><span class="pl-cast-line">${esc(first)}</span>${tag ? `<small>${tag}</small>` : ''}</button>`;
  }
  function nightList(word, morning) {
    const gone = morning.gone || [], cast = morning.top.concat(morning.rest), miss = morning.miss || [];
    // One list, scrolled as one inside the screen (pl-dawn-list): each section
    // scrolled on its own before, and three long ones ran Set out off the
    // phone (w15's list, w11 2026-12-26).
    const sec = (cls, eyebrow, body) => body ? `<div class="pl-sec ${cls}"><div class="pl-eyebrow">${eyebrow}</div><div class="pl-cast-lines whole">${body}</div></div>` : '';
    return `<div class="pl-pad pl-dawn-list">${sec('pl-gone', 'Gone from Haven', gone.map(t => `<p class="pl-cast-line">${esc(t)}</p>`).join(''))}${sec('pl-cast', 'First light', word.map(w => `<p class="pl-cast-line">${esc(w.text)}</p>${w.go ? `<button type="button" class="pl-choice" data-pl-word="${esc(w.go.kind)}" data-vid="${esc(w.go.vid || '')}"><span>${esc(w.go.label)}</span></button>` : ''}`).join(''))}${sec('pl-cast', 'On the broadcast overnight', cast.map(t => `<p class="pl-cast-line">${esc(castBody(t))}</p>`).join(''))}${sec('pl-missed', 'Said overnight', miss.map(t => `<p class="pl-cast-line">${esc(t)}</p>`).join(''))}${sec('pl-missed pl-also', 'Also said overnight', (morning.missMore || []).map(t => `<p class="pl-cast-line">${esc(t)}</p>`).join(''))}</div>`;
  }
  function dawnScreen(st) {
    const g = G();
    // The bearer died in the night: who fell comes first, alone, until Carry on.
    const fallen = fallenCard();
    if (fallen) return `<div class="pl pl-dawn has-card"><div class="pl-art short">${sceneSVG('haven', 0, 4, 4, { label: 'Haven' })}<div class="pl-art-menu">${menuBtn()}</div></div>
      <div class="pl-pad"><div class="pl-title"><h1>Day ${esc(st.day)}</h1><span>First light</span></div>${fallen}</div>${menuSheet()}</div>`;
    // Out at dusk (C4): the same choice of a day out, read for the dark.
    const dark = (g.dayPart || 0) >= 2;
    const when = dark ? 'dark' : 'light';
    const kinds = g.journeyKinds();
    const shown = ['forage', 'hunt', 'explore', 'visit'];
    // Someone is at the door to walk out with you (nightWord.js): theirs is
    // the first way out shown that morning; the others are under "Another way".
    let meet = null, word = [];
    if (!dark) {
      try { meet = g.dawnMeetingPlan ? g.dawnMeetingPlan() : null; word = g.nightWord ? g.nightWord() : []; }
      catch (e) { console.warn('[playloop] night word', e); }
    }
    // The stage's headliners last reported (stageBeats.js), as at Haven in the classic view.
    try { const hl = g.stageHeadlinerLine ? g.stageHeadlinerLine() : ''; if (hl) word = word.concat([{ kind: 'headliner', text: hl, short: g.stageHeadlinerLine(true) }]); } catch (e) { console.warn('[playloop] headliners', e); }
    // A grab announced (contests.js pendingContest): who, and when, leads first light (playloop-contest.js).
    try { const cd = S.PlayLoopContest && S.PlayLoopContest.countdown(g); if (cd) word = [{ kind: 'contest', text: cd }].concat(word); } catch (e) { console.warn('[playloop] contest countdown', e); }
    if (meet && ui.meetDay !== st.day) { ui.meetDay = st.day; ui.pick = 'forage'; ui.plan = 0; }
    if (ui.meetNo && ui.meetNo.day === st.day) word = [{ kind: 'meet', text: ui.meetNo.line }].concat(word.filter(w => w.kind !== 'meet'), word.filter(w => w.kind === 'meet'));
    // A run in through Haven's gate (edgeRun): the gate's line, not the one
    // from before the fight; a beat it brought (the breach) is answered first.
    if (ui.gateSaid && ui.gateSaid.day === st.day) word = [{ kind: 'gate', text: ui.gateSaid.line }].concat(word);
    // A beat answered this morning (the System's trial): how it went leads the strip.
    if (ui.beatSaid && ui.beatSaid.day === st.day) word = [{ kind: 'beat', text: ui.beatSaid.line }].concat(word);
    if (!kinds.find(k => k.id === ui.pick && (k.plans.length || (k.id === 'forage' && meet)))) {
      const first = kinds.find(k => shown.includes(k.id) && k.plans.length);
      if (first) { ui.pick = first.id; ui.plan = 0; }
    }
    const kind = kinds.find(k => k.id === ui.pick) || kinds[0];
    const plans = (kind && kind.id === 'forage' && meet ? [meet] : []).concat(kind ? kind.plans : []);
    if (ui.plan >= plans.length) ui.plan = 0;
    // A known place picked on the map (journeyPlanPick, the lead
    // 2026-12-25): dawn only, for the kind already chosen; the same planner
    // as the offered ways. Unreachable: the card says why, no Set out.
    let pick = null;
    if (!dark && ui.tap && ui.tap.day === st.day && kind && ui.tap.kind === kind.id) {
      try { pick = g.journeyPlanPick ? g.journeyPlanPick(kind.id, ui.tap.x, ui.tap.y) : null; } catch (e) { console.warn('[playloop] map pick', e); }
    }
    if (!pick) ui.tap = null;
    const plan = pick ? (pick.plan || null) : (plans[ui.plan] || null);
    // The season shows only as well as you know it ("If you don't know, it
    // doesn't show"): placeKnown 2 names it, 1 is a guess, 0 shows nothing.
    let season = '';
    try {
      const pk = g.placeKnown && g.placeKnown();
      const se = g.season && g.season();
      if (pk && se && se.id && pk.season >= 1) season = cap(se.id) + (pk.season >= 2 ? '' : '?');
    } catch (e) { console.warn('[playloop] season', e); }
    const head = `${season ? esc(season) + ' · ' : ''}${esc(partLabel(g, st))}`;
    const routeTxt = pick && pick.why ? esc(cap(g.journeyPlaceName(ui.tap.x, ui.tap.y))) : plan && plan.outing ? esc(cap(plan.spot)) : plan ? plan.names.map(esc).join(' → ') : 'Nothing known that way yet.';
    // The worst risk you know of on the way (placeRisk reads only what you
    // have seen and met there). A known killer on the route is shown.
    // Its reason, in the few words the one who heard it knows (placeRisk
    // say: "the Jaguar that killed Gina"), gets its own line under the
    // route (w9 2026-12-24): a ground where one of yours died no longer
    // reads the same as one where something was only seen.
    let worst = '', nightNew = false, worstSay = '';
    try {
      for (const p of (plan ? plan.path : [])) {
        const r = g.placeRisk(p.x, p.y, when);
        if (r.darkUnknown) nightNew = true;
        if (r.level === 'high') { worst = 'high'; worstSay = r.say || ''; break; }
        if (r.level === 'some' && worst !== 'some') { worst = 'some'; worstSay = r.say || ''; }
      }
    } catch (e) { console.warn('[playloop] route risk', e); }
    const riskWord = worst === 'high' ? '<em class="danger">Risk high</em>' : worst === 'some' ? 'Risk some' : '';
    const whyLine = riskWord && worstSay ? `<span class="pl-why">${riskWord} · ${esc(cap(worstSay))}</span>` : '';
    // Last time there was no way to the green from the side this route comes
    // in by (journeys noWay, w9 2026-12-25): the bearer's own finding, on its
    // own line like the risk's reason (the route's line is full on a phone).
    const noWayLine = plan && plan.noWay && !plan.outing ? '<span class="pl-why">No way to the green from this side last time</span>' : '';
    let riskTxt = riskWord && !whyLine ? ' · ' + riskWord : '';
    const heldNote = S.PlayLoopHeld ? S.PlayLoopHeld.routeNote(g, plan) : '';
    // With landmarks on the map, one key carries the rings' shapes too (lmKey).
    const mk = lmKey(g), markKey = mk.html;
    const ringKey = !mk.rings && S.PlayLoopHeld && S.PlayLoopHeld.legend ? S.PlayLoopHeld.legend(g) : '';
    if (heldNote) riskTxt += ` · <em class="danger">${esc(heldNote)}</em>`;
    // What the far end is known to give (placeLore), for a day of getting.
    let gives = '';
    try {
      const want = { forage: 'forage', hunt: 'hunt' }[kind && kind.id];
      const ly = want && plan && g.placeYield ? g.placeYield(plan.target.x, plan.target.y, when) : null;
      const a = ly && ly.acts[want];
      if (a) gives = ` · ${cap(a.word)} ${LORE_ACT[want]}${ly.knownWord ? ', ' + ly.knownWord.toLowerCase() : ''}`;
      else if (ly && ly.knownWord) gives = ` · ${ly.knownWord}`;
      // A spot you found and haven't worked yet (journeys offers it first).
      if (plan && plan.outing) gives = plan.withName === 'them' ? ' · They walk with you' : ` · ${plan.withName} beside you`;
      // A known landmark's own words (landmarkRowWords) go on their own line
      // under the route (spotLine): a den's "what was at its mouth, day N"
      // does not fit the route's one line on a phone.
      else if (plan && plan.target && plan.target.spotSay) gives = '';
      else if (plan && plan.target && plan.target.spot) gives = ` · ${cap(plan.target.spot)}, ${plan.target.spotHeard ? 'heard of' : 'not yet worked'}`;
    } catch (e) { console.warn('[playloop] route lore', e); }
    // The seen blocks on the way and what each takes (journeys crossings,
    // game.js blockCrossing): a known cost is on the plan, not met on arrival.
    const spotLine = plan && !plan.outing && plan.target && plan.target.spotSay ? `<p class="pl-who pl-spot">${esc(cap(plan.target.spotSay))}</p>` : '';
    // The map gives up the room the lines under the route take (--who, as
    // for the company lines): a spot's line is one row, or two when long.
    const spotRows = spotLine ? (String(plan.target.spotSay).length > 44 ? 2 : 1) : 0;
    const crossTxt = plan && (plan.crossings || []).length ? ' · ' + esc(crossWords(plan.crossings)) : '';
    // The walk, in words that stay true whatever is done there (journeys
    // backBy). Night and the next day in the words people use for a trip's
    // end when they leave (villager-objectives tripBackWord: late tonight).
    const backTxt = { 'after dark': 'home late tonight', 'not tonight': 'not home until tomorrow' }[plan && plan.backBy] || (plan && plan.backBy);
    // Whoever walks out with you: will they stand, as far as you know them.
    // A hunt: everyone who goes with you, those who run first.
    let outWord = '', company = [];
    try { if (plan && plan.outing && g.standWord) outWord = g.standWord(plan.outing);
      else if (plan && ui.pick === 'hunt' && g.companyWords) company = g.companyWords(); } catch (e) { console.warn('[playloop] stand word', e); }
    const meta = pick && pick.why ? `<span class="pl-pick-why">${esc(pick.why)}</span>` : plan ? `${plan.legs ? `${plan.legs} ${plan.legs === 1 ? 'leg' : 'legs'} · ` : ''}${esc(backTxt)}${crossTxt}${esc(gives)}${riskTxt}` : '';
    const whoPx = company.length * 21 + (spotRows ? 4 + spotRows * 17 : 0) + (noWayLine ? 18 : 0) + (markKey ? 21 : 0); // the marks' key: one line (lmKey)
    const btns = shown.map(id => {
      const k = kinds.find(kk => kk.id === id);
      const on = id === ui.pick;
      const sub = id === 'forage' && meet ? `With ${esc(meet.withName)}` : id === 'visit' && k && k.plans[0] ? `${esc(k.plans[0].target.name || 'A village')}` : (k && k.plans.length ? KIND_SUB[id] : 'Nothing known');
      return `<button type="button" class="pl-kind${on ? ' on' : ''}" data-pl-kind="${id}" ${k && (k.plans.length || (id === 'forage' && meet)) ? '' : 'disabled'} aria-pressed="${on}">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${KIND_ICON[id]}</svg>
        <span><b>${esc(k ? k.label : id)}</b><small>${sub}</small></span></button>`;
    }).join('');
    const other = pick ? `<button type="button" class="pl-text" data-pl="other">Back to the ways offered</button>` : plans.length > 1 ? `<button type="button" class="pl-text" data-pl="other">Another way (${ui.plan + 1}/${plans.length})</button>` : '';
    const pending = decisionCard() || troubleCard();
    // First light on the broadcast: the best line said overnight; the rest
    // open as a list in place of the map (systemFeed.js). Taken once a day.
    let morning = ui.dawnCast && ui.dawnCast.day === st.day ? ui.dawnCast : null;
    if (dark) morning = { day: st.day, top: [], rest: [] }; // first light's line, not dusk's
    if (!morning) {
      // With word from the night, the broadcast is read in the opened list.
      try { const r = word.length && g.feedTake ? g.feedTake(st.day, 0, 'dawn') : g.feedDawn ? g.feedDawn(st.day) : { top: [], rest: [] }; morning = ui.dawnCast = { day: st.day, top: r.top || [], rest: r.rest || [] }; }
      catch (e) { console.warn('[playloop] dawn broadcast', e); morning = { day: st.day, top: [], rest: [] }; }
    }
    // What was said overnight that no screen showed (a snare's catch, who
    // left: systemFeed.js missedDawn) and who left or died (betrayal.js
    // departuresTake, B3) ride the same strip and list as the night word.
    if (!morning.miss) { try { const r = !dark && g.missedDawn ? g.missedDawn(st.day) : { top: [], rest: [] }; morning.miss = (r.top || []).concat(r.rest || []); morning.missMore = r.more || []; morning.missAsk = r.asks || []; } catch (e) { console.warn('[playloop] dawn missed', e); morning.miss = []; } }
    if (!morning.gone) { try { morning.gone = !dark && g.departuresTake ? g.departuresTake(st.day, 'dawn') : []; } catch (e) { console.warn('[playloop] dawn departures', e); morning.gone = []; } }
    const castOpen = !!ui.dawnCastOpen && dawnCount(word, morning) > 0;
    const strip = nightStrip(word, morning, castOpen);
    const castList = castOpen ? nightList(word, morning) : '';
    return `<div class="pl pl-dawn${strip && !pending ? ' cast' : ''}${castList && !pending ? ' listopen' : ''}"${whoPx ? ` style="--who:${whoPx}px"` : ''}>
      <header class="pl-head"><div><div class="pl-sub">${head}</div><h1>Day ${esc(st.day)}</h1></div><div class="pl-head-r">${menuBtn()}${meters(st)}</div></header>
      ${pending ? '' : strip}
      ${pending ? `<div class="pl-pad">${pending}</div>` : `${castOpen ? castList : `
      <section class="pl-mapcard"><div class="pl-map">${mapSVG(plan, dark ? undefined : (ui.tap ? { x: ui.tap.x, y: ui.tap.y } : null))}</div>
        ${ringKey ? `<p class="pl-ringkey">${esc(ringKey)}</p>` : ''}${markKey}
        <div class="pl-route"><b>${routeTxt}</b><span>${meta}</span>${whyLine}${spotLine}${noWayLine}${dark ? `<p class="pl-dark">${nightNew ? 'You have never walked this way after dark. ' : ''}After dark the night cast is out, and every step is riskier.</p>` : ''}${outWord ? `<p class="pl-who">${esc(outWord)}</p>` : ''}${company.map(c => `<p class="pl-who">${esc(c.name)}: ${esc(c.word)}</p>`).join('')}</div>${other}</section>
      <div class="pl-kinds">${btns}</div>`}
      <div class="pl-foot"><button type="button" class="pl-primary" data-pl="setout" ${plan ? '' : 'disabled'}>${plan && plan.outing ? `Go with ${esc(plan.withName)}` : 'Set out'}</button>
        <button type="button" class="pl-text" data-pl="stay">${dark ? 'Stay in tonight' : 'Stay and tend Haven'}</button></div>`}
      ${menuSheet()}</div>`;
  }

  // ---------- a place ----------
  // The quiet woods asks now (evQuietWoods): it leads the place's actions.
  const ACTION_ORDER = ['Investigate the quiet woods', 'Fight', 'Hunt', 'Stalk', 'Forage', 'Search', 'Drink', 'Fill water (1L)', 'Fish', 'Gather fallen', 'Use', 'Examine', 'Prune branches', 'Cut down (big job)', 'Clear brush (a while)', 'Start a fire (big job)', 'Pitch tent', 'Set up camp', 'Rest (a while)', 'Rest'];
  const ACTION_META = {
    Forage: 'Gather what grows', Drink: 'A few minutes', 'Fill water (1L)': 'A few minutes', Fish: 'An hour, line in', 'Gather fallen': 'Firewood',
    Search: 'Go through it', Examine: 'Look closely', Use: '', Hunt: 'Go after it', Stalk: 'Quietly', 'Rest (a while)': 'A while', Rest: 'A while',
    get 'Investigate the quiet woods'() { const w = G().timeWords(128); return w.replace(/^./, c => c.toUpperCase()) + ', tracking them'; }, 'Start a fire (big job)': 'Big job', 'Pitch tent': 'Shelter', 'Set up camp': 'A camp out here', 'Cut down (big job)': 'Big job', 'Prune branches': 'Wood', 'Clear brush (a while)': 'A while',
  };
  const LORE_ACT = { forage: 'forage', hunt: 'hunting', fish: 'fishing', salvage: 'salvage' };
  function actionLabel(a) {
    if (a.label === 'Forage') {
      try {
        const t = G().playerTile();
        if (t.knownPlant && G().plantKnown && G().plantKnown(t.knownPlant)) return 'Gather ' + String(G().plantCalledName(t.knownPlant)).toLowerCase();
      } catch (e) { console.warn('[playloop] forage label', e); }
    }
    return a.label.replace(/\s*\((big job|a while|1L)\)/, '');
  }
  function placeScreen(st) {
    const g = G();
    const j = g.state.journey;
    const x = g.map.px, y = g.map.py;
    const t = g.tileAt(x, y);
    const village = (g.state.otherVillages || []).find(v => v.x === x && v.y === y && v.generated);
    const kindArt = village ? 'village' : t.type;
    const name = g.journeyPlaceName(x, y);
    const rec = g.placeRecord(x, y);
    const when = (g.dayPart || 0) >= 2 ? 'dark' : 'light';
    const risk = g.placeRisk(x, y, when);
    const info = g.tileInfo ? g.tileInfo(x, y) : { text: '' };
    const visits = rec.visits <= 1 ? 'First visit' : rec.visits === 2 ? 'Second visit' : `${rec.visits} visits`;
    // What the place has given, as far as anyone who came back knows
    // (placeLore): how well known it is, and the best of what it gives.
    let lore = null;
    try { lore = g.placeYield ? g.placeYield(x, y, when) : null; } catch (e) { console.warn('[playloop] lore', e); }
    const gives = lore && lore.best && lore.best.level > 0 ? `${cap(lore.best.word)} ${LORE_ACT[lore.best.act] || lore.best.act}` : '';
    const known = (lore && lore.knownWord) || visits;
    // Risk is what survivors know of this place (placeRisk); never visited
    // and never told of, it shows nothing.
    const riskWord = risk.level === 'high' ? '<em class="danger">Risk high</em>' : risk.level === 'some' ? 'Risk some' : risk.level === 'low' ? 'Risk low' : '';
    // High or some, with a reason known: said on its own line (placeRisk say).
    const placeWhy = (risk.level === 'high' || risk.level === 'some') && risk.say ? `<span class="pl-why">${riskWord} · ${esc(cap(risk.say))}</span>` : '';
    const riskTxt = placeWhy ? '' : riskWord;
    const jkind = j ? (j.kind === 'home' ? 'Heading home' : cap(j.kind)) : 'Out';
    const food = pct(st.kcal, st.kcalCap || 2400), water = pct(st.hydration, 100);
    // Route bar: the planned stops, then Home.
    // One stop per place (journeys.js routeStops): two trail tiles are one "The old trail".
    const stops = j ? g.journeyRouteStops(j.path, j.at) : [];
    if (!j || j.kind !== 'home') stops.push({ name: 'Home', done: false, here: false });
    const bar = stops.slice(-5).map(s => `<div class="pl-stop${s.done || s.here ? ' lit' : ''}${s.here ? ' here' : ''}"><i></i><span>${esc(s.name)}</span></div>`).join('');
    const next = j && j.at < j.path.length ? j.path[j.at] : null;
    const nextName = next ? g.journeyPlaceName(next.x, next.y) : '';
    // What's here, from the real cellActions.
    let acts = [];
    try { acts = g.areaActions(); } catch (e) { console.warn('[playloop] areaActions', e); }
    acts = acts.filter(a => a.label !== 'Fight'); // a monster here is met as the encounter's own choices
    // Hunting, fishing and foraging as the grid played them (playloop-field.js).
    const fv = S.fieldView ? S.fieldView(j ? j.kind : '') : null;
    if (fv) acts = acts.filter(a => !fv.drop[a.label]);
    ui.fieldPlace = fv ? fv.place : null;
    const salvage = /^(ruin|building|cache|street|plaza)$/.test(t.type);
    const rank = (a) => (salvage && a.label === 'Search') ? -1 : (ACTION_ORDER.indexOf(a.label) + 1 || 99);
    acts.sort((a, b) => rank(a) - rank(b));
    // The animal here, named only as well as the codex knows it.
    let animalDesc = '';
    try {
      const an = g.state.scholar.animal;
      const def = an && (g.data.animals || []).find(d => d.id === an.id);
      if (def) animalDesc = cap(g.encDescribeAnimal ? g.encDescribeAnimal(def) : (def.description || 'an animal'));
    } catch (e) { console.warn('[playloop] animal', e); }
    // A monster here is met in this screen (standoff.js): hidden, it is not
    // drawn (you would not know); any other is drawn where it stands, and
    // what you can do about it comes first among the choices.
    const pending0 = decisionCard() || troubleCard() || ui.block;
    let sd = null;
    try { sd = (!pending0 && g.standoffRead) ? g.standoffRead() : null; } catch (e) { console.warn('[playloop] standoff', e); }
    const enc = sd && sd.shown ? sd : null;
    const unseen = !!enc && (enc.aware === 'unaware' || enc.aware === 'lost');
    const watched = !!enc && !unseen && enc.aware !== 'fearful';
    const LORE_FOR = { Forage: 'forage', Search: 'salvage', Fish: 'fish', Hunt: 'hunt', 'Fill water (1L)': 'water' };
    const lastFor = (a) => { const k = LORE_FOR[a.label]; const r = k && lore && lore.acts[k]; return r ? r.short : ''; };
    const metaFor = (a) => watched ? 'It sees you do it' : (((a.label === 'Hunt' || a.label === 'Stalk') && animalDesc) ? animalDesc : (lastFor(a) || ACTION_META[a.label] || ''));
    const actBtn = (a) => `<button type="button" class="pl-choice" data-pl-act="${esc(a.raw)}" data-cx="${a.cx}" data-cy="${a.cy}"><span>${esc(actionLabel(a))}</span><small>${esc(metaFor(a))}</small></button>`;
    // THE ONE READER (game.js blockCrossing): the card offers exactly the
    // crossing the journey planner counts on, at the cost the engine charges.
    const crossing = ui.block ? blockCross(ui.block) : null;
    const blockCard = ui.block ? `<div class="pl-card pl-trouble"><div class="pl-eyebrow">The way is blocked</div><p>${esc(blockText(ui.block))}</p><div class="pl-choices">${crossing && crossing.can ? `<button type="button" class="pl-choice" data-pl="clear"><span>${esc(crossing.label)}</span><small>${esc(crossCostText(crossing))}</small></button>` : ''}<button type="button" class="pl-choice" data-pl="home"><span>Turn for home</span></button></div></div>` : '';
    // Making camp is a commitment (Steve 2026-10-07: confirm before setting
    // up camp); the classic confirm's words and its honest loss (game.js
    // campAbandonLoss), asked on this screen, not in a browser dialog.
    let campCard = '';
    if (ui.campAsk && !ui.block) {
      const old = g.state.camp, abandon = old && (old.px !== x || old.py !== y);
      let loss = '';
      if (abandon) {
        let l = { tents: 1, fires: 1 };
        try { l = g.campAbandonLoss ? g.campAbandonLoss(old.px, old.py) : l; } catch (e) { console.warn('[playloop] camp loss', e); }
        loss = `Your old camp goes: ${l.tents > 1 ? `its ${l.tents} tents are wrecked` : l.tents === 1 ? 'its tent is wrecked' : 'it has no tent left to wreck'}, ${l.fires > 1 ? `its ${l.fires} fires die` : l.fires === 1 ? 'its fire dies' : 'its fire is already cold'}. `;
      }
      campCard = `<div class="pl-card pl-decision"><div class="pl-eyebrow">Make camp here?</div><div class="pl-body"><p>${esc(loss + 'Your tent and fire become a camp: a rough, breakable haven. One camp at a time.')}</p></div><div class="pl-choices"><button type="button" class="pl-choice" data-pl="camp-yes"><span>Make camp</span><small>${esc(cap(g.timeWords ? g.timeWords(30) : 'a while'))}</small></button><button type="button" class="pl-choice" data-pl="camp-no"><span>Not now</span></button></div></div>`;
    }
    const pending = decisionCard() || troubleCard() || blockCard || campCard;
    // The encounter's choices: strike, and the moves in this place's space,
    // each saying what it will do. Ordered by where its attention is.
    const encRows = [];
    if (enc) {
      const row = (id, label, why, risky) => `<button type="button" class="pl-choice${risky ? ' risky' : ''}" data-pl-sd="${id}"><span>${esc(label)}</span><small>${esc(why)}</small></button>`;
      // A fight that cannot begin, a titan refusing a lone bearer
      // (standoff.js fight), is not offered: every drawn choice does something.
      const byId = (enc.fight && enc.fight.ok === false) ? {} : { strike: row('strike', unseen ? 'Strike first' : 'Fight', unseen ? 'It moves second' : enc.aware === 'fearful' ? 'Run it down' : 'It knows you are here', false) };
      for (const mv of enc.moves) byId[mv.id] = row(mv.id, mv.label, mv.why, mv.risky);
      const order = ({
        unaware: ['strike', 'close', 'cover', 'back'], lost: ['strike', 'low', 'close', 'back'],
        warning: ['back', 'cover', 'strike', 'close'], wary: ['back', 'strike', 'cover', 'close'],
        watching: ['talk', 'cover', 'back', 'strike', 'close'], coming: ['strike', 'talk', 'cover', 'back', 'close'],
      }[enc.aware] || ['strike']).concat(['talk', 'cover', 'back', 'close', 'low']);
      for (const id of order) if (byId[id] && !encRows.includes(byId[id])) encRows.push(byId[id]);
    }
    // Another village sighted is news, not a clause in the arrival text.
    const recent = ui.msg ? [] : recentLines();
    const sight = recent.find(l => / — \d+ people, \d+ days? in\./.test(l.text)); // campVoices.js campFirstSight
    // With "More here" open the card folds to its heading (whose smoke, how
    // many), so the opened list has the room: under a full card it was two
    // rows tall and the stay sat past its edge (w9 2026-12-25). A tap on the
    // heading opens the news again; arriving, it is read whole.
    const newsText = sight ? showLines([sight], 'place').replace(/^You see smoke on the horizon\.\s*/, '') : '';
    const newsWho = sight ? (/([^.!?]+?) — (\d+) people,/.exec(newsText) || []) : [];
    const newsHead = newsWho[1] ? `${newsWho[1].trim()}, ${newsWho[2]} people` : '';
    // A place crowded past one phone screen (a body, a beast and the news on
    // one ground, r-bodies w9 2026-12-26) folds the news the same way: the
    // beast and the way out stay on the screen, the news is one tap away,
    // and its words stay unread until opened (wire: newsSqueeze).
    ui.newsItem = sight || null;
    const newsFold = !!sight && (ui.more || ui.newsSqueeze) && !ui.newsOpen && !!newsHead;
    ui.newsText = newsText;
    const news = !sight ? ''
      : newsFold ? `<button type="button" class="pl-card pl-news fold" data-pl="news" aria-expanded="false"><span class="pl-eyebrow">Smoke on the horizon</span><span class="pl-news-head">${esc(newsHead)}</span></button>`
      : (ui.more || ui.newsSqueeze) ? `<button type="button" class="pl-card pl-news" data-pl="news" aria-expanded="true"><span class="pl-eyebrow">Smoke on the horizon</span><p>${esc(newsText)}</p></button>`
      : `<div class="pl-card pl-news"><div class="pl-eyebrow">Smoke on the horizon</div><p>${esc(newsText)}</p></div>`;
    // A news card takes a row: two choices under it keep one phone screen.
    const nMain = news ? 2 : 3;
    let lmRows = [];
    try {
      lmRows = (g.landmarkHereActions ? g.landmarkHereActions() : []).map(a => {
        const label = String(a.label || '').replace(/^[^A-Za-z]+/, '');
        const [head, cost] = label.split(/\s*\((.*)\)\s*$/);
        return `<button type="button" class="pl-choice${a.ok === false ? ' dim' : ''}" data-pl-lm="${esc(a.poi)}" data-lm="${esc(a.id)}"${a.ok === false ? ' disabled' : ''}><span>${esc(head)}</span><small>${esc(a.ok === false ? (a.why || '') : (cost || ''))}</small></button>`;
      });
    } catch (e) { console.warn('[playloop] landmark', e); }
    // Another village's fire (C7): the classic village card's own choices,
    // ported, not rebuilt: sit and talk, study their codex, share food, a
    // guest meal, a petition, and the shared ground (split, food, teeth or
    // silence). Each runs the card's own engine call (villageCardAction).
    let vRows = [];
    try {
      const vc = (village && g.villageCard) ? g.villageCard(village.id) : null;
      vRows = ((vc && vc.actions) || []).map(a => {
        const head = String(a.label || '').replace(/^[^A-Za-z]+/, '');
        // Its first clause; a clause ended by a dash loses the dash (w11
        // 2026-12-23: "Link their knowledge to yours —" read as cut off).
        const why = String(a.hint || '').split(/(?<=[.!?—])\s/)[0].replace(/\s*—$/, '');
        return `<button type="button" class="pl-choice${/^deal_threaten$/.test(a.id) ? ' risky' : ''}" data-pl-vc="${esc(a.id)}" data-vg="${esc(a.giftKcal || 0)}"><span>${esc(head)}</span><small>${esc(why)}</small></button>`;
      });
      // The ground question asked ("split it, buy us off, or threaten
      // us?"): its answers come first, on the one screen, not under More.
      const asked = ((vc && vc.actions) || []).map(a => /^deal_/.test(a.id));
      if (asked.some(Boolean)) vRows = vRows.filter((r, i) => asked[i]).concat(vRows.filter((r, i) => !asked[i]));
    } catch (e) { console.warn('[playloop] village card', e); }
    // At their fire you see what the roads did to them (roads.js): a feud
    // with a neighbour (villageFeuding), or a village burned and leaderless
    // (ov.disarray, from a plunder or a titan led through). Said only where
    // the card is (you stand at a fire you have seen); from afar it doesn't show.
    let roadWhy = '';
    try {
      if (village && g.villageCard && g.villageCard(village.id)) {
        const day = (g.state.scholar || {}).day || 0;
        const f = g.villageFeuding ? g.villageFeuding(village.id) : null;
        if (f) roadWhy = `At feud with ${g._roadsName ? g._roadsName(f.a === village.id ? f.b : f.a) : 'a neighbour'}: they raid each other`;
        else if (village.disarray && (village.disarray.until | 0) > day) roadWhy = 'Burned and in disarray: nobody holds them together';
      }
    } catch (e) { console.warn('[playloop] village roads', e); }
    // The bearer's own actions here (placeSkillActions): what only this
    // person can do. A ready one follows the place's first choice; the rest
    // wait in "More here" with the reason.
    const sk = skillRows();
    const actRows = acts.map(actBtn);
    // Held ground (C10, playloop-held.js): its own choices first; its
    // "fight for it" stands in for the standoff's strike.
    const held = S.PlayLoopHeld ? S.PlayLoopHeld.rows(g) : { first: [], later: [], fight: false };
    const encShown = enc ? (held.fight ? encRows.filter(r => r.indexOf('data-pl-sd="strike"') < 0) : encRows) : [];
    let fsTop = [], fsRows = [];
    try { const fsr = PLH() ? PLH().placeRowsSplit() : null; if (fsr) { fsTop = fsr.top; fsRows = fsr.later; } } catch (e) { console.warn('[playloop] field stores', e); }
    const fh = fv ? fv.hunt : [], fo = fv ? fv.other : [];
    // Scattered, at a haven's fire (scatter.js): asking them to take you in
    // is why you walked here; it comes first, before a crow on a branch.
    const askIn = vRows.filter(r => /data-pl-vc="askin"/.test(r));
    const vRest = vRows.filter(r => !/data-pl-vc="askin"/.test(r));
    // Someone walked out here with you: what the two of you came to do.
    let duo = [];
    try { duo = (!enc && g.outingChoices ? g.outingChoices() : []).map(o => `<button type="button" class="pl-choice" data-pl-duo="${esc(o.vid)}"><span>${esc(o.label)}</span><small>${esc(o.sub)}</small></button>`); } catch (e) { console.warn('[playloop] outing', e); }
    // The dead here, known (journeys bodiesHere: found or told): the
    // classic body's five actions, each with its time before the press.
    // The first leads; the rest wait with the place's own under More here.
    let bodies = [];
    try { bodies = g.bodiesHere ? g.bodiesHere() : []; } catch (e) { console.warn('[playloop] bodies', e); }
    // Butcher is the dark one: it waits at the very bottom, never beside
    // Bury and the words as if it were their equal.
    const bodyRows = [], bodyDark = [];
    for (const b of bodies) for (const r of b.rows) (r.dark ? bodyDark : bodyRows).push(`<button type="button" class="pl-choice${r.dark ? ' risky' : ''}${r.ok === false ? ' dim' : ''}" data-pl-body="${esc(b.id)}" data-bv="${esc(r.verb)}"${r.ok === false ? ' disabled' : ''}><span>${esc(r.label)}</span><small>${esc(r.sub || '')}</small></button>`);
    // A beast's carcass here (journeys carcassesHere): its meat and hide wait
    // on the body, searched as a body is, in the same sheet. Search leads
    // with the place's first rows; Look closely waits under More here.
    let carcs = [];
    try { carcs = g.carcassesHere ? g.carcassesHere() : []; } catch (e) { console.warn('[playloop] carcasses', e); }
    const carcRows = [], carcLater = [];
    for (const b of carcs) for (const r of b.rows) (r.verb === 'search' ? carcRows : carcLater).push(`<button type="button" class="pl-choice" data-pl-body="${esc(b.id)}" data-bv="${esc(r.verb)}"><span>${esc(r.label)}</span><small>${esc(r.sub || '')}</small></button>`);
    // A night out (C4, journeys nightOutRead): past dusk the bearer may sleep
    // where they stand, in a tent standing here, by a fire, or on the ground,
    // the bed said before the press (sleepPreview). Never forced: Head home
    // stays. At night it leads; at dusk it follows the place's first choice.
    let night = null;
    try { night = (!enc && !pending0 && g.nightOutRead) ? g.nightOutRead() : null; } catch (e) { console.warn('[playloop] night out', e); }
    const nightWarn = night && night.ok ? night.warnShort || '' : '';
    const nightRow = night && night.ok ? [`<button type="button" class="pl-choice${nightWarn ? ' risky' : ''}" data-pl="sleep-out"><span>${night.bed ? 'Sleep in the tent' : night.quality === 'fireside' ? 'Sleep by the fire' : 'Sleep here'}</span><small>${esc(cap(night.name))}, heals about ${night.heal}${nightWarn ? ' · ' + esc(nightWarn) : ''}</small></button>`] : [];
    const nightLead = (g.dayPart || 0) >= 3 ? nightRow : [], nightLate = (g.dayPart || 0) >= 3 ? [] : nightRow;
    const lead = Math.max(1, (fv && fv.kill) || 0); // a kill's own rows stay together
    const rows = askIn.concat(held.first, encShown, nightLead, duo, bodyRows.slice(0, 1), carcRows.slice(0, 1), fsTop, fh, vRest, lmRows, fo.slice(0, lead), actRows.slice(0, 1), nightLate, bodyRows.slice(1), carcRows.slice(1), held.later, sk.ready, fo.slice(lead), actRows.slice(1), fsRows, sk.later, carcLater, bodyDark);
    // A body's line takes a row's room, as a news card does (one phone screen).
    const nShow = (bodies.length || carcs.length) ? Math.min(nMain, 2) : nMain;
    const main = rows.slice(0, nShow), rest = rows.slice(nShow);
    // Opened, the place's stay and its first patch come straight after the
    // leading rows, so a phone shows them whole without a swipe however many
    // rows wait below (w9 2026-12-25: the stay sat past the list's edge).
    const firstOf = (re) => rest.find(r => re.test(r));
    const lift = main.some(r => /data-pl-fc="patch:/.test(r)) ? [] : [firstOf(/data-pl-fc="patch:/)];
    if (!main.some(r => /data-pl-fc="work:/.test(r))) lift.push(firstOf(/data-pl-fc="work:/));
    const lifted = lift.filter(Boolean);
    const opened = main.concat(lifted, rest.filter(r => !lifted.includes(r)));
    // Leaving: under its eye you walk to the edge first (standoffGoPlan).
    const go = enc ? enc.go : null;
    const goRisky = go && (go.kind === 'caught' || go.kind === 'walk' || go.kind === 'raise') ? ' risky' : '';
    const goDis = go && !go.ok && go.kind === 'blocked' ? ' disabled' : '';
    const goWhy = go && go.why ? `<small>${esc(go.why)}</small>` : '';
    const threat = enc ? `<div class="pl-threat${unseen || enc.aware === 'fearful' ? '' : ' hot'}" role="status"><b>${esc(cap(enc.name))}</b><span>${esc(enc.label)} · ${enc.dist} pace${enc.dist === 1 ? '' : 's'}</span></div>` : '';
    // What this place has taught you (C3), as a quiet line under the
    // message, in the classic perception line's manner (docs/PERCEPTION.md).
    let taught = [];
    try { taught = g.placeTaught ? g.placeTaught(x, y).slice(0, 2) : []; } catch (e) { console.warn('[playloop] lessons', e); }
    // Woken out here: what the night did beside you (nightWord.js), until
    // you have done something about the morning (ui.up, see act).
    let woke = '';
    try { woke = !ui.msg && ui.up !== g.state.scholar.day && g.nightWordHere ? g.nightWordHere().slice(0, 2).map(w => w.text).join(' ') : ''; } catch (e) { console.warn('[playloop] woke', e); }
    // What a first gift tells you here (giftSense) is a line of its own, in
    // full size, in the room of the place's lesson. It waits for the waking
    // line to be dealt with, so it is never small print under it.
    const sense = !enc && !pending0 && !woke && g.giftSense ? g.giftSense() : '';
    if (sense) taught = [];
    // A body here is said in a line of its own, in the lesson's room: who,
    // as far as the bearer knows them, and since when.
    // It stands beside a gift's sense line, never behind it: on a walk with
    // a gift the dead went unsaid (w6's pinned dice, 2026-12-26).
    const b0 = bodies[0];
    const c0 = !b0 && carcs[0];
    const bodyLine = c0 ? `${cap(c0.who)} lies dead here, ${c0.when}.${carcs.length > 1 ? ` ${carcs.length - 1} more carcass${carcs.length > 2 ? 'es' : ''} with it.` : ''}` : b0 ? `${b0.ash ? (b0.who ? cap(String(b0.who).split(' ')[0]) + "'s ashes lie" : 'Ashes lie') : (b0.who ? cap(b0.who) + ' lies' : b0.looks ? cap(b0.looks) + ', lies' : 'Someone you don\'t recognize lies')} here, ${b0.when}.${bodies.length > 1 ? ` ${bodies.length - 1} more dead with them.` : ''}` : '';
    if (bodyLine) taught = [];
    // A landmark here is named in the lesson's room, first (journeys
    // landmarkHereLine): its choices alone left a guarded den, a worked
    // place or a visited hut unnamed. Not while its guardian faces you: the
    // standoff names it.
    let lmLine = '';
    try { lmLine = !bodyLine && !sense && !enc && g.landmarkHereLine ? g.landmarkHereLine() : ''; } catch (e) { console.warn('[playloop] landmark line', e); }
    // What you notice here (C3: perceive.js perceptionHints, the classic
    // line under the grid: a tree and what your tools make of it, the
    // water's look, something of yours buried, ground worth a closer look,
    // someone out here), less what this screen says itself: the threat, the
    // animal its hunt row names, the patches its forage rows name, whoever
    // walks with you. It shares the lesson's line: two notes at most.
    let noticed = [];
    try {
      const said = ['withYou'].concat(enc ? ['danger'] : [], fh.length ? ['animal'] : [], fo.some(r => /data-pl-fc="patch:/.test(r)) ? ['forage'] : []);
      noticed = (sense || bodyLine || !g.perceptionHints) ? [] : g.perceptionHints({ skip: said });
    } catch (e) { console.warn('[playloop] noticed', e); }
    // A landmark's name comes first (field lane); what you notice and the
    // lesson share what is left of the two notes.
    const quiet = [lmLine].concat(noticed.slice(0, (taught.length || lmLine) ? 1 : 2), taught.map(l => l.text)).filter(Boolean).slice(0, 2);
    // lately holds back older lines unless one is held open; those it
    // holds back, or that a message or the waking line stands in front of,
    // are never shown, so they stay unread (missed).
    const lineItems = (ui.msg || woke) ? [] : lately(recent.filter(l => l !== sight));
    ui.topItems = lineItems;
    let line = (ui.msg || woke || showLines(lineItems, 'place') || (info.text || '')).replace(/^Travel \d+ tiles? to [^.]*\.\s*(—\s*)?/, '');
    return `<div class="pl pl-place">
      <div class="pl-art">${sceneSVG(kindArt, g.dayPart || 0, x, y, { label: name, creature: creatureHere(sd ? sd.aware : null, enc) })}
        ${threat || (fv && !pending0 ? fv.pill : '')}<div class="pl-pills"><span>${esc(jkind)} · ${esc(partLabel(g, st))}</span><span>Food ${food}% · Water ${water}%</span>${S.PlayLoopFight && S.PlayLoopFight.partyPill ? S.PlayLoopFight.partyPill(g) : ''}</div>
        <div class="pl-art-menu">${menuBtn()}</div></div>
      <div class="pl-pad">
        ${stops.length ? `<div class="pl-stops" style="grid-template-columns:repeat(${Math.min(5, stops.length)},minmax(0,1fr))" role="list" aria-label="Today's route">${bar}</div>` : ''}
        <div class="pl-title"><h1>${esc(name)}</h1><span>${esc(known)}${gives ? ' · ' + esc(gives) : ''}${riskTxt ? ' · ' + riskTxt : ''}${S.PlayLoopHeld ? S.PlayLoopHeld.title(g, x, y) : ''}</span>${placeWhy}${roadWhy ? `<span class="pl-why" data-pl-roadwhy>${esc(roadWhy)}</span>` : ''}</div>
        ${line ? `<p class="pl-line" data-pl="line">${esc(line)}</p>` : ''}
        ${sense && !pending ? `<p class="pl-sense">${esc(sense)}</p>` : ''}
        ${quiet.length && !pending ? `<p class="pl-taught">${esc(quiet.join(' · '))}</p>` : ''}
        ${bodyLine && !pending ? `<p class="pl-taught pl-dead">${esc(bodyLine)}</p>` : ''}
        ${news}
        ${pending || `<div class="pl-choices${ui.more ? ' scroll' : ''}">${(ui.more ? opened : main).join('')}
          ${next ? `<button type="button" class="pl-go${goRisky}" ${enc ? 'data-pl-sd="go"' : 'data-pl="next"'}${goDis}><span>Go on ${nextName === name ? 'along' : 'to'} ${esc(nextName.toLowerCase())}${goWhy}</span>${chevron()}</button>`
            : (enc && !g.journeyAtHome()) ? `<button type="button" class="pl-go${goRisky}" data-pl-sd="home"${goDis}><span>Head home${goWhy}</span>${chevron()}</button>` : ''}</div>`}
        ${selfBar(st, { noTitan: true })}
        <div class="pl-foot-row">${rest.length && !pending ? `<button type="button" class="pl-text left" data-pl="more">${ui.more ? 'Fewer' : `More here (${rest.length})`}</button>` : '<span></span>'}<button type="button" class="pl-text${goRisky}" ${enc ? 'data-pl-sd="home"' : 'data-pl="home"'}${goDis}${go && go.why ? ` title="${esc(go.why)}"` : ''}>${g.journeyAtHome() || (enc && !next) ? '' : 'Head home'}</button></div>
      </div>${menuSheet()}</div>`;
  }
  // The character's own actions as choices (journeys placeSkillActions):
  // ready ones say what they do, the rest why not.
  function skillRows() {
    const g = G();
    const out = { ready: [], later: [] };
    let list = [];
    try { list = g.placeSkillActions ? g.placeSkillActions() : []; } catch (e) { console.warn('[playloop] skill actions', e); }
    for (const a of list) {
      // The Market God's Name Your Price opens its own screen (playloop-market.js).
      const mk = S.PlayLoopMarket ? S.PlayLoopMarket.row(a) : null;
      if (mk) { ((a.choice || a.available) ? out.ready : out.later).push(mk); continue; }
      const what = String(a.available ? (a.desc || '') : (a.why || '')).split(/(?<=[.!?])\s/)[0];
      const small = what.length > 56 ? what.slice(0, 54).replace(/\s+\S*$/, '') + '…' : what;
      (a.available ? out.ready : out.later).push(`<button type="button" class="pl-choice${a.available ? '' : ' dim'}" data-pl-sk="${esc(a.id)}"${a.available ? '' : ' disabled'}><span>${esc(a.name)}</span><small>${esc(small)}</small></button>`);
    }
    return out;
  }
  // "Crosses a fallen tree to clear", "... a gap to bridge (4 wood)".
  function crossWords(list) {
    const W = { cut: 'a fallen tree to clear', clear: 'rubble to clear', scramble: 'a washed-out bank to scramble', bridge: 'a gap to bridge' };
    const words = list.map(c => (W[c.how] || 'a block to cross') + (c.wood > 0 ? ` (${c.wood} wood)` : ''));
    return 'Crosses ' + (words.length > 1 ? words.slice(0, -1).join(', ') + ' and ' + words[words.length - 1] : words[0]);
  }
  function blockCross(b) {
    const g = G();
    try { return g.blockCrossing ? g.blockCrossing(b.x ?? b.tx, b.y ?? b.ty, undefined, undefined, { anySide: true }) : null; } catch (e) { console.warn('[playloop] blockCrossing', e); return null; }
  }
  // What the crossing takes, from the reader: time and effort, and wood
  // when it is a bridge.
  function crossCostText(c) {
    const parts = [c.ticks >= 96 ? 'A long job' : 'Takes effort'];
    if (c.wood > 0) parts.push(c.wood + ' wood');
    return parts.join(', ');
  }
  function blockText(b) {
    return b.blockType === 'creek' ? 'The creek runs fast here. No crossing without a bridge or a swim.'
      : b.blockType === 'fallen_tree' ? 'A fallen tree blocks the path.'
      : b.blockType === 'rubble' ? 'Rubble chokes the path.'
      : b.blockType === 'washed_out' ? 'The path is washed out.' : 'Something blocks the path.';
  }

  // ---------- who fell ----------
  // The bearer's death is the biggest moment in a run; it gets its own card
  // until the player carries on, in the engine's own words.
  function fallenCard() {
    const g = G();
    try {
      const lf = g.state.lastFall;
      const lin = g.lineage ? g.lineage() : [];
      if (!lf || lf.n !== lin.length || g.state.fallenSeen === lf.n) return wakeCard();
      const who = lin[lin.length - 1] || {};
      const place = g.journeyPlaceName(lf.x, lf.y);
      const log = (g.log || []).map(e => String((e && e.text) || e));
      const find = (re) => { for (let i = log.length - 1; i >= 0; i--) if (re.test(log[i])) return log[i]; return ''; };
      const dead = find(/is dead —/).replace(/^\S*\s*/, '').replace(/^.*?is dead — [^.]*\.\s*/, '');
      const pick = find(/picks up the journal/);
      const wake = find(/^\S*\s*You wake up somebody else/).replace(/^\S*\s*/, '').replace(/\s*Their hands know.*$/, '');
      // Of what (the lineage keeps the cause), and who carries on now.
      let how = '';
      try { how = who.name && g.departureText ? g.departureText({ name: who.name, how: 'killed', cause: String(who.cause || '').replace(/^the /, '') }) : ''; } catch (e) { console.warn('[playloop] fallen cause', e); }
      if (how === `${who.name} died.` && who.cause) how = /night/i.test(who.cause) ? `${who.name} died in the night.` : `${who.name} died: ${who.cause}.`;
      let next = '';
      try { next = !pick && g.villagerId && g.displayName ? `${String(g.displayName(g.villagerId))} carries on now.` : ''; } catch (e) { console.warn('[playloop] fallen next', e); }
      // Whatever the dead bearer was partway through is said under it: the
      // line the same press left in ui.msg (a day given to a village copies
      // villageAgency's spentWord there). Never spentWord itself, which is
      // not cleared once shown (w5, 2026-12-24).
      const unfinished = ui.msg ? [ui.msg] : [];
      return `<div class="pl-card pl-fallen"><div class="pl-eyebrow">${esc(place)} · Day ${esc(lf.day)}</div>
        <h2>${esc(who.name || 'Your bearer')} is dead</h2>
        <div class="pl-body">${[how, dead, pick, wake, next].concat(unfinished).filter(Boolean).map(t => `<p>${esc(t)}</p>`).join('')}</div>
        <div class="pl-choices"><button type="button" class="pl-choice" data-pl="fallen"><span>Carry on</span></button></div></div>`;
    } catch (e) { console.warn('[playloop] fallen', e); return ''; }
  }

  // Who you are now (villager-roster.js: the classic wake card, its own
  // markup and words): after the death is carried on, the new body's
  // abilities, what it wears and speaks, and what went with the old one,
  // until the player says "I am <name> now" (dismissWakeCard, as the classic
  // card's button). A card from an older death stays unseen and unshown.
  function wakeCard() {
    const g = G();
    try {
      const wc = g.pendingWakeCard ? g.pendingWakeCard() : null;
      if (!wc || !g.wakeCardHTML || (wc.day || 0) < (((g.state.scholar || {}).day || 0) - 1)) return '';
      const first = String(wc.name || '').split(' ')[0] || 'someone else';
      return `<div class="pl-card pl-fallen pl-wake"><div class="pl-eyebrow">Who you are now</div>
        <div class="pl-body">${g.wakeCardHTML(wc)}</div>
        <div class="pl-choices"><button type="button" class="pl-choice" data-pl="wake"><span>I am ${esc(first)} now</span></button></div></div>`;
    } catch (e) { console.warn('[playloop] wake card', e); return ''; }
  }

  // ---------- the counter ----------
  // Raw hauls become food at the counter (the classic prep stash). The most
  // urgent one shows with its real choices; the rest wait under "Everyone at
  // Haven". Same engine calls as the classic panel, same honesty.
  // The counter: the most urgent haul with its three likeliest choices;
  // "More at the counter" opens every other choice (the batch verbs,
  // pemmican, nibbling, asking someone) as an opened list.
  function counterCard() {
    const g = G();
    try {
      // A haul the bearer chose from the counter's list (counterOptions(pick)):
      // held by the thing itself, so the pick follows it as the counter shifts.
      const st0 = g.prepStash ? g.prepStash() : [];
      const pi = ui.counterPick ? st0.indexOf(ui.counterPick) : -1;
      const c = g.counterOptions ? g.counterOptions(pi >= 0 ? pi : undefined) : null;
      if (!c) return '';
      if (ui.counterPick && c.item !== ui.counterPick) ui.counterPick = null;
      // Everything else on the counter, to work instead (the classic counter listed every haul).
      const others = (c.items || []).filter(x => x.idx !== c.idx);
      // The things themselves, as drawn: a pick holds the thing, not an index that can shift.
      ui.counterSeen = others.map(x => st0[x.idx]);
      const otherBtn = (x, i) => `<button type="button" class="pl-choice" data-pl-cpick="${i}"><span>${esc(x.name)}${x.units > 1 ? ' ×' + x.units : ''}</span><small>${esc(x.ready ? 'Ready: pack it' : (x.clock || 'Raw'))}</small></button>`;
      const btn = (o) => `<button type="button" class="pl-choice${o.blocked ? ' dim' : ''}" data-pl-stash="${o.verb}" data-i="${o.idx}"${o.vid ? ` data-vid="${esc(o.vid)}"` : ''}${o.blocked ? ' disabled' : ''}><span>${esc(o.label)}</span>${(o.blocked || o.detail) ? `<small>${esc(o.blocked ? cap(o.blocked) : o.detail)}</small>` : ''}</button>`;
      // Eating it raw stays a choice, but never the one up front when the counter can do better.
      const open = c.options.filter(o => !o.blocked);
      const all = open.filter(o => o.verb !== 'raw').concat(open.filter(o => o.verb === 'raw'), c.options.filter(o => o.blocked));
      const top = all.slice(0, c.putAway ? 1 : 2);
      if (c.putAway) top.push(c.putAway);
      let rest = all.slice(top.length - (c.putAway ? 1 : 0)).concat(c.batch || []);
      // Nothing raw and nothing to shelve: the counter's own choices (unpack
      // the pack, pack food for the road) come up front, never a card of
      // words with its only real press hidden under More (blind play
      // 2026-12-23). Haven's standing choice stays under More.
      if (!top.length) { const up = rest.filter(o => o.verb !== 'hands' && !o.blocked).slice(0, 2); top.push(...up); rest = rest.filter(o => !up.includes(o)); }
      // Haven's hands (journeys.js counterHandsTurn): their standing choice
      // sits under More; a counter that is all theirs needs no card.
      if (!top.length && !rest.some(o => o.verb !== 'hands') && !others.length) return '';
      const h = c.hands || {};
      const who = (h.names || []).length ? (h.names.length > 1 ? h.names.slice(0, -1).join(', ') + ' and ' + h.names[h.names.length - 1] : h.names[0]) : 'Someone at Haven';
      // (Not while the list is open: the list holds the standing choice, and the card stays on one screen.)
      const handsLine = h.waiting && !ui.counterMore ? `<p class="pl-sub">${esc(who)} will see to ${h.waiting} more on the counter.</p>` : '';
      const head = c.item
        ? `<p><b>${esc(g.itemDisplayName ? g.itemDisplayName(c.item) : (c.item.name || 'A haul'))}</b>${c.clock ? ` · ${esc(c.clock)}` : ''}</p>`
        : (c.head || c.full) ? `<p>${esc(c.head || c.full)}</p>` : '';
      // Under the item, and only while the list is shut: open, the card would leave one screen.
      const fullLine = c.item && c.full && !ui.counterMore ? `<p class="pl-sub">${esc(c.full)}</p>` : '';
      const list = ui.counterMore ? top.concat(rest) : top;
      const otherRows = ui.counterMore && others.length ? `<div class="pf-sec">Something else on the counter</div>${others.map((x, i) => otherBtn(x, i)).join('')}` : '';
      const nMore = rest.length + others.length;
      const toggle = `<div class="pl-foot-row">${nMore ? `<button type="button" class="pl-text left" data-pl="counter-more">${ui.counterMore ? 'Fewer' : `More at the counter (${nMore})`}</button>` : '<span></span>'}<button type="button" class="pl-text" data-pl="classic">Everyone at Haven</button></div>`;
      return `<div class="pl-card pl-decision pl-counter"><div class="pl-eyebrow">On the counter${c.more > 0 ? ` · ${c.more} more` : ''}</div>
        <div class="pl-body">${head}${fullLine}${handsLine}</div>
        <div class="pl-choices${ui.counterMore ? ' scroll' : ''}">${list.map(btn).join('')}${otherRows}</div>${toggle}</div>`;
    } catch (e) { console.warn('[playloop] counter', e); return ''; }
  }

  // The garden: what it needs now (harvest, tend, sow, a new bed), with
  // the classic panel's gates and costs (Game.gardenChoices). Sowing opens
  // the seeds you hold as a list. Shown when something can be done, or
  // when the player opened it (the Garden place action).
  // The garden's choices: what can be done first, two up front, the rest
  // under "More in the garden" (one phone screen, as the counter).
  function gardenRows(choices) {
    const ordered = choices.filter(c => c.ok).concat(choices.filter(c => !c.ok));
    const list = ui.gardenMore ? ordered : ordered.slice(0, 2);
    return list.map(c => `<button type="button" class="pl-choice${c.ok ? '' : ' dim'}" data-pl-garden="${c.id}"${c.ok ? '' : ' disabled'}><span>${esc(c.label)}</span>${c.reason || c.note ? `<small>${esc([c.note, c.reason].filter(Boolean).join('. '))}</small>` : ''}</button>`);
  }
  function gardenCard(force) {
    const g = G();
    try {
      const gc = g.gardenChoices ? g.gardenChoices() : null;
      if (!gc) return '';
      // When the garden took you out of the hall, the card stays up: its
      // close is the way back in (the pantry and stores are in the hall;
      // the play loop has no door).
      const outside = !!ui.gardenOut && !g.state.scholar.insideHaven;
      // It comes up by itself only when the beds need a decision: ripe, a
      // dead bed to clear, weeds with nobody keeping the beds, or an empty bed
      // and seed worth sowing (gardenChoices raise). A plain bed that would
      // give little waits for the Garden action.
      const needs = gc.raise;
      if (!ui.garden && !outside && !needs && !force) return '';
      const gs = gc.status;
      const head = `${gs.count}/${gs.capacity} beds${gs.ripe ? ` · ${gs.ripe} ripe` : ''}${gs.empty ? ` · ${gs.empty} empty` : ''}${gs.dead ? ` · ${gs.dead} dead` : ''}`;
      const btns = ui.gardenSow
        ? gc.seeds.map(o => `<button type="button" class="pl-choice" data-pl-garden="seed" data-pid="${esc(o.pid)}"><span>Sow ${esc(o.name)}</span><small>${esc(g.gardenSeedNote ? g.gardenSeedNote(o, o.units) : `ripe on day ${o.ripeDay}`)}</small></button>`)
        : ui.gardenBuild
        ? gardenRows(((gc.choices.find(c => c.id === 'build') || {}).options) || [])
        : ui.gardenKeep
        ? (gc.keepers || []).map(k => `<button type="button" class="pl-choice" data-pl-garden="keeper" data-pid="${esc(k.vid)}"><span>${esc(k.name)}</span>${k.vid === gc.keeper ? '<small>Keeps it now</small>' : ''}</button>`)
          .concat(gc.keeper ? ['<button type="button" class="pl-choice" data-pl-garden="nokeeper"><span>No standing caretaker</span></button>'] : [])
        : gardenRows(gc.choices.filter(c => c.id !== 'inside'));
      if (!btns.length) return '';
      // What grows, as the classic strip says it (gardenStatus lines).
      const beds = (gs.lines || []).length ? `<div class="pl-garden-beds">${esc(gs.lines.join(' · '))}</div>` : '';
      // What a bed is worth here, with the magic, glass and season known (gardenOutlook).
      // The full list (More in the garden) was opened after the line was read: it takes the room.
      const say = !ui.gardenMore && gc.outlook && gc.outlook.say ? `<div class="pl-garden-say">${esc(gc.outlook.say)}</div>` : '';
      const listing = ui.gardenSow || ui.gardenKeep || ui.gardenBuild;
      const more = !listing && gc.choices.filter(c => c.id !== 'inside').length > 2
        ? `<button type="button" class="pl-text left" data-pl="garden-more">${ui.gardenMore ? 'Fewer' : `More in the garden (${gc.choices.filter(c => c.id !== 'inside').length - 2})`}</button>` : '';
      // One row under the choices: more of them on the left, the way out on
      // the right ("Everyone at Haven" returns with the card closed, and is in the menu).
      const close = `<button type="button" class="pl-text" data-pl="garden-x">${listing ? 'Back' : outside ? 'Back inside' : 'Not now'}</button>`;
      return `<div class="pl-card pl-decision pl-garden"><div class="pl-eyebrow">The garden · ${esc(head)}</div>${say}${beds}
        <div class="pl-choices${listing || ui.gardenMore ? ' scroll' : ''}">${btns.join('')}</div>
        <div class="pl-foot-row">${more || '<span></span>'}${close}</div></div>`;
    } catch (e) { console.warn('[playloop] garden', e); return ''; }
  }

  // ---------- evening at Haven ----------
  // The day-21 river trader waits at the gate till dusk (the classic Haven
  // panel's feed / trade / snub, the same engine calls).
  function traderCard(st) {
    const g = G();
    try {
      const rt = g.state.scholar && g.state.scholar.riverTrader;
      // Answered (fed, traded or turned away: rt.greeted), the trader's card
      // is gone: it asked once, and a second answer would charge again.
      if (!rt || rt.day !== (g.state.scholar.day || 1) || rt.greeted) return '';
      return `<div class="pl-card pl-decision"><div class="pl-eyebrow">At the gate</div><div class="pl-body"><p>A trader from the downriver village, pack heavy, smile practiced. Here till dusk.</p></div>
        <div class="pl-choices"><button type="button" class="pl-choice" data-pl-trader="feed"><span>Feed them</span><small>About 600 kcal from the stores</small></button>
        <button type="button" class="pl-choice" data-pl-trader="trade"><span>Trade for ${g.timeWords(128)}</span><small>They size up what Haven needs</small></button>
        <button type="button" class="pl-choice" data-pl-trader="snub"><span>Turn them away</span><small>Free, but the river remembers</small></button></div></div>`;
    } catch (e) { console.warn('[playloop] trader', e); return ''; }
  }
  // A villager's own road, in their words (C6, playloop-roads.js).
  // ---------- evening at Haven: the fire (w10 2026-12-23) ----------
  // One line per village the player knows, Haven's stores as one line, an
  // ask a line, Haven's people a line (each person's word on their own road
  // on their row), the run's standing rows (the titan, the Table, the show,
  // the relay) a line each, the work around Haven a line. Tapping a line
  // opens its choices under it and closes any other; at rest the list fits
  // one phone screen, and an opened list scrolls in its own box
  // (docs/prototypes/evening-fire, Steve 2026-12-23: "Address all gaps.
  // Make and proceed with recommendations based on specs given.").
  // Every choice is the same engine call as before: the same buttons and
  // data attributes, wired by the same handlers.
  const fire = {
    open: null,     // the line open, by id
    expand: null,   // a fold open ('more-v' or 'quiet')
    cap: 99,        // villages that want something, shown before the rest fold
    merged: false,  // Haven's asks share one line ("Tonight · n waiting")
    day: null,      // the evening these were set for
    art: null,      // the scene's height at rest, measured
  };
  const nights = d => d == null ? '' : d < 1 ? 'under a night' : Math.floor(d) === 1 ? '1 night' : Math.floor(d) + ' nights';
  function fireLine(l, on) {
    return `<button type="button" class="pf-line${on ? ' on' : ''}" data-pl-line="${esc(l.id)}"${l.inFold ? ' data-pl-infold="1"' : ''}><b>${esc(l.name)}</b><i>${esc(l.words || '')}</i>${l.want ? `<em class="${l.hot ? 'hot' : ''}">${esc(l.want)}</em>` : '<em></em>'}</button>`;
  }
  function firePanel(id, html) { return `<div class="pf-panel" data-pl-panel="${esc(id)}">${html}</div>`; }
  function fireLines(st) {
    const g = G(), H = PLH();
    if (fire.day !== st.day) Object.assign(fire, { day: st.day, open: null, expand: null, cap: 99, merged: false, pressAt: null, folded: null });
    if (H) H.dayCheck();
    const out = [];
    // The evening's own news (the lines since the last press): a line that
    // names a village is that village's; the rest is Haven's line on top.
    const walkLine = t => /^Travel \d+ tiles? to /.test(String(t || ''));
    const items = lately(recentLines()).filter(l => !walkLine(l.text));
    let fl = { villages: [], asks: [], haven: { stores: [], fire: [], table: [], titan: [], show: [], relay: [] }, news: [] };
    // After a press in a line, every line it said stays together, for that line (below), not split among villages.
    const pressed = !!fire.pressAt && items.length > 0;
    try { fl = g.havenFireLines({ news: pressed ? [] : items.map(it => it.text) }); } catch (e) { console.warn('[playloop] fire lines', e); }
    const havenItems = pressed ? items : items.filter(it => fl.news.indexOf(String(it.text)) >= 0);
    const villageItems = pressed ? [] : items.filter(it => fl.news.indexOf(String(it.text)) < 0);
    const said = {};
    for (const it of villageItems) said[it.text] = showLines([it], 'haven') || it.text;
    const news = (!walkLine(ui.msg) && ui.msg) || (havenItems.length ? showLines(havenItems, 'haven') : '');
    ui.topItems = (!walkLine(ui.msg) && ui.msg) ? [] : havenItems;
    // What the game waits on comes first, open (a contest, trouble at the gate, the river trader).
    const dec = decisionCard(), tr = dec ? '' : troubleCard(), trader = dec || tr ? '' : traderCard(st);
    const pending = dec || tr || trader;
    if (pending) out.push({ id: 'pending', name: dec ? 'A decision' : tr ? 'Trouble' : 'At the gate', words: dec ? 'Waiting on you' : tr ? 'It is not going around' : 'A trader, here till dusk', want: 'Now', hot: !!tr, pinned: true, panel: () => pending });
    // Haven's stores, one line: nights of food, and the one thing running shortest.
    let sd = null;
    try { sd = g.havenStoresDays ? g.havenStoresDays() : null; } catch (e) { console.warn('[playloop] stores days', e); }
    let counter = null;
    try { counter = g.counterOptions ? g.counterOptions() : null; } catch (e) { console.warn('[playloop] counter', e); }
    const onCounter = counter && counter.item ? 1 + Math.max(0, counter.more || 0) : 0;
    const short = [['Water', sd && sd.water], ['Wood', sd && sd.wood], ['Food', st.pantryDays]].filter(x => x[1] != null).sort((a, b) => a[1] - b[1])[0];
    const outside = !!ui.gardenOut && !g.state.scholar.insideHaven;
    const people0 = st.rosterCount || ((g.state.village || {}).roster || []).length;
    // What the stores want tonight: running out first, then the garden's own
    // decision (ripe, a dead bed, weeds), then running short, then plenty to feed.
    let gardenRaise = false, feedable = false;
    try { const gc = g.gardenChoices ? g.gardenChoices() : null; gardenRaise = !!(gc && gc.raise); } catch (e) { console.warn('[playloop] garden raise', e); }
    try { feedable = !!(S.PlayloopFeed && S.PlayloopFeed.row()); } catch (e) { console.warn('[playloop] feed row', e); }
    // CREEK WATER ONLY (w8 2026-12-24): no clean water, and the bearer is
    // thirsty: the stores say so first, and their panel holds the choice.
    let cis = null;
    try { cis = g.cisternOffer ? g.cisternOffer() : null; } catch (e) { console.warn('[playloop] cistern', e); }
    const creekWant = !!(cis && cis.open && cis.thirsty);
    const storesWant = creekWant ? 'Water: unboiled only' : short && short[1] < 1 ? `${short[0]}: ${nights(short[1])}` : gardenRaise ? 'The garden' : short && short[1] < 3 ? `${short[0]}: ${nights(short[1])}` : feedable ? 'Feed it' : '';
    const storesSay = `Food for ${nights(st.pantryDays)} for ${people0} ${people0 === 1 ? 'person' : 'people'}${sd ? `; water for ${nights(sd.water)}${sd.wood != null ? `, wood for ${nights(sd.wood)}` : ''}` : ''}.`;
    // One food count on the line (lead 2026-12-24, after "Food 1 night" beside
    // "Food: 1 night"): when food is what runs short, the want says it, in
    // the warning's colour, and the words drop it; the want is the part that
    // survives a narrow screen.
    const foodWanted = /^Food: /.test(storesWant);
    const storesWords = [foodWanted ? '' : `Food ${nights(st.pantryDays)}`, onCounter ? `${onCounter} on the counter` : ''].filter(Boolean).join(' · ');
    out.push({ id: 'stores', name: 'Stores', words: storesWords,
      want: storesWant, hot: creekWant || !!(short && short[1] < 1), pinned: outside,
      panel: () => {
        const PF = S.PlayloopFeed;
        const pantry = H ? H.gatherRows(fl.haven.stores) : '';
        // The feast card opened from the pantry stands alone in the line (D3).
        if (H && H.ui.open === 'feast' && !H.ui.feastFrom) return pantry;
        let trend = '';
        try { trend = g.pantryTrendText ? g.pantryTrendText() : ''; } catch (e) { console.warn('[playloop] pantry trend', e); }
        let water = '';
        try { water = g.havenWaterRead ? g.havenWaterRead().text : ''; } catch (e) { console.warn('[playloop] water read', e); }
        return [`<p>${esc(storesSay)}</p>`, trend ? `<p class="pl-trend">${esc(trend)}</p>` : '', water ? `<p class="pl-trend">${esc(water)}</p>` : '', H && H.growthLines ? H.growthLines() : '', counterCard(), PF ? (PF.card() || PF.row()) : '', gardenCard(true), pantry ? `<div class="pf-sec">The pantry</div><div class="pl-choices">${pantry}</div>` : ''].filter(Boolean).join('');
      } });
    // Haven's people, right under the stores: who is at the fire; a word on
    // their own road is on their row. Sitting with someone is there every
    // evening, not only the first (blind study 1, 2026-12-23: players lost
    // the way back to talking after night 1).
    let people = 0, roads = {}, word = null;
    try { people = (g.havenPeople() || []).length; } catch (e) { console.warn('[playloop] people count', e); }
    try { for (const r of (g.villagerRoadsTonight ? g.villagerRoadsTonight() : [])) { if (!roads[r.vid]) roads[r.vid] = r.text; if (!word) word = r; } } catch (e) { console.warn('[playloop] roads', e); }
    try { const pw = g.plotWord ? g.plotWord() : null; if (pw) { roads[pw.vid] = pw.text; word = pw; } } catch (e) { console.warn('[playloop] word', e); }
    // Someone lying sick or hurt with nobody to tend them (havenLife.js
    // havenUntended) is said on this line for as long as it is true, ahead
    // of a word or "Sit and talk", in the warning's colour; the open line
    // says it in a sentence. Not a log line: it cannot scroll away.
    let untended = [];
    try { untended = g.havenUntended ? (g.havenUntended() || []) : []; } catch (e) { console.warn('[playloop] untended', e); }
    // Short enough that the line's own name keeps its room on a phone; the
    // open line names who. An aside in a name ("A man, 30s, broad") closes
    // with a comma before the verb.
    const untendWant = untended.length ? `${untended.length} ${untended.every(u => u.why === 'sick') ? 'sick' : 'hurt'}, untended` : '';
    const untendSay = untended.length ? `<p class="hot">${esc(untended.map(u => { const nm = cap1(u.name); return `${nm}${nm.includes(',') ? ',' : ''} lies ${u.why}`; }).join('; '))}, and nobody at Haven is tending ${untended.length === 1 ? 'them' : 'any of them'}.</p>` : '';
    out.push({ id: 'people', name: "Haven's people", words: `${people} at the fire`, want: untendWant || (word ? `A word from ${(() => { try { return g.firstRef ? cap1(g.firstRef(word.vid)) : String(word.name).split(' ')[0]; } catch (e) { return String(word.name).split(' ')[0]; } })()}` : people ? 'Sit and talk' : ''), hot: !!untendWant, pinned: !!(H && H.peopleOpen() && H.ui.open !== 'list'),
      panel: () => untendSay + (H ? H.peoplePanel(roads, fl.haven.fire) : '<div class="pl-choices"><button type="button" class="pl-choice" data-pl="classic"><span>Everyone at Haven</span><small>People, stores, plans</small></button></div>') });
    // Tonight's asks at Haven's own door: a line each, or one shared line when the screen needs the room.
    const asks = (fl.asks || []).filter(a => !(H && H.asideTonight(a.id)));
    if (fire.merged && asks.length > 1) out.push({ id: 'asks', name: 'Tonight', words: asks.map(a => a.eyebrow).join(' · '), want: `${asks.length} waiting`, merge: true, first: asks[0].id });
    else for (const a of asks) out.push({ id: 'ask:' + a.id, name: a.eyebrow, words: a.text, want: 'Waiting', panel: () => (H ? H.askPanel(a) : '') });
    // The run's standing rows, once it has them.
    const stand = [['titan', 'The titan'], ['table', 'The Table'], ['show', 'The show'], ['relay', 'The relay']];
    for (const [k, name] of stand) {
      const rows = fl.haven[k] || [];
      if (!rows.length) continue;
      out.push({ id: k, name, words: k === 'table' ? (rows[0].sub || 'Set') : k === 'show' ? rows[0].label : `${rows.length} ${rows.length === 1 ? 'choice' : 'choices'}`, want: '', panel: () => `<div class="pl-choices">${H ? H.gatherRows(rows) : ''}</div>` });
    }
    // One line per village; the least pressing fold when the screen needs the room.
    const vLine = v => ({ id: 'v:' + v.id, name: v.name, words: v.words, want: v.top ? v.top.text : '', hot: !!(v.top && v.top.hot),
      panel: () => {
        const say = v.say.map(s => `<p class="${s.hot ? 'hot' : ''}">${esc(s.text)}</p>`).join('');
        const told = v.news.slice(-2).map(t => `<p class="pf-news">${esc(said[t] || t)}</p>`).join('');
        const vAsks = v.asks.filter(a => !(H && H.asideTonight(a.id))).map(a => (H ? H.askPanel(a) : '')).join('');
        const rows = H ? H.gatherRows(v.gathers) : '';
        return `${told}${say}${vAsks}${rows ? `<div class="pl-choices">${rows}</div>` : (vAsks ? '' : '<p>Nothing to do with them tonight.</p>')}`;
      } });
    const loud = fl.villages.filter(v => !v.quiet), quiet = fl.villages.filter(v => v.quiet);
    const shown = loud.slice(0, fire.cap), folded = loud.slice(fire.cap);
    for (const v of shown) out.push(vLine(v));
    if (folded.length) {
      out.push({ id: 'more-v', fold: true, name: `${folded.length} more ${folded.length === 1 ? 'village' : 'villages'}`, words: folded.map(v => v.name).join(', '), want: folded[0].top ? folded[0].top.text : '', hot: !!(folded[0].top && folded[0].top.hot) });
      if (fire.expand === 'more-v') for (const v of folded) out.push(Object.assign(vLine(v), { inFold: true }));
    }
    if (quiet.length) {
      out.push({ id: 'quiet', fold: true, name: 'Quiet tonight', words: quiet.map(v => v.name).join(', '), want: '' });
      if (fire.expand === 'quiet') for (const v of quiet) out.push(Object.assign(vLine(v), { inFold: true }));
    }
    // Around Haven: the place's actions, the bearer's ready skills, the self-bar verbs.
    let acts = [];
    try { acts = g.areaActions().filter(a => !/^(Examine|Fight|Hunt|Stalk)$/.test(a.label)); } catch (e) { console.warn('[playloop] haven actions', e); }
    acts.sort((a, b) => (ACTION_ORDER.indexOf(a.label) + 1 || 99) - (ACTION_ORDER.indexOf(b.label) + 1 || 99));
    const sk = skillRows();
    out.push({ id: 'around', name: 'Around Haven', words: acts.slice(0, 3).map(a => actionLabel(a)).join(', ').toLowerCase(), want: sk.ready.length ? `${sk.ready.length} ready` : '',
      panel: () => `<div class="pl-choices">${sk.ready.join('')}${acts.map(a => `<button type="button" class="pl-choice" data-pl-act="${esc(a.raw)}" data-cx="${a.cx}" data-cy="${a.cy}"><span>${esc(actionLabel(a))}</span><small>${esc(ACTION_META[a.label] || '')}</small></button>`).join('')}${sk.later.join('')}</div>${selfBar(st, { noTitan: true })}` });
    // What a press said is read in full where it was pressed (blind study 1:
    // answers cut off with "..." on the top line, or only in the log): on that
    // line's panel, on the person's card and row, or, when the press took its
    // own line away (an ask answered), on a line of its own that stays till
    // the next press.
    let top = news;
    const at = fire.pressAt;
    if (at && news && !pending) {
      // Keyed by the press that said it (ui.mark: a new one only when a
      // press runs something), not by the click: opening another person,
      // Back or the list are clicks in the panel too, and keyed by those the
      // same words were handed to whoever was opened next (w12 2026-12-25).
      if (at.id === 'people' && H) { if (H.saidHere(news, ui.mark || 'unmarked')) top = ''; }
      else {
        const l = out.find(x => x.id === at.id && x.panel);
        if (l) { const inner = l.panel; l.panel = () => `<p class="pl-result pf-said">${esc(news)}</p>` + inner(); top = ''; }
        else { out.splice(pending ? 1 : 0, 0, { id: 'said', name: at.name || 'Said', words: news, want: '', panel: () => `<p class="pl-result pf-said">${esc(news)}</p>` }); if (fire.open === at.id || fire.saidOpen !== at.stamp) { fire.open = 'said'; fire.saidOpen = at.stamp; } top = ''; }
      }
    }
    // A TALK TAKES THE TOP LINE'S ROOM (coordinator 2026-12-25, after a
    // talk card at 390x736 had room for one reply a page): while a talk is
    // open the evening's top line folds away, unread (playCut: it is offered
    // again at night), and it is back when the talk ends. A line that must
    // be seen (danger near, night falling, someone hurt or gone) stays.
    const talking = !!(H && H.ui && H.ui.open === 'talk');
    if (top && talking && !topMustShow(top)) {
      try { if (g.playCut) g.playCut(havenItems); } catch (e) { console.warn('[playloop] talk fold', e); }
      if (havenItems.length) fire.folded = { items: havenItems.slice() };
      top = '';
    } else if (!talking && fire.folded) {
      // the talk is over: the folded line has its room back until a press
      // puts something new on the top line (what the talk's end said goes
      // on the person's card, not here)
      if (!top) top = showLines(fire.folded.items, 'haven');
      else fire.folded = null;
    }
    return { lines: out, news: top, pending: !!pending };
  }
  function topMustShow(t) {
    return /[\u26A0\u2620]|\b(danger|beast|monster|raid|raiders|attack|stalk|circling|hunting you)\b|\bnight(fall| is falling| falls| is coming)\b|\b(getting|going) dark\b|\bdark soon\b|\b(died|dead|killed|dying|bleeding|missing|fire is out)\b/i.test(String(t || ''));
  }
  // The line that is open: the one the game waits on, the one the player
  // opened, the people line while a person or a talk is open.
  function fireOpen(lines) {
    const pin = lines.find(l => l.pinned);
    if (pin) return pin.id;
    if (PLH() ? PLH().peopleOpen() : fire.open === 'people') return 'people';
    return lines.some(l => l.id === fire.open && !l.fold) ? fire.open : null;
  }
  function eveningScreen(st) {
    const g = G();
    const part = g.dayPart || 0;
    const people = st.rosterCount || ((g.state.village || {}).roster || []).length;
    const season = (() => { try { const k = g.placeKnown ? g.placeKnown().season : 0; const s = g.season ? g.season().id : ''; return k >= 2 ? s : k === 1 && s ? s + '?' : ''; } catch (e) { console.warn('[playloop] season', e); return ''; } })();
    const meta = [`Day ${st.day}`, season, people ? `${people} people` : ''].filter(Boolean).join(' · ');
    const art = sceneSVG('haven', part, 4, 4, { label: 'Haven' });
    // The bearer's death is the biggest moment in a run: its own card, alone, until Carry on.
    const fallen = fallenCard();
    if (fallen) return `<div class="pl pl-evening has-card"><div class="pl-art short">${art}<div class="pl-art-menu">${menuBtn()}</div></div>
      <div class="pl-pad"><div class="pl-title"><h1>Haven</h1><span>${esc(meta)}</span></div>${fallen}</div>${menuSheet()}</div>`;
    const F = fireLines(st);
    fire.last = F.lines;
    const open = fireOpen(F.lines);
    const body = F.lines.map(l => fireLine(l, open === l.id || (l.fold && fire.expand === l.id)) + (open === l.id && l.panel ? firePanel(l.id, l.panel()) : '')).join('');
    const light = part < 2;
    return `<div class="pl pl-evening pl-fire${open || fire.expand ? ' pf-opened' : ''}">
      <div class="pl-art">${art}<div class="pl-art-menu">${menuBtn()}</div></div>
      <div class="pl-pad">
        <div class="pf-head"><h1>Haven</h1><span>${esc(meta)}</span></div>
        ${F.news ? `<p class="pl-line" data-pl="line">${esc(F.news)}</p>` : ''}
        <div class="pf-lines" id="pf-lines">${body}</div>
        <div class="pf-foot">
          ${light ? `<button type="button" class="pl-secondary" data-pl="again">Set out again</button>` : part === 2 && !F.pending ? `<button type="button" class="pl-secondary" data-pl="again">Out after dark</button>` : ''}
          <button type="button" class="pl-primary${F.pending ? ' dim' : ''}" data-pl="fire">Go to the fire${part === 0 ? '<small>The whole day goes with it</small>' : part === 1 ? '<small>The afternoon goes with it</small>' : ''}</button></div>
      </div>${menuSheet()}</div>`;
  }
  // At rest the list fits: Haven's asks share a line first, then the least
  // pressing villages fold; room to spare goes to the scene.
  // The night's list folds before its buttons leave the screen: one section
  // at a time, the least needed first; past every fold the list scrolls.
  const NIGHT_FOLD = ['learned', 'roads', 'told', 'cast'];
  function fitNight(root) {
    const list = root.querySelector('.pl-night-list');
    const nf = ui.nightFold;
    if (!list || !nf || (ui.nightOpen && ui.nightOpen.day === nf.day)) return;
    if (list.scrollHeight <= list.clientHeight + 1) return;
    const k = NIGHT_FOLD.find(x => nf.keys.indexOf(x) < 0 && root.querySelector(`.pl-nwrap[data-nk="${x}"]`));
    if (!k) return;
    nf.keys.push(k);
    rerender();
  }
  function fitFire(root) {
    const list = root.querySelector('#pf-lines');
    if (!list) return;
    const atRest = !root.querySelector('.pf-opened');
    if (atRest) {
      let guard = 12;
      while (list.isConnected && list.scrollHeight > list.clientHeight + 1 && guard-- > 0) {
        const lines = fire.last || [];
        const asks = lines.filter(l => /^ask:/.test(l.id)).length;
        const villages = lines.filter(l => /^v:/.test(l.id)).length;
        if (!fire.merged && asks > 1) fire.merged = true;
        else if (villages > 1) fire.cap = villages - 1;
        else break;
        rerender();
        return;
      }
      const art = root.querySelector('.pl-fire > .pl-art');
      const last = list.lastElementChild;
      // Room to spare goes first to the evening's line, read in full (blind
      // study 1: lines cut with "..."), then to the scene.
      const news = root.querySelector('.pl-fire [data-pl="line"]');
      if (news && last && news.scrollHeight > news.clientHeight + 1) {
        const room = list.clientHeight - (last.getBoundingClientRect().bottom - list.getBoundingClientRect().top) - 8;
        // Read in full: no "more", and not left unread for the night's "You may have missed" (w11).
        if (room >= news.scrollHeight - news.clientHeight) {
          news.classList.add('pf-full'); news.classList.remove('cut');
          try { const g = G(); if (g.playShow) g.playShow(ui.topItems || [], 'opened'); } catch (e) { console.warn('[playloop] full line', e); }
        }
      }
      if (art && last) {
        const spare = list.clientHeight - (last.getBoundingClientRect().bottom - list.getBoundingClientRect().top) - 8;
        const h = Math.min(Math.max(240, Math.round(window.innerHeight * 0.42)), Math.round(art.getBoundingClientRect().height + Math.max(0, spare)));
        if (spare > 4) { fire.art = h; art.style.height = h + 'px'; }
      }
    }
    if (fire.open) {
      const l = list.querySelector(`[data-pl-line="${fire.open.replace(/"/g, '\\"')}"]`);
      if (l) { const r = l.getBoundingClientRect(), b = list.getBoundingClientRect(); if (r.top < b.top || r.top > b.top + 40) list.scrollTop += r.top - b.top; }
    }
  }
  function wireFire(root) {
    // Which line a press was made on: a button in a line's panel; any other
    // press (the foot, Around's verbs run from elsewhere) clears it.
    if (!root.pfPress) {
      root.pfPress = true;
      root.addEventListener('click', ev => {
        const b = ev.target.closest && ev.target.closest('button, [data-pl-act]');
        if (!b || b.closest('[data-pl-line], [data-pl-menu], .pl-sheet') || b.matches('[data-pl-menu], [data-pl="line"]')) return;
        const p = b.closest('[data-pl-panel]');
        if (!p) { fire.pressAt = null; return; }
        const id = p.dataset.plPanel, line = root.querySelector(`[data-pl-line="${id.replace(/"/g, '')}"] b`);
        fire.pressAt = { id: id === 'said' && fire.pressAt ? fire.pressAt.id : id, name: id === 'said' && fire.pressAt ? fire.pressAt.name : line ? line.textContent : '', stamp: Date.now() };
      }, true);
    }
    root.querySelectorAll('[data-pl-line]').forEach(el => {
      el.onclick = (ev) => {
        ev.preventDefault();
        const id = el.dataset.plLine, H = PLH();
        ui.msg = null;
        if (id === 'more-v' || id === 'quiet') { fire.expand = fire.expand === id ? null : id; fire.open = null; rerender(); return; }
        if (id === 'asks') { fire.merged = false; const a = (fire.last || []).find(l => l.merge); fire.open = a && a.first ? 'ask:' + a.first : null; rerender(); return; }
        if (id === 'pending') return;
        if (!el.dataset.plInfold) fire.expand = null;
        const was = fireOpen(fire.last || []);
        fire.open = was === id ? null : id;
        // The people line is Haven's people list; closing it closes a person or a talk with it.
        if (H) { if (fire.open === 'people') { fire.open = null; if (!H.peopleOpen()) { H.ui.open = 'list'; H.ui.result = null; } } else if (H.peopleOpen() && H.ui.open !== 'talk') { H.ui.open = null; H.ui.vid = null; } }
        if (id === 'stores' && fire.open !== 'stores') { ui.counterMore = false; ui.gardenSow = false; ui.gardenKeep = false; ui.gardenMore = false; ui.gardenBuild = false; }
        if (!fire.open && !fire.expand) { fire.cap = 99; fire.merged = false; }
        rerender();
      };
    });
  }

  // ---------- night ----------
  // The night row's word for one act (C4/C5): the act is named unless it is
  // the forage, which the row's own plants already say.
  const ACT_EMPTY = { forage: 'Nothing to gather', hunt: 'No kill', fish: 'No bite', salvage: 'Nothing worth taking' };
  const ACT_NAME = { hunt: 'Hunt', fish: 'Fishing', salvage: 'Salvage' };
  function nightAct(k, a) {
    const s = String(a.short || '').replace(/, today$/, '');
    if (/^Empty-handed/.test(s)) return ACT_EMPTY[k] || s;
    return ACT_NAME[k] ? `${ACT_NAME[k]}, ${s.replace(/^./, c => c.toLowerCase())}` : s;
  }
  // What you told the fire (C5, placeLore tellTheFire): to whom, what it
  // gave and how you left the ground.
  const LEFT_WORD = { thinning: 'thinning', picked: 'picked over', barren: 'stripped bare' };
  function toldText(t) {
    const g = G();
    let to = 'them';
    try {
      const list = g.placeLoreWhoList ? g.placeLoreWhoList(t.to || []) : '';
      if (list) to = list;
    } catch (e) { console.warn('[playloop] told names', e); }
    // Calories when you know them, else what you got (nuts in the shell, a
    // book); "nothing" only when nothing came from the place today.
    const what = t.gave > 0 ? `it gave about ${Math.round(t.gave / 10) * 10} kcal` : t.gotText ? `it gave ${t.gotText}` : 'it gave nothing';
    const left = LEFT_WORD[t.ground] ? `, and you left it ${LEFT_WORD[t.ground]}` : '';
    return `You told ${to}, ${what}${left}`;
  }
  function nightScreen(st) {
    const g = G();
    // Felt, never named (Steve 2026-12-14): no tracks, numbers or paths.
    let felt = [];
    try { felt = (g.nightIntuitions && g.nightIntuitions()) || []; } catch (e) { console.warn('[playloop] intuitions', e); }
    // Supper at the hall fire (journeys.js fireEvening, game.js hallCup):
    // said only when it changed something.
    try {
      const cup = g.state.scholar.supperCup;
      if (cup && cup.day === st.day && cup.litres > 0) felt = [{ kind: 'meal', text: `You drink ${cup.litres}L from the cistern.` }].concat(felt);
      else if (cup && cup.day === st.day && cup.creek) felt = [{ kind: 'meal', text: 'The cistern held only unboiled creek water. You did not drink it.' }].concat(felt);
    } catch (e) { console.warn('[playloop] supper cup', e); }
    // A first gift's first two nights (spawn-knack.js giftTonight), in place of a quiet line.
    const gift = g.giftTonight ? g.giftTonight() : null;
    if (gift) felt = [gift].concat(felt.filter(f => f.kind !== 'quiet')).slice(0, 3);
    const learned = [];
    try {
      const places = g.state.places || {};
      for (const k of Object.keys(places)) {
        const r = places[k];
        if (r.lastDay !== st.day) continue;
        const [x, y] = k.split(',').map(Number);
        if (g.journeyAtHome() && x === g.map.px && y === g.map.py) continue;
        const t = g.tileAt(x, y);
        const bits = [];
        // What the place taught today (C3, journeys.js placeTaught), in the
        // codex's own words; a monster seen is said as the danger instead.
        let taught = [];
        try { taught = (g.placeTaught ? g.placeTaught(x, y) : []).filter(l => l.day === st.day && l.d !== 'monster'); } catch (e) { console.warn('[playloop] lessons', e); }
        for (const l of taught.slice(0, 2)) bits.push(l.text);
        if (t && t.knownPlant && g.plantKnown && g.plantKnown(t.knownPlant) && !taught.some(l => l.d === 'plant' && l.id === t.knownPlant)) bits.push(g.plantCalledName(t.knownPlant));
        try {
          const lore = g.placeYield ? g.placeYield(x, y) : null;
          for (const k of ['forage', 'hunt', 'fish', 'salvage']) {
            const a = lore && lore.acts[k];
            // Several acts share one row here, so each is said as its act
            // ("No kill" beside "About 1630 kcal", never a bare "Empty-handed").
            if (a && a.day === st.day && a.who === 'you') bits.push(nightAct(k, a));
          }
        } catch (e) { console.warn('[playloop] night lore', e); }
        const monsters = r.met.filter(m => m.kind === 'monster' && m.day === st.day);
        const danger = monsters.length ? cap(String((g.monsterDisplayName && g.monsterDisplayName(monsters[monsters.length - 1].id)) || 'something').split(/[.,;:]/)[0].trim() || 'Something') + ' hunts here' : '';
        if (!bits.length && !danger) bits.push(r.visits <= 1 ? 'Walked for the first time' : 'Walked again');
        learned.push({ name: g.journeyPlaceName(x, y), text: bits.join(' · '), danger });
      }
    } catch (e) { console.warn('[playloop] learned', e); }
    // Told at the fire: who came home, and what the ground gave them.
    const told = [];
    try {
      for (const h of (g.placeLoreHeardTonight ? g.placeLoreHeardTonight() : [])) {
        if (h.who === 'you') continue;
        const who = g.placeLoreWho ? g.placeLoreWho(h.who) : 'Someone';
        const what = (h.act === 'hunt' ? 'went hunting and ' : '') + (h.empty ? 'came back with nothing' : h.kcal > 0 ? `brought back about ${Math.round(h.kcal / 10) * 10} kcal${h.act === 'hunt' ? ' of meat' : ''}` : 'brought back something');
        // Someone you share no words with tells it in their tongue: what you
        // catch of it, never a translation (journeys fireVoice).
        const v = h.voice && !h.voice.shared ? h.voice : null;
        const said = v ? (v.words ? `, in ${v.tongue}: ${v.words}` : `, telling it in ${v.tongue}`) : '';
        told.push({ name: g.journeyPlaceName(h.x, h.y), text: `${who} ${what}${said}` });
      }
      // Who went for a kill, and what came of it (killCarry.js).
      for (const n of (g.haulNews ? g.haulNews() : [])) told.push({ name: g.journeyPlaceName(n.x, n.y), text: n.text });
      // And what you told them (C5): it is theirs now, a story they act on.
      for (const t of (g.placeLoreToldTonight ? g.placeLoreToldTonight() : [])) {
        told.push({ name: g.journeyPlaceName(t.x, t.y), text: toldText(t) });
      }
    } catch (e) { console.warn('[playloop] fire talk', e); }
    // On the broadcast: today's System lines no screen showed (systemFeed.js),
    // the best two; the rest wait in an opened list. Taken once a night.
    let cast = ui.cast && ui.cast.day === st.day ? ui.cast : null;
    if (!cast) {
      try { const r = g.feedTonight ? g.feedTonight(st.day) : { top: [], rest: [] }; cast = ui.cast = { day: st.day, top: r.top || [], rest: r.rest || [] }; }
      catch (e) { console.warn('[playloop] broadcast', e); cast = { day: st.day, top: [], rest: [] }; }
    }
    const castLine = t => `<p class="pl-cast-line">${esc(castBody(t))}</p>`;
    const castMore = !!ui.castMore && cast.rest.length > 0;
    const castSec = cast.top.length ? `<div class="pl-sec pl-cast"><div class="pl-eyebrow">On the broadcast</div>
        <div class="pl-cast-lines${castMore ? ' scroll' : ''}">${(castMore ? cast.top.concat(cast.rest) : cast.top).map(castLine).join('')}</div>
        ${cast.rest.length ? `<div class="pl-foot-row"><button type="button" class="pl-text left" data-pl="cast-more">${castMore ? 'Fewer' : `More from the broadcast (${cast.rest.length})`}</button><span></span></div>` : ''}</div>` : '';
    // Words no screen let you read today (cut short and never opened, or
    // pushed off before any screen drew them: systemFeed.js missedTonight),
    // one row that opens their list in place of the night's sections
    // (blind study 1, B1: "cut off with ... or replaced before it's read").
    let miss = ui.miss && ui.miss.day === st.day ? ui.miss : null;
    if (!miss) {
      try { const r = g.missedTonight ? g.missedTonight(st.day) : { top: [], rest: [] }; miss = ui.miss = { day: st.day, all: (r.top || []).concat(r.rest || []), more: r.more || [] }; }
      catch (e) { console.warn('[playloop] missed', e); miss = { day: st.day, all: [], more: [] }; }
    }
    // Who left Haven or died today, and why (betrayal.js departuresTake;
    // blind study 1, B3: "12 to 11, nobody said"). Taken once a night.
    let gone = ui.gone && ui.gone.day === st.day ? ui.gone : null;
    if (!gone) {
      try { gone = ui.gone = { day: st.day, all: g.departuresTake ? g.departuresTake(st.day, 'night') : [] }; }
      catch (e) { console.warn('[playloop] departures', e); gone = { day: st.day, all: [] }; }
    }
    const goneSec = gone.all.length ? `<div class="pl-sec pl-gone"><div class="pl-eyebrow">Gone from Haven</div>${gone.all.slice(0, 3).map(t => `<p class="pl-feel">${esc(t)}</p>`).join('')}${gone.all.length > 3 ? `<p class="pl-feel quiet">And ${gone.all.length - 3} more.</p>` : ''}</div>` : '';
    const missMore = !!ui.missMore && miss.all.length > 0;
    const listOpen = castMore || missMore;
    // Past the five offered, the other lines that matter today follow in the
    // same opened list ("Also said today"): reachable, never dropped.
    const missAlso = miss.more || [];
    const missSec = miss.all.length ? `<div class="pl-sec pl-missed">${missMore ? `<div class="pl-eyebrow">You may have missed</div><div class="pl-cast-lines scroll">${miss.all.map(t => `<p class="pl-cast-line">${esc(t)}</p>`).join('')}${missAlso.length ? `<div class="pl-eyebrow pl-also">Also said today</div>${missAlso.map(t => `<p class="pl-cast-line">${esc(t)}</p>`).join('')}` : ''}</div>` : ''}
        <div class="pl-foot-row"><button type="button" class="pl-text left" data-pl="miss-more">${missMore ? 'Fewer' : `You may have missed (${miss.all.length + missAlso.length})`}</button><span></span></div></div>` : '';
    const roomy = !cast.top.length && !miss.all.length && !gone.all.length;
    const roads = listOpen || !S.PlayLoopRoads ? '' : S.PlayLoopRoads.nightSec(g, esc, 1);
    // Before you sleep: an ally being courted away decides in days, not at
    // the next fire (the evening fire's village line says it too).
    let courted = [];
    try { courted = listOpen || !g.havenFireLines ? [] : g.havenFireLines({ asks: [], gathers: [] }).villages.filter(v => v.court); } catch (e) { console.warn('[playloop] courted', e); }
    // At a camp on the road the night is spent in the open (sleepPreview).
    let meat = '';
    try { const sp = listOpen || !g.sleepPreview ? {} : g.sleepPreview(); meat = [sp.meatWarn, sp.eyesWarn].filter(Boolean).join(' '); } catch (e) { console.warn('[playloop] meat', e); }
    // The raw-meat warning and the courted allies share one heading.
    const warnSec = courted.length || meat ? `<div class="pl-sec"><div class="pl-eyebrow">Before you sleep</div>${meat ? `<p class="pl-line">${esc(meat)}</p>` : ''}${courted.slice(0, 2).map(v => `<div class="pl-learn pf-warn"><b>${esc(v.name)} decides in ${v.court.left} ${v.court.left === 1 ? 'day' : 'days'}</b><span>${esc(v.court.by)} is courting them. Gifts, aid or trade could keep them.</span></div>`).join('')}</div>` : '';
    // The list gives way, never the buttons (lead 2026-12-24, after a night
    // that pushed Not yet off a 736 screen): sections fold to one row, the
    // least needed first (fitNight: the map learned, their own roads, told at
    // the fire, the broadcast), and a folded row opens its section whole in
    // the list's place. What you feel, who left and what to do before you
    // sleep never fold; past every fold the list scrolls in its own box.
    const nf = ui.nightFold && ui.nightFold.day === st.day ? ui.nightFold : (ui.nightFold = { day: st.day, keys: [] });
    const nOpen = ui.nightOpen && ui.nightOpen.day === st.day ? ui.nightOpen.k : null;
    const learnRow = l => `<div class="pl-learn"><b>${esc(l.name)}</b><span>${esc(l.text)}${l.danger ? `${l.text ? ' · ' : ''}<em class="danger">${esc(l.danger)}</em>` : ''}</span></div>`;
    learned.sort((a, b) => (b.danger ? 1 : 0) - (a.danger ? 1 : 0));
    const toldSec = n => told.length ? `<div class="pl-sec"><div class="pl-eyebrow">Told at the fire</div>${told.slice(0, n).map(l => `<div class="pl-learn"><b>${esc(l.name)}</b><span>${esc(l.text)}</span></div>`).join('')}</div>` : '';
    const learnSec = n => learned.length ? `<div class="pl-sec"><div class="pl-eyebrow">The map learned</div>${learned.slice(0, n).map(learnRow).join('')}</div>` : '';
    const roadsN = (() => { try { return (g.villagerRoadsTonight ? g.villagerRoadsTonight() : []).length; } catch (e) { console.warn('[playloop] roads count', e); return 0; } })();
    const SECS = {
      learned: { name: 'The map learned', n: learned.length, short: listOpen ? '' : learnSec((felt.length >= 3 || !roomy ? 2 : 3) - (roads ? 1 : 0)), whole: () => learnSec(learned.length) },
      roads: { name: 'Their own roads', n: roadsN, short: roads, whole: () => (S.PlayLoopRoads ? S.PlayLoopRoads.nightSec(g, esc, roadsN) : '') },
      told: { name: 'Told at the fire', n: told.length, short: listOpen ? '' : toldSec(roomy ? 2 : 1), whole: () => toldSec(told.length) },
      cast: { name: 'On the broadcast', n: cast.top.length + cast.rest.length, short: missMore ? '' : castSec, whole: () => castSec },
    };
    const sec = k => { const x = SECS[k]; if (!x.short) return ''; return nf.keys.indexOf(k) >= 0 ? `<div class="pl-sec pl-nfold" data-nk="${k}"><div class="pl-foot-row"><button type="button" class="pl-text left" data-pl-nopen="${k}">${esc(x.name)}${x.n > 1 ? ` (${x.n})` : ''}</button><span></span></div></div>` : `<div class="pl-nwrap" data-nk="${k}">${x.short}</div>`; };
    const list = nOpen && SECS[nOpen] ? `${SECS[nOpen].whole()}<div class="pl-foot-row"><button type="button" class="pl-text left" data-pl="nfewer">Fewer</button><span></span></div>`
      : `${felt.length && !listOpen ? `<div class="pl-felt">${felt.map(f => `<p class="pl-feel${f.kind === 'quiet' ? ' quiet' : ''}">${esc(f.text)}</p>`).join('')}</div>` : ''}
        ${warnSec}
        ${listOpen ? '' : goneSec}
        ${sec('cast')}
        ${castMore ? '' : missSec}
        ${sec('told')}
        ${sec('roads')}
        ${sec('learned')}
        ${ui.msg ? `<p class="pl-line">${esc(ui.msg)}</p>` : ''}`;
    return `<div class="pl pl-night">
      <div class="pl-art short">${sceneSVG('meadow', 3, st.day, 7, { label: 'Night over Haven', h: 220, fire: 200 })}</div>
      <div class="pl-pad">
        <div class="pl-title"><span class="pl-sub">The day is done</span><h1>Night ${esc(st.day)}</h1></div>
        <div class="pl-night-list">${list}</div>
        <div class="pl-foot"><button type="button" class="pl-primary" data-pl="sleep">Sleep</button><button type="button" class="pl-text" data-pl="night-x">Not yet</button></div>
      </div></div>`;
  }

  // ---------- wiring ----------
  function rerender() { const r = UI().rerender; if (r) r(); }
  function act(fn) {
    ui.msg = null; markLog();
    ui.up = (G().state.scholar || {}).day; // up and about: the waking line has been dealt with
    const run = UI().runCellAction;
    // A choice that gives its own one-line account (fieldDo 'work:N': the
    // stay's summary) has that account as the place's line; the steps it
    // took stay in the log.
    // A queued beat opens once the press has settled (w11 2026-12-24): most
    // play-loop presses call neither doAction nor sleep, the engine's other
    // pumps. Drawing never pumps: render must not change the game.
    const go = () => { const r = fn(); if (r && typeof r.line === 'string' && r.line) ui.msg = r.line; settled(); return r; };
    try { if (run) run(go); else { go(); rerender(); } }
    catch (e) { console.warn('[playloop] action', e); rerender(); }
  }
  function settled() { const g = G(); if (g && g.challengePumpSettled) g.challengePumpSettled('playloop'); }
  function walkOn(home) {
    const g = G();
    // Arriving with nothing new to say shows no line: never an older one from another place.
    ui.block = null; ui.campAsk = null; ui.more = false; ui.newsOpen = false; ui.newsSqueeze = false; ui.msg = null; markLog(); ui.mark.quiet = true;
    // One leg at a time. Heading home keeps walking until home or trouble.
    const r = g.journeyWalk(home);
    if (r.stop === 'blocked') ui.block = r.blocked;
    else if (r.stop === 'nohome') ui.msg = r.why;
    else if (r.stop === 'interrupted' && r.interrupted !== 'combat') ui.msg = r.interrupted === 'lost' ? 'You lose the way and stop to get your bearings.' : null;
    settled();
    rerender();
  }
  function wire(root) {
    const g = G();
    const on = (sel, fn) => root.querySelectorAll(sel).forEach(el => { el.onclick = (ev) => { ev.preventDefault(); fn(el); }; });
    // An opened list at a place says when more of it is below its edge: a
    // row cut to a sliver there did not (w9 2026-12-25).
    root.querySelectorAll('.pl-place .pl-choices.scroll').forEach(el => {
      const below = () => el.classList.toggle('below', el.scrollTop + el.clientHeight < el.scrollHeight - 2);
      el.onscroll = below; below();
    });
    // The news, read whole when it fits; when the place runs past one phone
    // screen with it, it folds to its heading (unread until opened). Opened
    // again there, it gives back what the page runs over and scrolls inside
    // itself, as the place's line does.
    const card = root.querySelector('.pl-place .pl-news');
    // Folded for room, it opens again by itself once the room is back (the
    // beast gone, a shorter line): its last full height is known.
    if (card && card.classList.contains('fold') && ui.newsSqueeze && !ui.more && !ui.newsOpen) {
      // The place fills the screen; its free room is the slack between its
      // rows (the foot is pushed down), plus any left under the page.
      const pad = card.closest('.pl-pad'), gap = pad ? parseFloat(getComputedStyle(pad).rowGap) || 0 : 0;
      const kids = pad ? [...pad.children].filter(k => k.getClientRects().length).map(k => k.getBoundingClientRect()) : [];
      let room = Math.max(0, window.innerHeight - document.documentElement.scrollHeight);
      for (let i = 1; i < kids.length; i++) room += Math.max(0, kids[i].top - kids[i - 1].bottom - gap);
      // Its whole height now, measured in place (no paint between).
      const h0 = card.getBoundingClientRect().height, head = card.querySelector('.pl-news-head');
      const full = document.createElement('p'); full.textContent = ui.newsText || '';
      card.classList.remove('fold'); if (head) head.style.display = 'none'; card.appendChild(full);
      const h1 = card.getBoundingClientRect().height;
      full.remove(); if (head) head.style.display = ''; card.classList.add('fold');
      if (room >= h1 - h0) { ui.newsSqueeze = false; rerender(); return; }
    }
    if (card && !card.classList.contains('fold') && !ui.more) {
      const over = document.documentElement.scrollHeight - window.innerHeight;
      if (over > 1 && !ui.newsSqueeze && !ui.newsOpen) {
        ui.newsSqueeze = true;
        try { if (g.playCut && ui.newsItem) g.playCut([ui.newsItem]); } catch (e) { console.warn('[playloop] news cut', e); }
        rerender(); return;
      }
      const p = card.querySelector('p');
      if (over > 1 && p) {
        p.style.maxHeight = Math.max(42, Math.floor(p.getBoundingClientRect().height - over)) + 'px'; p.style.overflowY = 'auto';
        const below = () => p.classList.toggle('below', p.scrollTop + p.clientHeight < p.scrollHeight - 2);
        p.onscroll = below; below();
      }
    }
    // A line cut short says so ("more", blind study 1: cut with "..." and
    // never known to open), and its words stay unread for the night's
    // "You may have missed" until it is opened.
    root.querySelectorAll('[data-pl="line"]').forEach(el => {
      const cut = el.scrollHeight > el.clientHeight + 1;
      el.classList.toggle('cut', cut);
      if (cut && g.playCut) { try { g.playCut(ui.topItems || []); } catch (e) { console.warn('[playloop] cut', e); } }
    });
    on('[data-pl-kind]', el => { ui.pick = el.dataset.plKind; ui.plan = 0; ui.tap = null; rerender(); });
    on('[data-pl="other"]', () => { if (ui.tap) ui.tap = null; else ui.plan++; rerender(); });
    // Dawn pick: the nearest lit square within a fingertip of the touch is
    // picked and outlined; a touch farther from every lit square does nothing.
    const pickSvg = root.querySelector('.pl-map-svg[data-pick]');
    if (pickSvg) pickSvg.onclick = (ev) => {
      try {
        const m = pickSvg.getScreenCTM();
        if (!m) return;
        const pt = pickSvg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
        const q = pt.matrixTransform(m.inverse());
        const scale = Math.hypot(m.a, m.b) || 1;
        const tiles = g.map.tiles;
        let best = null;
        for (let y = 0; y < tiles.length; y++) for (let x = 0; x < tiles[y].length; x++) {
          if (!known(x, y)) continue;
          const cx = x * 36 + 16, cy = y * 36 + 16;
          const out = Math.hypot(Math.max(0, Math.abs(q.x - cx) - 16), Math.max(0, Math.abs(q.y - cy) - 16)) * scale;
          const mid = Math.hypot(q.x - cx, q.y - cy);
          if (out <= PICK_REACH && (!best || out < best.out || (out === best.out && mid < best.mid))) best = { x, y, out, mid };
        }
        if (!best) return;
        ev.preventDefault();
        ui.tap = { day: g.state.scholar.day, kind: ui.pick, x: best.x, y: best.y };
        rerender();
      } catch (e) { console.warn('[playloop] map pick tap', e); }
    };
    // Out with whoever is at the door: they come to you, and the walk is
    // aimed at the ground they named (nightWord.js goWithThem).
    const goMeet = (vid) => {
      const p = g.dawnMeetingPlan(vid);
      if (!p) { rerender(); return; }
      const r = g.goWithThem(p.outing);
      if (!r.ok) { ui.meetNo = { day: g.state.scholar.day, line: r.line }; rerender(); return; }
      ensureSnap(g.status());
      ui.dawnCastOpen = false; ui.duskPick = null; ui.meetNo = null;
      g.journeyStart(p);
      walkOn(false);
    };
    on('[data-pl-word]', el => {
      const w = g.nightWord().find(q => q.go && q.go.kind === el.dataset.plWord && (q.go.vid || '') === (el.dataset.vid || ''));
      if (!w) return;
      if (w.go.kind === 'meet') { goMeet(w.go.vid); return; }
      // Out with someone who means to bury their dead: they fall in beside
      // you and the walk is aimed at the body (burial.js burialGoWith).
      if (w.go.kind === 'bury') { const b = g.burialGoWith(w.go.vid); if (!b.ok) { ui.meetNo = { day: g.state.scholar.day, line: b.line }; rerender(); return; } }
      const p = g.journeyPlanTo('explore', w.go.target);
      if (!p) { rerender(); return; }
      ensureSnap(g.status());
      ui.dawnCastOpen = false; ui.duskPick = null;
      g.journeyStart(p);
      walkOn(false);
    });
    on('[data-pl="setout"]', () => {
      ui.dawnCastOpen = false;
      const k = g.journeyKinds().find(kk => kk.id === ui.pick);
      // A place picked on the map goes out by the same plan its card showed.
      if (ui.tap && ui.tap.day === g.state.scholar.day && ui.tap.kind === ui.pick && (g.dayPart || 0) < 2) {
        const pk = g.journeyPlanPick ? g.journeyPlanPick(ui.pick, ui.tap.x, ui.tap.y) : null;
        ui.tap = null;
        if (!pk || !pk.plan) { rerender(); return; }
        ensureSnap(g.status());
        ui.duskPick = null;
        g.journeyStart(pk.plan);
        walkOn(false);
        return;
      }
      const mt = ui.pick === 'forage' && (g.dayPart || 0) < 2 && g.dawnMeetingPlan ? g.dawnMeetingPlan() : null;
      if (mt && ui.plan === 0) { goMeet(mt.outing); return; }
      const p = k && k.plans[ui.plan - (mt ? 1 : 0)];
      if (!p) return;
      ensureSnap(g.status());
      ui.duskPick = null;
      g.journeyStart(p);
      if (!p.path.length) { rerender(); return; }
      walkOn(false);
    });
    on('[data-pl="stay"]', () => { ui.dawnCastOpen = false; ui.duskPick = null; ui.tap = null; g.journeyStay(); settled(); rerender(); });
    on('[data-pl="again"]', () => { if ((g.dayPart || 0) === 2) ui.duskPick = g.state.scholar.day; g.journeyReplan(); settled(); rerender(); });
    on('[data-pl="next"]', () => walkOn(false));
    on('[data-pl="home"]', () => walkOn(true));
    on('[data-pl="more"]', () => { ui.more = !ui.more; ui.newsOpen = false; rerender(); });
    on('[data-pl="news"]', () => {
      ui.newsOpen = !ui.newsOpen;
      try { if (ui.newsOpen && g.playShow && ui.newsItem) g.playShow([ui.newsItem], 'opened'); } catch (e) { console.warn('[playloop] news opened', e); }
      settled();
      rerender();
    });
    // An opened line is read in its own scroll (w11 phone fixes, 2026-12-23):
    // unclamped with no cap it ran the evening to 790/736 and 854/844 and put
    // 'Go to the fire' below the phone screen. The line gives back exactly
    // what the page ran over (two lines kept at least) and scrolls inside
    // itself; a tap closes it. Measured, not a fixed height: the place nests
    // its line deeper than the evening does.
    on('[data-pl="line"]', el => {
      const open = el.classList.toggle('open');
      el.style.maxHeight = '';
      if (!open) return;
      try { if (g.playShow) g.playShow(ui.topItems || [], 'opened'); } catch (e) { console.warn('[playloop] opened', e); }
      settled();
      const over = document.documentElement.scrollHeight - window.innerHeight;
      if (over > 0) el.style.maxHeight = Math.max(46, Math.floor(el.getBoundingClientRect().height - over)) + 'px';
    });
    // Carry on: the death has been said; its unfinished line goes with it.
    on('[data-pl="wake"]', () => { try { if (g.dismissWakeCard()) g.save(); } catch (e) { console.warn('[playloop] wake', e); } settled(); rerender(); });
    on('[data-pl="fallen"]', () => { const lf = g.state.lastFall; g.state.fallenSeen = lf ? lf.n : null; ui.msg = null; g.spentWord = null; markLog(); ui.mark.quiet = true; rerender(); });
    on('[data-pl="clear"]', () => { const b = ui.block; ui.block = null; act(() => g.clearBlockage(b.x ?? b.tx, b.y ?? b.ty)); });
    on('[data-pl-trouble]', el => { ui.msg = null; markLog(); try { g.troubleDo(el.dataset.plTrouble); } catch (e) { console.warn('[playloop] trouble', e); } settled(); rerender(); });
    on('[data-pl="fight"]', el => { ui.msg = null; try { g.startCombat(el.dataset.mid); } catch (e) { console.warn('[playloop] fight', e); } settled(); rerender(); });
    // The encounter: every choice is the engine's own (standoff.js); a walk
    // stops when it notices you more, and you choose again from there.
    on('[data-pl-sd]', el => {
      const k = el.dataset.plSd;
      ui.msg = null; ui.more = false; ui.newsOpen = false; ui.newsSqueeze = false; markLog();
      try {
        if (k === 'strike') g.standoffStrike();
        else if (k === 'go' || k === 'home') {
          const plan = g.standoffGoPlan();
          if (plan.kind === 'walk') {
            const r = g.standoffWalkOut();
            if (!r.ok || g.inCombat()) { rerender(); return; }
          }
          walkOn(k === 'home');
          return;
        } else g.standoffMove(k);
      } catch (e) { console.warn('[playloop] standoff', e); }
      settled();
      rerender();
    });
    // An answered beat says how it went on the screen it was answered on
    // (the dawn plan showed the night's word instead: the System's trial,
    // 2026-12-24). Its outcome is the last thing said: the hours it took
    // also carry Haven's comings and goings, which would bury it.
    on('[data-pl-contest]', el => act(() => {
      const r = g.contestChoose(+el.dataset.plContest);
      if (r && r.outcome === 'chosen' && !r.line) {
        const t = showLines(recentLines().slice(-1), 'place');
        if (t) { ui.beatSaid = { day: (G().state.scholar || {}).day, line: t }; return Object.assign({}, r, { line: t }); }
      }
      return r;
    }));
    on('[data-pl-stash]', el => { ui.counterMore = false; act(() => g.counterDo(el.dataset.plStash, el.dataset.plStash === 'hands' ? el.dataset.i : +el.dataset.i, el.dataset.vid)); });
    on('[data-pl-garden]', el => {
      const id = el.dataset.plGarden;
      if (id === 'sow') { ui.gardenSow = true; rerender(); return; }
      // The build step with a bed and a light to choose from opens them.
      if (id === 'build') {
        const row = ((g.gardenChoices() || {}).choices || []).find(c => c.id === 'build');
        if (row && (row.options || []).length > 1) { ui.gardenBuild = true; ui.gardenMore = false; rerender(); return; }
      }
      if (id === 'keeper' && !el.dataset.pid) { ui.gardenKeep = true; rerender(); return; }
      ui.gardenSow = false; ui.gardenKeep = false; ui.gardenMore = false; ui.gardenBuild = false;
      if (id === 'nokeeper') { act(() => g.gardenDo('keeper', null)); return; }
      if (id === 'outside') ui.gardenOut = true;
      act(() => g.gardenDo(id, el.dataset.pid));
    });
    on('[data-pl="garden-x"]', () => {
      if (ui.gardenSow || ui.gardenKeep || ui.gardenBuild) { ui.gardenSow = false; ui.gardenKeep = false; ui.gardenBuild = false; }
      else {
        ui.garden = false; ui.gardenX = true;
        if (ui.gardenOut && !g.state.scholar.insideHaven) { try { g.gardenDo('inside'); } catch (e) { console.warn('[playloop] inside', e); } settled(); }
        ui.gardenOut = false;
      }
      rerender();
    });
    on('[data-pl="counter-more"]', () => { ui.counterMore = !ui.counterMore; rerender(); });
    on('[data-pl-cpick]', el => { ui.counterPick = (ui.counterSeen || [])[+el.dataset.plCpick] || null; ui.counterMore = false; rerender(); });
    on('[data-pl="garden-more"]', () => { ui.gardenMore = !ui.gardenMore; rerender(); });
    on('[data-pl-trader]', el => act(() => {
      const k = el.dataset.plTrader;
      if (k === 'feed') g.feedRiverTrader(); else if (k === 'snub') g.snubRiverTrader(); else g.tradeRiverTrader();
    }));
    try { if (UI().wireSelfBar) UI().wireSelfBar(); } catch (e) { console.warn('[playloop] wire self bar', e); }
    try { if (PLH()) PLH().wire(root, { rerender }); } catch (e) { console.warn('[playloop] wire haven', e); }
    wireFire(root);
    on('[data-pl-duo]', el => act(() => g.outingDo(el.dataset.plDuo)));
    // A body's row: Search opens the pack sheet on the body; the rest run bodyDo.
    on('[data-pl-body]', el => {
      const cid = el.dataset.plBody, v = el.dataset.bv;
      if (v === 'search') { if (S.PlayLoopPack && S.PlayLoopPack.openBody) { S.PlayLoopPack.openBody(ui, cid); rerender(); } return; }
      act(() => g.bodyDo(cid, v));
    });
    on('[data-pl-lm]', el => act(() => g.landmarkAct(el.dataset.plLm, el.dataset.lm)));
    if (S.PlayloopFeed) S.PlayloopFeed.wire(root, act, rerender);
    on('[data-pl-vc]', el => act(() => {
      const vil = (g.state.otherVillages || []).find(v => v.x === g.map.px && v.y === g.map.py && v.generated);
      if (vil) g.villageCardAction(vil.id, el.dataset.plVc, { giftKcal: +el.dataset.vg || 0 });
    }));
    on('[data-pl-sk]', el => act(() => g.placeSkillDo(el.dataset.plSk)));
    on('[data-pl-mk="open"]', () => { if (S.PlayLoopMarket) { S.PlayLoopMarket.open(); rerender(); } });
    if (S.PlayLoopHeld) S.PlayLoopHeld.wire(root, act);
    if (S.fieldWire) S.fieldWire(root, act);
    on('[data-pl-act]', el => {
      const cx = +el.dataset.cx, cy = +el.dataset.cy, label = el.dataset.plAct;
      if (/^Garden/.test(label)) { ui.garden = true; ui.gardenX = false; fire.open = 'stores'; fire.expand = null; if (PLH()) { PLH().ui.open = null; } rerender(); return; }
      if (label === 'Set up camp') { ui.campAsk = { cx, cy }; rerender(); return; }
      act(() => { if (g.areaPrepare(cx, cy)) UI().doContextAction(cx, cy, label); });
    });
    on('[data-pl="camp-yes"]', () => { const c = ui.campAsk; ui.campAsk = null; if (!c) return rerender(); act(() => { if (g.areaPrepare(c.cx, c.cy)) g.setUpCamp(); }); });
    on('[data-pl="camp-no"]', () => { ui.campAsk = null; rerender(); });
    on('[data-pl="sleep-out"]', () => act(() => { const r = g.nightOutDo(); if (r && r.ok === false && r.why) g.say(r.why); return r; }));
    on('[data-pl="fire"]', () => {
      // A decision or trouble still waiting keeps the evening, where its card
      // is drawn (pinned open); the night draws none, and Sleep would only
      // wake at once (w11 2026-12-24). The button shows dim meanwhile.
      if (waitsOnYou()) { rerender(); return; }
      ensureSnap(g.status());
      // Staying in (or coming home early) still spends the day at Haven: the
      // clock runs to dusk on the game's own day-parts, so the people out
      // working come home before the fire and Sleep is not refused as
      // "barely dawn" (browser check 2026-12-15 stalled here).
      // At the fire, those who came home tell what the ground gave (placeLore).
      try { g.fireEvening(); } catch (e) { console.warn('[playloop] day at Haven', e); }
      // No pump here: the night screen draws no decision card, and a beat
      // opened now would hold Sleep (it wakes at once with a start). The
      // night ends in Sleep, which pumps itself, so a beat queued today
      // opens at first light (screen-truth b3-departures, 2026-12-24).
      ui.night = true; ui.msg = null; rerender();
    });
    on('[data-pl="night-x"]', () => { ui.night = false; rerender(); });
    on('[data-pl="cast-more"]', () => { ui.castMore = !ui.castMore; ui.missMore = false; rerender(); });
    on('[data-pl="miss-more"]', () => { ui.missMore = !ui.missMore; ui.castMore = false; rerender(); });
    on('[data-pl-nopen]', el => { ui.nightOpen = { day: (G().state.scholar || {}).day, k: el.dataset.plNopen }; ui.castMore = false; ui.missMore = false; rerender(); });
    on('[data-pl="nfewer"]', () => { ui.nightOpen = null; rerender(); });
    on('[data-pl="dawn-cast"]', () => { ui.dawnCastOpen = !ui.dawnCastOpen; rerender(); });
    on('[data-pl="sleep"]', () => {
      const day = g.state.scholar.day;
      try { g.sleep(); } catch (e) { console.warn('[playloop] sleep', e); }
      if (g.state.scholar.day !== day) { ui.night = false; ui.msg = null; ui.gardenX = false; ui.garden = false; ui.gardenOut = false; ui.castMore = false; ui.missMore = false; }
      else ui.msg = lastLine();
      // Woken before dawn by something that waits on you (a contest, a beat,
      // trouble at the gate): leave the night, which draws no card for it.
      if (ui.night && waitsOnYou()) ui.night = false;
      rerender();
    });
    on('[data-pl="menu"]', () => { ui.menu = true; rerender(); });
    on('[data-pl="menu-x"]', () => { ui.menu = false; rerender(); });
    on('[data-pl="classic"]', () => { ui.classic = true; ui.menu = false; rerender(); });
    on('[data-pl-menu]', el => {
      const k = el.dataset.plMenu, u = UI();
      ui.menu = false;
      if (k === 'classic') { ui.classic = true; rerender(); return; }
      rerender();
      try {
        // The pack opens in the play loop's own look (playloop-pack.js); the classic one stays in Classic view.
        if (k === 'pack' && S.PlayLoopPack) { S.PlayLoopPack.open(ui); rerender(); }
        else if (k === 'pack' && u.invSheet) u.invSheet();
        else if (k === 'people' && PLH() && PLH().rosterSheet) { ui.menu = 'people'; rerender(); }
        else if (k === 'people' && u.openRoster) { ui.classic = true; u.openRoster(); }
        else if (k === 'codex' && u.codexScreen) u.codexScreen();
        // A waiting evolution opens as its sheet, here, not the You page (w11 2026-12-24).
        else if (k === 'you' && u.evolutionOffer && u.evolutionOffer() && u.evolveSheet) u.evolveSheet();
        else if (k === 'you' && u.characterSheet) u.characterSheet();
        else if (k === 'settings' && u.openSettings) u.openSettings();
        else if (k === 'records' && u.recordsScreen) u.recordsScreen(() => rerender());
      } catch (e) { console.warn('[playloop] menu', e); }
    });
  }

  function pill() {
    let el = document.getElementById('pl-return');
    if (!el) {
      el = document.createElement('button');
      el.id = 'pl-return'; el.type = 'button'; el.className = 'pl-return hidden';
      el.textContent = 'Back to the day';
      // An open classic card or talk would keep the classic view (takes() refuses
      // while one is open) and hide this pill with it (blind study 1, VERDICTS
      // C1): it closes as its own ✕ would, then the day comes back.
      el.onclick = () => { try { const u = UI(); if (u.leaveClassicPanels) u.leaveClassicPanels(); } catch (e) { console.warn('[playloop] leave classic', e); } ui.classic = false; el.classList.add('hidden'); rerender(); };
      document.body.appendChild(el);
    }
    return el;
  }

  // ---------- the fight ----------
  // The fight keeps its whole engine and every verb; the play loop only
  // reskins it. Tap a lit square to move (tbPlayerMove already prices the
  // path); the d-pad hides because tapping replaces it (Steve approved
  // tap-to-move 2026-12-14).
  function fightHead(frame) {
    const g = G(), st = g.status ? g.status() : {};
    const f = g.tbfight;
    let head = frame.querySelector('.pl-fhead');
    if (!head) { head = document.createElement('header'); head.className = 'pl-fhead'; frame.prepend(head); }
    const x = g.map.px, y = g.map.py;
    const name = g.journeyPlaceName ? g.journeyPlaceName(x, y) : 'Here';
    const mine = !!(f && !f.over && g.tbIsPlayerTurn());
    const p = g.tbFighter && g.tbFighter('p');
    const left = p ? (p.moveLeft || 0) : 0;
    const turn = f && f.over ? 'Over' : mine ? ('Your turn' + (left ? ` · ${left} move` : '')) : 'Their turn';
    const pillCls = mine ? ' on' : '';
    const hp = p && p.maxHp ? pct(p.hp, p.maxHp) : pct(st.health, 100);
    const food = pct(st.kcal, st.kcalCap || 2400);
    const m = (label, v) => `<div class="pl-meter${v < 40 ? ' low' : ''}"><span>${label}</span><i><b style="width:${v}%"></b></i></div>`;
    head.innerHTML = `<div class="pl-fhead-l"><b>${esc(name)}</b><span>${esc(partLabel(g, st))} · Day ${st.day || 1}</span></div>` +
      `<div class="pl-fhead-r"><span class="pl-turn${pillCls}" role="status">${esc(turn)}</span>` +
      `<div class="pl-meters" aria-label="Health ${hp}%, food ${food}%">${m('Health', hp)}${m('Food', food)}</div></div>`;
  }

  function markReach() {
    const g = G();
    const grid = document.querySelector('body.pl-fight .field-layout .detail');
    if (!grid || !g) return 0;
    grid.querySelectorAll('.pl-reach').forEach(c => c.classList.remove('pl-reach'));
    const f = g.tbfight;
    if (!f || f.over || !g.tbIsPlayerTurn()) return 0;
    const p = g.tbFighter('p');
    if (!p || p.moveLeft <= 0) return 0;
    const taken = new Set();
    for (const o of f.fighters) {
      if (!o.alive || o.fled || o.key === 'p') continue;
      let tiles = [[o.mx, o.my]];
      try { tiles = g.fighterTiles(o); } catch (e) { console.warn('[playloop] tiles', e); }
      for (const [tx, ty] of tiles) taken.add(tx + ',' + ty);
    }
    let n = 0;
    grid.querySelectorAll('.cell[data-cx]').forEach(el => {
      const cx = +el.dataset.cx, cy = +el.dataset.cy;
      if (cx === p.mx && cy === p.my) return;
      if (Math.max(Math.abs(cx - p.mx), Math.abs(cy - p.my)) > p.moveLeft) return;
      if (taken.has(cx + ',' + cy)) return;
      // The same path and price tbPlayerMove will charge: a lit square is a
      // promise the move succeeds.
      const path = g.findPath(p.mx, p.my, cx, cy);
      if (!path || !path.length) return;
      const cost = path.reduce((s, [tx, ty]) => s + g.tbTerrainCost(tx, ty), 0);
      if (cost <= p.moveLeft) { el.classList.add('pl-reach'); n++; }
    });
    return n;
  }

  // Leaving a fight is stepping off the board's edge (tbBarrierExit, Steve
  // 2026-10-06). The fight skin moves by tapping lit squares and hides the
  // D-pad, so no tap can leave the board: standing on an edge offers the
  // same crossing as a button. A sealed fight shows none (the barrier holds).
  function edgeRun() {
    const g = G();
    const old = document.querySelector('.pl-run');
    if (old) old.remove();
    const f = g && g.tbfight;
    if (!f || f.over || !g.tbIsPlayerTurn() || f.noFlee || (g.state && g.state.arenaContest)) return null;
    const p = g.tbFighter('p');
    if (!p || p.moveLeft <= 0) return null;
    const gm = g.tbGridMax();
    const dirs = [];
    if (p.my === gm) dirs.push([0, 1, 'south']);
    if (p.my === 0) dirs.push([0, -1, 'north']);
    if (p.mx === 0) dirs.push([-1, 0, 'west']);
    if (p.mx === gm) dirs.push([1, 0, 'east']);
    // Only edges that lead somewhere: the world's own edge refuses.
    const ok = dirs.filter(([dx, dy]) => { const nx = g.map.px + dx, ny = g.map.py + dy; return nx >= 0 && nx <= 8 && ny >= 0 && ny <= 8; });
    if (!ok.length) return null;
    const row = document.querySelector('.phone-primary-actions');
    if (!row || !row.parentElement) return null;
    const wrap = document.createElement('div');
    wrap.className = 'pl-run';
    // At Haven, say what leaving costs before the tap (Game.havenLeaveNote,
    // by edge: a run that ends inside Haven gets you in, and it stays out).
    const haven = (dx, dy) => {
      try { return g.havenLeaveNote ? g.havenLeaveNote(f, dx, dy) : ''; } catch (e) { console.warn('[playloop] haven note', e); return ''; }
    };
    const inside = (dx, dy) => {
      try { return !!(g.tbExitIntoHaven && g.tbExitIntoHaven(dx, dy)); } catch (e) { console.warn('[playloop] into haven', e); return false; }
    };
    // Against a titan, an edge it will not follow you over ends the assault.
    const assault = (dx, dy) => {
      try { return g.assaultLeaveNote && g.tbExitEnds(dx, dy) ? g.assaultLeaveNote(f) : ''; } catch (e) { console.warn('[playloop] assault note', e); return ''; }
    };
    wrap.innerHTML = ok.map(([dx, dy, w]) => { const end = assault(dx, dy), into = inside(dx, dy), note = haven(dx, dy); return `<button type="button" data-dx="${dx}" data-dy="${dy}">Run for it · ${w}<small>Spends your movement. ${end || (into ? '' : 'It may follow.')}${note ? (end || !into ? ' ' : '') + note : ''}</small></button>`; }).join('');
    wrap.querySelectorAll('button').forEach(btn => {
      btn.onclick = (ev) => {
        ev.preventDefault();
        try { g.tbBarrierExit(+btn.dataset.dx, +btn.dataset.dy); } catch (e) { console.warn('[playloop] run', e); }
        // Into Haven: the screen you land on leads with the gate's line, whole
        // (the opened list), not the line from before the fight.
        try {
          const day = (g.state.scholar || {}).day, gs = f.over && f.gateLine && g.gateSaidFresh ? g.gateSaidFresh(day) : null;
          // An answer given before the run is older news: the gate's line leads.
          if (gs) { ui.gateSaid = { day, line: gs.line }; ui.beatSaid = null; ui.dawnCastOpen = true; }
        } catch (e) { console.warn('[playloop] gate line', e); }
        settled();
        rerender();
      };
    });
    row.parentElement.insertBefore(wrap, row);
    return ok.length;
  }

  function fightChrome() {
    const frame = document.querySelector('.field-layout');
    if (!frame) return;
    fightHead(frame);
    markReach();
    try { edgeRun(); } catch (e) { console.warn('[playloop] edge run', e); }
  }

  S.PlayLoop = {
    ui,
    // The pump after a settled press, for the play loop's other screens
    // (Haven's asks, the contest, the fight): see settled().
    settled() { settled(); },
    markReach,
    edgeRun,
    sceneSVG,
    // The green game is the default (Steve 2026-12-29: "I want the more green
    // look"; "We agreed on a sketch for a reason"). The play-loop screens stay
    // until what they do that the green field lacks is ported (journeys, the
    // dawn plan, asks at the fire); they draw only when chosen ('on').
    enabled() {
      try { return localStorage.getItem('oversight.playloop') === 'on'; } catch (e) { console.warn('[playloop] storage', e); return false; }
    },
    takes(st, ctx) {
      const g = G();
      if (!this.enabled() || ui.classic) return false;
      if (!g || !g.journeyKinds || !g.map) return false;
      // C2: a contest takes you out of whatever you were doing (a tent, a talk, the road): playloop-contest.js.
      if (!st.over && S.PlayLoopContest && S.PlayLoopContest.takes(g, ui)) return true;
      // C11: a fight whose family has passed parity is drawn in the place (playloop-fight.js).
      if (!st.over && (st.inCombat || (g.inCombat && g.inCombat()))) return !!(S.PlayLoopFight && !(ctx && (ctx.chat || ctx.inline)) && S.PlayLoopFight.takes(g, ui));
      if (st.over || st.inCombat || (g.inCombat && g.inCombat())) return false;
      if (ctx && (ctx.chat || ctx.inline)) return false;
      if (g.state.scholar && g.state.scholar.insideTent) return false;
      // THE LONG WAY HOME: the nomad road keeps its own itinerary screen.
      // Its screen is the play loop's own when playloop-nomad.js is loaded (world lane 2026-12-28).
      try { if (g.nomad && g.nomad.onRoad && g.nomad.onRoad()) return !!(S.PlayLoopNomad && S.PlayLoopNomad.screen); } catch (e) { console.warn('[playloop] road', e); }
      const ac = g.state.activeContest;
      if (ac && ac.arenaSuspended) return false;
      return true;
    },
    render(root, st) {
      const g = G();
      // The play loop tells the System's arrival in its own lines (the screen's
      // line and the broadcast), so its arrival is finished once a play-loop
      // screen draws after it (Game.playLoopArrivalTold). Marking it here keeps the classic
      // view's cinematic from replaying it later; a save made before this
      // (w11 phone fixes, 2026-12-23) is marked on its first play-loop screen.
      // A game with the play loop off never draws here and keeps the cinematic.
      try { if (g && g.playLoopArrivalTold) g.playLoopArrivalTold(); }
      catch (e) { console.warn('[playloop] arrival told', e); }
      if (S.PlayLoopContest && S.PlayLoopContest.takes(g, ui)) {
        document.body.classList.add('playloop');
        document.body.classList.remove('in-combat', 'titan-fight', 'pl-fight', 'pl-enter');
        pill().classList.add('hidden');
        return S.PlayLoopContest.render(root, st, this);
      }
      if (S.PlayLoopFight && S.PlayLoopFight.takes(g, ui)) {
        document.body.classList.add('playloop');
        document.body.classList.remove('in-combat', 'titan-fight', 'pl-fight', 'pl-enter');
        pill().classList.add('hidden');
        return S.PlayLoopFight.render(root, st, this);
      }
      ensureSnap(st);
      const m = mode(st);
      document.body.classList.add('playloop');
      document.body.classList.remove('in-combat', 'titan-fight', 'pl-fight', 'pl-enter');
      ui.fighting = false;
      let table = '';
      try { table = PLH() ? PLH().tableScreen(st) : ''; } catch (e) { console.warn('[playloop] table', e); }
      // A scattered party's dawn and camp (playloop-scatter.js).
      const sc = S.PlayLoopScatter, kit = sc && sc.takes(st, m) ? { ui, esc, meters, menuBtn, menuSheet, lastLine, walkOn, ensureSnap, rerender, decisionCard, troubleCard, sceneSVG } : null;
      // The pack, opened from the ••• menu, is its own play-loop screen (playloop-pack.js).
      const PK = S.PlayLoopPack, pack = !table && PK && PK.takes(ui) ? { counterCard, menuSheet, rerender } : null;
      // Name Your Price, opened from a place's row, is its own screen (playloop-market.js).
      const MK = S.PlayLoopMarket, market = !table && !pack && MK && MK.takes() ? { menuSheet, rerender, act } : null;
      // The Long Way Home's road (playloop-nomad.js).
      const NM = S.PlayLoopNomad, road = !table && !pack && !market && NM && NM.screen && NM.takes(G()) ? { ui, esc, meters, menuBtn, menuSheet, lastLine, rerender, decisionCard, troubleCard, sceneSVG } : null;
      const html = table ? table : pack ? PK.screen(st, pack) : market ? MK.screen(st, market) : road ? NM.screen(st, road) : kit ? sc.screen(st, m, kit) : m === 'night' ? nightScreen(st) : m === 'place' ? placeScreen(st) : m === 'evening' ? eveningScreen(st) : dawnScreen(st);
      root.innerHTML = html;
      wire(root);
      if (pack) PK.wire(root, pack);
      if (market) MK.wire(root, market);
      if (m === 'evening' && !table && !kit && !pack && !market) { try { fitFire(root); } catch (e) { console.warn('[playloop] fit', e); } }
      if (m === 'night' && !table && !kit && !pack && !market) { try { fitNight(root); } catch (e) { console.warn('[playloop] night fit', e); } }
      if (kit && !pack && !road && !market) sc.wire(root, kit);
      if (road) NM.wire(root, road);
      pill().classList.add('hidden');
      try { window.scrollTo(0, 0); } catch (e) { /* no scroll in some shells */ }
      return m;
    },
    // The run's end in the play loop's frame (ledger.js runEndHTML: the same
    // ending the classic screen draws). app.js ending() hands it here; the
    // ending reads in its own scroll, Begin a new village stays in reach.
    endScreen(root, title) {
      let end = null;
      try { end = G().runEndHTML(); } catch (e) { console.warn('[playloop] end', e); }
      if (!root || !end || !end.html) return false;
      document.body.classList.add('playloop');
      document.body.classList.remove('in-combat', 'titan-fight', 'pl-fight', 'pl-enter');
      const word = { survived: 'The run is over: survived', endured: 'The run is over: endured', fallen: 'The run is over' }[end.tone] || 'The run is over';
      root.innerHTML = `<div class="pl pl-end"><div class="pl-pad">
        <div class="pl-eyebrow">${esc(word)}</div>
        <div class="pl-end-body">${end.html}</div>
        <div class="pl-foot"><button type="button" class="pl-primary" data-pl="again">Begin a new village</button></div>
      </div></div>`;
      const b = root.querySelector('[data-pl="again"]');
      if (b) b.onclick = (ev) => { ev.preventDefault(); document.body.classList.remove('playloop'); title(); };
      try { pill().classList.add('hidden'); } catch (e) { console.warn('[playloop] end pill', e); }
      try { window.scrollTo(0, 0); } catch (e) { /* no scroll in some shells */ }
      return true;
    },
    afterClassic(ctx) {
      document.body.classList.remove('playloop');
      const g = G();
      const fight = this.enabled() && !ui.classic && !!(g && g.tbfight && !g.tbfight.over);
      // The place's scene gives way to its grid as the fight starts: the
      // same space, seen from above (pl-enter plays once).
      const entering = fight && !ui.fighting;
      ui.fighting = fight;
      document.body.classList.toggle('pl-fight', fight);
      if (entering) {
        document.body.classList.add('pl-enter');
        setTimeout(() => document.body.classList.remove('pl-enter'), 700);
      }
      if (!fight) { const h = document.querySelector('.pl-fhead'); if (h) h.remove(); }
      else { try { fightChrome(); } catch (e) { console.warn('[playloop] fight', e); } }
      // The pill shows whenever the classic view is up by choice, or because a
      // classic card or talk opened from the play loop holds it (VERDICTS C1).
      const show = this.enabled() && !fight && (ui.classic || !!(ctx && (ctx.chat || ctx.inline)));
      pill().classList.toggle('hidden', !show);
    },
  };
})();
