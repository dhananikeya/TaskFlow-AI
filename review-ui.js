'use strict';
const R=Reviews;
if(!Array.isArray(state.reviewOutbox))state.reviewOutbox=[];
const reviewToday=()=>C.today();
$('reviewYear').value=reviewToday().slice(0,4);
$('reviewHalf').value=Number(reviewToday().slice(5,7))<=6?'H1':'H2';
const selection=()=>[Number($('reviewYear').value),$('reviewHalf').value,reviewToday()];
const reviewPlan=()=>R.plan(state.cases,...selection());
window.renderReviews=function(){
  let p;
  try{p=reviewPlan();}catch(e){
    $('cycleWindow').textContent=e.message;
    for(const id of ['reviewMetrics','reviewRows','reminderRows'])$(id).replaceChildren();
    for(const id of ['launchReviews','scanReminders','copyReminders'])$(id).disabled=true;
    return;
  }
  const date=reviewToday(),existing=p.rows.map(x=>x.existing).filter(Boolean),closed=existing.filter(x=>x.stage==='Closed').length;
  $('cycleWindow').textContent='Cycle '+p.cycle.id+' · opens '+p.cycle.launch+' · due '+p.cycle.due+(p.available?' · eligible to run':' · not yet open');
  $('reviewMetrics').replaceChildren(stat('Generated',existing.length+'/'+p.rows.length,'Assigned review cases'),stat('Approved',closed,'Independent approval recorded'),stat('Outstanding',existing.length-closed,'Open generated reviews'),stat('SLA overdue',existing.filter(x=>x.stage!=='Closed'&&W.breach(x,date)).length,'Open past deadline'));
  $('reviewRows').replaceChildren(...p.rows.map(x=>{
    const tr=el('tr'),name=el('td',x.title),team=el('td',x.team),stage=el('td'),due=el('td',p.cycle.due),action=el('td');
    name.append(el('small',x.id));team.append(el('small',x.existing?.owner||x.owner+' (planned)'));
    stage.append(el('span',x.existing?.stage||'Not generated','pill '+(x.existing?.stage||'').toLowerCase().replaceAll(' ','-')));
    if(x.existing){const b=el('button','Open','secondary');b.onclick=()=>openCase(x.id);action.append(b);}else action.textContent='—';
    tr.append(name,team,stage,due,action);return tr;
  }));
  $('launchReviews').disabled=!p.available||!p.missing;
  $('scanReminders').disabled=!existing.some(x=>x.stage!=='Closed');
  const drafts=state.reviewOutbox.filter(x=>x.cycle===p.cycle.id);
  $('copyReminders').disabled=!drafts.length;
  $('reminderRows').replaceChildren(...drafts.map(x=>{const tr=el('tr'),cell=el('td',x.caseId);cell.append(el('small',x.message));tr.append(cell,el('td',x.kind),el('td',x.recipient),el('td',x.date));return tr;}));
  if(!drafts.length){const tr=el('tr'),td=el('td','No reminder drafts for this cycle.');td.colSpan=4;tr.append(td);$('reminderRows').append(tr);}
};
function changeCycle(){$('reviewStatus').textContent='';renderReviews();}
$('reviewYear').oninput=changeCycle;
$('reviewHalf').onchange=changeCycle;
$('launchReviews').onclick=()=>{
  try{
    const result=R.launch(state.cases,...selection());
    if(!result.created.length)return $('reviewStatus').textContent='All review cases already exist.';
    state.cases=result.cases;
    record('Review cycle launched · '+result.cycle.id,null,{cycle:result.cycle,created:result.created,skipped:result.skipped});
    $('reviewStatus').textContent=result.created.length+' assigned cases created; '+result.skipped+' existing cases preserved. Open any row to complete its review.';
  }catch(e){$('reviewStatus').textContent=e.message;}
};
$('scanReminders').onclick=()=>{
  try{
    const p=reviewPlan(),drafts=R.reminders(state.cases,state.reviewOutbox,reviewToday(),p.cycle.id);
    if(!drafts.length)return $('reviewStatus').textContent='No new reminder drafts qualify today.';
    state.reviewOutbox.push(...drafts);
    record('Review reminder scan · '+p.cycle.id,null,{drafts});
    $('reviewStatus').textContent=drafts.length+' draft(s) added to the local outbox; no messages were sent.';
  }catch(e){$('reviewStatus').textContent=e.message;}
};
$('copyReminders').onclick=()=>{const p=reviewPlan(),drafts=state.reviewOutbox.filter(x=>x.cycle===p.cycle.id);copy(drafts.map(x=>x.date+' | '+x.recipient+' | '+x.message).join('\n'));};
renderReviews();
