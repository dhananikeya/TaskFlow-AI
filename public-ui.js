/* TaskFlow AI | Copyright (c) 2026 Keya Dhanani. All rights reserved in original protectable material owned by Keya Dhanani. See LICENSE for permitted-use boundaries. */
'use strict';
(function(){
const P=PublicCases, snapshot=CFPB_SNAPSHOT, records=snapshot.records, size=25;
let page=0,active=null,filtered=[];
$('publicPeriod').textContent=records.length.toLocaleString()+' records · '+snapshot.period_start+' to '+snapshot.period_end+' · '+snapshot.product+' · Retrieved '+snapshot.retrieved_date;
$('publicIssue').append(...P.group(records,'issue').map(x=>{const option=el('option',x.name);option.value=x.name;return option;}));
function chart(id,groups,total){
 $(id).replaceChildren(...groups.map(x=>{const row=el('div',undefined,'workload-row'),label=el('div',undefined,'workload-label'),bar=el('div',undefined,'workload-track'),fill=el('div',undefined,'workload-fill');label.append(el('span',x.name),el('strong',x.count.toLocaleString()));fill.style.width=(total?100*x.count/total:0)+'%';bar.append(fill);row.append(label,bar);return row;}));
 if(!groups.length)$(id).append(el('p','No records match the filters.','empty-state'));
}
window.renderPublicData=function(){
 filtered=P.filter(records,{search:$('publicSearch').value,issue:$('publicIssue').value,timely:$('publicTimely').value});const s=P.stats(filtered);
 page=Math.min(page,Math.max(0,Math.ceil(filtered.length/size)-1));
 $('publicMetrics').replaceChildren(stat('Matching complaints',s.total.toLocaleString(),'Public source records'),stat('Reported timely response',s.rate===null?'—':s.rate+'%',s.knownTimely.toLocaleString()+' with Yes/No response'),stat('Reported not timely',s.notTimely.toLocaleString(),'Source classification'),stat('Avg. forwarding time',s.avgForwardDays===null?'—':s.avgForwardDays+'d',s.forwardCount.toLocaleString()+' valid date pairs · not resolution time'));
 chart('publicIssuesChart',s.issues,s.total);chart('publicResponsesChart',s.responses,s.total);
 $('publicRows').replaceChildren(...filtered.slice(page*size,(page+1)*size).map(r=>{
  const tr=el('tr'),name=el('td',r.issue),company=el('td',r.company||'Not reported'),date=el('td',r.date_received),response=el('td',r.company_response||'Not reported'),timely=el('td'),action=el('td');
  name.append(el('small','CFPB '+r.complaint_id+(r.sub_issue?' · '+r.sub_issue:'')));company.append(el('small',r.sub_product||r.product));date.append(el('small','Forwarded: '+(r.date_sent_to_company||'Not reported')));timely.append(el('span',r.timely||'Not reported','pill '+(r.timely==='Yes'?'done':r.timely==='No'?'blocked':'')));
  const open=el('button','Inspect','secondary');open.onclick=()=>show(r);action.append(open);tr.append(name,company,date,response,timely,action);return tr;
 }));
 if(!filtered.length){const tr=el('tr'),td=el('td','No matching complaints.');td.colSpan=6;tr.append(td);$('publicRows').append(tr);}
 $('publicCount').textContent=filtered.length?'Showing '+(page*size+1)+'–'+Math.min((page+1)*size,filtered.length)+' of '+filtered.length.toLocaleString():'0 matching records';
 $('publicPrev').disabled=page===0;$('publicNext').disabled=(page+1)*size>=filtered.length;$('exportPublicCases').disabled=!filtered.length;
};
function show(r){
 active=r;$('publicDetailTitle').textContent='CFPB complaint '+r.complaint_id;
 $('publicDetailInfo').replaceChildren(...[['Reported issue',r.issue],['Reported sub-issue',r.sub_issue],['Financial product',r.product],['Sub-product',r.sub_product],['Company',r.company],['Date received',r.date_received],['Date sent to company',r.date_sent_to_company],['Reported response',r.company_response],['Reported timely response',r.timely],['Submission channel',r.submitted_via]].map(([k,v])=>details(k,v)));
 const existing=state.cases.some(c=>c.id===P.idFor(r));$('createPublicCase').textContent=existing?'Open sandbox investigation':'Create sandbox investigation';$('publicDetailStatus').textContent='';$('publicDetail').showModal();
}
$('closePublicDetail').onclick=()=>$('publicDetail').close();
$('createPublicCase').onclick=()=>{
 if(!active)return;
 try{
  const id=P.idFor(active);if(!state.cases.some(c=>c.id===id)){const c=P.createExercise(records,state.cases,active.complaint_id,C.today());state.cases.push(c);record('Sandbox investigation from public CFPB record · '+c.id,null,c);}
  $('publicDetail').close();document.querySelector('nav button[data-tab="workflow"]').click();openCase(id);
 }catch(e){$('publicDetailStatus').textContent=e.message;}
};
for(const id of ['publicSearch','publicIssue','publicTimely'])$(id).addEventListener(id==='publicSearch'?'input':'change',()=>{page=0;renderPublicData();});
$('publicPrev').onclick=()=>{page--;renderPublicData();};$('publicNext').onclick=()=>{page++;renderPublicData();};
$('exportPublicCases').onclick=()=>{const a=el('a');a.href=URL.createObjectURL(new Blob([P.csv(filtered)],{type:'text/csv'}));a.download='cfpb-public-complaints-filtered.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
renderPublicData();
})();
