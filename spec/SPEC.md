# PrashnaPair SPEC
User: SSC/Railway/banking coaching teacher publishing English+Hindi mock paper.
Problem: Hindi version drops नहीं, numbers/units/options/answer key diverge, students marked wrong.
Flow: load demo or paste paper JSON -> agent checks deterministic (numbers, units, negation tokens, ratios, ranges, numeric option order, option count, answer key) -> evidence diff -> teacher approve correction -> re-verify -> export corrected paper+audit.
Claim: seeded 9 defects, report exact matches out of 9 and false positives on 11 clean controls, reproducible benchmark outside agent input.
Non-goals: PDF OCR, translation generation, LMS.
Kill hour3: <4/5 seeded incl negation or >1FP/5 clean -> DukaanDost fallback.
Freeze 27 Dec14:00, demo/file18:30, deadline20:00.

## Current fix acceptance criteria
1. The system SHALL identify unit drift in numeric question stems and propose a deterministic Hindi edit.
2. The system SHALL keep 20 pairs with Q9 as the unit seed and Q10–20 as original SSC-style controls.
3. The system SHALL recheck single and bulk approvals and keep reset and audit export available.
4. The system SHALL display all paper content and evidence literally, executing zero embedded markup.
Local checks only. No publishing, submission, semantic checks or unit conversions in this pass.

## Grok review pass
5. The system SHALL recognize cannot, can't, no, असत्य, मत and standalone न, distinguish गलत from गलतफहमी and avoid adding a second negation.
6. The system SHALL distinguish negative and positive quantities, including Unicode minus, and leave unsupported English units such as feet, tonnes and $ for manual review without automatic unit edits.
7. The system SHALL preview each proposed Hindi stem, option list or key before approval. Findings without a correction SHALL display manual review.
8. The system SHALL let teachers dismiss a single finding without editing the paper. Dismissed findings SHALL remain visible and exported, excluded from the open count and bulk approval. Reset restores the original review.
Keep the 9/9 and 0/11 fixture results. No deployment or persistent storage.

## PLAN-CODEX-2
9. The system SHALL compare signed decimal quantities in stems and numeric options across thousand/hazaar, lakh and crore spellings, including Hindi, without auto-editing scaled discrepancies.
10. The system SHALL compare ordered ratio and range terms in stems, allow whole pairs to move and flag structural differences once for manual review. Preserve the existing price-change number finding.
11. The system SHALL validate up to 1 MiB of pasted UTF-8 JSON before replacing the review, take only the question array from an audit, recompute findings and hide demo scores until restore. Invalid input SHALL leave the review intact.
12. The system SHALL accept 1–200 questions with only a unique positive safe integer id and two sets of nonblank stems (≤5,000 characters), 2–4 nonblank options (≤500 characters each) and in-bounds zero-based integer keys. Option counts may differ.
