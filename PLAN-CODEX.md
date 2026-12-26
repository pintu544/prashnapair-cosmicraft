# Codex plan (astra, review profile)
Kill gate PASS: 5/5 seeded incl negation, 0 FP clean; full 8/8, 0/12 FP.
Risk: corrections embedded in fixtures (fixHi) — checker must generate fixes, ground truth separate.
Plan: 1 generate fixes deterministically 2 unit check 3 paste-paper import 4 deploy personal Vercel verify user 5 screenshots/demo pack 6 Cursor/Grok/Kiro review, fix, retest. No submit.

## 2026-12-26 · Requested fixes only

This pass supersedes the earlier import and deployment steps. Keep 20 questions and all eight original defects. Use Q9 for a ninth, unit-only defect and Q10–Q20 for eleven clean controls. Write all twelve as original bilingual SSC-style questions.

1. Compare units attached to quantities in English and Hindi stems. Normalize aliases, digits, symbols and common compounds, allow reordered quantities and propose a targeted Hindi correction. Keep ground truth outside the checker. Test exact question IDs and defect types, individual fixes, alias equivalence, zero control flags and re-verification. Check the local benchmark display and get independent QA.
2. Add an approval action beside each issue. Re-check the selected question, preserve remaining issues and retain approve-all, reset and audit export. Render paper and evidence as text. Update README and DEMO-PACK. Run node --test and inspect desktop and mobile behavior including single approval, bulk approval, reset, audit and markup safety. Get fresh QA.

No deploy or submission.

Verification · 2026-12-26
- node --test passed all eight tests. The original 20-question fixture produced all nine expected ID/type pairs and no findings on eleven controls.
- Chromium at 1190 and 375 CSS pixels verified Q9 alone, eight remaining issues in the partial audit, bulk approval to zero, reset to nine, and literal markup in questions, options and evidence.
- Independent reviews identified repeated values, hyphens, digit grouping and reordered quantities. Added regression cases. Local work only.
