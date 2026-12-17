#!/usr/bin/env node
'use strict';
// One index for existing tools, not another simulation driver or score.
const fs=require('fs'),path=require('path'),cp=require('child_process');
const registry=require('./evaluation-suites.json'),root=path.resolve(__dirname,'..');
function plan(id,out,sourceRoot=root){
  const suite=registry.suites[id];if(!suite)throw Error('Unknown suite: '+id);
  if(!suite.tool)return {suite:id,...suite,automated:false};
  const env={},args=[path.join(root,suite.tool),...(suite.args||[])];
  if(suite.tool==='scripts/balance-panel.js'){
    args.push('--root',path.resolve(sourceRoot),'--seeds',require('./scorecard').parseSeeds(suite.seeds).join(','),'--policies',suite.policies.join(','),'--days',String(suite.days),'--par','8','--out',out||'<fresh-output-directory>');
  }else if(suite.seeds){
    if(path.resolve(sourceRoot)!==root)throw Error('This tool runs its own root; invoke its own evaluate.js in the frozen comparison root.');
    Object.assign(env,{SEEDS:suite.seeds,POLICIES:suite.policies.join(','),DAYS:String(suite.days),JOBS:'8',OUT:out||'<fresh-report.json>',CASE_TIMEOUT_SECONDS:'600'});
    // A suite's own switches (sim-value LANDING, SV_ARM and the bot sits it names).
    Object.assign(env,suite.env||{});
  }
  return {suite:id,...suite,automated:true,executable:process.execPath,args,env,cwd:root};
}
function main(argv=process.argv.slice(2)){
  if(!argv.length||argv[0]==='list'||argv[0]==='--help'){
    console.log('node scripts/evaluate.js list | plan <suite> | run <suite> --out <fresh-path> [--root <frozen-game-root>]');
    for(const [id,s]of Object.entries(registry.suites))console.log(`${id.padEnd(21)} ${s.question}`);return;
  }
  const [command,id]=argv;if(!['plan','run'].includes(command))throw Error('Expected list, plan or run');
  const opts={};for(let i=2;i<argv.length;i+=2){if(!['--out','--root'].includes(argv[i])||!argv[i+1])throw Error('Unknown or missing option: '+argv[i]);opts[argv[i]]=argv[i+1];}
  const p=plan(id,opts['--out']&&path.resolve(opts['--out']),opts['--root']||root);
  console.log(JSON.stringify(p,null,2));
  if(command==='plan')return;
  if(!p.automated)throw Error('This suite requires actual browser/person/device observation; use its named protocol.');
  if(p.seeds&&(!opts['--out']||fs.existsSync(path.resolve(opts['--out']))))throw Error('A fresh --out path is required; never overwrite earlier evidence.');
  const env={...process.env,...p.env};
  if(p.tool==='scripts/balance-panel.js')for(const key of ['SEEDS','POLICIES','DAYS','REGION','ORIGIN'])if(process.env[key])throw Error('Unset legacy environment override '+key+' before a panel.');
  const result=cp.spawnSync(p.executable,p.args,{cwd:p.cwd,env,stdio:'inherit'});
  if(result.error)throw result.error;process.exitCode=result.status??1;
}
module.exports={plan,registry};
if(require.main===module)try{main()}catch(e){console.error(e.message);process.exitCode=1}
