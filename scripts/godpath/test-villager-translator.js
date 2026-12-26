#!/usr/bin/env node
// The Translator in a villager's hands (2026-12-25), by the bearer's own rule:
// a memory aid, not a shortcut. They pick a tongue up by hearing it spoken
// round them, two hearings for one, and get by in it at the bearer's own 25.
// Then they can stand beside you, and a talk you had no words for opens what a
// few words of your own would have opened, no more. Only at the second depth
// is a tongue they never heard no trouble.
// Usage: node scripts/godpath/test-villager-translator.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('villager-translator');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 12;

(async () => {
  const G = await K.load({ seed });
  const rnd = Math.random, TR = 'translator';
  let s, v, me, helper, stranger, third;
  const said = [], say = G.say; G.say = function (m) { said.push(String(m)); return say.apply(this, arguments); };
  const tongue = (id, native, levels) => { G.getPerson(id).languages = { native, levels: Object.assign({ [native]: 2 }, levels || {}) }; };
  function fresh(o) {
    o = o || {}; G.over = false; G.won = false; G.tbfight = null;
    let z = seed; Math.random = () => (z = (z * 16807) % 2147483647) / 2147483647;
    try { K.newRun(G); } finally { Math.random = rnd; }
    s = G.state.scholar; v = G.state.village; me = G.villagerId;
    [helper, stranger, third] = v.roster.filter(x => x !== me && G.npcAge(x) >= 18);
    v.roster = [me, helper, stranger, third]; v.away = {};
    s.day = 20; s.kcal = 3000; s.abilities = []; s.backgroundAbilities = []; s.languages = { english: 2 }; s.langExposure = {}; G.state.systemArrived = true;
    for (const x of v.roster) if (x !== me) G.npcSetNode(x, 4, 4); G.map.px = 4; G.map.py = 4;
    tongue(helper, 'english', o.speaks); tongue(stranger, 'thai'); tongue(third, 'english');
    v.npcAbilities = { [helper]: o.gift === false ? [] : [TR] }; v.npcGifts = o.deep ? { [helper]: { [TR]: { level: 2, xp: 0 } } } : {}; v.npcGiftDays = {}; v.npcRest = {}; v.npcTongues = {}; v.npcLearned = {}; v.conv = {};
    said.length = 0;
  }
  const xp = id => { const r = ((v.npcGifts || {})[id] || {})[TR]; return r ? r.level + '.' + (r.xp || 0) : '-'; };
  const open = () => { let z = seed; Math.random = () => (z = (z * 16807) % 2147483647) / 2147483647; try { G.startConvo(stranger); } finally { Math.random = rnd; } return v.conv[stranger]; };

  T.section('picking up a tongue');
  fresh(); let days = 0; while (!(G.levelsOf(G.npcLangs(helper)).thai >= 1) && days < 40) { G.tonguesDay(); days++; }
  T.ok('living beside a Thai speaker, they get by in it on the thirteenth day: two hearings a day toward the bearer\'s 25', days === 13, String(days));
  T.ok('they get by, no better, and keep their own', G.levelsOf(G.npcLangs(helper)).thai === 1 && G.levelsOf(G.npcLangs(helper)).english === 2 && G.npcLangs(helper).native === 'english');
  T.ok('you see it happen', said.some(l => /answers .* in Thai/.test(l)), said.slice(-2).join(' | '));
  T.ok('nobody without the gift has picked up a word', !v.npcTongues[third] && !(G.levelsOf(G.npcLangs(third)).thai));
  { fresh(); s.abilities = [{ id: TR, level: 1, xp: 0 }]; s.integration = 0; let n = 0; while (!(s.languages.thai >= 1) && n < 60) { G.langExposureGain(stranger, 'thai', 1); n++; }
    T.ok('the bearer with the same gift needs as many hearings', n === 13, String(n)); }
  fresh(); G.npcSetNode(helper, 1, 1); for (let i = 0; i < 20; i++) G.tonguesDay();
  T.ok('control: living on other ground they hear nothing', !Object.keys(v.npcTongues[helper] || {}).length && !G.levelsOf(G.npcLangs(helper)).thai);
  fresh(); tongue(stranger, 'english', { thai: 1 }); for (let i = 0; i < 20; i++) G.tonguesDay();
  T.ok('control: somebody who only gets by in it is no teacher', !(G.levelsOf(G.npcLangs(helper)).thai));

  T.section('a talk you have no words for');
  fresh({ gift: false, speaks: { thai: 1 } }); let c = open();
  T.ok('control: without the gift it is gestures', c.thread === 'nonverbal' && G.commLevel(stranger).level === 'none');
  fresh(); c = open();
  T.ok('control: with it, and a tongue they have never heard, it is still gestures', c.thread === 'nonverbal' && xp(helper) === '-', c.thread);
  fresh({ speaks: { thai: 1 } }); const lvl = G.commLevel(stranger); c = open();
  T.ok('once they get by in it, the talk goes ahead', c.thread !== 'nonverbal' && !c.wasNonverbal && c.bridge === helper, c.thread);
  T.ok('...as if you had a few words yourself, no better', lvl.level === 'partial' && lvl.mult === 0.5 && lvl.via === helper, JSON.stringify(lvl));
  T.ok('you see who is doing it', said.some(l => l.startsWith(G.displayName(helper)) && /stands between you/.test(l)), said.join(' | ').slice(0, 300));
  T.ok('it taught them', xp(helper) === '1.1', xp(helper));
  { const withThem = G.convoUI(stranger).choices.map(x => x.id).sort().join(); G.npcSetNode(helper, 1, 1);
    T.ok('they stay with it until the talk is done', G.commLevel(stranger).via === helper);
    fresh({ gift: false }); s.languages = { english: 2, thai: 1 }; open(); const mine = G.convoUI(stranger).choices.map(x => x.id).sort().join();
    T.ok('the same choices the bearer\'s own few words open', withThem === mine && mine.length > 0, withThem + ' / ' + mine); }
  T.ok('control: a talk you had the words for teaches nobody', (() => { fresh({ speaks: { thai: 1 } }); s.languages = { english: 2, thai: 1 }; open(); return xp(helper) === '-' && !v.conv[stranger].bridge; })());
  fresh({ speaks: { thai: 1 } }); G.npcSetNode(helper, 1, 1);
  T.ok('control: they have to be here', G.commLevel(stranger).level === 'none');
  fresh({ speaks: { thai: 1 } }); tongue(helper, 'german', { thai: 1 });
  T.ok('control: and you have to be able to talk to them', G.commLevel(stranger).level === 'none');
  fresh({ speaks: { thai: 1 } }); G.vpOf(helper).dead = true;
  T.ok('control: the dead carry nothing', G.commLevel(stranger).level === 'none');

  T.section('deeper on');
  fresh({ deep: true }); T.ok('a tongue they never heard is no trouble', G.commLevel(stranger).via === helper);
  fresh({ gift: false }); v.npcAbilities[stranger] = [TR]; T.ok('at first the stranger\'s own gift does not hand them your tongue', G.commLevel(stranger).level === 'none');
  v.npcGifts = { [stranger]: { [TR]: { level: 2, xp: 0 } } }; c = open();
  T.ok('...deeper on it does, and you are told so', c.bridge === stranger && said.some(l => /answers you before you've finished/.test(l)));
  T.ok('that depth is one they can feel', G.giftDepthGives(TR, 2, helper) && !G.giftDepthGives(TR, 2, 'player'));
  T.ok('the game marks it as something they use', G.villagerAbilityUsable(TR) === 'cast' && !G.villagerGiftEmpty(TR));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
