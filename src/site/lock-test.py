from playwright.sync_api import sync_playwright
BASE="file://./t1/site2/"
def mock(d): return "(()=>{const R=Date;const T=new R('%s').getTime();function D(...a){return a.length?new R(...a):new R(T);}D.prototype=R.prototype;D.now=()=>T;D.UTC=R.UTC;D.parse=R.parse;window.Date=D;})();"%d
bad=0
with sync_playwright() as p:
    b=p.chromium.launch()
    for label,when,scheme in [("today",None,"light"),("feb",'2027-02-14T09:00:00-04:00',"light"),("feb-dark",'2027-02-14T09:00:00-04:00',"dark"),("fri",'2027-01-15T00:30:00-04:00',"light")]:
        c=b.new_context(viewport={"width":390,"height":844},color_scheme=scheme)
        c.route("**/*", lambda r: r.abort() if r.request.url.startswith("http") else r.continue_())
        if when: c.add_init_script(mock(when))
        pg=c.new_page(); errs=[]; pg.on("pageerror",lambda e: errs.append(str(e)))
        pg.goto(BASE+"index.html")
        live=pg.eval_on_selector_all(".week a.set","a=>a.map(x=>x.getAttribute('href'))")
        locked=pg.eval_on_selector_all(".week span.locked","a=>a.length")
        whens=pg.eval_on_selector_all(".week .when","a=>a.map(x=>x.textContent)")
        mod=pg.eval_on_selector_all(".modexam","a=>a.map(x=>x.textContent.trim())")
        fin=pg.text_content(".finalrow").strip()
        print(label,"live",len(live),"locked",locked,"| first when:",whens[0],"| W6:",whens[5],"| mod1:",mod[0][-60:],"| final:",fin[-50:])
        pg.screenshot(path="/tmp/t1shots/index-%s.png"%label,full_page=True)
        for f in ["week-1-set-1.html","week-6-set-1.html","module-1.html","final-block-1.html"]:
            pg.goto(BASE+f); h=pg.text_content("h1") or ""; ok="Not open yet" in h
            print("   ",f,"LOCKED" if ok else "open", (pg.text_content("p") or "")[:80] if ok else "")
        if errs: print("ERR",errs); bad+=1
        c.close()
    b.close()
