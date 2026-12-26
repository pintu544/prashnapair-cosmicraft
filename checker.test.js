import test from 'node:test';
import assert from 'node:assert/strict';
import {checkQuestion, checkPaper, applyFix, approveIssue, approveAll} from './checker.js';
import {PAPER, GROUND_TRUTH} from './data.js';

test('20 questions, exactly the nine expected ID/type pairs', () => {
  assert.deepEqual(PAPER.map(q => q.id), Array.from({length:20}, (_,i) => i+1));
  assert.equal(GROUND_TRUTH.seeded, 9);
  assert.equal(GROUND_TRUTH.clean, 11);
  assert.deepEqual(checkPaper(PAPER).map(i => [String(i.qid), i.type]), Object.entries(GROUND_TRUTH.expected));
  assert.deepEqual(checkPaper(PAPER.slice(9)), []);
  for (const q of PAPER.slice(8)) {
    assert.doesNotMatch(q.en + q.hi, /Clean question|स्वच्छ प्रश्न/i);
    assert.equal(q.optionsEn.length, 4);
    assert.equal(q.optionsHi.length, 4);
    assert.equal(q.answerEn, q.answerHi);
  }
});

test('each seed resolves independently and the fixed paper re-verifies', () => {
  const paper = structuredClone(PAPER);
  const issues = checkPaper(paper);
  for (const issue of issues) {
    paper[issue.qid-1] = applyFix(paper[issue.qid-1], issue);
    assert.deepEqual(checkPaper(paper), issues.slice(issue.qid));
  }
  assert.equal(paper[8].hi, PAPER[8].hi.replace('80 किग्रा', '80 लीटर'));
  assert.deepEqual(paper.slice(9), PAPER.slice(9));
});

const question = (en, hi) => ({...PAPER[9], id:93, en, hi});

test('equivalent units, reordered quantities, digits and word boundaries', () => {
  for (const [en,hi] of [
    ['Rs 1,00,000', '१००००० रुपये'],
    ['Rs 150', 'रुपये 150'],
    ['5-km trip at 20 km/h', '20 किमी/घण्टा की चाल से 5 कि.मी की यात्रा'],
    ['3km 4 kg 2 litres', '२ लीटर ३किमी ४ किग्रा'],
    ['1 hour 20 minutes', '20 मिनट 1 घंटा'],
    ['5 hours 5 mins', '5 मिनट 5 घंटे'],
    ['Rs. 1,200 and 25%', '२५ प्रतिशत और १,२०० रुपये'],
    ['₹60 and 12 percent', '12% और 60 रु.'],
    ['45 km/h, 12 m/s', '45 किमी / घंटे, 12 मीटर प्रति सेकंड'],
    ['5 kilometers per hour', '5 किलोमीटर प्रति घंटा'],
    ['1.5 L, 50 ml, 9 grams', '१.५ लीटर, ५० मिलीलीटर, ९ ग्राम'],
    ['2 men take 3 more mangoes in 4 groups', '2 लोग 3 और आम 4 समूहों में लेते हैं'],
    ['6 people, 5 boxes', '6 मिनटोंबाद, 5 ग्रामवासी'],
  ]) assert.deepEqual(checkQuestion(question(en,hi)), [], en);
});

test('targeted Hindi edits for replaced, missing, extra, repeated and swapped units', () => {
  for (const [en,hi,fixed] of [
    ['5 km in 2 hours', '2 घंटे में ५ किग्रा।', '2 घंटे में ५ किमी।'],
    ['5 km and 5 hours', '5 किग्रा और 5 मिनट', '5 किमी और 5 घंटे'],
    ['20 kg', '20 ग्राम', '20 किग्रा'],
    ['1 hour', '1 मिनट', '1 घंटा'],
    ['5 minutes', '5 घंटे', '5 मिनट'],
    ['Rs 80', '80 प्रतिशत', '80 रुपये'],
    ['10%', '₹10', '10 प्रतिशत'],
    ['3 litres', 'पानी 3 है।', 'पानी 3 लीटर है।'],
    ['4 boxes', '4 लीटर डिब्बे', '4 डिब्बे'],
    ['5 kg, 5 kg', '5 किग्रा, 5 किमी', '5 किग्रा, 5 किग्रा'],
    ['40 km/h', '40 किमी', '40 किमी/घंटा'],
    ['6 m, 7 cm', '6 सेमी, 7 मीटर', '6 मीटर, 7 सेमी'],
  ]) {
    const q = question(en, hi);
    const issues = checkQuestion(q);
    assert.deepEqual(issues.map(i => i.type), ['unit'], en);
    assert.deepEqual(issues[0].fix, {hi:fixed});
    assert.deepEqual(checkQuestion(applyFix(q,issues[0])), []);
    assert.equal(q.hi,hi);
  }
});

