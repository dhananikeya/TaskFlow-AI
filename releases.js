/* TaskFlow AI | Copyright (c) 2026 Keya Dhanani. All rights reserved in original protectable material owned by Keya Dhanani. See LICENSE for permitted-use boundaries. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Releases=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const gates=[
 {key:'uat',name:'Business acceptance',detail:'Document acceptance criteria, UAT results and business owner sign-off.'},
 {key:'technical',name:'Technical validation',detail:'Record test results, integration checks and outstanding defects.'},
 {key:'change',name:'Change readiness',detail:'Confirm communication, deployment ownership and rollback readiness.'}
];
const trim=x=>String(x??'').trim();
function dateOnly(x){
 const d=new Date(x+'T00:00:00Z');if(!/^\d{4}-\d{2}-\d{2}$/.test(x)||!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==x)throw Error('Choose a valid planned date.');return x;
}
function validate(input,cases){
 const title=trim(input.title),owner=trim(input.owner),scope=trim(input.scope),rollback=trim(input.rollback),planned=dateOnly(trim(input.planned));
 if(!title||!owner||!scope||!rollback)throw Error('Title, owner, scope and rollback plan are required.');
 if(!Array.isArray(input.dependencies)||!input.dependencies.length)throw Error('Link at least one existing business request.');
 const dependencies=[...new Set(input.dependencies)];
 if(dependencies.length!==input.dependencies.length||dependencies.some(id=>!cases.some(c=>c.id===id)))throw Error('Dependencies must be unique existing requests.');
 return {title,owner,scope,rollback,planned,dependencies};
}
function create(input,cases,id,date){
 dateOnly(date);return {...validate(input,cases),id,created:date,status:'Draft',checks:{},approval:null,released:null,history:[{date,action:'Plan created',detail:'Dependencies linked; readiness gates pending.'}]};
}
function edit(plan,input,cases,date){
 if(plan.status!=='Draft')throw Error('Only draft plans can be edited.');dateOnly(date);
 const fields=validate(input,cases);
 if(JSON.stringify(fields)===JSON.stringify(Object.fromEntries(Object.keys(fields).map(k=>[k,plan[k]]))))return plan;
 return {...plan,...fields,checks:{},approval:null,history:[...plan.history,{date,action:'Plan updated',detail:'Readiness evidence reset after material change.'}]};
}
function readiness(plan,cases,date){
 dateOnly(date);const deps=plan.dependencies.map(id=>({id,case:cases.find(c=>c.id===id)||null}));
 const pending=deps.filter(x=>x.case?.stage!=='Closed');
 const blockers=pending.filter(x=>!x.case||x.case.stage==='Blocked'||x.case.due<date);
 const completed=gates.filter(g=>trim(plan.checks?.[g.key]?.evidence)).length;
 const ready=pending.length===0&&completed===gates.length;
 const overdue=plan.status!=='Released'&&plan.planned<date;
 return {deps,pending,blockers,completed,total:gates.length,ready,overdue,risk:plan.status!=='Released'&&(overdue||blockers.length>0)};
}
function check(plan,key,evidence,actor,date){
 if(plan.status!=='Draft')throw Error('Readiness evidence can be updated only in draft.');
 if(!gates.some(g=>g.key===key)||!trim(evidence)||!trim(actor))throw Error('Select a readiness gate and provide evidence and responsible reviewer.');
 dateOnly(date);return {...plan,checks:{...plan.checks,[key]:{evidence:trim(evidence),actor:trim(actor),date}},history:[...plan.history,{date,action:'Readiness recorded',detail:key+' · '+trim(actor)}]};
}
function transition(plan,action,input,cases,date){
 const actor=trim(input.actor),note=trim(input.note);dateOnly(date);
 if(!actor||!note)throw Error('Responsible actor and decision notes are required.');
 const ready=readiness(plan,cases,date);
 let next={...plan,history:[...plan.history]};
 if(action==='Approve'){
  if(plan.status!=='Draft')throw Error('Only drafts can be approved.');
  if(!ready.ready)throw Error('Complete all readiness gates and close every linked request before approval.');
  if(actor.toLowerCase()===plan.owner.toLowerCase())throw Error('Approval requires an independent reviewer different from the release owner.');
  next.status='Approved';next.approval={actor,note,date};
 }else if(action==='Reopen'){
  if(plan.status!=='Approved')throw Error('Only an approved plan can be reopened.');
  next.status='Draft';next.approval=null;next.checks={};
 }else if(action==='Mark released'){
  if(plan.status!=='Approved'||!plan.approval)throw Error('An approved plan is required before release.');
  if(!ready.ready)throw Error('Readiness requirements are no longer satisfied.');
  if(date<plan.planned)throw Error('Release cannot be marked complete before its planned date; reopen and reschedule if required.');
  next.status='Released';next.released={actor,note,date};
 }else throw Error('Unsupported release action.');
 next.history.push({date,action,detail:actor+' · '+note});return next;
}
function metrics(plans,cases,date){
 const active=plans.filter(p=>p.status!=='Released');
 const ready=active.filter(p=>readiness(p,cases,date).ready).length;
 return {active:active.length,ready,atRisk:active.filter(p=>readiness(p,cases,date).risk).length,released:plans.length-active.length};
}
function risks(plans,cases,date){
 return plans.filter(p=>p.status!=='Released').flatMap(p=>{
  const r=readiness(p,cases,date);return [...(r.overdue?[{plan:p,reason:'Planned date passed'}]:[]),...r.blockers.map(x=>({plan:p,reason:!x.case?'Missing dependency · '+x.id:(x.case.stage==='Blocked'?'Blocked dependency · ':'Overdue dependency · ')+x.id}))];
 });
}
return {gates,create,edit,readiness,check,transition,metrics,risks};
});
