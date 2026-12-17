// @ontology
// system: playloop-scatter
// description: The play loop's screens for a scattered party (Steve
//   2026-12-16: "if there's a monster or human raid, we should give people a
//   chance to basically scatter with a couple villagers, get auto added to a
//   party and hope they can find a New Haven that will adopt them before they
//   die to monsters or starve."). While the party is on the road (scatter.js
//   scatterActive), the dawn is the road's dawn: who is with you, what you
//   carry, and the havens you know with what each might say; choosing one
//   sets out toward its fire (the asking happens there, on the place screen,
//   through the haven's own card). The evening is a camp, not Haven. The
//   place and night screens are the play loop's own. DOM only: in node it
//   does nothing.
// provides:
//   - Scattering.PlayLoopScatter.takes(st, mode) -> true while the party is on the road and the moment is dawn or evening
//   - Scattering.PlayLoopScatter.screen(st, mode, kit) -> the road's dawn or the camp's evening (HTML)
//   - Scattering.PlayLoopScatter.wire(root, kit): the road's own buttons (seek a haven)
// rules:
//   - doesnt_show: only havens the bearer knows, each with a word and the reasons the bearer could know (scatter.js scatterOutlook); no scores, no odds
//   - asked_face_to_face: choosing a haven walks toward its fire (journeys.js visit plan); the ask is the haven card's own action at the fire
//   - one_screen: party, food, the havens and the way on stay on one phone screen; the list shows at most three havens, the walkable first
//   - real_engine: setting out is journeyStart + the play loop's own walk; resting is journeyStay; the night is the play loop's own fire and sleep
// consumes:
//   - Game.scatterActive, scatterState, scatterOutlook, journeyKinds, journeyStart, journeyStay, partyMembers, displayName, firstRef, status (scatter.js, journeys.js, party.js)
//   - Scattering.PlayLoop kit (playloop.js render passes it): ui, esc, meters, menuBtn, menuSheet, lastLine, walkOn, ensureSnap, rerender, decisionCard, troubleCard, sceneSVG
(function () {
  'use strict';
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const S = globalThis.Scattering;
  if (!S) return;
  const G = () => S.Game;

  function scattered() {
    const g = G();
    try { return !!(g && g.scatterActive && g.scatterActive()); } catch (e) { console.warn('[playloop-scatter] active', e); return false; }
  }
  function nm(id) {
    const g = G();
    try { return g.firstRef ? g.firstRef(id) : String(g.displayName(id)).split(' ')[0]; } catch (e) { console.warn('[playloop-scatter] name', e); return 'Someone'; }
  }
  function partyLine(g) {
    const sc = g.scatterState() || {};
    const v = g.state.village || {};
    const ids = (sc.party || []).filter(id => (v.roster || []).indexOf(id) >= 0);
    if (!ids.length) return 'You are alone.';
    const words = ids.map(id => {
      const h = (v.health || {})[id];
      return nm(id) + (h != null && h <= 40 ? ' (hurt)' : '');
    });
    return 'With you: ' + (words.length === 1 ? words[0] : words.slice(0, -1).join(', ') + ' and ' + words[words.length - 1]) + '.';
  }
  function roadLine(g, st, late) {
    const sc = g.scatterState() || {};
    const d = Math.max(0, (st.day || 0) - (sc.day || 0));
    const ruin = (sc.ruin && sc.ruin.name) || 'Haven';
    let kcal = null;
    try { kcal = g.pantryKcalLive ? g.pantryKcalLive(g.state.village) : null; } catch (e) { console.warn('[playloop-scatter] food', e); }
    const days = st.pantryDays != null ? Math.max(0, Math.floor(st.pantryDays)) : null;
    const carried = kcal == null ? '' : kcal <= 0 ? ' Nothing left of what you carried.'
      : days == null || days < 1 ? (late ? ' What you carried will not see you through tomorrow.' : ' What you carried will not last the day.')
        : ` What you carried feeds you all about ${days} ${days === 1 ? 'day' : 'days'} more.`;
    return `${ruin} is gone. ${d === 0 ? (late ? 'The first day' : 'The first morning') : d === 1 ? 'One day' : d + ' days'} on the road.${carried}`;
  }
  function seekPlan(g, id) {
    try {
      const k = (g.journeyKinds() || []).find(kk => kk.id === 'visit');
      return ((k && k.plans) || []).find(p => p && p.target && (p.target.village === id)) || null;
    } catch (e) { console.warn('[playloop-scatter] plans', e); return null; }
  }
  function walkWord(dist, plan) {
    if (dist <= 1) return 'Their fire is right here';
    // Unknown ground is walked blind now; past a day's reach it is just far.
    if (!plan) return dist > 6 ? 'Further than a day can take you' : 'No way you know there';
    const legs = plan.legs;
    return legs ? `${legs} ${legs === 1 ? 'leg' : 'legs'} away` : `${dist} squares away`;
  }

  function dawn(st, kit) {
    const g = G();
    const esc = kit.esc;
    const pending = (kit.decisionCard && kit.decisionCard()) || (kit.troubleCard && kit.troubleCard());
    let havens = [];
    try { havens = g.scatterOutlook() || []; } catch (e) { console.warn('[playloop-scatter] outlook', e); }
    // One phone screen (390x736 overflowed at four): three havens, the ones
    // you can walk to first, each group in the outlook's own order.
    const ways = havens.map(h => ({ h, plan: seekPlan(g, h.id) }));
    const pick = ways.filter(w => w.h.dist <= 1 || w.plan).concat(ways.filter(w => !(w.h.dist <= 1 || w.plan))).slice(0, 3);
    const rows = pick.map(({ h, plan }) => {
      const go = h.dist <= 1 || !!plan;
      const cls = h.word === 'turned you away' || h.word === 'will turn you away' ? ' cold' : h.word === 'likely to take you in' || h.word === 'will take you in' ? ' warm' : '';
      return `<button type="button" class="pl-choice pl-haven${cls}" data-sc-seek="${esc(h.id)}" ${go ? '' : 'disabled'}>
        <span>${esc(h.name)}<small>${esc(walkWord(h.dist, plan))}${h.reasons && h.reasons.length ? ' · ' + esc(h.reasons.join(', ')) : ''}</small></span>
        <small>${esc(h.word.charAt(0).toUpperCase() + h.word.slice(1))}</small></button>`;
    }).join('');
    const none = !havens.length ? '<p class="pl-line">You know of no other fire. Walk, and look for smoke.</p>' : '';
    return `<div class="pl pl-dawn pl-scatter">
      <header class="pl-head"><div><div class="pl-sub">On the road</div><h1>Day ${esc(st.day)}</h1></div><div class="pl-head-r">${kit.menuBtn()}${kit.meters(st)}</div></header>
      <div class="pl-pad">
        ${pending || `<div class="pl-card pl-road">
          <div class="pl-eyebrow">Scattered</div>
          <p class="pl-line">${esc(roadLine(g, st))}</p>
          <p class="pl-line dim">${esc(partyLine(g))}</p>
        </div>
        <div class="pl-sec"><div class="pl-eyebrow">Who might take you in</div>${none}<div class="pl-choices">${rows}</div></div>`}
      </div>
      ${pending ? '' : `<div class="pl-foot"><button type="button" class="pl-text" data-pl="stay">Rest at camp today</button></div>`}
      ${kit.menuSheet()}</div>`;
  }

  function evening(st, kit) {
    const g = G();
    const esc = kit.esc;
    const part = g.dayPart || 0;
    const pending = (kit.decisionCard && kit.decisionCard()) || (kit.troubleCard && kit.troubleCard());
    const line = kit.ui.msg || kit.lastLine();
    const light = part < 2;
    let art = '';
    try { art = kit.sceneSVG ? kit.sceneSVG(((g.tileAt && g.tileAt(g.map.px, g.map.py)) || {}).type || 'meadow', part, g.map.px, g.map.py, { label: 'Camp' }) : ''; } catch (e) { console.warn('[playloop-scatter] art', e); }
    return `<div class="pl pl-evening pl-scatter">
      <div class="pl-art">${art}<div class="pl-art-menu">${kit.menuBtn()}</div></div>
      <div class="pl-pad">
        <div class="pl-title"><h1>Camp</h1><span>${esc(roadLine(g, st, true))}</span></div>
        ${line ? `<p class="pl-line">${esc(line)}</p>` : ''}
        ${pending || `<p class="pl-line dim">${esc(partyLine(g))}</p>`}
        <div class="pl-foot">
          ${light && !pending ? `<button type="button" class="pl-secondary" data-pl="again">Walk on</button>` : ''}
          <button type="button" class="pl-primary${pending ? ' dim' : ''}" data-pl="fire">Make camp for the night</button></div>
      </div>${kit.menuSheet()}</div>`;
  }

  S.PlayLoopScatter = {
    takes(st, mode) { return (mode === 'dawn' || mode === 'evening') && scattered(); },
    screen(st, mode, kit) { return mode === 'evening' ? evening(st, kit) : dawn(st, kit); },
    wire(root, kit) {
      const g = G();
      root.querySelectorAll('[data-sc-seek]').forEach(el => {
        el.onclick = (ev) => {
          ev.preventDefault();
          const id = el.dataset.scSeek;
          const h = (g.scatterOutlook() || []).find(x => x.id === id);
          if (!h) return;
          kit.ui.dawnCastOpen = false; kit.ui.duskPick = null;
          kit.ensureSnap(g.status());
          const plan = seekPlan(g, id);
          if (!plan) { kit.rerender(); return; }
          g.journeyStart(plan);
          if (!plan.path.length) { kit.rerender(); return; }
          kit.walkOn(false);
        };
      });
    },
  };
})();
