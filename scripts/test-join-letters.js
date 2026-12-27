'use strict';
// JOIN LETTERS WAIT (w12 2026-12-26, agent decision, the lead's). A letter
// asking to join used to stay open for ever; at three open the inbox shut
// out everyone else. Now, through the real day tick (safetyNetsDayTick):
//   - a letter's wait starts the evening the player could first read it at
//     Haven (heard); away, it has no clock; an older save's letter too;
//   - after fireWaitDays the silence is a refusal at exactly a refusal's cost
//     (proved against an explicit refusal of the same letter), taken once;
//   - the inbox frees;
//   - one line, only if the player is at Haven;
//   - an applicant who is dead or whose village is gone (no word of it at
//     Haven) runs out at the same time in the same words, at no cost;
//     one who came to Haven by another road closes at once, quietly;
//   - the card says the wait, from the rule's own number.
// Usage: node scripts/test-join-letters.js
const K = require('./godpath/lib'), T = K.reporter('join-letters');

(async () => {
  const G = await K.load({ seed: 72611 });
  K.newRun(G);
  const m = G.mshipState();
  const ovs = (G.state.otherVillages || []).filter(o => o && !o.extinct && o.id !== 'haven');
  const faceOf = (ov, n) => { if (!Array.isArray(ov.roster)) G.genVillageRoster(ov); return (ov.roster || []).filter(p => p && p.alive !== false && (p.age | 0) >= 18)[n || 0]; };
  const d0 = Math.max(10, G.state.scholar.day || 0);
  const setDay = d => { G.state.scholar.day = d; };
  const home = yes => {
    const v = G.state.village || {}; const hx = v.px ?? 4, hy = v.py ?? 4;
    G.map.px = yes ? hx : (hx >= 4 ? 0 : 8); G.map.py = yes ? hy : (hy >= 4 ? 0 : 8);
  };
  const tick = d => { setDay(d); G.state.aidOfferCdDay = d + 100; G.state.aidBegCdDay = d + 100; G.state.pendingSystemFavor = null; G.safetyNetsDayTick(); };
  // A letter made by the game's own code (genApplicant), put in the inbox as
  // considerApplications does.
  const letter = (ov, n) => { setDay(d0); const app = G.genApplicant({ ov, face: faceOf(ov, n), cause: 'hunger' }); m.applications.push(app); return app; };
  const open = id => m.applications.some(a => a.id === id);
  const cost = () => {
    const v = G.state.village || {}, bs = G.betrayalState ? G.betrayalState() : {};
    return JSON.stringify({ g: (v.gossip || []).filter(g => /^refused_/.test(g.action)).map(g => [g.action, g.dims]), t: Object.keys(m.turnedAway || {}).sort(), s: bs.strangersHeard || 0 });
  };
  const reset = () => {
    m.applications = []; m.turnedAway = {};
    const v = G.state.village || {}; v.gossip = (v.gossip || []).filter(g => !/^refused_/.test(g.action));
    if (G.betrayalState) G.betrayalState().strangersHeard = 0;
  };
  const cardText = id => ((G.havenAsks() || []).find(x => x.kind === 'app' && x.id === 'app:' + id) || {}).text || '';

  T.section('what refusing costs');
  reset(); home(true);
  let a = letter(ovs[0]);
  const c0 = cost(); G.refuseApplication(a.id); const refused = cost();
  T.ok('an explicit refusal costs something to compare with', refused !== c0, refused);

  T.section('silence at Haven');
  reset(); home(true);
  a = letter(ovs[0]);
  T.ok('the card says the whole wait before it is read', /They'll wait two days for an answer\./.test(cardText(a.id)), cardText(a.id));
  const says = K.captureSays(G);
  tick(d0 + 1);
  T.ok('heard on the first evening at Haven', a.heard === d0, a.heard);
  T.ok('the next day the card says a day', /They'll wait a day for an answer\./.test(cardText(a.id)), cardText(a.id));
  T.ok('a day after, still open', open(a.id));
  tick(d0 + 2);
  T.ok('two days of silence closes it', !open(a.id));
  T.ok('silence costs exactly what refusing costs', cost() === refused, { silence: cost(), refused });
  T.ok('one line said, at Haven, and not the refusal\'s own words', says.filter(s => /waited two days for an answer to their letter/.test(s)).length === 1 && !says.some(s => /You turn .* away/.test(s)), says.slice(-4));
  T.ok('the probes read it as silence', ((G.state.joinLog || []).find(e => e.key === a.logKey) || {}).answer === 'silence');
  const once = cost();
  tick(d0 + 3); tick(d0 + 4);
  T.ok('the cost is taken once', cost() === once, cost());

  T.section('away');
  reset(); home(false);
  a = letter(ovs[0]);
  says.length = 0;
  tick(d0 + 1); tick(d0 + 2); tick(d0 + 3);
  T.ok('away, the letter has no clock: never heard, still open', a.heard == null && open(a.id), a.heard);
  home(true); tick(d0 + 4);
  T.ok('the first evening home starts the wait', a.heard === d0 + 3 && open(a.id), a.heard);
  T.ok('the card now says a day', /They'll wait a day for an answer\./.test(cardText(a.id)), cardText(a.id));
  home(false); tick(d0 + 5);
  T.ok('closed two days from the evening it was heard, the player away again', !open(a.id) && cost() === refused, cost());
  T.ok('away, nothing said', !says.some(s => /to their letter/.test(s)), says.slice(-3));

  T.section('the inbox frees');
  reset(); home(true);
  const three = [letter(ovs[0], 0), letter(ovs[1], 0), letter(ovs[2] || ovs[1], 1)];
  T.ok('three letters: the inbox is full', m.applications.length === 3);
  tick(d0 + 1); tick(d0 + 2);
  T.ok('all three run out together, and the inbox is empty', m.applications.length === 0 && three.every(x => !open(x.id)), m.applications.length);

  T.section('an older save');
  reset(); home(true);
  a = letter(ovs[0]); delete a.day; delete a.heard;
  tick(d0 + 7);
  T.ok('a letter with no day is heard the first evening at Haven, not closed', a.heard === d0 + 6 && open(a.id), a.heard);
  T.ok('it says the day it has left, like any other', /They'll wait a day for an answer\./.test(cardText(a.id)), cardText(a.id));
  tick(d0 + 8);
  T.ok('then closes at a refusal\'s cost', !open(a.id) && cost() === refused, cost());

  T.section('dead, gone, or here already');
  reset(); home(true);
  a = letter(ovs[0]);
  const f = (ovs[0].roster || []).find(p => p.id === a.faceId);
  f.alive = false;
  says.length = 0;
  tick(d0 + 1);
  T.ok('dead, with no word of it: the letter stays open as if nothing happened', open(a.id) && a.heard === d0);
  T.ok('the card says nothing new', /They'll wait a day for an answer\./.test(cardText(a.id)), cardText(a.id));
  tick(d0 + 2);
  T.ok('it runs out at the same time', !open(a.id));
  T.ok('at no cost', cost() === c0, cost());
  T.ok('in the same words as any other', says.filter(s => /waited two days for an answer to their letter and heard nothing\. The chance has passed\./.test(s)).length === 1, says.slice(-3));
  T.ok('the probes read it as lapsed', ((G.state.joinLog || []).find(e => e.key === a.logKey) || {}).answer === 'lapsed');
  f.alive = true;

  reset(); home(true);
  a = letter(ovs[1]);
  ovs[1].extinct = true;
  tick(d0 + 1);
  T.ok('their village gone: still open a day after', open(a.id));
  tick(d0 + 2);
  T.ok('their village gone: runs out at no cost', !open(a.id) && cost() === c0, cost());
  ovs[1].extinct = false;

  reset(); home(true);
  a = letter(ovs[0]);
  ovs[0].goneToHaven = Object.assign({}, ovs[0].goneToHaven, { [a.faceId]: 'v_x' });
  says.length = 0;
  tick(d0 + 1);
  T.ok('come to Haven by another road: closed at once, at no cost, saying nothing', !open(a.id) && cost() === c0 && !says.some(s => /letter/.test(s)), says.slice(-2));
  delete ovs[0].goneToHaven[a.faceId];

  T.section('the classic screen');
  const src = K.readSrc('src/js/app.js');
  T.ok('the classic letter row says the wait from the same rule', /data-mship-accept[\s\S]{0,40}/.test(src) && /j\.reasons\.join\(' '\)\}\$\{Game\.fireWaitSays \? ' ' \+ esc\(Game\.fireWaitSays\(a\.heard == null \? null : a\.heard, 'They'\)\)/.test(src));

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
