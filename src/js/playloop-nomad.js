// @ontology
// system: playloop-nomad
// description: The play loop's screen for The Long Way Home (docs/WORLD-REGIONS.md §6, Steve 2026-10-14: "Expedition is leaving your village as a nomad to find remaining family. That should be another bonus ending."). Leaving Haven was reached from the play loop (Around Haven's "Leave the village", the classic doContextAction's two-tap leaveTap), but the road itself handed the player back to the classic map: playloop.js bowed out while nomad.onRoad(). This layer draws the road as one play-loop screen from the same state and the same taps (world lane, goal C7, 2026-12-28; Steve 2026-12-28: "It's the new version, simpler than the original to access and play, but without losing and of the depth below the surface."): where the party is, who each one seeks there, the legs ahead, what the party carries and how long it lasts; a reunion's choice or a village on the road as the card (havenLife.js 'kin' and 'roadvillage' asks, the classic beats); and the road's own verbs, Move on and Settle (nomad-drive.js moveOnTap/settleTap, two taps each, the first says the cost), with the day's Wait and Sleep the classic lower menu had. A new file because nothing existing holds a road screen: playloop-scatter.js is the scattered party's road (scatter.js), a different system, and playloop.js is shared.
// provides:
//   - Scattering.PlayLoopNomad.view(g) -> {region, day, party:[{id, name, bearer}], seeking:[{kin, seeker}], ahead:[region], fallen, found, food, foodDays, strange (nomad-wild strangerForageMult < 1 on a leg), asks:[ask], canMove, next} | null when not on the road (pure read; node tests use it)
//   - Scattering.PlayLoopNomad.takes(g) -> true while the party is on the road
//   - Scattering.PlayLoopNomad.screen(st, kit) -> the road's screen (HTML; browser only)
//   - Scattering.PlayLoopNomad.wire(root, kit): the road's buttons (browser only)
// rules:
//   - real_engine: Move on and Settle are nomadDrive.moveOnTap/settleTap, the reunion and the village are havenAnswer on the 'kin'/'roadvillage' asks (changedTap, villageTap), Wait is doAction('wait'), Make camp runs the day out on endDayPart and then sleep(): the classic road's own calls (code: wire)
//   - two_tap: leaving the leg is free; settling ends the run, and the road driver's first tap says so (nomad-drive.js settleTap), the line under the title shows it (code: screen)
//   - doesnt_show: kin are named as the road knows them (the leg's kinNames); a region the party has not reached is named by the itinerary the bearer planned from what they learned, never by where the kin truly are (code: view)
//   - one_screen: the party, the seeking, the legs ahead and the verbs fit one phone screen; a reunion or a village takes the card's place; a beat or trouble the game waits on (decisionCard, troubleCard) stands alone, with no road verbs under it (code: screen)
// consumes:
//   - Game.nomad.onRoad/party/upkeep, state.road (nomad.js); Game.nomadWild.strangerForageMult (nomad-wild.js); Game.nomadDrive.moveOnTap/settleTap (nomad-drive.js); Game.havenAsks/havenAnswer (havenLife.js 'kin', 'roadvillage'); Game.regionDef, displayName, firstRef, doAction, endDayPart, sleep, tileAt, map
//   - Scattering.PlayLoop kit (playloop.js render passes it): ui, esc, meters, menuBtn, menuSheet, lastLine, rerender, decisionCard, troubleCard, sceneSVG
(function () {
  'use strict';
  const S = globalThis.Scattering;
  if (!S) return;

  function onRoad(g) {
    try { return !!(g && g.nomad && g.nomad.onRoad && g.nomad.onRoad()); } catch (e) { console.warn('[playloop-nomad] onRoad', e && e.message); return false; }
  }
  function regionName(g, id) {
    try { const d = g.regionDef ? g.regionDef(id) : null; return String((d && d.name) || id || 'the road').replace(/^(the|a|an)\s+/i, m => m.toLowerCase()); } catch (e) { console.warn('[playloop-nomad] region', e && e.message); return String(id || 'the road'); }
  }
  function ref(g, id) {
    try { return String(g.firstRef ? g.firstRef(id) : g.displayName(id)); } catch (e) { return 'someone'; }
  }


  function view(g) {
    if (!onRoad(g)) return null;
    const r = g.state.road;
    const leg = r.legIndex >= 0 ? r.legs[r.legIndex] : null;
    const party = g.nomad.party ? g.nomad.party() : [];
    const seeking = [];
    if (leg) for (const k of (leg.kinNames || (leg.kinName ? [leg.kinName] : []))) {
      const owner = (leg.kinOwners || {})[k];
      if ((r.foundKin || []).some(f => f.name === k)) continue;
      seeking.push({ kin: k, seeker: owner ? cap(ref(g, owner)) : 'You' });
    }
    const ahead = (r.legs || []).filter(l => l.status === 'pending').map(l => regionName(g, l.regionId));
    const up = g.nomad.upkeep ? g.nomad.upkeep() : 0;
    const food = Math.max(0, Math.round((r.supplies && r.supplies.food) || 0));
    // Strangers' foraging (nomad-wild.js strangerForageMult): ground nobody
    // in the party knows gives less; said in words, never the number.
    let strange = false;
    try { strange = !!(leg && g.nomadWild && g.nomadWild.strangerForageMult && g.nomadWild.strangerForageMult() < 1); } catch (e) { console.warn('[playloop-nomad] forage', e && e.message); }
    let asks = [];
    try { asks = (g.havenAsks() || []).filter(a => a.kind === 'kin' || a.kind === 'roadvillage'); } catch (e) { console.warn('[playloop-nomad] asks', e && e.message); }
    return {
      region: leg ? regionName(g, leg.regionId) : null, day: r.daysOnRoad || 0,
      party, seeking, ahead, fallen: (r.fallen || []).length, found: (r.foundKin || []).map(f => f.name),
      food, foodDays: up > 0 ? Math.floor(food / up) : null, asks, strange,
      canMove: !!(leg || ahead.length), next: ahead[0] || null,
    };
  }

  const list = xs => xs.length <= 1 ? (xs[0] || '') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1];

  function screen(st, kit) {
    const g = S.Game, esc = kit.esc;
    const v = view(g);
    if (!v) return '';
    const part = g.dayPart || 0;
    const pending = (kit.decisionCard && kit.decisionCard()) || (kit.troubleCard && kit.troubleCard());
    const line = kit.ui.msg || kit.lastLine();
    let art = '';
    try { const ty = ((g.tileAt && g.tileAt(g.map.px, g.map.py)) || {}).type; art = kit.sceneSVG ? kit.sceneSVG(!ty || ty === 'haven' ? 'meadow' : ty, part, g.map.px, g.map.py, { label: v.region || 'The road' }) : ''; } catch (e) { console.warn('[playloop-nomad] art', e); }
    const ask = v.asks[0];
    const askCard = ask ? `<div class="pl-card pl-decision pl-ask"><div class="pl-eyebrow">${esc(ask.eyebrow)}</div><div class="pl-body"><p>${esc(ask.text)}</p></div>
      <div class="pl-choices">${ask.choices.map(c => `<button type="button" class="pl-choice${c.ok === false ? ' dim' : ''}" data-pln-ask="${esc(ask.id)}" data-c="${esc(c.id)}"${c.ok === false ? ' disabled' : ''}><span>${esc(c.label)}</span>${c.sub ? `<small>${esc(c.sub)}</small>` : ''}</button>`).join('')}</div></div>` : '';
    // Named as Haven knows them: a known name by its first word; someone
    // known only by their look is counted, not cut to "the".
    const named = [], unnamed = v.party.filter(p => !p.bearer).filter(p => { let n = ''; try { n = String(g.displayName(p.id)); } catch (e) { n = ''; } if (!n || /^(a|an|the|someone)\b/i.test(n)) return true; named.push(n.split(' ')[0]); return false; }).length;
    const names = ['you'].concat(named, unnamed ? [`${unnamed} ${named.length ? 'more' : unnamed === 1 ? 'other' : 'others'}`] : []);
    const seek = v.seeking.length ? v.seeking.map(s => `${s.seeker === 'You' ? 'You look' : s.seeker + ' looks'} for ${s.kin}`).join('. ') + '.' : (v.region ? 'Nobody you seek is known to be here now.' : 'Between legs.');
    const food = v.foodDays == null ? '' : v.food <= 0 ? ' Nothing left of what you carried.' : ` Food for about ${v.foodDays} ${v.foodDays === 1 ? 'day' : 'days'}.`;
    const wild = v.strange ? ' The ground is strange to all of you, and gives less than ground you know.' : '';
    const card = `<div class="pl-card pl-road"><div class="pl-eyebrow">The long way home · day ${esc(v.day)}</div>
      <p class="pl-line">${esc(seek)}</p>
      <p class="pl-line dim">${esc(cap(list(names)))} on the road.${v.fallen ? ` ${v.fallen} lost to it.` : ''}${esc(food)}${esc(wild)}</p>
      ${v.found.length ? `<p class="pl-line dim">Found: ${esc(list(v.found))}.</p>` : ''}
      ${v.ahead.length ? `<p class="pl-line dim">Ahead: ${esc(list(v.ahead.slice(0, 3)))}${v.ahead.length > 3 ? ` and ${v.ahead.length - 3} more` : ''}.</p>` : ''}</div>`;
    // One phone screen: a short scene, the line, the card (or the road's
    // decision), then the verbs in the foot: Move on and the night as the
    // two buttons, Wait and Settle as text beside them.
    // A beat or trouble the game waits on stands alone (no scene, no line,
    // no road verbs), as the play loop's other screens give it the room.
    if (pending) return `<div class="pl pl-evening has-card pl-nomad"><div class="pl-pad"><div class="pl-title"><h1>${esc(cap(v.region || 'The road'))}</h1><span>Day ${esc(st.day)}</span></div>${pending}</div>${kit.menuSheet()}</div>`;
    return `<div class="pl pl-evening has-card pl-nomad">
      <div class="pl-art short">${art}<div class="pl-art-menu">${kit.menuBtn()}</div></div>
      <div class="pl-pad">
        <div class="pl-title"><h1>${esc(cap(v.region || 'The road'))}</h1><span>Day ${esc(st.day)}</span></div>
        ${line ? `<p class="pl-line">${esc(line)}</p>` : ''}
        ${askCard || card}
        ${`<div class="pl-foot-row"><button type="button" class="pl-text left" data-pln="wait">Wait a while</button><button type="button" class="pl-text" data-pln="settle">Settle here, for good</button></div>
        <div class="pf-foot">
          <button type="button" class="pl-secondary" data-pln="move"${v.canMove ? '' : ' disabled'}>Move on</button>
          <button type="button" class="pl-primary${askCard ? ' dim' : ''}" data-pln="sleep">Make camp<small>${esc(v.next ? 'Move on goes to ' + v.next : 'The rest of the day and the night')}</small></button></div>`}
      </div>${kit.menuSheet()}</div>`;
  }
  const cap = t => String(t || '').charAt(0).toUpperCase() + String(t || '').slice(1);

  function wire(root, kit) {
    const g = S.Game;
    const run = fn => { try { kit.ui.msg = null; fn(); } catch (e) { console.warn('[playloop-nomad] press', e); } kit.rerender(); };
    root.querySelectorAll('[data-pln]').forEach(el => {
      el.onclick = ev => {
        ev.preventDefault();
        const a = el.dataset.pln;
        if (a === 'move') run(() => g.nomadDrive.moveOnTap());
        else if (a === 'settle') run(() => g.nomadDrive.settleTap());
        else if (a === 'wait') run(() => g.doAction('wait'));
        // The night: the day runs out on the game's own day-parts, then
        // sleep (the classic road's Wait and Sleep; sleep refuses at dawn).
        else if (a === 'sleep') run(() => { const d0 = g.state.scholar.day; for (let i = 0; i < 4 && (g.dayPart || 0) < 2 && !g.over && g.state.scholar.day === d0; i++) g.endDayPart(); g.sleep(); });
      };
    });
    root.querySelectorAll('[data-pln-ask]').forEach(el => {
      el.onclick = ev => { ev.preventDefault(); run(() => g.havenAnswer(el.dataset.plnAsk, el.dataset.c)); };
    });
  }

  S.PlayLoopNomad = {
    view,
    takes(g) { return onRoad(g); },
    screen,
    wire,
  };
})();
