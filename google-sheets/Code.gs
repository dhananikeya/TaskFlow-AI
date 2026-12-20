/* TaskFlow AI | Copyright (c) 2026 Keya Dhanani. All rights reserved in original protectable material owned by Keya Dhanani. See LICENSE for permitted-use boundaries. */
// Container-bound script. Install only in a dedicated synthetic-data spreadsheet.
const TF_HEADERS = ['id','title','owner','due','status','priority','blocker'];
function onOpen() {
  SpreadsheetApp.getUi().createMenu('TaskFlow AI')
    .addItem('Initialize workspace bridge','initializeWorkspaceBridge')
    .addItem('Import workspace snapshot','importWorkspaceSnapshot')
    .addSeparator()
    .addItem('Initialize tracker','initializeTracker')
    .addItem('Refresh controls','refreshControls')
    .addItem('Refresh request queue controls','refreshRequestControls')
    .addToUi();
}
function initializeTracker() {
  const ss=SpreadsheetApp.getActiveSpreadsheet();
  let sh=ss.getSheetByName('Tasks');
  if (!sh) sh=ss.insertSheet('Tasks');
  if (sh.getLastRow()===0) sh.getRange(1,1,1,7).setValues([TF_HEADERS]);
  if (sh.getRange(1,1,1,7).getDisplayValues()[0].join('|')!==TF_HEADERS.join('|')) throw new Error('Tasks header mismatch. Use a dedicated TaskFlow sheet.');
  sh.setFrozenRows(1);
  sh.getRange('A1:G1').setBackground('#102943').setFontColor('#ffffff').setFontWeight('bold');
  sh.getRange('D2:D').setNumberFormat('yyyy-mm-dd');
  sh.getRange('E2:E').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['To do','In progress','Blocked','Done'],true).setAllowInvalid(false).build());
  sh.getRange('F2:F').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['High','Medium','Low'],true).setAllowInvalid(false).build());
  sh.autoResizeColumns(1,7);
  refreshControls();
}
function refreshControls() {
  const ss=SpreadsheetApp.getActiveSpreadsheet(), sh=ss.getSheetByName('Tasks');
  if (!sh) throw new Error('Initialize the tracker first.');
  const tz=ss.getSpreadsheetTimeZone(), today=Utilities.formatDate(new Date(),tz,'yyyy-MM-dd');
  const values=sh.getLastRow()>1?sh.getRange(2,1,sh.getLastRow()-1,7).getValues():[];
  const rows=values.filter(r=>String(r[0]||'').trim()).map(r=>{const due=r[3] instanceof Date?Utilities.formatDate(r[3],tz,'yyyy-MM-dd'):String(r[3]||'');return {id:String(r[0]),title:String(r[1]),owner:String(r[2]||''),due,status:String(r[4]),priority:String(r[5]),blocker:String(r[6]||'')};});
  const safe=v=>typeof v==='string'&&/^[\s]*[=+@-]/.test(v)?"'"+v:v;
  const exceptions=[];
  for (const r of rows) {
    if(r.status==='Done')continue;
    const add=(name,action)=>exceptions.push([name,r.id,r.title,r.owner||'Unassigned',action].map(safe));
    if(!r.owner.trim()) add('Missing owner','Assign accountable owner');
    if(!r.due) add('Missing due date','Confirm delivery commitment');
    if(r.due&&/^\d{4}-\d{2}-\d{2}$/.test(r.due)&&r.due<today) add('Overdue','Reconfirm date and escalation path');
    if(r.status==='Blocked') add('Blocked','Resolve dependency or escalate');
    if(r.status==='Blocked'&&!r.blocker.trim()) add('Missing blocker details','Document dependency');
  }
  let out=ss.getSheetByName('TaskFlow Controls');
  if(!out) out=ss.insertSheet('TaskFlow Controls');
  out.clearContents();
  out.getRange(1,1,5,2).setValues([['As of',today],['Total tasks',rows.length],['Done',rows.filter(r=>r.status==='Done').length],['Blocked',rows.filter(r=>r.status==='Blocked').length],['Active exceptions',exceptions.length]]);
  out.getRange(7,1,1,5).setValues([['Control','Task ID','Task','Owner','Required action']]).setBackground('#102943').setFontColor('#ffffff').setFontWeight('bold');
  if(exceptions.length) out.getRange(8,1,exceptions.length,5).setValues(exceptions);
  out.autoResizeColumns(1,5);
}

