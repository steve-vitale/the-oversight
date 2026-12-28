// @ontology
// system: playloop-contest
// description: Contests, shows and ratings summonses played in the place
//   screen (ledger C2; Steve: "contests are to be played, not as RNG.",
//   "One mobile screen."). The same form the fights already use there
//   (playloop-fight.js): the scene on top, the title, what is happening in
//   words, the choices under it. The phases, choices, meters, commentary and
//   endings are the engine's own (contests.js); nothing is decided here. A
//   blood contest's arena is the fight screen in the arena's scene; when the
//   contest is over its last lines stay up until you go on. Choice beats
//   (kind 'beat') keep their card at Haven. DOM only: in node it only
//   answers takes().
// provides:
//   - Scattering.PlayLoopContest.takes(g, ui) -> true when a contest, show or summons (or the ending of one just played) owns the screen
//   - Scattering.PlayLoopContest.render(root, st, PL): draws the current phase, or the ending
//   - Scattering.PlayLoopContest.arena(g) -> {name, gate, props}|null: the live arena fight's contest, for the fight screen's scene and title
//   - Scattering.PlayLoopContest.fighting(g): the fight screen tells it an arena fight was drawn, so the ending follows the last blow
//   - Scattering.PlayLoopContest.countdown(g) -> the pending grab's line (who, and when), '' when none: first light says it, as the classic status card's contest row did
//   - Scattering.PlayLoopContest.propsOf(arenaText) -> [emoji]: what stands in the scene, from the contest's own authored arena
// rules:
//   - one_form: no form of its own; the fight screen's classes and layout
//   - one_screen: the words scroll inside their own box when a phase runs long; the scene, title and every choice stay on the phone screen
//   - real_engine: a press runs Game.contestChoose, as the classic box does
//   - ending_shown: the verdict, the prize and what it cost are read before the day resumes; a bearer's death goes to the fallen card instead
//   - own_lines: only the contest's own lines are read while it is on; a line about anything else waits and is shown in the usual place after "Go on" (Game.playHold)
//   - banners_wait: a card (a keepsake's memory, a System banner) said while the ending is up is shown after "Go on", at the top, clear of the next screen's choices
//   - own_cards: the winner's card and a fallen name come up with the ending, on its picture; "Broadcast over" does not, the ending says it
//   - offers_wait: the app opens a gift or a keepsake's choice (Scattering.PlayLoopContest.showing) after "Go on", not over the contest
//   - lines_counted: a System line drawn here counts as shown (Game.playShow, systemFeed.js)
//   - on_air: while broadcast.js has the show live the pill says LIVE and whether you are in it or watching (broadcastWatching); the booth's lines carry the crowd's reaction from its ticker (broadcastCrowd), as the classic box's LIVE bug, ribbon and ticker did
// consumes:
//   - Game.state.activeContest, state.arenaContest, contestChoose, contestPool, broadcastWatching (contests.js, broadcast.js), playLine, playShow (systemFeed.js), status, log
//   - Scattering.PlayLoop.sceneSVG (playloop.js), Scattering.ui.runCellAction, rerender (app.js)
(function () {
  'use strict';
  const S = globalThis.Scattering;
  if (!S) return;
  const G = () => S.Game;
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const pct = (v, max) => Math.max(0, Math.min(100, Math.round(100 * (v || 0) / (max || 100))));

  // live: the contest object last drawn; at: the last log entry then;
  // items: the lines said since the last press; end: the ending on screen.
  const blank = () => ({ state: null, live: null, name: '', phase: -1, at: null, items: [], end: null, fall: null, blow: null, first: null, other: [] });
  let s8 = blank();
  let view = null; // the play loop's own view flags, as last given to takes

  function lineOf(e) { return String((e && e.text) || e || ''); }
  function lastEntry(g) { const log = g.log || []; return log.length ? log[log.length - 1] : null; }
  function fallOf(g) { const lf = (g.state || {}).lastFall; return lf ? lf.n : null; }
  function played(ac) { return !!(ac && ac.phases && ac.phase !== 'done' && ac.kind !== 'beat' && ac.phases[ac.phaseIdx || 0]); }
  function contestOf(g, ac) {
    try { return (g.contestPool ? g.contestPool() : []).find(c => c.id === (ac && ac.contestId)) || null; }
    catch (e) { console.warn('[pl-contest] pool', e); return null; }
  }
  function nameOf(g, ac) {
    if (ac.kind === 'show') return ac.showName || 'A show';
    if (ac.kind === 'summons') return 'Ratings summons';
    const c = contestOf(g, ac);
    return (c && c.name) || 'A contest';
  }
  // The contest's own authored arena is a little map in emoji: the ground
  // and the crowd are the painted scene's; what stands on it is drawn.
  function propsOf(text) {
    const out = [];
    const re = /\p{Extended_Pictographic}️?/gu;
    for (const m of String(text || '').match(re) || []) {
      if (/^(⬛|⬜|\u{1F7E5}|\u{1F7E6}|\u{1F7E7}|\u{1F7E8}|\u{1F7E9}|\u{1F7EA}|\u{1F7EB}|\u{1F465}|\u{1F464}|\u{1FAA8})/u.test(m)) continue;
      if (!out.includes(m)) out.push(m);
    }
    return out.slice(0, 3);
  }

  function arena(g) {
    const ac = g && g.state && g.state.activeContest, arc = g && g.state && g.state.arenaContest;
    if (!ac || !arc || !ac.arenaSuspended) return null;
    const c = contestOf(g, ac), n = (arc.waves || []).length;
    return { name: nameOf(g, ac), gate: n > 1 ? `Gate ${(arc.waveIdx || 0) + 1} of ${n}` : '', props: propsOf(c && c.arena) };
  }
  function fighting(g) {
    const ac = g.state.activeContest;
    if (!ac || !ac.arenaSuspended) return;
    hold(g, ac);
    s8.at = lastEntry(g);
  }
  function hold(g, ac) {
    holdBanners();
    if (s8.state !== g.state || s8.live !== ac) { s8 = blank(); s8.state = g.state; s8.live = ac; s8.name = nameOf(g, ac); }
    s8.fall = fallOf(g);
  }

  function takes(g, ui) {
    if (ui) view = ui;
    if (!g || !g.state || g.over) return false;
    if (ui && ui.classic) return false;
    if (g.tbfight && !g.tbfight.over) return false;
    const ac = g.state.activeContest;
    if (s8.state !== g.state) s8 = blank();
    if (s8.live && s8.live !== ac && !s8.end) {
      // It is over. A death is the fallen card's to tell.
      if (fallOf(g) !== s8.fall) leave(g);
      else s8.end = true;
    }
    if (s8.end) return true;
    return played(ac) && !ac.arenaSuspended;
  }

  // The lines said since the last drawing. The phase's own text and the
  // rules between beats are on the screen already: noted as shown, not
  // drawn twice (the old card repeated the phase as its "commentary").
  function freshLines(g, ac, phase) {
    const log = g.log || [];
    let from = s8.at ? log.lastIndexOf(s8.at) + 1 : -1;
    if (from < 0) {
      // First sight of it: from the interruption (or the show's announcement).
      from = log.length;
      if (ac && !(ac.phaseIdx > 0)) for (let i = log.length - 1; i >= 0; i--) { const t = lineOf(log[i]); if (/CONTEST INTERRUPTION/.test(t)) { from = i + 1; break; } if (/\bTONIGHT:/.test(t)) { from = i; break; } }
    }
    const strip = (t) => String(t).replace(/\u{1F4FA}|SYSTEM:|"/gu, '').replace(/\s+/g, ' ').trim();
    const said = phase ? strip(phase.text) : '';
    const lines = phase ? String(phase.text).split('\n').map(strip).filter(l => l.length > 30) : [];
    const c = ac ? contestOf(g, ac) : null;
    const own = c ? strip(`${c.name}. ${c.desc}`) : '';
    const all = [], show = [];
    if (!s8.first) s8.first = log[Math.max(0, from)] || null;
    for (let i = Math.max(0, from); i < log.length; i++) {
      const t = g.playLine ? g.playLine(log[i]) : lineOf(log[i]);
      if (!t) continue;
      const it = { text: t, e: log[i] }, b = strip(t);
      if (!ownLine(log[i], t)) { s8.other.push(it); continue; }
      all.push(it);
      if (!b || /^[─—\-=_═\s]+$/.test(b) || /^Arena:/.test(b)) continue;
      if (said && (said.indexOf(b) >= 0 || b.indexOf(said.slice(0, 60)) === 0)) continue;
      if (own && b === own) continue;
      if (lines.some(l => b.includes(l))) continue;
      show.push(it);
    }
    if (g.playShow) g.playShow(all, 'contest');
    return show;
  }
  // The contest speaks through the System (sysSay, the \u{1F4FA} mark); the few
  // lines it says without the mark are its fans and its dead. A meal, a
  // thing fetched, a plant learned is another matter, whoever caused it.
  const aside = new WeakSet(), prize = new WeakSet();
  function ownLine(e, t) {
    if (e && typeof e === 'object' && prize.has(e)) return true;
    if (e && typeof e === 'object' && aside.has(e)) return false;
    return /\u{1F4FA}/u.test(lineOf(e)) || /\bfans [+\u2212-]\d/.test(t) || /^\u2620 .* is gone\. The village will say/u.test(t);
  }
  const clean = (t) => String(t).replace(/^\u{1F4FA}\s*(SYSTEM:\s*)?/u, '').replace(/^"(.*)"$/, '$1').replace(/^\u{1F4FA}\s*/u, '');
  const booth = (t) => /PLAY-BY-PLAY|\bCOLOR:/.test(t);
  function meterLine(ac) { const m = ac && ac.meter; return m ? `${m.label}: ${m.score} of ${m.demand}` : ''; }

  // An arena's last blow leaves its own lines (the carcass, what it dropped).
  // The contest's verdict is what the ending is for: it is read first.
  function verdictFirst(g, items) {
    if (!s8.blow) return items;
    const log = g.log || [], at = log.lastIndexOf(s8.blow);
    const after = new Set(log.slice(at + 1));
    return at < 0 ? items : items.filter(x => after.has(x.e)).concat(items.filter(x => !after.has(x.e)));
  }
  // A plant learned is told where plants are told, and the wave's tally of
  // kills is the war's. What the System teaches as the prize (KNOWLEDGE DUMP)
  // is the contest's own: it stands in the ending with the plant it read.
  function watchAsides(g) {
    for (const [k, set] of [['identifyPlant', aside], ['_ledgerAnnounce', aside], ['_cxPrizeKnowledgeDump', prize]]) {
      const was = g && g[k];
      if (typeof was !== 'function') continue;
      g[k] = function () {
        const n = lastEntry(this);
        try { return was.apply(this, arguments); }
        finally { const log = this.log || []; for (let i = n ? log.lastIndexOf(n) + 1 : 0; i < log.length; i++) if (log[i] && typeof log[i] === 'object') set.add(log[i]); }
      };
    }
  }
  // Over, or being read: from the last press or blow until "Go on".
  function ending() {
    const g = G();
    if (!g || !s8.live || s8.state !== g.state || (g.tbfight && !g.tbfight.over)) return false;
    const ac = g.state.activeContest;
    return !!s8.end || ac !== s8.live || ac.phase === 'done';
  }
  // On the screen now, a phase or the ending: the app's offers (a gift, a
  // keepsake's choice) open after "Go on", not over it.
  function showing() {
    const g = G(), PL = S.PlayLoop;
    if (!g || !s8.live || s8.state !== g.state || g.over || (view && view.classic) || (PL && PL.enabled && !PL.enabled())) return false;
    return takes(g, view);
  }
  let banners = [];
  function holdBanners() {
    const D = S.Drama;
    if (!D || typeof D.spawn !== 'function' || D.spawn._plHeld) return;
    const was = D.spawn;
    D.spawn = function (html) {
      const words = String(html || '').replace(/<[^>]*>/g, ' ');
      if (!ending() || !/[A-Za-z]{2}/.test(words)) return was.apply(this, arguments);
      const cls = arguments[2];
      if (cls === 'drama-broadcast-exit') return document.createElement('div'); // the ending says it in its own words
      // The contest's own, the winner's card and a fallen name, belong to the
      // ending: on its picture, where the show's opening and guest cards sit.
      if (cls === 'drama-float' || /data-contest-card/.test(html)) return clear(was.apply(this, arguments));
      banners.push([was, this, arguments]);
      return document.createElement('div'); // painters style what they get back
    };
    D.spawn._plHeld = true;
  }
  function releaseBanners() {
    const list = banners; banners = [];
    let at = 0;
    for (const [was, D, args] of list) {
      setTimeout(() => clear(was.apply(D, args)), at); at += (args[3] || 600) + 150;
    }
  }
  // A centred card goes to the top, small: on the picture of a contest, and on
  // the next screen above the choices in its middle.
  function clear(el) {
    if (!el || !el.style || el.style.left !== '50%' || !document.querySelector('.pl')) return el;
    el.style.transitionProperty = 'opacity, transform'; // it appears there, it doesn't slide there across them
    el.style.zoom = '.64'; el.style.top = Math.round((el.offsetHeight || 0) / 2 + 18) + 'px'; // some drift up by their own height
    return el;
  }
  // Leaving it, by "Go on" or by a death: what waited goes on.
  function leave(g) {
    if (g.playHold) g.playHold(s8.other, s8.first);
    s8 = blank();
    releaseBanners();
  }
  function watchArenas(g) {
    const was = g && g._contestArenaAfter;
    if (typeof was !== 'function') return;
    g._contestArenaAfter = function () {
      if (s8.state === this.state) s8.blow = lastEntry(this);
      return was.apply(this, arguments);
    };
  }

  function render(root, st, PL) {
    const g = G();
    const ac = g.state.activeContest;
    const ending = !!s8.end;
    let phase = null;
    if (!ending) {
      hold(g, ac);
      phase = ac.phases[ac.phaseIdx || 0];
      const fresh = freshLines(g, ac, phase);
      if (s8.phase !== (ac.phaseIdx || 0)) { s8.items = fresh; s8.phase = ac.phaseIdx || 0; }
      else s8.items = s8.items.concat(fresh);
    } else {
      s8.items = s8.end === true ? verdictFirst(g, freshLines(g, null, null)) : s8.items.concat(freshLines(g, null, null));
      s8.end = 'shown';
    }
    s8.at = lastEntry(g);
    const from = ending ? s8.live : ac;
    const me = from.participant === 'player';
    const waiting = from.phase === 'choice' && !(from.phaseIdx > 0);
    const c = contestOf(g, from);
    const kind = !ending && me && !waiting ? 'arena' : 'haven';
    const svg = PL && PL.sceneSVG ? PL.sceneSVG(kind, g.dayPart || 0, g.map.px, g.map.py, { label: s8.name, props: kind === 'arena' ? propsOf(c && c.arena) : [] }) : '';
    const sts = g.status ? g.status() : {};
    const what = from.kind === 'show' ? 'A show' : from.kind === 'summons' ? 'On camera' : 'A contest';
    // On air (broadcast.js): the classic box's LIVE bug and "you are watching"
    // ribbon, said in the pill; the booth's lines carry the crowd's reaction.
    const bc = !ending && g.state.broadcast && g.state.broadcast.live ? g.state.broadcast : null;
    const watching = !ending && !!g.broadcastWatching && g.broadcastWatching(from);
    const role = ending ? 'Over' : !watching ? 'You' : from.participant === 'together' ? 'The village' : 'Watching';
    const crowd = (t) => { const hit = bc && (bc.ticker || []).filter(x => x && x.text && String(t).includes(x.text)).pop(); return hit ? (hit.crowd || (g.broadcastCrowd ? g.broadcastCrowd(hit.type) : '')) : ''; };
    const body = [];
    const para = (t, cls) => { const x = clean(t).trim(); return x ? `<p${cls ? ` class="${cls}"` : ''}>${esc(x)}</p>` : ''; };
    const items = s8.items;
    for (const it of items.filter(x => !booth(x.text))) body.push(para(it.text, ending ? '' : 'pl-cx-did'));
    const meter = ending ? '' : meterLine(ac);
    if (phase) {
      let text = String(phase.text || '');
      if (meter) text = text.replace(/\n+\u{1F4FA} [^\n]*: -?\d+ of \d+ needed\.\s*$/u, '');
      for (const l of text.split('\n')) if (l.trim()) body.push(para(l));
    }
    for (const it of items.filter(x => booth(x.text)).slice(-2)) { const r = crowd(it.text); body.push(para(r ? `${clean(it.text)} ${r}` : it.text, 'pl-cx-booth')); }
    if (ending && !body.length) body.push('<p>The lights go down.</p>');
    const choices = phase ? (phase.choices || []) : [];
    const btn = (ch, i) => `<button type="button" class="pl-choice${ch.locked ? ' dim' : ''}" data-pl-contest="${i}"><span>${esc(ch.label)}</span>${ch.sub ? `<small>${esc(ch.sub)}</small>` : ''}</button>`;
    style();
    root.innerHTML = `<div class="pl pl-place pl-fc pl-cx">
      <div class="pl-art pl-fc-art">${svg}
        <div class="pl-pills"><span role="status" class="pl-fc-turn${me && !ending ? ' on' : ''}"${bc ? ' data-pl="on-air"' : ''}>${bc ? '<b class="pl-cx-live">\u25CF</b> LIVE' : esc(what)} · ${esc(role)}</span><span>Health ${pct(sts.health, 100)}% · Food ${pct(sts.kcal, sts.kcalCap || 2400)}%</span></div></div>
      <div class="pl-pad">
        <div class="pl-title"><h1>${esc(s8.name)}</h1></div>
        ${meter ? `<p class="pl-fc-sign" data-pl="signs">${esc(meter)}</p>` : ''}
        <div class="pl-cx-body" data-pl="contest-text" tabindex="0">${body.join('')}</div>
        <div class="pl-choices pl-fc-list">${ending ? '<button type="button" class="pl-primary" data-pl="contest-done">Go on</button>' : choices.map(btn).join('')}</div>
      </div></div>`;
    // A long phase takes room from the scene first; past that it scrolls in
    // its own box, its last line faded until the end is reached.
    const box = root.querySelector('.pl-cx-body'), page = root.querySelector('.pl-cx');
    if (box.scrollHeight > box.clientHeight + 1) page.classList.add('long');
    const fade = () => box.classList.toggle('more', box.scrollTop + box.clientHeight < box.scrollHeight - 2);
    box.onscroll = fade; fade();
    root.querySelectorAll('[data-pl-contest]').forEach(el => {
      el.onclick = (ev) => {
        ev.preventDefault();
        const i = +el.dataset.plContest, run = (S.ui || {}).runCellAction;
        const settle = () => { if (S.PlayLoop && S.PlayLoop.settled) S.PlayLoop.settled(); };
        if (run) run(() => { const r = g.contestChoose(i); settle(); return r; }); else { g.contestChoose(i); settle(); rerender(); }
      };
    });
    const done = root.querySelector('[data-pl="contest-done"]');
    if (done) done.onclick = (ev) => { ev.preventDefault(); leave(g); rerender(); };
    return 'contest';
  }
  function rerender() { const r = (S.ui || {}).rerender; if (r) r(); }

  // The countdown (the classic status card's contest row, Steve 2026-10-05:
  // "visible countdown so player knows what's coming"; 2026-10-06: show
  // everyone taken, "the countdown is the dread"): who the grab takes, and
  // when, from the engine's pendingContest. First light says it (playloop.js).
  function countdown(g) {
    try {
      const pc = g && g.state && g.state.pendingContest;
      if (!pc) return '';
      const left = Math.max(0, (pc.firesDay || 1) - (((g.state.scholar || {}).day) || 1));
      const ids = ((pc.participants && pc.participants.length) ? pc.participants : [pc.participant]).filter(Boolean);
      const who = ids.map(id => id === 'player' ? 'you' : (g.displayName ? g.displayName(id) : id));
      const list = who.length > 1 ? who.slice(0, -1).join(', ') + ' and ' + who[who.length - 1] : (who[0] || 'someone');
      const name = (contestOf(g, pc) || {}).name || 'A contest';
      const when = left === 0 ? 'today' : left === 1 ? 'at the next dawn' : `in ${left} days`;
      return `\u{1F4FA} ${name} ${when}: the grab takes ${list}.`;
    } catch (e) { console.warn('[pl-contest] countdown', e); return ''; }
  }

  let styled = false;
  function style() {
    if (styled) return;
    styled = true;
    const css = document.createElement('style');
    css.id = 'pl-contest-style';
    css.textContent = `
      .pl-cx{height:var(--full);min-height:0}
      .pl-cx .pl-pad{min-height:0}
      .pl-cx .pl-title,.pl-cx .pl-choices,.pl-cx .pl-fc-sign{flex:none}
      .pl-cx.long .pl-fc-art{height:120px;min-height:120px}
      .pl-cx .pl-cx-body{flex:1 1 auto;min-height:66px;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:8px;font-size:calc(15px * var(--plk, 1));line-height:calc(21px * var(--plk, 1));color:var(--pl-body)}
      .pl-cx .pl-cx-body p{flex:none}
      .pl-cx .pl-cx-body.more{-webkit-mask-image:linear-gradient(#000 calc(100% - 34px),transparent);mask-image:linear-gradient(#000 calc(100% - 34px),transparent)}
      .pl-cx .pl-cx-did{color:var(--pl-text)}
      .pl-cx .pl-cx-live{color:#D93A3A;font-weight:inherit}
      .pl-cx .pl-cx-booth{font-size:calc(13px * var(--plk, 1));line-height:calc(18px * var(--plk, 1));padding-left:10px;border-left:2px solid var(--pl-amber)}
      .pl-cx .pl-choice{flex-direction:column;align-items:flex-start;justify-content:center;gap:1px;padding:6px 16px}
      .pl-cx .pl-choice small{text-align:left;max-width:none}
      /* the guest's name card sits on the scene, never on a choice */
      body.playloop:has(.pl-cx) .drama-broadcast-lowerthird{bottom:auto !important;top:56px !important}
      body.playloop:has(.pl-cx) .drama-broadcast-entry{top:92px !important;zoom:.72}
      /* and so do the judging, the replay stamp and a memory the last blow opened */
      body.playloop:has(.pl-cx) :is(.drama-broadcast-replay-stamp,.dfx-soft){top:62px !important;zoom:.64}
      body.playloop:has(.pl-cx) .drama-judge-text{top:142px !important;zoom:.64;transition-property:opacity,transform}
      /* the arena's memory layer was laid over the fight's grid: here it is the screen */
      body.playloop:has(.pl-cx) .drama-screen{top:0 !important;left:0 !important;width:100% !important;height:100% !important}
    `;
    document.head.appendChild(css);
  }

  watchArenas(G());
  watchAsides(G());
  S.PlayLoopContest = { takes, render, arena, fighting, propsOf, showing, countdown };
})();
