/* TaskFlow AI | Copyright (c) 2026 Keya Dhanani. All rights reserved in original protectable material owned by Keya Dhanani. See LICENSE for permitted-use boundaries. */
'use strict';
(function(){
let transfer=null,signature='';
function prepare(){
 const p=TFWorkspace.snapshot(state,'TFX-'+crypto.randomUUID(),C.today(),new Date().toISOString());
 const sig=JSON.stringify([p.asOf,p.tables]);if(sig!==signature){signature=sig;transfer=p;}return transfer;
}
window.renderWorkspace=function(){
 try{
 const p=prepare(),s=TFWorkspace.derive(p),entries=Object.entries(p.tables),total=entries.reduce((n,[k,t])=>n+t.rows.length,0);
 $('workspaceMetrics').replaceChildren(stat('Managed tables',entries.length,'Structured snapshot registers'),stat('Records ready',total,'Rows across exported tables'),stat('Exception findings',s.flags.length,'As-of snapshot rules'),stat('Transfer method','Manual','No live synchronization'));
 $('workspaceRows').replaceChildren(...entries.map(([name,t])=>{const r=el('tr');r.append(el('td',name),el('td',String(t.rows.length)),el('td',t.headers.join(', ')));return r;}));
 $('copyWorkspace').disabled=false;$('downloadWorkspace').disabled=false;
 }catch(e){$('workspaceStatus').textContent=e.message;$('copyWorkspace').disabled=true;$('downloadWorkspace').disabled=true;}
};
$('copyWorkspace').onclick=async()=>{try{const p=prepare(),text=TFWorkspace.encode(p);await navigator.clipboard.writeText(text);$('workspaceStatus').textContent='Copied '+p.id+'. Clear previous staging rows and paste at TF Import!A2.';}catch(error){$('workspaceStatus').textContent='Clipboard unavailable or transfer too large. '+error.message;}};
$('downloadWorkspace').onclick=()=>{try{const p=prepare(),a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(p,null,2)],{type:'application/json'}));a.download='taskflow-workspace-'+p.asOf+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);$('workspaceStatus').textContent='Snapshot exported. Use Copy Sheets transfer for the Apps Script staging tab.';}catch(error){$('workspaceStatus').textContent=error.message;}};
renderWorkspace();
})();
