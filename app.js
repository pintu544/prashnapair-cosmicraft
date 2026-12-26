import {PAPER, GROUND_TRUTH} from './data.js';
import {checkPaper, approveIssue, approveOpen, issueKey, reviewPaper} from './checker.js';
import {parsePaper} from './import.js';

const baseline = checkPaper(PAPER);
const hits = Object.entries(GROUND_TRUTH.expected).filter(([id,type]) =>
  baseline.some(i => String(i.qid) === id && i.type === type)).length;
const falsePositives = baseline.filter(i => !Object.hasOwn(GROUND_TRUTH.expected, i.qid)).length;
document.getElementById('bench').textContent =
  `Benchmark · ${hits}/${GROUND_TRUTH.seeded} seeded defects detected · ${falsePositives} false positives on ${GROUND_TRUTH.clean} clean controls (Q10–Q20)`;

let paper = structuredClone(PAPER);
const decisions = new Set();
const list = document.getElementById('list');
const bulk = document.getElementById('approveAll');
const status = document.getElementById('status');

function element(tag, text = '', className = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}

function column(lang, stem, options, key) {
  const side = element('div');
  side.lang = lang;
  side.append(element('b', lang === 'hi' ? 'हिंदी' : 'English'),
    element('p', stem), element('p', options.join(' · ')),
    element('p', `${lang === 'hi' ? 'उत्तर' : 'Key'} · ${'ABCD'[key]}`));
  return side;
}

function card(q, index, findings, dismissed) {
  const section = element('section', '', findings.length ? 'card' : dismissed.length ? 'card dismissed' : 'card ok');
  const heading = element('h2', `Q${q.id}`);
  heading.tabIndex = -1;
  const tags = [...findings.map(i => i.type), ...dismissed.map(i => 'Dismissed · ' + i.type)].join(' · ');
  heading.append(element('span', tags || 'Verified', 'badge'));
  const grid = element('div', '', 'grid');
  grid.append(column('en', q.en, q.optionsEn, q.answerEn),
              column('hi', q.hi, q.optionsHi, q.answerHi));
  section.append(heading, grid);
  for (const issue of findings) {
    const row = element('div', '', 'issue');
    const reject = element('button', 'Dismiss', 'dismiss');
    reject.setAttribute('aria-label', `Dismiss Q${q.id} · ${issue.type}`);
    reject.onclick = () => {
      decisions.add(issueKey(issue));
      render(`Q${q.id} · ${issue.type} dismissed.`);
      list.children[index].querySelector('h2').focus({preventScroll:true});
    };
    if (!issue.fix) {
      row.append(element('p', issue.evidence), element('strong', 'Manual review'), reject);
      section.append(row);
      continue;
    }
    const button = element('button', 'Approve correction');
    button.setAttribute('aria-label', `Approve correction for Q${q.id} · ${issue.type}`);
    button.onclick = () => {
      const corrected = approveIssue(q, issue.type);
      const message = corrected === q
        ? `Q${q.id} · ${issue.type} still needs manual review.`
        : `Q${q.id} · ${issue.type} corrected and re-verified.`;
      paper[index] = corrected;
      render(message);
      const updated = list.children[index];
      updated.append(element('p', message));
      updated.querySelector('h2').focus({preventScroll:true});
    };
    const preview = issue.fix.hi ? `Proposed Hindi: ${issue.fix.hi}` : issue.fix.optionsHi ? `Proposed Hindi options: ${issue.fix.optionsHi.join(' · ')}` : issue.fix.answerHi !== undefined ? `Proposed Hindi key: ${'ABCD'[issue.fix.answerHi]}` : 'Proposed correction available';
    row.append(element('p', issue.evidence), element('p', preview), button, reject);
    section.append(row);
  }
  for (const issue of dismissed) {
    section.append(element('p', 'Dismissed · ' + issue.evidence));
  }
  return section;
}

function render(message = '') {
  const {issues, dismissed} = reviewPaper(paper, decisions);
  document.getElementById('count').textContent = issues.length;
  document.getElementById('label').textContent = issues.length === 1 ? 'open defect' : 'open defects';
  bulk.disabled = !issues.some(issue => issue.fix);
  status.textContent = [message, dismissed.length ? `${dismissed.length} dismissed.` : ''].filter(Boolean).join(' ');
  list.replaceChildren(...paper.map((q,index) => card(q,index,
    issues.filter(i => i.qid === q.id), dismissed.filter(i => i.qid === q.id))));
}

bulk.onclick = () => {
  paper = paper.map(q => approveOpen(q, decisions));
  render('Approved available corrections and re-verified the paper.');
  status.focus();
};

const toggle = document.getElementById('importPaper');
const form = document.getElementById('importForm');
const input = document.getElementById('json');
const error = document.getElementById('error');
const reset = document.getElementById('reset');

function showForm(open) {
  form.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
  if (open) input.focus();
}
function validationError(message) {
  error.textContent = message;
  input.setAttribute('aria-invalid', String(Boolean(message)));
  input.setAttribute('aria-describedby', message ? 'hint error' : 'hint');
}
function loadPaper(questions, demo) {
  paper = questions;
  decisions.clear();
  document.getElementById('bench').hidden = !demo;
  reset.textContent = demo ? 'Reset paper' : 'Restore demo paper';
  input.value = '';
  validationError('');
  showForm(false);
  render(demo ? 'Demo paper restored.' : `Loaded ${paper.length} ${paper.length === 1 ? 'question' : 'questions'} from JSON.`);
  status.focus();
}
toggle.onclick = () => showForm(form.hidden);
input.oninput = () => validationError('');
form.onsubmit = event => {
  event.preventDefault();
  let questions;
  try {
    questions = parsePaper(input.value);
  } catch (err) {
    validationError(err.message);
    input.focus();
    return;
  }
  loadPaper(questions, false);
};
reset.onclick = () => loadPaper(structuredClone(PAPER), true);
document.getElementById('export').onclick = () => {
  const audit = {paper, ...reviewPaper(paper, decisions), exportedAt:new Date().toISOString()};
  const blob = new Blob([JSON.stringify(audit,null,2)], {type:'application/json'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'prashnapair-audit.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
render();
