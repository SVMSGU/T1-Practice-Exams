import json, os, sys, collections, subprocess, random
sys.path.insert(0, "./t1/build")
from assemble import *
from outputs import *
OUT = sys.argv[1] if len(sys.argv) > 1 else "./t1/out/final"
os.makedirs(OUT, exist_ok=True)
WEEKS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16]
def src(w):
    p = "./t1/reviewed/W%02d.json" % w
    return p if os.path.exists(p) else "./t1/items/W%02d.json" % w
items = []
for w in WEEKS:
    for q in json.load(open(src(w)))["final"]:
        q["mods"] = [mod_of_week(q["weeks"][0])]; items.append(q)
for f in ["X-F-A", "X-F-B"]:
    p = "./t1/reviewed/%s.json" % f
    if not os.path.exists(p): p = "./t1/items/%s.json" % f
    if os.path.exists(p): items += json.load(open(p))
def isx(q): return len(set(q["mods"])) > 1
for q in items: q["weeks"] = sorted(set(12 if w == 13 else w for w in q["weeks"]))
for q in items:
    if isx(q): q["lec"] = "Integration: " + " + ".join("W%d" % w for w in q["weeks"])
print(len(items), collections.Counter(q["level"] for q in items), sum(isx(q) for q in items))
# split into two blocks, stratified
rnd = random.Random(7)
strata = collections.defaultdict(list)
for q in items: strata[("X" if isx(q) else q["mods"][0], q["level"])].append(q)
blocks = [[], []]; t = 0
for k in sorted(strata, key=str):
    l = strata[k]; rnd.shuffle(l)
    for q in l: blocks[t % 2].append(q); t += 1
# balance sizes
while len(blocks[0]) != len(blocks[1]) and abs(len(blocks[0]) - len(blocks[1])) > 1:
    a, b = (0, 1) if len(blocks[0]) > len(blocks[1]) else (1, 0); blocks[b].append(blocks[a].pop())
seqs = []
for bi, B in enumerate(blocks):
    for seed in range(1, 400):
        try:
            s = finalize(B, 65, seed + 100 * bi)
            if not check(s, 10): seqs.append(s); break
        except RuntimeError: pass
    else: raise SystemExit("no order for block %d" % bi)
seq = seqs[0] + seqs[1]
MN = {1: "Module 1 VF", 2: "Module 2 I&I", 3: "Module 3 CVR"}
for q in seq:
    q["options"] = q["optionsFinal"]
    q["keyLabel"] = " + ".join("M%d %s" % (m, MODNAME[m]) for m in q["mods"])
    q["lecShort"] = lec_short(q) if not isx(q) else "Integration: " + " + ".join(("W12-13" if w == 12 else "W%d" % w) for w in q["weeks"])
    q["fbLabel"] = q["keyLabel"] + "  ·  " + (("Week 12-13" if q["weeks"][0] == 12 else "Week %d" % q["weeks"][0]) + ": " + lec_short(q) if not isx(q) else q["lecShort"])
    q["notes"] = notes(q)
N = len(seq)
def nums(l): return ", ".join(map(str, l))
def group(keyf):
    g = collections.OrderedDict()
    for i, q in enumerate(seq):
        for k in keyf(q): g.setdefault(k, []).append(i + 1)
    return g
gm = group(lambda q: q["mods"]); gd = group(lambda q: [q.get("disc", "")]); gs = group(lambda q: [q.get("species", "")])
mod_rows = [[MN[m], len(gm[m]), "____ / %d" % len(gm[m])] for m in sorted(gm)]
disc_rows = sorted([[d, len(v), "____ / %d" % len(v)] for d, v in gd.items()], key=lambda r: -r[1])
spec_rows = sorted([[d, len(v), "____ / %d" % len(v)] for d, v in gs.items()], key=lambda r: -r[1])
xs = [i + 1 for i, q in enumerate(seq) if isx(q)]
pairs = collections.OrderedDict()
for i, q in enumerate(seq):
    if isx(q): pairs.setdefault(" + ".join(MN[m] for m in sorted(set(q["mods"]))), []).append(i + 1)
x_rows = [[k, len(v), "____ / %d" % len(v), nums(v)] for k, v in pairs.items()]
title = "Systems 1 Final Mock Exam"
before = ["Close your notes. Every question is new and built from the Systems 1 VF, I&I and CVR lecture slides.",
          "Two blocks of 65 questions. Allow about 78 minutes per block, with a short break between blocks.",
          "Record each answer on the answer sheet before you move on, and star any answer you change.",
          "Cross-module questions combine two modules. They count toward both modules in your score tables."]