test('approving only Q9 leaves the original eight issues and fixtures unchanged', () => {
  const initial = checkPaper(PAPER);
  const partial = PAPER.map(q => q.id === 9 ? approveIssue(q,'unit') : q);
  assert.deepEqual(checkPaper(partial), initial.slice(0,8));
  const bulked=partial.map(approveAll); assert.deepEqual(checkPaper(bulked).map(i=>i.qid+':'+i.type),['5:answer-key']); assert.deepEqual(checkPaper(bulked.map(q=>approveIssue(q,'answer-key'))),[]);
  assert.deepEqual(checkPaper(PAPER), initial);
  assert.equal(approveIssue(partial[8],'unit'), partial[8]);
});

test('one approval preserves unrelated issues even on the same Hindi text', () => {
  const q = question('Is 10 km NOT enough?', 'क्या २० लीटर पर्याप्त है?');
  const corrected = approveIssue(q,'unit');
  assert.equal(corrected.hi, 'क्या २० किमी पर्याप्त है?');
  assert.deepEqual(checkQuestion(corrected).map(i => i.type), ['number','negation']);
  assert.equal(approveAll(corrected).hi, 'क्या 10 किमी पर्याप्त नहीं है?');
  assert.deepEqual(checkQuestion(approveAll(q)), []);
});

test('a non-resolving correction stays flagged without blocking bulk approval', () => {
  const q = question('Is it 3 kg?', 'क्या यह 3 लीटर नहीं है?');
  assert.equal(approveIssue(q,'negation'), q);
  const reviewed = approveAll(q);
  assert.match(reviewed.hi, /3 किग्रा/);
  assert.deepEqual(checkQuestion(reviewed).map(i => i.type), ['negation']);
});

test('bulk fixes follow the units when two changed quantities are reordered', () => {
  for (const hi of ['2 घंटे में 20 किमी', '2 घंटे में 20 किग्रा']) {
    const fixed = approveAll(question('10 km in 1 hour', hi));
    assert.equal(fixed.hi, '1 घंटे में 10 किमी');
    assert.deepEqual(checkQuestion(fixed), []);
  }
  assert.deepEqual(checkQuestion(question('10,20,30,40','10, 20, 30, 40')), []);
});

test('English and Hindi negative tokens agree without adding a second negation', () => {
  for (const [en, hi] of [
    ['What cannot happen?', 'क्या नहीं हो सकता?'],
    ["You can't choose A", 'A मत चुनें'],
    ['CAN’T it happen?', 'क्या यह नहीं हो सकता?'],
    ['Which is no longer true?', 'कौन-सा अब सत्य नहीं है?'],
    ['Which is false?', 'कौन-सा असत्य है?'],
    ['Do not choose A', 'A न चुनें'],
    ['Which is incorrect?', 'कौन-सा (गलत) है?'],
    ['Which is a misunderstanding?', 'कौन-सी गलतफहमी है?'],
    ['Notice the answer', 'नया उत्तर, मतदान और समानता'],
  ]) {
    const q = question(en,hi);
    assert.deepEqual(checkQuestion(q), [], en);
    assert.equal(approveAll(q).hi, hi);
  }
  for (const token of ['cannot', "can't", 'no']) {
    const q = question(token, 'यह सही है?');
    assert.equal(approveAll(q).hi, 'यह सही नहीं है?');
  }
  for (const token of ['असत्य','मत','न','गलत']) {
    const q = question('Choose', token);
    assert.deepEqual(checkQuestion(q).map(i => i.type), ['negation']);
    assert.equal(approveAll(q).hi, token);
  }
});

