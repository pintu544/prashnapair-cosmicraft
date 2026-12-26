# DESIGN
Audience coaching teachers: exam-paper white, ink navy, red defect, green verified, Hindi Devanagari first-class. Side-by-side EN/HI diff, issue rail, counter 9 → 8 → 0, approve/re-verify, audit export. Mobile stacked diff. No generic purple AI dashboard.

Keep the static checkQuestion → checkPaper → review flow and existing issue shape. Match quantity aliases by numeric value, including Testbook-style किमी/घंटे and प्रति forms. Compare repeated values as groups. Keep expected ID/type pairs separate from checker input. Approval uses fresh findings to avoid overwriting another edit. Render dynamic text through DOM text nodes. Keep the original benchmark distinct from unresolved findings.

## Grok review pass
Use Unicode token boundaries and the same signed number pattern for detection and edits. When the English unit is uncertain, retain evidence and omit the unit fix. Preserve the tested count noun case (4 boxes). Skip unsafe corrections in both approval paths.
Keep dismissal in memory by question ID and finding type. Export open findings in the existing issues array and dismissed findings in a separate dismissed array. Show proposals as literal text next to the evidence, retain keyboard focus after actions, and distinguish dismissed from verified even at zero open issues. Reset and reload clear decisions.

## PLAN-CODEX-2
Use one quantity parser for signed digits, scale and unit, retaining raw spans for evidence. Compare ordered endpoint pairs as groups before ordinary quantities. Exclude dates, clocks with AM/PM, spaced subtraction and price changes from range/ratio matching. Avoid automatic edits to ambiguous expressions.
A labelled disclosure in the existing action area accepts JSON. Check byte size before JSON.parse, validate and reconstruct only id, en, hi, optionsEn, optionsHi, answerEn and answerHi. On success replace the in-memory review and clear decisions. Use the same open/dismissed distinction for cards, bulk and audit. Restore brings back the demo. No network API or storage.
