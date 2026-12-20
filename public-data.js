/* TaskFlow AI | Copyright (c) 2026 Keya Dhanani. All rights reserved in original protectable material owned by Keya Dhanani. See LICENSE for permitted-use boundaries. */
(function(root,factory){
const api=factory(typeof module==='object'&&module.exports?require('./workflow'):root.Workflow);
if(typeof module==='object'&&module.exports)module.exports=api;else root.PublicCases=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(W){
'use strict';
const fields=['complaint_id','date_received','date_sent_to_company','product','sub_product','issue','sub_issue','company','company_response','timely','submitted_via'];
const safe=v=>String(v??'');
const idFor=r=>'REQ-CFPB-'+r.complaint_id;
function filter(records,criteria={}){
 const search=safe(criteria.search).trim().toLowerCase();
 return records.filter(r=>(!criteria.issue||r.issue===criteria.issue)&&(!criteria.timely||r.timely===criteria.timely)&&(!search||[r.complaint_id,r.issue,r.sub_issue,r.company,r.sub_product].map(safe).join(' ').toLowerCase().includes(search)));
}
function group(records,field){
 const map=new Map();for(const r of records){const name=safe(r[field])||'Not reported';map.set(name,(map.get(name)||0)+1);}
 return [...map].map(([name,count])=>({name,count})).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name));
}
function stats(records){
 const yes=records.filter(r=>r.timely==='Yes').length,no=records.filter(r=>r.timely==='No').length;
 const intervals=records.filter(r=>/^\d{4}-\d{2}-\d{2}$/.test(r.date_received||'')&&/^\d{4}-\d{2}-\d{2}$/.test(r.date_sent_to_company||'')).map(r=>(Date.parse(r.date_sent_to_company)-Date.parse(r.date_received))/86400000).filter(n=>Number.isFinite(n)&&n>=0);
 return {total:records.length,timely:yes,notTimely:no,knownTimely:yes+no,rate:yes+no?Math.round(1000*yes/(yes+no))/10:null,avgForwardDays:intervals.length?Math.round(10*intervals.reduce((n,v)=>n+v,0)/intervals.length)/10:null,forwardCount:intervals.length,issues:group(records,'issue'),responses:group(records,'company_response')};
}
function createExercise(records,cases,complaintId,date){
 const r=records.find(x=>x.complaint_id===complaintId);if(!r)throw Error('Source complaint not found.');
 const id=idFor(r);if(cases.some(c=>c.id===id))throw Error('A sandbox investigation already exists for this public complaint.');
 const source='Public CFPB complaint '+r.complaint_id+' · received '+r.date_received+' · '+r.product+' · '+r.issue+(r.sub_issue?' / '+r.sub_issue:'')+' · reported company response: '+(r.company_response||'Not reported')+' · reported timely response: '+(r.timely||'Not reported')+'. Use only as reference; the following workflow is simulated.';
 const c=W.createCase({title:'Investigate '+r.issue.toLowerCase(),category:'Public complaint exercise',source,requester:'Public data exercise',outcome:'Document a hypothetical investigation and obtain independent approval; do not contact the company or consumer.'},id,date);
 return {...c,publicReference:{complaint_id:r.complaint_id,source:'CFPB',date_received:r.date_received,company_response:r.company_response,timely:r.timely}};
}
function csv(records){
 const escape=v=>'"'+safe(v).replace(/^[\s]*[=+@-]/,"'$&").replace(/"/g,'""')+'"';
 return [fields.join(','),...records.map(r=>fields.map(k=>escape(r[k])).join(','))].join('\r\n');
}
return {fields,filter,group,stats,createExercise,idFor,csv};
});
