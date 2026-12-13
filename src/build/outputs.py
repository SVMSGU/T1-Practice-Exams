import json, os, re, subprocess, zipfile, shutil, sys
sys.path.insert(0, os.path.dirname(__file__))
from assemble import *

TEMPLATE = "./t5-template/module-1.html"
DISC = ["One Health and public health", "Anatomy", "Physiology", "Histology", "General pathology", "Imaging", "Pharmacology", "Bacteriology", "Mycology", "Parasitology", "Virology", "Immunology", "Clinical pathology", "Cardiovascular", "Respiratory"]
SPEC = ["Dog", "Cat", "Horse", "Cattle", "Small ruminant", "Pig", "Camelid", "Bird", "Human", "Multiple"]

def clean_office(path, title):
    """Set author/lastModifiedBy, drop generator traces, strip dir entries."""
    tmp = path + ".tmp"
    with zipfile.ZipFile(path) as zin, zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zout:
        for it in zin.infolist():
            if it.filename.endswith("/"): continue
            data = zin.read(it.filename)
            if it.filename == "docProps/core.xml":
                s = data.decode()
                s = re.sub(r"<dc:creator>.*?</dc:creator>", "<dc:creator>Dr. Renae Azziz</dc:creator>", s, flags=re.S)
                s = re.sub(r"<cp:lastModifiedBy>.*?</cp:lastModifiedBy>", "<cp:lastModifiedBy>Dr. Renae Azziz</cp:lastModifiedBy>", s, flags=re.S)
                if "<cp:lastModifiedBy>" not in s: s = s.replace("</dc:creator>", "</dc:creator><cp:lastModifiedBy>Dr. Renae Azziz</cp:lastModifiedBy>")
                s = re.sub(r"<dc:subject>.*?</dc:subject>", "<dc:subject></dc:subject>", s, flags=re.S)
                s = re.sub(r"<cp:keywords>.*?</cp:keywords>", "<cp:keywords></cp:keywords>", s, flags=re.S)
                s = re.sub(r"<dc:description>.*?</dc:description>", "<dc:description></dc:description>", s, flags=re.S)
                data = s.encode()
            if it.filename == "docProps/app.xml":
                s = data.decode()
                s = re.sub(r"<Application>.*?</Application>", "<Application>Microsoft Office PowerPoint</Application>" if path.endswith(".pptx") else "<Application>Microsoft Office Word</Application>", s, flags=re.S)
                s = re.sub(r"<Company>.*?</Company>", "<Company>SGU SVM</Company>", s, flags=re.S)
                data = s.encode()
            if it.filename.endswith(".xml"):
                data = data.replace("char=\"\u2013\"".encode(), b'char="&#8226;"').replace("char=\"\u2014\"".encode(), b'char="&#8226;"')
            zi = zipfile.ZipInfo(it.filename, date_time=(2026, 12, 11, 12, 0, 0)); zi.compress_type = zipfile.ZIP_DEFLATED
            zout.writestr(zi, data)
    os.replace(tmp, path)

def build_deck(exam, out):
    j = out + ".json"; json.dump(exam, open(j, "w"), ensure_ascii=False)
    r = subprocess.run(["node", "./t1/build/build_deck.js", j, out], capture_output=True, text=True)
    if r.returncode: raise RuntimeError(r.stderr)
    if r.stderr.strip(): print(r.stderr.strip())
    clean_office(out, exam["title"])

def build_html(cfg, qs, out, mods_js, modweek_js, review_tip, kicker):
    s = open(TEMPLATE).read()
    s = re.sub(r"var CFG = .*?;\nvar QS = .*?;\n", lambda m: "var CFG = " + json.dumps(cfg, ensure_ascii=False) + ";\nvar QS = " + json.dumps(qs, ensure_ascii=False) + ";\n", s, count=1, flags=re.S)
    s = re.sub(r'var COURSE = .*?;\n', 'var COURSE = { 1: "VF", 2: "I&I", 3: "CVR" };\n', s, count=1)
    s = re.sub(r'var MODS = .*?;\n', "var MODS = " + mods_js + ";\n", s, count=1)
    s = re.sub(r'var DISC = .*?;\n', "var DISC = " + json.dumps(DISC) + ";\n", s, count=1)
    s = re.sub(r'var SPEC = .*?;\n', "var SPEC = " + json.dumps(SPEC) + ";\n", s, count=1)
    s = re.sub(r'var REVIEW_TIP = .*?;\n', "var REVIEW_TIP = " + json.dumps(review_tip) + ";\n", s, count=1)
    s = re.sub(r'function modOfWeek\(w\) \{.*?\}\n', "function modOfWeek(w) { " + modweek_js + " }\n", s, count=1)
    s = s.replace("[1, 2, 3, 4].map(function (m) { return [MODS[m]", "[1, 2, 3].map(function (m) { return [MODS[m]")
    s = s.replace('function weekLabel(w) { return "Week " + w + " "', 'function weekLabel(w) { return "Week " + (w === 12 ? "12-13" : w) + " "')
    s = s.replace('"t5-practice-"', '"t1-practice-"')
    s = re.sub(r"<title>.*?</title>", "<title>" + cfg["title"].replace("&", "&amp;") + " | T1 Practice Exams</title>", s, count=1)
    s = re.sub(r"<h1>.*?</h1>", lambda m: "<h1>" + cfg["title"].replace("&", "&amp;") + "</h1>", s, count=1)
    s = s.replace("T5 Practice Exams", "T1 Practice Exams").replace("Systems 5", "Systems 1")
    from retry_patch import patch
    s = patch(s)
    open(out, "w").write(s)
    return s
