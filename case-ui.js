'use strict';
const W=Workflow;
const dateNow=()=>C.today();
function seedCases(){
const date=dateNow();const cs=[
W.createCase({title:'Investigate reconciliation variance',category:'Reporting discrepancy',source:'Synthetic finance operations report has a difference between source and dashboard totals.'},'REQ-1001',W.day(-4,date)),
W.createCase({title:'Review temporary reporting access',category:'Access request',source:'Synthetic request from reporting operations for time-limited permission.'},'REQ-1002',date),
W.createCase({title:'Update operational intake form',category:'Process change',source:'Synthetic stakeholder feedback identified missing required fields.'},'REQ-1003',W.day(-2,date)),
W.createCase({title:'Resolve missing control evidence',category:'Control exception',source:'Synthetic daily control review found incomplete documentation.'},'REQ-1004',date)];
cs[0]=W.transition(W.transition(W.transition(cs[0],'Assign',{actor:'Jordan'},date),'Start',{},date),'Block',{note:'Awaiting source system reconciliation file'},date);
cs[2]=W.transition(W.transition(W.transition(cs[2],'Assign',{actor:'Alex'},date),'Start',{},date),'Submit for review',{note:'Updated intake checklist and recorded acceptance criteria.'},date);
cs[3]=W.transition(cs[3],'Assign',{actor:'Maya'},date);
return cs;}
if(!Array.isArray(state.cases))state.cases=seedCases();
let activeCase=null;
function stat(label,value,caption){const e=el('div',undefined,'metric '+(label==='Blocked'||label==='SLA overdue'?'metric-alert':label==='Awaiting review'?'metric-review':''));e.append(el('span',label),el('strong',value),el('small',caption));return e;}
window.renderCases=function(){
const cases=state.cases,date=dateNow(),m=W.caseMetrics(cases,date);
$('caseMetrics').replaceChildren(stat('Open requests',m.open,'Active lifecycle'),stat('Awaiting review',m.review,'Independent decision'),stat('Blocked',m.blocked,'Needs resolution'),stat('SLA overdue',m.breached,'Calendar day target'));
const stages=['Intake','Assigned','In progress','Blocked','Review','Closed'];$('stageBar').replaceChildren(...stages.map(stage=>{const a=el('button',undefined,'stage '+stage.toLowerCase().replaceAll(' ','-'));const isActive=$('caseFilter').value===stage;a.classList.toggle('stage-selected',isActive);a.setAttribute('aria-pressed',String(isActive));a.append(el('strong',String(cases.filter(c=>c.stage===stage).length)),el('span',stage));a.onclick=()=>{$('caseFilter').value=isActive?'All stages':stage;render();};return a;}));
const q=$('caseSearch').value.toLowerCase(),filter=$('caseFilter').value,list=cases.filter(c=>(filter==='All stages'||filter===c.stage)&&[c.id,c.title,c.team,c.owner].join(' ').toLowerCase().includes(q)).sort((a,b)=>Number(W.breach(b,date))-Number(W.breach(a,date))||a.due.localeCompare(b.due));
$('caseRows').replaceChildren();for(const c of list){const tr=el('tr'),name=el('td',c.title),group=el('td',c.team),stage=el('td'),due=el('td',c.due,W.breach(c,date)?'late':'');name.append(el('small',c.id+' · '+c.category));group.append(el('small',c.owner||'Unassigned'));stage.append(el('span',c.stage,'pill '+c.stage.toLowerCase().replaceAll(' ','-')));if(W.breach(c,date))due.append(el('small','SLA missed'));const td=el('td'),view=el('button','Open','secondary');view.onclick=()=>openCase(c.id);td.append(view);tr.append(name,group,stage,due,td);$('caseRows').append(tr);}
$('caseCount').textContent=list.length+' of '+cases.length+' requests';
if(!list.length){const tr=el('tr'),td=el('td','No matching requests.');td.colSpan=5;tr.append(td);$('caseRows').append(tr);}
const exceptions=W.exceptions(cases,date),taskExceptions=C.exceptions(state.tasks,date);
if(exceptions.length&&!taskExceptions.length)$('exceptions').replaceChildren();
$('controlMetrics').replaceChildren(stat('Active exceptions',exceptions.length+taskExceptions.length,'Requests + tasks'),stat('Affected requests',new Set(exceptions.map(x=>x.case.id)).size,'Workflow cases'),stat('Affected tasks',new Set(taskExceptions.map(x=>x.task.id)).size,'Daily tasks'),stat('Unassigned work',exceptions.filter(x=>x.control==='Unassigned case').length+taskExceptions.filter(x=>x.control==='Missing owner').length,'Accountability gap'));
for(const x of exceptions){const row=el('tr');row.append(el('td',x.control),el('td',x.case.id+' · '+x.case.title),el('td',x.case.owner||'Unassigned'),el('td',x.action));$('exceptions').append(row);}
$('caseReport').textContent=W.queueReport(cases,date);
const a=W.analytics(cases,date);
const workload=a.teams.filter(t=>t.total>0).sort((x,y)=>y.open-x.open||x.team.localeCompare(y.team)), maxOpen=Math.max(1,...workload.map(t=>t.open));
$('workloadChart').replaceChildren(...workload.map(t=>{const row=el('div',undefined,'workload-row'),label=el('div',undefined,'workload-label'),track=el('div',undefined,'workload-track'),fill=el('div',undefined,'workload-fill');label.append(el('span',t.team),el('strong',String(t.open)));fill.style.width=(t.open/maxOpen*100)+'%';track.append(fill);row.append(label,track);return row;}));
if(!workload.length)$('workloadChart').append(el('p','No requests recorded.','empty-state'));
const attention=[...new Map(exceptions.map(x=>[x.case.id,x.case])).values()].sort((x,y)=>Number(W.breach(y,date))-Number(W.breach(x,date))||x.due.localeCompare(y.due));
$('attentionList').replaceChildren(...attention.slice(0,4).map(c=>{const btn=el('button',undefined,'attention-row'),content=el('div',undefined,'attention-content'),signal=el('span',undefined,'attention-signal '+(W.breach(c,date)?'is-overdue':'is-warning'));content.append(el('strong',c.title),el('small',exceptions.filter(x=>x.case.id===c.id).map(x=>x.control).join(' · ')));btn.append(signal,content,el('span','›','attention-arrow'));btn.onclick=()=>openCase(c.id);return btn;}));
if(!attention.length)$('attentionList').append(el('p','No active request exceptions.','empty-state'));
$('reportMetrics').replaceChildren(stat('Total requests',a.total,'All workstreams'),stat('Due in 2 days',a.dueSoon,'Open, not overdue'),stat('On-time closure',a.onTimeRate===null?'—':a.onTimeRate+'%',a.closed?a.onTime+' of '+a.closed+' dated closures':'No completed requests yet'),stat('Avg. cycle time',a.avgCycleDays===null?'—':a.avgCycleDays+'d',a.closed?'Calendar days, created to closed':'No completed requests yet'));
$('stageChart').replaceChildren(...a.stages.map(x=>{const item=el('div',undefined,'chart-row'),label=el('div',undefined,'chart-label'),bar=el('div',undefined,'chart-track'),fill=el('div',undefined,'chart-fill '+x.stage.toLowerCase().replaceAll(' ','-'));label.append(el('span',x.stage),el('strong',String(x.count)));fill.style.width=(a.total?x.count/a.total*100:0)+'%';bar.append(fill);item.append(label,bar);return item;}));
$('teamChart').replaceChildren(...a.teams.map(x=>{const line=el('div',undefined,'team-row'),label=el('strong',x.team),numbers=el('div',undefined,'team-numbers');for(const [key,n] of [['Open',x.open],['Blocked',x.blocked],['Overdue',x.overdue],['Closed',x.closed]]){const cell=el('div',undefined,'team-cell '+(key==='Overdue'&&n?'team-warning':''));cell.append(el('small',key),el('strong',n));numbers.append(cell);}line.append(label,numbers);return line;}));
};
function routePreview(){const x=W.templates[$('caseForm').elements.category.value];$('routePreview').replaceChildren(el('strong','Automatic routing preview'),details('Assigned workstream',x.team),details('SLA target',W.day(x.sla,dateNow())+' · '+x.sla+' calendar days'),details('Review requirement',x.review));}
$('caseForm').elements.category.onchange=routePreview;
$('addCase').onclick=()=>{$('caseForm').reset();routePreview();$('caseIntake').showModal();};
$('cancelCase').onclick=()=>$('caseIntake').close();
$('caseForm').onsubmit=e=>{e.preventDefault();try{const data=Object.fromEntries(new FormData(e.target)),c=W.createCase(data,'REQ-'+crypto.randomUUID().slice(0,8),dateNow());state.cases.push(c);$('caseIntake').close();record('Request created · '+c.id,null,c);document.querySelector('nav button[data-tab=workflow]').click();openCase(c.id);}catch(error){toast(error.message);}};
function details(label,value){const x=el('div',undefined,'case-detail');x.append(el('small',label),el('p',value||'—'));return x;}
function openCase(id){const c=state.cases.find(x=>x.id===id);if(!c)return;activeCase=id;$('caseTitle').textContent=c.id+' · '+c.title;$('caseInfo').replaceChildren(details('Workstream',c.team),details('Current stage',c.stage),...(c.cycle?[details('Review cycle',c.cycle)]:[]),details('Accountable owner',c.owner),details('SLA target',c.due),details('Requesting stakeholder',c.requester),details('Business problem',c.source),details('Desired outcome',c.outcome),details('Blocker',c.blocker),details('Resolution evidence',c.resolution),details('Review requirement',W.templates[c.category].review),details('Recorded reviewer',c.reviewer));$('caseAction').replaceChildren(...W.nextActions[c.stage].map(a=>el('option',a)));$('transitionForm').reset();$('transitionForm').classList.toggle('hidden',!W.nextActions[c.stage].length);$('caseError').textContent='';$('caseHistory').replaceChildren(...c.history.map(h=>el('li',h.date.slice(0,10)+' · '+h.action+' — '+h.detail)));if(!$('caseDetail').open)$('caseDetail').showModal();}
$('closeCase').onclick=()=>$('caseDetail').close();
$('transitionForm').onsubmit=e=>{e.preventDefault();const before=state.cases.find(c=>c.id===activeCase),data=Object.fromEntries(new FormData(e.target));try{const after=W.transition(before,data.action,data);state.cases=state.cases.map(c=>c.id===after.id?after:c);record('Request '+data.action+' · '+after.id,before,after);openCase(after.id);}catch(error){$('caseError').textContent=error.message;}};
$('caseSearch').oninput=render;$('caseFilter').onchange=render;
$('exportCases').onclick=()=>{const fields=['id','title','category','team','owner','stage','created','due','reviewer','closed','blocker'];const quote=v=>'"'+String(v??'').replace(/^[\s]*[=+@-]/,"'$&").replace(/"/g,'""')+'"';const a=el('a');a.href=URL.createObjectURL(new Blob([[fields.join(','),...state.cases.map(c=>fields.map(k=>quote(c[k])).join(','))].join('\r\n')],{type:'text/csv'}));a.download='taskflow-requests.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
render();
