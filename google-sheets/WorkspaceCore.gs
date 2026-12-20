/* TaskFlow AI | Copyright (c) 2026 Keya Dhanani. All rights reserved in original protectable material owned by Keya Dhanani. See LICENSE for permitted-use boundaries. */
/* Shared portable snapshot contract. Identical source in google-sheets/WorkspaceCore.gs. */
var TFWorkspace=(function(){
'use strict';
const schemas={
 'TF Tasks':['id','title','owner','due','status','priority'],
 'TF Requests':['id','title','category','team','owner','stage','created','due','closed','cycle','public_reference','onboarding_reference'],
 'TF Releases':['id','title','owner','planned','status','dependencies','gates_recorded'],
 'TF Clients':['id','name','owner','service','stage','target','next_contact','missing_checklists','verified_checklists'],
 'TF Review Drafts':['id','case_id','cycle','date','kind','recipient'],
 'TF Client Drafts':['id','client_id','week','date','kind','recipient'],
 'TF Runs':['id','workflow','date','time','status','checked','generated','findings','skipped','duration_ms']
};
const maxRows=20000,maxChunks=100,chunkSize=18000;
const arr=(s,k)=>Array.isArray(s[k])?s[k]:[];
const clean=v=>v===null||v===undefined?'':typeof v==='number'?v:String(v);
function snapshot(state,id,asOf,generatedAt){
 const tables={
 'TF Tasks':arr(state,'tasks').map(x=>[x.id,x.title,x.owner,x.due,x.status,x.priority]),
 'TF Requests':arr(state,'cases').map(x=>[x.id,x.title,x.category,x.team,x.owner,x.stage,x.created,x.due,x.closed,x.cycle,x.publicReference?.complaint_id,x.onboardingReference]),
 'TF Releases':arr(state,'releases').map(x=>[x.id,x.title,x.owner,x.planned,x.status,(x.dependencies||[]).join('|'),Object.values(x.checks||{}).filter(g=>g.evidence).length]),
 'TF Clients':arr(state,'clients').map(x=>[x.id,x.name,x.owner,x.service,x.stage,x.target,x.nextContact,Object.values(x.docs||{}).filter(d=>['Not received','Rework required'].includes(d.status)).length,Object.values(x.docs||{}).filter(d=>d.status==='Verified').length]),
 'TF Review Drafts':arr(state,'reviewOutbox').map(x=>[x.id,x.caseId,x.cycle,x.date,x.kind,x.recipient]),
 'TF Client Drafts':arr(state,'onboardOutbox').map(x=>[x.id,x.clientId,x.week,x.date,x.kind,x.recipient]),
 'TF Runs':arr(state,'automationRuns').map(x=>[x.id,x.workflow,x.date,x.time,x.status,x.checked,x.generated,x.findings,x.skipped,x.durationMs])
 };
 return validate({version:1,id,asOf,generatedAt,tables:Object.fromEntries(Object.entries(tables).map(([name,rows])=>[name,{headers:schemas[name],rows:rows.map(row=>row.map(clean))}]))});
}
function validDate(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s;}
function validate(p){
 if(!p||p.version!==1||typeof p.id!=='string'||!/^TFX-[a-zA-Z0-9-]{1,80}$/.test(p.id)||!validDate(p.asOf)||typeof p.generatedAt!=='string'||!Number.isFinite(Date.parse(p.generatedAt)))throw Error('Invalid TaskFlow snapshot metadata.');
 if(!p.tables||Object.keys(p.tables).length!==Object.keys(schemas).length)throw Error('Snapshot must contain exactly the expected tables.');
 let total=0;
 for(const [name,headers] of Object.entries(schemas)){
  const t=p.tables[name];if(!t||JSON.stringify(t.headers)!==JSON.stringify(headers)||!Array.isArray(t.rows))throw Error('Schema mismatch: '+name);
  const seen=new Set();
  for(const row of t.rows){
   if(!Array.isArray(row)||row.length!==headers.length||row.some(v=>!(typeof v==='string'&&v.length<=10000)&&!(typeof v==='number'&&Number.isFinite(v))))throw Error('Invalid row: '+name);
   if(typeof row[0]!=='string'||!row[0].trim()||seen.has(row[0]))throw Error('Missing or duplicate ID: '+name);seen.add(row[0]);
   for(let i=0;i<headers.length;i++){
    const k=headers[i],v=row[i];
    if(['due','created','closed','date','planned','target','next_contact','week'].includes(k)&&v!==''&&!validDate(v))throw Error('Invalid date in '+name+' / '+k);
    if(['gates_recorded','missing_checklists','verified_checklists','checked','generated','findings','skipped','duration_ms'].includes(k)&&!(typeof v==='number'&&v>=0))throw Error('Invalid count in '+name+' / '+k);
   }
  }
  total+=t.rows.length;
 }
 if(total>maxRows)throw Error('Snapshot exceeds '+maxRows+' total rows.');
 return p;
}
function encode(p){
 const chars=Array.from(JSON.stringify(validate(p))),chunks=[];
 for(let i=0;i<chars.length;i+=chunkSize)chunks.push('TF:'+chars.slice(i,i+chunkSize).join(''));
 if(chunks.length>maxChunks)throw Error('Snapshot exceeds transfer size limit.');
 return chunks.map((v,i)=>(i+1)+'\t'+v).join('\n');
}
function decode(rows){
 if(!Array.isArray(rows)||!rows.length||rows.length>maxChunks)throw Error('Invalid chunk count.');
 let data='';for(let i=0;i<rows.length;i++){const row=rows[i];if(Number(row[0])!==i+1||typeof row[1]!=='string'||!row[1].startsWith('TF:')||row[1].length>chunkSize*2+3)throw Error('Invalid or out-of-order import chunk '+(i+1));data+=row[1].slice(3);}
 return validate(JSON.parse(data));
}
function safeCell(v){return typeof v==='string'&&/^[\s]*[=+@-]/.test(v)?"'"+v:v;}
function derive(p){
 validate(p);const date=p.asOf,table=name=>p.tables[name].rows.map(row=>Object.fromEntries(schemas[name].map((h,i)=>[h,row[i]]))),tasks=table('TF Tasks'),cases=table('TF Requests'),releases=table('TF Releases'),clients=table('TF Clients'),runs=table('TF Runs'),flags=[];
 const add=(domain,id,title,owner,reason)=>flags.push([domain,id,title,owner||'Unassigned',reason]);
 for(const t of tasks.filter(x=>x.status!=='Done')){if(!t.owner)add('Task',t.id,t.title,t.owner,'Missing owner');if(!t.due)add('Task',t.id,t.title,t.owner,'Missing due date');if(t.due&&t.due<date)add('Task',t.id,t.title,t.owner,'Overdue');if(t.status==='Blocked')add('Task',t.id,t.title,t.owner,'Blocked');}
 for(const c of cases.filter(x=>x.stage!=='Closed')){if(!c.owner)add('Request',c.id,c.title,c.owner,'Unassigned case');if(c.due&&c.due<date)add('Request',c.id,c.title,c.owner,'SLA overdue');if(c.stage==='Blocked')add('Request',c.id,c.title,c.owner,'Blocked case');}
 const byId=new Map(cases.map(c=>[c.id,c]));
 for(const r of releases.filter(x=>x.status!=='Released')){if(r.planned<date)add('Release',r.id,r.title,r.owner,'Planned date passed');for(const key of String(r.dependencies).split('|').filter(Boolean)){const c=byId.get(key);if(!c||c.stage==='Blocked'||(c.stage!=='Closed'&&c.due&&c.due<date))add('Release',r.id,r.title,r.owner,'At-risk dependency: '+key);}}
 for(const c of clients){if(c.stage!=='Activated'&&c.target<date)add('Client',c.id,c.name,c.owner,'Activation target overdue');if(c.stage==='On hold')add('Client',c.id,c.name,c.owner,'On hold');if(['Documentation','Verification','On hold'].includes(c.stage)&&c.missing_checklists>0)add('Client',c.id,c.name,c.owner,'Missing checklist items');if(c.next_contact<=date)add('Client',c.id,c.name,c.owner,'Weekly follow-up due');}
 const summary=[['Snapshot ID',p.id],['Source as of',date],['Generated at',p.generatedAt],['Open tasks',tasks.filter(x=>x.status!=='Done').length],['Open requests',cases.filter(x=>x.stage!=='Closed').length],['Active releases',releases.filter(x=>x.status!=='Released').length],['Clients in onboarding',clients.filter(x=>x.stage!=='Activated').length],['Activated clients',clients.filter(x=>x.stage==='Activated').length],['Review reminder drafts',table('TF Review Drafts').length],['Client reminder drafts',table('TF Client Drafts').length],['Recorded automation runs',runs.length],['Generated workflow outputs',runs.filter(x=>x.status==='Completed').reduce((n,x)=>n+x.generated,0)],['Snapshot exception findings',flags.length]];
 return {summary,flags};
}
return {schemas,maxChunks,snapshot,validate,encode,decode,safeCell,derive};
})();
if(typeof module==='object'&&module.exports)module.exports=TFWorkspace;
