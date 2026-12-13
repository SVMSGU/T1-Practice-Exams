# Independent review of drafted items (you did not write them)

Rulebook: ./t1/SPEC.md (read it first). Slides: ./t1/txt/WNN/ (Week 12 also uses ./t1/txt/W13/), PDFs under /mnt/user-data/uploads/T1/.

Input for week WNN:
- Blind copy (no level tags): ./t1/blind/WNN.json (option 1 is the keyed answer)
- Full draft: ./t1/items/WNN.json

STEP 1, blind level rating. Before opening the full draft, read the blind copy and rate every item's difficulty level (3, 2 or 1) using the SPEC definitions: count the unstated conclusions a student must reach. Write your ratings down.

STEP 2, verify against the slides. Read the week's slide text in full. For every item in "module" and "final":
- The keyed answer is correct and is stated on the slides; each reasoning step is stated on the slides; each distractor's "wrong" reason is true and slide-based; every number agrees with the slides.
- Exactly one best answer (no second defensible option).
- Item-writing rules: five short noun-phrase options in one domain, no clang, no convergence, shared terms all-or-none, correct answer not the longest, stem in clinical order with a one-decision lead-in, "clinical signs" not "symptoms", no em or en dashes, does not copy a slide or CBL case.
- Your blind rating matches the tagged level. If not, rewrite the stem (add or remove a reasoning step, withhold or name the diagnosis) so the item truly fits its TAGGED level; do not change the tag. Level counts per set must stay exactly as they are.
- No two items in the file share a correct answer or the same concept with the same construct.

Fix problems by editing the item (stem, options, why, wrong, steps, flags). If an item cannot be saved, replace it with a new item at the same level on a slide-supported concept from the same week. Keep the schema and ids. Leave "socratic", "digest", "lectures" and "offlimits" as they are, except: remove any Socratic question whose answer is not on the slides.

OUTPUT
- Write the corrected full file to ./t1/reviewed/WNN.json (same structure as the draft).
- Write ./t1/reviewed/WNN.log.json: [{"id", "blind_level", "tagged_level", "verdict": "ok"|"fixed"|"replaced", "note"}].
- Run a python check: options 5, wrong 4, no em or en dashes, stems end in "?", correct option not strictly longest, level counts unchanged, no repeated correct answers.
Final reply: counts of ok/fixed/replaced, and any remaining faculty flags worth Dr. Azziz's attention (under 150 words).
