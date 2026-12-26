import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {parsePaper} from './import.js';
import {PAPER} from './data.js';
import {checkPaper,approveOpen,reviewPaper,approveIssue} from './checker.js';

const q = PAPER[9];
const load = data => parsePaper(JSON.stringify(data));

test('accepts paper and audit, ignores metadata and rechecks unequal option counts', () => {
  assert.deepEqual(load(PAPER),PAPER);
  const paper = load({paper:[PAPER[5]], issues:[], dismissed:['6:missing-option'], seeded:true});
  assert.deepEqual(paper,[PAPER[5]]);
  assert.deepEqual(checkPaper(paper).map(i=>i.type),['missing-option']);
});

test('enforces UTF-8 byte limit before parsing, question count and character limits', () => {
  const json = JSON.stringify([q]);
  const exact = json + ' '.repeat(1024*1024 - Buffer.byteLength(json));
  assert.deepEqual(parsePaper(exact),[q]);
  assert.throws(()=>parsePaper(exact+' '),/1 MiB/);
  assert.throws(()=>parsePaper('क'.repeat(350000)),/1 MiB/);
  const batch = Array.from({length:200}, (_,i)=>({...q,id:i+1}));
  assert.deepEqual(load(batch),batch);
  assert.throws(()=>load([...batch,{...q,id:201}]),/200/);
  const max = {...q, en:'𐐀'.repeat(5000), optionsHi:['क'.repeat(500),'छ'],answerHi:0};
  assert.deepEqual(load([max]),[max]);
});

test('rejects invalid JSON, schema violations and unknown fields with location', () => {
  assert.throws(()=>parsePaper('[}'),/Invalid JSON/);
  for (const input of [null,{},false,[],{paper:{}},'paper']) assert.throws(()=>load(input),/array/);
  for (const item of [null,false,[],1,'']) assert.throws(()=>load([item]),/Question 1/);
  assert.throws(()=>load([q,q]),/Question 2.*Duplicate id/);
  for (const [key,invalid] of Object.entries({
    id:[undefined,0,-1,0.5,'1',Number.MAX_SAFE_INTEGER+1],
    en:[undefined,null,123,'  ','a'.repeat(5001)], hi:['\t',[],false,'क'.repeat(5001)],
    optionsEn:[undefined,{},[],['1'],['1','2','3','4','5'],['1',2]],
    optionsHi:[null,'abc',['1',' '],['1','x'.repeat(501)]],
    answerEn:[undefined,null,'0',1.5,-1,4], answerHi:[false,5],
  })) {
    for (const value of invalid) assert.throws(()=>load([{...q,[key]:value}]),new RegExp('Question 1.*'+key));
  }
  assert.throws(()=>load([{...q,optionsHi:['a','b']}]),/answerHi/);
  for (const key of ['__proto__','constructor','fix','issues','']) {
    assert.throws(()=>load([{...q,[key]:{}}]),/Unexpected field/);
  }
});

test('bulk honors dismissed corrections and manual findings stay separately auditable', () => {
  const questions = load([PAPER[0],PAPER[1],{...q,en:'5:4',hi:'4:5'}]);
  const decisions = new Set(['1:negation','10:ratio']);
  const paper = questions.map(item => approveOpen(item,decisions));
  const audit = {paper,...reviewPaper(paper,decisions)};
  assert.deepEqual(audit.issues,[]);
  assert.deepEqual(audit.dismissed.map(i=>i.type),['negation','ratio']);
  assert.deepEqual(paper[0],questions[0]);
  assert.notDeepEqual(paper[1],questions[1]);
  assert.deepEqual(reviewPaper(load(audit),new Set()).issues,audit.dismissed);
});

test('unequal options cannot produce out-of-bounds keys or non-resolving proposals', () => {
  const missing = {...PAPER[5],answerEn:3,answerHi:0};
  assert.equal(approveIssue(missing,'answer-key'),missing);
  assert.equal(approveOpen(missing,new Set(['6:missing-option'])),missing);
  const bulked=approveOpen(missing,new Set()); assert.deepEqual(checkPaper([bulked]).map(i=>i.type),['answer-key']); assert.deepEqual(checkPaper([approveIssue(bulked,'answer-key')]),[]);
  const extra = {...q,optionsEn:['a','b'],answerEn:0};
  assert.equal(approveIssue(extra,'missing-option'),extra);
  const tooLong = {...q,en:'not',hi:'क'.repeat(5000)};
  assert.equal(approveIssue(tooLong,'negation'),tooLong);
});

test('paste UI renders hostile stems, options, proposals and errors with textContent only', async t => {
  // Minimal DOM for exercising the actual form handler without a browser dependency.
  class Element {
    children = [];
    textContent = '';
    append(...nodes) { this.children.push(...nodes); }
    replaceChildren(...nodes) { this.children = nodes; }
    setAttribute(key,value) { this[key] = value; }
    focus() {}
    set innerHTML(_) { assert.fail('HTML sink'); }
    set outerHTML(_) { assert.fail('HTML sink'); }
    get texts() { return [this.textContent,...this.children.flatMap(node=>node.texts)]; }
  }
  const elements = new Map();
  function getElementById(id) {
    if (!elements.has(id)) elements.set(id,new Element());
    return elements.get(id);
  }
  globalThis.document = {getElementById, createElement:()=>new Element()};
  t.after(()=>{delete globalThis.document;});
  await import('./app.js');
  const paste = data => {
    getElementById('json').value = JSON.stringify(data);
    getElementById('importForm').onsubmit({preventDefault(){}});
  };
  const payload = '<img src=x onerror=alert(1)>';
  const item = {...q, en:'NOT '+payload, hi:payload, optionsEn:[payload,'2'],optionsHi:[payload,'२'],answerEn:0,answerHi:0};
  paste([item]);
  const list = getElementById('list');
  assert.ok(list.texts.includes(item.en));
  assert.ok(list.texts.includes(payload));
  assert.ok(list.texts.includes(payload+' · २'));
  assert.ok(list.texts.includes('Proposed Hindi: '+payload+' नहीं'));
  assert.equal(getElementById('bench').hidden,true);
  const previous = list.children;
  paste([{...item,[payload]:1}]);
  assert.ok(getElementById('error').textContent.includes(payload));
  assert.equal(list.children,previous);
  getElementById('reset').onclick();
  assert.equal(getElementById('bench').hidden,false);
  assert.equal(list.children.length,20);
});

test('long interior whitespace and ambiguous missing translations stay safe', () => {
  const text = 'क' + ' '.repeat(4800) + 'क';
  const item = {...q,en:'NOT',hi:text,optionsEn:['Red','Blue','Green'],optionsHi:['लाल','हरा'],answerEn:1,answerHi:1};
  const [loaded] = load([item]);
  const result = approveOpen(loaded,new Set());
  assert.equal(result.hi,text+' नहीं');
  assert.deepEqual(result.optionsHi,item.optionsHi);
  assert.ok(checkPaper([result])[0].manualReview);
});

test('demo import has two clean questions and three manual findings', () => {
  const paper = parsePaper(readFileSync(new URL('./fixtures/import-demo.json',import.meta.url),'utf8'));
  assert.deepEqual(paper.map(q=>q.id), [101,102,103,104,105]);
  const issues = checkPaper(paper);
  assert.deepEqual(issues.map(i=>[i.qid,i.type]),[[103,'ratio'],[104,'range'],[105,'number']]);
  assert.ok(issues.every(i=>i.manualReview && !i.fix));
});
