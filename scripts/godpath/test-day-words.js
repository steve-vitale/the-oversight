'use strict';
// "day-part" is the game's own unit; a player hears the time instead (lead
// 2026-12-24, after "Trade a day-part" on the play-loop trader card). Real
// engine calls for the lines that run in node; a source sweep for the rest
// (playloop.js is not loaded in node). The sweep fails on any "day-part"
// in player-facing code outside a short reviewed list of classic-only sites.
const K = require('./lib'), T = K.reporter('day words');
const fs = require('fs'), path = require('path');
(async () => {
  const G = await K.load({ seed: 20261229, narration: true });
  K.newRun(G);
  const said = [];
  const realSay = G.say;
  G.say = function (m) { said.push(String(m)); return realSay.apply(this, arguments); };
  const since = (n) => said.slice(n).join(' | ');

  T.ok('partWords: one day-part is "about six hours"', G.partWords(1) === 'about six hours', G.partWords(1));
  T.ok('partWords: two are "most of the day"', G.partWords(2) === 'most of the day', G.partWords(2));

  // The river trader: the offer and the deal.
  let n = said.length;
  G.evRiverTrader({});
  const offer = since(n);
  T.ok('the trader\'s offer says the time, not a day-part', /Trading takes about six hours\./.test(offer) && !/day-part/.test(offer), offer);
  n = said.length;
  try { G.tradeRiverTrader('salt'); } catch (e) { console.warn('[test] trade', e); }
  const deal = since(n);
  T.ok('a deal struck says "about six hours of haggling"', /about six hours of haggling/.test(deal) && !/day-part/.test(deal), deal);

  // The fan package.
  n = said.length;
  G.evFanPackage({});
  const pkg = since(n);
  T.ok('the package says opening it takes about six hours', /Opening it takes about six hours/.test(pkg) && !/day-part/.test(pkg), pkg);

  // The quiet woods: the ask, then the work.
  n = said.length;
  G.evQuietWoods({});
  const ask = since(n);
  T.ok('the quiet woods says tracking costs about six hours', /tracking them costs about six hours/.test(ask) && !/day-part/.test(ask), ask);

  // The System's trial: the offer and the choice.
  n = said.length;
  G.evTrialOffer({});
  const trial = since(n);
  T.ok('the trial offer says the time', /Each trial takes about six hours/.test(trial) && !/day-part/.test(trial), trial);
  const tc = G.state.scholar.trialOffer;
  n = said.length;
  if (tc && tc.options && tc.options[0]) G.chooseTrialOption(tc.options[0].id);
  const chose = since(n);
  T.ok('the trial taken says "About six hours, gone to the trial"', /About six hours, gone to the trial/.test(chose), chose);

  // Herbal remedy's level 2: the easing in hours (5 day-parts, not 3).
  const herb = G.abilityLevelBonus('herbal_remedy', 2) || '';
  T.ok('herbal remedy L2 says about 30 hours, not 18', /about 30 hours, not 18/.test(herb), herb);

  // Landmarks: the search, the spring and the tower say their time.
  const lm = (G.ensureLandmarks() || []);
  const labels = [];
  for (const kind of ['wreck', 'spring', 'watchtower']) {
    const p = lm.find(q => q.kind === kind);
    if (!p) continue;
    const d0 = p.discoveredDay; p.discoveredDay = p.discoveredDay || 1;
    for (const c of G.landmarkChoices(p.id)) labels.push(c.label);
    p.discoveredDay = d0;
  }
  const lmWork = labels.filter(l => /^(🔎 Search|💧 Clear|🗼 Climb)/.test(l));
  T.ok('landmark work says "(about six hours)"', lmWork.length > 0 && lmWork.every(l => /\(about six hours\)$/.test(l)), labels);

  // The sweep. A shown site reads "day-part" only through timeWords now.
  // REVIEWED: classic-only screens (no play-loop caller) and docs.
  const REVIEWED = [
    ['src/js/betrayal.js', 'exileSelfActions', 'classic only: app.js renders it'],
    ['src/js/wayfarers.js', 'wayfarerChoices', 'classic only: the classic Haven panel'],
    ['src/js/wayfarers.js', 'wayfarerChoose', 'classic only: the classic Haven panel'],
    ['src/js/game.js', 'TICKS_PER_PART', 'a code comment on the constant'],
  ];
  // Data: keys starting with "_" are a file's own notes. events.json's
  // descriptions are not read in play: each event's handler says its own
  // lines (challengeOptions.js evChallenge reads one only for a beat event,
  // and none of these has a beat).
  const dataNote = (rel, keyPath, root) => keyPath.some(k => /^_/.test(String(k)))
    || (rel === 'src/data/events.json' && keyPath[0] === 'events' && keyPath[2] === 'description' && !(root.events[keyPath[1]] || {}).beat);
  const hits = [];
  const walk = (d) => {
    for (const f of fs.readdirSync(d)) {
      const p = path.join(d, f);
      if (fs.statSync(p).isDirectory()) { walk(p); continue; }
      if (!/\.(js|json)$/.test(f)) continue;
      const rel = path.relative(K.ROOT, p).replace(/\\/g, '/');
      if (/\.json$/.test(f)) {
        const root = JSON.parse(fs.readFileSync(p, 'utf8'));
        const each = (o, kp) => {
          if (typeof o === 'string') { if (/day[- ]part/i.test(o) && !dataNote(rel, kp, root)) hits.push(rel + ' ' + kp.join('.') + ' ' + o.slice(0, 90)); }
          else if (o && typeof o === 'object') for (const k of Object.keys(o)) each(o[k], kp.concat([Array.isArray(o) ? Number(k) : k]));
        };
        each(root, []);
        continue;
      }
      const L = fs.readFileSync(p, 'utf8').split(/\r?\n/);
      L.forEach((line, i) => {
        if (!/day[- ]part/i.test(line)) return;
        const code = line.replace(/\/\/.*$/, '');
        if (/^\s*(\/\/|\*)/.test(line) || !/day[- ]part/i.test(code)) return; // a comment
        // which reviewed function, if any, holds it
        let fn = '';
        for (let j = i; j >= 0; j--) { const m = L[j].match(/^\s{2,8}(?:async\s+)?([A-Za-z_]\w*)\s*\([^)]*\)\s*\{\s*$/); if (m && !/^(if|for|while|switch|catch)$/.test(m[1])) { fn = m[1]; break; } }
        const ok = REVIEWED.some(([file, key]) => file === rel && (fn === key || line.indexOf(key) >= 0));
        if (!ok) hits.push(rel + ':' + (i + 1) + ' ' + line.trim().slice(0, 90));
      });
    }
  };
  walk(path.join(K.ROOT, 'src', 'js'));
  walk(path.join(K.ROOT, 'src', 'data'));
  T.ok('no player-facing "day-part" or "day part" outside the reviewed classic sites', !hits.length, hits.join('\n'));
  // "day part" as a period reads "part of the day" (lead 2026-12-24): the
  // Blood Price cap, Field Medicine, Time Skip, the tent and the hand drill.
  const aa = K.readSrc('src/js/abilityActions.js'), gs = K.readSrc('src/js/game.js');
  T.ok('Blood Price says "Twice each part of the day"', /Your body eats itself\. Twice each part of the day\./.test(gs) && /'Used twice this part of the day\.'/.test(aa));
  const drill = (K.readJSON ? K.readJSON('src/data/items.json') : JSON.parse(K.readSrc('src/data/items.json'))).find(i => i.id === 'hand_drill');
  T.ok('the hand drill says its real time (32 to 48 ticks, a couple of hours)', drill && /a couple of hours/.test(drill.baseEffect || '') && G.timeWords(32) === 'a couple of hours' && G.timeWords(48) === 'a couple of hours', drill && drill.baseEffect);
  // The hierarchy counter-offer no longer borrows the Table's announcement.
  const hi = K.readSrc('src/js/hierarchy.js');
  T.ok('a counter-offer says "The terms are laid out", not "The table is set"', !/The table is set/.test(hi) && (hi.match(/The terms are laid out — accept their terms, sweeten the offer, or walk away\./g) || []).length === 2);
  // The play-loop trader card and the quiet woods hint (playloop.js, read from source).
  const pl = K.readSrc('src/js/playloop.js');
  T.ok('the play-loop trader card says "Trade for" its time', /<span>Trade for \$\{g\.timeWords\(128\)\}<\/span>/.test(pl));
  T.ok('the quiet woods hint is built from timeWords', /get 'Investigate the quiet woods'\(\) \{ const w = G\(\)\.timeWords\(128\);/.test(pl));
  G.say = realSay;
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
