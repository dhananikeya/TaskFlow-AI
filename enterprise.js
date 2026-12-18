/* Enterprise controls shared by browser and Apps Script; no network or mail side effects. */
(function(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Enterprise = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const stages = ['Intake', 'Documentation', 'Configuration', 'Validation', 'Activated'];
  const requirements = {
    Intake: ['Confirm client scope and accountable coordinator'],
    Documentation: ['Receive required documents', 'Confirm documentation completeness'],
    Configuration: ['Complete service configuration', 'Record configuration checklist'],
    Validation: ['Complete validation checks', 'Obtain activation approval'],
    Activated: []
  };
  const text = (x, label) => {
    if (typeof x !== 'string' || !x.trim() || x.trim().length > 1000) throw Error(label + ' is required (maximum 1,000 characters).');
    return x.trim();
  };
  const date = x => {
    if (typeof x !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(x) || !Number.isFinite(Date.parse(x+'T00:00:00Z')) || new Date(x+'T00:00:00Z').toISOString().slice(0,10) !== x) throw Error('Invalid calendar date');
    return x;
  };
  const addDays = (d,n) => {const a = new Date(date(d)+'T00:00:00Z'); a.setUTCDate(a.getUTCDate()+n); return a.toISOString().slice(0,10);};
  const same = (a,b) => String(a||'').trim().toLowerCase()===String(b||'').trim().toLowerCase();
  const parse = (v, fallback=[]) => {if(Array.isArray(v))return v; try {const x = JSON.parse(v); return Array.isArray(x)?x:fallback;} catch{return fallback;}};
  function taskFields(t, input, now) {
    const owner = text(input.owner,'Owner'), reviewer = text(input.assignedReviewer,'Designated reviewer');
    if(same(owner,reviewer)) throw Error('Reviewer must differ from owner.');
    const priority = input.priority || 'Medium';
    if(!['High','Medium','Low'].includes(priority)) throw Error('Invalid priority');
    const due = date(input.due || t.due);
    return {...t,title:text(input.title,'Title'),owner,assignedReviewer:reviewer,description:text(input.description,'Description'),priority,due,supportingDoc:String(input.supportingDoc||'').trim(),recurring:input.recurring!==false&&input.recurring!=='No',created:t.created||date(now),history:parse(t.history)};
  }
  function taskAction(t, action, input, now) {
    date(now); const actor=text(input.actor,'Actor'),note=text(input.note,'Evidence or decision');
    const out={...t,history:parse(t.history).slice()};
    if(t.status==='Verified') throw Error('Verified responsibilities are read-only.');
    if (action==='Submit') {
      if(!['Pending','In progress'].includes(t.status)) throw Error('Only open responsibilities can be submitted.');
      if(!same(actor,t.owner)) throw Error('Only the assigned owner may submit.');
      out.status='Awaiting review';out.evidence=note;out.reviewer='';
    } else if (action==='Approve'||action==='Reject') {
      if(t.status!=='Awaiting review'||!t.evidence)throw Error('Submit completion evidence before review.');
      if(same(actor,t.owner)||!t.assignedReviewer||!same(actor,t.assignedReviewer))throw Error('Only the designated independent reviewer may decide.');
      out.status=action==='Approve'?'Verified':'In progress';
      out.reviewer=actor;
      out.reviewDecision=note;
      if(action==='Reject')out.evidence='';
    } else if(action==='Block') {
      if(!['Pending','In progress','Awaiting review'].includes(t.status))throw Error('Task cannot be blocked.');
      if(!same(actor,t.owner))throw Error('Only the assigned owner may block.');
      out.resumeStatus=t.status;out.status='Blocked';out.blocker=note;
    } else if(action==='Resolve') {
      if(t.status!=='Blocked'||!same(actor,t.owner))throw Error('Only the owner of a blocked task may resolve it.');
      out.status=t.resumeStatus||'In progress';out.blocker='';out.resumeStatus='';
    } else throw Error('Unknown task action');
    out.history.push({date:now,action,actor,note,from:t.status,to:out.status});return out;
  }
  function rollover(tasks, from, to, due, now) {
    date(due);date(now);
    if(!/^\d{4}-H[12]$/.test(from)||!/^\d{4}-H[12]$/.test(to))throw Error('Invalid review cycle');
    const expected=from.endsWith('1')?from.slice(0,5)+'H2':(Number(from.slice(0,4))+1)+'-H1';
    if(to!==expected)throw Error('Target must be the next cycle.');
    const ids=new Set(tasks.map(t=>t.id)), source=tasks.filter(t=>t.cycle===from);
    if(!source.length)throw Error('No responsibilities for selected cycle.');
    const rows=[];let duplicates=0,excluded=0;
    for(const t of source){
      if(t.recurring===false||t.recurring==='false'||t.recurring==='No'){excluded++;continue;}
      const id=t.id.split('@')[0]+'@'+to;
      if(ids.has(id)){duplicates++;continue;}
      ids.add(id);rows.push({...t,id,cycle:to,due,created:now,status:'Pending',reviewer:'',evidence:'',reviewDecision:'',blocker:'',resumeStatus:'',history:[],previousId:t.id});
    }
    return {rows,duplicates,excluded,sourceCount:source.length};
  }
  function clientFields(c,input,now){
    const intake=date(input.intake||now);if(date(c.due)<intake)throw Error('Target date cannot precede intake.');
    return {...c,intake,relationshipManager:text(input.relationshipManager||c.owner,'Relationship manager'),requirements:requirements[c.stage].slice(),completedRequirements:[],milestoneHistory:parse(c.milestoneHistory),interactions:parse(c.interactions),nextFollowUp:c.nextFollowUp||'',lastCommunication:c.lastCommunication||'',lastPreview:c.lastPreview||c.lastContact||''};
  }
  function advanceClient(c, completed, evidence, now){
    date(now);if(c.blocked||c.stage==='Activated')throw Error('Resolve blocker or select an active client.');
    const idx=stages.indexOf(c.stage);if(idx<0)throw Error('Unknown stage');
    const criteria=requirements[c.stage];
    if(!Array.isArray(completed)||criteria.some(x=>!completed.includes(x)))throw Error('Complete every required milestone criterion.');
    const note=text(evidence,'Milestone evidence'),target=stages[idx+1],history=parse(c.milestoneHistory).slice();
    history.push({date:now,from:c.stage,to:target,criteria:criteria.slice(),evidence:note});
    return {...c,stage:target,evidence:note,completedRequirements:[],requirements:requirements[target].slice(),milestoneHistory:history,nextReminder:target==='Activated'?'':c.nextReminder,activationDate:target==='Activated'?now:c.activationDate||''};
  }
  function interaction(c,input,now){
    date(now);const actor=text(input.actor,'Relationship owner'),note=text(input.note,'Interaction notes');
    const next=input.nextFollowUp?date(input.nextFollowUp):'';
    if(next&&next<now)throw Error('Follow-up cannot be before the interaction.');
    if(c.relationshipManager&&!same(actor,c.relationshipManager))throw Error('Use the assigned relationship manager.');
    const interactions=parse(c.interactions).concat([{date:now,actor,note,kind:text(input.kind,'Interaction type'),nextFollowUp:next}]);
    return {...c,relationshipManager:c.relationshipManager||actor,lastCommunication:now,nextFollowUp:next,interactions};
  }
  function reminderPreview(clients,log,now){
    date(now);const keys=new Set(log.map(x=>x.clientId+'@'+x.scheduledFor)),seen=new Set(),batch=[],errors=[];let skipped=0;
    const updated=clients.map(c=>{
      if(c.stage==='Activated'||!c.nextReminder)return c;
      try {
        date(c.nextReminder);if(c.nextReminder>now)return c;
        if(!stages.includes(c.stage)||!c.id||!c.owner||!/^([^@\s]+)@example\.invalid$/i.test(c.email))throw Error('Invalid stage, owner or synthetic recipient.');
        const id=c.id+'@'+c.nextReminder;
        if(seen.has(c.id)||keys.has(id)){skipped++;return c;}
        seen.add(c.id);keys.add(id);
        const remaining=requirements[c.stage].filter(r=>!parse(c.completedRequirements).includes(r)),next=addDays(now,7);
        batch.push({id,clientId:c.id,scheduledFor:c.nextReminder,to:c.email,subject:'Onboarding update: '+c.name,body:'Hello '+c.name+' team,\nYour onboarding is at '+c.stage+'. Outstanding requirements: '+remaining.join('; ')+'. '+(c.blocked?'Your coordinator is reviewing a dependency. ':'')+'Please coordinate with '+c.owner+'. Target activation: '+c.due+'. Thank you.',date:now,status:'Preview only',type:'Weekly reminder',owner:c.owner,nextScheduled:next,error:''});
        return {...c,lastPreview:now,nextReminder:next};
      }catch(e){errors.push({id:c.id,error:e.message});return c;}
    });
    return {clients:updated,log:[...log,...batch],batch,errors,skipped};
  }
  function controls(state,now){
    date(now);const flags=[];const add=(id,kind,owner,detail)=>flags.push({id,kind,owner:owner||'Unassigned',detail});
    for(const t of state.tasks.filter(t=>t.status!=='Verified')){
      if(!t.owner)add(t.id,'Missing owner',t.owner,'Assign an owner');
      if(t.due&&t.due<now)add(t.id,'Overdue task',t.owner,t.due);
      if(t.status==='Blocked')add(t.id,'Blocked responsibility',t.owner,t.blocker||'Missing blocker reason');
      if(t.status==='Awaiting review')add(t.id,'Awaiting approval',t.assignedReviewer,t.title);
    }
    for(const c of state.clients.filter(c=>c.stage!=='Activated')){
      if(!c.owner)add(c.id,'Missing owner',c.owner,'Assign coordinator');
      if(c.due&&c.due<now)add(c.id,'Overdue onboarding',c.owner,c.due);
      if(c.blocked)add(c.id,'Blocked client',c.owner,c.blocker||'Missing blocker reason');
      if(c.nextReminder&&c.nextReminder<=now)add(c.id,'Follow-up due',c.owner,c.nextReminder);
    }
    for(const c of state.clients.filter(c=>c.nextFollowUp&&c.nextFollowUp<=now))add(c.id,'Relationship follow-up',c.relationshipManager,c.nextFollowUp);
    return flags;
  }
  function metrics(s, now, cycle){
    const tasks=s.tasks.filter(t=>!cycle||t.cycle===cycle),clients=s.clients,flags=controls({...s,tasks},now);
    const verified=tasks.filter(t=>t.status==='Verified').length,activated=clients.filter(c=>c.stage==='Activated').length;
    const count=(list,key)=>Object.fromEntries([...new Set(list.map(x=>x[key]||'Unassigned'))].sort().map(v=>[v,list.filter(x=>(x[key]||'Unassigned')===v).length]));
    const durations=clients.filter(c=>c.stage==='Activated'&&c.intake&&c.activationDate).map(c=>(Date.parse(c.activationDate)-Date.parse(c.intake))/86400000).filter(d=>Number.isFinite(d)&&d>=0);
    const log=s.log||[],keys=new Set(log.map(x=>x.clientId+'@'+x.scheduledFor));
    return {total:tasks.length,verified,open:tasks.length-verified,review:tasks.filter(t=>t.status==='Awaiting review').length,overdue:flags.filter(f=>f.kind==='Overdue task').length,blockedTasks:tasks.filter(t=>t.status==='Blocked').length,reviewRate:tasks.length?Math.round(100*verified/tasks.length):null,clientTotal:clients.length,activated,active:clients.length-activated,blockedClients:clients.filter(c=>c.blocked).length,clientRate:clients.length?Math.round(100*activated/clients.length):null,avgDays:durations.length?Math.round(durations.reduce((a,b)=>a+b,0)/durations.length*10)/10:null,overdueClients:flags.filter(f=>f.kind==='Overdue onboarding').length,followups:flags.filter(f=>f.kind==='Follow-up due'||f.kind==='Relationship follow-up').length,waitingDocumentation:clients.filter(c=>c.stage==='Documentation').length,outstanding:clients.reduce((n,c)=>n+(requirements[c.stage]||[]).filter(r=>!parse(c.completedRequirements).includes(r)).length,0),duplicateRate:log.length?Math.round((log.length-keys.size)/log.length*100):null,previews:log.length,exceptions:flags.length,byArea:count(tasks,'area'),byOwner:count(tasks,'owner')};
  }
  return {requirements,taskFields,taskAction,rollover,clientFields,advanceClient,interaction,reminderPreview,controls,metrics,parse};
});
