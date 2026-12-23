#!/usr/bin/env node
// census-journey-succession-r333-smiling-closers-20261205.js
// Q2 census (prereg evidence/2026-12-05/journey-succession-r333-prereg.md):
// count want-close warm closers in sittings where grief is live (binding),
// with the r306 smiling pools + farewell stack as guards.
//   Smiling closers = warm mood-goodbye pool ("Come back anytime" /
//   "This was good", convo-mood.js convoMoodGoodbye warm band) + plain
//   mood-goodbye pool ("See you around" / "Take care out there" /
//   "Same time tomorrow", friendly/neutral band) + close-tier shorthand
//   exact '"Good talk."' (conversation.js endConvo exit pool).
//   The want-close variant '"Good talk. I feel like I know you a little
//   better now."' (convo-wants.js curious closeLine, engaged) is the
//   BINDING count this run (r306 filed blank 2, descriptive there).
//   Warm/plain/shorthand pools are GUARDS: r306 grief gate + r308
//   one-goodbye + r316 same-want arbitration should hold them at 0
//   in grief-live sittings; double-goodbye is the r308/r316 guard.
// Grief-live sitting (prereg: fresh person death <=3d OR speaker
// npcMood grieving), read off the panel artifacts by ABSOLUTE sitting
// day (transcript header) — filename dplus is relative to different
// anchors per probe type (stranger-probe d+3 can be day 11, long
// before the bearer death), so dplus alone must never classify:
//   - WIT sittings: staged 0-1d after a witnessed person death by
//     construction (driver WIT-SIT window).
//   - sitting day within 0..3d after rec.death.day (first bearer
//     death) or any chainDeaths detectedDay.
//   - proxy: transcript serves a mourning line (named-dead shapes) —
//     the mourning block only fires while village grief > 0, which is
//     exactly npcMood 'grieving' (game.js npcMood). Labeled proxy.
// Usage: PREFIX=r333 EVID_DATE=2026-12-05 node scripts/census-...js 118101 ...
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const EVID = path.join(ROOT, 'evidence', process.env.EVID_DATE || '2026-12-12');
const PREFIX = process.env.PREFIX || 'r368';
const seeds = process.argv.slice(2);
if (!seeds.length) { console.error('usage: node census...js <seed...>'); process.exit(2); }

