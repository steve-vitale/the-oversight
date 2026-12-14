// test-stayseverity-b.js — staged proof for arm sim-stayseverity-b
// (prereg evidence/2026-12-05/sim-stayseverity-b-prereg.md §6).
// Encounter-gear fixture: geared party (hatchet+hide lead, tier-3
// phase_blade ally, ordinary third) vs wave-4 herald/audit,
// expedition — average geared party at wave-4 contact, never fresh
// un-geared solo (Steve 2026-11-13). Wound dial = entry health.
// Observable effects: light wounds spoken as scratches (never
// hurt/bleeding), heavy wounds strong wording, mixed tiers each
// calibrated, STAYSEVERITY=0 exact stayvoice line byte-equal on
// same staging, broad/STAYVOICE=0 exact old single line, FLEESTAY
// unset byte-identity, rotation, voice-only trajectory.
// Run: node scripts/test-stayseverity-b.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { tierOf, overclaims } = require('./analyze-stayseverity-b');

let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };

const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'fieldFights.js'), 'utf8');
ok(/STAYSEVERITY/.test(src) && /staySeverityOn/.test(src), 'STAYSEVERITY gate present');
ok(/process\.env\.STAYSEVERITY === '0'/.test(src), 'STAYSEVERITY=0 opt-out exact');
ok(/staySeverityOn = stayVoiceOn &&/.test(src), 'severity inside narrow+stayvoice only');
ok(/r >= 0\.80 \? 'light' : r >= 0\.40 \? 'hurt' : 'heavy'/.test(src), 'frozen tier thresholds in code');
const drv = fs.readFileSync(path.join(__dirname, 'stayseverity-field-driver-b.js'), 'utf8');
eq((drv.match(/voice: rec\.fleeStay\.voice/g) || []).length, 2,
  'driver recorder copies voice record on both ledgers');
ok(/STAYSEVERITY-B STOP: FLEESTAY=narrow required on BOTH legs/.test(drv), 'driver narrow refusal');
ok(/MODE=before requires STAYSEVERITY=0/.test(drv) && /MODE=after requires STAYSEVERITY UNSET/.test(drv),
  'driver STAYSEVERITY leg refusals');
ok(/STAYVOICE must be UNSET both legs/.test(drv), 'driver STAYVOICE unset refusal');

execFileSync(process.execPath, [path.join(__dirname, 'analyze-stayseverity-b.js'), '--selftest'],
  { stdio: 'pipe' });
n++;

