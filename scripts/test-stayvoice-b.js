// test-stayvoice-b.js — staged proof for arm sim-stayvoice-b
// (prereg evidence/2026-12-05/sim-stayvoice-b-prereg.md §6).
// Encounter-gear fixture: geared party (hatchet+hide lead, tier-3
// phase_blade ally, ordinary third) vs wave-4 herald, expedition —
// average geared party at wave-4 contact, never fresh un-geared
// solo (Steve 2026-11-13). Wound dial = entry health (real village
// health the fight reads). Observable effects: wound kinds named
// truthfully, clean register kept, STAYVOICE=0 / broad exact old
// line, FLEESTAY unset byte-identity, hash rotation across days,
// voice-only (non-voice log + outcome identical vs STAYVOICE=0).
// Run: node scripts/test-stayvoice-b.js
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };

const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'js', 'fieldFights.js'), 'utf8');
ok(/STAYVOICE/.test(src) && /stayVoiceOn/.test(src), 'STAYVOICE gate present');
ok(/process\.env\.STAYVOICE === '0'/.test(src), 'STAYVOICE=0 opt-out exact');
ok(/fleeStayNarrow && !/.test(src), 'voice inside narrow only');
ok(!/stayVoiceOn[\s\S]{0,400}Math\.random/.test(src), 'no Math.random in voice gate');
const drv = fs.readFileSync(path.join(__dirname, 'stayvoice-field-driver-b.js'), 'utf8');
eq((drv.match(/voice: rec\.fleeStay\.voice/g) || []).length, 2,
  'driver recorder copies voice record on both ledgers');
ok(/STAYVOICE-B STOP: FLEESTAY=narrow required on BOTH legs/.test(drv), 'driver narrow refusal');
ok(/MODE=before requires STAYVOICE=0/.test(drv) && /MODE=after requires STAYVOICE UNSET/.test(drv),
  'driver STAYVOICE leg refusals');

execFileSync(process.execPath, [path.join(__dirname, 'analyze-stayvoice-b.js'), '--selftest'],
  { stdio: 'pipe' });
n++;

