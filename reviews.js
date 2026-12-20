/* TaskFlow AI | Copyright (c) 2026 Keya Dhanani. All rights reserved in original protectable material owned by Keya Dhanani. See LICENSE for permitted-use boundaries. */
(function(root,factory){
  const api=factory(typeof module==='object'&&module.exports?require('./workflow'):root.Workflow);
  if(typeof module==='object'&&module.exports)module.exports=api;else root.Reviews=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(W){
'use strict';
const catalog=[
  {key:'ACCESS',title:'Access entitlement review',owner:'Jordan',team:'Identity & Access Operations',evidence:'Reconcile the synthetic access inventory; document exceptions and dispositions.'},
  {key:'DATA',title:'Reporting accuracy review',owner:'Maya',team:'Data & Reporting Operations',evidence:'Compare sample report totals to source records; retain reconciliation evidence.'},
  {key:'PROCESS',title:'Process documentation review',owner:'Alex',team:'Business Process Operations',evidence:'Validate process maps, owners and acceptance criteria; record any changes.'},
  {key:'CONTROL',title:'Operational control review',owner:'Sam',team:'Operational Controls',evidence:'Review sample control evidence and document exceptions, remediation or approval.'}
];
function validDate(value){
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))throw Error('Enter a valid calendar date.');
  const d=new Date(value+'T00:00:00Z');
  if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==value)throw Error('Enter a valid calendar date.');
  return value;
}
function cycle(year,half){
  if(!Number.isInteger(year)||year<2000||year>2099||!['H1','H2'].includes(half))throw Error('Choose a year from 2000–2099 and H1 or H2.');
  return {id:year+'-'+half,launch:year+(half==='H1'?'-06-01':'-12-01'),due:year+(half==='H1'?'-06-30':'-12-31')};
}
function caseId(c,item){return 'REV-'+c.id+'-'+item.key;}
function plan(cases,year,half,date){
  validDate(date);
  const c=cycle(year,half);
  const rows=catalog.map(item=>{
    const id=caseId(c,item),existing=cases.find(x=>x.id===id);
    return {...item,id,existing:existing||null};
  });
  return {cycle:c,available:date>=c.launch,rows,missing:rows.filter(x=>!x.existing).length};
}
function launch(cases,year,half,date){
  const p=plan(cases,year,half,date);
  if(!p.available)throw Error('Cycle opens on '+p.cycle.launch+'.');
  const created=p.rows.filter(x=>!x.existing).map(item=>{
    let c=W.createCase({category:'Semiannual review',title:item.title+' · '+p.cycle.id,source:'Scheduled synthetic review: '+item.evidence,requester:'Operations governance',outcome:'Record evidence, resolve exceptions and obtain independent approval.'},item.id,date);
    c={...c,due:p.cycle.due,team:item.team,cycle:p.cycle.id,reviewKey:item.key,history:[{date,action:'Created',detail:'Scheduled cycle '+p.cycle.id+' · routed to '+item.team+' · due '+p.cycle.due}]};
    return W.transition(c,'Assign',{actor:item.owner},date);
  });
  return {created,cases:[...cases,...created],skipped:p.rows.length-created.length,cycle:p.cycle};
}
function reminders(cases,outbox,date,cycleId){
  validDate(date);
  return cases.filter(c=>c.cycle===cycleId&&c.category==='Semiannual review'&&c.stage!=='Closed').flatMap(c=>{
    const kind=c.due<date?'Overdue escalation':c.due<=W.day(7,date)?'Due within 7 days':null;
    if(!kind)return [];
    const id=[c.id,date,kind].join('|');
    if(outbox.some(x=>x.id===id))return [];
    return [{id,date,caseId:c.id,cycle:c.cycle,kind,recipient:kind==='Overdue escalation'?c.team:c.owner||c.team,owner:c.owner,due:c.due,message:c.title+' · '+kind+' · due '+c.due+'. Review current stage and take action.'}];
  });
}
return {catalog,cycle,plan,launch,reminders};
});
