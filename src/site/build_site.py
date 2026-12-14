"""Build the T1 Practice site (SVMSGU/T1-Practice-Exams) with timed release.

Inputs (all in this repo's src/ folder once published):
  schedule.json        open dates (YYYY-MM-DD, America/Grenada); null = not scheduled yet
  weekly-items.json    the 30 weekly Hard Practice Sets (15 items each), keyed "week-set"
  set-template.html    weekly set page template (same engine as T4 Weekly Practice)
  pages/               built module exam and final mock pages, Socratic PDFs
Usage: python3 build_site.py <out_dir>
"""
import json, os, sys, shutil, html, datetime

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1]
S = json.load(open(os.path.join(HERE, "schedule.json")))
ITEMS = json.load(open(os.path.join(HERE, "weekly-items.json")))
TPL = open(os.path.join(HERE, "set-template.html")).read()
PAGES = os.path.join(HERE, "pages")
os.makedirs(OUT, exist_ok=True)

WEEKS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16]
COURSE = {1: "VF", 2: "I&I", 3: "CVR"}
MODWEEKS = {1: [1, 2, 3, 4], 2: [5, 6, 7, 8, 9, 10, 11], 3: [12, 14, 15, 16]}
MODLABEL = {1: "Weeks 1-4", 2: "Weeks 5-11", 3: "Weeks 12-16"}
def mod(w): return 1 if w <= 4 else (2 if w <= 11 else 3)
def wlabel(w): return ("Weeks 12 and 13" if w == 12 else "Week %d" % w) + " Systems 1 " + COURSE[mod(w)]
def nice(d):
    if not d: return None
    t = datetime.date.fromisoformat(d)
    return t.strftime("%a, %b ") + str(t.day)
def safe_json(v): return json.dumps(v, ensure_ascii=False).replace("<", "\\u003c").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")

def lock_script(open_date, later_text, close_at=None):
    """Hide a page's content until its open date (client-side)."""
    od = json.dumps(open_date)
    msg = html.escape(later_text)
    cl = json.dumps(close_at)
    return ('<script>(function(){var OPEN=' + od + ';var CLOSE=' + cl + ';var t=OPEN?new Date(OPEN+"T00:00:00-04:00"):null;'
            'var shut=CLOSE&&new Date()>=new Date(CLOSE);'
            'if(t&&new Date()>=t&&!shut)return;'
            'var when=(OPEN&&!shut)?"This practice set opens on "+new Date(OPEN+"T12:00:00-04:00").toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"})+".":' + json.dumps(msg) + ';'
            'document.body.innerHTML=\'<main style="max-width:640px;margin:60px auto;padding:0 16px;font-family:Caladea,Cambria,Georgia,serif;font-size:18px">'
            '<h1 style="color:#14294B;font-size:26px">Not open yet</h1><p>\'+when+\'</p><p><a href="index.html" style="color:#1F7A8C;font-weight:700">Back to T1 Practice</a></p></main>\';'
            '})();</script>\n')

def add_lock(page_html, open_date, later_text, close_at=None):
    i = page_html.rfind("</body>")
    return page_html[:i] + lock_script(open_date, later_text, close_at) + page_html[i:]

built = []
# weekly set pages
for w in WEEKS:
    for s in (1, 2):
        items = ITEMS["%d-%d" % (w, s)]
        assert len(items) == 15
        o = 2 if s == 1 else 1
        title = "%s: Set %d" % (wlabel(w), s)
        cfg = {"id": "t1w%ds%d" % (w, s), "title": title, "other": "week-%d-set-%d.html" % (w, o), "otherLabel": "Try Set %d for %s" % (o, "Weeks 12 and 13" if w == 12 else "Week %d" % w)}
        p = TPL.replace("__TITLE__", html.escape(title)).replace("__CONFIG__", safe_json(cfg)).replace("__DATA__", safe_json(items))
        p = p.replace("T4 Weekly Practice", "T1 Practice").replace(">All weekly sets<", ">All T1 practice<")
        p = add_lock(p, S["weeks"][str(w)], "")
        fn = "week-%d-set-%d.html" % (w, s); open(os.path.join(OUT, fn), "w").write(p); built.append(fn)
# module exams and final blocks (built earlier; add the lock)
for m in (1, 2, 3):
    fn = "module-%d.html" % m
    p = open(os.path.join(PAGES, fn)).read()
    p = add_lock(p, S["modules"][str(m)], "The Module %d Practice Exam opens the week before the Module %d exam." % (m, m), S.get("close", {}).get("modules"))
    open(os.path.join(OUT, fn), "w").write(p); built.append(fn)
for b in (1, 2):
    fn = "final-block-%d.html" % b
    p = open(os.path.join(PAGES, fn)).read()
    p = add_lock(p, S["final"], "The Final Mock Exam opens about three weeks before finals.", S.get("close", {}).get("final"))
    open(os.path.join(OUT, fn), "w").write(p); built.append(fn)
for f in os.listdir(PAGES):
    if f.endswith((".pdf", ".jpg")): shutil.copy(os.path.join(PAGES, f), OUT); built.append(f)

# home page
def btn(href, label, ev, aria, open_date, later):
    return ('<a class="set" href="%s" data-ev="%s" data-open="%s" data-later="%s" aria-label="%s">%s</a>'
            % (href, ev, open_date or "", html.escape(later), html.escape(aria), label))
mods = ""
for m in (1, 2, 3):
    mods += '  <section class="mod" aria-labelledby="mod%d">\n    <h2 id="mod%d">Module %d %s: %s</h2>\n' % (m, m, m, html.escape(COURSE[m]), MODLABEL[m])
    for w in MODWEEKS[m]:
        d = S["weeks"][str(w)]; name = html.escape(wlabel(w)); soc = "week-12-13-socratic.pdf" if w == 12 else "week-%d-socratic.pdf" % w
        mods += ('    <div class="week" data-open="%s"><span class="wk"><b>%s</b><span class="when"></span></span><span class="sets">' % (d or "", name) +
                 btn("week-%d-set-1.html" % w, "Set 1", "t1-open-w%ds1" % w, wlabel(w) + ", Set 1", d, "") +
                 btn("week-%d-set-2.html" % w, "Set 2", "t1-open-w%ds2" % w, wlabel(w) + ", Set 2", d, "") +
                 btn(soc, "Socratic", "t1-open-soc-w%d" % w, wlabel(w) + ", Socratic questions (PDF)", d, "") + "</span></div>\n")
    md = S["modules"][str(m)]
    mods += ('    <p class="note modexam" data-open="%s" data-close="%s" data-later="Opens the week before the Module %d exam.">When every week in Module %d is done, take the '
             '<a href="module-%d.html" data-ev="t1-open-module-%d">Module %d %s Practice Exam</a>.<span class="when"></span></p>\n  </section>\n'
             % (md or "", S.get("close", {}).get("modules") or "", m, m, m, m, m, html.escape(COURSE[m])))
fd = S["final"]
home = open(os.path.join(HERE, "index-template.html")).read()
home = home.replace("__MODULES__", mods.rstrip("\n")).replace("__FINAL_OPEN__", fd or "").replace("__FINAL_CLOSE__", S.get("close", {}).get("final") or "").replace("__SOC_OPEN__", (S.get("socratic") or {}).get("open") or "").replace("__SOC_CLOSE__", (S.get("socratic") or {}).get("close") or "")
open(os.path.join(OUT, "index.html"), "w").write(home); built.append("index.html")
print(len(built), "files")
