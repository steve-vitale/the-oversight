#!/usr/bin/env node
'use strict';
// The phone-frame proof: real Chromium phone receipts at 390x736 and 390x844
// of one play-loop day (docs/PHONE-FRAME.md), checked against the bytes this
// checkout serves. Since 2026-12-16 (ledger C16) the recipe walks the play
// loop, which replaced the old field screen on 2026-12-14; a receipt of the
// old field-screen journey is a rejection fixture. Since the same day the
// day stops at another village's fire (its card's choices, C7) and fights in
// the place scene itself (fightChoices.js), not on the classic field grid.
// Since 2026-12-23 the evening is the fire (its head, its lines, its foot),
// and the pack and the one-to-one talk are drawn in the fire's own frame
// (playloop-pack.js; playloop-haven.js talkCard), not the classic sheet and
// field chat.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),B=require('./build-offline-assets');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const normalizedText=t=>sha(String(t).replace(/\r\n/g,'\n'));
const normalized=file=>normalizedText(fs.readFileSync(file,'utf8'));
const RECIPE='evidence/2026-12-16/phone-frame-playloop/replay-r1.js';
// Each screen's regions, top to bottom: scene/board, the current message,
// the choices (and the classic field's lower menu). The receipt cannot pick
// its own: the regions come from here.
const SCREENS={
 dawn:['.pl-map','.pl-route','.pl-foot'],
 place:['.pl-art','.pl-title','.pl-choices'],
 evening:['.pl-art','.pf-head','.pf-lines','.pf-foot'],
 talk:['.pl-art','.pf-head','.pl-talk','.pf-foot'],
 pack:['.pf-head','.pf-lines','.pf-foot'],
 night:['.pl-art','.pl-title','.pl-foot'],
 field:['.detail','.ord-narration','.ord-controls','.ord-lowermenu'],
};
// The day, in play-loop terms: [label, screen, classic-field state].
const STAGES=[
 ['dawn map','dawn'],['dawn choice','dawn'],['travel','place'],['village card','place'],['place action','place'],
 ['pack open','pack'],['pack worn','pack'],['monster met','place'],
 ['zero moves one action','place'],['Wait resolved','place'],['escape','place'],
 ['evening at Haven','evening'],['conversation choices','talk'],['paged choices','talk'],
 ['real reply','talk'],['night','night'],['Continue after reload','dawn'],
];
const stages=STAGES.map(s=>s[0]);
function expectedInputs(root){
 const rels=B.collect(root).assets.filter(u=>/\.(js|css)(?:\?|$)/.test(u)).map(u=>u.split('?')[0].replace(/^\.\//,''));
 const game=fs.readFileSync(path.join(root,'src/js/game.js'),'utf8'),init=game.slice(game.indexOf('    async init()'),game.indexOf('    // ============ REGIONS'));
 for(const m of init.matchAll(/['"]([^'"]+\.json)['"]/g))rels.push('src/data/'+m[1]);
 rels.push('index.html');
 return Object.fromEntries([...new Set(rels)].sort().map(rel=>[rel,normalized(path.join(root,rel))]));
}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function validateReceipt(root,r){
 if(![736,844].includes(r.height)||!Array.isArray(r.trace)||!r.networkInputs||r.failure)throw Error('Expected a complete real phone frame receipt at a target height');
 if(r.trace.map(t=>t.label).join('|')!==stages.join('|'))throw Error('The receipt does not walk the play-loop day: '+r.trace.map(t=>t.label).join(', '));
 const observed={};
 for(const[url,value]of Object.entries(r.networkInputs)){
  const rel=new URL(url,'https://receipt.invalid/').pathname.slice(1)||'index.html';
  if(observed[rel]&&observed[rel]!==value.normalizedSha256)throw Error('Mixed source responses: '+rel);
  observed[rel]=value.normalizedSha256;
 }
 for(const[rel,hash]of Object.entries(expectedInputs(root)))if(observed[rel]!==hash)throw Error('Phone receipt source is stale or missing: '+rel);
 for(const row of r.trace){
  const spec=STAGES.find(s=>s[0]===row.label)||[],regions=SCREENS[spec[1]]||[];
  if(row.screen!==spec[1]||(spec[2]&&row.field!==spec[2]))throw Error('Wrong screen at '+row.label+': '+row.screen+' '+(row.field||''));
  if(row.viewport[0]!==390||row.viewport[1]!==r.height||row.scroll[0]||row.scroll[1]||row.scroll[2]>r.height+1)throw Error('Scroll/frame failure: '+row.label);
  if(row.phone?.touch<1||!row.phone.coarse||row.phone.hover||!row.touches?.length||row.touches.some(t=>!t.trusted))throw Error('Real touch emulation evidence missing');
  if(!same(Object.keys(row.rects),regions))throw Error('Missing screen regions at '+row.label);
  const boxes=regions.map(q=>row.rects[q]);
  if(boxes.some(b=>b.y<0||b.bottom>r.height+1||b.width<=0||b.height<=0))throw Error('Offscreen scene/message/choices at '+row.label);
  for(let i=1;i<boxes.length;i++)if(boxes[i-1].bottom>boxes[i].y+1)throw Error('Scene/message/choices overlap at '+row.label);
  if(row.floating.some(Boolean))throw Error('Scattered floating messages');
 }
 const at=Object.fromEntries(r.trace.map(t=>[t.label,t]));
 const pick=at['dawn choice'],trav=at['travel'],vc=at['village card'],act=at['place action'];
 if(!pick.picked||!(trav.ticks>pick.ticks)||same(trav.pos,pick.pos)||trav.fight)throw Error('No real travel from the dawn choice');
 const vcOffered=c=>c.filter(x=>/(^|,)plVc=/.test(x.data)).length;
 if(!vc.villageHere||!(vcOffered(trav.controls)>0)||!vc.vcTapped||!trav.controls.some(c=>c.data.split(',').includes('plVc='+vc.vcTapped)))throw Error('No village card at the stop');
 if(!same(vc.pos,trav.pos)||!(vc.ticks>trav.ticks)||vc.message===trav.message)throw Error('No real village card choice');
 if(!same(act.pos,vc.pos)||!(act.ticks>vc.ticks)||act.message===vc.message)throw Error('No real action at the place');
 const open=at['pack open'],worn=at['pack worn'];
 if(!/pack/i.test(open.sheet||'')||!/pack/i.test(worn.sheet||'')||worn.worn.length!==open.worn.length+1||!open.worn.every(w=>worn.worn.includes(w)))throw Error('The pack did not Wear anything');
 const met=at['monster met'];
 if(!met.threat||!met.standoff?.shown||met.fight||!(met.sdChoices>0))throw Error('No monster met in the place');
 const zero=at['zero moves one action'],wait=at['Wait resolved'],esc=at['escape'];
 // A fight's own choices (fightChoices.js) are move:, act:, end: and escape:
 // ids; the place's field choices (hunting, foraging) share data-pl-fc.
 const fc=(row,re)=>row.controls.some(c=>c.data.split(',').some(d=>re.test(d))),FIGHT=/^plFc=(move|act|end|escape):/;
 if(!zero.fight||!wait.fight||!fc(zero,FIGHT)||!fc(wait,FIGHT))throw Error('The fight is not in the place scene');
 if(zero.player?.moves!==0||zero.player?.acted||!(zero.turnStart>0)||fc(zero,/^plFc=move:/)||!fc(zero,/^plFc=end:hold$/))throw Error('Zero moves did not leave one action and Hold still');
 if(wait.player?.moves!==zero.turnStart||wait.player?.acted||!fc(wait,/^plFc=move:/))throw Error('Hold still did not resolve to a fresh turn');
 if(esc.fight||esc.fled!==true||!/^escape:/.test(esc.ran||'')||fc(esc,FIGHT)||esc.message===wait.message)throw Error('Real combat did not complete its Wait/escape journey');
 if(!at['evening at Haven'].home)throw Error('The evening is not at Haven');
 const a=at['conversation choices'],b=at['paged choices'];
 if(a.kcal!==b.kcal||a.ticks!==b.ticks||a.message!==b.message||!same(a.controls,b.controls))throw Error('Choice paging changed gameplay or choices');
 if(!same(a.talk,b.talk))throw Error('Choice paging changed the talk');
 if(!(b.pages>=2)||b.pageTaps!==b.pages||!a.controls.some(c=>/(^|,)plhReply=/.test(c.data)))throw Error('No real reply paging in the conversation');
 const rr=at['real reply'];
 if(!a.talk?.active||!a.talk.card||rr.message===a.message||!(rr.talk?.said>a.talk.said)||rr.talk.vid!==a.talk.vid)throw Error('No real reply');
 const night=at['night'],cont=at['Continue after reload'];
 if(cont.fresh!==true||!cont.saved||cont.day!==night.day+1||cont.saved.day!==cont.day||cont.saved.kcal!==cont.kcal||cont.saved.ticks!==cont.ticks)throw Error('Continue did not resume the saved dawn in a fresh page');
 return r.height;
}
// A retained receipt: its bytes are the ones the proof recorded, and they
// still validate against the current checkout.
function checkReceipt(root,entry,text){
 if(normalizedText(text)!==entry.sha256)throw Error('Receipt bytes differ from the retained proof: '+entry.path);
 return validateReceipt(root,JSON.parse(text));
}
function update(root,files){
 const receipts=files.map(file=>{const absolute=path.resolve(file),rel=path.relative(root,absolute);if(rel.startsWith('..')||path.isAbsolute(rel))throw Error('Retain receipts inside the repo first');const bytes=fs.readFileSync(absolute),r=JSON.parse(bytes);return{path:rel.replace(/\\/g,'/'),sha256:normalized(absolute),height:validateReceipt(root,r)};});
 if(receipts.length!==2||receipts.map(r=>r.height).sort().join(',')!=='736,844')throw Error('One receipt for each phone height required');
 const sources=expectedInputs(root);
 for(const rel of ['scripts/phone-frame-proof-update.js',RECIPE])sources[rel]=normalized(path.join(root,rel));
 const proof={schemaVersion:2,receiptHashNormalization:'lf-v1',scope:'Chromium touch phone frame of one play-loop day; not physical iOS/Android or installed lifecycle clearance',receipts,sources};
 const destination=path.join(root,'scripts/phone-frame-proof.json'),temporary=destination+'.tmp';
 fs.writeFileSync(temporary,JSON.stringify(proof,null,2)+'\n');fs.renameSync(temporary,destination);
 return{receipts:receipts.map(r=>r.height),inputs:Object.keys(sources).length};
}
module.exports={expectedInputs,validateReceipt,checkReceipt,update,normalized,normalizedText,STAGES,SCREENS,RECIPE};
if(require.main===module)try{console.log(JSON.stringify(update(path.resolve(__dirname,'..'),process.argv.slice(2))));}catch(e){console.error(e.message);process.exitCode=1;}
