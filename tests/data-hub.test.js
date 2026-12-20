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
