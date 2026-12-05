// test-courtbuttons-a.js — proof for the mis-buttoned national courts fix
// (arm sim-courtbuttons-a, run fleshout-20261205T0415Z). Correctness fix,
// no corpus: the defect is deterministic UI<->engine mismatch.
//
// Method (honest): app.js is DOM-only and cannot be eval'd in Node, so the
// card builder nationalCourtCardHtml is extracted verbatim from app.js
// source (between its function marker and the shared-section marker) and
// eval'd with stub esc/Game name+rate lookups. Its rendered buttons are
// parsed (data-national + label), then each button is "clicked" by calling
// the REAL engine answerNationalChoice(how) — exactly what the app.js
// click handler does (asserted in source below) — on a staged miniature
// of that shape. Every button must land its own named effect, never an
// else-fallback (pre-fix, swear at the Iron Court silently RELEASED).
'use strict';
const path = require('path');
const fs = require('fs');
const assert = require('assert');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness'));
let pass = 0;
function ok(n, f) { f(); pass++; console.log('ok ' + pass + ' - ' + n); }
async function aok(n, f) { await f(); pass++; console.log('ok ' + pass + ' - ' + n); }

const appSrc = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'app.js'), 'utf8');

ok('source: render calls shape-branched helper, no pn.led branch left', () => {
  assert.ok(appSrc.includes('html += nationalCourtCardHtml(Game.state.pendingNational);'));
  assert.ok(!appSrc.includes('if (pn.led)'), 'led-only branch still present');
});
ok('source: click handler dispatches data-national to answerNationalChoice', () => {
  assert.ok(appSrc.includes("document.querySelectorAll('[data-national]')"));
  assert.ok(appSrc.includes('Game.answerNationalChoice(b.dataset.national)'));
});

// Extract + eval the card builder exactly as shipped.
function extractCardFn() {
  const start = appSrc.indexOf('  function nationalCourtCardHtml(pn) {');
  const end = appSrc.indexOf('  // ---------- shared ----------', start);
  assert.ok(start >= 0 && end > start, 'helper markers found');
  const src = appSrc.slice(start, end);
  const esc = s => String(s).replace(/</g, '&lt;');
  const Game = {
    _ovName: id => ({ a: 'Ashford', b: 'Stonebridge', c: 'Emberhold', prim: 'Kestrel' }[id] || id),
    _leaguePoolRate: () => 2500, // counter-terms rate: label must follow engine
  };
  return new Function('esc', 'Game', src + '\nreturn nationalCourtCardHtml;')(esc, Game);
}
const card = extractCardFn();
function buttons(html) {
  const out = [];
  const re = /data-national="([^"]+)">([^<]+)<\/button>/g;
  let m; while ((m = re.exec(html))) out.push({ how: m[1], label: m[2] });
  return out;
}
const PN = {
  lead:     { led: true,  primary: 'haven', shape: 'lead',     villages: ['haven', 'a', 'b', 'c'], day: 100 },
  conquest: { led: true,  primary: 'haven', shape: 'conquest', villages: ['haven', 'a', 'b', 'c'], day: 100 },
  belong:   { led: false, primary: 'prim',  shape: 'belong',   villages: ['prim', 'haven'], day: 100 },
  covenant: { led: false, primary: null,    shape: 'covenant', villages: ['haven', 'a', 'b', 'c'], day: 100 },
  trade:    { led: false, primary: null,    shape: 'trade',    villages: ['haven', 'a', 'b', 'c'], day: 100 },
};
const WANT = {
  lead: ['feast', 'host', 'cold', 'refuse'],
  conquest: ['yoke', 'mercy', 'release', 'refuse'],
  belong: ['swear', 'serve', 'walk', 'refuse'],
  covenant: ['pact', 'pool', 'walk', 'refuse'],
  trade: ['sign', 'bargain', 'walk', 'refuse'],
};
for (const shape of Object.keys(WANT)) {
  ok('render ' + shape + ': own priced answers + refuse, labels name terms', () => {
    const html = card(PN[shape]);
    const bs = buttons(html);
    assert.deepStrictEqual(bs.map(b => b.how), WANT[shape]);
    for (const b of bs) assert.ok(/\d|permanent|dissolves|mutual|breaks|waits/.test(b.label),
      shape + '/' + b.how + ' label names no cost/terms: ' + b.label);
    console.log('    ' + shape + ': ' + bs.map(b => '[' + b.how + '] ' + b.label).join('  '));
  });
}
ok('lead buttons unchanged (exact pre-fix labels/order, refuse appended)', () => {
  assert.deepStrictEqual(buttons(card(PN.lead)).map(b => b.label), [
    '🍲 Feast the realm (5,000 kcal)',
    '🏕️ Host the court (7 days)',
    '⚖️ Cold ink (tribute +10%)',
    '🚶 Refuse the scale (permanent)',
  ]);
});
ok('covenant pool label follows engine rate (2,500 counter terms)', () => {
  assert.ok(card(PN.covenant).includes('pours 2,500 kcal'));
});
ok('legacy pendingNational without shape maps led->lead, non-led->belong', () => {
  assert.deepStrictEqual(buttons(card({ led: true, villages: ['haven', 'a'] })).map(b => b.how), WANT.lead);
  assert.deepStrictEqual(buttons(card({ led: false, primary: 'prim', villages: [] })).map(b => b.how), WANT.belong);
});
ok('unknown shape offers refuse only (never a mislabeled button)', () => {
  assert.deepStrictEqual(buttons(card({ led: false, shape: 'mystery', villages: [] })).map(b => b.how), ['refuse']);
});

