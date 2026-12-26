const maxBytes = 1024 * 1024;
const fields = ['id','en','hi','optionsEn','optionsHi','answerEn','answerHi'];

function validText(value, limit) {
  return typeof value === 'string' && value.trim() && [...value].length <= limit;
}

export function parsePaper(text) {
  if (typeof text !== 'string' || !text.length) throw new Error('Paste a JSON paper or audit.');
  if (text.length > maxBytes || new TextEncoder().encode(text).length > maxBytes) {
    throw new Error('Paper exceeds 1 MiB. Paste a smaller JSON document.');
  }
  let input;
  try {
    input = JSON.parse(text);
  } catch {
    throw new Error('Invalid JSON. Check the quotes, commas and brackets.');
  }
  const paper = Array.isArray(input) ? input : input?.paper;
  if (!Array.isArray(paper) || paper.length < 1 || paper.length > 200) {
    throw new Error('Provide an array of 1–200 questions or an audit with a paper array.');
  }
  const ids = new Set();
  return paper.map((q,index) => {
    const fail = message => { throw new Error(`Question ${index+1} · ${message}`); };
    if (!q || typeof q !== 'object' || Array.isArray(q)) fail('Expected a question object.');
    const extra = Object.keys(q).find(key => !fields.includes(key));
    if (extra !== undefined) fail(`Unexpected field “${extra.slice(0,80)}”.`);
    const {id,en,hi,optionsEn,optionsHi,answerEn,answerHi} = q;
    if (!Number.isSafeInteger(id) || id < 1) fail('id must be a positive safe integer.');
    if (ids.has(id)) fail(`Duplicate id ${id}. Give each question a unique id.`);
    ids.add(id);
    for (const lang of ['En','Hi']) {
      const stem = lang.toLowerCase();
      if (!validText(q[stem],5000)) fail(`${stem} must contain nonblank text up to 5,000 characters.`);
      const options = q['options'+lang], answer = q['answer'+lang];
      if (!Array.isArray(options) || options.length < 2 || options.length > 4) {
        fail(`options${lang} must have 2–4 options.`);
      }
      options.forEach((option,i) => {
        if (!validText(option,500)) fail(`options${lang}[${i}] must contain nonblank text up to 500 characters.`);
      });
      if (!Number.isInteger(answer) || answer < 0 || answer >= options.length) {
        fail(`answer${lang} must be an integer from 0 to ${options.length-1}.`);
      }
    }
    return {id,en,hi,optionsEn,optionsHi,answerEn,answerHi};
  });
}
