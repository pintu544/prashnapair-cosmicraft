// Deterministic bilingual paper checker. No LLM needed for core claims.
const NEG_EN = /\b(?:not|never|none|incorrect|false|cannot|can['’]t|no(?!\.\s*[0-9०-९]))\b/i;
const NEG_HI = /(?<![\p{L}\p{M}\p{N}])(?:नहीं|नही|ग़?लत|असत्य|मत|न)(?![\p{L}\p{M}\p{N}])/u;
// A dash between digits separates a range, as in 3-5.
const numberPattern = /(?:(?<![0-9०-९])[+−-])?[0-9०-९]+(?:(?:,[0-9०-९]{2})*(?:,[0-9०-९]{3})+)?(?:\.[0-9०-९]+)?/g;
const scales = new Map([
  [3, ['thousand','hazaar','hazar','हजार','हज़ार','हज़ार']],
  [5, ['lakh','lakhs','लाख']],
  [7, ['crore','crores','करोड़','करोड़','करोड']],
].flatMap(([places, names]) => names.map(name => [name, places])));

// The first spelling in each group is the suggested Hindi replacement.
const unitNames = {
  'km/h': ['किमी/घंटा', 'किमी/घंटे', 'किमी/घण्टा', 'किमी/घण्टे', 'किलोमीटर/घंटा', 'किलोमीटर/घंटे', 'km/h', 'km/hr', 'km/hour', 'kmph', 'kph', 'kilometres/hour', 'kilometers/hour'],
  'm/s': ['मीटर/सेकंड', 'मीटर/सेकेंड', 'm/s', 'm/sec', 'metres/second', 'meters/second'],
  km: ['किमी', 'किलोमीटर', 'कि.मी.', 'कि.मी', 'km', 'kilometre', 'kilometres', 'kilometer', 'kilometers'],
  m: ['मीटर', 'm', 'metre', 'metres', 'meter', 'meters'],
  cm: ['सेमी', 'सेंटीमीटर', 'cm', 'centimetre', 'centimetres', 'centimeter', 'centimeters'],
  mm: ['मिमी', 'मिलीमीटर', 'mm', 'millimetre', 'millimetres', 'millimeter', 'millimeters'],
  kg: ['किग्रा', 'किलोग्राम', 'किलो', 'कि.ग्रा.', 'कि.ग्रा', 'kg', 'kgs', 'kilogram', 'kilograms'],
  g: ['ग्राम', 'g', 'gm', 'grams', 'gram'],
  litre: ['लीटर', 'लिटर', 'l', 'ltr', 'litre', 'litres', 'liter', 'liters'],
  ml: ['मिलीलीटर', 'मि.ली.', 'ml', 'millilitre', 'millilitres', 'milliliter', 'milliliters'],
  hour: ['घंटे', 'घंटा', 'घंटों', 'घण्टे', 'घण्टा', 'h', 'hr', 'hrs', 'hour', 'hours'],
  minute: ['मिनट', 'मिनटों', 'min', 'mins', 'minute', 'minutes'],
  second: ['सेकंड', 'सेकेंड', 's', 'sec', 'second', 'seconds'],
  day: ['दिन', 'दिनों', 'day', 'days'],
  rs: ['रुपये', 'रूपये', 'रुपए', 'रुपया', 'रु', '₹', 'rs', 'inr', 'rupees', 'rupee'],
  percent: ['प्रतिशत', 'फ़ीसदी', 'फीसदी', '%', 'percent', 'per cent'],
};
const aliases = new Map(Object.entries(unitNames).flatMap(([key, names]) =>
  names.map(name => [name, key])));
const unitPattern = [...aliases.keys()].sort((a,b) => b.length - a.length)
  .map(name => name.replaceAll('.', '\\.').replace('/', String.raw`(?:\s*\/\s*|\s+(?:per|प्रति)\s+)`))
  .join('|');
const quantity = new RegExp(
  String.raw`(?:(?<![\p{L}\p{M}])(?<currencySign>[+−-])?(?:₹|rs\.?|inr|रुपये|रुपए|रु\.?)\s*)?(?<value>${numberPattern.source})(?:\s*(?:[-‑]\s*)?(?<scale>${[...scales.keys()].join('|')})(?![\p{L}\p{M}\p{N}_]))?(?:\s*(?:[-‑]\s*)?(?<suffix>${unitPattern})(?![\p{L}\p{M}]))?`, 'giu');

// Shift decimal digits as text so large values and fractional scales stay exact.
function numericValue(raw, scale) {
  const places = scales.get(scale?.toLowerCase()) ?? 0;
  const [whole, fraction = ''] = raw.replace(/[+−,-]/g, '')
    .replace(/[०-९]/g, d => '०१२३४५६७८९'.indexOf(d)).split('.');
  const integer = (whole + fraction.slice(0, places).padEnd(places, '0')).replace(/^0+(?=\d)/, '');
  const tail = fraction.slice(places).replace(/0+$/, '');
  const value = tail ? integer + '.' + tail : integer;
  return /^[-−]/.test(raw) && value !== '0' ? '-' + value : value;
}
function quantities(text) {
  let previousEnd = -1;
  return Array.from(text.matchAll(quantity), match => {
    let {value, scale, suffix, currencySign} = match.groups;
    let raw = match[0], start = match.index;
    // A hyphen immediately following a quantity with a unit separates endpoints.
    if (previousEnd === start && raw.startsWith('-')) {
      raw = raw.slice(1);
      start++;
      if (currencySign) currencySign = undefined;
      else value = value.slice(1);
    }
    previousEnd = start + raw.length;
    const prefix = !raw.startsWith(value);
    const unit = prefix ? 'rs' : suffix && aliases.get(suffix.toLowerCase().replace(/\s*\/\s*|\s+(?:per|प्रति)\s+/u, '/'));
    return {raw, start, value, scale, currencySign, number: numericValue((currencySign ?? '') + value, scale), unit};
  });
}

// Compare complete pairs as a multiset, but keep the order inside each pair.
function relationships(text, items) {
  const groups = {ratio:[], range:[], ordinary:[]};
  for (let i = 0; i < items.length; i++) {
    const a = items[i], b = items[i+1];
    const gap = b && text.slice(a.start + a.raw.length, b.start);
    let type;
    if (gap && /^\s*:\s*$/.test(gap)) type = 'ratio';
    if (gap && /^(?:-|\s*–\s*|\s+(?:to|से)\s+)$/i.test(gap)) type = 'range';
    if (type) {
      const end = b.start + b.raw.length;
      const before = text.slice(0, a.start), after = text.slice(end);
      // Skip chained dates and clocks, AM/PM times and arithmetic.
      if (!/[0-9०-९][:-]$/.test(before) && !/^[:-][0-9०-९]/.test(after) &&
          !(type === 'ratio' && /^\s*(?:[ap]\.?m\b|बजे)/i.test(after)) &&
          !(gap === '-' && (/=\s*$/.test(before) || /^\s*=/.test(after)))) {
        groups[type].push({a, b, key:a.number + '/' + b.number, raw:text.slice(a.start,end)});
        i++;
        continue;
      }
    }
    groups.ordinary.push(a);
  }
  return groups;
}

function compareRelationships(q, issues) {
  const left = relationships(q.en, quantities(q.en));
  const right = relationships(q.hi, quantities(q.hi));
  const keys = group => group.map(pair => pair.key).sort().join(',');
  const evidence = (group, text) => group.map(pair => pair.raw).join(', ') || text;
  for (const type of ['ratio','range']) {
    const en = left[type], hi = right[type];
    if (!en.length && !hi.length) continue;
    // A change from a shared starting amount is still a numeric edit.
    const amountChange = type === 'range' && en.length === 1 && hi.length === 1 &&
      /\b(?:rises?|falls?|changes?|increases?|decreases?) from\s*$/i.test(q.en.slice(0, en[0].a.start)) &&
      en[0].a.number === hi[0].a.number;
    if (!amountChange && keys(en) !== keys(hi)) {
      issues.push({qid:q.id, type, severity:'high', manualReview:true,
        evidence:'EN ' + evidence(en,q.en) + ' vs HI ' + evidence(hi,q.hi)});
      // Loose endpoints on one side cannot safely be paired with ordinary numbers.
      if (en.length !== hi.length) {
        left.ordinary = [];
        right.ordinary = [];
      }
      continue;
    }
    // Keep aligned endpoints separate from other occurrences of the same number.
    for (const side of [left,right]) {
      for (const {a,b,key} of side[type]) {
        const group = amountChange ? 'change' : type + key;
        a.position = group + 'a';
        b.position = group + 'b';
        side.ordinary.push(a,b);
      }
    }
  }
  return [left.ordinary, right.ordinary];
}

function alignQuantities(expected, actual) {
  // Pair exact matches first, then equal values, then equal units. Index each
  // pass to avoid scanning the entire stem for every number in a dense paper.
  const available = new Set(expected);
  const pairs = [];
  let remaining = actual;
  for (const key of [
    item => item.number + ':' + item.unit,
    item => item.number,
    item => item.unit
  ]) {
    if (!remaining.length || !available.size) break;
    const buckets = new Map();
    const keyFor = item => item.position + ':' + key(item);
    for (const source of [...available].reverse()) {
      const id = keyFor(source);
      if (!buckets.has(id)) buckets.set(id, []);
      buckets.get(id).push(source);
    }
    remaining = remaining.filter(item => {
      const source = buckets.get(keyFor(item))?.pop();
      if (!source) return true;
      available.delete(source);
      pairs.push({item,source});
      return false;
    });
  }
  const unpaired = [...available];
  // If neither value nor unit agrees, only one leftover pair is unambiguous.
  if (remaining.length === 1 && unpaired.length === 1 && remaining[0].position === unpaired[0].position) {
    pairs.push({item:remaining[0], source:unpaired.pop()});
  }
  pairs.sort((a,b) => b.item.start - a.item.start);
  return {pairs, unpaired};
}

// A missing dictionary match doesn't prove the English quantity is unitless.
// Only remove an extra Hindi unit for an explicit count of objects.
function uncertainUnit(en, source, item) {
  const before = en.slice(0, source.start);
  const after = en.slice(source.start + source.raw.length);
  if (/[$£€¥]\s*$/u.test(before) || /^\s*[$£€¥]/u.test(after)) return true;
  if (source.unit) return /^\s*(?:[²³^·]|(?:\/|per\b)\s*[a-z])/i.test(after);
  if (/^\s*[-‑]?\s*(?:feet|foot|ft|tonnes?|tons?|yards?|miles?|inches|pounds?|lbs?|dollars?)\b/i.test(after)) return true;
  return item?.unit && !/^\s+(?:box(?:es)?|bags?|people|workers?|students?|apples?)\b/i.test(after);
}

function unitMismatch(q, pairs, unpaired) {
  if (unpaired.some(source => uncertainUnit(q.en, source)) ||
      pairs.some(({source,item}) => uncertainUnit(q.en, source, item))) {
    return {qid:q.id, type:'unit', severity:'high', manualReview:true,
      evidence:'The English unit is unclear in “' + q.en + '”.'};
  }
  let hi = q.hi;
  const evidence = [];
  // Apply edits from right to left so the source offsets remain valid.
  for (const {item,source} of pairs) {
    if (source.unit === item.unit) continue;
    if (source.scale || item.scale || item.currencySign) {
      return {qid:q.id, type:'unit', severity:'high', manualReview:true,
        evidence:`EN ${source.raw} vs HI ${item.raw}`};
    }
    let label = source.unit ? unitNames[source.unit][0] : '';
    if (item.number === '1' && source.unit === 'hour') label = 'घंटा';
    if (item.number === '1' && source.unit === 'rs') label = 'रुपया';
    const replacement = label ? `${item.value} ${label}` : item.value;
    hi = hi.slice(0, item.start) + replacement + hi.slice(item.start + item.raw.length);
    evidence.unshift(`EN ${source.raw} vs HI ${item.raw} → ${replacement}`);
  }
  if (evidence.length) return {qid:q.id, type:'unit', severity:'high', evidence:evidence.join(' · '), fix:{hi}};
}
function fixNumbers(q, pairs) {
  let hi = q.hi;
  for (const {item, source} of pairs) {
    if (source.number === item.number) continue;
    const start = item.start + item.raw.indexOf(item.value);
    hi = hi.slice(0, start) + source.number + hi.slice(start + item.value.length);
  }
  return hi;
}
function addNegation(hi) {
  const text = hi.trimEnd();
  const punctuation = /[?।]$/.test(text) ? text.at(-1) : '';
  const stem = punctuation ? text.slice(0,-1).trimEnd() : text;
  return (/हैं?$/.test(stem) ? stem.replace(/हैं?$/, 'नहीं $&') : stem + ' नहीं') + punctuation;
}
function values(items) {
  return items.map(item => item.number);
}
function optionMismatch(q) {
  const en = q.optionsEn.map(quantities), hi = q.optionsHi.map(quantities);
  const keys = options => options.map(items => values(items).join('/'));
  const expected = keys(en), actual = keys(hi);
  if (en.length !== hi.length) {
    const issue = {qid:q.id, type:'missing-option', severity:'high',
      evidence:`${en.length} EN options vs ${hi.length} HI`};
    if (en.length > hi.length && actual.every((key,i) => key && key === expected[i]) &&
        en.slice(hi.length).every((items,i) => items.length === 1 && items[0].value === q.optionsEn[hi.length+i])) {
      issue.fix = {optionsHi:[...q.optionsHi,...q.optionsEn.slice(hi.length)]};
    } else issue.manualReview = true;
    return issue;
  }
  if (!expected.some(Boolean) || expected.every((key,i) => key === actual[i])) return;
  const issue = {qid:q.id, type:'option-order', severity:'high',
    evidence:`Option values EN [${expected}] vs HI [${actual}]`};
  // Only reorder a one-to-one permutation. Never duplicate or invent a translation.
  if ([...en,...hi].flat().some(item => item.scale) || expected.includes('') ||
      new Set(expected).size !== expected.length || !expected.every(key => actual.includes(key))) {
    issue.manualReview = true;
  } else {
    const map = new Map(actual.map((key,i) => [key,q.optionsHi[i]]));
    issue.fix = {optionsHi:expected.map(key => map.get(key))};
  }
  return issue;
}
export function checkQuestion(q){
 const issues=[];
 const [en, hi] = compareRelationships(q, issues);
 const {pairs, unpaired} = alignQuantities(en, hi);
 const unit = unitMismatch(q, pairs, unpaired);
 if (unit) issues.push(unit);
 const enN=values(en).sort(), hiN=values(hi).sort();
 if (JSON.stringify(enN) !== JSON.stringify(hiN) || pairs.some(({item,source}) => item.position && item.number !== source.number)) {
   const issue = {qid:q.id,type:'number',severity:'high',evidence:`EN numbers ${values(en).join(', ')} vs HI ${values(hi).join(', ')}`};
   // The number and unit may describe a conversion, e.g. 1 tonne vs 1000 kg.
   if ([...en,...hi].some(item => item.scale || item.currencySign) || unit?.manualReview || pairs.length !== enN.length || pairs.length !== hiN.length) {
     issue.manualReview = true;
   } else {
     issue.fix = {hi:fixNumbers(q, pairs)};
   }
   issues.push(issue);
 }
 const enNegative = NEG_EN.test(q.en);
 const hiNegative = NEG_HI.test(q.hi.normalize('NFC'));
 if (enNegative !== hiNegative) {
   const issue = {qid:q.id, type:'negation', severity:'critical',
     evidence:enNegative ? 'Only the English question contains a negation.' : 'Only the Hindi question contains a negation.'};
   if (!hiNegative) issue.fix = {hi:addNegation(q.hi)};
   else issue.manualReview = true;
   issues.push(issue);
 }
 const option = optionMismatch(q);
 if (option) issues.push(option);
 if (q.answerEn !== q.answerHi) {
   const issue = {qid:q.id, type:'answer-key', severity:'critical',
     evidence:`Answer key EN=${'ABCD'[q.answerEn]} HI=${'ABCD'[q.answerHi]}`};
   if (q.answerEn < q.optionsHi.length) issue.fix = {answerHi:q.answerEn};
   else issue.manualReview = true;
   issues.push(issue);
 }
 for (const issue of issues) {
   if (issue.fix?.hi && [...issue.fix.hi].length > 5000) {
     delete issue.fix;
     issue.manualReview = true;
   }
 }
 return issues;
}
export function checkPaper(paper){return paper.flatMap(checkQuestion)}
export function applyFix(q,issue){const n=structuredClone(q);Object.assign(n,issue.fix);return n}

// Recompute the proposal against the current question. Two fixes may edit
// the same Hindi stem, so a proposal from an earlier render can be stale.
export function approveIssue(question, type) {
  const issue = checkQuestion(question).find(i => i.type === type);
  if (!issue?.fix) return question;
  const corrected = applyFix(question, issue);
  return checkQuestion(corrected).some(i => i.type === type) ? question : corrected;
}

export function issueKey(issue) {
  return issue.qid + ':' + issue.type;
}

export function reviewPaper(paper, decisions) {
  const issues = [], dismissed = [];
  for (const issue of checkPaper(paper)) {
    if (decisions.has(issueKey(issue))) dismissed.push(issue);
    else issues.push(issue);
  }
  return {issues, dismissed};
}

export function approveAll(question) {
  return approveOpen(question, new Set());
}

export function approveOpen(question, decisions) {
  const attempted = new Set();
  let current = question;
  for (;;) {
    const issue = checkQuestion(current).find(i => i.fix && i.type !== 'answer-key' && !decisions.has(issueKey(i)) && !attempted.has(i.type)); // keys need teacher preview: text options may be reordered
    if (!issue) return current;
    attempted.add(issue.type);
    current = approveIssue(current, issue.type);
  }
}
