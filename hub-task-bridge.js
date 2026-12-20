/* TaskFlow AI | Copyright (c) 2026 Keya Dhanani. All rights reserved in original protectable material owned by Keya Dhanani. See LICENSE for permitted-use boundaries. */
/* TaskFlow AI — approved Data Hub drafts to local task register. */
(function(root,factory){
 const api=factory();
 if(typeof module==="object"&&module.exports)module.exports=api;
 else root.TaskFlowHubBridge=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
 "use strict";
 function eligible(library,tasks){
  if(!Array.isArray(library)||!Array.isArray(tasks))throw Error("Invalid workspace data.");
  const ids=new Set(tasks.map(t=>t.id)),seen=new Set(),result=[];
  for(const d of library){
   if(!d||typeof d.id!=="string"||typeof d.name!=="string"||!Array.isArray(d.rows))continue;
   for(const a of Array.isArray(d.workflowActions)?d.workflowActions:[]){
    if(!a||a.datasetId!==d.id||a.action!=="Draft follow-up task"||a.status!=="Draft"||typeof a.id!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(a.id)||!Number.isInteger(a.row)||a.row<1||a.row>d.rows.length||typeof a.instruction!=="string"||!a.instruction.trim()||!a.approvedAt||isNaN(Date.parse(a.approvedAt)))continue;
    const id="TF-HUB-"+a.id;if(ids.has(id)||seen.has(id))continue;seen.add(id);
    result.push({id,datasetId:d.id,datasetName:d.name,row:a.row,instruction:a.instruction.trim(),actionId:a.id,reference:a.ruleId||"",approvedAt:a.approvedAt});
   }
  }
  return result;
 }
 function plan(library,workspace,selectedIds,now=new Date().toISOString()){
  if(!workspace||!Array.isArray(workspace.tasks)||!Array.isArray(workspace.events))throw Error("Invalid local task register. No changes made.");
  if(!Array.isArray(selectedIds)||!selectedIds.length||selectedIds.length>100||new Set(selectedIds).size!==selectedIds.length)throw Error("Select 1–100 unique drafts.");
  const candidates=new Map(eligible(library,workspace.tasks).map(a=>[a.id,a]));
  const items=selectedIds.map(id=>{const a=candidates.get(id);if(!a)throw Error("A selected draft is no longer eligible. Refresh the preview.");return a;});
  const tasks=items.map(a=>({id:a.id,title:a.instruction.slice(0,160),owner:"",due:"",status:"To do",priority:"Medium",blocker:"",source:{kind:"data-hub-workflow",datasetId:a.datasetId,row:a.row,actionId:a.actionId,ruleId:a.reference}}));
  const events=tasks.map((t,i)=>({time:now,msg:"Created from approved Data Hub draft · "+items[i].datasetName+" · row "+items[i].row+" · "+t.id,before:null,after:{...t,sourceInstruction:items[i].instruction,sourceApprovedAt:items[i].approvedAt}}));
  return {...workspace,tasks:[...workspace.tasks,...tasks],events:[...events,...workspace.events]};
 }
 return {eligible,plan};
});
if(typeof window!=="undefined"){
 (function(){
  "use strict";
  const api=window.TaskFlowHubBridge;
  const anchor=document.getElementById("export");
  if(!anchor)return;
  const open=el("button","Import approved Data Hub drafts","secondary");open.type="button";anchor.before(open);
  const dialog=el("dialog"),head=el("div",undefined,"panelhead"),close=el("button","Close","secondary");head.append(el("h2","Import approved Data Hub follow-ups"),close);
  const info=el("p","Choose up to 100 approved follow-up drafts to create in Daily Tasks. Owner and due date remain blank until assigned. Priority defaults to Medium; no external messages are sent.");
  const status=el("p");status.setAttribute("role","status");const list=el("div"),actions=el("div",undefined,"actions"),all=el("button","Select displayed","secondary"),apply=el("button","Create selected tasks");actions.append(all,apply);dialog.append(head,info,status,list,actions);document.body.append(dialog);
  let shown=[],checks=[];
  function load(){const raw=localStorage.getItem("taskflow-data-hub-v2"),taskRaw=localStorage.getItem("taskflow-v1");const library=raw?JSON.parse(raw):[],workspace=taskRaw?JSON.parse(taskRaw):state;if(!workspace||!Array.isArray(workspace.tasks)||!Array.isArray(workspace.events))throw Error("Saved task data is invalid. No changes made.");return {library,workspace};}
  function preview(){list.replaceChildren();checks=[];shown=[];apply.disabled=true;all.disabled=true;try{const {library,workspace}=load(),eligible=api.eligible(library,workspace.tasks);shown=eligible.slice(0,100);status.textContent=eligible.length+" eligible follow-up drafts. "+shown.length+" displayed.";for(const item of shown){const label=el("label",undefined,"proposal"),check=el("input");check.type="checkbox";checks.push(check);label.append(check,el("strong",item.instruction),el("p",item.datasetName+" · row "+item.row+" · approved "+new Date(item.approvedAt).toLocaleString()));list.append(label);}if(!shown.length)list.append(el("p","No unimported follow-up drafts. Approve a follow-up action in the Universal Data Hub first."));apply.disabled=all.disabled=!shown.length;}catch(e){status.textContent=e.message;}}
  open.onclick=()=>{preview();dialog.showModal();};close.onclick=()=>dialog.close();all.onclick=()=>checks.forEach(c=>c.checked=true);
  apply.onclick=()=>{apply.disabled=true;try{const selectedIds=shown.filter((_,i)=>checks[i].checked).map(x=>x.id),{library,workspace}=load(),next=api.plan(library,workspace,selectedIds);localStorage.setItem("taskflow-v1",JSON.stringify(next));state=next;render();preview();status.textContent=selectedIds.length+" task(s) created. "+status.textContent;toast("Created "+selectedIds.length+" Data Hub task(s).");}catch(e){status.textContent=e.message;apply.disabled=false;}};
  if(location.hash==="#tracker")document.querySelector("nav button[data-tab=tracker]")?.click();
 })();
}
