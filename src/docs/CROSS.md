# Cross-week / cross-module integration items

Rulebook: ./t1/SPEC.md (read first). Slide text: ./t1/txt/WNN/. Week drafts (with "digest" fact lists and all existing items): ./t1/items/WNN.json (prefer ./t1/reviewed/WNN.json when it exists).

Task given in your prompt: how many items, which weeks or modules, which level, output path, id prefix.

Rules
- Each item needs material from two different weeks (module exam) or two different modules (final). Every link in the reasoning must be stated on the slides of BOTH weeks it combines. Use the digests to find links, then confirm each fact in the slide text itself and cite both sources in "source".
- "weeks" lists both weeks; "mods" lists the module(s) involved; "lec" is "Integration: W5 + W8" style.
- Ledger: no item may reuse a correct answer, a case, or a concept tested with the same construct as ANY existing item in the week drafts (module and final arrays of every week in scope). Check by script: compare your correct answers against all existing correct answers (case-insensitive) and list near-matches.
- Level 3 items: 2+ reasoning steps, diagnosis withheld, 50 to 75 words, all distractors near neighbors. Level 2: 1 step, 35 to 50 words.
- Mix constructs; at least a third action items; about a third evolving cases; include described-not-shown where the slides allow; non-dog/cat species where supported.
- Spread week pairs so every week in scope appears in at least one item.
- Output a JSON array of items (SPEC schema) to the path in your prompt. Run the SPEC self-check script. Then do a second, skeptical pass as if you were an independent reviewer: verify each fact against the slide text again and fix anything shaky.
Final reply: the week pairs used, level counts, and flags (under 150 words).
