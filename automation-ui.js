/* TaskFlow AI | Copyright (c) 2026 Keya Dhanani. All rights reserved in original protectable material owned by Keya Dhanani. See LICENSE for permitted-use boundaries. */
'use strict';
(function(){
const A=Automation;
if(!Array.isArray(state.automationRuns))state.automationRuns=[];
if(!state.impactAssumptions)state.impactAssumptions=A.assumptions();
const today=C.today();
$('autoYear').value=today.slice(0,4);$('autoHalf').value=Number(today.slice(5,7))<=6?'H1':'H2';
const workflowName=id=>A.catalog.find(w=>w.id===id)?.name||id;
const fmt=n=>Number(n).toLocaleString(undefined,{maximumFractionDigits:2});
const usd=n=>Number(n).toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2});
function saveCsv(name,rows){
 const quote=x=>'"'+String(x??'').replace(/^[\s]*[=+@-]/,"'$&").replace(/"/g,'""')+'"';
 const href=URL.createObjectURL(new Blob([rows.map(r=>r.map(quote).join(',')).join('\r\n')],{type:'text/csv'})),a=el('a');a.href=href;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(href),1000);
}
window.runAutomation=function(id,params){
 const timestamp=new Date().toISOString(),start=performance.now(),result=A.execute(state,id,params,C.today(),'RUN-'+crypto.randomUUID().slice(0,8),timestamp);
 const run={...result.run,durationMs:Math.round((performance.now()-start)*100)/100};
 Object.assign(state,result.changes);state.automationRuns.unshift(run);
 record('Automation · '+workflowName(id)+' · '+run.status,null,{run});
 return run;
};
function openRun(run){
 $('automationTitle').textContent=workflowName(run.workflow);
 $('automationInfo').replaceChildren(...[['Run ID',run.id],['Outcome',run.status],['Started',new Date(run.time).toLocaleString()],['Scope',Object.keys(run.params).length?JSON.stringify(run.params):'Current local work registers'],['Checked',String(run.checked)],['Generated',String(run.generated)],['Findings',String(run.findings)],['Existing preserved',String(run.skipped)],['Local execution duration',run.durationMs+' ms'],['Result',run.message]].map(([k,v])=>details(k,v)));
 $('automationOutputs').replaceChildren(...run.outputs.map(x=>{const row=el('div',undefined,'release-list-row'),body=el('div');body.append(el('strong',x.kind+' · '+x.id),el('small',x.detail));row.append(body);return row;}));
 if(!run.outputs.length)$('automationOutputs').append(el('p','No new outputs or findings in this run.','empty-state'));
 $('automationDetail').showModal();
}
$('closeAutomation').onclick=()=>$('automationDetail').close();
$('workflowLibrary').replaceChildren(...A.catalog.map(w=>{
 const row=el('div',undefined,'automation-workflow-row'),body=el('div'),right=el('div',undefined,'automation-workflow-actions'),b=el('button','Run workflow');
 body.append(el('small',w.scope),el('h3',w.name),el('p',w.description));right.append(el('span',w.trigger,'pill'),b);b.onclick=()=>{const params=['cycle-launch','review-reminders'].includes(w.id)?{year:Number($('autoYear').value),half:$('autoHalf').value}:{};const run=runAutomation(w.id,params);$('automationMessage').textContent=run.status+' · '+run.message;openRun(run);};row.append(body,right);return row;
}));
function setAssumptionInputs(){
 $('impactRate').value=state.impactAssumptions.hourlyRate;$('impactCost').value=state.impactAssumptions.periodCost;
 $('impactRows').replaceChildren(...A.catalog.filter(w=>w.manual!==null).map(w=>{
  const row=el('tr'),name=el('td',w.name),count=el('td','0'),manualCell=el('td'),assistedCell=el('td'),net=el('td','0');count.id='impact-count-'+w.id;net.id='impact-net-'+w.id;name.append(el('small',w.unit));
  for(const [field,cell] of [['manual',manualCell],['assisted',assistedCell]]){const input=el('input');input.type='number';input.min=0;input.step='0.1';input.value=state.impactAssumptions.workflows[w.id][field];input.id='impact-'+field+'-'+w.id;input.setAttribute('aria-label',w.name+' '+field+' minutes per unit');input.oninput=preview;input.onchange=commitAssumptions;cell.append(input);}
  row.append(name,count,manualCell,assistedCell,net);return row;
 }));
}
function readInputs(){return {hourlyRate:$('impactRate').value,periodCost:$('impactCost').value,workflows:Object.fromEntries(A.catalog.filter(w=>w.manual!==null).map(w=>[w.id,{manual:$('impact-manual-'+w.id).value,assisted:$('impact-assisted-'+w.id).value}]))};}
function chart(id,rows){const max=Math.max(1,...rows.map(r=>r.value));$(id).replaceChildren(...rows.map(r=>{const line=el('div',undefined,'workload-row'),label=el('div',undefined,'workload-label'),bar=el('div',undefined,'workload-track'),fill=el('div',undefined,'workload-fill');label.append(el('span',r.label),el('strong',fmt(r.value)));fill.style.width=(r.value/max*100)+'%';bar.append(fill);line.append(label,bar);return line;}));}
function renderImpact(){
 try{
  const m=A.roi(state.automationRuns,readInputs());$('impactError').textContent='';
  $('impactMetrics').replaceChildren(stat('Recorded outputs',fmt(m.outputs),'Generated cases & local drafts'),stat('Estimated net hours',fmt(m.hours),'Manual minus assisted estimate'),stat('Estimated labor value',usd(m.laborValue),'Modeled hours × labor rate'),stat('Estimated ROI',m.roiPercent===null?'—':fmt(m.roiPercent)+'%',m.roiPercent===null?'Enter period cost to calculate':'Net value ÷ period cost'));
  for(const r of m.rows){$('impact-count-'+r.id).textContent=fmt(r.count);$('impact-net-'+r.id).textContent=fmt(r.netMinutes);}
  chart('impactOutputChart',m.rows.map(r=>({label:r.name,value:r.count})));
  chart('impactEffortChart',[{label:'Manual estimate (minutes)',value:m.manualMinutes},{label:'Assisted estimate (minutes)',value:m.assistedMinutes}]);
  $('impactFormula').textContent='Estimated net benefit: '+usd(m.netValue)+' = '+usd(m.laborValue)+' modeled labor value − '+usd(m.periodCost)+' incremental cost. ROI = net benefit ÷ incremental cost; unavailable when cost is zero.';
  const s=A.summary(state.automationRuns);$('automationReport').textContent=['Automation activity — '+C.today(),s.runs+' recorded runs · '+s.generated+' new outputs · '+s.failed+' failed','Illustrative only: '+fmt(m.hours)+' estimated net hours · '+usd(m.netValue)+' estimated net benefit', 'Assumptions: '+JSON.stringify(readInputs())].join('\n');
  $('exportImpact').disabled=false;return m;
 }catch(error){
  $('impactError').textContent=error.message;$('impactMetrics').replaceChildren();$('impactOutputChart').replaceChildren();$('impactEffortChart').replaceChildren();
  for(const w of A.catalog.filter(w=>w.manual!==null)){$('impact-count-'+w.id).textContent='—';$('impact-net-'+w.id).textContent='—';}
  $('impactFormula').textContent='Enter valid nonnegative assumptions to calculate modeled impact.';$('exportImpact').disabled=true;$('automationReport').textContent='Automation reported; impact model has invalid assumptions.';return null;
 }
}
function preview(){renderImpact();}
function commitAssumptions(){
 if(!renderImpact())return;
 const before=state.impactAssumptions,after=readInputs();if(JSON.stringify(before)===JSON.stringify(after))return;
 state.impactAssumptions=after;record('Impact model assumptions updated',before,after);
}
$('impactRate').oninput=preview;$('impactRate').onchange=commitAssumptions;$('impactCost').oninput=preview;$('impactCost').onchange=commitAssumptions;
$('resetImpact').onclick=()=>{const before=state.impactAssumptions;state.impactAssumptions=A.assumptions();setAssumptionInputs();record('Impact model reset to illustrative assumptions',before,state.impactAssumptions);};
$('exportImpact').onclick=()=>{const m=renderImpact();if(!m)return;saveCsv('taskflow-impact-model.csv',[['Workflow','Unit','Actual outputs','Manual min/unit','Assisted min/unit','Estimated net minutes'],...m.rows.map(r=>[r.name,r.unit,r.count,r.manual,r.assisted,r.netMinutes]),['Estimate only'],['Loaded hourly rate',m.hourlyRate],['Modeled period cost',m.periodCost],['Estimated net hours',m.hours],['Estimated labor value',m.laborValue],['Estimated net benefit',m.netValue],['Estimated ROI (%)',m.roiPercent??'Unavailable']]);};
$('exportRuns').onclick=()=>saveCsv('taskflow-automation-runs.csv',[['Run ID','Workflow','Started','Status','Checked','Generated','Findings','Existing preserved','Local duration ms','Parameters','Result'],...state.automationRuns.map(r=>[r.id,workflowName(r.workflow),r.time,r.status,r.checked,r.generated,r.findings,r.skipped,r.durationMs,JSON.stringify(r.params),r.message])]);
window.renderAutomations=function(){
 const runs=state.automationRuns,s=A.summary(runs);
 $('automationMetrics').replaceChildren(stat('Recorded runs',s.runs,'Since console introduction'),stat('Completed',s.completed,'Successful execution'),stat('No changes',s.noChanges,'Idempotent or no eligible output'),stat('Failed',s.failed,'Invalid or unsuccessful run'));
 $('automationRows').replaceChildren(...runs.map(r=>{const tr=el('tr'),name=el('td',workflowName(r.workflow)),status=el('td'),action=el('td');name.append(el('small',r.id));status.append(el('span',r.status,'pill '+(r.status==='Completed'?'done':r.status==='Failed'?'blocked':'')));const b=el('button','Inspect','secondary');b.onclick=()=>openRun(r);action.append(b);tr.append(name,el('td',new Date(r.time).toLocaleString()),status,el('td',String(r.checked)),el('td',String(r.generated)),el('td',String(r.findings)),action);return tr;}));
 if(!runs.length){const tr=el('tr'),td=el('td','No automation executions recorded yet.');td.colSpan=7;tr.append(td);$('automationRows').append(tr);}
 $('exportRuns').disabled=!runs.length;renderImpact();
};
setAssumptionInputs();renderAutomations();
})();
