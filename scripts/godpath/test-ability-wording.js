'use strict';
// Exercise the visible action catalog and actual renderer, including paid healing.
const K = require('./lib'), T = K.reporter('ability-wording');
(async () => {
  const G = await K.load({seed:Number(process.env.SEED || 7)});
  K.newRun(G);
  const s = G.state.scholar; s.health = 40; s.kcal = 2400;
  G.learnSkill('wound_care', 2, 'prepared wording proof');
  const medicine = () => G.activatableAbilities().find(a => a.id === 'field_medicine');
  T.ok('ordinary treatment states effect and cadence, no price (a skill is free, Steve 2026-12-28), without unrelated wounds', /20 HP/.test(medicine().desc) && /each part of the day/.test(medicine().desc) && !/kcal/.test(medicine().desc) && !/Price|missing mass|knit/.test(medicine().desc), medicine().desc);
  s.prog = s.prog || {}; s.prog.feastSurge = 1.5;
  G.grantFeastBuff({quality:1,served:[{itemId:'foraged_food',kcal:1800}],guests:['a','b','c']});
  G.driveOffFeastDraw();
  T.ok('live treatment description includes the actual additive feast bonus', /30 HP/.test(medicine().desc) && /20 treatment \+ 10 feast bonus/.test(medicine().desc), medicine().desc);
  const says = K.captureSays(G), kcal = s.kcal, health = s.health;
  G.activateAbility('field_medicine');
  T.ok('final result states the actual healed amount and takes no food', s.health-health === 30 && kcal === s.kcal && /restored 30 HP\./.test(says.at(-1)) && !/kcal/.test(says.at(-1)), says.at(-1));
  s.bloodPriceWound = 20;
  T.ok('the wound limitation appears when the bearer actually has it', /Cannot restore maximum HP lost to Blood Price/.test(medicine().desc));
  s.bloodPriceWound = 0;
  s.abilities = [];
  for (const id of ['purify','herbal_remedy','green_thumb','static_toss','cheese_wheel','bird_strike','tripwire','turncoat','freeze_tag','fear_aura']) K.giveAbility(G,id,{force:true});
  const noncombat = G.activatableAbilities();
  T.ok('Purify correctly describes magic rather than mundane supplies', /magic/.test(noncombat.find(a=>a.id==='purify').desc) && !/charcoal/i.test(noncombat.find(a=>a.id==='purify').desc));
  T.ok('noncombat actions retain their authored description', noncombat.filter(a=>a.abilityId==='green_thumb' && a.actionId).every(a=>a.desc.length>15));
  K.fight(G,'hushwolf');
  const combat = G.activatableAbilities();
  const described = combat.filter(a=>['static_toss','cheese_wheel','bird_strike','tripwire','turncoat','freeze_tag'].includes(a.abilityId));
  T.ok('all six combat actions with desc fields expose their effect', described.length === 6 && described.every(a=>a.desc.length>15 && !/\[\d+,\s*\d+\]/.test(a.desc)), described.map(a=>a.desc).join(' | '));
  const source = K.readSrc('src/js/app.js');
  const actual = source.match(/  function abilityBarHTML\(\) \{[\s\S]*?\r?\n  \}/)?.[0];
  if (!actual) throw Error('Actual action renderer missing');
  const esc = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const html = Function('Game','esc',actual+'\nreturn abilityBarHTML();')(G,esc);
  // Design change 2026-12-17 (w7): in a fight the data-driven combat actions
  // live on the combat bar only (combatBarHTML, which carries targeting);
  // the ability bar listed them a second time, so the phone's Actions list
  // read "Loom / Loom". The claim is unchanged: the actual buttons show the
  // effect text, without role labels, and now each action once.
  const barSrc = source.match(/  function combatBarHTML\(\) \{[\s\S]*?\r?\n  \}/)?.[0];
  if (!barSrc) throw Error('Actual combat bar renderer missing');
  const bar = Function('Game','esc',barSrc+'\nreturn combatBarHTML();')(G,esc);
  T.ok('actual action buttons show effect text without unexplained role labels', bar.includes('ctx-desc') && !bar.includes('ab-role') && !html.includes('ab-role') && described.every(a=>bar.includes(esc(a.desc))), bar.slice(0, 300));
  T.ok('each combat action is offered once, not on both bars', described.every(a=>!html.includes('data-ab="'+a.id+'"') && bar.split('data-combat-ability="'+a.abilityId+'.'+a.actionId+'"').length === 2));
  const loom = combat.find(a=>a.abilityId==='fear_aura' && a.actionId==='loom');
  T.ok('the Loom button says what it does and what it costs', !!loom && bar.includes('Stand still and let them look') && /\(\d+ kcal\)/.test(loom.desc) && !/Loom<\/span>|— Loom</.test(bar), loom && loom.desc);
  // The message box after an action: its food bill is said last; alone it
  // hid what the action did (browser pilot 2026-12-17: only the kcal line).
  const beatSrc = source.match(/  function latestBeat\(stream\) \{[\s\S]*?\r?\n  \}/)?.[0];
  if (!beatSrc) throw Error('Actual message-box beat chooser missing');
  const beat = Function(beatSrc+'\nreturn latestBeat;')();
  const did = 'You stand still. You let them look at you. It gives ground, backing away from you, and loses its next round.';
  const bill = '(−156 kcal — food becomes fear aura.)';
  T.ok('a food bill said last shows with the action it paid for', beat([did, bill]) === did + ' ' + bill, beat([did, bill]));
  T.ok('history and toasts do not take its place; a plain beat stands alone', beat([did, {text:'ping',surface:'toast'}, bill]) === did + ' ' + bill && beat([bill, did]) === did && beat([bill]) === bill);
  // The round's call hid the last thing the round before did to you (w5 2026-12-26).
  const cut = '✂️ CUT — you are suddenly elsewhere.', call = '📺 SYSTEM: "ROUND 2!"', open = '📺 SYSTEM: "COMBAT! THE EDITOR! The gamblers lean in. ROUND 1 — FIGHT!"';
  T.ok('the round call does not take the box from the beat before it', beat([open, cut, call]) === cut, beat([open, cut, call]));
  T.ok('a bill before the call keeps its own action', beat([did, bill, call]) === did + ' ' + bill, beat([did, bill, call]));
  T.ok('a silent round shows its call alone, never the news of the round before', beat([open, call]) === call && beat([cut, call, '📺 SYSTEM: "ROUND 3!"']) === '📺 SYSTEM: "ROUND 3!"' && beat([call]) === call, beat([cut, call, '📺 SYSTEM: "ROUND 3!"']));
  // A journal note or "that costs your action" can come between the action
  // and its bill (browser pilot 2026-12-18 showed the journal line with the
  // bill). foodPower tags the bill with the action's own first line.
  const tagged = Object.assign(new String(bill), {text: bill, surface: 'narration', billFor: did});
  T.ok('a tagged bill shows with its own action, not the note between', beat([did, '📓 Journal: you UNDERSTAND Dread.', tagged]) === did + ' ' + bill, beat([did, '📓 Journal: x', tagged]));
  {
    // The harness silences say; the game's own say is emit(msg, 'narration').
    const quiet = G.say; G.say = function (m) { return G.emit(m, 'narration'); };
    s.kcal = Math.max(s.kcal || 0, 2400);
    const r = G.useAbility('fear_aura', 'loom');
    const shown = beat(G.log || []);
    const last = (G.log || [])[(G.log || []).length - 1];
    G.say = quiet;
    T.ok('after a real Loom the message box shows what Loom did with its bill', r !== false && /^You stand still\./.test(shown) && /\(−\d+ kcal — food becomes fear aura\.\)$/.test(shown) && !!(last && last.billFor), shown);
  }
  T.ok('feast status contains readable text rather than escaped markup', !/<[^>]*>/.test(G.feastedLine()) && /damage ×/.test(G.feastedLine()), G.feastedLine());
  K.newRun(G);
  G.state.scholar.abilities=[];G.state.codex.skills={};G.state.scholar.kcal=2400;
  K.giveAbility(G,'trophy_room',{force:true});
  G.state.villageSlain={hushwolf:1};
  const trophySays=K.captureSays(G), BA=globalThis.Scattering.buildarounds;
  G.useAbility('trophy_room','mark','hushwolf');
  const foe={monsterId:'hushwolf'};
  T.ok('real single-Hunter mark reports the same 25% used by damage', BA.trophyMult(G,foe)===1.25 && trophySays.some(s=>/Trophy Room:.*\+25%/.test(s)));
  K.giveAbility(G,'tracker',{level:3,force:true});
  G.useAbility('trophy_room','mark','hushwolf');
  { // Assembly scales with every Hunter ability held (godpaths.json rules.assembly, 2026-12-15): the mark says the bonus damage uses, and two beat one.
    const m2=BA.trophyMult(G,foe), pct=Math.round((m2-1)*100);
    T.ok('real assembled Hunter mark reports its actual bonus, larger than one alone', m2>1.25 && trophySays.some(s=>new RegExp('Trophy Room:.*\\+'+pct+'%').test(s)), m2+' '+trophySays.join(' | ')); }
  T.done();
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
