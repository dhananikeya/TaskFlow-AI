/* TaskFlow AI | Copyright (c) 2026 Keya Dhanani. All rights reserved in original protectable material owned by Keya Dhanani. See LICENSE for permitted-use boundaries. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./workflow'):root.Workflow);if(typeof module==='object'&&module.exports)module.exports=api;else root.Onboarding=api;})(typeof globalThis!=='undefined'?globalThis:this,function(W){
'use strict';
const stages=['Intake','Documentation','Verification','Approval','Approved','On hold','Activated'];
const documents=[{key:'profile',name:'Business profile checklist'},{key:'agreement',name:'Service agreement checklist'},{key:'verification',name:'Operational verification checklist'}];
const services=['Business account setup','Reporting access setup','Treasury service setup'];
const trim=v=>String(v??'').trim();
function day(v){const d=new Date(v+'T00:00:00Z');if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==v)throw Error('Enter a valid calendar date.');return v;}
function requireEvidence(actor,note){if(!trim(actor)||!trim(note))throw Error('A responsible actor and meaningful evidence or notes are required.');}
function create(input,id,date){
 day(date);const name=trim(input.name),owner=trim(input.owner),context=trim(input.context),target=day(trim(input.target));
 if(!name||!owner||!context||!services.includes(input.service))throw Error('Fictional organization, owner, service and scope are required.');
 if(target<date)throw Error('Initial target cannot be earlier than intake.');
 return {id,name,owner,service:input.service,context,target,created:date,stage:'Intake',synthetic:true,docs:Object.fromEntries(documents.map(d=>[d.key,{status:'Not received'}])),approval:null,activation:null,nextContact:W.day(7,date),contacts:[],history:[{date,action:'Intake created',detail:'Assigned to '+owner}],blocker:''};
}
function readiness(c){const ds=documents.map(d=>c.docs[d.key]);return {received:ds.filter(d=>['Received','Verified'].includes(d.status)).length,verified:ds.filter(d=>d.status==='Verified').length,total:ds.length,missing:ds.filter(d=>['Not received','Rework required'].includes(d.status)).length};}
const append=(c,date,action,detail)=>({...c,history:[...c.history,{date,action,detail}]});
function doc(c,key,action,input,date){
 day(date);requireEvidence(input.actor,input.note);
 if(!documents.some(d=>d.key===key))throw Error('Unknown checklist item.');
 const previous=c.docs[key],evidence={actor:trim(input.actor),note:trim(input.note),date};
 let stage=c.stage,updated;
 if(action==='Receive'){
  if(c.stage!=='Documentation'||!['Not received','Rework required','Received'].includes(previous.status))throw Error('Collect documents during documentation.');
  updated={status:'Received',receipt:evidence};
 }else if(action==='Verify'){
  if(c.stage!=='Verification'||previous.status!=='Received')throw Error('Only received items can be verified during verification.');
  updated={...previous,status:'Verified',verification:evidence};
 }else if(action==='Require rework'){
  if(c.stage!=='Verification'||!['Received','Verified'].includes(previous.status))throw Error('Rework is recorded during verification.');
  updated={status:'Rework required',rework:evidence};stage='Documentation';
 }else throw Error('Unsupported document action.');
 return append({...c,stage,docs:{...c.docs,[key]:updated}},date,'Checklist '+action,key+' · '+evidence.actor+' · '+evidence.note);
}
function actions(c){
 const all={Intake:['Start documentation','Hold'],Documentation:['Submit for verification','Hold'],Verification:['Submit for approval','Hold'],Approval:['Approve','Return for rework','Hold'],Approved:['Activate','Return for rework','Hold'],'On hold':['Resume'],Activated:[]};
 return all[c.stage]||[];
}
function transition(c,action,input,date){
 day(date);requireEvidence(input.actor,input.note);
 if(!actions(c).includes(action))throw Error('Invalid action for '+c.stage+'.');
 const actor=trim(input.actor),note=trim(input.note),r=readiness(c);
 let next={...c};
 switch(action){
 case 'Start documentation':next.stage='Documentation';break;
 case 'Submit for verification':if(r.received!==r.total)throw Error('Receive all required checklist items before verification.');next.stage='Verification';break;
 case 'Submit for approval':if(r.verified!==r.total)throw Error('Verify all checklist items before approval.');next.stage='Approval';break;
 case 'Approve':if(r.verified!==r.total)throw Error('All checklist items must be verified.');if(actor.toLowerCase()===c.owner.toLowerCase())throw Error('An independent reviewer different from the relationship owner must approve.');next.stage='Approved';next.approval={actor,note,date};break;
 case 'Return for rework':next.stage='Documentation';next.approval=null;next.docs=Object.fromEntries(documents.map(d=>[d.key,{status:'Rework required',rework:{actor,note,date}}]));break;
 case 'Activate':if(!c.approval||r.verified!==r.total)throw Error('Independent approval and verified checklist items are required.');next.stage='Activated';next.activation={actor,note,date};break;
 case 'Hold':next.resumeStage=c.stage;next.stage='On hold';next.blocker=note;break;
 case 'Resume':next.stage=c.resumeStage;delete next.resumeStage;next.blocker='';break;
 }
 return append(next,date,action,actor+' · '+note);
}
function logContact(c,input,date){
 day(date);requireEvidence(input.actor,input.note);
 if(date<c.created)throw Error('Contact cannot precede intake.');
 return append({...c,nextContact:W.day(7,date),contacts:[...c.contacts,{date,actor:trim(input.actor),note:trim(input.note)}]},date,'Relationship follow-up',trim(input.actor)+' · '+trim(input.note));
}
function weekStart(date){day(date);const d=new Date(date+'T00:00:00Z');return W.day(-((d.getUTCDay()+6)%7),date);}
function issues(c,date){
 day(date);const r=readiness(c),open=c.stage!=='Activated';
 return [...(open&&c.target<date?['Activation target overdue']:[]),...(c.stage==='On hold'?['On hold']:[]),...(open&&r.missing>0&&['Documentation','Verification','On hold'].includes(c.stage)?['Missing checklist items']:[]),...(c.nextContact<=date?['Weekly follow-up due']:[])];
}
function reminders(clients,outbox,date){
 const week=weekStart(date);
 return clients.flatMap(c=>issues(c,date).map(kind=>({id:[c.id,week,kind].join('|'),clientId:c.id,client:c.name,kind,week,date,recipient:c.owner,message:c.name+' · '+kind+'. Review the fictional onboarding record and record follow-up.'})).filter(d=>!outbox.some(x=>x.id===d.id)));
}
function metrics(clients,date){return {active:clients.filter(c=>c.stage!=='Activated').length,activated:clients.filter(c=>c.stage==='Activated').length,overdue:clients.filter(c=>issues(c,date).includes('Activation target overdue')).length,followups:clients.filter(c=>issues(c,date).includes('Weekly follow-up due')).length,held:clients.filter(c=>c.stage==='On hold').length};}
const escalationId=c=>'REQ-ONB-'+c.id;
function escalation(c,cases,date){
 if(c.stage==='Activated'||(!issues(c,date).includes('On hold')&&!issues(c,date).includes('Activation target overdue')))throw Error('Escalation requires an open held or overdue onboarding record.');
 const id=escalationId(c);if(cases.some(x=>x.id===id))throw Error('An escalation case already exists for this client.');
 return {...W.createCase({category:'Onboarding exception',title:'Resolve onboarding exception · '+c.name,requester:'Client operations (sandbox)',source:'Synthetic onboarding '+c.id+' · '+issues(c,date).join('; ')+(c.blocker?' · '+c.blocker:''),outcome:'Investigate dependency, record resolution evidence and obtain independent case closure.'},id,date),onboardingReference:c.id};
}
return {stages,documents,services,create,readiness,doc,actions,transition,logContact,weekStart,issues,reminders,metrics,escalation,escalationId};
});