const WARM = ["They're smiling as you go. \"Come back anytime.\"", '"This was good." They mean it.'];
const PLAIN = ['"See you around."', '"Take care out there."', '"Same time tomorrow, maybe."'];
const SHORTHAND = ['"Good talk."'];
const WANTCLOSE = ['"Good talk. I feel like I know you a little better now."'];
// Mourning-serving shapes (named dead): conservative patterns.
const MOURN = [
  /Since [A-Z][\w'-]* died/,
  /fire feels smaller without/,
  /We bury, we grieve/,
  /last thing [A-Z][\w'-]* said to me/,
  /expecting to see [A-Z][\w'-]* at the fire/,
];
const FAREWELL = [
  /"Oh — okay\. Later, then\."/, /"Sure\. I'll be around\."/, /"Right\. Go on, then\."/,
  /Come back anytime/, /This was good/, /See you around/, /Same time tomorrow/,
  /Take care out there/, /"Good talk/, /"Later\."/, /Don't be a stranger/,
  /See you at the fire/, /Take care of yourself/, /Thanks for\.\.\. you know/,
  /They nod, already turning away/, /"Right\. Well\."/,
];

// r341: speak_back English coaching pools (conversation.js convoSpeakBack
// level/mid/low reacts) — quoted English served by the NPC. The attempt
// phrase itself (their tongue) and the framed one-English gag ("Okay?")
// are NOT in this pool.
const SPEAKBACK_EN = ['"WAIT. Say that again!"', 'You SOUND like my grandmother',
  '"You said that BEAUTIFULLY.', '"Hm. Almost."', '"No, no \u2014 like this."',
  '"You meant."', 'Say it like you mean it.', '"Good try! Again',
  // r368: elder-branch quoted English missed by r341 pool (Tomiris r356)
  '"...What?"'];
let tot = { sittings: 0, griefLive: 0, warm: 0, plain: 0, shorthand: 0, wantclose: 0,
            griefWarm: 0, griefPlain: 0, griefShorthand: 0, griefWantclose: 0,
            griefSittingsWithSmiling: 0, griefSittingsWithWantclose: 0, doubleGoodbye: 0, griefDouble: 0,
            nvSittings: 0, nvEnglishCloserSittings: 0, nvSpeakPicks: 0, nvSpeakEnglishSittings: 0, nvSpeakEnglishLines: 0, nvWarm: 0, nvPlain: 0, nvWantclose: 0, nvLeftexit: 0,
            engineGriefLive: 0, engineGriefWantcloseSittings: 0, engineGriefSmilingSittings: 0 };
const rows = [];
for (const seed of seeds) {
  const recF = path.join(EVID, `journey-succession-${PREFIX}-${seed}.stdout.json`);
  const rec = fs.existsSync(recF) ? JSON.parse(fs.readFileSync(recF, 'utf8')) : {};
  const chainDays = (rec.chainDeaths || []).map(c => c.detectedDay).filter(d => d != null);
  const deathDays = chainDays.concat(rec.death && rec.death.day != null ? [rec.death.day] : []);
  const reads = rec.convoReads || [];
  const files = fs.readdirSync(EVID)
    .filter(f => f.startsWith(`journey-succession-${PREFIX}-transcript-${seed}-`) && f.endsWith('.txt'))
    .sort();
  for (const f of files) {
    const text = fs.readFileSync(path.join(EVID, f), 'utf8');
    const m = f.match(/-dplus(\d+)-(WIT-)?(.+)\.txt$/);
    const dplus = m ? parseInt(m[1], 10) : null;
    const wit = !!(m && m[2]);
    const speaker = m ? m[3] : '?';
    const head = text.split('\n')[0] || '';
    const dayM = head.match(/ on d(\d+)/);
    const day = dayM ? parseInt(dayM[1], 10) : null;
    const reasons = [];
    if (wit) reasons.push('WIT-fresh-death');
    if (day != null && deathDays.some(cd => day - cd >= 0 && day - cd <= 3)) reasons.push('<=3d-after-person-death');
    const mournServed = MOURN.some(rx => rx.test(text));
    if (mournServed) reasons.push('mourning-served(proxy:grief>0)');
    const griefLive = reasons.length > 0;
    const count = (pool) => pool.reduce((n, s) => n + text.split(s).length - 1, 0);
    const warm = count(WARM), plain = count(PLAIN), shorthand = count(SHORTHAND), wantclose = count(WANTCLOSE);
    // r333: NV sitting = engine comm=none in header; English closers =
    // quoted-English farewell pools (warm/plain/shorthand/want-close +
    // leftexit). Gesture exits (nvEndLine) are unquoted narration.
    const nv = /\[comm=none /.test(head);
    const leftexit = count(['"Oh — okay. Later, then."', '"Sure. I\'ll be around."', '"Right. Go on, then."',
      // r368: goon closer pool line served in NV sitting (Tomiris r356)
      '"Alright. Catch you later."']);
    const engGl = /griefLive=true/.test(head);
    // Double-goodbye: >=2 farewell lines among the last 4 NPC lines.
    const npcLines = text.split('\n').filter(l => l.startsWith('NPC:'));
    const tail = npcLines.slice(-4);
    const fareN = tail.filter(l => FAREWELL.some(rx => rx.test(l))).length;
    const dbl = fareN >= 2;
    tot.sittings++;
    tot.warm += warm; tot.plain += plain; tot.shorthand += shorthand; tot.wantclose += wantclose;
    if (dbl) tot.doubleGoodbye++;
    if (griefLive) {
      tot.griefLive++;
      tot.griefWarm += warm; tot.griefPlain += plain;
      tot.griefShorthand += shorthand; tot.griefWantclose += wantclose;
      if (warm + plain + shorthand > 0) tot.griefSittingsWithSmiling++;
      if (wantclose > 0) tot.griefSittingsWithWantclose++;
      if (dbl) tot.griefDouble++;
    }
    const speakPicks = text.split('[speak_back]').length - 1;
    const speakEn = count(SPEAKBACK_EN);
    if (nv) { tot.nvSpeakPicks += speakPicks; tot.nvSpeakEnglishLines += speakEn;
      if (speakEn > 0) tot.nvSpeakEnglishSittings++; }
    if (nv) { tot.nvSittings++; tot.nvWarm += warm; tot.nvPlain += plain; tot.nvWantclose += wantclose; tot.nvLeftexit += leftexit;
      if (warm + plain + shorthand + wantclose + leftexit > 0) tot.nvEnglishCloserSittings++; }
    if (engGl) { tot.engineGriefLive++;
      if (wantclose > 0) tot.engineGriefWantcloseSittings++;
      if (warm + plain + shorthand > 0) tot.engineGriefSmilingSittings++; }
    if (warm + plain + shorthand + wantclose > 0 || griefLive || nv) {
      rows.push({ seed, file: f, dplus, wit, speaker, day, griefLive, reasons: reasons.join('+') || '-',
                  warm, plain, shorthand, wantclose, fareTail: fareN, nv, leftexit, engGl, speakPicks, speakEn });
    }
  }
}
for (const r of rows) {
  console.log(`${r.seed} d+${r.dplus}${r.wit ? ' WIT' : ''} ${r.speaker} day=${r.day} grief=${r.griefLive ? r.reasons : 'no'} warm=${r.warm} plain=${r.plain} shorthand=${r.shorthand} wantclose=${r.wantclose} fareTail=${r.fareTail}${r.nv ? ' NV leftexit=' + r.leftexit + ' speakPicks=' + r.speakPicks + ' speakEn=' + r.speakEn : ''}${r.engGl ? ' engineGrief' : ''}`);
}
console.log('\nTOTALS ' + JSON.stringify(tot, null, 1));
console.log(`Q2 BAR r341: NV speak_back English-coaching sittings = ${tot.nvSpeakEnglishSittings} (lines ${tot.nvSpeakEnglishLines}) of ${tot.nvSpeakPicks} NV speak_back picks in ${tot.nvSittings} NV sittings (reproduced iff >=2 sittings; insufficient-data iff NV speak_back picks <3)`);
console.log(`Q2 BAR: NV English-closer sittings = ${tot.nvEnglishCloserSittings} of ${tot.nvSittings} NV sittings (reproduced iff >=2; insufficient-data iff NV sittings <3)`);
console.log(`ENGINE-GRIEF (header read): griefLive sittings=${tot.engineGriefLive} wantclose=${tot.engineGriefWantcloseSittings} smiling=${tot.engineGriefSmilingSittings} (r322 fix guard, expect 0/0)`);
console.log(`GUARDS: grief smiling-pool sittings = ${tot.griefSittingsWithSmiling} (r306 gate, expect 0); double-goodbye sittings = ${tot.doubleGoodbye} (r308/r316, grief-live ${tot.griefDouble})`);
