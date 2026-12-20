/* TaskFlow AI | Copyright (c) 2026 Keya Dhanani. All rights reserved in original protectable material owned by Keya Dhanani. See LICENSE for permitted-use boundaries. */
(function(root,factory){
 const load=name=>typeof module==='object'&&module.exports?require('./'+name):root[({reviews:'Reviews',onboarding:'Onboarding',workflow:'Workflow',core:'TaskFlow',releases:'Releases'})[name]];
 const api=factory(load('reviews'),load('onboarding'),load('workflow'),load('core'),load('releases'));
 if(typeof module==='object'&&module.exports)module.exports=api;else root.Automation=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(R,O,W,C,L){
'use strict';
const catalog=[
 {id:'cycle-launch',name:'Semiannual review generation',scope:'Task & case management',trigger:'On demand · H1/H2',unit:'Review case',description:'Create assigned review cases for a selected cycle; preserve existing records.',manual:8,assisted:2},
 {id:'review-reminders',name:'Review reminder scan',scope:'Task & case management',trigger:'On demand · daily',unit:'Reminder draft',description:'Draft follow-up for upcoming or overdue review deadlines.',manual:4,assisted:1},
 {id:'onboarding-reminders',name:'Client follow-up scan',scope:'Client operations',trigger:'On demand · weekly',unit:'Reminder draft',description:'Draft weekly client follow-ups and onboarding exceptions.',manual:4,assisted:1},
 {id:'control-scan',name:'Operational exception scan',scope:'Cross-workstream',trigger:'On demand · daily',unit:'Finding',description:'Snapshot current request, task, release and onboarding exceptions.',manual:null,assisted:null},
 {id:'release-readiness',name:'Release readiness scan',scope:'Release management',trigger:'On demand · before release',unit:'Plan evaluated',description:'Evaluate linked dependencies and evidence gates without approving releases.',manual:null,assisted:null}
];
function base(id,params,date,runId,time){
 return {id:runId,workflow:id,params:{...params},date,time,status:'Failed',checked:0,generated:0,findings:0,skipped:0,outputs:[],message:''};
}
const list=(x,k)=>Array.isArray(x[k])?x[k]:[];
function execute(state,id,params,date,runId,time){
 const run=base(id,params||{},date,runId,time),changes={};
 try{
  if(!catalog.some(w=>w.id===id))throw Error('Unknown workflow.');
  const cases=list(state,'cases'),tasks=list(state,'tasks'),clients=list(state,'clients'),plans=list(state,'releases');
  const year=Number(params?.year),half=params?.half;
  let added=[];
  if(id==='cycle-launch'){
   const p=R.plan(cases,year,half,date),result=R.launch(cases,year,half,date);
   changes.cases=result.cases;run.checked=p.rows.length;run.skipped=result.skipped;added=result.created.map(c=>({id:c.id,kind:'Review case',detail:c.title+' · '+c.owner+' · due '+c.due}));run.message=added.length+' assigned review case(s) created; '+run.skipped+' existing preserved.';
  }else if(id==='review-reminders'){
   const p=R.plan(cases,year,half,date);
   if(!p.available)throw Error('Cycle opens on '+p.cycle.launch+'.');
   const existing=list(state,'reviewOutbox'),drafts=R.reminders(cases,existing,date,p.cycle.id);
   run.checked=cases.filter(c=>c.category==='Semiannual review'&&c.cycle===p.cycle.id&&c.stage!=='Closed').length;changes.reviewOutbox=[...existing,...drafts];added=drafts.map(x=>({id:x.id,kind:x.kind,detail:x.caseId+' · '+x.recipient}));
   run.message=added.length+' local review reminder draft(s) created; no messages delivered.';
  }else if(id==='onboarding-reminders'){
   const existing=list(state,'onboardOutbox'),drafts=O.reminders(clients,existing,date);run.checked=clients.length;changes.onboardOutbox=[...existing,...drafts];added=drafts.map(x=>({id:x.id,kind:x.kind,detail:x.client+' · '+x.recipient}));
   run.message=added.length+' weekly local reminder draft(s) created; no messages delivered.';
  }else if(id==='control-scan'){
   const findings=[...W.exceptions(cases,date).map(x=>({id:x.case.id,kind:x.control,detail:x.action})),...C.exceptions(tasks,date).map(x=>({id:x.task.id,kind:x.control,detail:x.action})),...L.risks(plans,cases,date).map(x=>({id:x.plan.id,kind:'Release risk',detail:x.reason})),...clients.flatMap(c=>O.issues(c,date).map(reason=>({id:c.id,kind:'Onboarding risk',detail:reason})))];
   run.checked=cases.length+tasks.length+plans.length+clients.length;run.findings=findings.length;run.outputs=findings;run.status='Completed';run.message=run.findings+' exception finding(s) recorded; source records unchanged.';return {run,changes};
  }else if(id==='release-readiness'){
   const active=plans.filter(p=>p.status!=='Released');
   run.checked=active.length;run.outputs=active.map(p=>{const r=L.readiness(p,cases,date);return {id:p.id,kind:r.ready?'Readiness complete':'Not ready',detail:r.completed+'/'+r.total+' gates · '+r.pending.length+' pending dependencies'+(r.risk?' · at risk':'')};});
   run.findings=run.outputs.filter(x=>x.kind==='Not ready').length;run.status='Completed';run.message=run.checked+' active release plan(s) evaluated; '+run.findings+' not ready. No approvals or executions performed.';return {run,changes};
  }
  run.generated=added.length;run.outputs=added;run.status=added.length?'Completed':'No changes';return {run,changes};
 }catch(error){return {run:{...base(id,params||{},date,runId,time),message:error.message},changes:{}};}
}
function summary(runs){
 const unique=[...new Map(runs.map(r=>[r.id,r])).values()];
 return {runs:unique.length,completed:unique.filter(r=>r.status==='Completed').length,noChanges:unique.filter(r=>r.status==='No changes').length,failed:unique.filter(r=>r.status==='Failed').length,generated:unique.filter(r=>r.status==='Completed').reduce((n,r)=>n+(Number.isFinite(r.generated)?r.generated:0),0)};
}
function assumptions(){
 return {hourlyRate:40,periodCost:0,workflows:Object.fromEntries(catalog.filter(x=>x.manual!==null).map(x=>[x.id,{manual:x.manual,assisted:x.assisted}]))};
}
function validNumber(value,label){if(value===''||value===null||value===undefined||!Number.isFinite(Number(value))||Number(value)<0)throw Error(label+' must be a finite nonnegative number.');return Number(value);}
function roi(runs,input){
 const hourlyRate=validNumber(input.hourlyRate,'Hourly labor rate'),periodCost=validNumber(input.periodCost,'Period cost'),unique=[...new Map(runs.map(r=>[r.id,r])).values()];
 const rows=catalog.filter(w=>w.manual!==null).map(w=>{
  const a=input.workflows?.[w.id]||{},manual=validNumber(a.manual,w.name+' manual minutes'),assisted=validNumber(a.assisted,w.name+' assisted minutes');
  const count=unique.filter(r=>r.status==='Completed'&&r.workflow===w.id&&Number.isInteger(r.generated)&&r.generated>=0).reduce((n,r)=>n+r.generated,0);
  return {id:w.id,name:w.name,unit:w.unit,count,manual,assisted,manualMinutes:count*manual,assistedMinutes:count*assisted,netMinutes:count*(manual-assisted)};
 });
 const outputs=rows.reduce((n,r)=>n+r.count,0),manualMinutes=rows.reduce((n,r)=>n+r.manualMinutes,0),assistedMinutes=rows.reduce((n,r)=>n+r.assistedMinutes,0),netMinutes=manualMinutes-assistedMinutes,hours=netMinutes/60,laborValue=hours*hourlyRate,netValue=laborValue-periodCost;
 return {rows,outputs,manualMinutes,assistedMinutes,netMinutes,hours,laborValue,netValue,roiPercent:periodCost>0?netValue/periodCost*100:null,hourlyRate,periodCost};
}
return {catalog,execute,summary,assumptions,roi};
});
