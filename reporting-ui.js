/* TaskFlow AI | Copyright (c) 2026 Keya Dhanani. All rights reserved in original protectable material owned by Keya Dhanani. See LICENSE for permitted-use boundaries. */
'use strict';
(function(){
const R=StakeholderReport;
let report;
const download=(name,content,mime)=>{const url=URL.createObjectURL(new Blob([content],{type:mime})),a=el('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
function drawFindings(){
 const visible=R.filter(report,$('stakeholderArea').value,$('stakeholderPriority').value);
 $('stakeholderFindingCount').textContent=visible.length+' of '+report.findings.length+' current findings';
 $('stakeholderFindingRows').replaceChildren(...visible.map(x=>{
  const row=el('tr'),record=el('td',x.title),flag=el('td');record.append(el('small',x.area+' · '+x.id));flag.append(el('span',x.priority,'report-priority '+(x.priority==='Escalate'?'escalate':'follow-up')));
  const action=el('td',x.reason);action.append(el('small',x.action));
  row.append(flag,record,el('td',x.owner),el('td',x.due||'—'),action);return row;
 }));
 if(!visible.length){const row=el('tr'),cell=el('td','No findings match this view.');cell.colSpan=5;row.append(cell);$('stakeholderFindingRows').append(row);}
 $('downloadFindings').disabled=!visible.length;
}
window.renderStakeholder=function(){
 report=R.snapshot(state,C.today());
 $('stakeholderAsOf').textContent='As of '+report.date+' · Current sandbox records';
 $('stakeholderMetrics').replaceChildren(
  stat('Active work',report.openWork,'Across four registers; linked items may overlap'),
  stat('Exception findings',report.findings.length,report.affected+' affected register records'),
  stat('Escalation records',report.escalations,'Overdue, blocked or held work'),
  stat('Awaiting decision',report.awaitingReview,'Requests in independent review'));
 $('stakeholderPortfolios').replaceChildren(...report.portfolios.map(p=>{
  const item=el('article',undefined,'report-portfolio'),head=el('h3',p.area),count=el('strong',p.active),data=el('div',undefined,'portfolio-statline');
  count.append(el('small',' active'));data.append(el('span',p.completed+' completed'),el('span',p.findings+' findings',p.findings?'report-warning':''));
  item.append(head,count,data);return item;
 }));
 $('stakeholderSummary').textContent=R.brief(report);
 drawFindings();
};
$('stakeholderArea').onchange=drawFindings;$('stakeholderPriority').onchange=drawFindings;
$('copyBrief').onclick=()=>copy(R.brief(report));
$('downloadBrief').onclick=()=>download('taskflow-stakeholder-brief-'+report.date+'.txt',R.brief(report),'text/plain;charset=utf-8');
$('downloadFindings').onclick=()=>download('taskflow-findings-'+report.date+'.csv',R.csv(R.filter(report,$('stakeholderArea').value,$('stakeholderPriority').value)),'text/csv;charset=utf-8');
renderStakeholder();
})();
