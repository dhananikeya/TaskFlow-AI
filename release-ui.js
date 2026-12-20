/* TaskFlow AI | Copyright (c) 2026 Keya Dhanani. All rights reserved in original protectable material owned by Keya Dhanani. See LICENSE for permitted-use boundaries. */
'use strict';
(function(){
const R=Releases;
if(!Array.isArray(state.releases))state.releases=[];
let editing=null,active=null;
function lookup(id){return state.releases.find(p=>p.id===id);}
const statusClass=p=>p.status==='Released'?'done':p.status==='Approved'?'assigned':'';
function planLink(p,text){const b=el('button',text,'secondary');b.onclick=()=>openPlan(p.id);return b;}
window.renderReleases=function(){
 const date=C.today(),plans=state.releases,metrics=R.metrics(plans,state.cases,date);
 $('releaseMetrics').replaceChildren(stat('Active releases',metrics.active,'Draft or approved'),stat('Ready for release decision',metrics.ready,'All gates and dependencies complete'),stat('At risk',metrics.atRisk,'Blocked / overdue work or target'),stat('Released',metrics.released,'Recorded execution'));
 const filter=$('releaseFilter').value,q=$('releaseSearch').value.trim().toLowerCase(),list=plans.filter(p=>(!filter||p.status===filter)&&[p.id,p.title,p.owner].join(' ').toLowerCase().includes(q)).sort((a,b)=>a.planned.localeCompare(b.planned));
 $('releaseRows').replaceChildren(...list.map(p=>{
  const r=R.readiness(p,state.cases,date),tr=el('tr'),name=el('td',p.title),due=el('td',p.planned,r.overdue?'late':''),stage=el('td'),action=el('td');
  name.append(el('small',p.id+' · '+p.owner));stage.append(el('span',p.status,'pill '+statusClass(p)));
  if(r.risk)stage.append(el('small','At risk','release-risk'));
  action.append(planLink(p,'Open'));
  tr.append(name,due,el('td',(r.deps.length-r.pending.length)+' / '+r.deps.length),el('td',r.completed+' / '+r.total),stage,action);return tr;
 }));
 if(!list.length){const tr=el('tr'),td=el('td',plans.length?'No matching releases.':'No release plans yet. Create a plan or load the sample.');td.colSpan=6;tr.append(td);$('releaseRows').append(tr);}
 $('exampleRelease').disabled=plans.some(p=>p.id==='REL-EXAMPLE-INTAKE');
 const risks=R.risks(plans,state.cases,date);
 $('releaseRiskList').replaceChildren(...risks.map(x=>{const line=el('div',undefined,'release-list-row'),name=el('div');name.append(el('strong',x.plan.title),el('small',x.reason));line.append(name,planLink(x.plan,'Open'));return line;}));
 if(!risks.length)$('releaseRiskList').append(el('p','No active release risks.','empty-state'));
 $('releaseReport').textContent=['Release portfolio — '+date,metrics.active+' active · '+metrics.ready+' readiness complete · '+metrics.atRisk+' at risk · '+metrics.released+' released',...risks.map(x=>'- '+x.plan.id+': '+x.reason)].join('\n');
};
function editPlan(p=null){
 editing=p?.id||null;$('releaseEditorTitle').textContent=p?'Edit release plan':'New release plan';$('releaseForm').reset();
 const f=$('releaseForm').elements;if(p){for(const key of ['title','owner','planned','scope','rollback'])f[key].value=p[key];}else f.planned.value=C.today();
 $('releaseDependencies').replaceChildren(...state.cases.map(c=>{const label=el('label',undefined,'dependency-option'),input=el('input'),content=el('div');input.type='checkbox';input.name='dependency';input.value=c.id;input.checked=Boolean(p?.dependencies.includes(c.id));content.append(el('strong',c.title),el('small',c.id+' · '+c.stage));label.append(input,content);return label;}));
 $('releaseEditorError').textContent=p?'Material changes reset all readiness evidence.':'';
 $('releaseEditor').showModal();
}
function openPlan(id){
 const p=lookup(id);if(!p)return;active=id;const r=R.readiness(p,state.cases,C.today());$('releaseTitle').textContent=p.title;
 $('releaseInfo').replaceChildren(...[['Release ID',p.id],['Status',p.status],['Owner',p.owner],['Planned date',p.planned],['Scope and success criteria',p.scope],['Rollback strategy',p.rollback],['Approval',p.approval?p.approval.actor+' · '+p.approval.date+' · '+p.approval.note:'Not approved'],['Execution',p.released?p.released.actor+' · '+p.released.date+' · '+p.released.note:'Not released']].map(([k,v])=>details(k,v)));
 $('releaseDependencyList').replaceChildren(...r.deps.map(d=>{const line=el('div',undefined,'release-list-row'),name=el('div'),b=el('button','Open request','secondary');name.append(el('strong',d.case?.title||d.id),el('small',d.id+' · '+(d.case?.stage||'Missing')));b.disabled=!d.case;b.onclick=()=>{$('releaseDetail').close();openCase(d.id);};line.append(name,b);return line;}));
 $('releaseGates').replaceChildren(...R.gates.map(g=>{const line=el('div',undefined,'release-list-row'),content=el('div'),e=p.checks[g.key];content.append(el('strong',g.name),el('small',e?e.actor+' · '+e.date+' · '+e.evidence:g.detail));line.append(content,el('span',e?'Recorded':'Pending','pill '+(e?'done':'')));return line;}));
 $('gateSelect').replaceChildren(...R.gates.map(g=>{const op=el('option',g.name);op.value=g.key;return op;}));$('releaseGateForm').reset();$('releaseGateForm').classList.toggle('hidden',p.status!=='Draft');
 $('releaseReadinessNotice').textContent=p.status==='Released'?'Release execution recorded.':r.ready?'All dependencies and readiness gates are complete. Independent approval and execution controls still apply.':r.pending.length+' open or missing dependencies · '+(r.total-r.completed)+' pending readiness gates. Complete these before approval.';
 $('releaseAction').replaceChildren(...(p.status==='Draft'?['Approve']:p.status==='Approved'?['Mark released','Reopen']:[]).map(a=>el('option',a)));
 $('releaseActionForm').reset();$('releaseActionForm').classList.toggle('hidden',p.status==='Released');$('editRelease').classList.toggle('hidden',p.status!=='Draft');
 $('releaseHistory').replaceChildren(...p.history.map(h=>el('li',h.date+' · '+h.action+' — '+h.detail)));
 $('releaseError').textContent='';if(!$('releaseDetail').open)$('releaseDetail').showModal();
}
function save(before,after,action){
 if(after===before)return;
 if(before)state.releases=state.releases.map(p=>p.id===after.id?after:p);else state.releases.push(after);
 record('Release '+action+' · '+after.id,before,after);
}
$('newRelease').onclick=()=>editPlan();
$('cancelRelease').onclick=()=>$('releaseEditor').close();
$('closeRelease').onclick=()=>$('releaseDetail').close();
$('editRelease').onclick=()=>{const p=lookup(active);$('releaseDetail').close();editPlan(p);};
$('releaseForm').onsubmit=e=>{
 e.preventDefault();try{
  const form=new FormData(e.target),input=Object.fromEntries(form);input.dependencies=form.getAll('dependency');
  const before=editing?lookup(editing):null,after=before?R.edit(before,input,state.cases,C.today()):R.create(input,state.cases,'REL-'+crypto.randomUUID().slice(0,8),C.today());
  save(before,after,before?'updated':'created');$('releaseEditor').close();openPlan(after.id);
 }catch(error){$('releaseEditorError').textContent=error.message;}
};
$('releaseGateForm').onsubmit=e=>{
 e.preventDefault();const p=lookup(active),d=Object.fromEntries(new FormData(e.target));
 try{const after=R.check(p,d.gate,d.evidence,d.actor,C.today());save(p,after,'readiness recorded');openPlan(after.id);}catch(error){$('releaseError').textContent=error.message;}
};
$('releaseActionForm').onsubmit=e=>{
 e.preventDefault();const p=lookup(active),d=Object.fromEntries(new FormData(e.target));
 try{const after=R.transition(p,d.action,d,state.cases,C.today());save(p,after,d.action);openPlan(after.id);}catch(error){$('releaseError').textContent=error.message;}
};
$('exampleRelease').onclick=()=>{
 try{
  const source=state.cases.find(c=>c.id==='REQ-1003')||state.cases.find(c=>c.category==='Process change');
  if(!source)throw Error('Create a process change request first to use this example.');
  const p=R.create({title:'Operational intake form improvement',owner:'Alex',planned:C.today(),scope:'Simulated release of an improved request intake form. Success: required fields and routing tested; linked change receives independent approval.',rollback:'Restore the preceding intake form and validate request routing; notify the synthetic process owner.',dependencies:[source.id]},state.cases,'REL-EXAMPLE-INTAKE',C.today());
  save(null,p,'example created');$('releaseMessage').textContent='Example plan created and linked to an existing process change request.';openPlan(p.id);
 }catch(error){$('releaseMessage').textContent=error.message;}
};
$('releaseSearch').oninput=renderReleases;$('releaseFilter').onchange=renderReleases;
renderReleases();
})();
