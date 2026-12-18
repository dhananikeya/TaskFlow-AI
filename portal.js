'use strict';
const B=Business,E=Enterprise,$=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key='taskflow-business-v3';
function initial(){
  const raw=B.seed(),now=B.today();
  raw.tasks=raw.tasks.map(t=>({...t,assignedReviewer:t.reviewer||'Taylor Morgan',description:'Maintain and review the approved operational responsibility.',priority:'Medium',created:now,recurring:true,history:[]}));
  raw.clients=raw.clients.map(c=>({...c,relationshipManager:c.owner==='Maya Chen'?'Jordan Lee':'Maya Chen',requirements:E.requirements[c.stage],completedRequirements:[],milestoneHistory:[],interactions:[],lastPreview:'',lastCommunication:'',nextFollowUp:''}));
  return {...raw,runs:[]};
}
let s;try{s=JSON.parse(localStorage.getItem(key))||initial();if(!Array.isArray(s.tasks)||!Array.isArray(s.clients)||!Array.isArray(s.log)||!Array.isArray(s.audit))throw Error('Invalid state');}catch{s=initial()}
s.runs=Array.isArray(s.runs)?s.runs:[];
s.tasks=s.tasks.map(t=>({...t,assignedReviewer:t.assignedReviewer||t.reviewer||(t.owner==='Taylor Morgan'?'Maya Chen':'Taylor Morgan'),priority:t.priority||'Medium',description:t.description||'Maintain and review the approved operational responsibility.',recurring:t.recurring??true,history:E.parse(t.history)}));
s.clients=s.clients.map(c=>({...c,relationshipManager:c.relationshipManager||c.owner,requirements:E.requirements[c.stage]||[],lastPreview:c.lastPreview||c.lastContact||'',lastCommunication:c.lastCommunication||'',milestoneHistory:E.parse(c.milestoneHistory),interactions:E.parse(c.interactions)}));
let view='overview',filter='',search='',cycle=B.cycleOf(B.today()),handler=null;
const now=()=>B.today(),id=prefix=>prefix+'-'+(globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2));
const record=(event,id,detail)=>s.audit.unshift({at:new Date().toISOString(),event,id,detail});
const toast=m=>{$('toast').textContent=m;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),3600)};
function save(){localStorage.setItem(key,JSON.stringify(s))}
function action(label,id,secondary=false){return '<button data-action="'+esc(id)+'"'+(secondary?' class="secondary"':'')+'>'+esc(label)+'</button>'}
function metric(label,val){return '<div class="metric"><small>'+esc(label)+'</small><strong>'+esc(val??'—')+'</strong></div>'}
function table(headers,rows){return '<div class="table-scroll"><table><thead><tr>'+headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+(rows.length?'':'<p class="empty">No matching records.</p>')}
const badge=(val,color='')=>'<span class="badge '+color+'">'+esc(val)+'</span>';
function input(name,label,value='',type='text',required=true){return '<label>'+esc(label)+'<input name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+(required?'required':'')+' maxlength="200"></label>'}
function area(name,label,value='',required=true){return '<label>'+esc(label)+'<textarea name="'+name+'" rows="3" maxlength="1000" '+(required?'required':'')+'>'+esc(value)+'</textarea></label>'}
function list(name,label,values,current=''){return '<label>'+esc(label)+'<select name="'+name+'">'+values.map(v=>'<option'+(v===current?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>'}
function dialog(title,fields,fn){$('dialogTitle').textContent=title;$('fields').innerHTML=fields;$('error').textContent='';handler=fn;$('dialog').showModal()}
$('form').onsubmit=e=>{e.preventDefault();const before=JSON.stringify(s),oldCycle=cycle,oldView=view;try{handler(Object.fromEntries(new FormData(e.target)));save();$('dialog').close();render();toast('Change recorded.')}catch(err){s=JSON.parse(before);cycle=oldCycle;view=oldView;$('error').textContent=err.message}};
$('cancel').onclick=()=>$('dialog').close();
const navigation={
 overview:['Executive overview','Monitor shared operational workloads and client delivery.','Portfolio snapshot','Measures are calculated from fictional records.'],
 tasks:['Responsibility library','Create, assign, submit and independently review responsibilities.','Responsibility register','Choose a review cycle to inspect current or historical records.'],
 clients:['Client onboarding','Manage milestone checklists and resolve blockers.','Onboarding pipeline','Advance only after completing all required criteria.'],
 relationships:['Relationship management','Record interactions, concerns, commitments and follow-up dates.','Relationship register','Actual interaction records are separate from reminder previews.'],
 automations:['Workflow automation center','Execute deterministic workflows and inspect their outputs.','Workflow register','Manual demo executions; scheduled runs require authorized Workspace setup.'],
 reminders:['Communication center','Review generated weekly messages without sending email.','Communication history','Preview status does not represent delivery.'],
 reporting:['Reporting and analytics','Inspect exceptions, ownership and calculated performance metrics.','Operational controls','Current cycle; no fabricated business savings.'],
 audit:['Activity and audit logs','Inspect the history of recorded demo changes.','Activity history','Local editable history; not an immutable production audit.']
};
const workflows=[
 ['roll','Semiannual review cycle','Authorized manual cycle close','Twice yearly','Source responsibilities → next cycle → eligibility and duplicate check → reset evidence → preserve history'],
 ['run','Weekly client reminders','Eligible reminder date','Weekly','Active clients → due date check → exclude activated and duplicates → approved preview → next date +7 days'],
 ['scan','Exception and deadline scan','Manual controls check','Daily proposed','Open records → overdue, missing owners, blocked, approval and follow-up flags → exception register'],
 ['report','Management report','Manual report request','Weekly proposed','Current cycle and client register → calculate KPIs → record report snapshot']
];
const show=(next)=>{view=next;search='';filter='';render()};
const getTask=id=>s.tasks.find(t=>t.id===id),getClient=id=>s.clients.find(c=>c.id===id);
const updateTask=(id,fn,event)=>{const i=s.tasks.findIndex(t=>t.id===id);if(i<0)throw Error('Unknown responsibility');if(s.tasks[i].cycle!==cycle||cycle!==[...new Set(s.tasks.map(t=>t.cycle))].sort().at(-1))throw Error('Historical review cycles are read-only.');s.tasks[i]=fn(s.tasks[i]);record(event,id,s.tasks[i].status+' · '+(s.tasks[i].history?.at(-1)?.note||s.tasks[i].title))};
const updateClient=(id,fn,event)=>{const i=s.clients.findIndex(c=>c.id===id);if(i<0)throw Error('Unknown client');s.clients[i]=fn(s.clients[i]);record(event,id,s.clients[i].stage+' · '+(s.clients[i].blocker||s.clients[i].evidence||s.clients[i].interactions?.at(-1)?.note||''))};
const runLog=(op,summary,errors=[])=>{s.runs.unshift({workflow:op,executed:new Date().toISOString(),result:errors.length?'Completed with exceptions':'Completed',summary,exceptions:errors.map(e=>e.id+': '+e.error).join('; ')});record('Automation '+op,'RUN',summary+(errors.length?' | '+errors.length+' exception(s)':''));};
function render(){
  document.querySelectorAll('[data-view]').forEach(x=>{x.classList.toggle('selected',x.dataset.view===view);x.setAttribute('aria-current',x.dataset.view===view?'page':'false')});
  $('detail').hidden=true;
  const [title,subtitle,section,sub]=navigation[view];
  $('title').textContent=title;$('subtitle').textContent=subtitle;$('sectionTitle').textContent=section;$('sectionSubtitle').textContent=sub;$('kicker').textContent='OPERATIONS WORKSPACE';
  const date=now(),m=E.metrics(s,date,cycle),currentCycle=[...new Set(s.tasks.map(t=>t.cycle))].sort().at(-1),historical=cycle!==currentCycle,percent=n=>n===null?'—':n+'%';
  const searchBox='<input id="search" aria-label="Search" placeholder="Search name, owner or ID" value="'+esc(search)+'">';
  const select=(id,options,cur)=>'<select id="'+id+'" aria-label="'+id+'">'+options.map(v=>'<option'+(v===cur?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select>';
  const match=r=>JSON.stringify(r).toLowerCase().includes(search.toLowerCase());
  const cycleFilter=select('cycle',[...new Set([...s.tasks.map(t=>t.cycle),cycle])].sort(),cycle);
  let stats=[],out='',actions='',filters='';
  if(view==='overview'){
    stats=[['Responsibilities',m.total],['Open responsibilities',m.open],['Review completion',percent(m.reviewRate)],['Active onboarding',m.active],['Activated clients',m.activated],['Blocked clients',m.blockedClients],['Overdue tasks',m.overdue],['Preview messages',m.previews]];
    filters=cycleFilter;
    out='<div class="summary-grid"><article><h3>Responsibility workflow</h3><div class="progress"><span style="width:'+Number(m.reviewRate||0)+'%"></span></div><p>'+m.verified+' of '+m.total+' verified · '+m.review+' awaiting approval</p>'+action('Open library','go:tasks')+'</article><article><h3>Client onboarding</h3><div class="progress"><span style="width:'+Number(m.clientRate||0)+'%"></span></div><p>'+m.activated+' of '+m.clientTotal+' activated · '+m.outstanding+' outstanding criteria</p>'+action('Open pipeline','go:clients')+'</article></div><h3>Open exceptions</h3>'+flagTable(E.controls({...s,tasks:s.tasks.filter(t=>t.cycle===cycle)},date).slice(0,8))+'<h3>Recent activity</h3>'+table(['Event','Record','Details'],s.audit.slice(0,5).map(a=>[esc(a.event),esc(a.id),esc(a.detail)]));
  }
  if(view==='tasks'){
    stats=[['Responsibilities',m.total],['Verified',m.verified],['Awaiting approval',m.review],['Overdue',m.overdue],['Blocked',m.blockedTasks]];
    filters=searchBox+cycleFilter+select('filter',['All areas',...B.areas],filter||'All areas');
    actions=action('Start next cycle','roll',true)+(historical?'':action('+ Add responsibility','newTask'));
    out=(historical?'<p class="notice">Historical cycle · records are read-only. Rerun rollover to check duplicate prevention.</p>':'')+table(['Responsibility','Owner / reviewer','Priority / due','Status','Actions'],s.tasks.filter(t=>t.cycle===cycle&&match(t)&&(!filter||filter==='All areas'||t.area===filter)).map(t=>['<strong>'+esc(t.title)+'</strong><small>'+esc(t.id)+' · '+esc(t.area)+'</small>',esc(t.owner)+'<br><small>'+esc(t.assignedReviewer)+'</small>',esc(t.priority)+'<br><small>'+esc(t.due)+'</small>',badge(t.status,t.status==='Verified'?'good':t.status==='Blocked'||t.due<date?'bad':'warn'),action('Details','task:'+t.id,true)]));
  }
  if(view==='clients'){
    stats=[['Total clients',m.clientTotal],['Active',m.active],['Activated',m.activated],['Blocked',m.blockedClients],['Documentation',m.waitingDocumentation],['Overdue',m.overdueClients]];
    actions=action('Run weekly reminders','run',true)+action('+ Add client','newClient');
    filters=searchBox+select('filter',['All stages',...B.milestones,'Blocked'],filter||'All stages');
    out='<div class="pipeline">'+B.milestones.map(stage=>'<button class="lane" data-action="stage:'+esc(stage)+'">'+esc(stage)+'<strong>'+s.clients.filter(c=>c.stage===stage).length+'</strong></button>').join('')+'</div>'+table(['Client','Coordinator / area','Milestone','Dates','Actions'],s.clients.filter(c=>match(c)&&(!filter||filter==='All stages'||c.stage===filter||(filter==='Blocked'&&c.blocked))).map(c=>['<strong>'+esc(c.name)+'</strong><small>'+esc(c.id)+'</small>',esc(c.owner)+'<br><small>'+esc(c.area)+'</small>',badge(c.stage,c.stage==='Activated'?'good':'')+(c.blocked?'<br>'+badge('Blocked','bad'):''),'Target '+esc(c.due)+'<br><small>Next reminder '+esc(c.nextReminder||'—')+'</small>',action('Details','client:'+c.id,true)]));
  }
  if(view==='relationships'){
    stats=[['Clients',m.clientTotal],['Activated',m.activated],['Recorded interactions',s.clients.reduce((n,c)=>n+c.interactions.length,0)],['Follow-ups due',s.clients.filter(c=>c.nextFollowUp&&c.nextFollowUp<=date).length]];
    filters=searchBox;
    out=table(['Client','Relationship manager','Last interaction','Next follow-up','Actions'],s.clients.filter(match).map(c=>[esc(c.name),esc(c.relationshipManager),esc(c.lastCommunication||'—'),esc(c.nextFollowUp||'—'),action('History','relationship:'+c.id,true)+' '+action('Record interaction','interaction:'+c.id)]));
  }
  if(view==='automations'){
    stats=[['Available workflows',workflows.length],['Recorded executions',s.runs.length],['Preview messages',m.previews],['Active exceptions',m.exceptions]];
    filters=cycleFilter;
    out='<div class="workflow-grid">'+workflows.map(([op,name,trigger,cadence,flow])=>{const last=s.runs.find(r=>r.workflow===op);return '<article class="workflow-card"><h3>'+esc(name)+'</h3><p><b>Trigger:</b> '+esc(trigger)+' · '+esc(cadence)+'</p><div class="flowline">'+flow.split(' → ').map(t=>'<span>'+esc(t)+'</span>').join('<b aria-hidden="true">→</b>')+'</div><p><b>Last execution:</b> '+esc(last?last.executed.replace('T',' ').slice(0,19)+' UTC':'Not run')+'</p><p>'+esc(last?last.summary+(last.exceptions?' · '+last.exceptions:''):'No execution results yet.')+'</p><p>Next: '+esc(op==='run'?'Weekly after Workspace trigger installation':op==='roll'?'Next approved cycle':'Manual run; proposed schedule not installed')+'</p>'+action('Run automation',op)+'</article>'}).join('')+'</div><h3>Execution history</h3>'+table(['Workflow','Executed (UTC)','Result','Output / exceptions'],s.runs.map(r=>[esc(r.workflow),esc(r.executed),esc(r.result),esc(r.summary)+'<br><small>'+esc(r.exceptions)+'</small>']));
  }
  if(view==='reminders'){
    stats=[['Eligible today',E.reminderPreview(s.clients,s.log,date).batch.length],['Logged previews',s.log.length],['Sent emails',0],['Cadence','7 days']];
    actions=action('Run weekly reminders','run');
    out=table(['Schedule / execution','Recipient / owner','Message','Status / next'],s.log.slice().reverse().map(r=>[esc(r.scheduledFor)+'<br><small>'+esc(r.date)+'</small>',esc(r.to)+'<br><small>'+esc(r.owner||'')+'</small>','<strong>'+esc(r.subject)+'</strong><div class="message">'+esc(r.body)+'</div>',badge(r.status,'warn')+'<br><small>'+esc(r.nextScheduled||'—')+'</small>']));
  }
  if(view==='reporting'){
    stats=[['Review completion',percent(m.reviewRate)],['Onboarding completion',percent(m.clientRate)],['Outstanding criteria',m.outstanding],['Average activation days',m.avgDays],['Duplicate preview rate',percent(m.duplicateRate)],['Open exceptions',m.exceptions]];
    filters=cycleFilter;actions=action('Generate report','report');
    out='<div class="summary-grid"><article><h3>Responsibilities by business function</h3>'+breakdown(m.byArea,m.total)+'</article><article><h3>Responsibilities by owner</h3>'+breakdown(m.byOwner,m.total)+'</article></div><h3>Exception register</h3>'+flagTable(E.controls({...s,tasks:s.tasks.filter(t=>t.cycle===cycle)},date))+'<p>Manual processing time, verified productivity gains and production baselines are not yet measured.</p>';
  }
  if(view==='audit'){
    stats=[['Recorded changes',s.audit.length],['Total historic responsibilities',s.tasks.length],['Clients',m.clientTotal],['Runs',s.runs.length]];
    out=table(['Timestamp UTC','Event','Record','Details'],s.audit.map(a=>[esc(a.at.replace('T',' ').slice(0,19)),esc(a.event),esc(a.id),esc(a.detail)]));
  }
  $('metrics').innerHTML=stats.map(([k,v])=>metric(k,v)).join('');$('mainActions').innerHTML=actions;$('filters').innerHTML=filters;$('content').innerHTML=out;
  if($('search'))$('search').oninput=e=>{search=e.target.value;const pos=e.target.selectionStart;render();$('search').focus();$('search').setSelectionRange(pos,pos)};
  if($('filter'))$('filter').onchange=e=>{filter=e.target.value;render()};
  if($('cycle'))$('cycle').onchange=e=>{cycle=e.target.value;render()};
}
function flagTable(flags){return table(['Record','Exception','Responsible owner','Required action / date'],flags.map(f=>[esc(f.id),badge(f.kind,'warn'),esc(f.owner),esc(f.detail)]))}
function breakdown(count,total){return Object.entries(count).map(([k,v])=>'<div class="bar-row"><span>'+esc(k)+'</span><b>'+v+'</b><div class="progress"><span style="width:'+Math.round(v/(total||1)*100)+'%"></span></div></div>').join('')}
function taskForm(t={}){return input('title','Responsibility title',t.title)+area('description','Description',t.description)+list('area','Business area',B.areas,t.area)+input('owner','Accountable owner',t.owner)+input('assignedReviewer','Designated reviewer',t.assignedReviewer||'Taylor Morgan')+list('priority','Priority',['Low','Medium','High'],t.priority||'Medium')+input('due','Due date',t.due||B.cycleDue(cycle),'date')+input('supportingDoc','Supporting reference',t.supportingDoc||'','text',false)+list('recurring','Carry to the next review cycle?',['Yes','No'],t.recurring===false?'No':'Yes')}
function detail(html){$('detail').innerHTML=html;$('detail').hidden=false;$('detail').scrollIntoView({block:'nearest'})}
function taskDetail(t){
  const historical=cycle!==[...new Set(s.tasks.map(x=>x.cycle))].sort().at(-1);
  const links=(historical||t.status==='Verified')?'':(['Pending','In progress'].includes(t.status)?action('Edit','editTask:'+t.id,true)+action('Submit evidence','Submit:'+t.id)+action('Block','Block:'+t.id,true):t.status==='Awaiting review'?action('Approve','Approve:'+t.id)+action('Reject','Reject:'+t.id,true):action('Resolve blocker','Resolve:'+t.id));
  detail('<div class="sectionhead"><div><h2>'+esc(t.title)+'</h2><p>'+esc(t.id)+' · '+esc(t.status)+'</p></div><div class="tools">'+links+'</div></div><p>'+esc(t.description)+'</p><p>Owner: '+esc(t.owner)+' · Reviewer: '+esc(t.assignedReviewer)+' · Due: '+esc(t.due)+'</p><p>Supporting reference: '+esc(t.supportingDoc||'—')+' · Prior record: '+esc(t.previousId||'—')+'</p><h3>Completion evidence</h3><pre>'+esc(t.evidence||'Not submitted')+'</pre><h3>Review history</h3>'+table(['Date','Action','Actor','Evidence / decision'],E.parse(t.history).map(h=>[esc(h.date),esc(h.action),esc(h.actor),esc(h.note)])));
}
document.addEventListener('click',e=>{
 const tab=e.target.closest('[data-view]');if(tab){show(tab.dataset.view);return}
 const btn=e.target.closest('[data-action]');if(!btn)return;
 const [op,rid]=btn.dataset.action.split(':');
 try{
  if(op==='go')return show(rid);
  if(op==='stage'){filter=rid;render();return}
  if(op==='task')return taskDetail(getTask(rid));
  if(op==='newTask')dialog('Add responsibility',taskForm(),f=>{if(cycle!==[...new Set(s.tasks.map(t=>t.cycle))].sort().at(-1))throw Error('Historical cycle is read-only');const t=E.taskFields(B.makeTask({...f,cycle},id('R')+'@'+cycle,now()),f,now());s.tasks.push(t);record('Responsibility created',t.id,t.title)});
  if(op==='editTask'){const t=getTask(rid);dialog('Edit responsibility',taskForm(t),f=>updateTask(rid,x=>({...E.taskFields(x,f,now()),area:B.areas.includes(f.area)?f.area:x.area}),'Responsibility updated'))}
  if(['Submit','Approve','Reject','Block','Resolve'].includes(op)){const t=getTask(rid);dialog(op+' responsibility',input('actor',op==='Approve'||op==='Reject'?'Designated reviewer':'Task owner',op==='Approve'||op==='Reject'?t.assignedReviewer:t.owner)+area('note','Evidence or decision'),f=>updateTask(rid,x=>E.taskAction(x,op,f,now()),'Responsibility '+op))}
  if(op==='roll'){const to=B.nextCycle(cycle);dialog('Start next review cycle','<p>Carry applicable responsibilities from '+esc(cycle)+' to '+esc(to)+'. Prior evidence stays on the original records. Nonrecurring and duplicate records are skipped.</p>',()=>{const r=E.rollover(s.tasks,cycle,to,B.cycleDue(to),now());s.tasks.push(...r.rows);runLog('roll',r.rows.length+' created · '+r.duplicates+' duplicate(s) skipped · '+r.excluded+' nonrecurring excluded');cycle=to;view='automations'})}
  if(op==='newClient')dialog('Add synthetic client',input('name','Client name')+input('email','Synthetic email','newclient@example.invalid','email')+list('area','Business area',B.areas)+input('owner','Onboarding coordinator')+input('relationshipManager','Relationship manager')+input('intake','Intake date',now(),'date')+input('due','Target activation date',B.day(now(),14),'date'),f=>{if(s.clients.some(c=>c.email.toLowerCase()===f.email.toLowerCase()))throw Error('A client with this email already exists.');const c=E.clientFields(B.makeClient(f,id('C'),now()),f,now());s.clients.push(c);record('Client added',c.id,c.name)});
  if(op==='client'){const c=getClient(rid);detail('<div class="sectionhead"><div><h2>'+esc(c.name)+'</h2><p>'+esc(c.stage)+' · '+esc(c.owner)+'</p></div><div class="tools">'+(c.stage!=='Activated'?action(c.blocked?'Resolve blocker':'Block client','clientBlock:'+rid,true)+(c.blocked?'':action('Advance milestone','advance:'+rid)):'')+'</div></div><p>Outstanding criteria: '+esc((E.requirements[c.stage]||[]).join('; ')||'None')+'</p><p>Last reminder preview: '+esc(c.lastPreview||'None')+'</p><pre>'+esc(c.blocker||c.evidence||'No evidence yet')+'</pre><h3>Milestone history</h3>'+table(['Date','From','To','Evidence'],c.milestoneHistory.map(h=>[esc(h.date),esc(h.from),esc(h.to),esc(h.evidence)])))}
  if(op==='advance'){const c=getClient(rid),req=E.requirements[c.stage];dialog('Advance milestone',req.map((r,i)=>'<label class="check"><input type="checkbox" name="criterion'+i+'" required> '+esc(r)+'</label>').join('')+area('note','Completion evidence'),f=>updateClient(rid,x=>E.advanceClient(x,req.filter((r,i)=>f['criterion'+i]),f.note,now()),'Milestone advanced'))}
  if(op==='clientBlock'){const c=getClient(rid);dialog(c.blocked?'Resolve blocker':'Record blocker',area('note','Blocker or resolution evidence'),f=>updateClient(rid,x=>B.block(x,f.note),'Client blocker updated'))}
  if(op==='relationship'){const c=getClient(rid);detail('<h2>'+esc(c.name)+'</h2><p>'+esc(c.relationshipManager)+' · '+esc(c.stage)+'</p>'+table(['Date','Type','Owner','Notes','Follow-up'],c.interactions.map(x=>[esc(x.date),esc(x.kind),esc(x.actor),esc(x.note),esc(x.nextFollowUp)])))}
  if(op==='interaction'){const c=getClient(rid);dialog('Record client interaction',input('actor','Relationship manager',c.relationshipManager)+list('kind','Interaction type',['Call','Meeting','Concern','Escalation','Handoff','Follow-up'])+area('note','Interaction notes / commitments')+input('nextFollowUp','Next follow-up',B.day(now(),7),'date',false),f=>updateClient(rid,x=>E.interaction(x,f,now()),'Relationship interaction recorded'))}
  if(op==='run'){const r=E.reminderPreview(s.clients,s.log,now());dialog('Run weekly reminder preview','<p>'+r.batch.length+' eligible clients. No messages will be sent. Preview dates and next reminders are updated only for valid records.</p>',()=>{const r=E.reminderPreview(s.clients,s.log,now());s.clients=r.clients;s.log=r.log;runLog('run',r.batch.length+' preview(s) generated · '+r.skipped+' duplicate(s) skipped',r.errors);view='reminders'})}
  if(op==='scan')dialog('Run exception scan','<p>Inspect open records for overdue tasks, missing ownership, blockers and upcoming follow-up obligations.</p>',()=>{const flags=E.controls(s,now());runLog('scan',flags.length+' outstanding control flags');view='reporting'});
  if(op==='report')dialog('Generate management report','<p>Calculate and record a snapshot of current cycle and onboarding performance.</p>',()=>{const m=E.metrics(s,now(),cycle);runLog('report',cycle+': '+m.verified+'/'+m.total+' verified; '+m.activated+'/'+m.clientTotal+' activated; '+m.exceptions+' exceptions.');view='reporting'});
 }catch(err){toast(err.message)}
});
$('reset').onclick=()=>dialog('Reset enterprise demo','<p>Replace local enterprise sample records and clear their history. The original operations studio is unaffected.</p>',()=>{s=initial();cycle=B.cycleOf(now());filter='';search='';view='overview'});
$('export').onclick=()=>{const rows=view==='tasks'?s.tasks.filter(t=>t.cycle===cycle):['clients','relationships'].includes(view)?s.clients:view==='reminders'?s.log:view==='automations'?s.runs:view==='audit'?s.audit:view==='reporting'?E.controls(s,now()):[E.metrics(s,now(),cycle)];const flat=rows.map(r=>Object.fromEntries(Object.entries(r).map(([k,v])=>[k,v&&typeof v==='object'?JSON.stringify(v):v])));const cols=[...new Set(flat.flatMap(r=>Object.keys(r)))];const normalized=flat.map(r=>Object.fromEntries(cols.map(k=>[k,r[k]??''])));const url=URL.createObjectURL(new Blob([B.csv(normalized)],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='taskflow-'+view+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
render();
