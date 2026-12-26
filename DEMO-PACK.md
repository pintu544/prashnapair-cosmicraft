# PrashnaPair · 90-second demo

Run `node --test`, then follow the [local startup instructions](README.md#try-it). Copy the full [sample JSON array](fixtures/import-demo.json) before starting.

| Time | Show the reviewer |
| --- | --- |
| 0–15s | Start with Q1. The missing “नहीं” reverses what the student must select. Point out 9/9 seeded findings and zero false positives on the 11 clean controls. |
| 15–30s | On Q9, preview and approve the change from 80 किग्रा to 80 लीटर. The amount used stays at 35 लीटर. Eight defects remain open. |
| 30–45s | Return to the top. Select **Approve all corrections & re-verify**. One defect remains: Q5 answer key, held for teacher preview. Approve Q5 individually, then **Export audit JSON**. Show the restored नहीं, zero open defects and empty `issues` and `dismissed` arrays. |
| 45–65s | Open **Import paper**, paste the sample and select **Validate & load**. The benchmark disappears. Show Q101 and Q102 with equivalent lakh and crore amounts. |
| 65–80s | Show the reversed ratio, reversed range and wrong scale. Each needs a teacher’s decision. Bulk approval is disabled. |
| 80–90s | **Export audit JSON** again. Show the three open findings. **Restore demo paper** returns to nine. |

## Expected import results

| Question | Evidence | Finding |
| --- | --- | --- |
| Q101 | ₹1 lakh and १,००,००० रुपये | None |
| Q102 | 2 crore and २ करोड़ | None |
| Q103 | 5:4 and ४:५ | `ratio` |
| Q104 | 3–5 and ५ से ३ | `range` |
| Q105 | 2 crore and २ लाख | `number` |

The sample uses stable IDs and contains no answer sheet for the checker. Reloading it starts a fresh review. Only the original 20-question demo has benchmark labels.

For a dismissal check, dismiss Q103 before exporting. The audit should have two open issues and one dismissed ratio. Reimporting that audit recomputes all three findings.

[Desktop screenshot](docs/import-desktop.png) · [375px mobile screenshot](docs/import-mobile.png)


## Voice script (read exactly, ~90s)
"One dropped Hindi word can reverse an exam question. PrashnaPair checks English and Hindi papers side by side. It found nine seeded defects, with zero false alarms on eleven clean questions. Watch Q9: eighty litres became eighty kilograms in Hindi. I approve the correction, and it re-verifies. Approve all, and it deliberately holds the answer key for teacher preview. Approve that one, and nine defects go to zero. Teachers can paste their own paper, check lakh and crore, ratios and ranges, reject wrong suggestions, and export a full audit. PrashnaPair catches the defect before students do."