let refused = false;
try {
  execFileSync(process.execPath, [path.join(__dirname, 'stayvoice-field-driver-b.js')],
    { stdio: 'pipe', env: { PATH: process.env.PATH } });
} catch (e) {
  refused = e.status === 2 && /STAYVOICE-B STOP/.test(String(e.stderr));
}
ok(refused, 'driver refuses without substrate env (exit 2, STAYVOICE-B STOP)');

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
  delete process.env.CORPSEGEAR;
  const { loadGame, setupGame, quietLog, mulberry32 } = require('./sim-harness');
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'stayvoice-b-unit' });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join('; ')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const v = Game.state.village;
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 3, 'need lead + armed ally + third');
  const [lead, ally, third] = roster;
  const herald = (Game.data.monsters || []).find(m => m.id === 'herald');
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
    for (const mid of ['herald']) {
      try { if (Game.state.villageCounterObs) delete Game.state.villageCounterObs[mid]; } catch (e) {}
      try { if (Game.state.villagerTricks) delete Game.state.villagerTricks[mid]; } catch (e) {}
      try { if (Game.state.monsterCounters) delete Game.state.monsterCounters[mid]; } catch (e) {}
    }
  }
  const audit = (Game.data.monsters || []).find(m => m.id === 'audit');
  function fight(rngSeed, mdef) {
    return Game.fieldFight(lead, mdef || herald, null,
      { awareness: false, rng: mulberry32(rngSeed),
        allies: 2, allyVids: [ally, third],
        allyFromStart: true, expedition: true });
  }
  const stayLines = rec => (rec.log || []).filter(l => String(l).includes('(Stay decision)'));
  const voiceOf = rec => rec.fleeStay && rec.fleeStay.voice;

  // Search staged wound dials for each voice kind under narrow.
  process.env.FLEESTAY = 'narrow';
  delete process.env.STAYVOICE;
  // Probe finding (this arm, 950 voiced staged fights across wave-4/5
  // monsters + kits): the lead has ALWAYS taken damage by the round>=2
  // fire moment, so companion-only and clean kinds never stage in an
  // honest fight — kinds that occur are both/speaker/down. The
  // companion/clean pools are defensive completeness, pinned below by
  // source-shape + analyzer truthful-join selftest, stated not hidden.
  const dials = {
    both: { leadHp: 60, allyHp: 45, thirdHp: 100 },
    speaker: { leadHp: 60, allyHp: 100, thirdHp: 100 },
    down: { leadHp: 100, allyHp: 45, thirdHp: 100, leadWeapon: 'phase_blade' },
    companion: { leadHp: 100, allyHp: 45, thirdHp: 100 },
    clean: { leadHp: 100, allyHp: 100, thirdHp: 100 },
  };
  const found = {};
  for (const [kind, dial] of Object.entries(dials)) {
    const mdefs = kind === 'down' ? [audit, herald] : [herald];
    for (const mdef of mdefs) {
      for (let rs = 1; rs <= 300 && !found[kind]; rs++) {
        stage(dial);
        const r = fight(rs, mdef);
        const vc = voiceOf(r);
        if (vc && vc.kind === kind && stayLines(r).length === 1)
          found[kind] = { rs, dial, rec: r, mdef };
      }
      if (found[kind]) break;
    }
    if (found[kind]) console.log('  (' + kind + ': ' + found[kind].mdef.id + ' rngSeed ' + found[kind].rs +
      ' outcome ' + found[kind].rec.outcome + ') ' + stayLines(found[kind].rec)[0]);
    else console.log('  (' + kind + ': NOT staged — see probe note above)');
  }
  for (const kind of ['both', 'speaker', 'down'])
    ok(found[kind], kind + ': wound-kind stay staged under narrow');
  // companion/clean pools pinned by source shape (not stageable honest)
  ok(/companion: \[\s*'"' \+ _svName \+ ' is hurt\./.test(src), 'companion pool names wounded companion');
  ok(src.includes('\"No. We are winning this. We stay.\"'), 'clean pool retains original line shape');
  ok(/clean: \[/.test(src) && /speaker: \[/.test(src) && /down: \[/.test(src), 'all kind pools present');

  for (const kind of ['companion', 'speaker', 'both', 'down']) {
    if (!found[kind]) continue;
    const { rec } = found[kind];
    const vc = voiceOf(rec);
    const line = stayLines(rec)[0];
    eq(vc.kind, kind, kind + ': voice kind recorded');
    eq(vc.woundKind, kind, kind + ': woundKind matches kind');
    eq(vc.line, line, kind + ': voice record line = spoken line');
    ok(!/winning/i.test(line), kind + ': no clean-winning claim on wound-stay');
    ok(!/\d/.test((line.split('"')[1] || '').split(vc.namedName || '\0').join('')), kind + ': no stat numbers in spoken line (age in a description-name excluded)');
    ok(!/heal|cure|mend/i.test(line), kind + ': no healing claim');
    if (kind === 'companion' || kind === 'both' || kind === 'down') {
      ok(vc.namedName && line.includes(vc.namedName), kind + ': wounded companion named');
      const named = vc.members.find(m => m.id === vc.namedId);
      ok(named && (named.wounded || named.down), kind + ': named member actually wounded/down');
      if (kind === 'down') ok(named.down, 'down: named member actually down');
    }
    if (kind === 'speaker') ok(vc.members[0].wounded, 'speaker: speaker actually wounded');
    if (kind === 'both') ok(vc.members[0].wounded, 'both: speaker actually wounded');
  }
  if (!found.down)
    console.log('  (down kind not stageable in fixture range — kind selection pinned by analyzer selftest; stated, not hidden)');

  // rotation: same speaker/fight, varying day -> shape varies,
  // trajectory identical (voice-only)
  {
    const { rs, dial, rec, mdef } = found.both;
    const shapes = new Set(); const outcomes = new Set();
    let prevShape = null, consecutiveDiff = 0, pairs = 0;
    for (let day = 60; day <= 90; day++) {
      stage({ ...dial, day });
      const r = fight(rs, mdef);
      const vc = voiceOf(r);
      if (!vc) continue;
      shapes.add(vc.shape); outcomes.add(r.outcome + '|' + r.rounds + '|' + r.mDealt + '|' + r.vTaken);
      if (prevShape !== null) { pairs++; if (vc.shape !== prevShape) consecutiveDiff++; }
      prevShape = vc.shape;
    }
    ok(shapes.size >= 3, 'rotation: >=3 both shapes across days (got ' + shapes.size + ')');
    ok(consecutiveDiff >= pairs - 2, 'rotation: consecutive-day same-speaker repeats rare (' +
      consecutiveDiff + '/' + pairs + ' differ)');
    eq(outcomes.size, 1, 'rotation: trajectory identical across voice shapes');
    eq(rec.outcome, found.both.rec.outcome, 'rotation: base outcome stable');
  }

  // STAYVOICE=0: exact old line on wounded staging; voice-only diff
  {
    const { rs, dial, rec, mdef } = found.both;
    process.env.STAYVOICE = '0';
    stage(dial);
    const off = fight(rs);
    eq(stayLines(off).length, 1, 'STAYVOICE=0: still voiced once');
    ok(OLD_RE.test(stayLines(off)[0]), 'STAYVOICE=0: exact old line despite wounds');
    eq(voiceOf(off).kind, 'old', 'STAYVOICE=0: voice kind old');
    eq(voiceOf(off).woundKind, 'both', 'STAYVOICE=0: wound state still recorded');
    eq(off.outcome, rec.outcome, 'voice-only: outcome identical');
    eq(off.rounds, rec.rounds, 'voice-only: rounds identical');
    eq(off.mDealt, rec.mDealt, 'voice-only: mDealt identical');
    eq(off.vTaken, rec.vTaken, 'voice-only: vTaken identical');
    const strip = r => JSON.stringify((r.log || []).map(l =>
      String(l).includes('(Stay decision)') ? '<STAY>' : String(l)));
    eq(strip(off), strip(rec), 'voice-only: non-stay log byte-identical');
    delete process.env.STAYVOICE;
  }

  // broad FLEESTAY=1: exact old line even wounded (narrow-only voice)
  {
    const { rs, dial, mdef } = found.both;
    process.env.FLEESTAY = '1';
    stage(dial);
    const broad = fight(rs, mdef);
    if (stayLines(broad).length) {
      ok(OLD_RE.test(stayLines(broad)[0]), 'broad: exact old line despite wounds');
      eq(voiceOf(broad).kind, 'old', 'broad: voice kind old');
    } else ok(false, 'broad: stay should fire on both staging');
    process.env.FLEESTAY = 'narrow';
  }

  // FLEESTAY unset = narrow default (sim-narrowflip-b): identical
  // to explicit narrow incl. wound-aware voice; =0 exact old off.
  {
    const { rs, dial, rec, mdef } = found.both;
    process.env.FLEESTAY = '0';
    stage(dial);
    const off = fight(rs, mdef);
    eq(stayLines(off).length, 0, 'FLEESTAY=0: no stay voice (exact old off)');
    delete process.env.FLEESTAY;
    stage(dial);
    const unset = fight(rs, mdef);
    eq(unset.outcome, rec.outcome, 'FLEESTAY unset: outcome identical to explicit narrow');
    eq(JSON.stringify(unset.log), JSON.stringify(rec.log), 'FLEESTAY unset: log byte-identical to explicit narrow');
    eq(stayLines(unset).length, 1, 'FLEESTAY unset: wound-aware stay voice fires');
  }

  console.log('test-stayvoice-b: ' + n + ' checks PASS (+ analyzer selftest 12)');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