let refused = false;
try {
  execFileSync(process.execPath, [path.join(__dirname, 'stayseverity-field-driver-b.js')],
    { stdio: 'pipe', env: { PATH: process.env.PATH } });
} catch (e) {
  refused = e.status === 2 && /STAYSEVERITY-B STOP/.test(String(e.stderr));
}
ok(refused, 'driver refuses without substrate env (exit 2, STAYSEVERITY-B STOP)');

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
  delete process.env.CORPSEGEAR;
  const { loadGame, setupGame, quietLog, mulberry32 } = require('./sim-harness');
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'stayseverity-b-unit' });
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

  process.env.FLEESTAY = 'narrow';
  delete process.env.STAYVOICE;
  delete process.env.STAYSEVERITY;

  // Search staged dials for severity combos at the fire moment.
  // Entry hp is the dial; fire-moment hp (after 1-2 rounds) is what
  // the tier reads, so search rng seeds per dial.
  const targets = {
    'both light+hurt': { dial: { leadHp: 100, allyHp: 45, thirdHp: 100 },
      pred: vc => vc.kind === 'both' && vc.severity.speaker === 'light' && vc.severity.named === 'hurt' },
    'both heavy-any': { dial: { leadHp: 35, allyHp: 45, thirdHp: 100 },
      pred: vc => vc.kind === 'both' && (vc.severity.speaker === 'heavy' || vc.severity.named === 'heavy') },
    'both light+light': { dial: { leadHp: 100, allyHp: 95, thirdHp: 100 },
      pred: vc => vc.kind === 'both' && vc.severity.speaker === 'light' && vc.severity.named === 'light' },
    'speaker light': { dial: { leadHp: 100, allyHp: 100, thirdHp: 100 },
      pred: vc => vc.kind === 'speaker' && vc.severity.speaker === 'light' },
    'speaker heavy': { dial: { leadHp: 35, allyHp: 100, thirdHp: 100 },
      pred: vc => vc.kind === 'speaker' && vc.severity.speaker === 'heavy' },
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
  // Core combos must stage; light+light / speaker-light are the
  // priced register — if they cannot stage honestly that is stated
  // and the analyzer selftest + clause pools pin them.
  for (const name of ['both light+hurt', 'both heavy-any', 'down'])
    ok(found[name], name + ': staged under narrow');
  const lightStaged = ['both light+light', 'speaker light', 'both light+hurt']
    .filter(k => found[k]).length;
  ok(lightStaged >= 1, 'at least one light-described combo staged (' + lightStaged + ')');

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
    ok(!/heal|cure|mend/i.test(line), name + ': no healing claim');
    if (vc.severity.speaker === 'light' && vc.severity.named === 'light')
      ok(!/hurt|bleeding/i.test(line), name + ': light+light never hurt/bleeding words');
    if (vc.severity.speaker === 'heavy' || vc.severity.named === 'heavy')
      ok(/badly|bleeding hard|barely standing|hurt bad/i.test(line),
        name + ': heavy keeps strong wording');
    if (vc.namedName) ok(line.includes(vc.namedName), name + ': companion named');
  }

  // STAYSEVERITY=0: exact stayvoice line on same staging, voice-only
  {
    const f = found['both light+hurt'] || found['both heavy-any'];
    // Fresh severity leg back-to-back with opt-out (search fights
    // mutate village state; the pair must be adjacent).
    delete process.env.STAYSEVERITY;
    stage(f.dial);
    f.rec = fight(f.rs, f.mdef);
    const sevLine = stayLines(f.rec)[0];
    process.env.STAYSEVERITY = '0';
    stage(f.dial);
    const off = fight(f.rs, f.mdef);
    eq(stayLines(off).length, 1, 'STAYSEVERITY=0: still voiced once');
    ok(stayLines(off)[0] !== sevLine, 'STAYSEVERITY=0: line differs from severity line');
    ok(/is hurt\. So am I|I am hurt too|is bleeding, I am bleeding|both hurt/.test(stayLines(off)[0]),
      'STAYSEVERITY=0: exact stayvoice both-pool shape: ' + stayLines(off)[0]);
    eq(voiceOf(off).kind, 'both', 'STAYSEVERITY=0: kind both');
    eq(JSON.stringify(voiceOf(off).severity), JSON.stringify(voiceOf(f.rec).severity),
      'STAYSEVERITY=0: severity recording identical both modes');
    eq(off.outcome, f.rec.outcome, 'voice-only: outcome identical');
    eq(off.rounds, f.rec.rounds, 'voice-only: rounds identical');
    eq(off.mDealt, f.rec.mDealt, 'voice-only: mDealt identical');
    eq(off.vTaken, f.rec.vTaken, 'voice-only: vTaken identical');
    const strip = r => JSON.stringify((r.log || []).map(l =>
      String(l).includes('(Stay decision)') ? '<STAY>' : String(l)));
    eq(strip(off), strip(f.rec), 'voice-only: non-stay log byte-identical');
    delete process.env.STAYSEVERITY;
  }

  // rotation: varying day -> shape/line varies, trajectory identical
  {
    const f = found['both light+hurt'] || found['both heavy-any'];
    const lines = new Set();
    for (let day = 60; day <= 90; day++) {
      stage({ ...f.dial, day });
      const r = fight(f.rs, f.mdef);
      if (!voiceOf(r)) continue;
      lines.add(stayLines(r)[0]);
    }
    ok(lines.size >= 3, 'rotation: >=3 distinct severity lines across days (got ' + lines.size + ')');
    // Voice-only per day: severity vs opt-out back-to-back pairs
    // (day itself moves trajectories; the voice must not).
    for (let day = 60; day <= 64; day++) {
      delete process.env.STAYSEVERITY;
      stage({ ...f.dial, day });
      const sev = fight(f.rs, f.mdef);
      process.env.STAYSEVERITY = '0';
      stage({ ...f.dial, day });
      const off = fight(f.rs, f.mdef);
      eq(sev.outcome + '|' + sev.rounds + '|' + sev.mDealt + '|' + sev.vTaken,
        off.outcome + '|' + off.rounds + '|' + off.mDealt + '|' + off.vTaken,
        'rotation d' + day + ': trajectory identical severity vs opt-out');
    }
    delete process.env.STAYSEVERITY;
  }

  // STAYVOICE=0: exact old single line despite severity default-on
  {
    const f = found['both light+hurt'] || found['both heavy-any'];
    process.env.STAYVOICE = '0';
    stage(f.dial);
    const off = fight(f.rs, f.mdef);
    ok(OLD_RE.test(stayLines(off)[0]), 'STAYVOICE=0: exact old single line');
    eq(voiceOf(off).kind, 'old', 'STAYVOICE=0: voice kind old');
    delete process.env.STAYVOICE;
  }

  // broad FLEESTAY=1: exact old single line even wounded
  {
    const f = found['both light+hurt'] || found['both heavy-any'];
    process.env.FLEESTAY = '1';
    stage(f.dial);
    const broad = fight(f.rs, f.mdef);
    if (stayLines(broad).length) {
      ok(OLD_RE.test(stayLines(broad)[0]), 'broad: exact old single line despite wounds');
      eq(voiceOf(broad).kind, 'old', 'broad: voice kind old');
    } else ok(false, 'broad: stay should fire on both staging');
    process.env.FLEESTAY = 'narrow';
  }

  // FLEESTAY unset byte-identity vs =0 (default game untouched)
  {
    const f = found['both light+hurt'] || found['both heavy-any'];
    process.env.FLEESTAY = '0';
    stage(f.dial);
    const off = fight(f.rs, f.mdef);
    delete process.env.FLEESTAY;
    stage(f.dial);
    const unset = fight(f.rs, f.mdef);
    eq(unset.outcome, off.outcome, 'FLEESTAY unset: outcome identical to off');
    eq(JSON.stringify(unset.log), JSON.stringify(off.log), 'FLEESTAY unset: log byte-identical to off');
    eq(stayLines(unset).length, 0, 'FLEESTAY unset: no stay voice');
  }

  console.log('test-stayseverity-b: ' + n + ' checks PASS (+ analyzer selftest 26)');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
