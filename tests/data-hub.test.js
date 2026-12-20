const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const bridge=require('../hub-task-bridge.js');
const source=fs.readFileSync(path.join(__dirname,'../data-hub.html'),'utf8').split('<script>')[1].split('</script>')[0];
const fixture='ID,Amount,Status,Owner,Date\nA,10,Pending,,2026-12-01\nA,10,Pending,,2026-12-01\nB,20,Done,Sam,2026-12-22';
function harness(saved=new Map()){
 const nodes=new Map();
 const node=()=>({children:[],value:'',checked:false,style:{},textContent:'',disabled:false,hidden:false,append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x}});
 const ctx=vm.createContext({document:{getElementById(id){if(!nodes.has(id))nodes.set(id,node());return nodes.get(id)},createElement:node},localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)},crypto:require('node:crypto').webcrypto,confirm:()=>true,console});
 vm.runInContext(source,ctx);
 ctx.fixture=fixture;
 return {ctx,run:s=>vm.runInContext(s,ctx),saved};
}
const plain=x=>JSON.parse(JSON.stringify(x));
function seed(h){h.run('commitLibrary([parse(fixture,"test.csv")],0)');}
test('arbitrary CSV fields, quoted values, JSON union and TSV',()=>{
 const h=harness();seed(h);assert.equal(h.run('selected().rows.length'),3);
 assert.equal(h.run('parse("Name,Notes\\nA,\\"hello, world\\"","quoted.csv").rows[0].Notes'),'hello, world');
 assert.equal(h.run('parse("[{\\"first\\":1},{\\"second\\":2}]","x.json").fields.length'),2);
 assert.equal(h.run('parse("Field\\tValue\\nA\\t5","paste").rows.length'),1);
 assert.throws(()=>h.run('parse("a,a\\n1,2","bad.csv")'),/unique/);
});
test('browser-local persistence, naming and non-destructive cleaning',()=>{
 const h=harness();seed(h);h.run('el("datasetName").value="Transactions";el("rename").onclick();el("dedupe").checked=true;el("cleanPreview").onclick();el("cleanSave").onclick()');
 assert.equal(h.run('library.length'),2);assert.equal(h.run('library[0].rows.length'),3);assert.equal(h.run('library[1].rows.length'),2);
 const reopened=harness(h.saved);assert.equal(reopened.run('library[0].name'),'Transactions');assert.equal(reopened.run('library.length'),2);
});
test('source-grounded AI validates exact evidence and rejects invented values',()=>{
 const h=harness();seed(h);h.run('el("aiObjective").value="Find pending tasks";el("aiLimit").value="25";el("aiModel").value="Claude";el("aiGenerate").onclick()');
 h.ctx.response=JSON.stringify({summary:'Pending records exist',findings:[{title:'Follow up',observation:'Record pending',recommendation:'Review status',priority:'Medium',evidence:[{row:1,field:'Status',value:'Pending'}]}],open_questions:[]});
 h.run('el("aiResponse").value=response;el("aiValidate").onclick()');assert.equal(h.run('aiProposal.findings.length'),1);
 h.ctx.bad=h.ctx.response.replace('"value":"Pending"','"value":"Fabricated"');
 assert.throws(()=>h.run('validateAI(bad,aiContext)'),/does not match/);
 h.run('el("aiReview").children[3].children[0].children[0].checked=true;el("aiReview").children[4].onclick()');
 assert.equal(h.run('selected().approvedRecommendations.length'),1);assert.equal(h.run('selected().rows.length'),3);
});
test('workflow comparisons, approvals, re-run prevention and task bridge',()=>{
 const h=harness();seed(h);
 assert.deepEqual(plain(h.run('evaluateRule(selected(),{operator:"duplicate"})')),[2]);
 assert.deepEqual(plain(h.run('evaluateRule(selected(),{field:"Owner",operator:"missing"})')),[1,2]);
 assert.deepEqual(plain(h.run('evaluateRule(selected(),{field:"Amount",operator:"gt",comparison:"15"})')),[3]);
 assert.deepEqual(plain(h.run('evaluateRule(selected(),{field:"Date",operator:"before",comparison:"2026-12-10"})')),[1,2]);
 h.run('el("wfName").value="Pending followup";el("wfField").value="Status";el("wfOperator").value="equals";el("wfValue").value="pending";el("wfAction").value="Draft follow-up task";el("wfInstruction").value="Review pending case";el("wfSave").onclick();el("wfRun").onclick()');
 assert.equal(h.run('selected().workflowRuns[0].matches'),2);
 h.run('el("wfPreview").children[2].onclick();el("wfPreview").children[3].onclick()');assert.equal(h.run('selected().workflowActions.length'),2);
 h.run('el("wfRun").onclick()');assert.equal(h.run('wfProposal.rows.length'),0);
 const datasets=JSON.parse(h.saved.get('taskflow-data-hub-v2')),initial={tasks:[{id:'TF-101',title:'Existing'}],events:[]},eligible=bridge.eligible(datasets,initial.tasks);
 assert.equal(eligible.length,2);
 const next=bridge.plan(datasets,initial,eligible.map(x=>x.id));
 assert.equal(next.tasks.length,3);assert.equal(initial.tasks.length,1);assert.equal(next.tasks[1].owner,'');assert.equal(next.tasks[1].due,'');assert.equal(next.events.length,2);
 assert.equal(bridge.eligible(datasets,next.tasks).length,0);assert.throws(()=>bridge.plan(datasets,next,[eligible[0].id]),/no longer eligible/);
});
test('governance findings and reviewer decisions preserve underlying rows',()=>{
 const h=harness();seed(h);assert.equal(h.run('governanceSnapshot(library).totals.openFindings'),2);
 h.run('el("govIssues").children[0].children[3].children[0].onclick();el("govReviewer").value="Analyst";el("govDecision").value="Accepted";el("govReason").value="Preserve original evidence";el("govSave").onclick()');
 assert.equal(h.run('governanceSnapshot(library).totals.openFindings'),1);
 assert.equal(h.run('governanceSnapshot(library).totals.acceptedFindings'),1);
 assert.equal(h.run('selected().rows.length'),3);
 assert.match(h.run('governanceBrief(governanceSnapshot(library))'),/Open quality findings: 1/);
});

