# T1 weekly study sets: drafting brief

Rulebook for every item: ./t1/SPEC.md (read it first; all item rules, schema, and the stay-on-the-slides rule apply).
Slides: ./t1/txt/WNN/ (Week 12 also txt/W13/; Weeks 12 and 13 are one set labeled "Week 12"). PDFs under /mnt/user-data/uploads/T1/.

## LEDGER (no repeats)
Already written for this week (must not be repeated): the "module" and "final" arrays in ./t1/reviewed/WNN.json, plus any item in ./t1/reviewed/X-*.json whose "weeks" include this week. Also any other weekly file already in ./t1/weekly/ for this week.
- No new item may reuse a correct answer (case-insensitive), a case/patient, or a concept tested with the same construct as anything in the ledger or in your own output. A concept may return only with a different construct.
- When a week runs short of fresh concepts, use a different construct on an existing concept rather than repeat, and say so in your final reply. Never go beyond the slides to find new material.

## Item fields
Same JSON schema as SPEC, plus "topic": a short topic line for the answer slide (e.g., "Left shift interpretation").
- Hard Practice Set items: "why" 3 to 5 sentences (connect stem clues to the answer, explain the mechanism, add lecture context, include one specific slide detail). Each "wrong" entry 2 to 3 sentences (why tempting, exactly why it fails here). Stems about 40 to 60 words for Level 3 (35 to 50 for Level 2, 20 to 35 for Level 1).
- Exam Mode items: "why" 2 to 3 sentences, each "wrong" one sentence. Stems about 50 to 75 words for Level 3.
- Difficulty: Set 1 and Set 2 each 9 Level 3, 5 Level 2, 1 Level 1 (15 items). Exam Mode 24 Level 3, 12 Level 2, 4 Level 1 (40 items).
- In each set: at least 2 "described, not shown" items where the week teaches visual findings; about one third evolving cases; at least one third action constructs; non-dog/cat species where the slides support them.
- Together the files must cover every learning outcome of the week; spread items across all main lectures.
- Ids: "S1-WNN-01".., "S2-WNN-01".., "EX-WNN-01"..

## Self-check (python) before finishing
options 5, wrong 4, no em or en dashes, stems end with "?", correct option not strictly longest, exact level counts, no correct answer repeated within your output or against the ledger.
