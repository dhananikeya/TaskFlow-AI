/* TaskFlow AI | Copyright (c) 2026 Keya Dhanani. All rights reserved in original protectable material owned by Keya Dhanani. See LICENSE for permitted-use boundaries. */
'use strict';
(function(){
const E=Evaluation;
let context=null,result=null;
const providers=['Claude','Gemini'];
const val=(m,k)=>$(m.toLowerCase()+k).value;
function clear(){result=null;$('evaluationResult').replaceChildren();$('exportEvaluation').disabled=true;}
function resetResponses(){for(const m of providers)$(m.toLowerCase()+'Output').value='';clear();}
function generate(){
 const id=$('evalScenario').value;
 context=id==='custom'?{id:'custom',name:'Custom synthetic notes',date:C.today(),existing:JSON.parse(JSON.stringify(state.tasks)),notes:$('evalNotes').value}:E.get(id);
 if(!context.notes.trim()){toast('Enter synthetic source notes first.');return;}
 const prompt=E.sharedPrompt(context);
 for(const m of providers)$(m.toLowerCase()+'Prompt').value=prompt;
 resetResponses();
 $('evalContextInfo').textContent=context.id==='custom'?'Current local task context · '+context.date+' · no reference-answer scoring':'Fixed test '+context.id+' · '+context.date+' · '+context.expected.length+' expected action(s) · identical prompts';
}
function load(){const c=E.get($('evalScenario').value);context=null;$('evalNotes').readOnly=!!c;$('evalNotes').value=c?.notes||'';$('evalContextInfo').textContent=c?.description||'Use fictional notes only. This mode uses the current task register.';for(const m of providers)$(m.toLowerCase()+'Prompt').value='';resetResponses();if(c)generate();}
$('evalScenario').onchange=load;$('evalPrompts').onclick=generate;
$('evalNotes').oninput=()=>{context=null;for(const m of providers)$(m.toLowerCase()+'Prompt').value='';resetResponses();};
for(const m of providers){$(m.toLowerCase()+'Output').oninput=clear;$(m.toLowerCase()+'Version').oninput=clear;$('copy'+m).onclick=()=>copy(val(m,'Prompt'));}
function table(headers,rows){const t=el('table'),h=el('thead'),hr=el('tr');headers.forEach(x=>hr.append(el('th',x)));h.append(hr);t.append(h);const body=el('tbody');for(const row of rows){const tr=el('tr');row.forEach(x=>tr.append(el('td',String(x))));body.append(tr);}t.append(body);const wrap=el('div',undefined,'tablewrap');wrap.append(t);return wrap;}
$('compare').onclick=()=>{
 clear();const out=$('evaluationResult');if(!context)return out.append(el('p','Generate the shared prompt first.'));
 const scores=providers.map(model=>({provider:model,modelLabel:val(model,'Version').trim()||'Not recorded',response:val(model,'Output'),score:E.score(val(model,'Output'),context)}));
 if(scores.every(s=>!s.score.submitted))return out.append(el('p','Paste at least one actual response.'));
 result={scenario:context.id,date:context.date,recordedAt:new Date().toISOString(),notes:context.notes,existing:context.existing,expected:context.expected||null,prompt:E.sharedPrompt(context),responses:scores,provenance:'User-pasted responses; provider and model label are self-reported, not independently authenticated.'};
 const pct=v=>v==null?'—':Math.round(v*100)+'%',format=(s,k,fn=v=>v??'—')=>s.submitted?fn(s[k],s):'Not submitted';
 const criteria=[['Structural validation','valid',v=>v?'Pass':'Fail'],['Scenario reference outcome','referenceResult'],['Candidate tasks','taskCount'],['Expected actions matched','matched',(v,s)=>v==null?'—':v+' / '+s.expected],['Unmatched / extra candidates','extra'],['Reference field checks','fieldCorrect',(v,s)=>s.fieldTotal?v+' / '+s.fieldTotal:'—'],['Owner coverage','ownerCoverage',pct],['Due-date coverage','dateCoverage',pct],['Exact source-quote coverage','evidenceCoverage',pct],['Reviewer note','reason']];
 out.append(el('h2','Evaluation results'),table(['Criterion',...scores.map(s=>s.provider+' · '+s.modelLabel)],criteria.map(([label,k,fn])=>[label,...scores.map(s=>format(s.score,k,fn))])));
 for(const s of scores)if(s.score.checks?.length){const d=el('details',undefined,'eval-details');d.append(el('summary',s.provider+' · reference field checks'),table(['Source action','Matched','Fields requiring review'],s.score.checks.map(x=>[x.source,x.matched?'Yes':'No',Object.entries(x.checks).filter(([,v])=>!v).map(([k])=>k).join(', ')||'None'])),el('p','Unmatched candidates: '+(s.score.extraTitles.join('; ')||'None')));out.append(d);}
 out.append(el('p','Reference checks use exact source excerpts and specified fields. Blocker checks cover presence only; verify meaning, title, summary, missing or invented actions and every suggested change manually. Scores are scenario-specific, not a general model benchmark.','notice'));
 $('exportEvaluation').disabled=false;
};
$('exportEvaluation').onclick=()=>{if(!result)return;const url=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:'application/json'})),a=el('a');a.href=url;a.download='taskflow-ai-evaluation-'+context.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
load();
})();
