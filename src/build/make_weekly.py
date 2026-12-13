import json, os, sys, subprocess, collections, re
sys.path.insert(0, "./t1/build")
from assemble import *
from outputs import clean_office, build_deck
w = int(sys.argv[1]); NN = "%02d" % w
OUT = "./t1/wout/W%s" % NN; os.makedirs(OUT, exist_ok=True)
MODN = {1: "VF", 2: "I&I", 3: "CVR"}; m = mod_of_week(w)
WL = "Weeks 12 and 13" if w == 12 else "Week %d" % w
course = "Systems 1 " + MODN[m]
def src(name):
    p = "./t1/wreviewed/W%s-%s.json" % (NN, name)
    return p if os.path.exists(p) else "./t1/weekly/W%s-%s.json" % (NN, name)
S = json.load(open(src("sets"))); X = json.load(open(src("exam")))
def order(items, seed0):
    for seed in range(seed0, seed0 + 400):
        try:
            s = finalize(items, 10, seed)
            if not check(s, 10): return s
        except RuntimeError: pass
    raise SystemExit("order failed")
def short(q): return re.sub(r"^W\d+:\s*", "", q["lec"])
made = []
for key, n in [("set1", 1), ("set2", 2)]:
    seq = order(S[key], 10 + n)
    items = []
    for q in seq:
        q["options"] = q["optionsFinal"]; q["notes"] = notes(q)
        items.append({"stem": q["stem"], "options": q["options"], "correct": q["correct"], "why": q["why"], "topic": q.get("topic", short(q)),
                      "wrongBy": {k: v for k, v in q["wrongBy"].items()}, "notes": q["notes"]})
    data = {"title": "%s Hard Practice Set %d" % (WL, n), "subtitle": "%s %s  ·  %d questions" % (WL, course, len(items)), "items": items, "keyterms": S["keyterms"]}
    j = os.path.join(OUT, "set%d.json" % n); json.dump(data, open(j, "w"), ensure_ascii=False)
    out = os.path.join(OUT, "%s Hard Practice Set %d.pptx" % (WL, n))
    r = subprocess.run(["node", "./t1/build/build_hard.js", j, out], capture_output=True, text=True)
    if r.returncode: raise SystemExit(r.stderr)
    if r.stderr.strip(): print(r.stderr.strip())
    clean_office(out, ""); made.append(out)
# Exam mode
seq = order(X["exam"], 50)
for q in seq:
    q["options"] = q["optionsFinal"]; q["keyLabel"] = q.get("topic", "")[:40] or short(q)
    q["lecShort"] = short(q); q["fbLabel"] = short(q); q["notes"] = notes(q)
byl = collections.OrderedDict()
for i, q in enumerate(seq): byl.setdefault(short(q), []).append(i + 1)
rows = [[k, len(v), "____ / %d" % len(v), ", ".join(map(str, v))] for k, v in sorted(byl.items())]
exam = {"title": "%s Exam Mode Final Practice" % WL, "subtitle": "%s %s  ·  40 questions  ·  about 40 minutes" % (WL, course),
        "before": ["Closed notes. Treat this like the real exam.", "Allow about 1 minute per question: 4 sets of 10.",
                   "Record each answer on the answer sheet before you move on.", "Star any answer you change, so you can check later whether changing it helped."],
        "setSize": 10, "setWord": "Set", "minPerQ": 1, "keyCol": "Topic",
        "items": [{k: q[k] for k in ("stem", "options", "correct", "keyLabel", "lecShort", "fbLabel", "why", "notes")} | {"wrongBy": q["wrongBy"]} for q in seq],
        "scoreTables": [{"title": "Your Score by Lecture", "head": ["Lecture", "Questions", "Your score", "Question numbers"], "colW": [5.4, 1.4, 1.6, 3.73], "rows": rows}],
        "closing": "Start with the lecture with the lowest score: Brain Dump it, then answer its Socratic Study Questions."}
out = os.path.join(OUT, "%s Exam Mode Final Practice.pptx" % WL); build_deck(exam, out); made.append(out)
# Facilitator guide
R = json.load(open("./t1/reviewed/W%s.json" % NN))["socratic"]; Fz = S["facilitator"]
lecs = []
for L, FL in zip(R["lectures"], Fz["lectures"]):
    qs = []
    for q, fq in zip(L["questions"], FL["questions"]):
        strip = lambda t, pre: re.sub(r"^\s*(" + pre + r")\s*:?\s*", "", t or "", flags=re.I) or None
        qs.append({"q": q["q"], "followup": q["followup"], "hint": strip(fq.get("hint"), "hint"), "strong": strip(fq.get("strong"), "a strong answer includes"), "push": strip(fq.get("push"), "push further")})
    if len(L["questions"]) != len(FL["questions"]): print("WARN facilitator count mismatch", L["lec"])
    lecs.append({"lec": re.sub(r"^W\d+:\s*", "", L["lec"]), "outcomes": L.get("outcomes", []), "questions": qs})
case = R.get("case")
if case:
    case = dict(case); case["stages"] = [dict(s, guide=(Fz.get("case", {}).get("stages", [{}] * 9)[i].get("guide", "").replace("Facilitator guide:", "").strip() if i < len(Fz.get("case", {}).get("stages", [])) else None)) for i, s in enumerate(case["stages"])]
how = ["Groups of 3 to 5 work best. Rotate the facilitator for each lecture.", "Allow about 5 minutes per question. Let the group answer before you offer anything.",
       "Give the Hint only after the group is stuck. Explain the answer after two tries, using A strong answer includes.",
       "Use Push further when the group answers quickly and well.", "Write down disagreements the group cannot settle and take them to the instructor.",
       "Finish with the group case. Read one stage at a time and have the group commit to a decision before you read the next stage."]
D = {"title": "%s Socratic Study Group Guide" % WL, "subtitle": "%s  ·  Facilitator Version" % course, "how": how, "lectures": lecs, "case": case, "facilitator": True}
t = json.dumps(D, ensure_ascii=False).replace("—", ", ").replace("–", " to ")
j = os.path.join(OUT, "fac.json"); open(j, "w").write(t)
out = os.path.join(OUT, "%s Socratic Study Group Guide.docx" % WL)
subprocess.run(["node", "./t1/build/build_socratic.js", j, out], check=True); clean_office(out, ""); made.append(out)
print("ok", w, [os.path.basename(x) for x in made])
