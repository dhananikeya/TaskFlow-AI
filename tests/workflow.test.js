const test=require('node:test'),assert=require('node:assert/strict'),W=require('../workflow');
const date='2026-12-18';
const fixture=()=>W.createCase({category:'Reporting discrepancy',title:'Reconcile totals',source:'Synthetic input'},'REQ-1',date);
const assign=()=>W.transition(fixture(),'Assign',{actor:'Alex'},date);
const start=()=>W.transition(assign(),'Start',{},date);
const review=()=>W.transition(start(),'Submit for review',{note:'Difference reconciled; check recorded.'},date);
test('routes request to corresponding team and calendar-day SLA',()=>{const c=fixture();assert.equal(c.team,'Data & Reporting Operations');assert.equal(c.due,'2026-12-20');assert.equal(c.stage,'Intake');});
test('requires source and supported category',()=>assert.throws(()=>W.createCase({category:'Unknown'},'REQ-X',date)));
test('requires owner and disallows skipping lifecycle',()=>{assert.throws(()=>W.transition(fixture(),'Assign',{},date));assert.throws(()=>W.transition(fixture(),'Start',{},date));});
test('blocking and resumption require evidence',()=>{const c=start();assert.throws(()=>W.transition(c,'Block',{},date));const blocked=W.transition(c,'Block',{note:'Waiting on file'},date);assert.throws(()=>W.transition(blocked,'Resume',{},date));assert.equal(W.transition(blocked,'Resume',{note:'File received'},date).stage,'In progress');});
test('review requires resolution evidence',()=>assert.throws(()=>W.transition(start(),'Submit for review',{},date)));
test('reporter cannot close own request',()=>assert.throws(()=>W.transition(review(),'Approve and close',{actor:' alex ',note:'Verified'},date),/independent/));
test('independent reviewer can close and preserves workflow history',()=>{const c=W.transition(review(),'Approve and close',{actor:'Maya',note:'Verified'},date);assert.equal(c.stage,'Closed');assert.equal(c.history.length,5);assert.equal(c.reviewer,'Maya');assert.equal(W.breach(c,'2026-12-30'),false);});
test('review rejection records and returns case for rework',()=>assert.equal(W.transition(review(),'Return for rework',{actor:'Maya',note:'Incomplete evidence'},date).stage,'In progress'));
test('SLA breach and missing assignment trigger exceptions',()=>assert.deepEqual(W.exceptions([fixture()],'2026-12-21').map(x=>x.control),['SLA overdue','Unassigned case']));
test('closed cases cannot be modified through the lifecycle',()=>{const c=W.transition(review(),'Approve and close',{actor:'Maya',note:'Verified'},date);assert.throws(()=>W.transition(c,'Start',{},date));});
test('intake preserves the business stakeholder and desired outcome',()=>{const c=W.createCase({category:'Process change',title:'Form cleanup',source:'Duplicate entry',requester:'Operations',outcome:'Single entry form'},'REQ-2',date);assert.equal(c.requester,'Operations');assert.equal(c.outcome,'Single entry form');});
test('analytics shows undefined closure rates for no completed requests',()=>{const a=W.analytics([fixture()],date);assert.equal(a.onTimeRate,null);assert.equal(a.avgCycleDays,null);assert.equal(a.dueSoon,1);assert.equal(a.total,1);});
test('analytics calculates actual calendar-day cycle time and on-time percentage',()=>{const a=W.transition(review(),'Approve and close',{actor:'Maya',note:'Verified'},'2026-12-20');const b={...a,id:'REQ-2',closed:'2026-12-22'};const result=W.analytics([a,b],'2026-12-23');assert.equal(result.onTimeRate,50);assert.equal(result.avgCycleDays,3);assert.equal(result.closed,2);assert.equal(result.teams.find(t=>t.team===a.team).closed,2);});
test('analytics counts overdue work separately from upcoming SLA deadlines',()=>{const a=fixture(),b={...a,id:'REQ-2',due:'2026-12-17',stage:'Blocked'};const result=W.analytics([a,b],date);assert.equal(result.dueSoon,1);const team=result.teams.find(t=>t.team===a.team);assert.equal(team.overdue,1);assert.equal(team.blocked,1);});
test('request dates and SLA use the browser-local calendar day around UTC midnight',()=>{
 const {execFileSync}=require('node:child_process');
 const script=`
 const assert=require('node:assert/strict');
 const ActualDate=Date;
 global.Date=class extends ActualDate {
   constructor(...args){super(...(args.length?args:['2026-12-20T02:16:00Z']));}
   static now(){return new ActualDate('2026-12-20T02:16:00Z').getTime();}
 };
 const W=require('./workflow');
 const expected=process.argv[1], expectedDue=process.argv[2];
 let c=W.createCase({category:'Reporting discrepancy',title:'Date boundary',source:'Synthetic'},'REQ-QA');
 assert.equal(c.created,expected);assert.equal(c.due,expectedDue);
 c=W.transition(c,'Assign',{actor:'Alex'});c=W.transition(c,'Start');
 c=W.transition(c,'Submit for review',{note:'Synthetic result'});
 c=W.transition(c,'Approve and close',{actor:'Maya',note:'Verified'});
 assert.equal(c.closed,expected);assert.ok(c.history.every(h=>h.date===expected));
 assert.equal(W.analytics([c],expected).avgCycleDays,0);
 `;
 for(const [tz,day,due] of [['America/New_York','2026-12-19','2026-12-21'],['Asia/Tokyo','2026-12-20','2026-12-22']]){
   execFileSync(process.execPath,['-e',script,day,due],{cwd:require('node:path').resolve(__dirname,'..'),env:{...process.env,TZ:tz}});
 }
});