test('spreadsheet paste preserves trailing empty fields, whitespace, and quoted delimiters',()=>{
 const h=harness();
 h.ctx.tsv='Name\tDescription\tOwner\r\nA\t  preserve me  \t';
 const data=plain(h.run('parse(tsv,"Pasted dataset")'));
 assert.equal(data.sourceFormat,'TSV');
 assert.deepEqual(data.rows,[{Name:'A',Description:'  preserve me  ',Owner:''}]);
 h.ctx.csv='Name,"Notes\twith tab",Owner\r\nA,"line 1\r\nline ""2""",';
 const result=plain(h.run('parse(csv,"sample.csv")'));
 assert.equal(result.sourceFormat,'CSV');
 assert.equal(result.rows[0]['Notes\twith tab'],'line 1\r\nline "2"');
 assert.equal(result.rows[0].Owner,'');
 h.ctx.bad='A,B\n"x"oops,y';
 assert.throws(()=>h.run('parse(bad,"bad.csv")'),/Unexpected character/);
});
test('cross-domain data, typed JSON, and 20,000-row boundary',()=>{
 const h=harness();
 h.ctx.support='Ticket,Severity,Assignee\nT1,High,Sam\nT2,Low,';
 h.ctx.inventory='SKU,Quantity,Warehouse\n0007,12,North\n0008,0,South';
 h.ctx.hr=JSON.stringify([{employee:'0001',active:true,team:{name:'QA'}},{employee:'0002',active:false,team:null}]);
 assert.equal(h.run('parse(support,"support.csv").rows.length'),2);
 assert.equal(h.run('parse(inventory,"stock.csv").rows[0].SKU'),'0007');
 assert.equal(h.run('parse(hr,"staff.json").rows[0].active'),true);
 assert.equal(h.run('parse(hr,"staff.json").rows[0].team.name'),'QA');
 h.ctx.big='ID,Amount\n'+Array.from({length:20000},(_,i)=>i+','+(i*2)).join('\n');
 assert.equal(h.run('parse(big,"volume.csv").rows.length'),20000);
 h.ctx.big+='\n20000,40000';
 assert.throws(()=>h.run('parse(big,"volume.csv")'),/20,000/);
});
test('automatic field recognition excludes identifiers and allows explicit measure override',()=>{
 const h=harness();
 h.ctx.records='EmployeeID,Quantity,Region,Date\n100,5,North,2026-12-01\n200,7,South,2026-12-02';
 h.run('commitLibrary([parse(records,"test.csv")],0)');
 assert.equal(h.run('inferredRole("EmployeeID",[100,200])'),'identifier');
 assert.equal(h.run('inferredRole("Quantity",[5,7])'),'measure');
 assert.equal(h.run('inferredRole("Region",["North","South"])'),'category');
 assert.equal(h.run('inferredRole("Date",["2026-12-01","2026-12-02"])'),'date');
 assert.equal(h.run('el("numeric").children.length'),1);
 assert.equal(h.run('el("numeric").children[0].children[0].textContent'),'Quantity');
 h.run('el("roleField").value="EmployeeID";el("roleValue").value="measure";el("saveRole").onclick()');
 assert.equal(h.run('el("numeric").children.length'),2);
});
test('expanded workflow conditions apply inclusive boundaries and never treat missing as not-equal',()=>{
 const h=harness();seed(h);
 for(const [field,operator,comparison,want] of [
  ['Amount','gte','10',[1,2,3]],['Amount','lte','10',[1,2]],
  ['Date','after','2026-12-01',[3]],['Owner','present','',[3]],
  ['Owner','not_equals','Sam',[]],['Status','not_equals','Done',[1,2]]
 ]){
  h.ctx.rule={name:'Rule',field,operator,comparison,instruction:'Review',action:'Flag exception'};
  assert.deepEqual(plain(h.run('evaluateRule(selected(),makeRule(selected(),rule))')),want);
 }
 h.ctx.rule={name:'Rule',field:'Date',operator:'after',comparison:'2026-02-30',instruction:'Review',action:'Flag exception'};
 assert.throws(()=>h.run('makeRule(selected(),rule)'),/valid date/);
});
test('storage quota failure leaves previously saved dataset and workflow state intact',()=>{
 const h=harness();seed(h);
 const prior=h.saved.get('taskflow-data-hub-v2');
 h.ctx.localStorage.setItem=()=>{throw Error('Quota exceeded');};
 assert.throws(()=>h.run('commitLibrary([...library,parse(fixture,"second.csv")],1)'),/No changes saved/);
 assert.equal(h.run('library.length'),1);
 assert.equal(h.saved.get('taskflow-data-hub-v2'),prior);
});
test('Daily Tasks retains source lineage across manual and AI-approved edits and audit records',()=>{
 const nodes=new Map(),sourceRef={kind:'data-hub-workflow',datasetId:'ds-1',row:7,actionId:'act',ruleId:'rule'};
 const task={id:'TF-HUB-QA',title:'Review data',owner:'',due:'',status:'To do',priority:'Medium',blocker:'',source:sourceRef};
 const stored=new Map([['taskflow-v1',JSON.stringify({tasks:[task],events:[]})]]);
 const node=()=>({children:[],value:'',textContent:'',dataset:{},style:{},append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x},close(){},querySelectorAll(){return this.children.filter(c=>c.type==='checkbox')}});
 const doc={getElementById(id){if(!nodes.has(id))nodes.set(id,node());return nodes.get(id)},createElement:node,querySelectorAll(){return []}};
 doc.getElementById('filter').value='All statuses';
 const ctx=vm.createContext({TaskFlow:require('../core.js'),document:doc,window:{},localStorage:{getItem:k=>stored.get(k)||null,setItem:(k,v)=>stored.set(k,v)},setTimeout:()=>{},crypto:require('node:crypto').webcrypto,FormData:class {constructor(form){return Object.entries(form.values);}}});
 const run=s=>vm.runInContext(s,ctx);
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../app.js'),'utf8'),ctx);
 assert.match(doc.getElementById('rows').children[0].children[0].children[0].textContent,/Data Hub source row 7/);
 run('editing="TF-HUB-QA";$("taskForm").onsubmit({preventDefault(){},target:{values:{title:"Review data",owner:"Maya",due:"",status:"In progress",priority:"Medium",blocker:""}}})');
 assert.deepEqual(plain(run('state.tasks[0].source')),sourceRef);
 assert.deepEqual(plain(run('state.events[0].after.source')),sourceRef);
 ctx.response=JSON.stringify({tasks:[{existing_id:task.id,title:'Review data',owner:'Maya',due:'',status:'Done',priority:'Medium',blocker:'',evidence:'Maya completed Review data.'}],summary:'Completed',open_questions:[]});
 run('$("notes").value="Maya completed Review data.";$("model").value="Claude";$("generate").onclick();$("response").value=response;$("validate").onclick()');
 const preview=doc.getElementById('preview');
 assert.equal(preview.children.length,6);
 const checkbox=preview.children[4].children[0].children[0];
 preview.querySelectorAll=()=>[checkbox];
 preview.children[5].onclick();
 assert.equal(run('state.tasks[0].status'),'Done');
 assert.deepEqual(plain(run('state.tasks[0].source')),sourceRef);
 assert.deepEqual(JSON.parse(stored.get('taskflow-v1')).events[0].after.source,sourceRef);
});
