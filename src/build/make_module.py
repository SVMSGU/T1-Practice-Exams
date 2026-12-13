import json, os, sys, collections
sys.path.insert(0, "./t1/build")
from assemble import *
from outputs import *

M = int(sys.argv[1]); OUTDIR = sys.argv[2] if len(sys.argv) > 2 else "./t1/out"
WEEKS = {1: [1, 2, 3, 4], 2: [5, 6, 7, 8, 9, 10, 11], 3: [12, 14, 15, 16]}[M]
WLAB = {1: "Weeks 1-4", 2: "Weeks 5-11", 3: "Weeks 12-16"}[M]
def src(w):
    p = "./t1/reviewed/W%02d.json" % w
    return p if os.path.exists(p) else "./t1/items/W%02d.json" % w
items = []
for w in WEEKS: items += json.load(open(src(w)))["module"]
xp = "./t1/reviewed/X-M%d.json" % M
if not os.path.exists(xp): xp = "./t1/items/X-M%d.json" % M
if os.path.exists(xp): items += json.load(open(xp))
for q in items: q["mods"] = [M]
print(len(items), collections.Counter(q["level"] for q in items))
seq = None
for seed in range(1, 200):
    try:
        s = finalize(items, 10, seed); e = check(s, 10)
        if not e: seq = s; break
    except RuntimeError: pass
assert seq, "no valid order"
def wl(w): return "Week 12-13" if w == 12 else "Week %d" % w
for q in seq:
    q["options"] = q["optionsFinal"]
    q["keyLabel"] = " + ".join(wl(w) for w in q["weeks"])
    q["lecShort"] = lec_short(q)
    q["fbLabel"] = q["keyLabel"] + "  ·  " + ("Integration question" if is_x(q) else lec_short(q))
    q["notes"] = notes(q)
title = "Module %d Practice Exam: Systems 1 %s" % (M, MODNAME[M])
# score tables
byweek = collections.OrderedDict((w, []) for w in WEEKS)
bylec = collections.OrderedDict()
for i, q in enumerate(seq):
    for w in q["weeks"]: byweek[w].append(i + 1)
    bylec.setdefault((min(q["weeks"]), lec_short(q)), []).append(i + 1)
def nums(l): return ", ".join(map(str, l))
wk_rows = [[("Week 12-13" if (w == 12 and M == 3) else "Week %d" % w), len(v), "____ / %d" % len(v), nums(v)] for w, v in byweek.items()]
lec_rows = [["W%d: %s" % k if not k[1].startswith("Integration") else k[1], len(v), "____ / %d" % len(v), nums(v)] for k, v in sorted(bylec.items())]
exam = {"title": title, "subtitle": "%s  ·  60 questions  ·  90 minutes" % WLAB,
        "before": ["Close your notes. Every question is new and built from the lecture slides.",
                   "Allow about 90 minutes: 6 sets of 10, about 15 minutes per set.",
                   "Record each answer on the answer sheet before you move on.",
                   "Star any answer you change, so you can check later whether changing it helped.",
                   "Some questions combine two weeks. They count toward both weeks in your score table."],
        "setSize": 10, "setWord": "Set", "minPerQ": 1.5, "keyCol": "Week",
        "items": [{k: q[k] for k in ("stem", "options", "correct", "keyLabel", "lecShort", "fbLabel", "why", "notes")} | {"wrongBy": {str(k): v for k, v in q["wrongBy"].items()}} for q in seq],
        "scoreTables": [{"title": "Your Score by Week", "head": ["Week", "Questions", "Your score", "Question numbers"], "colW": [2.0, 1.5, 1.8, 6.83], "rows": wk_rows, "note": "Integration questions count toward both weeks, so the week rows add up to more than 60."},
                        {"title": "Your Score by Lecture", "head": ["Lecture", "Questions", "Your score", "Question numbers"], "colW": [5.4, 1.4, 1.6, 3.73], "rows": lec_rows}],
        "closing": "Start with the week with the lowest score, then its lowest lecture."}
# deck JS expects wrongBy keyed by int index
for it in exam["items"]: it["wrongBy"] = {int(k): v for k, v in it["wrongBy"].items()}
os.makedirs(OUTDIR, exist_ok=True)
deck = os.path.join(OUTDIR, "Module %d Practice Exam.pptx" % M)
build_deck(exam, deck)
mods_js = '{ 1: "Module 1: Systems 1 VF (Weeks 1-4)", 2: "Module 2: Systems 1 I&I (Weeks 5-11)", 3: "Module 3: Systems 1 CVR (Weeks 12-16)" }'
cfg = {"id": "m%d" % M, "title": title, "intro": "60 questions from %s, built from the Systems 1 %s lecture slides. 90 minutes: 3 blocks of 20, about 30 minutes each." % (WLAB, MODNAME[M]),
       "minutes": 90, "block": 20, "final": False, "xnote": "Some questions combine material from two weeks. They count toward every week they draw on.",
       "submitNote": "You will see your score by week and by lecture, then review every question with explanations.", "disc": DISC}
qs = to_qs(seq)
build_html(cfg, qs, os.path.join(OUTDIR, "module-%d.html" % M), mods_js,
           "return w <= 4 ? 1 : (w <= 11 ? 2 : 3);", "Answer this week's Socratic Study Questions out loud, then reread the lectures you missed.", "")
json.dump(seq, open(os.path.join(OUTDIR, "module-%d-ledger.json" % M), "w"), ensure_ascii=False, indent=1)
print("ok", deck)