function refreshRequestControls() {
  const ss=SpreadsheetApp.getActiveSpreadsheet(), sh=ss.getSheetByName('Requests');
  if(!sh)throw new Error('Import the request CSV into a tab named Requests first.');
  const expected=['id','title','category','team','owner','stage','created','due','reviewer','closed','blocker'];
  if(sh.getRange(1,1,1,expected.length).getDisplayValues()[0].join('|')!==expected.join('|'))throw new Error('Incorrect Requests header.');
  const today=Utilities.formatDate(new Date(),ss.getSpreadsheetTimeZone(),'yyyy-MM-dd');
  const rows=sh.getLastRow()>1?sh.getRange(2,1,sh.getLastRow()-1,expected.length).getValues():[];
  const safe=v=>typeof v==='string'&&/^[\s]*[=+@-]/.test(v)?"'"+v:v;
  const exceptions=[];
  const open=rows.filter(r=>r[0]&&r[5]!=='Closed');
  for(const r of open){
    const due=r[7] instanceof Date?Utilities.formatDate(r[7],ss.getSpreadsheetTimeZone(),'yyyy-MM-dd'):String(r[7]||'');
    const add=(control,action)=>exceptions.push([control,r[0],r[1],r[3],r[4]||'Unassigned',action].map(safe));
    if(!r[4])add('Unassigned case','Assign an accountable owner');
    if(r[5]==='Blocked')add('Blocked case',r[10]||'Document blocker');
    if(due&&/^\d{4}-\d{2}-\d{2}$/.test(due)&&due<today)add('SLA overdue','Escalate to workstream');
  }
  const out=ss.getSheetByName('Request Controls')||ss.insertSheet('Request Controls');
  out.clearContents();
  out.getRange(1,1,5,2).setValues([['As of',today],['Open requests',open.length],['In review',open.filter(r=>r[5]==='Review').length],['Blocked',open.filter(r=>r[5]==='Blocked').length],['Exceptions',exceptions.length]]);
  out.getRange(7,1,1,6).setValues([['Control','Request ID','Request','Team','Owner','Action']]).setBackground('#102943').setFontColor('#ffffff').setFontWeight('bold');
  if(exceptions.length)out.getRange(8,1,exceptions.length,6).setValues(exceptions);
  out.autoResizeColumns(1,6);
}

