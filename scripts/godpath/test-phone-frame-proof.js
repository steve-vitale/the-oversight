'use strict';
// The standing phone proof (docs/PHONE-FRAME.md): one play-loop day, by
// trusted touch, at 390x736 and 390x844, matched to the bytes this checkout
// serves. Rejection fixtures: the old field-screen receipt, a tampered
// receipt, a missing stage, and the old failures (a scrolling page, a scene
// clipped behind the message, stale code, paging that costs), a stop with no
// village card, a fight back on the classic grid and an escape that never fled;
// since 2026-12-23 a pack or talk back on the classic sheet or field chat.
const fs=require('fs'),path=require('path'),K=require('./lib'),P=require('../phone-frame-proof-update'),T=K.reporter('Phone frame proof');
try{
 const proof=JSON.parse(fs.readFileSync(path.join(K.ROOT,'scripts/phone-frame-proof.json'),'utf8'));
 T.ok('both actual target phone sizes are retained',proof.receipts.length===2&&proof.receipts.map(r=>r.height).sort().join(',')==='736,844');
 T.ok('the proof was made by the play-loop recipe and this validator',!!proof.sources[P.RECIPE]&&!!proof.sources['scripts/phone-frame-proof-update.js']);
 const stale=Object.keys(proof.sources).filter(rel=>P.normalized(path.join(K.ROOT,rel))!==proof.sources[rel]);
 T.ok('every retained browser input matches current source',stale.length===0,stale);
 T.ok('all current boot inputs are covered',Object.keys(P.expectedInputs(K.ROOT)).every(rel=>proof.sources[rel]));
 T.ok('receipt identity declares portable text normalization',proof.receiptHashNormalization==='lf-v1');
 const texts=proof.receipts.map(e=>fs.readFileSync(path.join(K.ROOT,e.path),'utf8'));
 proof.receipts.forEach((e,i)=>T.ok('retained receipt bytes walk the play-loop day by touch '+e.height,P.checkReceipt(K.ROOT,e,texts[i])===e.height));
 const actual=JSON.parse(texts[0]);
 const reason=(change)=>{const bad=structuredClone(actual);change(bad);try{P.validateReceipt(K.ROOT,bad);return null;}catch(e){return e.message;}};
 const row=(r,label)=>r.trace.find(t=>t.label===label);
 // Tampered: the bytes differ from the retained hash, though the edit alone
 // would still validate (the dawn map's message is not checked).
 const tampered=JSON.parse(texts[0]);tampered.trace[0].message+=' (edited)';
 let tamperedWhy=null;try{P.checkReceipt(K.ROOT,proof.receipts[0],JSON.stringify(tampered,null,1)+'\n');}catch(e){tamperedWhy=e.message;}
 T.ok('a tampered receipt cannot pass',/differ from the retained proof/.test(tamperedWhy||''),tamperedWhy);
 // Missing: drop the dawn map; nothing else in the day refers to it.
 const missing=reason(r=>{r.trace.splice(0,1);});
 T.ok('a receipt missing a stage cannot pass',/does not walk the play-loop day/.test(missing||''),missing);
 const old=JSON.parse(fs.readFileSync(path.join(K.ROOT,'evidence/2026-11-28/assignment-refusal/standard-736-r1.json'),'utf8'));
 let oldWhy=null;try{P.validateReceipt(K.ROOT,old);}catch(e){oldWhy=e.message;}
 T.ok('the old field-screen journey cannot pass the play-loop gate',!!oldWhy,oldWhy);
 T.ok('the old long scrolling layout cannot pass this gate',!!reason(r=>{row(r,'travel').scroll[2]=3693;}));
 T.ok('a scene clipped behind the message cannot pass this gate',!!reason(r=>{const t=row(r,'travel');t.rects['.pl-art'].bottom=t.rects['.pl-title'].y+25;}));
 T.ok('stale browser code cannot pass by showing a new build label',!!reason(r=>{const key=Object.keys(r.networkInputs).find(k=>k.startsWith('/src/js/playloop.js'));r.networkInputs[key].normalizedSha256='0'.repeat(64);}));
 T.ok('reply paging cannot quietly consume resources',!!reason(r=>{row(r,'paged choices').kcal--;}));
 T.ok('a Wait that never hands the turn back cannot pass',!!reason(r=>{row(r,'Wait resolved').player.moves=0;}));
 T.ok('Continue must be a fresh page on the saved dawn',!!reason(r=>{row(r,'Continue after reload').fresh=false;})&&!!reason(r=>{row(r,'Continue after reload').saved.kcal++;}));
 T.ok('a desktop click cannot stand in for touch',!!reason(r=>{row(r,'monster met').touches[0].trusted=false;}));
 T.ok('a stop whose village card was never chosen cannot pass',!!reason(r=>{row(r,'village card').vcTapped=null;})&&!!reason(r=>{row(r,'village card').ticks=row(r,'travel').ticks;}));
 T.ok('a fight on the classic field grid cannot pass',!!reason(r=>{row(r,'zero moves one action').screen='field';}));
 T.ok('zero moves still offering a step cannot pass',!!reason(r=>{row(r,'zero moves one action').controls.push({id:null,data:'plFc=move:back',text:'Step back',disabled:false});}));
 T.ok('an escape that never fled cannot pass',!!reason(r=>{row(r,'escape').fled=false;}));
 T.ok('a pack that wore nothing cannot pass',!!reason(r=>{row(r,'pack worn').worn=row(r,'pack open').worn.slice();}));
 // Since 2026-12-23 the pack and the talk are drawn in the evening fire's frame.
 T.ok('a pack on the classic sheet cannot pass',!!reason(r=>{row(r,'pack open').screen='field';}));
 T.ok('a talk back in the classic field chat cannot pass',!!reason(r=>{row(r,'conversation choices').screen='field';}));
 T.ok('a reply the talk never heard cannot pass',!!reason(r=>{row(r,'real reply').talk.said=row(r,'conversation choices').talk.said;}));
 T.ok('paging that changes the talk cannot pass',!!reason(r=>{row(r,'paged choices').talk.said++;}));
}catch(e){T.ok('current phone evidence is required; follow docs/PHONE-FRAME.md',false,e.message);}
T.done();