exam = {"title": title, "subtitle": "Systems 1 VF, I&I and CVR  ·  Weeks 1-16  ·  130 questions in 2 blocks",
        "before": before, "setSize": 65, "setWord": "Block", "minPerQ": 1.2, "keyCol": "Module",
        "items": [{k: q[k] for k in ("stem", "options", "correct", "keyLabel", "lecShort", "fbLabel", "why", "notes")} | {"wrongBy": q["wrongBy"]} for q in seq],
        "scoreTables": [
            {"title": "Your Score by Module", "head": ["Module", "Questions", "Your score"], "colW": [6.13, 2.5, 3.5], "rows": mod_rows, "note": "Cross-module questions count toward both modules, so module rows add up to more than 130."},
            {"title": "Your Score by Discipline", "head": ["Discipline", "Questions", "Your score"], "colW": [6.13, 2.5, 3.5], "rows": disc_rows},
            {"title": "Your Score by Species", "head": ["Species", "Questions", "Your score"], "colW": [6.13, 2.5, 3.5], "rows": spec_rows},
            {"title": "Cross-Module Questions", "head": ["Modules combined", "Questions", "Your score", "Question numbers"], "colW": [4.0, 1.5, 1.8, 4.83], "rows": x_rows}],
        "closing": "Start with your lowest module, then your lowest discipline."}
deck = os.path.join(OUT, "Systems 1 Final Mock Exam.pptx")
build_deck(exam, deck)
# HTML blocks
mods_js = '{ 1: "Module 1: Systems 1 VF (Weeks 1-4)", 2: "Module 2: Systems 1 I&I (Weeks 5-11)", 3: "Module 3: Systems 1 CVR (Weeks 12-16)" }'
for bi, S_ in enumerate(seqs):
    cfg = {"id": "final-b%d" % (bi + 1), "title": "Systems 1 Final Mock Exam, Block %d" % (bi + 1),
           "intro": "65 questions from all of Systems 1 (VF, I&I and CVR, Weeks 1-16), built from the lecture slides. 78 minutes, the same pace as one block of the final.",
           "minutes": 78, "block": 65, "final": True, "xnote": "Some questions combine two modules. They count toward every module and week they draw on.",
           "submitNote": "You will see your score by module, week, discipline and species, then review every question with explanations.", "disc": DISC}
    build_html(cfg, to_qs(S_), os.path.join(OUT, "final-block-%d.html" % (bi + 1)), mods_js, "return w <= 4 ? 1 : (w <= 11 ? 2 : 3);",
               "Answer that week's Socratic Study Questions out loud, then reread the lectures you missed.", "")
# Docs
LETS = "ABCDE"
docq = {"title": title, "subtitle": "Systems 1 VF, I&I and CVR  ·  130 questions in 2 blocks of 65", "before": before, "total": N,
        "blocks": [{"start": 1 + 65 * bi, "minutes": 78, "items": [{"stem": q["stem"], "options": q["options"]} for q in S_]} for bi, S_ in enumerate(seqs)]}
dock = {"title": title, "key": [{"n": i + 1, "letter": LETS[q["correct"]], "mod": " + ".join("M%d" % m for m in q["mods"]), "lec": q["lecShort"]} for i, q in enumerate(seq)],
        "scoreTables": [{"title": "Score by Module", "head": ["Module", "Questions", "Your score"], "rows": mod_rows, "widths": [5720, 2000, 2000], "note": "Cross-module questions count toward both modules."},
                        {"title": "Score by Discipline", "head": ["Discipline", "Questions", "Your score"], "rows": disc_rows, "widths": [5720, 2000, 2000]},
                        {"title": "Score by Species", "head": ["Species", "Questions", "Your score"], "rows": spec_rows, "widths": [5720, 2000, 2000]},
                        {"title": "Cross-Module Questions", "head": ["Modules combined", "Questions", "Your score", "Question numbers"], "rows": x_rows, "widths": [3200, 1300, 1600, 3620]}],
        "expl": [{"n": i + 1, "letter": LETS[q["correct"]], "answer": q["options"][q["correct"]], "label": q["fbLabel"], "why": q["why"],
                  "wrong": [{"letter": LETS[k], "opt": q["options"][k], "why": q["wrongBy"][k]} for k in sorted(q["wrongBy"])]} for i, q in enumerate(seq)]}
for name, data, mode in [("Systems 1 Final Mock Exam", docq, "questions"), ("Systems 1 Final Mock Exam Answer Key", dock, "key")]:
    j = os.path.join(OUT, name + ".json"); json.dump(data, open(j, "w"), ensure_ascii=False)
    dx = os.path.join(OUT, name + ".docx")
    subprocess.run(["node", "./t1/build/build_final_docs.js", j, mode, dx], check=True)
json.dump(seq, open(os.path.join(OUT, "final-ledger.json"), "w"), ensure_ascii=False, indent=1)
print("ok", N, [len(s) for s in seqs])
