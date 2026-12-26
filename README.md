# PrashnaPair

Review English and Hindi mock exam questions side by side. PrashnaPair flags differences in negation, numbers, units, ratios, ranges, numeric option order, option count and answer keys. The deterministic checks run locally with no dependencies or uploads.

## Try it

Live: https://prashnapair-cosmicraft.vercel.app · Repo: https://github.com/pintu544/prashnapair-cosmicraft

Run `node --test` from the project directory. To use the browser UI, serve the directory with `python3 -m http.server 5173 --bind 127.0.0.1` on a free port and open [the local paper](http://127.0.0.1:5173/).

- Select **Approve correction** beside a finding to apply that edit and recheck the question. A finding that fails re-verification stays open.
- **Approve all corrections & re-verify** checks each remaining correction against the latest paper, except answer keys: a key change always needs individual teacher preview because text options may be reordered. **Dismiss** leaves the question unchanged, marks the finding as dismissed and excludes it from the open count and bulk approval.
- **Export audit JSON** saves the current `paper`, open `issues`, separate `dismissed` findings and `exportedAt` timestamp. **Reset paper** or **Restore demo paper** returns to the original 20 questions. Refreshing clears all local edits and imports.

## Import a paper

Open **Import paper**, paste [the five-question example](fixtures/import-demo.json) or your own JSON, and choose **Validate & load**. A valid import replaces the review, clears decisions and hides the demo benchmark. An error leaves the previous review intact. Export first to keep your work.

Paste a JSON array or an audit object with a `paper` array. Only the questions are loaded. The checker recomputes findings and displays pasted text literally. The entire paste must fit in **1 MiB of UTF-8**, including whitespace and audit metadata. Large exports can exceed that limit. In that case paste just the `paper` array if it fits, or split it into smaller batches.

Each of the **1–200 questions** must have exactly these fields.

| Field | Required value |
| --- | --- |
| `id` | Unique positive safe integer |
| `en`, `hi` | Nonblank text, at most 5,000 Unicode code points each |
| `optionsEn`, `optionsHi` | Each an array of 2–4 nonblank strings, up to 500 code points per option. Counts may differ. |
| `answerEn`, `answerHi` | Integer index in the corresponding array, starting at 0 for A |

See the [90-second walkthrough](DEMO-PACK.md) for expected findings and screenshots.

## Reproducible benchmark

The original paper has **9/9 seeded defects detected** and **0 false positives on 11 clean controls**. The live count tracks unresolved issues separately. These results describe this fixture only.

| Questions | Expected finding |
| --- | --- |
| Q1, Q7 | Missing Hindi negation |
| Q2, Q3, Q8 | Number mismatch |
| Q4 | Numeric option order |
| Q5 | Answer key |
| Q6 | Missing option |
| Q9 | Unit mismatch, 80 किग्रा should be 80 लीटर |
| Q10–Q20 | Eleven clean, original SSC-style bilingual questions |

`data.js` exports the paper and a separate ID-to-type answer sheet, `GROUND_TRUTH.expected`. The checker receives only the questions. Tests compare every detected ID and type, then recheck approvals.

## Numbers and relationships

- Signed digit quantities in stems and numeric options support decimals, Indian grouping and Devanagari digits. The checker recognizes thousand/hazaar/hazar (हजार, हज़ार), lakh/lakhs (लाख) and crore/crores (करोड़, करोड). For example, `₹1.5 lakh` and `१,५०,००० रुपये` agree. Scaled mismatches require manual review.
- In stems, complete pairs can move. Their endpoint order matters. `5:4` and `४:५` differ, as do `2:4` and `1:2`. Ranges include `3–5`, `3-5`, `3 to 5` and `३ से ५`. Changed relationships show literal evidence for manual review. A price that rises from a shared starting amount, as in Q8, is checked as a number change.
- These are notation checks. Bare clock times and unspaced subtraction can look like ratios or ranges. Compound amounts such as `1 crore 20 lakh` are not added together.

## Unit checks

The checker pairs numeric quantities in question stems, allowing for reordered values and Devanagari digits. It recognizes common spellings and symbols such as km/किमी, kg/किग्रा, litre/लीटर, hour/घंटे, minute/मिनट, Rs/रुपये, %/प्रतिशत and km/h/किमी प्रति घंटा. English supplies the reference unit. A proposed change preserves the Hindi number and surrounding text.

Unit checks use a fixed vocabulary and do not cover option units, written-out numbers, unit conversions or general translation quality. Review ambiguous quantities and the meaning of each correction before publishing.

## Manual review

A finding marked **Manual review** has no automatic correction. It stays in the audit with `manualReview: true`. The checker leaves unsupported English units such as feet, tonnes and $ for review. It also withholds number edits on those questions to avoid changing the value of a possible conversion. Other independent corrections can still be approved. Ambiguous option edits require manual review. For a missing option, the checker only proposes appending plain numbers after a matching numeric prefix. To correct a manual finding, edit your source JSON and import it again.

Signed numbers include ASCII minus and Unicode minus (−). Negation matching recognizes cannot, can't, no, असत्य, मत and standalone न. A Hindi-only negation is left for the teacher to review.
