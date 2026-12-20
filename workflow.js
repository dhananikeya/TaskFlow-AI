/* TaskFlow AI | Copyright (c) 2026 Keya Dhanani. All rights reserved in original protectable material owned by Keya Dhanani. See LICENSE for permitted-use boundaries. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Workflow=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const templates={
'Onboarding exception':{team:'Client Operations (sandbox)',sla:3,steps:['Intake','Assigned','In progress','Review','Closed'],review:'Confirm the simulated dependency was addressed and record an independent decision.'},
'Public complaint exercise':{team:'Customer Operations (sandbox)',sla:5,steps:['Intake','Assigned','In progress','Review','Closed'],review:'Verify simulated investigation and evidence; public CFPB response is reference data only.'},
'Semiannual review':{team:'Operational Controls',sla:30,steps:['Intake','Assigned','In progress','Review','Closed'],review:'Confirm review evidence, documented exceptions and independent approval.'},
'Access request':{team:'Identity & Access Operations',sla:3,steps:['Intake','Assigned','In progress','Review','Closed'],review:'Confirm access decision and evidence; reviewer must differ from owner.'},
'Reporting discrepancy':{team:'Data & Reporting Operations',sla:2,steps:['Intake','Assigned','In progress','Review','Closed'],review:'Verify reconciliation evidence and accept or reject the correction.'},
'Process change':{team:'Business Process Operations',sla:5,steps:['Intake','Assigned','In progress','Review','Closed'],review:'Confirm documented impact and acceptance criteria.'},
'Control exception':{team:'Operational Controls',sla:1,steps:['Intake','Assigned','In progress','Review','Closed'],review:'Review remediation evidence and document the closure decision.'}
};
const businessDate=()=>new Date().toLocaleDateString('en-CA');
const day=(n,date=businessDate())=>{const x=new Date(date+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
function createCase(input,id,date=businessDate()){
const template=templates[input.category];
if(!template||typeof input.title!=='string'||!input.title.trim()||typeof input.source!=='string'||!input.source.trim())throw Error('Category, title and source details are required.');
return {id,title:input.title.trim(),category:input.category,source:input.source.trim(),requester:String(input.requester||'').trim(),outcome:String(input.outcome||'').trim(),team:template.team,created:date,due:day(template.sla,date),stage:'Intake',owner:'',reviewer:'',blocker:'',resolution:'',history:[{date,action:'Created',detail:'Routed to '+template.team}]};
}
const nextActions={Intake:['Assign'],Assigned:['Start','Block'],'In progress':['Submit for review','Block'],Blocked:['Resume'],Review:['Approve and close','Return for rework'],Closed:[]};
function transition(c,action,input={},date=businessDate()){
if(!nextActions[c.stage]?.includes(action))throw Error('Invalid transition for '+c.stage);
const note=String(input.note||'').trim(),actor=String(input.actor||'').trim();
const next={...c,history:[...c.history]};
switch(action){
case 'Assign':if(!actor)throw Error('Provide an accountable owner.');next.owner=actor;next.stage='Assigned';break;
case 'Start':if(!c.owner)throw Error('Assign an owner before starting.');next.stage='In progress';break;
case 'Block':if(!note)throw Error('Document the blocker.');next.resumeStage=c.stage;next.stage='Blocked';next.blocker=note;break;
case 'Resume':if(!note)throw Error('Document how the blocker was resolved.');next.stage=c.resumeStage||'In progress';next.blocker='';delete next.resumeStage;break;
case 'Submit for review':if(!note)throw Error('Provide resolution evidence before review.');next.resolution=note;next.stage='Review';next.reviewer='';break;
case 'Approve and close':if(!actor||actor.toLowerCase()===c.owner.trim().toLowerCase())throw Error('Enter an independent reviewer, different from the owner.');if(!note)throw Error('Record the approval decision.');next.reviewer=actor;next.stage='Closed';next.closed=date.slice(0,10);break;
case 'Return for rework':if(!actor||actor.toLowerCase()===c.owner.trim().toLowerCase())throw Error('An independent reviewer is required.');if(!note)throw Error('Explain the required rework.');next.reviewer=actor;next.stage='In progress';break;
}
next.history.push({date,action,detail:[actor,note].filter(Boolean).join(' · ')||'Stage updated'});return next;
}
const breach=(c,date)=>c.stage==='Closed'?c.closed>c.due:c.due<date;
function caseMetrics(cases,date){const open=cases.filter(c=>c.stage!=='Closed');return {open:open.length,review:open.filter(c=>c.stage==='Review').length,blocked:open.filter(c=>c.stage==='Blocked').length,breached:open.filter(c=>breach(c,date)).length,closed:cases.length-open.length};}
function exceptions(cases,date){return cases.filter(c=>c.stage!=='Closed').flatMap(c=>[
...(breach(c,date)?[{case:c,control:'SLA overdue',action:'Escalate to '+c.team}]:[]),
...(c.stage==='Blocked'?[{case:c,control:'Blocked case',action:c.blocker}]:[]),
...(!c.owner?[{case:c,control:'Unassigned case',action:'Assign an accountable owner'}]:[])
]);}
function analytics(cases,date){
const stages=['Intake','Assigned','In progress','Blocked','Review','Closed'];
const closed=cases.filter(c=>c.stage==='Closed'&&c.closed&&c.created);
const onTime=closed.filter(c=>c.closed<=c.due).length;
const days=(a,b)=>(Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000;
const open=cases.filter(c=>c.stage!=='Closed');
const dueSoon=open.filter(c=>c.due>=date&&days(date,c.due)<=2).length;
const teams=[...new Set([...Object.values(templates).map(t=>t.team),...cases.map(c=>c.team)])].map(team=>{const list=cases.filter(c=>c.team===team),active=list.filter(c=>c.stage!=='Closed');return {team,total:list.length,open:active.length,blocked:active.filter(c=>c.stage==='Blocked').length,overdue:active.filter(c=>breach(c,date)).length,closed:list.length-active.length};});
return {total:cases.length,closed:closed.length,onTime,onTimeRate:closed.length?Math.round(onTime/closed.length*100):null,avgCycleDays:closed.length?Math.round(closed.reduce((n,c)=>n+days(c.created,c.closed),0)/closed.length*10)/10:null,dueSoon,stages:stages.map(stage=>({stage,count:cases.filter(c=>c.stage===stage).length})),teams};
}
function queueReport(cases,date){const m=caseMetrics(cases,date);return ['Workflow status — '+date, m.open+' open · '+m.review+' awaiting review · '+m.breached+' overdue · '+m.closed+' closed','Exceptions:',...(exceptions(cases,date).map(x=>'- '+x.case.id+' '+x.case.title+': '+x.control+' — '+x.action))].join('\n')}
return {templates,day,createCase,transition,nextActions,breach,caseMetrics,exceptions,analytics,queueReport};
});
