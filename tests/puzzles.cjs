'use strict';
const assert=require('node:assert/strict');
global.window={};
require('../tasks-data.js');
require('../task-examples-data.js');
require('../all-lines-data.js');
const {Classic}=require('../catalog.js');
const input=window.TASKS_DATA;
const all=window.ALL_LINES_DATA;
const tasks=Classic.compileTasks(input,window.TASK_EXAMPLES_DATA,all);
const same=items=>items.slice();
assert.equal(tasks.length,42);
assert.deepEqual(input,require('../tasks-data.json'));
assert.equal(new Set(tasks.map(t=>t.id)).size,input.length);
assert.equal(new Set(tasks.map(t=>t.title)).size,input.length);
const dump=process.argv.includes('--json');
let good=0, bad=0, pos=0, combos=0, examples=0;
function *perms(ids) {
  if(ids.length===0) {yield [];return;}
  for(const id of ids) for(const rest of perms(ids.filter(x=>x!==id))) yield [id,...rest];
}
for(const [i,t] of tasks.entries()) {
  assert.equal(t.number,i+1);
  const original=input.find(s=>s.id===t.id);
  assert.deepEqual(t.lines,original.lines.map(l=>({id:l.id,text:l.text,indent:l.canonicalIndent})));
  assert.ok(t.examples.length);
  for(const e of t.examples) {
    assert.equal(e.input.length,t.questions.length);
    assert.ok(e.output && !e.output.includes('??'));
    examples++;
  }
  for(const txt of [t.hint,t.prompt,t.title]) assert.ok(txt && !txt.includes('??'));
  const {puzzle:p,state}=Classic.setup(t,all,same);
  pos+=p.total;
  const canonical=t.lines.map((line,id)=>({id,indent:line.indent}));
  assert.equal(p.assess(state.slots).kind,'gap');
  assert.equal(p.assess(canonical).kind,'ok');
  assert.equal(p.rows.length,p.total+10);
  assert.equal(new Set(p.rows.map(l=>l.text)).size,p.rows.length);
  assert.equal(state.bank.length,p.rows.length);
  assert.ok(state.bank[0]>=p.total);
  for (const candidate of t.candidates) {
    assert.ok(candidate.taskId!==t.id);
    assert.ok(input.find(s=>s.id===candidate.taskId).lines.some(l=>l.id===candidate.rawId&&l.text===candidate.text));
    assert.ok(!t.lines.some(l=>l.text===candidate.text));
  }
  for(let r=0;r<t.candidates.length;r++){
    const mix=a=>a.slice(r%a.length).concat(a.slice(0,r%a.length));
    const {puzzle:q,state:s}=Classic.setup(t,all,mix);
    assert.equal(new Set(q.rows.map(l=>l.text)).size,t.lines.length+10);
    assert.ok(q.place(s.slots,0,1));
    assert.ok(q.place(s.slots,q.total,0));
    s.slots[0].indent=2;
    const copy=Classic.serialize(q,s);
    const again=Classic.setup(t,all,same,copy);
    assert.deepEqual(Classic.serialize(again.puzzle,again.state),copy);
    assert.equal(again.puzzle.code(again.state.slots),q.code(s.slots));
  }
  t.solutions=p.solutions;
  const valid=new Map();
  for(const placed of p.solutions) {
    const order=placed.map(l=>l.id);
    assert.ok(!valid.has(order.join(',')),'Для кожного порядку потрібен однозначний набір відступів');
    valid.set(order.join(','),placed);
    assert.ok(placed.every(l=>Number.isInteger(l.indent)&&l.indent>=0&&l.indent<=p.maxDepth));
    assert.deepEqual([...order].sort((a,b)=>a-b),canonical.map(l=>l.id));
    assert.equal(p.assess(placed).kind,'ok');
    good++;
    for(const [index,cell] of placed.entries()){
      const check=(value,kind)=>{
        const cells=placed.slice();
        cells[index]=value;
        const result=p.assess(cells);
        assert.equal(result.kind,kind);
        assert.equal(result.at,index);
        bad++;
      };
      check(null,'gap');
      for(let indent=0;indent<=p.maxDepth;indent++){
        if (indent!==cell.indent) check({id:cell.id,indent},'indent');
      }
      for(let id=p.total;id<p.rows.length;id++) check({id,indent:cell.indent},'extra');
    }
  }
  if(dump) continue;
  for(const order of perms(canonical.map(l=>l.id))){
    const expected=valid.get(order.join(','));
    const kind=p.assess(order.map(id=>canonical[id])).kind;
    const originalDepth=expected?.every(l=>l.indent===canonical[l.id].indent);
    assert.equal(kind,!expected?'order':originalDepth?'ok':'indent');
    combos++;
  }
}
if(dump) process.stdout.write(JSON.stringify(tasks.map(({candidates,...task})=>({...task,alternatives:candidates.map(l=>l.text)}))));
else console.log({tasks:tasks.length,examples,positions:pos,combinations:combos,accepted:good,rejectedMutations:bad});