test('signed values are compared and replaced with their signs intact', () => {
  for (const [en, hi, fixed] of [
    ['Temperature -5 C', 'तापमान 5 C', 'तापमान -5 C'],
    ['−5 km', '५ किमी', '-5 किमी'],
    ['5%', '-5%', '5%'],
    ['-5%', '+5%', '-5%'],
    ['-1,200.5 kg', '१,२००.५ किग्रा', '-1200.5 किग्रा'],
    ['-5 and 5', '5 और 5', '5 और -5'],
  ]) {
    const q = question(en, hi);
    assert.deepEqual(checkQuestion(q).map(i => i.type), ['number'], en);
    assert.equal(approveIssue(q, 'number').hi, fixed);
    assert.deepEqual(checkQuestion(approveAll(q)), []);
  }
  assert.deepEqual(checkQuestion(question('-5 kg', '−५ किग्रा')), []);
  assert.deepEqual(checkQuestion(question('3-5', '3 से 5')), []);
  const q = {...question('Pick one','एक चुनें'), optionsEn:['-5','5'], optionsHi:['५','−५']};
  assert.deepEqual(approveAll(q).optionsHi, ['−५','५']);
});

test('unsupported English units require review and cannot delete Hindi units', () => {
  for (const [en, hi] of [
    ['5 feet', '5 मीटर'],
    ['5-foot wall', '5 मीटर की दीवार'],
    ['2 tonnes', '२ किग्रा'],
    ['$50', '50 रुपये'],
    ['Price $ 50', '₹50'],
    ['50 dollars', '50 रुपये'],
    ['2 yards', '2 मीटर'],
    ['5 ft', '5 फुट'],
    ['2 tonnes', '2 टन'],
    ['5 feet and 3 litres', '5 मीटर और 3 किग्रा'],
  ]) {
    const q = question(en, hi);
    const [issue] = checkQuestion(q);
    assert.equal(issue?.type, 'unit', en);
    assert.equal(issue.manualReview, true);
    assert.ok(issue.evidence.includes(en));
    assert.ok(!issue.fix);
    assert.deepEqual(applyFix(q, issue), q);
    assert.equal(approveIssue(q, 'unit'), q);
    assert.deepEqual(approveAll(q), q);
  }
  const q = question('Is 5 feet NOT enough?', 'क्या 5 मीटर पर्याप्त है?');
  assert.equal(approveAll(q).hi, 'क्या 5 मीटर पर्याप्त नहीं है?');
});

test('ambiguous units also prevent rewriting the corresponding numeric value', () => {
  for (const [en, hi] of [
    ['1 tonne', '1000 किग्रा'], ['$5', '₹400'], ['5 m²', '5 वर्ग मीटर'],
    ['5 ft and 10 tonnes', '3 मीटर और 15 किग्रा'],
  ]) {
    const q = question(en, hi);
    const findings = checkQuestion(q);
    assert.ok(findings.some(i => i.type === 'unit' && i.manualReview), en);
    assert.ok(findings.every(i => !i.fix), en);
    assert.equal(approveAll(q), q);
  }
  assert.deepEqual(checkQuestion(question('Pick no. 5', 'संख्या 5 चुनें')), []);
  assert.deepEqual(checkQuestion(question('Which is incorrect?', 'कौन ग़लत है?')), []);
});

test('scaled quantities match full values, units, signs and option digits', () => {
  for (const [en,hi] of [
    ['1 lakh','100000'], ['1-lakh','100000'], ['100000','१ लाख'], ['1 lakh','१ लाख'],
    ['2 crore','२ करोड़'], ['20000000','२ करोड़'], ['5000','५ हज़ार'],
    ['-₹1 lakh','−१००००० रुपये'], ['2 crores','2,00,00,000'], ['२ करोड','20000000'],
    ['1.5 lakhs','१,५०,०००'], ['-0.29 lakh','−२९,०००'], ['5 hazaar','५ हजार'],
    ['5 hazar','५ हज़ार'], ['5 thousand','5,000'], ['₹1 lakh','१ लाख रुपये'],
    ['1 lakh kg','१,००,००० किग्रा'],
    ['5 lakhpati','5'], ['5 लाखों','5'], ['5 crore2','5 2'],
  ]) {
    const q = {...question(en, hi), optionsEn:[en,'0'], optionsHi:[hi,'०']};
    assert.deepEqual(checkQuestion(q), [], en);
    assert.deepEqual(approveAll(q), q);
  }
});

