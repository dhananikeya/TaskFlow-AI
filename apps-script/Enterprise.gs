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
    return relationshipState({...c,intake,relationshipManager:text(input.relationshipManager||c.owner,'Relationship manager'),requirements:requirements[c.stage].slice(),completedRequirements:[],milestoneHistory:parse(c.milestoneHistory),interactions:parse(c.interactions),nextFollowUp:c.nextFollowUp||'',lastCommunication:c.lastCommunication||'',lastPreview:c.lastPreview||c.lastContact||''});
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
  const interactionKinds=['Call','Meeting','Concern','Escalation','Follow-up'];
  const commitmentOpen=x=>['Open','Escalated'].includes(x.status);
  function relationshipState(c){
    // Preserve an outstanding v6 follow-up date as a single legacy commitment; never invent completion.
    let commitments=parse(c.commitments).slice();
    if(c.commitments===undefined&&c.nextFollowUp){
      const candidates=parse(c.interactions).filter(i=>i.nextFollowUp===c.nextFollowUp),previous=candidates[candidates.length-1];
      commitments.push({id:c.id+'-FU-LEGACY',title:'Follow-up carried from previous register',owner:c.relationshipManager||c.owner||'',due:c.nextFollowUp,status:'Open',created:previous?.date||'',notes:previous?.note||'Prior follow-up date retained; confirm scope.',history:[]});
    }
    const due=commitments.filter(commitmentOpen).map(x=>x.due).filter(Boolean).sort()[0]||'';
    const handoff=c.handoff&&typeof c.handoff==='object'&&['Not submitted','Submitted','Returned','Accepted'].includes(c.handoff.status)?{...c.handoff,history:parse(c.handoff.history)}:{status:'Not submitted',history:[]};
    return {...c,commitments,relationshipHistory:parse(c.relationshipHistory),handoff,nextFollowUp:due};
  }
  function manager(c,actor){const who=text(actor,'Actor');if(!c.relationshipManager||!same(who,c.relationshipManager))throw Error('Use the assigned relationship manager.');return who}
  function appendCommitment(c,form,now){
    const actor=manager(c,form.actor),title=text(form.title,'Commitment title'),due=date(form.due),notes=text(form.note,'Commitment details');
    if(due<now)throw Error('Commitment due date cannot be before creation.');
    if(c.commitments.some(x=>commitmentOpen(x)&&same(x.title,title)&&x.due===due))throw Error('An open commitment with this title and due date already exists.');
    let seq=c.commitments.length+1,commitmentId;
    do{commitmentId=c.id+'-FU-'+String(seq++).padStart(3,'0')}while(c.commitments.some(x=>x.id===commitmentId));
    const item={id:commitmentId,title,owner:c.relationshipManager,due,notes,status:'Open',created:now,history:[{date:now,action:'Created',actor,note:notes}]};
    return relationshipState({...c,commitments:[...c.commitments,item]});
  }
  function interaction(c,input,now){
    date(now);const v=relationshipState(c),actor=manager(v,input.actor),note=text(input.note,'Interaction notes'),kind=text(input.kind,'Interaction type');
    if(!interactionKinds.includes(kind))throw Error('Unknown interaction type. Use the controlled handoff workflow for handoff.');
    const next=input.nextFollowUp?date(input.nextFollowUp):'';
    if(next&&next<now)throw Error('Follow-up cannot be before the interaction.');
    if(!next&&String(input.followUpTitle||'').trim())throw Error('Provide a due date for the follow-up title.');
    const interactions=parse(v.interactions).concat([{date:now,actor,note,kind,nextFollowUp:next}]);
    const result={...v,lastCommunication:now,interactions};
    return next?appendCommitment(result,{actor,title:input.followUpTitle||'Follow-up: '+note.slice(0,100),note,due:next},now):relationshipState(result);
  }
  function relationshipAction(c,action,input,now){
    date(now);let v=relationshipState(c);const note=text(input.note,'Evidence or decision');
    if(action==='Add')return appendCommitment(v,input,now);
    if(action==='Reassign'){
      const actor=manager(v,input.actor),next=text(input.newManager,'New relationship manager');
      if(same(next,v.relationshipManager))throw Error('New manager must differ from the current manager.');
      if(v.handoff.status==='Submitted')throw Error('Decide the pending handoff before reassigning.');
      if(input.confirmTransfer!=='on'&&input.confirmTransfer!==true)throw Error('Confirm transfer of all outstanding commitments.');
      const commitments=v.commitments.map(x=>commitmentOpen(x)?{...x,owner:next,history:[...parse(x.history),{date:now,action:'Owner transferred',actor,note,from:x.owner,to:next}]}:x);
      return relationshipState({...v,relationshipManager:next,commitments,relationshipHistory:[...v.relationshipHistory,{date:now,action:'Reassigned',actor,note,from:v.relationshipManager,to:next}]});
    }
    if(['Submit handoff','Accept handoff','Return handoff'].includes(action)){
      if(v.stage!=='Activated'||v.blocked)throw Error('Client must be activated and unblocked before handoff.');
      const actor=text(input.actor,'Actor'),h=v.handoff;
      if(action==='Submit handoff'){
        if(!same(actor,v.owner))throw Error('Only the onboarding coordinator may submit handoff.');
        if(!v.relationshipManager)throw Error('Assign a relationship manager before handoff.');
        if(!['Not submitted','Returned'].includes(h.status))throw Error('Handoff has already been submitted or accepted.');
        v.handoff={...h,status:'Submitted',submittedAt:now,submittedBy:actor,recipient:v.relationshipManager,submissionEvidence:note,decisionAt:'',decisionBy:'',decisionEvidence:'',history:[...h.history,{date:now,action,actor,note,recipient:v.relationshipManager}]};
      }else{
        manager(v,actor);if(h.status!=='Submitted'||!same(h.recipient,actor))throw Error('Only the submitted handoff recipient may decide.');
        v.handoff={...h,status:action==='Accept handoff'?'Accepted':'Returned',decisionAt:now,decisionBy:actor,decisionEvidence:note,history:[...h.history,{date:now,action,actor,note}]};
      }
      return v;
    }
    const actor=manager(v,input.actor),i=v.commitments.findIndex(x=>x.id===input.commitmentId);if(i<0)throw Error('Unknown commitment.');
    const item=v.commitments[i];if(!commitmentOpen(item))throw Error('Closed commitments are read-only.');
    let status=item.status;
    if(action==='Complete'){if(status==='Escalated')throw Error('Resolve escalation before completing.');status='Completed'}
    else if(action==='Cancel')status='Cancelled';
    else if(action==='Escalate'){if(status!=='Open')throw Error('Commitment is already escalated.');status='Escalated'}
    else if(action==='Resolve escalation'){if(status!=='Escalated')throw Error('Commitment has no active escalation.');status='Open'}
    else throw Error('Unknown relationship action.');
    const changed={...item,status,history:[...parse(item.history),{date:now,action,actor,note,from:item.status,to:status}]};
    if(status==='Completed'||status==='Cancelled'){changed.closedAt=now;changed.closedBy=actor;changed.closureEvidence=note}
    v.commitments=v.commitments.map((x,j)=>j===i?changed:x);return relationshipState(v);
  }
  function relationshipMetrics(clients,now){
    date(now);const normalized=clients.map(relationshipState),all=normalized.flatMap(c=>c.commitments),open=all.filter(commitmentOpen);
    return {total:all.length,open:open.length,completed:all.filter(x=>x.status==='Completed').length,cancelled:all.filter(x=>x.status==='Cancelled').length,escalated:open.filter(x=>x.status==='Escalated').length,overdue:open.filter(x=>x.due<now).length,dueToday:open.filter(x=>x.due===now).length,pendingHandoffs:normalized.filter(c=>c.stage==='Activated'&&c.handoff.status!=='Accepted').length,acceptedHandoffs:normalized.filter(c=>c.handoff.status==='Accepted').length};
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
    const relation=(id,kind,owner,detail)=>flags.push({id,kind,owner:owner||'Unassigned',detail,source:'Relationship management'});
    for(const c of state.clients.map(relationshipState)){
      if(!c.relationshipManager)relation(c.id,'Missing relationship manager','',c.name);
      if(c.stage==='Activated'&&c.handoff.status!=='Accepted')relation(c.id,'Handoff pending',c.relationshipManager,c.name+' · '+c.handoff.status);
      for(const x of c.commitments.filter(commitmentOpen)){
        if(x.due<=now)relation(x.id,'Relationship follow-up',x.owner,c.name+' · '+x.title+' · '+x.due);
        if(x.status==='Escalated')relation(x.id,'Relationship escalation',x.owner,c.name+' · '+x.title);
      }
    }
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
  return {requirements,taskFields,taskAction,rollover,clientFields,advanceClient,interaction,interactionKinds,relationshipState,relationshipAction,relationshipMetrics,reminderPreview,controls,metrics,parse};
});
