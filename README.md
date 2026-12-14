# T1 Practice

Practice materials for Systems 1 (VM510) at SGU SVM: weekly practice sets, Socratic study questions, module practice exams and the Final Mock Exam. Dr. Renae Azziz, Board Review Strategist.

## Timed release

Open dates live in `src/site/schedule.json` (America/Grenada time):

- Weekly Set 1, Set 2 and Socratic questions open the Friday of their week (term starts Monday, January 11, 2027). The Weeks 12 and 13 block opens the Friday of Week 13.
- The three module practice exams and the Final Mock Exam opened 2026-12-14 for the December break and lock again automatically at 5:00 pm (Grenada time) on Friday, December 18, 2026 (the `close` entry in `schedule.json`). In the same window the home page shows each week's Socratic questions and hides the weekly Set 1 and Set 2 buttons (the `socratic` entry). To reopen them later, set new open dates and remove or change `close`, then rebuild.

To change a date: edit `schedule.json`, run `python3 src/site/build_site.py <output folder>`, and copy the built files to the repo root.

The lock hides items on the home page and shows a "Not open yet" page until the open date. Anyone who has a direct link to a file can still reach it.

## Source files (`src/`)

- `questions/module-final/` holds the reviewed week banks (module and final items, Socratic questions, slide digests, faculty flags). `X-M*.json` holds the cross-week items and `X-F-*.json` the cross-module items.
- `questions/weekly/` holds the reviewed weekly study sets (Set 1, Set 2, Exam Mode, key terms, facilitator notes).
- `build/` holds the deck, Word, PDF and web builders.
- `site/` holds the site builder, page templates, schedule and browser tests.
- `docs/` holds the question-writing and review rules used for every item.
