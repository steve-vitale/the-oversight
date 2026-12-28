// @ontology
// system: playloop-fight
// description: The fight in the play loop's place scene (ledger C11; Steve
//   2026-12-16: "I like the place scene, but we need to find a way to give
//   that scene the same amount of character and strategy as the old grid
//   fights have."). The place stays on screen: the monster is drawn in it
//   where it really stands (distance, side, out of sight), its tell is the
//   scene's line (what it is winding up, in words you have earned), and the
//   fight is played as the choices fightChoices.js offers, each stating its
//   promise before you press it. DOM only: in node it does nothing.
// provides:
//   - Scattering.PlayLoopFight.takes(g, ui) -> true when this screen draws the live fight (Game.fightInPlace: its family has passed strategy parity, at Haven too; not the classic or developer grid view)
//   - Scattering.PlayLoopFight.render(root, st, PL): draws the fight into root
//   - Scattering.PlayLoopFight.families: the monster families drawn here (Game.fightFamilies; scripts/fight-parity.js)
//   - Scattering.PlayLoopFight.tellLine(foe, many) -> string: the sentence under its name, from a Game.fightScene foe
//   - Scattering.PlayLoopFight.choiceBtn(choice) -> html: one fight choice's row (ok false: drawn disabled)
//   - Scattering.PlayLoopFight.partyPill(g) -> html: out of a fight, 'N with you' once the party is the System's and has anyone (classic partyHud); tapped, partySheet(g) lists each member's health, sickness and statuses (classic partyPanelHTML)
// rules:
//   - one_screen: the scene, the tell, the last line and the choices stay on one phone screen; "More choices" swaps the list, it never scrolls the screen (PHONE-FRAME)
//   - real_engine: every button runs Game.fightChoose, which runs the engine's own verbs (tbPlayerMove, tbPlayerStrike, signature verbs, useAbility)
//   - earned_health: its health is a bar once its attack has been survived; before that, words only ("looks hurt"), from Game.fightScene's look
//   - earned_tell: the tell names an attack only once it has been survived (encTelegraphKnown); an unknown one is a feeling and a movement fact (OPEN-QUESTIONS, decided 2026-12-16)
//   - party_truth: who is with you, in a fight (the 'N with you' label opens it; the fallen stay listed, as the classic ally strip) and out of one, from Game.partyRows (party.js party_panel_truth), with the muster's blades a titan fight brings (titans.js titanInjectAllies) (code: whoList)
//   - statuses_shown: every status a fighter carries is on the card: the nearest foe's on its label, yours on the message line, everyone's in the list (statusEffects seShown); bleeding keeps its own line
//   - system_read: from integrationStage 2 a known foe's exact health is beside its bar and the System's odds for its next move lead the message line; from stage 3 also what the blow it winds up would do and the codex's trick (Game.fightScene foes[].system, intel); below stage 2, or of a foe you do not know, none of it shows
//   - grid_reachable: the classic view and localStorage oversight.fightgrid=on show the grid fight, unchanged
// consumes:
//   - Game.fightChoices, fightChoose, fightScene, fightInPlace, fightFamilies (fightChoices.js), tbfight, tbIsPlayerTurn, fightLine (systemFeed.js), journeyPlaceName, tileAt, status, log, partyRows (party.js)
//   - Scattering.PlayLoop.sceneSVG (playloop.js), Scattering.Sprites.monsterSprite (sprites.js), Scattering.ui.rerender (app.js)
(function () {
  'use strict';
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const S = globalThis.Scattering;
  if (!S) return;
  const G = () => S.Game;
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const cap = (s) => { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); };
  const pct = (v, max) => Math.max(0, Math.min(100, Math.round(100 * (v || 0) / (max || 100))));

  const st8 = { more: false, mark: 0, fight: null };

  function devGrid() {
    try { return localStorage.getItem('oversight.fightgrid') === 'on'; } catch (e) { return false; }
  }
  // The rule of which fights are played here lives with the choices
  // (Game.fightInPlace): the families at strategy parity, Haven's raids too. The
  // classic view and the developer grid show the grid instead.
  function takes(g, ui) {
    if (!g || !g.tbfight || g.tbfight.over) return false;
    if ((ui && ui.classic) || devGrid()) return false;
    if (!g.fightInPlace) return false;
    try { return !!g.fightInPlace(); } catch (e) { console.warn('[pl-fight] in place', e); return false; }
  }

  // The tell, in words: what it is doing, as much as you have earned.
  function tellLine(f, many) {
    const t = f.tell;
    // A stranger's gear says for itself what it is about to do (minds.js apShown).
    if (f.shown && !f.stunned) return f.shown;
    // One foe is "it" (its name is on the chip above); several are named.
    // A stranger is a person: what shows is how they carry themselves.
    if (f.bearing && !f.stunned && !t) return f.seesYou ? `${many ? cap(f.name) + ' watches' : 'They watch'} you, ${f.bearing}.` : `${many ? cap(f.name) + ' has' : 'They have'} lost sight of you.`;
    const who = many ? cap(f.name) : 'It';
    // A person with no bearing to read (one of your own turned on you): they,
    // not it, and only what can be seen of them (w15's list, w11 2026-12-26).
    if (f.person && !t) {
      if (f.stunned) return `${many ? cap(f.name) + ' reels' : 'They reel'}, stunned.`;
      return f.seesYou ? `${many ? cap(f.name) + ' watches' : 'They watch'} you.` : `${many ? cap(f.name) + ' has' : 'They have'} lost sight of you.`;
    }
    const nm = String((t && t.name) || '').replace(/^(the|its) /i, '');
    if (f.stunned) return `${who} reels, stunned.`;
    if (f.untouchable) return `${who} stands behind the others, out of reach of a blow: break them first.`;
    if (!t) return f.seesYou ? `${who} watches you${f.feel ? ' · ' + f.feel : ''}.` : `${who} has lost sight of you.`;
    if (t.firing) return `${many ? who + ': its' : 'Its'} ${nm || 'beam'} burns across the ground${t.here ? ', toward you' : ''}.`;
    if (!f.known) return `${who} gathers itself for something${t.landsNext ? ' — it comes before your turn' : ''}. ${f.feel ? cap(f.feel) + '.' : ''}`;
    // What announces itself is told in its own words, and whether you stand in it.
    if (t.warning) return `${t.warning}${t.here ? (t.goes && t.goes.closest ? ` You are standing in it. It goes for whoever is closest: ${t.goes.who}, just now.` : ' You are standing in it.') : !t.goes ? '' : t.goes.closest ? ` It goes for whoever is closest: ${t.goes.who}, just now.` : ` It goes for ${t.goes.who}.`}${t.landsNext ? ' It lands before your turn.' : ''}`;
    // An earned name is the attack's own ("Redact"); without one, "its attack".
    const what = nm && !/^attack$/i.test(nm) ? (/^[A-Z]/.test(nm) ? nm : 'its ' + nm) : 'its attack';
    // With company: whom it goes for. The nearest can change with a step, so it is "just now".
    const at = t.here ? (t.goes && t.goes.closest ? ` at where you stand: ${t.goes.who === 'you' ? 'you are' : t.goes.who + ' is'} closest just now` : ' at where you stand') : !t.goes ? '' : t.goes.closest ? ` for whoever is closest: ${t.goes.who}, just now` : ` for ${t.goes.who}`;
    return `${who} winds up ${what}${at}${t.landsNext ? ' — it lands before your turn' : ''}.`;
  }
  // What happened since your last press: the log's new lines.
  function newLines(g, foes) {
    const read = (list) => list.map(e => String((e && e.text) || e).trim()).filter(t => !g.fightLine || g.fightLine(t, foes)).map(t => t.replace(/^[^\wA-Z"'(]+/, '').trim()).filter(Boolean);
    const log = g.log || [], fresh = read(log.slice(Math.min(st8.mark, log.length)));
    return (fresh.length ? fresh : read(log.slice(-30))).slice(-2);
  }

  // Its health: the bar once you have survived what it does, words before.
  function healthOf(f) {
    if (f.bearing) return `<i class="pl-fc-look">looks ${esc(f.look || 'unhurt')}</i>`;
    if (f.hp == null) return `<i class="pl-fc-look">looks ${esc(f.look || 'unhurt')}</i>`;
    return `<i class="pl-fc-bar" title="${esc('looks ' + (f.look || ''))}"><b style="width:${pct(f.hp, 1)}%"></b></i>${f.system ? ` <b class="pl-fc-sys" data-pl="foe-hp">${f.system.hp}/${f.system.maxHp}</b>` : ''}`;
  }
  // What the System reads into a known foe, by integration stage (fightChoices
  // system_staged): the odds of its next move, then what the blow would do.
  function systemSays(f, many) {
    const r = f.system;
    if (!r || (!r.odds && !r.dmg)) return null;
    const who = many ? cap(f.name) + ': ' : '';
    return `${who}${r.odds ? `The System reads ${r.odds}.` : ''}${r.odds && r.dmg ? ' ' : ''}${r.dmg ? `It would hit for ${r.dmg}.` : ''}`;
  }
  function creatureOf(g, f) {
    const SP = S.Sprites;
    const m = g.tbFighter(f.key);
    const mdef = (m && m.mdef) || {};
    let svg = null;
    try { svg = SP && SP.monsterSprite ? SP.monsterSprite(mdef.id, true) : null; } catch (e) { console.warn('[pl-fight] sprite', e); }
    const base = { size: f.size || 1, dist: f.dist, dx: f.dx, hidden: !f.seesYou };
    if (svg) return Object.assign(base, { svg });
    return Object.assign(base, { emoji: mdef.emoji || m.emoji || '?' });
  }

  function choiceBtn(c) {
    const cls = ['pl-choice'];
    if (c.risky) cls.push('risky');
    if (c.group === 'escape') cls.push('pl-fc-run');
    // What running leaves behind is read whole, never cut to two lines.
    if (c.group === 'escape' && String(c.promise || '').length > 45) cls.push('pl-fc-leaves');
    const off = c.ok === false; // not pressable (a weapon with no ammo): drawn blocked
    if (off) cls.push('dim');
    const small = c.promise ? `<small>${esc(c.promise)}</small>` : '';
    return `<button type="button" class="${cls.join(' ')}" data-pl-fc="${esc(c.id)}"${off ? ' disabled' : ''}><span>${esc(c.label)}${typeof c.cost === 'string' && c.cost ? ` · ${esc(c.cost)}` : ''}${c.known ? `<em class="pl-fc-known">${esc(c.known)}</em>` : ''}</span>${small}</button>`;
  }

  // Never less of the opened list than one choice with a two-line promise.
  const MORE_LEAST = 84;

  // One screen: the moves that matter now, the act, the end, and running.
  function pickMain(list, max) {
    const by = (g) => list.filter(c => c.group === g);
    const moves = by('move'), acts = by('act'), free = by('free'), ends = by('end'), runs = by('escape');
    const main = [];
    // Somebody is about to go: it is now or not at all.
    const stay = free.find(c => c.id === 'free:stay');
    if (stay) main.push(stay);
    const clear = moves.find(c => c.id === 'move:clear');
    if (clear) main.push(clear);
    // Somebody within reach is bleeding their last: that is offered up front.
    const hold = acts.find(c => c.check && c.check.kind === 'hold' && c.check.ends);
    if (hold) main.push(hold);
    // So is sparing somebody who came at you and will bleed to death.
    const spare = acts.find(c => c.check && c.check.kind === 'spare' && c.check.ends);
    if (spare) main.push(spare);
    // The pack has turned on you, standing apart: the step back to one of yours.
    const together = moves.find(c => c.id === 'move:together');
    if (together && together.check && together.check.apart) main.push(together);
    // What you know works on it comes first after the dodge.
    for (const c of list) if (c.counter && (c.group === 'move' || c.group === 'act') && !main.includes(c) && main.length < max) main.push(c);
    const sig = acts.filter(c => /^act:sig:/.test(c.id) && !main.includes(c));
    const strike = acts.filter(c => /^act:strike:/.test(c.id));
    const hasStrike = main.some(c => /^act:strike:/.test(c.id));
    main.push(...sig.slice(0, 1), ...(hasStrike ? [] : strike.slice(0, 1)));
    // What the Editor cut lies on its floor: the way there is up front.
    const floor = moves.find(c => c.id === 'move:floor');
    if (floor && main.length < max) main.push(floor);
    // Somebody hurt or about to be, and one of yours who could help.
    const ask = free.find(c => /^free:order:(carry|distract|hold):/.test(c.id));
    if (ask && main.length < max) main.push(ask);
    // Once each: a move already up front for what you know works is not offered twice.
    for (const id of ['move:cover', 'move:back']) { const c = moves.find(x => x.id === id); if (c && !main.includes(c) && main.length < max) main.push(c); }
    const close = moves.find(c => /^move:close:/.test(c.id));
    if (close && !strike.length && main.length < max) main.push(close);
    if (together && together.check && together.check.bleeds && main.length < max && !main.includes(together)) main.push(together);
    const fill = moves.concat(acts).filter(c => !main.includes(c));
    while (main.length < 3 && fill.length) main.push(fill.shift());
    main.splice(max);
    const end = ends[0];
    const run = runs.filter(c => c.check && c.check.clear)[0] || runs[0];
    // Under More: what you could ask of somebody first, then the rest, swaps last.
    const asks = free.filter(c => /^free:order:/.test(c.id) && !main.includes(c));
    const rest = asks.concat(list.filter(c => !main.includes(c) && c !== end && c !== run && !free.includes(c)), free.filter(c => c !== stay && !/^free:order:/.test(c.id)));
    return { main, end, run, rest };
  }

  // Where the label row ends, in the scene's own units (H tall, drawn 390
  // wide and cut from the top): the creature's head stays below it.
  // And where its name plate begins, at the foot of the scene.
  function sceneK(H) {
    const w = Math.min(480, window.innerWidth || 390), h = window.innerHeight || 844;
    const art = h <= 760 ? Math.max(150, h * 0.25) : Math.max(180, Math.min(280, h * 0.32));
    return { art, k: Math.max(w / 390, art / H), plate: h <= 760 ? 50 : 70 };
  }
  function clearOf(H) { const v = sceneK(H); return H - v.art / v.k + 54 / v.k; }
  function floorOf(H) { const v = sceneK(H); return H - v.plate / v.k; }

  // A choice that asks "which?" (feeding the title card) reads as the
  // question here; what it opens is beside it nowhere else.
  function asked(list) {
    const inside = new Set();
    for (const c of list) for (const o of c.options || []) if (o.id !== c.id) inside.add(o.id);
    return list.filter(c => !inside.has(c.id)).map(c => (c.options ? Object.assign({}, c, c.ask) : c));
  }

  // One row for one act. Aims that share a fold (fightChoices.js) become a
  // single choice whose options are the aims; one aim alone stays as it is
  // and acts at once. ground: the spots a leap could end on that have no
  // name of their own, last in the list.
  function folded(list, ground) {
    const out = [], rows = {};
    for (const c of list) {
      const k = c.fold && c.fold.key;
      if (!k) { out.push(c); continue; }
      if (rows[k]) { rows[k].push(c); continue; }
      rows[k] = [c]; out.push(rows[k]);
    }
    return out.map(c => {
      if (!Array.isArray(c)) return c;
      const all = c.concat((ground || []).filter(o => o.fold.key === c[0].fold.key));
      if (all.length < 2) return c[0];
      const f = c[0].fold;
      return { id: 'fold:' + f.key, group: c[0].group, label: f.label, promise: f.promise, aims: true, options: all, ask: { label: f.label, promise: f.promise, title: f.title } };
    });
  }
  // Closing in and striking keep their own button up front, as before; only
  // what is left of them under More is one row.
  const PLAIN = /^(move:close|act:strike)$/;
  function rowsOf(v) {
    const list = asked(v.choices || []);
    const own = list.filter(c => c.fold && PLAIN.test(c.fold.key));
    const rest = folded(list.map(c => (own.includes(c) ? Object.assign({}, c, { fold: null, plain: c.fold }) : c)), v.ground);
    return rest;
  }
  function under(rest) { return folded(rest.map(c => (c.plain ? Object.assign({}, c, { fold: c.plain }) : c))); }
  // The aims, each with its name and what shows of it, under whom it is for.
  function aims(list) {
    // What it costs to fail is said once when it is the same of them all.
    const same = list.length > 1 && list[0].known && list.every(o => o.known === list[0].known);
    let head = null;
    return (same ? `<p class="pl-fc-head pl-fc-known">${esc(list[0].known)}</p>` : '') + list.map(o => {
      const h = o.head && o.head !== head ? `<p class="pl-fc-head">${esc(o.head)}</p>` : '';
      head = o.head;
      return h + choiceBtn(Object.assign({}, o, { label: o.who, promise: o.about, cost: null, known: same ? null : o.known }));
    }).join('');
  }

  // The things you could give, under what it would do with them.
  function given(list) {
    const part = (head, l) => (l.length ? `<p class="pl-fc-head">${esc(head)}</p>${l.map(o => choiceBtn(Object.assign({}, o, { promise: o.price }))).join('')}` : '');
    return part('It would be satisfied with this', list.filter(o => o.matters)) + part('It would chew a while, and count again', list.filter(o => !o.matters));
  }

  // What somebody carries, in words: "stunned, poisoned x2".
  function said(list) { return (list || []).map(o => `${o.icon ? o.icon + ' ' : ''}${String(o.label || o.id).toLowerCase()}${o.stacks > 1 ? ' x' + o.stacks : ''}`).join(', '); }
  // How one of yours is, the classic party panel's and ally strip's truth
  // (party.js partyRows): health, down or hurt, sickness, what they carry.
  function personWords(r) {
    const w = [r.cond === 'down' ? 'down' : r.fled ? 'gone' : `Health ${pct(r.hp, r.maxHp)}%`];
    if (r.cond === 'critical') w.push('badly hurt');
    else if (r.cond === 'hurt') w.push('hurt');
    if (r.sick) w.push(r.sick);
    if ((r.statuses || []).length) w.push(said(r.statuses));
    return w.join(' · ');
  }
  function whoRow(name, words, cls) { return `<div class="pl-fc-who${cls ? ' ' + cls : ''}"><b>${esc(name)}</b><span>${esc(words)}</span></div>`; }
  // A member's name, with their role in a named party (party-formal.js).
  const named = r => r.name + (r.role ? ' · ' + r.role : '');
  // Who is in it: you, everyone on your side (the fallen too), and what you
  // can see of those against you. A list you opened; it costs no turn.
  function whoList(g, sc, you, food) {
    let rows = [];
    try { rows = g.partyRows ? g.partyRows() : []; } catch (e) { console.warn('[pl-fight] party rows', e); }
    // Who came to a muster (titans.js titanInjectAllies: the coalition's and
    // Haven's committed blades) is on your side too, the fallen listed:
    // 'N with you' counted them while this list named nobody.
    try {
      const have = new Set(rows.map(r => r.key));
      for (const a of ((g.tbfight || {}).fighters || [])) {
        if (a.kind !== 'ally' || have.has(a.key)) continue;
        const down = !a.alive || (a.hp || 0) <= 0, fr = (a.hp || 0) / (a.maxHp || 1);
        rows.push({ key: a.key, name: a.name || 'an ally', hp: Math.max(0, a.hp || 0), maxHp: a.maxHp || 1, cond: down ? 'down' : fr <= 0.25 ? 'critical' : fr < 0.5 ? 'hurt' : 'ok', fled: !!a.fled, statuses: g.seShown ? g.seShown(a).slice() : [] });
      }
    } catch (e) { console.warn('[pl-fight] muster rows', e); }
    const yours = [`Health ${pct(you.hp, you.maxHp)}%`, `Food ${food}%`].concat((you.statuses || []).length ? [said(you.statuses)] : []).join(' · ');
    const foes = sc.foes.map(f2 => whoRow(cap(f2.name), [`${f2.dist} pace${f2.dist === 1 ? '' : 's'}`, 'looks ' + (f2.look || 'unhurt') + (f2.system ? ` (${f2.system.hp}/${f2.system.maxHp})` : '')].concat((f2.statuses || []).length ? [said(f2.statuses)] : []).join(' · '), 'foe')).join('');
    return `<div class="pl-fc-wholist" data-pl="who">${whoRow('You', yours)}${rows.length ? `<p class="pl-fc-head">With you</p>${rows.map(r => whoRow(named(r), personWords(r), r.cond === 'down' ? 'down' : r.cond === 'critical' ? 'crit' : '')).join('')}` : ''}${foes ? `<p class="pl-fc-head">Against you</p>${foes}` : ''}</div>`;
  }

  function render(root, st, PL) {
    const g = G();
    const f = g.tbfight;
    if (st8.fight !== f) { st8.fight = f; st8.more = false; st8.pick = null; st8.who = false; st8.mark = Math.max(0, (g.log || []).length - 2); }
    const v = g.fightChoices();
    const sc = v.scene || { foes: [], allies: [], you: {} };
    const x = g.map.px, y = g.map.py;
    const t = g.tileAt(x, y) || {};
    // A contest's arena (playloop-contest.js) is its own place, not the
    // ground you were taken from: its name, its scene, which gate this is.
    const CX = S.PlayLoopContest;
    const ar = CX ? CX.arena(g) : null;
    if (ar) CX.fighting(g);
    const name = ar ? ar.name : g.journeyPlaceName ? g.journeyPlaceName(x, y) : 'Here';
    const foe = sc.foes.slice().sort((a, b) => a.dist - b.dist)[0];
    const svg = PL && PL.sceneSVG ? PL.sceneSVG(ar ? 'arena' : (t.type || 'forest_floor'), g.dayPart || 0, x, y, { label: name, clear: clearOf(300), floor: floorOf(300), props: ar ? ar.props : [], creature: foe ? creatureOf(g, foe) : null }) : '';
    const you = sc.you || {};
    const hp = pct(you.hp, you.maxHp);
    const sts = g.status ? g.status() : {};
    const food = pct(sts.kcal, sts.kcalCap || 2400);
    const turn = v.mine ? ('Your turn' + (v.moveLeft ? ` · ${v.moveLeft} move${v.moveLeft === 1 ? '' : 's'}` : '') + (v.acted ? ' · acted' : '')) : 'Their turn';
    const threat = foe ? `<div class="pl-threat hot" role="status"${sc.foes.length > 1 ? ' data-pl-fcwho="1"' : ''}><b>${esc(cap(foe.name))}</b><span>${foe.dist} pace${foe.dist === 1 ? '' : 's'}${sc.foes.length > 1 ? ` · +${sc.foes.length - 1} more` : ''} · ${healthOf(foe)}${(foe.statuses || []).length ? ` · <i class="pl-fc-st" data-pl="foe-st">${esc(said(foe.statuses))}</i>` : ''}</span></div>` : '';
    const tells = sc.foes.slice(0, 2).map(f2 => tellLine(f2, sc.foes.length > 1));
    const lines = newLines(g, sc.foes.filter(f2 => f2.name));
    // The signature's pinned signs (its ratings, a trial's charge) lead the
    // message line.
    const yourSt = (you.statuses || []).length ? [`You: ${said(you.statuses)}.`] : [];
    const sysSigns = sc.foes.slice(0, 2).map(f2 => systemSays(f2, sc.foes.length > 1)).filter(Boolean).concat(sc.intel ? [sc.intel] : []);
    const signs = (ar && ar.gate ? [ar.gate] : []).concat(sysSigns, (sc.bleeding || []).slice(0, 2).map(b => b.text), yourSt, sc.knelt || [], sc.signs || []);
    const blocked = Object.values(v.blocked || {});
    // A short phone (736) keeps three up front, a tall one four; when long
    // promises would push the list past one screen, one fewer up front (the
    // rest stay under More choices).
    style();
    const base = window.innerHeight < 780 ? 3 : 4;
    const rows = v.mine ? rowsOf(v) : [];
    const every = v.mine ? rows.concat(under(asked(v.choices || []))) : [];
    const open = st8.pick ? every.find(c => c.id === st8.pick && c.options) || null : null;
    if (!open) st8.pick = null;
    for (let max = base; ; max--) {
      const pk = pickMain(rows, max);
      pk.rest = under(pk.rest);
      const list = open ? open.options : st8.more ? pk.rest : pk.main;
      const body = st8.who
        ? `${whoList(g, sc, you, food)}<div class="pl-fc-row pl-fc-one"><button type="button" class="pl-choice" data-pl-fcwho="0"><span>Back to the fight</span><small>Costs no turn.</small></button></div>`
        : v.mine
        ? `${open ? `<p class="pl-line" data-pl="pick">${esc(open.ask.title)} <b class="pl-fc-below" data-pl="below"></b></p>` : ''}<div class="pl-choices pl-fc-list${open ? ' pl-fc-pick' : st8.more ? ' pl-fc-more' : ''}">${open ? (open.aims ? aims(list) : given(list)) : list.map(choiceBtn).join('')}</div>
          <div class="pl-fc-row">${open ? `<button type="button" class="pl-choice" data-pl-fcback="1"><span>${open.aims ? 'Never mind' : 'Keep it all'}</span><small>Go back. Costs no turn.</small></button>` : `${pk.end ? choiceBtn(pk.end) : ''}${pk.run ? choiceBtn(pk.run) : ''}`}</div>`
        : `<div class="pl-choices pl-fc-list"><button type="button" class="pl-choice dim" disabled><span>Their turn</span><small>Watch what it does.</small></button></div>`;
      root.innerHTML = `<div class="pl pl-place pl-fc">
        <div class="pl-art pl-fc-art">${svg}${threat}
          <div class="pl-pills"><span role="status" class="pl-fc-turn${v.mine ? ' on' : ''}">${esc(turn)}</span><span>Health ${hp}% · Food ${food}%</span>${sc.allies.length ? `<button type="button" class="pl-fc-with" data-pl-fcwho="1" aria-pressed="${st8.who ? 'true' : 'false'}">${sc.allies.length} with you</button>` : ''}</div></div>
        <div class="pl-pad">
          ${open || st8.who || (v.mine && st8.more) ? '' : `<div class="pl-title"><h1>${esc(name)}</h1></div>`}
          <p class="pl-line pl-fc-tell${tells.length > 1 || tells.join('').length > 88 ? ' two' : ''}${sc.foes.some(f2 => f2.tell && f2.tell.warning) ? ' pl-fc-warned' : ''}" data-pl="tell">${esc(tells.join(' '))}</p>
          ${signs.length || lines.length ? `<p class="pl-taught pl-fc-log">${signs.length ? `<b class="pl-fc-sign" data-pl="signs">${esc(signs.join(' · '))}</b> ` : ''}${esc(lines.join(' '))}</p>` : ''}
          ${blocked.length ? `<p class="pl-taught">${esc(blocked.join(' '))}</p>` : ''}
          ${body}
          ${open || st8.who ? '' : `<div class="pl-foot-row">${v.mine && pk.rest.length ? `<button type="button" class="pl-text left" data-pl-fcmore="1">${st8.more ? 'Fewer' : `More choices (${pk.rest.length})`}</button>${st8.more ? '<b class="pl-line pl-fc-below" data-pl="below"></b>' : ''}` : '<span></span>'}</div>`}
        </div></div>`;
      const se = document.scrollingElement || document.documentElement;
      if (open || st8.who || st8.more || !v.mine || max <= 2 || se.scrollHeight <= window.innerHeight) break;
    }
    // More choices is a list you opened: it takes the room the screen has left
    // and moves inside it. The page never does, so what is coming, the way to
    // end the turn and the way to run stay where they were.
    const longer = root.querySelector('.pl-fc-more');
    if (longer) {
      const se = document.scrollingElement || document.documentElement, over = se.scrollHeight - window.innerHeight;
      if (over > 0) longer.style.maxHeight = Math.max(MORE_LEAST, longer.offsetHeight - over) + 'px';
    }
    root.querySelectorAll('[data-pl-fc]').forEach(btn => {
      btn.onclick = (ev) => {
        ev.preventDefault();
        // Down on one answer and up on another, the list having moved between
        // them, is no answer: nothing is said and nothing spent. (detail 0: a
        // key or a script, which no finger began.)
        const down = st8.down; st8.down = null;
        if ((open || longer) && ev.detail && down != null && down !== btn.dataset.plFc) return;
        const which = !open && every.find(c => c.id === btn.dataset.plFc && c.options);
        if (which) { st8.pick = which.id; rerender(); return; }
        st8.mark = (g.log || []).length;
        st8.more = false; st8.pick = null;
        try {
          const r = g.fightChoose(btn.dataset.plFc);
          if (r && r.ok === false && r.why && !r.refused) g.say(r.why);
        } catch (e) { console.warn('[pl-fight] choose', e); }
        if (S.PlayLoop && S.PlayLoop.settled) S.PlayLoop.settled();
        rerender();
      };
    });
    // A list longer than its frame says so, and says so until its end shows.
    const box = root.querySelector('.pl-fc-pick, .pl-fc-more'), below = root.querySelector('[data-pl="below"]');
    if (box && below) {
      const tell = () => { const more = box.scrollHeight - box.clientHeight - box.scrollTop > 8; below.textContent = !more ? '' : !open || open.aims ? 'More further down.' : 'Trifles are further down.'; box.classList.toggle('pl-fc-longer', more); };
      box.onscroll = tell; tell();
      // The list moves under a finger: which answer the finger came down on.
      box.onpointerdown = (ev) => { const b = ev.target.closest('[data-pl-fc]'); st8.down = b ? b.dataset.plFc : ''; };
    }
    root.querySelectorAll('[data-pl-fcwho]').forEach(b => { b.onclick = (ev) => { ev.preventDefault(); st8.who = b.dataset.plFcwho === '1' && !st8.who; st8.more = false; st8.pick = null; rerender(); }; });
    const back = root.querySelector('[data-pl-fcback]');
    if (back) back.onclick = (ev) => { ev.preventDefault(); st8.pick = null; rerender(); };
    const more = root.querySelector('[data-pl-fcmore]');
    if (more) more.onclick = (ev) => { ev.preventDefault(); st8.more = !st8.more; rerender(); };
    return 'fight';
  }
  function rerender() { const r = (S.ui || {}).rerender; if (r) r(); }

  let styled = false;
  function style() {
    if (styled) return;
    styled = true;
    const css = document.createElement('style');
    css.id = 'pl-fight-style';
    css.textContent = `
      .pl-fc .pl-fc-art{height:32vh;min-height:180px;max-height:280px}
      @media (max-height:760px){.pl-fc .pl-fc-art{height:25vh;min-height:150px}.pl-fc .pl-title h1{font-size:calc(26px * var(--plkh, 1));margin:2px 0}}
      /* no menu button here, so the labels sit at the scene's top edge, above the creature (736: they covered its head) */
      .pl-fc .pl-pills{top:calc(12px + env(safe-area-inset-top))}
      .pl-fc .pl-fc-bar{display:inline-block;vertical-align:middle;width:54px;height:6px;border-radius:3px;background:rgba(255,255,255,.18);overflow:hidden;margin-left:4px}
      .pl-fc .pl-fc-bar b{display:block;height:100%;background:#E2574C}
      .pl-fc .pl-fc-look{font-style:normal;opacity:.9}
      .pl-fc .pl-fc-turn.on{background:#F5A524;color:#1A1408}
      .pl-fc .pl-fc-tell{margin:4px 0 2px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
      /* two of them about to do something, or a long name to say: both warnings whole, and what was said last gives up a line */
      .pl-fc .pl-fc-tell.two{-webkit-line-clamp:4}
      .pl-fc .pl-fc-tell.two~.pl-fc-log:not(:has(.pl-fc-sign)){-webkit-line-clamp:1}
      /* what announces itself says it in its own words: they are read whole */
      .pl-fc .pl-fc-tell.pl-fc-warned{-webkit-line-clamp:5}
      .pl-fc .pl-fc-sign{font-style:normal;font-weight:700;color:var(--pl-text)}
      .pl-fc .pl-fc-sys{font-size:11px;font-weight:700;margin-left:4px;font-variant-numeric:tabular-nums}
      .pl-fc .pl-fc-log{margin:0 0 6px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
      /* three lines is what a promise may take; test-fight-promise-lines.js fails a longer one (w11, w14) */
      .pl-fc .pl-fc-list .pl-choice small{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
      /* what you could give: two to a row, and a full pack scrolls here with the way back always in sight */
      .pl-fc .pl-fc-pick{display:grid;grid-template-columns:1fr 1fr;gap:8px;max-height:36vh;overflow-y:auto}
      .pl-fc .pl-fc-pick.pl-fc-longer{-webkit-mask-image:linear-gradient(#000 calc(100% - 36px),transparent);mask-image:linear-gradient(#000 calc(100% - 36px),transparent)}
      .pl-fc .pl-fc-more{overflow-y:auto}
      .pl-fc .pl-fc-more>*{flex-shrink:0}
      .pl-fc .pl-fc-more.pl-fc-longer{-webkit-mask-image:linear-gradient(#000 calc(100% - 28px),transparent);mask-image:linear-gradient(#000 calc(100% - 28px),transparent)}
      .pl-fc .pl-fc-below{font-weight:700}
      .pl-fc .pl-fc-pick .pl-fc-head{grid-column:1/-1;margin:2px 0 0;font-size:calc(13px * var(--plk, 1));font-weight:700}
      .pl-fc .pl-fc-pick .pl-choice{flex-direction:column;align-items:flex-start;justify-content:center;text-align:left;gap:2px;margin:0}
      /* this list scrolls, so each is read whole */
      .pl-fc .pl-fc-pick .pl-choice small{text-align:left;max-width:none;width:100%;display:block;-webkit-line-clamp:unset}
      .pl-fc .pl-fc-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
      .pl-fc .pl-fc-row .pl-choice{flex-direction:column;align-items:flex-start;justify-content:center;text-align:left;gap:2px}
      .pl-fc .pl-fc-row .pl-choice small{text-align:left;max-width:none;width:100%;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
      .pl-fc .pl-fc-row:has(.pl-fc-leaves){grid-template-columns:2fr 3fr}
      .pl-fc .pl-choice.pl-fc-leaves small{-webkit-line-clamp:unset;display:block}
      .pl-fc .pl-fc-known{display:block;font-style:normal;font-size:calc(13px * var(--plk, 1));font-weight:400;color:#F5A524;line-height:1.3;margin-top:3px}
      .pl-fc .pl-fc-run{border-color:#7A5B3A}
      /* each label on one line at 390 wide (the Haven raid card wrapped all three) */
      .pl-fc .pl-pills{gap:6px;align-items:center}
      .pl-fc .pl-pills>*{white-space:nowrap;font-size:calc(12px * var(--plk, 1));padding:6px 9px}
      .pl-fc .pl-fc-with{font-weight:600;color:#1C1E18;background:rgba(246,238,220,.8);border:0;border-radius:999px;font-family:inherit;cursor:pointer;text-decoration:underline dotted}
      .pl-fc .pl-fc-with[aria-pressed="true"]{background:#F5A524}
      .pl-fc .pl-threat[data-pl-fcwho]{cursor:pointer}
      .pl-fc .pl-fc-st{font-style:normal}
      .pl-fc .pl-fc-wholist{max-height:38vh;overflow-y:auto;display:flex;flex-direction:column;gap:6px;margin-top:6px}
      .pl-fc .pl-fc-who{display:flex;flex-direction:column;gap:1px;padding:8px 12px;border-radius:14px;background:rgba(255,255,255,.06)}
      .pl-fc .pl-fc-who span{font-size:calc(14px * var(--plk, 1));opacity:.9}
      .pl-fc .pl-fc-who.down{opacity:.6}
      .pl-fc .pl-fc-who.crit b{color:#E2574C}
      .pl-fc .pl-fc-wholist .pl-fc-head{margin:4px 0 0;font-size:calc(13px * var(--plk, 1));font-weight:700}
      .pl-fc .pl-fc-row.pl-fc-one{grid-template-columns:1fr}
    `;
    document.head.appendChild(css);
  }

  // Out of a fight: the party, where the play loop's place screen draws its
  // labels (the classic 👥 chip and its panel: partyHud, togglePartyPanel).
  // Only once the party is the System's (partyUnlocked) and somebody is in it.
  function partyOut(g) {
    if (!g || (g.tbfight && !g.tbfight.over)) return [];
    try { return g.partyRows ? g.partyRows() : []; } catch (e) { console.warn('[pl-fight] party', e); return []; }
  }
  function partyPill(g) {
    const rows = partyOut(g);
    if (rows.length) partyStyle();
    return rows.length ? `<button type="button" class="pl-party-pill" data-pl-party="1">${rows.length} with you</button>` : '';
  }
  function partySheet(g) {
    const rows = partyOut(g);
    const old = document.querySelector('.pl-party-sheet');
    if (old) old.remove();
    if (!rows.length) return;
    partyStyle();
    const el = document.createElement('div');
    el.className = 'pl-party-sheet';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Your party');
    let pname = null;
    try { pname = g.partyName ? g.partyName() : null; } catch (e) { console.warn('[pl-fight] party name', e); }
    el.innerHTML = `<p class="pl-fc-head">${pname ? esc(pname) : 'With you'}</p>${rows.map(r => whoRow(named(r), personWords(r), r.cond === 'critical' ? 'crit' : '')).join('')}<button type="button" class="pl-choice" data-pl-partyx="1"><span>Close</span></button>`;
    el.querySelector('[data-pl-partyx]').onclick = (ev) => { ev.preventDefault(); el.remove(); };
    document.body.appendChild(el);
  }
  // (Tests load this file with a bare document stub: no listener there.)
  if (typeof document.addEventListener === 'function') document.addEventListener('click', (ev) => {
    const b = ev.target && ev.target.closest && ev.target.closest('[data-pl-party]');
    if (!b) return;
    ev.preventDefault();
    if (document.querySelector('.pl-party-sheet')) document.querySelector('.pl-party-sheet').remove();
    else partySheet(G());
  });
  let partyStyled = false;
  function partyStyle() {
    if (partyStyled) return;
    partyStyled = true;
    const css = document.createElement('style');
    css.textContent = `
      .pl-pills .pl-party-pill{font-size:calc(13px * var(--plk, 1));font-weight:600;color:#1C1E18;background:rgba(246,238,220,.8);padding:6px 11px;border-radius:999px;border:0;font-family:inherit;white-space:nowrap;cursor:pointer;text-decoration:underline dotted}
      /* three labels then: each on one line at 390 wide */
      .pl-pills:has(.pl-party-pill){gap:6px;align-items:center}
      .pl-pills:has(.pl-party-pill)>*{white-space:nowrap;font-size:calc(12px * var(--plk, 1));padding:6px 9px}
      .pl-night .pl-pills .pl-party-pill{background:rgba(31,32,28,.8);color:var(--pl-text)}
      .pl-party-sheet{position:fixed;left:50%;transform:translateX(-50%);bottom:0;width:min(480px,100%);box-sizing:border-box;max-height:60vh;overflow-y:auto;background:#141510;color:var(--pl-text,#F2EDE0);border-radius:20px 20px 0 0;padding:14px 20px calc(16px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:6px;z-index:50;box-shadow:0 -8px 30px rgba(0,0,0,.5)}
      .pl-party-sheet .pl-fc-head{margin:0;font-weight:700}
      .pl-party-sheet .pl-fc-who{display:flex;flex-direction:column;gap:1px;padding:8px 12px;border-radius:14px;background:rgba(255,255,255,.06)}
      .pl-party-sheet .pl-fc-who.crit b{color:#E2574C}
      .pl-party-sheet .pl-choice{margin-top:4px;font-family:inherit;color:inherit}
    `;
    document.head.appendChild(css);
  }

  S.PlayLoopFight = { takes, render, choiceBtn, tellLine, pickMain, partyPill, partySheet, get families() { return (G() && G().fightFamilies) || []; } };
})();