// ---- click every rendered button against the real engine ----
function stageMiniature(Game, shape) {
  const st = Game.state;
  st.scholar.day = 100;
  st.networkLive = true; st.networkLiveDay = 30;
  st.nationalLive = false; st.nationalDay = null; st.nationalShape = null; st.nationalPrimary = null;
  st.scaleRefused = false; st.scaleRefusedDay = null; st.scaleRefusedShape = null;
  st._natDefer = {}; st.leaguePoolKcal = 0;
  st.village.pantry = [{ name: 'proof stores', kcalEach: 100000, units: 1, spoilDay: 9999 }];
  try { const m = Game.mshipState(); delete m.loaned; } catch (e) {}
  const links = Game.hierarchyState(); links.length = 0;
  const ovs = st.otherVillages.slice(0, 3);
  assert.strictEqual(ovs.length, 3, 'need 3 other villages');
  ovs.forEach(ov => { ov.pantryKcal = 50000; ov.opinion = 0; });
  const base = { arrears: 0, history: [], status: 'active', day: 60, pendingDemand: null };
  if (shape === 'lead' || shape === 'conquest') {
    ovs.forEach((ov, i) => links.push(Object.assign({}, base, {
      id: 'proof' + i, primary: 'haven', subordinate: ov.id,
      trust: shape === 'conquest' ? 15 : 50,
      tributeKcalPerWeek: shape === 'conquest' ? 7000 : 4000,
      conquered: shape === 'conquest',
    })));
    st.pendingNational = { led: true, primary: 'haven', shape, villages: ['haven'].concat(ovs.map(o => o.id)), day: 100 };
  } else if (shape === 'belong') {
    links.push(Object.assign({}, base, {
      id: 'proof0', primary: ovs[0].id, subordinate: 'haven', trust: 50, tributeKcalPerWeek: 4000,
    }));
    st.pendingNational = { led: false, primary: ovs[0].id, shape, villages: [ovs[0].id, 'haven'], day: 100 };
  } else {
    ovs.forEach((ov, i) => links.push(Object.assign({}, base, {
      id: 'proof' + i, kind: shape, a: 'haven', b: ov.id, trust: 50, poolKcalPerWeek: 2000,
    })));
    st.pendingNational = { led: false, primary: null, shape, villages: ['haven'].concat(ovs.map(o => o.id)), day: 100 };
  }
  return links;
}
// Expected engine outcome per button: return value + the named effect that
// proves this branch (not an else-fallback) ran.
const EXPECT = {
  lead: {
    feast:  (G, l, r) => r === true && G.state.nationalLive && l.every(x => x.trust === 60),
    host:   (G, l, r) => r === true && G.state.nationalLive && l.every(x => x.trust >= 53),
    cold:   (G, l, r) => r === true && G.state.nationalLive && l.every(x => x.tributeKcalPerWeek === 4400 && x.trust === 38),
    refuse: (G, l, r) => r === 'refused' && G.state.scaleRefused && !G.state.nationalLive,
  },
  conquest: {
    yoke:    (G, l, r) => r === true && G.state.nationalLive && l.every(x => x.tributeKcalPerWeek === 7700 && x.conquered),
    mercy:   (G, l, r) => r === true && G.state.nationalLive && l.every(x => x.tributeKcalPerWeek === 4000 && !x.conquered && x.trust === 23),
    release: (G, l, r) => r === 'released' && !G.state.nationalLive && l.every(x => x.status !== 'active'),
    refuse:  (G, l, r) => r === 'refused' && G.state.scaleRefused && l.every(x => x.status === 'active'),
  },
  belong: {
    swear:  (G, l, r) => r === true && G.state.nationalLive && l[0].trust === 62,
    serve:  (G, l, r) => r === true && G.state.nationalLive && l[0].trust > 50,
    walk:   (G, l, r) => r === 'walked' && G.state.scaleRefused && l[0].status !== 'active',
    refuse: (G, l, r) => r === 'refused' && G.state.scaleRefused && l[0].status === 'active',
  },
  covenant: {
    pact:   (G, l, r) => r === true && G.state.nationalLive && l.every(x => x.warOath && x.trust === 58) && !(G.state.leaguePoolKcal > 0),
    pool:   (G, l, r) => r === true && G.state.nationalLive && l.every(x => x.warOath && x.trust === 56) && G.state.leaguePoolKcal > 0,
    walk:   (G, l, r) => r === 'deferred' && G.state._natDefer.covenant === 114 && !G.state.scaleRefused,
    refuse: (G, l, r) => r === 'refused' && G.state.scaleRefused,
  },
  trade: {
    sign:    (G, l, r) => r === true && G.state.nationalLive && l.every(x => x.chartered && x.tariffRate === 1000 && x.trust === 56),
    bargain: (G, l, r) => r === true && G.state.nationalLive && l.every(x => x.chartered && x.trust < 50),
    walk:    (G, l, r) => r === 'deferred' && G.state._natDefer.trade === 114 && !G.state.scaleRefused,
    refuse:  (G, l, r) => r === 'refused' && G.state.scaleRefused,
  },
};
(async () => {
  const { Game } = await loadGame({ seed: 150421, mode: 'courtbuttons-proof', fullTelemetry: false });
  await setupGame(Game);
  for (const shape of Object.keys(WANT)) {
    for (const how of WANT[shape]) {
      await aok('click ' + shape + '/' + how + ' lands its named effect', async () => {
        const links = stageMiniature(Game, shape);
        let ret;
        await quietLog(async () => { ret = Game.answerNationalChoice(how); });
        assert.strictEqual(Game.state.pendingNational, null, 'beat resolved, not left pending');
        assert.ok(EXPECT[shape][how](Game, links, ret),
          shape + '/' + how + ' ret=' + ret + ' national=' + !!Game.state.nationalLive +
          ' links=' + JSON.stringify(links.map(x => ({ s: x.status, t: x.trust, trib: x.tributeKcalPerWeek, tariff: x.tariffRate }))));
      });
    }
  }
  console.log('PASS ' + pass + '/' + pass);
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