// Snapshot bridge: install only in a dedicated synthetic sandbox spreadsheet.
// Managed TF-prefixed tabs are replaceable snapshots, never the source of operational truth.
const TF_BRIDGE_META = {
 'TF Import':['chunk_index','chunk_payload'],
 'TF Summary':['metric','value'],
 'TF Exceptions':['domain','id','title','owner','finding'],
 'TF Import Log':['snapshot_id','source_as_of','imported_at','status','rows']
};
function bridgeHeaders(){return Object.assign({},TFWorkspace.schemas,TF_BRIDGE_META);}
function bridgePreflight(ss){
 const definitions=bridgeHeaders();
 for(const [name,headers] of Object.entries(definitions)){
  const sh=ss.getSheetByName(name);
  if(sh&&sh.getLastRow()>0&&sh.getRange(1,1,1,headers.length).getDisplayValues()[0].join('|')!==headers.join('|'))throw Error('Existing tab has an unexpected header: '+name+'. Use a dedicated sandbox; no existing tab was replaced.');
 }
}
function bridgeEnsure(ss){
 bridgePreflight(ss);
 for(const [name,headers] of Object.entries(bridgeHeaders())){
  const sh=ss.getSheetByName(name)||ss.insertSheet(name);
  if(sh.getLastRow()===0)sh.getRange(1,1,1,headers.length).setValues([headers]);
  sh.setFrozenRows(1);sh.getRange(1,1,1,headers.length).setBackground('#16243a').setFontColor('#ffffff').setFontWeight('bold');
 }
}
function initializeWorkspaceBridge(){
 const lock=LockService.getDocumentLock();lock.waitLock(30000);
 try{bridgeEnsure(SpreadsheetApp.getActiveSpreadsheet());SpreadsheetApp.flush();}
 finally{lock.releaseLock();}
}
function bridgeWrite(sh,rows,width){
 const old=Math.max(0,sh.getLastRow()-1);
 if(rows.length>sh.getMaxRows()-1)sh.insertRowsAfter(sh.getMaxRows(),rows.length+1-sh.getMaxRows());
 if(rows.length)sh.getRange(2,1,rows.length,width).setValues(rows.map(row=>row.map(TFWorkspace.safeCell)));
 if(old>rows.length)sh.getRange(rows.length+2,1,old-rows.length,width).clearContent();
}
function importWorkspaceSnapshot(){
 const lock=LockService.getDocumentLock();lock.waitLock(30000);
 try{
  const ss=SpreadsheetApp.getActiveSpreadsheet();bridgePreflight(ss);
  const staging=ss.getSheetByName('TF Import');if(!staging||staging.getLastRow()<2)throw Error('Initialize the bridge and paste a fresh transfer at TF Import!A2.');
  const count=staging.getLastRow()-1;if(count>TFWorkspace.maxChunks)throw Error('Too many transfer chunks.');
  const payload=TFWorkspace.decode(staging.getRange(2,1,count,2).getValues());
  const report=TFWorkspace.derive(payload);
  bridgeEnsure(ss);const log=ss.getSheetByName('TF Import Log');
  const prior=log.getLastRow()>1?log.getRange(2,1,log.getLastRow()-1,4).getValues():[];
  if(prior.some(row=>String(row[0])===payload.id&&row[3]==='Complete'))return 'Snapshot already imported; no changes.';
  // All schema/ID/size validation has finished before changing the managed tables.
  const targets=Object.entries(payload.tables).map(([name,t])=>[name,t.rows,t.headers.length]);
  targets.push(['TF Summary',report.summary,2],['TF Exceptions',report.flags,5]);
  const backups=targets.map(([name,rows,width])=>{const sh=ss.getSheetByName(name),old=sh.getLastRow()-1;return [name,old>0?sh.getRange(2,1,old,width).getValues():[],width];});
  const rowCount=Object.values(payload.tables).reduce((n,t)=>n+t.rows.length,0);
  try{
   for(const [name,rows,width] of targets)bridgeWrite(ss.getSheetByName(name),rows,width);
   SpreadsheetApp.flush();
   log.appendRow([payload.id,payload.asOf,new Date().toISOString(),'Complete',rowCount]);
   SpreadsheetApp.flush();
  } catch(error){
   let rollbackFailed=false;for(const [name,rows,width] of backups){try{bridgeWrite(ss.getSheetByName(name),rows,width);}catch(e){rollbackFailed=true;}}
   try{SpreadsheetApp.flush();log.appendRow([payload.id,payload.asOf,new Date().toISOString(),rollbackFailed?'Rollback incomplete':'Failed; restored',rowCount]);SpreadsheetApp.flush();}catch(e){rollbackFailed=true;}
   throw Error('Import failed; '+(rollbackFailed?'inspect managed tabs and restore from prior export.':'prior values restored.')+' '+error.message);
  }
  return 'Imported '+rowCount+' rows for '+payload.asOf+'.';
 }finally{lock.releaseLock();}
}
