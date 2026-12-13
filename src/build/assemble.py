"""Order items, balance answer letters, and emit deck JSON + HTML QS."""
import random, re, json
LET = "ABCDE"
MODNAME = {1: "VF", 2: "I&I", 3: "CVR"}
MODWEEKS = {1: "Weeks 1-4", 2: "Weeks 5-11", 3: "Weeks 12-16"}

def mod_of_week(w): return 1 if w <= 4 else (2 if w <= 11 else 3)
def lec_key(q): return "X:" + "+".join(map(str, q["weeks"])) if len(q["weeks"]) > 1 or len(q.get("mods", [])) > 1 else q["lec"]
def is_x(q): return len(q["weeks"]) > 1

def level_slots(counts, n):
    slots = []
    acc = {l: 0.0 for l in counts}
    for i in range(n):
        for l in counts: acc[l] += counts[l] / n
        l = max(acc, key=lambda k: acc[k])
        acc[l] -= 1; slots.append(l)
    return slots

def order_items(items, block, seed=1, tries=4000):
    rnd = random.Random(seed)
    counts = {}
    for q in items: counts[q["level"]] = counts.get(q["level"], 0) + 1
    n = len(items)
    for t in range(tries):
        slots = level_slots(counts, n)
        pool = {l: [q for q in items if q["level"] == l] for l in counts}
        for l in pool: rnd.shuffle(pool[l])
        seq, ok = [], True
        for i, l in enumerate(slots):
            prev = seq[-1] if seq else None
            cands = [q for q in pool[l] if not prev or (lec_key(q) != lec_key(prev) and not (is_x(q) and is_x(prev)))]
            recent = set(w for p in seq[-2:] for w in p["weeks"])
            better = [q for q in cands if not (set(q["weeks"]) & recent)]
            c = better or cands
            if not c: ok = False; break
            q = c[0]; pool[l].remove(q); seq.append(q)
        if ok: return seq
    raise RuntimeError("could not order")

def letters(n, seed=1):
    rnd = random.Random(seed)
    base = [i % 5 for i in range(n)]
    for _ in range(10000):
        rnd.shuffle(base)
        if all(not (base[i] == base[i+1] == base[i+2]) for i in range(n - 2)): return list(base)
    raise RuntimeError

def place(q, pos):
    opts = q["options"][:]; wr = q["wrong"][:]
    correct, others = opts[0], list(zip(opts[1:], wr))
    out = [None] * 5; wrong = {}
    out[pos] = correct
    idx = [i for i in range(5) if i != pos]
    for i, (o, w) in zip(idx, others): out[i] = o; wrong[i] = w
    return out, wrong

def finalize(items, block, seed=1):
    seq = order_items(items, block, seed)
    L = letters(len(seq), seed)
    res = []
    for q, pos in zip(seq, L):
        q = dict(q); q["optionsFinal"], q["wrongBy"] = place(q, pos); q["correct"] = pos
        res.append(q)
    return res

def lec_short(q):
    if is_x(q): return "Integration: " + " + ".join("W%d" % w for w in q["weeks"])
    return re.sub(r"^W\d+:\s*", "", q["lec"])

def notes(q):
    distr = "; ".join("%s (%s): %s" % (LET[i], q["optionsFinal"][i], q["wrongBy"][i]) for i in sorted(q["wrongBy"]))
    s = "Source: %s. %s\nConstruct: %s. Species: %s. Discipline: %s. ICVA: %s.\nDistractors: %s" % (
        q.get("source", ""), q["lec"], q.get("construct", ""), q.get("species", ""), q.get("disc", ""), q.get("icva", ""), distr)
    if q.get("flags"): s += "\nFaculty flags: " + "; ".join(q["flags"])
    return s

def to_qs(items):
    out = []
    for q in items:
        out.append({"stem": q["stem"], "options": q["optionsFinal"], "correct": q["correct"], "why": q["why"],
                    "wrong": {str(k): v for k, v in q["wrongBy"].items()}, "lec": q["lec"], "weeks": q["weeks"],
                    "mods": q["mods"], "disc": q.get("disc", ""), "species": q.get("species", "")})
    return out

def check(items, block):
    errs = []
    from collections import Counter
    c = Counter(q["correct"] for q in items)
    if max(c.values()) - min(c.values()) > 1: errs.append("letters %s" % c)
    for i in range(len(items) - 1):
        if lec_key(items[i]) == lec_key(items[i+1]): errs.append("consecutive lec at %d" % (i+1))
    for i in range(len(items) - 2):
        if items[i]["correct"] == items[i+1]["correct"] == items[i+2]["correct"]: errs.append("3 in a row at %d" % (i+1))
    for q in items:
        txt = json.dumps(q, ensure_ascii=False)
        if "—" in txt or "–" in txt: errs.append("dash in " + q["id"])
        if len(q["optionsFinal"]) != 5 or len(q["wrongBy"]) != 4: errs.append("opts " + q["id"])
    lv = [q["level"] for q in items]
    for b in range(0, len(items), 10):
        seg = lv[b:b+10]
        errs += [] if len(seg) < 10 or seg.count(3) >= 5 else ["few L3 in %d-%d" % (b+1, b+10)]
    return errs
