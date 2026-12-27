// test-link-two-ways: a villager's link idea is answered three ways, and
// each answer says what it closes and costs before the press.
//
// 1. Both ways open (they'd bow; regard and a feast in the pantry): the
//    raiser says both, the reply list holds bind (never equals after),
//    equals (a feast, 1,500 kcal) and not now.
// 2. Shut ways are said before the pick: a village that wouldn't bow is
//    named so (bind stays on offer as a negotiation, marked as a likely
//    refusal); an understanding short of regard or of the feast says why
//    and is not offered.
// 3. The raiser leans by temper, and only when both ways are open.
// 4. Pressing equals seals an understanding (proposeAlliance: the feast
//    leaves the pantry, no link), consumes the ask and records 'equals'.
// 5. The weighing draws nothing from the shared stream: the same state
//    gives the same answer every time (judgeLink's day roll is skipped).
//    Control: judgeLink with its roll does move across calls.
//
// Run: node scripts/godpath/test-link-two-ways.js
'use strict';
const { execFileSync } = require('child_process');
const K = require('./lib');
const T = K.reporter('test-link-two-ways');

// One harness per process: the next draws of the shared stream after a
// villager weighs the link aloud 20 times, after nothing, or after 20 rolled
// judgeLink calls (the failing control).
async function streamProbe(mode) {
  const G = await K.load({ seed: 64302 });
  K.newRun(G);
  const S = G.state;
  const ov = (S.otherVillages || []).find(o => o && !o.extinct && o.id !== 'haven');
  ov.generated = true; ov.opinion = 30;
  const vid = (S.village.roster || []).find(id => id !== G.villagerId);
  S.village.linkRaises = { [vid]: { villageId: ov.id, day: S.scholar.day } };
  for (let i = 0; i < 20; i++) {
    if (mode === 'ask') { G.linkRaiseLine(vid); G.linkRaiseWays(vid); G.bondChoices(vid); }
    if (mode === 'roll') G.judgeLink(ov.id, {});
  }
  return [Math.random(), Math.random(), Math.random()];
}

