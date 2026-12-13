# T1 (VM510) Systems 1 Practice Exam Build: Shared Spec

Owner: Dr. Renae Azziz, Board Review Strategist, SGU SVM. Students: Term 1 veterinary students (first term, foundations).

## Term map
- Module 1 VF (Veterinary Foundations): Weeks 1-4
- Module 2 I&I (Infection and Immunity): Weeks 5-11
- Module 3 CVR (Cardiovascular and Respiratory): Weeks 12-16. Weeks 12 and 13 are ONE teaching block (label it "Week 12" in items; Lesson 74 Arrhythmias lives in the Week 13 folder but belongs to this block).
- Course title pattern: "Systems 1 VF", "Systems 1 I&I", "Systems 1 CVR".

## Sources
- Extracted slide text (whitespace squeezed, "=== PAGE BREAK ===" between pages): ./t1/txt/WNN/<lecture>.txt
- Original PDFs: /mnt/user-data/uploads/T1/Module N/Week N/<file>.pdf
- Pages that are image-only (tables, charts, micrographs, radiographs, ECGs, life-cycle diagrams) are missed by text extraction. Render them: `pdftoppm -r 60 -png -f P -l P "<pdf>" /tmp/x` then view the PNG with the Read tool. Do this for any page whose text is nearly empty but looks important.
- Lab manuals and lab lists are secondary sources; a lab manual dated 2024 or 2025 is still usable if consistent with the lectures.
- Poll questions on slides with no answer shown: do not test the answer.

## STAY ON THE SLIDES (most important rule)
Every correct answer, every reasoning step in a stem, and every reason a distractor fails must be stated on the slides. If a fact is not on the slides, choose a different concept. Never test something unclear on the slides: garbled tables, numbers with no context, poll answers not shown, conflicting slides, facts mentioned only in passing. List those as "offlimits" faculty flags. Outside knowledge may add only a non-deciding clinical detail to a stem; flag it. Do NOT copy slide cases or CBL cases (Broody, Scruffy, Ivy, the coughing dog, the sheep abortion case); write new cases.

## Item rules (Renae's AI MCQ Prompt, "Want It Harder" variation)
- One construct per item: diagnosis/identification, cause, mechanism, test, interpretation, management, monitoring, prevention.
- Stem in natural clinical order: signalment and concern, history, exam, testing, then a one-decision lead-in ending in "?". Report findings, never conclusions. Lab values as numbers with reference intervals only when the decision depends on them. Use "clinical signs," never "symptoms." For T1 foundation content (anatomy, histology, physiology, pharmacology, microbiology, immunology) frame the item in a clinical, diagnostic-lab, herd, or public health scenario whenever the slides allow, but the deciding fact must come from the slides.
- Five options, one domain, short noun phrases (no reason clauses, no full sentences), no repeated stem words (no clang), shared terms in all options or none, no convergence, correct answer NOT the longest or most specific option. No "all/none of the above," no "which is NOT/EXCEPT."
- No dose recall: if a decision depends on a dose, volume, or value, give it in the stem.
- Faculty benchmark: stems about 50-75 words for Level 3; about one third of items are evolving cases (change over time, second visit, response to treatment); at least one third are action constructs (what to do next, which sample to collect, which test confirms, which drug fits); withhold the diagnosis when the construct allows; include exclusion clues that rule out near neighbors; include horse, cattle, small ruminant, pig, camelid, and bird cases wherever the slides support them.
- "Described, not shown": where slides teach visual findings (radiographs, cytology, blood smear morphology, histology, gross lesions, parasite eggs and stages, colony morphology, Gram stain, ECG rhythms, heart sounds/murmur timing, X-ray image properties), write some items that describe the finding in words (the pattern itself, not just its name) so students must interpret it. Only use findings whose meaning is stated on the slides. Target about 10% of items.

## Difficulty levels (internal only; never shown to students)
- Level 3 (applied reasoning): 2+ reasoning steps; diagnosis/identity withheld; exclusion clues rule out near neighbors; about 50-75 words; all four distractors are Half-Truth or Common Misconception near neighbors differing from the answer on one key point.
- Level 2 (application): exactly 1 reasoning step; diagnosis or key finding given or obvious, student applies it; about 35-50 words; two near-neighbor distractors, two that fail on a clear stem fact.
- Level 1 (knowledge): no reasoning step; short clinical frame around one fact stated on the slides; about 20-35 words.
- A reasoning step = one unstated conclusion the student must reach before the answer is clear. Write the steps out in "steps".

## Feedback
- "why" (correct answer): 2-3 sentences connecting stem clues to the answer and citing one specific slide detail.
- "wrong": one sentence per wrong option: why it is tempting and exactly why it fails for this case, using slide content. Never a bare "incorrect."

## Style
- No em dashes or en dashes anywhere (use commas, colons, parentheses, "to" for ranges: "5 to 7 days"). Plain ASCII hyphen only inside compound words. No underscores in visible text.
- Never mention AI tools, levels, or the slide file names in student-visible text (stem, options, why, wrong).
- Lecture labels ("lec") use the form "W8: Acute Inflammation" (short human title, from the lecture title slide; lesson number optional, e.g. "W12: Lesson 75 Cardiac Cycle and Murmurs").

## Item JSON schema (one object per item)
```
{
 "id": "M2-W08-03",            // exam (M1/M2/M3 module exam, F final) - week - number
 "exam": "M" | "F",
 "lec": "W8: Acute Inflammation",
 "weeks": [8],                  // two weeks for cross-week items
 "mods": [2],                   // two modules for cross-module items
 "construct": "mechanism",
 "level": 3,
 "steps": ["step 1 ...", "step 2 ..."],
 "stem": "...",
 "options": ["CORRECT ANSWER FIRST", "wrong 1", "wrong 2", "wrong 3", "wrong 4"],
 "why": "...",
 "wrong": ["why wrong 1 fails", "why wrong 2 fails", "why wrong 3 fails", "why wrong 4 fails"],  // same order as options[1..4]
 "concept": "short concept tag, e.g. 'neutrophil left shift interpretation'",
 "disc": one of DISC below,
 "species": one of SPEC below,
 "icva": "Data Gathering and Interpretation" | "Health Maintenance and Problem Management",
 "evolving": true|false, "action": true|false, "described": true|false,
 "source": "file name + page number(s) that state the deciding facts",
 "flags": ["any supplied value or outside detail, slide conflict; empty if none"]
}
```
DISC = ["One Health and public health", "Anatomy", "Physiology", "Histology", "General pathology", "Imaging", "Pharmacology", "Bacteriology", "Mycology", "Parasitology", "Virology", "Immunology", "Clinical pathology", "Cardiovascular", "Respiratory"]
SPEC = ["Dog", "Cat", "Horse", "Cattle", "Small ruminant", "Pig", "Camelid", "Bird", "Human", "Multiple"]

## Self-check before finishing (run a short python script on your JSON)
- options length 5, wrong length 4, no "—" or "–" characters, no "all of the above", stem ends with "?".
- Correct option is not the strictly longest option (by characters); if it is, rewrite options.
- No two items share a correct answer or the same concept tested with the same construct.
- Word counts roughly match level targets.
