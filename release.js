/* Release plans: dependency graph, readiness checks, independent go/no-go and evidence. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Release=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const categories=['Requirements','Configuration','UAT','Rollback','Communications','Readiness','Other'];
const requiredCategories=['UAT','Rollback','Communications'];
const norm=x=>String(x||'').trim().toLowerCase();
const needed=(x,label,max=1000)=>{if(typeof x!=='string'||!x.trim()||x.trim().length>max)throw Error(label+' is required (max '+max+' characters).');return x.trim()};
const date=x=>{if(typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x)||!Number.isFinite(Date.parse(x+'T00:00:00Z'))||new Date(x+'T00:00:00Z').toISOString().slice(0,10)!==x)throw Error('Invalid release calendar date.');return x};
const copy=x=>JSON.parse(JSON.stringify(x));
const same=(a,b)=>norm(a)===norm(b);
function append(p,action,actor,note,now,recordId=p.id){p.history.push({date:now,action,actor,note,recordId});return p;}
function create(input,id,now,areas){
 date(now);const owner=needed(input.owner,'Release owner',200),reviewer=needed(input.reviewer,'Approver',200);
 if(same(owner,reviewer))throw Error('Release approver must be independent from release owner.');
 if(!areas.includes(input.area))throw Error('Select a valid business area.');
 const target=date(input.target);if(target<now)throw Error('Release target cannot precede creation.');
 const p={id:needed(id,'Release ID',200),title:needed(input.title,'Release title',200),area:input.area,description:needed(input.description,'Release scope'),owner,reviewer,target,rollback:needed(input.rollback,'Rollback plan'),created:now,status:'Planning',tasks:[],history:[],submittedAt:'',approvedAt:'',releasedAt:'',approvalEvidence:''};
 return append(p,'Plan created',owner,p.description,now);
}
function planning(p){if(p.status!=='Planning')throw Error('Release plan is locked outside Planning. Return for rework first.');}
function dependencies(p,taskId,ids){
 if(!Array.isArray(ids)||ids.some(x=>typeof x!=='string')||new Set(ids).size!==ids.length)throw Error('Dependency IDs must be unique.');
 if(ids.includes(taskId)||ids.some(x=>!p.tasks.some(t=>t.id===x)))throw Error('Unknown or self dependency.');
 const graph=Object.fromEntries(p.tasks.map(t=>[t.id,t.dependencies||[]]));graph[taskId]=ids;
 const visiting=new Set(),done=new Set();
 function dfs(x){if(visiting.has(x))throw Error('Circular release dependency.');if(done.has(x))return;visiting.add(x);for(const y of graph[x]||[])dfs(y);visiting.delete(x);done.add(x)}
 for(const x of Object.keys(graph))dfs(x);return ids.slice();
}
function itemFields(p,input,id,now,responsibilities,old){
 date(now);const owner=needed(input.owner,'Task owner',200);
 if(same(owner,p.reviewer))throw Error('Release approver cannot own a release task.');
 const due=date(input.due);if(due>p.target||due<p.created)throw Error('Task due date must fall between release creation and target.');
 if(!categories.includes(input.category))throw Error('Select a valid readiness category.');
 const link=String(input.responsibilityId||'').trim();if(link&&!responsibilities.some(t=>t.id===link))throw Error('Linked responsibility does not exist.');
 return {...old,id,title:needed(input.title,'Task title',200),owner,due,category:input.category,dependencies:dependencies(p,id,input.dependencies||[]),responsibilityId:link,status:'Open',evidence:'',blocker:'',completedAt:''};
}
function addTask(p,input,id,now,responsibilities=[]){
 planning(p);if(p.tasks.some(t=>t.id===id))throw Error('Duplicate release task ID.');
 const n=copy(p);n.tasks.push(itemFields(p,input,id,now,responsibilities,{}));return append(n,'Task added',input.owner,input.title,now,id);
}
function editTask(p,id,input,now,responsibilities=[]){
 planning(p);const index=p.tasks.findIndex(t=>t.id===id);if(index<0)throw Error('Unknown release task.');
 if(p.tasks[index].status!=='Open'||p.tasks.some(t=>t.status==='Complete'&&t.dependencies.includes(id)))throw Error('Only open tasks without completed dependents can be edited.');
 const n=copy(p);n.tasks[index]=itemFields(p,input,id,now,responsibilities,p.tasks[index]);return append(n,'Task edited',input.owner,input.title,now,id);
}
function taskIssues(p,t,responsibilities){
 const issues=[];
 for(const id of t.dependencies){const dep=p.tasks.find(x=>x.id===id);if(!dep||dep.status!=='Complete'||!dep.evidence)issues.push('Dependency incomplete: '+(dep?.title||id))}
 if(t.responsibilityId){const r=responsibilities.find(x=>x.id===t.responsibilityId);if(!r||r.status!=='Verified'||!r.evidence)issues.push('Linked responsibility must be independently verified: '+t.responsibilityId)}
 return issues;
}
function taskAction(p,id,action,input,now,responsibilities=[]){
 planning(p);date(now);const n=copy(p),t=n.tasks.find(x=>x.id===id);if(!t)throw Error('Unknown release task.');
 const actor=needed(input.actor,'Actor',200),note=needed(input.note,'Completion evidence or decision');if(!same(actor,t.owner))throw Error('Only the assigned task owner may perform this action.');
 if(action==='Complete'){if(t.status!=='Open')throw Error('Resolve blocker before completion or choose an open task.');const issues=taskIssues(n,t,responsibilities);if(issues.length)throw Error(issues.join('; '));t.status='Complete';t.evidence=note;t.completedAt=now;}
 else if(action==='Reopen'){if(t.status!=='Complete'||n.tasks.some(x=>x.status==='Complete'&&x.dependencies.includes(id)))throw Error('Reopen completed dependent tasks first.');t.status='Open';t.evidence='';t.completedAt='';}
 else if(action==='Block'){if(t.status!=='Open')throw Error('Only open tasks can be blocked.');t.status='Blocked';t.blocker=note;}
 else if(action==='Resolve'){if(t.status!=='Blocked')throw Error('Only blocked tasks can be resolved.');t.status='Open';t.blocker='';}
 else throw Error('Unknown release task action.');
 return append(n,action,actor,note,now,id);
}
function readiness(p,responsibilities=[]){
 const missing=requiredCategories.filter(c=>!p.tasks.some(t=>t.category===c)),issues=missing.map(c=>'Missing required checkpoint: '+c);
 if(!p.tasks.length)issues.push('No release activities.');
 for(const t of p.tasks){if(t.status!=='Complete'||!t.evidence)issues.push(t.title+': '+(t.status==='Blocked'?'Blocked — '+t.blocker:'Completion evidence required'));issues.push(...taskIssues(p,t,responsibilities).map(x=>t.title+': '+x));}
 return {ready:issues.length===0,issues,complete:p.tasks.filter(t=>t.status==='Complete'&&t.evidence).length,total:p.tasks.length};
}
function transition(p,action,input,now,responsibilities=[]){
 date(now);const actor=needed(input.actor,'Actor',200),note=needed(input.note,'Evidence or decision'),n=copy(p);
 const reviewer=()=>{if(!same(actor,p.reviewer)||same(actor,p.owner)||p.tasks.some(t=>same(actor,t.owner)))throw Error('Only the designated independent approver can decide.')};
 const owner=()=>{if(!same(actor,p.owner))throw Error('Only the release owner can perform this action.')};
 const ready=()=>{const r=readiness(p,responsibilities);if(!r.ready)throw Error('Release readiness incomplete: '+r.issues.join('; '));};
 if(action==='Submit'){planning(p);owner();ready();n.status='Awaiting approval';n.submittedAt=now;}
 else if(action==='Approve'){if(p.status!=='Awaiting approval')throw Error('Release must be submitted before approval.');reviewer();ready();n.status='Approved';n.approvedAt=now;n.approvalEvidence=note;}
 else if(action==='Reject'){if(!['Awaiting approval','Approved'].includes(p.status))throw Error('Only reviewed releases can be returned for rework.');reviewer();n.status='Planning';n.approvedAt='';n.approvalEvidence='';n.submittedAt='';}
 else if(action==='Release'){if(p.status!=='Approved')throw Error('Independent approval is required before release.');owner();ready();n.status='Released';n.releasedAt=now;n.releaseEvidence=note;}
 else throw Error('Invalid release action.');
 return append(n,action,actor,note,now);
}
function metrics(plans,now,responsibilities=[]){
 const open=plans.filter(p=>p.status!=='Released'),tasks=plans.flatMap(p=>p.tasks);
 return {total:plans.length,planning:plans.filter(p=>p.status==='Planning').length,review:plans.filter(p=>p.status==='Awaiting approval').length,approved:plans.filter(p=>p.status==='Approved').length,released:plans.length-open.length,blocked:open.filter(p=>p.tasks.some(t=>t.status==='Blocked')).length,overdue:open.filter(p=>p.target<now).length,ready:open.filter(p=>readiness(p,responsibilities).ready).length,tasks:tasks.length,done:tasks.filter(t=>t.status==='Complete').length};
}
function exceptions(plans,now,responsibilities=[]){
 return plans.filter(p=>p.status!=='Released').flatMap(p=>[
 ...(p.target<now?[{id:p.id,kind:'Release overdue',owner:p.owner,detail:p.target}]:[]),
 ...(p.status==='Awaiting approval'?[{id:p.id,kind:'Release approval pending',owner:p.reviewer,detail:p.title}]:[]),
 ...p.tasks.filter(t=>t.status!=='Complete').flatMap(t=>[...(t.status==='Blocked'?[{id:t.id,kind:'Release activity blocked',owner:t.owner,detail:t.blocker}]:[]),...(t.due<now?[{id:t.id,kind:'Release activity overdue',owner:t.owner,detail:t.due}]:[]),...taskIssues(p,t,responsibilities).map(detail=>({id:t.id,kind:'Release dependency',owner:t.owner,detail}))])
 ]);
}
function seed(now,areas){
 const plus=n=>{const d=new Date(now+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
 let p=create({title:'Digital wallet pilot readiness',description:'Illustrative release of onboarding checklist updates.',area:'Digital',owner:'Jordan Lee',reviewer:'Taylor Morgan',target:plus(14),rollback:'Restore previous approved checklist and pause new intake.'},'REL-001',now,areas);
 const task=(title,category,owner,due,dependencies=[])=>({title,category,owner,due:plus(due),dependencies});
 p=addTask(p,task('Confirm pilot acceptance criteria','Requirements','Maya Chen',2),'RT-001',now);
 p=addTask(p,task('Validate pilot workflow','UAT','Jordan Lee',7,['RT-001']),'RT-002',now);
 p=addTask(p,task('Verify rollback checklist','Rollback','Alex Rivera',9,['RT-002']),'RT-003',now);
 p=addTask(p,task('Prepare stakeholder communications','Communications','Maya Chen',10,['RT-001']),'RT-004',now);
 p=taskAction(p,'RT-001','Complete',{actor:'Maya Chen',note:'Synthetic acceptance criteria reviewed.'},now);
 p=taskAction(p,'RT-002','Block',{actor:'Jordan Lee',note:'Waiting for synthetic test dataset.'},now);
 return [p];
}
return {categories,requiredCategories,create,addTask,editTask,taskAction,transition,readiness,metrics,exceptions,seed,taskIssues};
});