(async () => {
  if (process.argv[2] === 'stream') { console.log('RESULT ' + JSON.stringify(await streamProbe(process.argv[3]))); return; }
  const G = await K.load({ seed: 64302 });
  K.newRun(G);
  const S = G.state;
  const ovs = (S.otherVillages || []).filter(o => o && !o.extinct && o.id !== 'haven');
  for (const o of ovs) o.generated = true;
  const ov = ovs[0];
  const unlink = () => { const h = G.hierarchyState(); h.length = 0; };
  const unally = () => { const m = G.mshipState(); m.allies = []; };
  const fill = kcal => { S.village.pantry = [{ name: 'Foraged food', kcalEach: kcal, units: 1 }]; };
  const vid = (S.village.roster || []).find(id => id !== G.villagerId && G.commLevel(id).level !== 'none') ||
    (S.village.roster || []).find(id => id !== G.villagerId);
  T.ok('a villager to raise the link', !!vid);
  const person = G.getPerson(vid);
  person.personality = person.personality || {};
  person.personality.temperament = person.personality.temperament || 'plain';
  const stage = () => { G.state.village.linkRaises = { [vid]: { villageId: ov.id, day: S.scholar.day } }; };
  const lineNow = () => { stage(); return G.linkRaiseLine(vid); };
  // The ask was heard this sitting (the spoken-ask gate, journey-scale r132).
  const choicesNow = () => { stage(); const c = G.convoGet(vid); if (c) c.linkRaiseSpoken = true; return G.bondChoices(vid); };
  // judgeLink without its roll: 38 + rep standing/2 + opinion/2, minus 10
  // when Haven is the weaker. Find the opinion that puts it at a target.
  const settled = () => G.judgeLink(ov.id, { noRoll: true }).score;
  const opinionFor = target => { ov.opinion = 0; const base = settled(); return Math.round((target - base) * 2); };

  T.section('1. both ways open: three answers, each priced');
  unlink(); unally();
  ov.opinion = Math.max(20, opinionFor(45)); fill(4000);
  T.ok('fixture: they would bow (settled score 35+)', settled() >= 35, settled());
  T.ok('fixture: an understanding is open', G.allianceBlock(ov.id).ok, G.allianceBlock(ov.id));
  person.personality.temperament = 'plain';
  let line = lineNow();
  T.ok('the raiser says they would bow, and the price', /They'd bow to Haven, and once they're bound to us there's no understanding with them as equals\./.test(line), line);
  T.ok('the raiser says equals is open, with a feast', /Or we meet them as equals, with a feast\./.test(line), line);
  T.ok('a plain temper leans neither way', !/I'd have them bow|I'd rather we stood as equals/.test(line), line);
  let ch = choicesNow();
  const ids = ch.map(c => c.id);
  T.ok('three answers: bind, equals, not now', ['link:accept', 'link:equals', 'link:decline'].every(x => ids.includes(x)), ids);
  // The same three reach the sitting's own menu (convoChoices, through the
  // spoken-ask ownership filter).
  if (G.startConvo) G.startConvo(vid);
  stage(); { const c = G.convoGet(vid); if (c) { c.linkRaiseSpoken = true; } }
  const menu = (G.convoChoices(vid) || []).map(c => c.id);
  T.ok('the sitting menu holds all three answers', ['link:accept', 'link:equals', 'link:decline'].every(x => menu.includes(x)), menu);
  const bind = ch.find(c => c.id === 'link:accept'), eq = ch.find(c => c.id === 'link:equals');
  T.ok('bind says they bow and pay tribute, never equals after', /Bind them to Haven/.test(bind.label) && /pay Haven tribute/.test(bind.label) && /Never equals after/.test(bind.label), bind.label);
  const notNow = c => (c.find(x => x.id === 'link:decline') || {}).label || '';
  T.ok('not now says they can still be won over and met as equals later', /Not them\. Not now\./.test(notNow(ch)) && /We can still win them over and meet as equals later\./.test(notNow(ch)), notNow(ch));
  T.ok('equals says the feast in kcal, and no one bows', /as equals/.test(eq.label) && /1,500 kcal/.test(eq.label) && /No one bows/.test(eq.label), eq.label);
  // Choosing equals over binding costs the tribute a bound village pays
  // (the courting 16: 1.76M against 0.55M kcal), so the answer says it.
  T.ok('equals says it pays no tribute, beside bind saying it does', /no tribute/.test(eq.label) && /pay Haven tribute/.test(bind.label), { eq: eq.label, bind: bind.label });
  const urow = (G.havenGatherings() || []).find(r => r.id === 'understanding:' + ov.id);
  T.ok('the understanding at Haven\'s fire says the feast and no tribute', !!urow && /1,500 kcal/.test(urow.sub || '') && /no tribute/.test(urow.sub || ''), urow);

  T.section('2. a shut way is said before the pick');
  ov.opinion = 12; fill(4000);
  const wouldNot = settled() < 35;
  if (!wouldNot) { ov.opinion = Math.min(12, opinionFor(30)); }
  T.ok('fixture: they would not bow (settled score under 35)', settled() < 35, settled());
  line = lineNow(); ch = choicesNow();
  T.ok('the raiser says they would not bow yet', /They wouldn't bow to Haven yet\./.test(line), line);
  T.ok('and does not claim they would', !/They'd bow to Haven/.test(line), line);
  const bindShut = ch.find(c => c.id === 'link:accept');
  T.ok('bind stays on offer, marked as a likely refusal', !!bindShut && /likely refuse/.test(bindShut.label), bindShut && bindShut.label);
  if (G.allianceBlock(ov.id).ok) T.ok('equals still on offer when open', ch.some(c => c.id === 'link:equals'), ch.map(c => c.id));
  // Regard short: no equals answer, and the line says why.
  ov.opinion = 0; ov.trust = 0; fill(4000);
  T.ok('fixture: understanding shut on regard', G.allianceBlock(ov.id).gate === 'regard', G.allianceBlock(ov.id));
  line = lineNow(); ch = choicesNow();
  T.ok('regard short: the raiser says they don\'t know us well enough', /As equals\? They don't know us well enough yet\./.test(line), line);
  T.ok('regard short: equals is not offered', !ch.some(c => c.id === 'link:equals'), ch.map(c => c.id));
  T.ok('regard short: the raiser says how it is earned (feed them at their fire, their ways, coming back)', /Feed them at their fire, learn their ways, keep coming back\./.test(line), line);
  // Once they know our face (trust 10+, their codex offered), food at their
  // fire adds nothing toward equals (betrayal.js villageShareFood moves trust
  // only), so the line no longer says it.
  ov.trust = 20;
  const lineKnown = lineNow();
  T.ok('regard short, they know our face: the raiser says learn their ways, keep coming back', /As equals\? They don't know us well enough yet\. Learn their ways, keep coming back\./.test(lineKnown), lineKnown);
  T.ok('regard short, they know our face: no word of feeding them', !/Feed them/.test(lineKnown), lineKnown);
  ov.trust = 0;
  T.ok('regard short: not now says equals can still come later', /We can still win them over and meet as equals later\./.test(notNow(ch)), notNow(ch));
  // Already allied: equals is not a later prize, so not now promises nothing.
  G.formAlliance(ov.id);
  ch = choicesNow();
  T.ok('allied: not now makes no promise of equals', /Not them\. Not now\./.test(notNow(ch)) && !/as equals later/.test(notNow(ch)), notNow(ch));
  unally();
  // Feast short.
  ov.opinion = Math.max(20, opinionFor(45)); fill(400);
  T.ok('fixture: understanding shut on the feast', G.allianceBlock(ov.id).gate === 'feast', G.allianceBlock(ov.id));
  line = lineNow(); ch = choicesNow();
  T.ok('feast short: the raiser says not until we can spare a feast', /Not until we can spare a feast\./.test(line), line);
  T.ok('feast short: equals is not offered', !ch.some(c => c.id === 'link:equals'), ch.map(c => c.id));
  T.ok('feast short: bind is offered as they would bow', /pay Haven tribute/.test((ch.find(c => c.id === 'link:accept') || {}).label || ''), ch);

  T.section('2b. the raise says nothing the talk takes for the green world');
  // The raise is a sitting's opener when the raiser asked to talk, and the
  // opener decides whether the sitting is green talk (conversation.js
  // convoNoteFlora): green talk changes what the sitting says next, so a
  // raise taken for it would move a Haven that never courts (w10 2026-12-26).
  // Since w16's df5dc65f21 the engine reads what the opener is about (its
  // plant, or a green favour or goal), never its words. So every tail the
  // raise can say is spoken as a real opener (the raiser's talk request,
  // startConvo), and the check reads what that sitting noted. PREPARED: the
  // talk request, energy, food and trust for the sitting, and no resumed
  // thread; each sitting starts from the same saved moment.
  const tails = [];
  const sayAll = () => { for (const t of ['plain', 'bold', 'warm']) { person.personality.temperament = t; tails.push(lineNow()); } person.personality.temperament = 'plain'; };
  unlink(); unally();
  for (const op of [0, 12, Math.max(20, opinionFor(45))]) for (const tr of [0, 20]) for (const k of [4000, 400]) { ov.opinion = op; ov.trust = tr; fill(k); sayAll(); }
  G.formAlliance(ov.id); ov.opinion = Math.max(20, opinionFor(45)); fill(4000); sayAll(); unally();
  ov.trust = 0;
  const live = G.state, moment = JSON.stringify(live), resume = G.convoResumeOpener, opening = G.convoOpening;
  // sitOn(line, about): one sitting opened by the raiser's request saying
  // `line`. `about` (the control) makes the opener a line about that plant,
  // the way a plant-trade or remembered-lesson opener is. Returns what the
  // sitting noted, and whether the raise was what was said.
  const sitOn = (line, about) => {
    G.state = JSON.parse(moment);
    const S2 = G.state;
    S2.scholar.energy = 100; S2.scholar.kcal = 3000; S2.village.trust[vid] = 60;
    S2.village.talkRequests = Object.assign({}, S2.village.talkRequests, { [vid]: { line, linkRaise: true, delivered: false, day: S2.scholar.day } });
    G.convoResumeOpener = () => null;
    if (about) G.convoOpening = function () { const op = opening.apply(this, arguments); return Object.assign({}, op, { plant: about }); };
    try { G.startConvo(vid); } finally { G.convoResumeOpener = resume; G.convoOpening = opening; }
    const c = G.convoGet(vid), said = (c.transcript || []).filter(e => e.who !== 'you').map(e => e.text).join(' ');
    const out = { flora: c.floraMentioned, opener: c.thread === 'request' || said.indexOf(line.slice(0, 40)) >= 0, said: said.slice(0, 160) };
    G.state = live;
    return out;
  };
  const sat = tails.map(l => Object.assign({ line: l }, sitOn(l)));
  const flagged = sat.filter(x => x.flora), heard = sat.filter(x => x.opener);
  T.ok('fixture: each tail opened its sitting as the raiser\'s request', heard.length === sat.length, sat.filter(x => !x.opener).slice(0, 2));
  T.ok('no tail the raise can say is taken for talk of plants or food (' + tails.length + ' said)', tails.length >= 20 && flagged.length === 0, flagged.slice(0, 3));
  // Control: the same sitting, opened by the same words, but about a plant
  // (what the engine does take for green talk) is noted as such, so the
  // check above reads what the sitting really noted.
  const pid = (G.data.plants || [])[3].id, ctl = sitOn(tails[0], pid);
  T.ok('control: the same opener about a plant is taken for green talk', !!(ctl.flora && ctl.flora.pid === pid) && ctl.opener, ctl);

  T.section('3. the raiser leans by temper, only when both ways are open');
  ov.opinion = Math.max(20, opinionFor(45)); fill(4000);
  person.personality.temperament = 'bold';
  T.ok('bold: "I\'d have them bow."', /I'd have them bow\./.test(lineNow()), lineNow());
  person.personality.temperament = 'warm';
  T.ok('warm: "I\'d rather we stood as equals."', /I'd rather we stood as equals\./.test(lineNow()), lineNow());
  fill(400);
  T.ok('warm, feast short: no lean (one way open)', !/I'd rather we stood as equals/.test(lineNow()), lineNow());
  person.personality.temperament = 'plain';

  T.section('4. pressing equals seals an understanding and charges the feast');
  unlink(); unally();
  ov.opinion = Math.max(20, opinionFor(45)); fill(4000);
  stage();
  const before = G.pantryKcal();
  { const c = G.convoGet(vid); if (c) c.linkRaiseSpoken = true; }
  const r = G.convoTurn(vid, 'link:equals');
  T.ok('the press, through the sitting, answers in the villager\'s words', r && /Equals, then/.test(r.line || ''), r && r.line);
  T.ok('an understanding now holds', G.isAllied('haven', ov.id));
  T.ok('no link was made', !G.linkWith(ov.id), G.linkWith(ov.id));
  T.ok('the feast left the pantry (1,500 kcal)', Math.round(before - G.pantryKcal()) === 1500, before - G.pantryKcal());
  T.ok('the ask is consumed', !G.pendingLinkRaise(vid));
  const key = G.bondKey ? G.bondKey(vid, ov.id) : null;
  const st = S.village.linkRaiseState || {};
  const rec = key ? st[key] : Object.values(st).find(x => x && x.outcome);
  T.ok('the outcome is recorded as equals', !!rec && rec.outcome === 'equals', rec);
  // Short of the feast, the press refuses honestly and nothing is spent.
  unlink(); unally(); fill(400); stage();
  const before2 = G.pantryKcal();
  const r2 = G.acceptLinkRaiseEquals(vid);
  T.ok('feast short: no understanding formed', !G.isAllied('haven', ov.id));
  T.ok('feast short: the pantry is untouched', G.pantryKcal() === before2);
  T.ok('feast short: the villager says not yet', r2 && /not yet/i.test(r2.line || ''), r2);

  T.section('5. the weighing draws nothing from the shared stream');
  unlink(); unally();
  ov.opinion = 0; ov.opinion = opinionFor(35); fill(4000);
  const seenWays = new Set(), seenRoll = new Set();
  for (let i = 0; i < 40; i++) { stage(); seenWays.add(G.linkRaiseWays(vid).bind); seenRoll.add(G.judgeLink(ov.id, {}).score); }
  T.ok('near the line, the same state gives the same answer every time', seenWays.size === 1, [...seenWays]);
  T.ok('control: judgeLink with its day roll does move', seenRoll.size > 1, [...seenRoll]);

  T.section('6. asking the villager draws nothing from the shared stream');
  const run = mode => { try { const out = execFileSync(process.execPath, [__filename, 'stream', mode], { encoding: 'utf8', maxBuffer: 64 << 20 }); const m = /RESULT (.*)/.exec(out); return m ? m[1] : null; } catch (e) { console.warn('[test] stream probe', e && e.message); return null; } };
  const quiet = run('none'), asked = run('ask'), rolled = run('roll');
  T.ok('20 asks (line, ways, answers) leave the next draws as they were', !!quiet && asked === quiet, JSON.stringify({ quiet, asked }));
  T.ok('control: 20 rolled judgeLink calls move the stream', !!quiet && !!rolled && rolled !== quiet, JSON.stringify({ quiet, rolled }));

  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
