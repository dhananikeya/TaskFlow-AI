/* TaskFlow AI | Copyright (c) 2026 Keya Dhanani. All rights reserved in original protectable material owned by Keya Dhanani. See LICENSE for permitted-use boundaries. */
(function(root,factory){
 const load=(name,key)=>typeof module==='object'&&module.exports?require('./'+name):root[key];
 const api=factory(load('workflow','Workflow'),load('core','TaskFlow'),load('releases','Releases'),load('onboarding','Onboarding'),load('automation','Automation'));
 if(typeof module==='object'&&module.exports)module.exports=api;else root.StakeholderReport=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(W,C,L,O,A){
'use strict';
const rows=(s,k)=>Array.isArray(s[k])?s[k]:[];
const sections=['Requests','Daily tasks','Release plans','Client relationships'];
const urgency=reason=>/overdue|blocked|on hold|planned date passed|missing dependency/i.test(reason)?'Escalate':'Follow up';
function snapshot(state,date){
 const cases=rows(state,'cases'),tasks=rows(state,'tasks'),plans=rows(state,'releases'),clients=rows(state,'clients'),runs=rows(state,'automationRuns');
 const findings=[];
 const add=(area,r,title,reason,action,due)=>findings.push({area,id:r.id,title,owner:r.owner||'Unassigned',due:due||'',reason,action,priority:urgency(reason)});
 for(const x of W.exceptions(cases,date))add('Requests',x.case,x.case.title,x.control,x.action||'Review case and document resolution',x.case.due);
 for(const x of C.exceptions(tasks,date))add('Daily tasks',x.task,x.task.title,x.control,x.action,x.task.due);
 for(const x of L.risks(plans,cases,date))add('Release plans',x.plan,x.plan.title,x.reason,'Review dependency or replan with change owner',x.plan.planned);
 const clientActions={'Activation target overdue':'Confirm recovery plan and target date','On hold':'Resolve documented hold before resuming','Missing checklist items':'Obtain and verify outstanding evidence','Weekly follow-up due':'Contact client and record next commitment'};
 for(const c of clients)for(const reason of O.issues(c,date))add('Client relationships',c,c.name,reason,clientActions[reason],reason==='Weekly follow-up due'?c.nextContact:c.target);
 findings.sort((a,b)=>(a.priority==='Escalate'?0:1)-(b.priority==='Escalate'?0:1)||(a.due||'9999').localeCompare(b.due||'9999')||a.area.localeCompare(b.area)||a.id.localeCompare(b.id)||a.reason.localeCompare(b.reason));
 const unique=f=>new Set(f.map(x=>x.area+'|'+x.id)).size;
 const rq=W.caseMetrics(cases,date),ta=C.metrics(tasks,date),rel=L.metrics(plans,cases,date),cl=O.metrics(clients,date),auto=A.summary(runs);
 const portfolios=[
  {area:sections[0],active:rq.open,completed:rq.closed,description:'Open / closed requests'},
  {area:sections[1],active:ta.total-ta.done,completed:ta.done,description:'Open / completed tasks'},
  {area:sections[2],active:rel.active,completed:rel.released,description:'Active / released plans'},
  {area:sections[3],active:cl.active,completed:cl.activated,description:'In onboarding / activated clients'}
 ].map(x=>({...x,findings:findings.filter(f=>f.area===x.area).length,affected:unique(findings.filter(f=>f.area===x.area))}));
 return {date,findings,portfolios,openWork:portfolios.reduce((n,x)=>n+x.active,0),affected:unique(findings),escalations:unique(findings.filter(x=>x.priority==='Escalate')),awaitingReview:rq.review,followups:cl.followups,automations:auto};
}
function filter(report,area='All workstreams',priority='All priorities'){
 return report.findings.filter(x=>(area==='All workstreams'||x.area===area)&&(priority==='All priorities'||x.priority===priority));
}
function csv(findings){
 const quote=x=>'"'+String(x??'').replace(/^[\s]*[=+@-]/,"'$&").replace(/"/g,'""')+'"';
 return [['Priority','Workstream','Record ID','Record','Owner','Commitment date','Finding','Recommended action'],...findings.map(x=>[x.priority,x.area,x.id,x.title,x.owner,x.due,x.reason,x.action])].map(r=>r.map(quote).join(',')).join('\r\n');
}
function brief(r){
 return ['TASKFLOW AI | STAKEHOLDER BRIEF','As of '+r.date+' · Synthetic workspace snapshot','',
 'EXECUTIVE SUMMARY',
 r.openWork+' active register records (linked records may overlap). '+r.findings.length+' current findings across '+r.affected+' affected records; '+r.escalations+' records flagged for escalation.',
 r.awaitingReview+' requests awaiting independent review; '+r.followups+' client follow-ups due.',
 '', 'WORKSTREAM STATUS',...r.portfolios.map(x=>x.area+': '+x.active+' active | '+x.completed+' completed | '+x.findings+' findings'),
 '', 'DECISIONS & FOLLOW-UP',...(r.findings.length?r.findings.map(x=>x.priority+' | '+x.id+' | '+x.title+' | '+x.owner+' | '+(x.due||'No date')+' | '+x.reason+' — '+x.action):['No active control findings.']),
 '', 'RECORDED AUTOMATION ACTIVITY (ALL TIME)',r.automations.runs+' runs | '+r.automations.generated+' generated outputs | '+r.automations.failed+' failed',
 '', 'Scope: current browser-local records, not historical trends, actual customer outcomes or measured business savings. Priorities are illustrative control rules; no notifications are sent.'].join('\n');
}
return {sections,snapshot,filter,csv,brief};
});
