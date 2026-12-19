'use strict';
(function(){
const O=Onboarding;
if(!Array.isArray(state.clients))state.clients=[];
if(!Array.isArray(state.onboardOutbox))state.onboardOutbox=[];
let active=null;
const find=id=>state.clients.find(c=>c.id===id);
const option=(name,value=name)=>{const op=el('option',name);op.value=value;return op;};
const data=CFPB_SNAPSHOT.records.filter(r=>r.issue==='Opening an account');
$('onboardSourceInsight').textContent=data.length+' real CFPB checking/savings complaints classified as opening an account · '+CFPB_SNAPSHOT.period_start+' to '+CFPB_SNAPSHOT.period_end+'. Source: CFPB public reference snapshot.';
$('viewOnboardSource').onclick=()=>{document.querySelector('nav button[data-tab="publicdata"]').click();$('publicSearch').value='';$('publicTimely').value='';$('publicIssue').value='Opening an account';$('publicIssue').dispatchEvent(new Event('change'));};
$('onboardService').append(...O.services.map(x=>option(x)));
$('onboardFilter').append(...O.stages.map(x=>option(x)));
function link(c,text='Open'){const b=el('button',text,'secondary');b.onclick=()=>show(c.id);return b;}
function stageStyle(stage){return stage==='Activated'?'done':stage==='On hold'?'blocked':stage==='Approval'?'review':stage==='Approved'?'assigned':'';}
window.renderOnboarding=function(){
 const clients=state.clients,date=C.today(),m=O.metrics(clients,date);
 $('onboardMetrics').replaceChildren(stat('In onboarding',m.active,'Not yet activated'),stat('Activated',m.activated,'Approved and activated'),stat('Activation overdue',m.overdue,'Missed target date'),stat('Follow-ups due',m.followups,'Weekly relationship commitments'));
 $('onboardStages').replaceChildren(...O.stages.map(stage=>{const b=el('button',undefined,'stage '+stageStyle(stage));b.classList.toggle('stage-selected',$('onboardFilter').value===stage);b.setAttribute('aria-pressed',String($('onboardFilter').value===stage));b.append(el('strong',String(clients.filter(c=>c.stage===stage).length)),el('span',stage));b.onclick=()=>{$('onboardFilter').value=$('onboardFilter').value===stage?'':stage;renderOnboarding();};return b;}));
 const query=$('onboardSearch').value.trim().toLowerCase(),filter=$('onboardFilter').value,list=clients.filter(c=>(!filter||c.stage===filter)&&[c.id,c.name,c.owner,c.service].join(' ').toLowerCase().includes(query)).sort((a,b)=>Number(O.issues(b,date).includes('Activation target overdue'))-Number(O.issues(a,date).includes('Activation target overdue'))||a.target.localeCompare(b.target));
 $('onboardCount').textContent=list.length+' of '+clients.length+' fictional clients';
 $('onboardRows').replaceChildren(...list.map(c=>{const tr=el('tr'),name=el('td',c.name),stage=el('td'),r=O.readiness(c),due=el('td',c.target),action=el('td');name.append(el('small',c.id+' · '+c.service));stage.append(el('span',c.stage,'pill '+stageStyle(c.stage)));due.append(el('small','Follow-up: '+c.nextContact));if(O.issues(c,date).includes('Activation target overdue'))due.classList.add('late');action.append(link(c));tr.append(name,el('td',c.owner),stage,el('td',r.verified+' / '+r.total),due,action);return tr;}));
 if(!list.length){const tr=el('tr'),td=el('td',clients.length?'No matching client records.':'No client records. Add a fictional client or load sample clients.');td.colSpan=6;tr.append(td);$('onboardRows').append(tr);}
 $('loadOnboardExamples').disabled=['CL-EX-001','CL-EX-002','CL-EX-003'].every(id=>clients.some(c=>c.id===id));
 const drafts=state.onboardOutbox;$('copyOnboardDrafts').disabled=!drafts.length;
 $('onboardDraftRows').replaceChildren(...drafts.slice().reverse().map(d=>{const row=el('tr');row.append(el('td',d.client),el('td',d.kind),el('td',d.recipient),el('td',d.week),el('td',d.date));return row;}));
 if(!drafts.length){const row=el('tr'),td=el('td','No weekly reminder drafts.');td.colSpan=5;row.append(td);$('onboardDraftRows').append(row);}
 const risks=clients.flatMap(c=>O.issues(c,date).map(reason=>({c,reason})));
 $('onboardRiskList').replaceChildren(...risks.map(({c,reason})=>{const row=el('div',undefined,'release-list-row'),body=el('div');body.append(el('strong',c.name),el('small',reason+' · '+c.owner));row.append(body,link(c));return row;}));
 if(!risks.length)$('onboardRiskList').append(el('p','No active onboarding or relationship exceptions.','empty-state'));
 $('onboardReport').textContent=['Client onboarding — '+date,m.active+' in onboarding · '+m.activated+' activated · '+m.overdue+' overdue · '+m.followups+' follow-ups due',...risks.map(({c,reason})=>'- '+c.id+' · '+reason)].join('\n');
};
function save(before,after,action){
 if(before)state.clients=state.clients.map(c=>c.id===after.id?after:c);else state.clients.push(after);
 record('Client '+action+' · '+after.id,before,after);
}
function show(id){
 const c=find(id);if(!c)return;active=id;const r=O.readiness(c),date=C.today();
 $('onboardTitle').textContent=c.name;
 $('onboardInfo').replaceChildren(...[['Client ID',c.id+' · Fictional'],['Service',c.service],['Relationship owner',c.owner],['Current stage',c.stage],['Target activation',c.target],['Next weekly follow-up',c.nextContact],['Scope',c.context],['Hold reason',c.blocker],['Independent approval',c.approval?c.approval.actor+' · '+c.approval.date+' · '+c.approval.note:'Not recorded'],['Activation',c.activation?c.activation.actor+' · '+c.activation.date+' · '+c.activation.note:'Not recorded']].map(([k,v])=>details(k,v)));
 $('onboardDocList').replaceChildren(...O.documents.map(d=>{const doc=c.docs[d.key],row=el('div',undefined,'release-list-row'),body=el('div');body.append(el('strong',d.name),el('small',(doc.verification||doc.receipt||doc.rework)?.note||'No evidence recorded'));row.append(body,el('span',doc.status,'pill '+(doc.status==='Verified'?'done':doc.status==='Rework required'?'blocked':'')));return row;}));
 $('onboardDocForm').classList.toggle('hidden',!['Documentation','Verification'].includes(c.stage));
 const candidateDocs=O.documents.filter(d=>c.stage==='Documentation'?c.docs[d.key].status!=='Verified':['Received','Verified'].includes(c.docs[d.key].status));
 $('onboardDocKey').replaceChildren(...candidateDocs.map(d=>option(d.name,d.key)));
 $('onboardDocForm').reset();docActions();
 $('onboardAction').replaceChildren(...O.actions(c).map(x=>option(x)));$('onboardActionForm').reset();$('onboardActionForm').classList.toggle('hidden',!O.actions(c).length);
 $('onboardContacts').replaceChildren(...c.contacts.slice().reverse().map(d=>{const row=el('div',undefined,'release-list-row'),body=el('div');body.append(el('strong',d.date+' · '+d.actor),el('small',d.note));row.append(body);return row;}));
 if(!c.contacts.length)$('onboardContacts').append(el('p','No contact records yet.','empty-state'));
 $('onboardContactForm').reset();
 const existing=state.cases.some(x=>x.id===O.escalationId(c)),eligible=c.stage==='On hold'||(c.stage!=='Activated'&&c.target<date);
 $('escalateOnboard').classList.toggle('hidden',!existing&&!eligible);$('escalateOnboard').textContent=existing?'Open escalation request':'Create escalation request';
 $('onboardHistory').replaceChildren(...c.history.map(h=>el('li',h.date+' · '+h.action+' — '+h.detail)));
 $('onboardError').textContent='';if(!$('onboardDetail').open)$('onboardDetail').showModal();
}
function docActions(){
 const c=find(active),key=$('onboardDocKey').value,doc=c?.docs[key];const choices=!doc?[]:c.stage==='Documentation'?['Receive']:doc.status==='Received'?['Verify','Require rework']:['Require rework'];
 $('onboardDocAction').replaceChildren(...choices.map(x=>option(x)));$('onboardDocForm').querySelector('button[type="submit"]').disabled=!choices.length;
}
$('onboardDocKey').onchange=docActions;
$('newClient').onclick=()=>{$('onboardForm').reset();$('onboardForm').elements.target.value=W.day(14,C.today());$('onboardEditorError').textContent='';$('onboardEditor').showModal();};
$('cancelClient').onclick=()=>$('onboardEditor').close();$('closeClient').onclick=()=>$('onboardDetail').close();
$('onboardForm').onsubmit=e=>{e.preventDefault();try{const c=O.create(Object.fromEntries(new FormData(e.target)),'CL-'+crypto.randomUUID().slice(0,8),C.today());save(null,c,'created');$('onboardEditor').close();show(c.id);}catch(err){$('onboardEditorError').textContent=err.message;}};
$('onboardDocForm').onsubmit=e=>{e.preventDefault();const c=find(active),d=Object.fromEntries(new FormData(e.target));try{const next=O.doc(c,d.key,d.action,d,C.today());save(c,next,'checklist '+d.action);show(next.id);}catch(err){$('onboardError').textContent=err.message;}};
$('onboardActionForm').onsubmit=e=>{e.preventDefault();const c=find(active),d=Object.fromEntries(new FormData(e.target));try{const next=O.transition(c,d.action,d,C.today());save(c,next,d.action);show(next.id);}catch(err){$('onboardError').textContent=err.message;}};
$('onboardContactForm').onsubmit=e=>{e.preventDefault();const c=find(active),d=Object.fromEntries(new FormData(e.target));try{const next=O.logContact(c,d,C.today());save(c,next,'contact logged');show(next.id);}catch(err){$('onboardError').textContent=err.message;}};
$('escalateOnboard').onclick=()=>{const c=find(active),id=O.escalationId(c);try{if(!state.cases.some(x=>x.id===id)){const item=O.escalation(c,state.cases,C.today());state.cases.push(item);record('Onboarding escalation · '+id,null,item);}$('onboardDetail').close();document.querySelector('nav button[data-tab="workflow"]').click();openCase(id);}catch(err){$('onboardError').textContent=err.message;}};
$('runOnboardReminders').onclick=()=>{const drafts=O.reminders(state.clients,state.onboardOutbox,C.today());if(!drafts.length){$('onboardMessage').textContent='No new weekly drafts qualify.';return;}state.onboardOutbox.push(...drafts);record('Weekly onboarding reminder scan',null,{drafts});$('onboardMessage').textContent=drafts.length+' local drafts created; no messages were delivered.';};
$('copyOnboardDrafts').onclick=()=>copy(state.onboardOutbox.map(d=>d.week+' | '+d.recipient+' | '+d.message).join('\n'));
$('loadOnboardExamples').onclick=()=>{
 const today=C.today(),start=W.day(-10,today),note={actor:'Alex',note:'Fictional sample evidence only'},make=(id,name,owner,service)=>O.create({name,owner,service,target:W.day(7,start),context:'Illustrative onboarding record: validate required checklist, independent approval and controlled activation.'},id,start);
 let a=make('CL-EX-001','Alder Ridge Consulting (fictional)','Alex',O.services[0]);a=O.transition(a,'Start documentation',note,start);a=O.doc(a,'profile','Receive',note,start);a=O.transition(a,'Hold',{actor:'Alex',note:'Awaiting synthetic service agreement checklist.'},start);
 let b=make('CL-EX-002','Harbor Point Studio (fictional)','Maya',O.services[1]);b=O.transition(b,'Start documentation',note,start);for(const d of O.documents)b=O.doc(b,d.key,'Receive',note,start);b=O.transition(b,'Submit for verification',note,start);b=O.doc(b,'profile','Verify',note,start);
 let c=make('CL-EX-003','Juniper Trail Services (fictional)','Jordan',O.services[2]);c=O.transition(c,'Start documentation',note,start);for(const d of O.documents)c=O.doc(c,d.key,'Receive',note,start);c=O.transition(c,'Submit for verification',note,start);for(const d of O.documents)c=O.doc(c,d.key,'Verify',note,start);c=O.transition(c,'Submit for approval',note,start);c=O.transition(c,'Approve',{actor:'Maya',note:'Synthetic independent approval.'},start);c=O.transition(c,'Activate',note,start);c=O.logContact(c,note,W.day(-2,today));
 const added=[a,b,c].filter(c=>!find(c.id));state.clients.push(...added);record('Loaded fictional onboarding sample clients',null,{created:added});$('onboardMessage').textContent=added.length+' fictional clients added. Existing records preserved.';
};
$('onboardSearch').oninput=renderOnboarding;$('onboardFilter').onchange=renderOnboarding;
renderOnboarding();
})();
