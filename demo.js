/* TaskFlow AI | Copyright (c) 2026 Keya Dhanani. All rights reserved in original protectable material owned by Keya Dhanani. See LICENSE for permitted-use boundaries. */
'use strict';
(function(){
const stages=[
['Request intake','Create a synthetic reporting discrepancy. The category automatically determines the responsible team and a two-day SLA.',()=>W.createCase({title:'Investigate a reporting variance',category:'Reporting discrepancy',source:'Synthetic internal dashboard totals differ from the reconciliation source.'},'DEMO-001',C.today())],
['Accountable assignment','Assign the request to an analyst. The workflow refuses assignment without an owner.',c=>W.transition(c,'Assign',{actor:'Jordan (demo)'})],
['Start processing','Move the request into execution after assignment.',c=>W.transition(c,'Start')],
['Handle an exception','Record an unavailable source file as a blocker. The case now requires resolution evidence before resuming.',c=>W.transition(c,'Block',{note:'Source reconciliation file is temporarily unavailable.'})],
['Resolve and resume','Document that the source file was received; resume the prior stage.',c=>W.transition(c,'Resume',{note:'Reconciliation file received and verified.'})],
['Submit for review','Record resolution evidence and require independent review.',c=>W.transition(c,'Submit for review',{note:'Reconciled source and dashboard totals; variance resolved.'})],
['Verify closure','Record a simulated independent reviewer and approval rationale; the workflow checks reviewer separation.',c=>W.transition(c,'Approve and close',{actor:'Maya (demo)',note:'Reviewed reconciliation evidence and accepted closure.'})]
];
let step=0,c=null;
function renderDemo(){
$('demoProgress').replaceChildren(...stages.map(([label],i)=>{let x=el('div',undefined,'demo-step '+(i<step?'finished':i===step?'current':''));x.append(el('span',i<step?'✓':String(i+1)),el('strong',label));return x;}));
$('demoStepTitle').textContent=step===stages.length?'Workflow complete':stages[step][0];
$('demoStepDetail').textContent=step===stages.length?'The request has a complete execution trace and a recorded independent reviewer. Return to the work queue to create your own case.':stages[step][1];
$('nextDemo').textContent=step===stages.length?'Completed':step===0?'Start workflow':'Execute next step';
$('nextDemo').disabled=step===stages.length;
$('demoRecord').replaceChildren(...(c?[['Request',c.id],['Stage',c.stage],['Routed team',c.team],['Owner',c.owner||'Unassigned'],['SLA due',c.due],['Blocker',c.blocker||'None'],['Evidence',c.resolution||'Pending'],['Reviewer',c.reviewer||'Pending']].map(([label,v])=>{let x=el('div',undefined,'demo-field');x.append(el('small',label),el('strong',v));return x;}):[el('p','Start the workflow to generate the request record.')]));
$('demoTrace').replaceChildren(...(c?c.history.map(h=>el('li',h.action+' — '+h.detail)):[el('li','No actions executed yet.')]));
}
$('nextDemo').onclick=()=>{if(step>=stages.length)return;try{c=stages[step][2](c);step++;renderDemo();}catch(e){toast(e.message);}};
$('resetDemo').onclick=()=>{step=0;c=null;renderDemo();};
renderDemo();
})();
