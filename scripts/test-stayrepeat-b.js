// test-stayrepeat-b.js — staged proof + probe for arm
// sim-stayrepeat-b (prereg evidence/2026-12-05/sim-stayrepeat-b-
// prereg.md §§4-6). Encounter-gear fixture: geared party
// (hatchet+hide lead, tier-3 phase_blade ally, ordinary third) vs
// wave-4 herald/audit, expedition — average geared party at wave-4
// contact, never fresh un-geared solo (Steve 2026-11-13). Wound
// dial = entry health. Observable effects: consecutive stays by
// the same speaker get different clauses/tails with rotation on
// (identical line every time with STAYREPEAT=0 on same staging),
// tier pools respected light/hurt/heavy, STAYREPEAT=0 exact
// current stayseverity line, broad/STAYVOICE=0/STAYSEVERITY=0
// exact current lines, FLEESTAY unset byte-identity, RNG draws
// identical on/off, staged probe >=40 fires repetition metrics.
// Run: node scripts/test-stayrepeat-b.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { tierOf, overclaims } = require('./analyze-stayseverity-b');
const { repetitionMetrics, parseLine } = require('./analyze-stayrepeat-b');

let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };

const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'fieldFights.js'), 'utf8');
ok(/STAYREPEAT/.test(src) && /stayRepeatOn/.test(src), 'STAYREPEAT gate present');
ok(/process\.env\.STAYREPEAT === '0'/.test(src), 'STAYREPEAT=0 opt-out exact');
ok(/stayRepeatOn = staySeverityOn &&/.test(src), 'rotation inside narrow+stayvoice+severity only');
ok(/_stayRepeatVoice/.test(src), 'per-village rotation memory present');
ok(/r >= 0\.80 \? 'light' : r >= 0\.40 \? 'hurt' : 'heavy'/.test(src),
  'frozen tier thresholds unchanged');
const drv = fs.readFileSync(path.join(__dirname, 'stayrepeat-field-driver-b.js'), 'utf8');
eq((drv.match(/voice: rec\.fleeStay\.voice/g) || []).length, 2,
  'driver recorder copies voice record on both ledgers');
ok(/STAYREPEAT-B STOP: FLEESTAY=narrow required on BOTH legs/.test(drv), 'driver narrow refusal');
ok(/MODE=before requires STAYREPEAT=0/.test(drv) && /MODE=after requires STAYREPEAT UNSET/.test(drv),
  'driver STAYREPEAT leg refusals');
ok(/STAYVOICE must be UNSET both legs/.test(drv) &&
   /STAYSEVERITY must be UNSET both legs/.test(drv), 'driver STAYVOICE/STAYSEVERITY unset refusals');

execFileSync(process.execPath, [path.join(__dirname, 'analyze-stayrepeat-b.js'), '--selftest'],
  { stdio: 'pipe' });
n++;

let refused = false;
try {
  execFileSync(process.execPath, [path.join(__dirname, 'stayrepeat-field-driver-b.js')],
    { stdio: 'pipe', env: { PATH: process.env.PATH } });
} catch (e) {
  refused = e.status === 2 && /STAYREPEAT-B STOP/.test(String(e.stderr));
}
ok(refused, 'driver refuses without substrate env (exit 2, STAYREPEAT-B STOP)');

const OLD_RE = /looks at .+, at the gear in their hands, and shakes their head\. "No\. We are winning this\. We stay\." \(Stay decision\)$/;

