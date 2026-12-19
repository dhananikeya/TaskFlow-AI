// Dedicated synthetic-data demo, container-bound to a new Google Sheet.
// Install Business.gs and Portal.html alongside this file. Never process real client data.
const STORE_NAMES=['Responsibilities','Clients','Communication Log','Activity','Automation Runs'];
const STORE_KEYS=['tasks','clients','log','audit','runs'];
// Each row is a record ID plus JSON to preserve arrays, booleans and exact history.
const FIELDS=['record_id','record_json'];
function seedState_(){
 const s=Business.seed(Business.today());
 s.tasks=s.tasks.map(t=>({...t,assignedReviewer:t.reviewer||'Taylor Morgan',description:'Review approved operational procedure',priority:'Medium',recurring:true,history:[]}));
 s.clients=s.clients.map(c=>({...c,relationshipManager:c.owner==='Maya Chen'?'Jordan Lee':'Maya Chen',requirements:Enterprise.requirements[c.stage],milestoneHistory:[],interactions:[],lastPreview:'',lastCommunication:''})).map(Enterprise.relationshipState);
 s.runs=[];return s;
}
function actor_(){
 const p=PropertiesService.getScriptProperties(),owner=p.getProperty('DEMO_OWNER'),actor=Session.getActiveUser().getEmail();
 if(!owner||!actor||actor.toLowerCase()!==owner.toLowerCase())throw Error('Private pilot access denied. Active account must match initialized owner.');
 return actor;
}
function doGet(){actor_();return HtmlService.createHtmlOutputFromFile('Portal').setTitle('TaskFlow AI | Synthetic demo');}
function onOpen(){SpreadsheetApp.getUi().createMenu('TaskFlow Business').addItem('Initialize demo','initializeBusinessDemo').addItem('Preview weekly reminders','weeklyReminderJob').addItem('Install weekly trigger','installWeeklyReminderTrigger').addItem('Remove weekly trigger','removeWeeklyReminderTrigger').addToUi();}
function initializeBusinessDemo(){
 const ss=SpreadsheetApp.getActiveSpreadsheet(),owner=Session.getActiveUser().getEmail();if(!owner)throw Error('Owner identity unavailable.');
 withLock_(()=>{if(PropertiesService.getScriptProperties().getProperty('DEMO_INITIALIZED'))throw Error('Already initialized; use a new dedicated project.');
 for(let i=0;i<STORE_NAMES.length;i++){const sh=ss.getSheetByName(STORE_NAMES[i]);if(sh&&sh.getLastRow())throw Error('Use an empty dedicated spreadsheet: '+STORE_NAMES[i]);}
 PropertiesService.getScriptProperties().setProperties({DEMO_SHEET_ID:ss.getId(),DEMO_OWNER:owner});writeState_(seedState_());PropertiesService.getScriptProperties().setProperty('DEMO_INITIALIZED','yes');});
}
function spreadsheet_(){const id=PropertiesService.getScriptProperties().getProperty('DEMO_SHEET_ID');if(!id)throw Error('Initialize the demo from the spreadsheet menu first.');return SpreadsheetApp.openById(id);}
function withLock_(fn){const l=LockService.getScriptLock();l.waitLock(20000);try{return fn()}finally{l.releaseLock()}}
function readState_(){
 const ss=spreadsheet_(),s={};
 STORE_KEYS.forEach((key,i)=>{const sh=ss.getSheetByName(STORE_NAMES[i]);if(!sh)throw Error('Missing sheet '+STORE_NAMES[i]);if(sh.getRange(1,1,1,2).getDisplayValues()[0].join('|')!==FIELDS.join('|'))throw Error('Schema mismatch; use a new dedicated spreadsheet.');
 const vals=sh.getLastRow()>1?sh.getRange(2,1,sh.getLastRow()-1,2).getDisplayValues():[];
 s[key]=vals.filter(r=>r[0]).map(r=>JSON.parse(r[1]));});s.clients=s.clients.map(Enterprise.relationshipState);return s;
}
function writeState_(s){
 // Prepare/validate all cells before mutating any sheet. Cross-tab writes are not atomic.
 const matrices=STORE_KEYS.map(key=>[FIELDS,...s[key].map((r,i)=>{const value=JSON.stringify(r);if(value.length>45000)throw Error('Record exceeds safe Sheet cell limit.');return [String(r.id||r.at||r.executed||i),value];})]);
 const ss=spreadsheet_();
 STORE_KEYS.forEach((key,i)=>{const sh=ss.getSheetByName(STORE_NAMES[i])||ss.insertSheet(STORE_NAMES[i]);const values=matrices[i];sh.clearContents();const rg=sh.getRange(1,1,values.length,2);rg.setNumberFormat('@');rg.setValues(values.map(r=>r.map(v=>/^[\s]*[=+@-]/.test(v)?"'"+v:v)));sh.setFrozenRows(1);sh.getRange(1,1,1,2).setBackground('#122e45').setFontColor('#ffffff').setFontWeight('bold');});
 const p=PropertiesService.getScriptProperties();p.setProperty('DEMO_REVISION',String(Number(p.getProperty('DEMO_REVISION')||0)+1));
}
function getDemoState(){actor_();return withLock_(()=>({state:readState_(),revision:Number(PropertiesService.getScriptProperties().getProperty('DEMO_REVISION')||0)}))}
function mutateDemo(action,payload,expectedRevision){
 actor_();return withLock_(()=>{const p=PropertiesService.getScriptProperties(),revision=Number(p.getProperty('DEMO_REVISION')||0);if(revision!==expectedRevision)throw Error('The data changed. Reload the portal before trying again.');const s=readState_(),f=payload||{},date=Business.today();let id=f.id||'',note='';
 const record=(event,id,detail)=>s.audit.unshift({at:new Date().toISOString(),event,id,detail});
 switch(action){
 case 'newTask':{const t=Business.makeTask(f,'R-'+Utilities.getUuid()+'@'+f.cycle,date);const v=Enterprise.taskFields(t,{...f,description:f.description||'Review approved operational procedure',assignedReviewer:f.assignedReviewer||(f.owner==='Taylor Morgan'?'Maya Chen':'Taylor Morgan')},date);s.tasks.push(v);id=t.id;note=t.title;break;}
 case 'taskAction':{const i=s.tasks.findIndex(t=>t.id===id);if(i<0)throw Error('Unknown responsibility');const latest=[...new Set(s.tasks.map(t=>t.cycle))].sort().pop();if(s.tasks[i].cycle!==latest)throw Error('Historical cycle is read-only');s.tasks[i]=Enterprise.taskAction(s.tasks[i],f.action,f,date);note=f.note;break;}
 case 'roll':{const r=Enterprise.rollover(s.tasks,f.cycle,Business.nextCycle(f.cycle),Business.cycleDue(Business.nextCycle(f.cycle)),date);s.tasks.push(...r.rows);id=f.cycle;note=r.rows.length+' created; '+r.duplicates+' skipped; '+r.excluded+' excluded';s.runs.unshift({workflow:'roll',executed:new Date().toISOString(),result:'Completed',summary:note,exceptions:''});break;}
 case 'newClient':{if(s.clients.some(c=>c.email.toLowerCase()===String(f.email).toLowerCase()))throw Error('Duplicate email');const c=Enterprise.clientFields(Business.makeClient(f,'C-'+Utilities.getUuid(),date),f,date);s.clients.push(c);id=c.id;note=c.name;break;}
 case 'advance':case 'block':{const i=s.clients.findIndex(c=>c.id===id);if(i<0)throw Error('Unknown client');s.clients[i]=action==='advance'?Enterprise.advanceClient(s.clients[i],f.completed,f.note,date):Business.block(s.clients[i],f.note);note=f.note;break;}
 case 'interaction':{const i=s.clients.findIndex(c=>c.id===id);if(i<0)throw Error('Unknown client');s.clients[i]=Enterprise.interaction(s.clients[i],f,date);note=f.actor+' · '+f.kind+' · '+f.note;break;}
 case 'relationshipAction':{const i=s.clients.findIndex(c=>c.id===id);if(i<0)throw Error('Unknown client');s.clients[i]=Enterprise.relationshipAction(s.clients[i],f.action,f,date);note=f.action+' · '+f.actor+' · '+(f.commitmentId||f.newManager||'')+' · '+f.note;break;}
 case 'run':{const r=previewState_(s,date);id='BATCH';note=r.batch.length+' previews';break;}
 default:throw Error('Unsupported action');}
 record(action,id,note);writeState_(s);return {state:s,revision:revision+1};
 });
}
function previewState_(s,date){
 const r=Enterprise.reminderPreview(s.clients,s.log,date);s.clients=r.clients;s.log=r.log;
 s.runs.unshift({workflow:'run',executed:new Date().toISOString(),result:r.errors.length?'Completed with exceptions':'Completed',summary:r.batch.length+' previews; '+r.skipped+' duplicates skipped',exceptions:r.errors.map(e=>e.id+': '+e.error).join('; ')});
 return r;
}
function weeklyReminderJob(){
 const owner=PropertiesService.getScriptProperties().getProperty('DEMO_OWNER'),actor=Session.getEffectiveUser().getEmail();
 if(!owner||!actor||actor.toLowerCase()!==owner.toLowerCase())throw Error('Trigger owner mismatch.');
 return withLock_(()=>{const s=readState_(),r=previewState_(s,Business.today());s.audit.unshift({at:new Date().toISOString(),event:'Scheduled reminder preview',id:'BATCH',detail:r.batch.length+' previews; '+r.errors.length+' exceptions'});writeState_(s);return r.batch.length;});
}
function installWeeklyReminderTrigger(){actor_();removeWeeklyReminderTrigger();ScriptApp.newTrigger('weeklyReminderJob').timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(9).create();}
function removeWeeklyReminderTrigger(){actor_();ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='weeklyReminderJob').forEach(t=>ScriptApp.deleteTrigger(t));}
