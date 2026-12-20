const {test}=require('node:test');
const assert=require('node:assert/strict');
const R=require('../reporting');
const W=require('../workflow');
const O=require('../onboarding');
const L=require('../releases');
const date='2026-12-19';
const request=()=>({...W.createCase({title:'Reconcile totals',category:'Reporting discrepancy',source:'Synthetic discrepancy'},'REQ-1','2026-12-12'),stage:'Blocked',owner:'Jordan',blocker:'Source not available'});
const task=()=>({id:'TF-1',title:'Test reconciliation',owner:'',due:'2026-12-18',status:'Blocked',priority:'High',blocker:'Access pending'});
test('empty registers produce honest zero counts and no findings',()=>{
 const r=R.snapshot({},date);assert.equal(r.openWork,0);assert.equal(r.affected,0);assert.equal(r.escalations,0);assert.equal(r.portfolios.length,4);assert.match(R.brief(r),/No active control findings/);
});
test('findings and affected records remain separate; snapshot is read-only',()=>{
 const state={cases:[request()],tasks:[task()]},before=JSON.stringify(state),r=R.snapshot(state,date);
 assert.equal(r.openWork,2);assert.equal(r.findings.length,5);assert.equal(r.affected,2);assert.equal(r.escalations,2);
 assert.equal(r.portfolios[0].findings,2);assert.equal(r.portfolios[1].findings,3);assert.equal(JSON.stringify(state),before);
 assert.equal(r.findings[0].priority,'Escalate');assert.equal(r.findings.at(-1).priority,'Follow up');
});
test('closed requests and done tasks do not produce current findings',()=>{
 const r=R.snapshot({cases:[{...request(),stage:'Closed',closed:date}],tasks:[{...task(),status:'Done'}]},date);
 assert.equal(r.openWork,0);assert.equal(r.findings.length,0);assert.equal(r.portfolios[0].completed,1);assert.equal(r.portfolios[1].completed,1);
});
test('filtering is conjunctive and CSV contains only selected findings',()=>{
 const r=R.snapshot({cases:[request()],tasks:[task()]},date);
 const f=R.filter(r,'Daily tasks','Follow up');
 assert.equal(f.length,1);assert.equal(f[0].reason,'Missing owner');
 const csv=R.csv(f);assert.match(csv,/TF-1/);assert.doesNotMatch(csv,/REQ-1/);
 assert.match(R.brief(r),/5 current findings across 2 affected records/);
});
test('CSV defends formula injection and quotes punctuation',()=>{
 const csv=R.csv([{priority:'Follow up',area:'Requests',id:'REQ-1',title:'=SUM(1,2)',owner:'A "B"',due:'',reason:'Missing owner',action:'Assign'}]);
 assert.ok(csv.includes('"\'=SUM(1,2)"'));assert.ok(csv.includes('"A ""B"""'));
});
test('client relationship reminder on activated client is not counted as open onboarding',()=>{
 const c={id:'CL-1',name:'Fictional client',owner:'Maya',stage:'Activated',nextContact:date,target:date,docs:Object.fromEntries(O.documents.map(d=>[d.key,{status:'Verified'}]))};
 const r=R.snapshot({clients:[c]},date);assert.equal(r.openWork,0);assert.equal(r.affected,1);assert.equal(r.followups,1);assert.equal(r.portfolios[3].completed,1);assert.equal(r.findings[0].due,date);
});
test('release dependency and date findings use existing readiness rules',()=>{
 const c=request(),p=L.create({title:'Update intake',owner:'Maya',scope:'Synthetic scope',rollback:'Restore form',planned:'2026-12-18',dependencies:[c.id]},[c],'REL-1','2026-12-12');
 const r=R.snapshot({cases:[c],releases:[p]},date);
 assert.equal(r.portfolios[2].findings,2);assert.equal(r.portfolios[2].affected,1);assert.equal(r.escalations,2);
});
test('automation history is labeled all-time and does not change current findings',()=>{
 const r=R.snapshot({automationRuns:[{id:'R1',status:'Completed',generated:4},{id:'R1',status:'Completed',generated:4},{id:'R2',status:'Failed',generated:0}]},date);
 assert.equal(r.automations.runs,2);assert.equal(r.automations.generated,4);assert.equal(r.automations.failed,1);assert.equal(r.findings.length,0);assert.match(R.brief(r),/ALL TIME/);
});