(async function () {
  process.env.FIGHTALLY2 = '1';
  process.env.TIERSTRIKE = '1';
  process.env.PARTYSTART = '1';
  delete process.env.LEADSHIELD;
  delete process.env.REALARMOR;
  delete process.env.FLEEGUARD;
  delete process.env.FLEESTAY;
  delete process.env.STAYVOICE;
  delete process.env.STAYSEVERITY;
  delete process.env.STAYREPEAT;
  delete process.env.CORPSEGEAR;
  const { loadGame, setupGame, quietLog, mulberry32 } = require('./sim-harness');
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'stayrepeat-b-unit' });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join('; ')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const v = Game.state.village;
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 3, 'need lead + armed ally + third');
  const [lead, ally, third] = roster;
  const herald = (Game.data.monsters || []).find(m => m.id === 'herald');
  const audit = (Game.data.monsters || []).find(m => m.id === 'audit');
  ok(herald && (herald.wave | 0) >= 4, 'wave-4 def staged (herald)');

  function stage(opts) {
    opts = opts || {};
    const sch = Game.state.scholar;
    sch.equipped = { melee: { itemId: 'starfall_lance', name: 'Starfall lance' },
      ranged: { itemId: 'crude_bow', name: 'Crude bow' } };
    sch.day = opts.day != null ? opts.day : 60;
    const kit = (id, weapon, armor) => {
      const p = Game.getPerson(id);
      p.items = [{ itemId: weapon, units: 1 }, { itemId: armor, units: 1 }];
      p.equipped = { melee: { itemId: weapon }, torso: { itemId: armor } };
      p.stashed = [];
      p.dead = false;
    };
    kit(lead, opts.leadWeapon || 'hatchet', 'hide_armor');
    kit(ally, 'phase_blade', 'hide_armor');
    kit(third, 'hatchet', 'leather_jacket');
    v.health = v.health || {};
    v.health[lead] = opts.leadHp != null ? opts.leadHp : 100;
    v.health[ally] = opts.allyHp != null ? opts.allyHp : 100;
    v.health[third] = opts.thirdHp != null ? opts.thirdHp : 100;
    v.npcAbilities = v.npcAbilities || {};
    for (const id of [lead, ally, third]) v.npcAbilities[id] = [];
    for (const mid of ['herald', 'audit']) {
      try { if (Game.state.villageCounterObs) delete Game.state.villageCounterObs[mid]; } catch (e) {}
      try { if (Game.state.villagerTricks) delete Game.state.villagerTricks[mid]; } catch (e) {}
      try { if (Game.state.monsterCounters) delete Game.state.monsterCounters[mid]; } catch (e) {}
    }
  }
  function fight(rngSeed, mdef) {
    return Game.fieldFight(lead, mdef || herald, null,
      { awareness: false, rng: mulberry32(rngSeed),
        allies: 2, allyVids: [ally, third],
        allyFromStart: true, expedition: true });
  }
  const stayLines = rec => (rec.log || []).filter(l => String(l).includes('(Stay decision)'));
  const voiceOf = rec => rec.fleeStay && rec.fleeStay.voice;
  const resetMemory = () => { try { delete Game.state._stayRepeatVoice; } catch (e) {} };

  process.env.FLEESTAY = 'narrow';
  delete process.env.STAYVOICE;
  delete process.env.STAYSEVERITY;
  delete process.env.STAYREPEAT;

  // Search staged dials for severity combos at the fire moment
  // (stayseverity fixture; rotation on, memory carries across the
  // search — kind/tier staging is voice-independent).
  const targets = {
    'both light+hurt': { dial: { leadHp: 100, allyHp: 45, thirdHp: 100 },
      pred: vc => vc.kind === 'both' && vc.severity.speaker === 'light' && vc.severity.named === 'hurt' },
    'both hurt+hurt': { dial: { leadHp: 70, allyHp: 45, thirdHp: 100 },
      pred: vc => vc.kind === 'both' && vc.severity.speaker === 'hurt' && vc.severity.named === 'hurt' },
    'both heavy-any': { dial: { leadHp: 35, allyHp: 45, thirdHp: 100 },
      pred: vc => vc.kind === 'both' && (vc.severity.speaker === 'heavy' || vc.severity.named === 'heavy') },
    'both light+light': { dial: { leadHp: 100, allyHp: 95, thirdHp: 100 },
      pred: vc => vc.kind === 'both' && vc.severity.speaker === 'light' && vc.severity.named === 'light' },
    'speaker light': { dial: { leadHp: 100, allyHp: 100, thirdHp: 100 },
      pred: vc => vc.kind === 'speaker' && vc.severity.speaker === 'light' },
    'down': { dial: { leadHp: 100, allyHp: 45, thirdHp: 100, leadWeapon: 'phase_blade' },
      pred: vc => vc.kind === 'down' },
  };
  const found = {};
  for (const [name, t] of Object.entries(targets)) {
    for (const mdef of [herald, audit]) {
      for (let rs = 1; rs <= 400 && !found[name]; rs++) {
        stage(t.dial);
        const r = fight(rs, mdef);
        const vc = voiceOf(r);
        if (vc && stayLines(r).length === 1 && t.pred(vc))
          found[name] = { rs, dial: t.dial, rec: r, mdef };
      }
      if (found[name]) break;
    }
    if (found[name]) {
      const vc = voiceOf(found[name].rec);
      console.log('  (' + name + ': ' + found[name].mdef.id + ' rngSeed ' + found[name].rs +
        ' speaker ' + vc.members[0].hp + '/' + vc.members[0].max +
        (vc.namedName ? ' named ' + vc.namedName + ' ' +
          (vc.members.find(m => m.id === vc.namedId) || {}).hp : '') +
        ') ' + stayLines(found[name].rec)[0]);
    } else console.log('  (' + name + ': NOT staged in search range)');
  }
  for (const name of ['both light+hurt', 'both hurt+hurt', 'both heavy-any', 'down'])
    ok(found[name], name + ': staged under narrow');

  for (const [name, f] of Object.entries(found)) {
    const vc = voiceOf(f.rec);
    const line = stayLines(f.rec)[0];
    eq(vc.line, line, name + ': voice record line = spoken line');
    eq(vc.severity.speaker, tierOf(vc.members[0]), name + ': speaker tier record truthful');
    const named = vc.members.find(m => m.id === vc.namedId) || null;
    eq(vc.severity.named, tierOf(named), name + ': named tier record truthful');
    const oc = overclaims(line, vc.kind, vc.severity.speaker, vc.severity.named, vc.namedName);
    eq(oc.length, 0, name + ': 0 overclaims (' + oc.join('; ') + ')');
    ok(!/winning/i.test(line), name + ': no clean-winning claim on wound-stay');
    if (vc.severity.speaker === 'light' && vc.severity.named === 'light')
      ok(!/hurt|bleeding/i.test(line), name + ': light+light never hurt/bleeding words');
    if (vc.severity.speaker === 'heavy' || vc.severity.named === 'heavy')
      ok(/badly|bleeding hard|barely standing|hurt bad/i.test(line),
        name + ': heavy keeps strong wording');
    // Repeat record joins to the spoken line by independent parse;
    // rotation on only inside severity composition.
    ok(vc.repeat, name + ': repeat record present');
    if (['both', 'companion', 'speaker'].includes(vc.kind)) {
      eq(vc.repeat.on, true, name + ': rotation on inside severity voice');
      const parsed = parseLine(line, vc.kind, vc.severity.speaker,
        vc.severity.named, vc.namedName, vc.repeat.shape);
      eq(parsed.speakerClause, vc.repeat.speakerClause, name + ': speaker clause parse = record');
      eq(parsed.namedClause, vc.repeat.namedClause, name + ': named clause parse = record');
      eq(parsed.tail, vc.repeat.tail, name + ': tail parse = record');
    } else {
      eq(vc.repeat.on, false, name + ': rotation off outside severity composition');
      eq(vc.repeat.speakerClause, null, name + ': no clause record outside composition');
    }
  }

  const base = found['both hurt+hurt'];

  // Consecutive same-speaker stays, identical staging: rotation
  // on cycles clauses/tails; opt-out repeats the identical line.
  {
    resetMemory();
    delete process.env.STAYREPEAT;
    const onLines = [], onClauses = [], onTails = [];
    for (let i = 0; i < 6; i++) {
      stage(base.dial);
      const r = fight(base.rs, base.mdef);
      onLines.push(stayLines(r)[0]);
      onClauses.push(voiceOf(r).repeat.speakerClause);
      onTails.push(voiceOf(r).repeat.tail);
    }
    console.log('  consecutive ON:\n    ' + onLines.join('\n    '));
    eq(new Set(onClauses.slice(0, 4)).size, 4,
      'consecutive: first 4 speaker clauses all distinct (pool cycle)');
    ok(onClauses.every((c, i) => i === 0 || c !== onClauses[i - 1]),
      'consecutive: no same speaker clause twice in a row');
    ok(onTails.every((c, i) => i === 0 || c !== onTails[i - 1]),
      'consecutive: no same tail twice in a row');
    ok(new Set(onLines).size >= 4, 'consecutive: >=4 distinct lines in 6 stays');

    process.env.STAYREPEAT = '0';
    const offLines = [];
    for (let i = 0; i < 6; i++) {
      stage(base.dial);
      const r = fight(base.rs, base.mdef);
      offLines.push(stayLines(r)[0]);
      eq(voiceOf(r).repeat.on, false, 'opt-out: repeat.on false');
    }
    console.log('  consecutive OFF (x6 identical): ' + offLines[0]);
    eq(new Set(offLines).size, 1,
      'opt-out: identical staging repeats identical line (the priced defect)');
    // Fresh-memory rotation first pick = opt-out hash pick, byte-equal.
    delete process.env.STAYREPEAT;
    resetMemory();
    stage(base.dial);
    const first = fight(base.rs, base.mdef);
    eq(stayLines(first)[0], offLines[0],
      'fresh memory: first rotation pick byte-identical to STAYREPEAT=0 line');
    eq(first.outcome + '|' + first.rounds + '|' + first.mDealt + '|' + first.vTaken,
      (() => { process.env.STAYREPEAT = '0'; stage(base.dial);
        const o = fight(base.rs, base.mdef); delete process.env.STAYREPEAT;
        return o.outcome + '|' + o.rounds + '|' + o.mDealt + '|' + o.vTaken; })(),
      'voice-only: trajectory identical rotation vs opt-out');
  }

  // RNG draws identical on/off (Math.random call count, paired
  // adjacent staging; rotation is hash+counts only).
  {
    const countDraws = fn => {
      const orig = Math.random;
      let c = 0;
      Math.random = function () { c++; return orig(); };
      try { const r = fn(); return { c, r }; }
      finally { Math.random = orig; }
    };
    resetMemory();
    delete process.env.STAYREPEAT;
    stage(base.dial);
    const on = countDraws(() => fight(base.rs, base.mdef));
    process.env.STAYREPEAT = '0';
    stage(base.dial);
    const off = countDraws(() => fight(base.rs, base.mdef));
    delete process.env.STAYREPEAT;
    eq(on.c, off.c, 'RNG: Math.random draws identical rotation on/off (' + on.c + ')');
    const strip = r => JSON.stringify((r.log || []).map(l =>
      String(l).includes('(Stay decision)') ? '<STAY>' : String(l)));
    eq(strip(on.r), strip(off.r), 'voice-only: non-stay log byte-identical on/off');
  }

  // STAYSEVERITY=0: exact stayvoice shape (rotation inside severity)
  {
    process.env.STAYSEVERITY = '0';
    stage(base.dial);
    const off = fight(base.rs, base.mdef);
    ok(/is hurt\. So am I|I am hurt too|is bleeding, I am bleeding|both hurt/.test(stayLines(off)[0]),
      'STAYSEVERITY=0: exact stayvoice both-pool shape: ' + stayLines(off)[0]);
    eq(voiceOf(off).repeat.on, false, 'STAYSEVERITY=0: rotation off');
    delete process.env.STAYSEVERITY;
  }

  // STAYVOICE=0: exact old single line
  {
    process.env.STAYVOICE = '0';
    stage(base.dial);
    const off = fight(base.rs, base.mdef);
    ok(OLD_RE.test(stayLines(off)[0]), 'STAYVOICE=0: exact old single line');
    eq(voiceOf(off).kind, 'old', 'STAYVOICE=0: voice kind old');
    delete process.env.STAYVOICE;
  }

  // Broad FLEESTAY=1: exact old single line even wounded
  {
    process.env.FLEESTAY = '1';
    stage(base.dial);
    const broad = fight(base.rs, base.mdef);
    if (stayLines(broad).length) {
      ok(OLD_RE.test(stayLines(broad)[0]), 'broad: exact old single line despite wounds');
      eq(voiceOf(broad).kind, 'old', 'broad: voice kind old');
    } else ok(false, 'broad: stay should fire on both staging');
    process.env.FLEESTAY = 'narrow';
  }

  // FLEESTAY unset byte-identity vs =0 (default game untouched)
  {
    process.env.FLEESTAY = '0';
    stage(base.dial);
    const off = fight(base.rs, base.mdef);
    delete process.env.FLEESTAY;
    stage(base.dial);
    const unset = fight(base.rs, base.mdef);
    eq(unset.outcome, off.outcome, 'FLEESTAY unset: outcome identical to off');
    eq(JSON.stringify(unset.log), JSON.stringify(off.log), 'FLEESTAY unset: log byte-identical to off');
    eq(stayLines(unset).length, 0, 'FLEESTAY unset: no stay voice');
    process.env.FLEESTAY = 'narrow';
  }

  // STAGED PROBE (prereg §4): fixed sequence of staged both-kind
  // speaker-hurt stays, day varying 60..107, identical sequence
  // both legs, memory reset before the after leg.
  {
    const probeLeg = repeatOff => {
      if (repeatOff) process.env.STAYREPEAT = '0';
      else delete process.env.STAYREPEAT;
      resetMemory();
      const lines = [];
      for (let day = 60; day <= 107; day++) {
        stage({ ...base.dial, day });
        const r = fight(base.rs, base.mdef);
        const vc = voiceOf(r);
        if (!vc || stayLines(r).length !== 1) continue;
        if (vc.kind !== 'both' || vc.severity.speaker !== 'hurt') continue;
        lines.push({ seed: 1, day, kind: vc.kind,
          speakerTier: vc.severity.speaker, namedTier: vc.severity.named,
          repeat: vc.repeat, line: stayLines(r)[0] });
      }
      delete process.env.STAYREPEAT;
      return lines;
    };
    const beforeLines = probeLeg(true);
    const afterLines = probeLeg(false);
    const rb = repetitionMetrics(beforeLines);
    const ra = repetitionMetrics(afterLines);
    const fmt = (label, lines, rm) => console.log('  probe ' + label + ': fires ' +
      lines.length + ' distinctLines ' + rm.distinctLines +
      ' speakerClause max ' + rm.slots.speakerClause.maxKey + ' ' +
      rm.slots.speakerClause.maxCount + '/' + rm.slots.speakerClause.n +
      ' share ' + rm.slots.speakerClause.maxShare +
      ' consec spk/named/tail ' + rm.slots.speakerClause.consecutiveRepeats +
      '/' + rm.slots.namedClause.consecutiveRepeats +
      '/' + rm.slots.tail.consecutiveRepeats);
    fmt('before STAYREPEAT=0', beforeLines, rb);
    fmt('after rotation', afterLines, ra);
    console.log('  probe after sample:\n    ' +
      afterLines.slice(0, 6).map(l => 'd' + l.day + ' ' + l.line).join('\n    '));
    console.log('  probe after clause seq: ' +
      afterLines.map(l => l.repeat.speakerClause).join(','));
    console.log('  probe after tail seq: ' +
      afterLines.map(l => l.repeat.tail).join(','));
    console.log('  probe memory: ' + JSON.stringify(Game.state._stayRepeatVoice));
    ok(beforeLines.length >= 40, 'probe: before fires >=40 (got ' + beforeLines.length + ')');
    ok(afterLines.length >= 40, 'probe: after fires >=40 (got ' + afterLines.length + ')');
    eq(afterLines.length, beforeLines.length, 'probe: identical sequence fires both legs');
    eq(ra.slots.speakerClause.consecutiveRepeats, 0, 'probe P-REPEAT: after speaker-clause consecutive = 0');
    eq(ra.slots.namedClause.consecutiveRepeats, 0, 'probe P-REPEAT: after named-clause consecutive = 0');
    eq(ra.slots.tail.consecutiveRepeats, 0, 'probe P-REPEAT: after tail consecutive = 0');
    const bound = Math.ceil(ra.slots.speakerClause.n / 4) / ra.slots.speakerClause.n;
    ok(ra.slots.speakerClause.maxShare <= bound + 1e-9,
      'probe P-REPEAT: after max speaker-clause share ' + ra.slots.speakerClause.maxShare +
      ' <= ceil bound ' + bound.toFixed(4));
    const beforeConsec = rb.slots.speakerClause.consecutiveRepeats +
      rb.slots.namedClause.consecutiveRepeats + rb.slots.tail.consecutiveRepeats;
    ok(beforeConsec > 0 || rb.slots.speakerClause.maxShare > ra.slots.speakerClause.maxShare,
      'probe P-REPEAT: improvement on >=1 axis (before consec total ' + beforeConsec +
      ', before share ' + rb.slots.speakerClause.maxShare + ')');
    ok(ra.slots.speakerClause.maxShare <= rb.slots.speakerClause.maxShare,
      'probe P-REPEAT: no share regression');
    // Severity truthfulness across the whole probe sequence.
    let ocTotal = 0;
    for (const l of afterLines)
      ocTotal += overclaims(l.line, l.kind, l.speakerTier, l.namedTier,
        (l.line.match(/then at ([^,]+),/) || [])[1]).length;
    eq(ocTotal, 0, 'probe: 0 overclaims across after sequence');
  }

  console.log('test-stayrepeat-b: ' + n + ' checks PASS (+ analyzer selftest 21)');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