test('scaled differences are never rewritten by single or bulk approval', () => {
  for (const [en,hi,type] of [
    ['-₹1 lakh','१००००० रुपये','number'], ['2 crore','२ लाख','number'], ['1 lakh','1','number'], ['-1 lakh','100000','number'],
    ['5 hazaar','६ हजार','number'], ['1 lakh kg','100000 लीटर','unit'],
    ['100000 kg','१ लाख लीटर','unit'], ['9007199254740993 lakh','900719925474099200000','number'],
  ]) {
    const q = question(en,hi);
    const findings = checkQuestion(q);
    assert.deepEqual(findings.map(i=>i.type), [type], en);
    assert.ok(findings[0].manualReview && !findings[0].fix);
    assert.equal(approveIssue(q,type),q);
    assert.equal(approveAll(q),q);
  }
  const q = {...question('Pick','चुनें'), optionsEn:['2 crore','1'], optionsHi:['२ लाख','१']};
  assert.ok(checkQuestion(q)[0].manualReview);
  assert.equal(approveIssue(q,'option-order'), q);
  assert.equal(approveAll(q), q);
});

test('whole ratios and ranges can move without changing their terms', () => {
  for (const [en,hi] of [
    ['5:4','५ : ४'], ['3–5','३ से ५'], ['3 to 5','३-५'],
    ['5:4, 3:2 and 1–6','१ से ६ और ३:२, ५ : ४'],
    ['180 km in 3 hours','३ घंटे में १८० किमी'], ['-5','−५'],
    ['10:30 AM','सुबह १०:३० बजे'], ['3 km-5 km','३ किमी से ५ किमी'],
    ['10:30 AM','10 AM and 30'], ['2026-12-26','26/12/2026'],
    ['5 - 3 = 2','2 = 5 - 3'], ['5-3 = 2','2 = 5 - 3'], ['5-3 = 2','2 = 5-3'],
  ]) assert.deepEqual(checkQuestion(question(en,hi)), [], en);
});

test('ordered relationship discrepancies have literal evidence and no automatic edits', () => {
  for (const [en,hi,type] of [
    ['5:4','४:५','ratio'], ['2:4','1:2','ratio'], ['5:4','5 और 4','ratio'],
    ['3-5','5 से 3','range'], ['3 to 5','३ से ६','range'], ['3–5 km','५ से ३ किमी','range'],
    ['1 lakh to 2 lakh','२००००० से १०००००','range'],
  ]) {
    const q = question(en,hi);
    const issues = checkQuestion(q);
    assert.deepEqual(issues.map(i=>i.type),[type],en);
    assert.ok(issues[0].manualReview && !issues[0].fix);
    assert.ok(issues[0].evidence.includes(en) && issues[0].evidence.includes(hi));
    assert.equal(approveIssue(q,type),q);
    assert.equal(approveAll(q),q);
  }
  assert.equal(approveAll(question('3–5 kg and 5 litres','५ किग्रा और ३ से ५ किग्रा')).hi, '५ लीटर और ३ से ५ किग्रा');
  assert.equal(approveAll(question('5:4 and 4 kg','४ और ५:४')).hi, '४ किग्रा और ५:४');
  assert.equal(approveAll(question('5:4 and 6','5 और 5:4')).hi, '6 और 5:4');
  const q = question('5:4 and 6 kg', '४:५ और ७ किग्रा');
  assert.deepEqual(checkQuestion(q).map(i=>i.type),['ratio','number']);
  assert.equal(approveAll(q).hi,'४:५ और 6 किग्रा');
});

test('bulk never changes a key when text options are reordered',()=>{const q={id:99,en:'Capital?',hi:'राजधानी?',optionsEn:['Patna','Gaya'],optionsHi:['गया','पटना'],answerEn:0,answerHi:1};assert.equal(approveAll(q).answerHi,1)});
