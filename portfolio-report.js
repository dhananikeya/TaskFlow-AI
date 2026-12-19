/* Read-only aggregation of distinct local registers. Never rewrites the legacy store. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PortfolioReport=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
function parseLegacy(raw){
 if(raw===null||raw===undefined)return {available:false,reason:'Operations studio has not initialized a saved register on this browser.',tasks:[],cases:[],events:[]};
 try{
  const s=JSON.parse(raw);
  if(!Array.isArray(s.tasks)||!Array.isArray(s.cases)||!Array.isArray(s.events))throw Error('Incomplete register.');
  if(s.tasks.some(t=>!t||typeof t.id!=='string'||typeof t.owner!=='string'||typeof t.status!=='string'||typeof t.blocker!=='string')||s.cases.some(c=>!c||typeof c.id!=='string'||typeof c.stage!=='string'||typeof c.owner!=='string'))throw Error('Unexpected record shape.');
  return {available:true,reason:'',tasks:s.tasks,cases:s.cases,events:s.events};
 }catch(e){return {available:false,reason:'Original register cannot be read safely; open the operations studio to inspect its data.',tasks:[],cases:[],events:[]}}
}
function build(enterpriseState,legacyRaw,day,cycle,engines){
 const {Enterprise:E,Release:R,TaskFlow:C,Workflow:W}=engines;
 const s=enterpriseState,legacy=parseLegacy(legacyRaw),m=E.metrics(s,day,cycle),r=R.metrics(s.releases||[],day,s.tasks),rel=E.relationshipMetrics(s.clients,day);
 const row=(register,total,open,completed,blocked,overdue,coverage)=>({register,total,open,completed,blocked,overdue,coverage});
 const rows=[row('Responsibility library',m.total,m.open,m.verified,m.blockedTasks,m.overdue,'Selected review cycle'),row('Client onboarding',m.clientTotal,m.active,m.activated,m.blockedClients,m.overdueClients,'All tracked clients'),row('Release plans',r.total,r.total-r.released,r.released,r.blocked,r.overdue,'All release plans'),row('Relationship commitments',rel.total,rel.open,rel.completed,rel.escalated,rel.overdue,'All commitment records · '+rel.cancelled+' cancelled; escalated shown as blocked')];
 const clientIds=new Set(s.clients.map(c=>c.id));
 let flags=E.controls({...s,tasks:s.tasks.filter(t=>t.cycle===cycle)},day).map(f=>({...f,source:f.source||(clientIds.has(f.id)?'Client onboarding':'Responsibility library')}));
 flags.push(...R.exceptions(s.releases||[],day,s.tasks).map(f=>({...f,source:'Release management'})));
 if(legacy.available){
  const t=C.metrics(legacy.tasks,day),c=W.caseMetrics(legacy.cases,day);
  rows.push(row('Daily task studio',t.total,t.total-t.done,t.done,t.blocked,t.overdue,'Saved local tasks'),row('Request/case queue',legacy.cases.length,c.open,c.closed,c.blocked,c.breached,'Saved local cases'));
  flags.push(...C.exceptions(legacy.tasks,day).map(f=>({source:'Daily task studio',id:f.task.id,owner:f.task.owner||'Unassigned',kind:f.control,detail:f.action})),...W.exceptions(legacy.cases,day).map(f=>({source:'Request/case queue',id:f.case.id,owner:f.case.owner||'Unassigned',kind:f.control,detail:f.action})));
 }
 const audit=[...s.audit.map(a=>({source:'Enterprise portal',at:a.at,event:a.event,id:a.id,detail:a.detail})),...legacy.events.filter(e=>e&&typeof e.time==='string').map(e=>({source:'Operations studio',at:e.time,event:String(e.msg||'Change'),id:String(e.after?.id||e.before?.id||''),detail:''}))].sort((a,b)=>String(b.at).localeCompare(String(a.at)));
 return {day,cycle,rows,flags,audit,legacyAvailable:legacy.available,legacyReason:legacy.reason};
}
return {parseLegacy,build};
});
