# TASKS

## Earlier local work
- [x] 1. Unit checks and realistic paper. Verify exact matches, clean controls, targeted fixes, local rendering and independent QA.
- [x] 2. Approval and safe rendering. Verify partial and bulk reviews, reset, exported state, literal markup, desktop and mobile layout, independent QA, docs and node --test.

## Grok review pass
- [x] Reproduce and fix checker regressions for negation, signs and unsupported English units. Check single and bulk safety, 9/9 and 0/11 with node --test.
- [x] Review each proposed edit and dismiss findings. Test mixed approvals, audit contents, reset and manual-only findings. Verify desktop and mobile in Chromium and get independent QA before closing the pass.

Checker verification · 2026-12-26
- All 12 node --test tests passed. Independent review uncovered unsafe edits for converted numbers, partial unit matches, ग़लत and No. 5. Regression tests pass after corrections.
- Chromium at 1150 and 375 CSS pixels showed 9/9 and 0/11 on the original paper. Q9 approval, bulk approval, downloaded audit and reset yielded 9 → 8 → 0 → 9. With separate browser test inputs, bulk approval corrected the sign and missing negation while leaving feet, tonnes and $ for manual review.

## PLAN-CODEX-2 · local scope
- [x] 1. Verify scaled stems, options, units and manual-only mismatches.
- [x] 2. Verify ratios and ranges, reordered groups, exclusions and the original Q8/Q14 behavior.
- [x] 3. Verify paste limits, schema, literal rendering, failed loads, dismissal, bulk approval, export, reimport and restore.
- [x] Update the demo fixture, script, screenshots and README. No repository creation, deployment or submission.

Each implementation slice requires node --test, the original nine ID/type pairs and eleven clean controls, desktop and 375px Chromium checks and independent QA.

### Local verification · 2026-12-26
- 24 tests passed including the 12 originals. The unchanged demo yielded 9/9 exact seeded ID/type pairs and 0/11 controls flagged.
- Fresh reviewers checked each implementation slice. Regressions cover alternate Hindi spellings, signed currency, repeated endpoint values, clock notation, long whitespace and ambiguous missing translations. Indexed matching replaced repeated scans of dense stems.
- Chromium at 1150px and 375px showed the scale and relationship cases, then the complete paste workflow. Keyboard submission, invalid input, literal hostile strings, 200 questions, mixed decisions, downloads, reimport and restore were exercised. Embedded markup produced no elements, execution or extra requests in the tested cases. Browser checks used the local environment and are separate from node --test.
- The sample exported only Q103 ratio, Q104 range and Q105 number as open findings. Screenshots are linked from DEMO-PACK.md. No publishing or submission work was performed.
